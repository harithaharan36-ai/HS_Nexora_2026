// Vercel Node function: export the handler; do NOT bind a port or open a database file.
import { createApp } from '../server/app.js';
const { app } = createApp();
export default app;
