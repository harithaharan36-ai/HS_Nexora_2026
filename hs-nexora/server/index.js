import 'dotenv/config';
import { createApp } from './app.js';
import express from 'express';
import { resolve } from 'node:path';
const { app, close } = createApp();
const production = process.env.NODE_ENV === 'production';
if (production) {
  // Entry HTML must always be revalidated so a previous release cannot hide
  // newly added portfolio items. Fingerprinted assets may remain cached.
  app.use(express.static(resolve('dist'), {
    maxAge: '1h',
    setHeaders: (res, path) => { if (path.endsWith('.html')) res.setHeader('Cache-Control', 'no-store'); },
  }));
  app.get('*', (req, res) => res.sendFile(resolve('dist/index.html'), { headers: { 'Cache-Control': 'no-store' } }));
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({ server: { middlewareMode: true, allowedHosts: true }, appType: 'spa' });
  app.use(vite.middlewares);
}
const port = Number(process.env.PORT || 3000);
const server = app.listen(port, '0.0.0.0', () => console.log(`HS Nexora ${production ? 'production' : 'development'} website listening on 0.0.0.0:${port}`));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => { close(); process.exit(0); }));
