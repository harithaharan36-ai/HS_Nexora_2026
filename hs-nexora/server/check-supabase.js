import 'dotenv/config';
import { createServerSupabaseClient as createClient } from './supabase-client.js';
const required = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'ADMIN_SESSION_SECRET'];
const missing = required.filter(key => !process.env[key]);
if (missing.length) { console.error('Live Supabase check NOT RUN. Missing server settings: ' + missing.join(', ')); process.exit(1); }
if (process.env.ADMIN_SESSION_SECRET.length < 32) { console.error('ADMIN_SESSION_SECRET must have at least 32 random characters.'); process.exit(1); }
try {
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const { error: ordersError } = await sb.from('orders').select('order_id,colour_hex_codes,primary_colour,colour_preferences,font_count,uploaded_files,client_request_id').limit(1);
  if (ordersError) throw new Error('Orders table check failed. Confirm the project keys and migration.');
  for(const table of ['inquiries','hs_nexora_form_sessions']){
    const check=await sb.from(table).select(table==='inquiries'?'id':'token_hash').limit(1);
    if(check.error)throw new Error(table+' is missing or inaccessible. Apply migration 002.');
  }
  const { data: bucket, error: bucketError } = await sb.storage.getBucket('order-references');
  if (bucketError || !bucket || bucket.public) throw new Error('The order-references bucket is missing or is public. It must be private.');
  const { data: admins, error: adminError } = await sb.from('admin_users').select('user_id').limit(1);
  if (adminError) throw new Error('Admin membership table is missing or inaccessible.');
  const anon = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);
  const { data: publicRows } = await anon.from('orders').select('order_id').limit(1);
  if (publicRows?.length) throw new Error('SECURITY CHECK FAILED: an anonymous client could read an order. Review grants and RLS immediately.');
  for(const table of ['inquiries','hs_nexora_form_sessions']){const probe=await anon.from(table).select('*').limit(1);if(!probe.error||probe.data?.length)throw new Error('SECURITY CHECK FAILED: anonymous access to '+table+' was not denied.');}
  console.log('Inquiry/session checks passed: cloud tables reachable and anonymous access denied.');
  console.log('Customer order checks passed: order columns reachable, private reference bucket, and anonymous probe returned no order data.');
  if (admins?.length) console.log('Admin allow-list contains at least one member. Verify that member can sign in separately.');
  else {
    console.warn('ADMIN ACTION NEEDED: create your real Supabase Auth user and add its ID to public.admin_users. Customer submissions can work without an admin login; dashboard access remains denied.');
    if (process.argv.includes('--require-admin')) process.exitCode = 1;
  }
  console.log('Read-only check: no orders or files were created. For an opt-in real browser/save/private-file/WhatsApp-navigation test, run RUN_LIVE_ORDER_CHECK=yes node tests/live-order-check.mjs.');
  console.log('An empty anonymous probe alone does not prove every RLS policy. The opt-in test checks against a known saved QA row, with exact cleanup.');
} catch (error) { console.error(error.message); process.exitCode = 1; }
