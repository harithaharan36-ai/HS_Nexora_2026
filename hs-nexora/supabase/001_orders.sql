-- Run once in your own Supabase SQL editor. No private credentials belong here.
begin;
create table if not exists public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;
create policy "Admins may identify their own membership" on public.admin_users for select to authenticated using (user_id = (select auth.uid()));
create or replace function public.is_hs_admin() returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_hs_admin() from public;
grant execute on function public.is_hs_admin() to authenticated;

create table if not exists public.orders (
 order_id text primary key,
 client_request_id uuid not null unique,
 customer_name text not null check(char_length(customer_name) between 2 and 100),
 email text not null,
 whatsapp_number text not null,
 country text not null default '',
 service_type text not null check (service_type in ('Website Development','Poster Design','Logo Design','Surprise Website','Storytelling Website','UI/UX Design','Other Custom Design')),
 project_name text not null,
 project_purpose text not null,
 project_description text not null,
 target_audience text not null default '',
 website_type text not null default '',
 number_of_pages text not null default '',
 special_occasion text not null default '',
 story_type text not null default '',
 service_extras jsonb not null default '{}',
 selected_palette jsonb not null,
 colour_hex_codes text[] not null check(array_length(colour_hex_codes,1)=4),
 primary_colour text not null check(primary_colour ~ '^#[0-9A-Fa-f]{6}$'),
 secondary_colour text not null check(secondary_colour ~ '^#[0-9A-Fa-f]{6}$'),
 background_colour text not null check(background_colour ~ '^#[0-9A-Fa-f]{6}$'),
 accent_colour text not null check(accent_colour ~ '^#[0-9A-Fa-f]{6}$'),
 colour_preferences jsonb not null default '{}',
 font_count text not null check(font_count in ('1','2','3')),
 heading_font text not null,
 body_font text not null,
 highlight_font text not null default '',
 design_style text[] not null,
 background_style text not null,
 layout_style text not null,
 animation_preference text not null,
 theme text not null,
 design_references text not null default '',
 additional_requirements text not null default '',
 budget text not null,
 delivery_date date,
 reference_urls text[] not null default '{}',
 uploaded_files jsonb not null default '[]',
 order_status text not null default 'Pending' check(order_status in ('Pending','Reviewed','In Progress','Completed','Cancelled')),
 created_at timestamptz not null default now()
);
grant all on public.orders, public.admin_users to service_role;
create index if not exists orders_created_idx on public.orders(created_at desc);
create index if not exists orders_service_idx on public.orders(service_type);
create index if not exists orders_status_idx on public.orders(order_status);
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select on public.orders to authenticated;
grant update(order_status) on public.orders to authenticated;
create policy "Studio admins may read orders" on public.orders for select to authenticated using ((select public.is_hs_admin()));
create policy "Studio admins may update status" on public.orders for update to authenticated using ((select public.is_hs_admin())) with check ((select public.is_hs_admin()));
-- No anonymous/customer SELECT, INSERT, UPDATE or DELETE policy. Public submissions
-- go through the validated/rate-limited server with its secret service-role key.

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('order-references','order-references',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy "Studio admins read private references" on storage.objects for select to authenticated using(bucket_id='order-references' and (select public.is_hs_admin()));
-- Uploads and cleanup are server-only. No public storage policies or public URLs.
commit;

-- BOOTSTRAP ADMIN (run separately after creating a user in Authentication > Users):
-- Replace the email with your real admin email, then run the statement below.
-- Never allow customers to write to admin_users.
-- insert into public.admin_users(user_id)
-- select id from auth.users where lower(email)=lower('REPLACE_WITH_YOUR_ADMIN_EMAIL')
-- on conflict(user_id) do nothing;
