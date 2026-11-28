import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';

// Supabase initializes its realtime client even when this application only uses
// REST/storage/auth. Node 20 has no native WebSocket; supply the server transport
// explicitly so adding real credentials cannot crash the entire website.
export function createServerSupabaseClient(url, key, options = {}) {
  return createClient(url, key, {
    ...options,
    realtime: { ...options.realtime, transport: WebSocket },
    auth: { persistSession: false, autoRefreshToken: false, ...options.auth },
  });
}
