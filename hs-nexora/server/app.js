import express from 'express';
import { createInquiryWhatsAppUrl } from '../shared/inquiry-whatsapp.js';
import { createOrdersRouter } from './orders.js';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { serviceClientFromEnv, createInquiryRepository, createFormSessionStore, digest } from './persistence.js';
import { z } from 'zod';
import { randomBytes } from 'node:crypto';

export const services = ['Website Development', 'Graphic Designing', 'Logo Design', 'Surprise Websites', 'Storytelling Websites', 'Something Else'];
export function createApp({ minimumAge = 2000, env = process.env, serviceClient, inquiryRepository, formSessions, ordersOptions = {} } = {}) {
  const sb = serviceClient || serviceClientFromEnv(env);
  const inquiries = inquiryRepository || createInquiryRepository(sb);
  const sessions = formSessions || createFormSessionStore(sb);
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false, frameguard: false }));
  app.use('/api', express.json({ limit: '16kb' }));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method === 'POST' && req.get('sec-fetch-site') === 'cross-site') return res.status(403).json({ message: 'Please submit from the HS Nexora website.' });
    next();
  });
  const tokenLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many requests. Please try again later.' } });
  app.get('/api/inquiry-token', tokenLimiter, async (req, res) => {
    try { res.json({ token: await sessions.issue('inquiry', req.ip) }); }
    catch { res.status(503).json({ message: 'The secure form connection is unavailable. Please try again shortly.' }); }
  });
  app.get('/api/health', async (req, res) => {
    try { const ready = await inquiries.health(); res.status(ready ? 200 : 503).json({ status: ready ? 'ok' : 'unavailable', storage: 'supabase' }); }
    catch { res.status(503).json({ status: 'unavailable', storage: 'supabase' }); }
  });
  const inquiryLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 6, standardHeaders: 'draft-7', legacyHeaders: false, message: { message: 'Too many inquiries. Please wait 15 minutes before trying again.' } });
  const schema = z.object({
    name: z.string().trim().min(2, 'Please enter your full name.').max(100),
    email: z.string().trim().email('Please enter a valid email.').max(254),
    whatsapp: z.string().trim().max(25).refine(v => !v || (/^[+\d\s()-]+$/.test(v) && v.replace(/\D/g, '').length >= 7 && v.replace(/\D/g, '').length <= 15), 'Please enter a valid WhatsApp number.'),
    service: z.enum(services),
    description: z.string().trim().min(20, 'Please tell us a little more (at least 20 characters).').max(5000),
    website: z.string().max(0), token: z.string().length(48), consent: z.literal(true)
  });
  app.post('/api/inquiries', inquiryLimiter, async (req, res) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return res.status(400).json({ message: 'Please check your inquiry details.', errors: result.error.flatten().fieldErrors });
    const input = result.data;
    let stamp;
    try { stamp = await sessions.get('inquiry', input.token, req.ip); }
    catch { return res.status(503).json({ message: 'The secure form connection is unavailable. Your inquiry has not been confirmed.' }); }
    if (!stamp || Date.now() - stamp.created > 7200000) return res.status(403).json({ message: 'Your form session expired. Refresh the page and try again.' });
    if (Date.now() - stamp.created < minimumAge) return res.status(400).json({ message: 'Please take a moment to review your details and try again.' });
    const id = `HS-${randomBytes(4).toString('hex').toUpperCase()}`;
    const createdAt = new Date().toISOString();
    try {
      await inquiries.insert({ id, name: input.name, email: input.email, whatsapp: input.whatsapp, service: input.service, description: input.description, created_at: createdAt, session_hash: digest(input.token) });
      let notification = 'not_configured';
      if (env.INQUIRY_WEBHOOK_URL) {
        try {
          const url = new URL(env.INQUIRY_WEBHOOK_URL);
          if (url.protocol !== 'https:') throw new Error('Webhook must use HTTPS');
          const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(env.INQUIRY_WEBHOOK_SECRET ? { Authorization: `Bearer ${env.INQUIRY_WEBHOOK_SECRET}` } : {}) }, body: JSON.stringify({ id, name: input.name, email: input.email, whatsapp: input.whatsapp, service: input.service, description: input.description, createdAt }), signal: AbortSignal.timeout(8000) });
          notification = response.ok ? 'sent' : 'failed';
        } catch { notification = 'failed'; }
        // A notification-status failure must never turn an already saved inquiry into a failed save.
        try { await inquiries.notify(id, notification); } catch { console.error('Inquiry notification status update failed.'); }
      }
      return res.status(201).json({ id, stored: true, notification, whatsappUrl: createInquiryWhatsAppUrl({ ...input, id }) });
    } catch (error) {
      if (error.code === '23505') return res.status(403).json({ message: 'This inquiry session has already been submitted. Start another inquiry for a new message.' });
      console.error('Inquiry storage failed:', error.code || 'unknown');
      return res.status(503).json({ message: 'We could not save your inquiry. Please try again shortly. Your inquiry has not been confirmed.' });
    }
  });
  app.use('/api', createOrdersRouter({ env, ...ordersOptions, ...(sb ? { serviceClient: sb } : {}), formSessions: sessions }));
  app.use('/api', (req, res) => res.status(404).json({ message: 'Endpoint not found.' }));
  app.use((err, req, res, next) => { if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid request.' }); if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Your message is too large.' }); next(err); });
  return { app, close: () => {} };
}
