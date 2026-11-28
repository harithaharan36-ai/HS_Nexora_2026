-- Additive migration: does NOT alter orders, admin_users, Auth or Storage.
create table if not exists public.inquiries (
 id text primary key,
 name text not null,
 email text not null,
 whatsapp text,
 service text not null,
 description text not null,
 created_at timestamptz not null default now(),
 notification_status text not null default 'not_configured',
 session_hash text unique,
 source text not null default 'website'
);
create index if not exists inquiries_created_at_idx on public.inquiries(created_at desc);

-- Durable, opaque form tokens: no instance affinity or persistent local disk.
-- Only hashes are stored; expired sessions cannot authorize a submission.
create table if not exists public.hs_nexora_form_sessions (
 token_hash text primary key,
 scope text not null check (scope in ('inquiry','order')),
 ip_hash text not null,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null,
 request_id text
);
create index if not exists hs_nexora_form_sessions_expiry_idx on public.hs_nexora_form_sessions(expires_at);

alter table public.inquiries enable row level security;
alter table public.hs_nexora_form_sessions enable row level security;
revoke all on public.inquiries, public.hs_nexora_form_sessions from anon, authenticated;
grant select, insert, update, delete on public.inquiries, public.hs_nexora_form_sessions to service_role;
-- No browser policies: these tables are accessible only through server APIs.
-- Expired session hashes can be purged by a server-only maintenance job:
-- delete from public.hs_nexora_form_sessions where expires_at < now() - interval '1 day';
