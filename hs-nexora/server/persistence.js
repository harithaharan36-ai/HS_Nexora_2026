import { randomBytes, createHash } from 'node:crypto';
import { createServerSupabaseClient } from './supabase-client.js';
export const digest = value => createHash('sha256').update(String(value)).digest('hex');
export function serviceClientFromEnv(env = process.env) {
 return env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY
  ? createServerSupabaseClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY) : null;
}
function checked(result) { if (result.error) throw result.error; return result.data; }
export function createInquiryRepository(sb) {
 return {
  configured: !!sb,
  async insert(row) {
   if (!sb) throw new Error('SUPABASE_NOT_CONFIGURED');
   const data = checked(await sb.from('inquiries').insert(row).select('id').single());
   if (!data?.id) throw new Error('INQUIRY_NOT_CONFIRMED');
   return data;
  },
  async notify(id, status) {
   if (!sb) throw new Error('SUPABASE_NOT_CONFIGURED');
   checked(await sb.from('inquiries').update({ notification_status: status }).eq('id', id));
  },
  async health() {
   if (!sb) return false;
   checked(await sb.from('inquiries').select('id').limit(1)); return true;
  },
 };
}
export function createFormSessionStore(sb) {
 const table = 'hs_nexora_form_sessions';
 return {
  async issue(scope, ip) {
   if (!sb) throw new Error('SUPABASE_NOT_CONFIGURED');
   const token = randomBytes(24).toString('hex'), now = Date.now();
   checked(await sb.from(table).insert({ token_hash: digest(token), scope, ip_hash: digest(ip), created_at: new Date(now).toISOString(), expires_at: new Date(now + 7200000).toISOString() }));
   return token;
  },
  async get(scope, token, ip) {
   if (!sb) throw new Error('SUPABASE_NOT_CONFIGURED');
   if (typeof token !== 'string' || !/^[a-f0-9]{48}$/.test(token)) return null;
   const data = checked(await sb.from(table).select('created_at,request_id').eq('token_hash', digest(token)).eq('scope', scope).eq('ip_hash', digest(ip)).gt('expires_at', new Date().toISOString()).maybeSingle());
   return data ? { created: Date.parse(data.created_at), requestId: data.request_id } : null;
  },
  async bind(scope, token, requestId) {
   if (!sb) throw new Error('SUPABASE_NOT_CONFIGURED');
   // Request IDs are server-generated or validated UUIDs, never raw query text.
   if (!/^[a-zA-Z0-9-]{1,80}$/.test(requestId)) return false;
   const data = checked(await sb.from(table).update({ request_id: requestId }).eq('token_hash', digest(token)).eq('scope', scope).gt('expires_at', new Date().toISOString()).or(`request_id.is.null,request_id.eq.${requestId}`).select('token_hash').maybeSingle());
   return !!data;
  },
 };
}
