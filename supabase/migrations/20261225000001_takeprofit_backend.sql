-- ============================================================================
-- TAKEPROFIT.CLOUD — Production Supabase Postgres Schema & Strict RLS Policies
-- Project: https://fagcbnlhpzdmfpdslvmp.supabase.co
-- Run once in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- Private schema for privileged helper / trigger functions (not exposed via Data API)
create schema if not exists private;

-- ----------------------------------------------------------------------------
-- 1. PROFILES & ROLE-BASED ACCESS CONTROL (member | admin)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_email on public.profiles (email);

alter table public.profiles enable row level security;

-- Helper function in private schema to check admin role without RLS recursion
create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Auto-create profile on signup / Google OAuth sign-in
-- Strictly grants 'admin' role ONLY to drminhdat.work@gmail.com
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  assigned_role text;
begin
  assigned_role := case
    when lower(coalesce(new.email, '')) = 'drminhdat.work@gmail.com' then 'admin'
    else 'member'
  end;

  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(coalesce(new.email, ''), '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    assigned_role
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
    role = case
      when lower(excluded.email) = 'drminhdat.work@gmail.com' then 'admin'
      else public.profiles.role
    end,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Profiles RLS policies
drop policy if exists "Users read own profile or admin reads all" on public.profiles;
create policy "Users read own profile or admin reads all"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));

drop policy if exists "Users update own profile safely" on public.profiles;
create policy "Users update own profile safely"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role = (select p.role from public.profiles p where p.id = (select auth.uid()))
  );

drop policy if exists "Admins update any profile" on public.profiles;
create policy "Admins update any profile"
  on public.profiles
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 2. CMS ARTICLES (SEO Articles)
-- ----------------------------------------------------------------------------
create table if not exists public.cms_articles (
  slug text primary key,
  title text not null,
  excerpt text not null default '',
  category_slug text not null default 'kien-thuc-forex',
  category_name text not null default 'Forex Trading Academy',
  date text not null default '',
  read_minutes integer not null default 6,
  author text not null default 'NGUYEN DAT',
  author_role text not null default 'Founder — TAKEPROFIT',
  sources_count integer not null default 3,
  sponsored boolean not null default false,
  starter_order integer,
  visual_type text not null default 'macro',
  sections jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  sources jsonb not null default '[]'::jsonb,
  is_deleted boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists idx_cms_articles_category on public.cms_articles (category_slug) where not is_deleted;
create index if not exists idx_cms_articles_updated on public.cms_articles (updated_at desc);

alter table public.cms_articles enable row level security;

drop policy if exists "Public read active articles" on public.cms_articles;
create policy "Public read active articles"
  on public.cms_articles
  for select
  to anon, authenticated
  using (not is_deleted or (select private.is_admin()));

drop policy if exists "Admins insert articles" on public.cms_articles;
create policy "Admins insert articles"
  on public.cms_articles
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins update articles" on public.cms_articles;
create policy "Admins update articles"
  on public.cms_articles
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins delete articles" on public.cms_articles;
create policy "Admins delete articles"
  on public.cms_articles
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 3. CMS BROKERS (Broker Rankings & Trader / IB Referral Links)
-- ----------------------------------------------------------------------------
create table if not exists public.cms_brokers (
  id text primary key,
  slug text not null unique,
  name text not null,
  short_code text not null default 'BRK',
  brand_bg text not null default '#0b0e14',
  brand_fg text not null default '#00e676',
  brand_accent text,
  logo_url text,
  trader_ref_url text,
  ib_ref_url text,
  ib_badge text,
  ib_highlights jsonb not null default '[]'::jsonb,
  tp_score numeric(3, 1),
  tp_reviews integer not null default 0,
  tp_url text not null default '',
  fpa_score numeric(3, 1),
  fpa_reviews integer not null default 0,
  fpa_url text not null default '',
  overall_score numeric(3, 1) not null default 4.0,
  founded integer not null default 2010,
  headquarters text not null default '',
  licenses jsonb not null default '[]'::jsonb,
  min_deposit text not null default '100 USD',
  max_leverage text not null default '1:500',
  spread_from text not null default '0.0 pip',
  platforms jsonb not null default '[]'::jsonb,
  status text not null default 'active' check (status in ('active', 'warning', 'inactive')),
  warning_note text,
  featured boolean not null default false,
  summary text not null default '',
  pros jsonb not null default '[]'::jsonb,
  cons jsonb not null default '[]'::jsonb,
  account_types jsonb not null default '[]'::jsonb,
  is_deleted boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists idx_cms_brokers_status_score on public.cms_brokers (status, overall_score desc) where not is_deleted;

alter table public.cms_brokers enable row level security;

drop policy if exists "Public read active brokers" on public.cms_brokers;
create policy "Public read active brokers"
  on public.cms_brokers
  for select
  to anon, authenticated
  using (not is_deleted or (select private.is_admin()));

drop policy if exists "Admins insert brokers" on public.cms_brokers;
create policy "Admins insert brokers"
  on public.cms_brokers
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins update brokers" on public.cms_brokers;
create policy "Admins update brokers"
  on public.cms_brokers
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins delete brokers" on public.cms_brokers;
create policy "Admins delete brokers"
  on public.cms_brokers
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 4. CMS ALGO / BOT TRADE CATALOG (Google Drive Trial Downloads)
-- ----------------------------------------------------------------------------
create table if not exists public.cms_algo_bots (
  id text primary key,
  slug text not null unique,
  name text not null,
  logo_url text,
  category text not null default 'cBot' check (category in ('cBot', 'Indicator', 'Tool', 'EA')),
  platform text not null default 'cTrader (.NET 6)',
  version text not null default 'v1.0.0',
  timeframe text not null default 'H1 – H4',
  markets text not null default 'GBP/USD, EUR/USD, XAU/USD',
  tagline text not null default '',
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  metrics jsonb not null default '{}'::jsonb,
  google_drive_url text not null,
  setup_parameter_url text,
  setup_parameter_file_name text,
  trial_days integer not null default 14,
  file_name text not null default '',
  file_size text not null default '',
  license_product_id text,
  documents jsonb not null default '[]'::jsonb,
  rating numeric(3,1) not null default 4.9,
  downloads integer not null default 320,
  price_label text not null default 'Free Trial · VIP via IB',
  is_active boolean not null default true,
  featured boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.cms_algo_bots add column if not exists documents jsonb not null default '[]'::jsonb;
alter table public.cms_algo_bots add column if not exists rating numeric(3,1) not null default 4.9;
alter table public.cms_algo_bots add column if not exists downloads integer not null default 320;
alter table public.cms_algo_bots add column if not exists price_label text not null default 'Free Trial · VIP via IB';
alter table public.cms_algo_bots add column if not exists is_active boolean not null default true;
alter table public.cms_algo_bots add column if not exists setup_parameter_url text;
alter table public.cms_algo_bots add column if not exists setup_parameter_file_name text;

create index if not exists idx_cms_algo_bots_category on public.cms_algo_bots (category);

alter table public.cms_algo_bots enable row level security;

drop policy if exists "Public read algo bots" on public.cms_algo_bots;
create policy "Public read algo bots"
  on public.cms_algo_bots
  for select
  to anon, authenticated
  using (is_active or (select private.is_admin()));

drop policy if exists "Admins insert algo bots" on public.cms_algo_bots;
create policy "Admins insert algo bots"
  on public.cms_algo_bots
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins update algo bots" on public.cms_algo_bots;
create policy "Admins update algo bots"
  on public.cms_algo_bots
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins delete algo bots" on public.cms_algo_bots;
create policy "Admins delete algo bots"
  on public.cms_algo_bots
  for delete
  to authenticated
  using ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- 5. CTRADER LICENSE KEYS (Admin Managed + Member Self-View by Email)
-- ----------------------------------------------------------------------------
create table if not exists public.ctrader_licenses (
  id text primary key,
  token text not null,
  product_id text not null,
  customer_name text not null default '',
  customer_email text not null default '',
  account_numbers text not null default '*',
  broker_constraint text not null default '*',
  environment text not null default 'both' check (environment in ('both', 'live', 'demo')),
  plan_label text not null default 'Annual (365d)',
  max_devices integer not null default 2,
  bound_hwid text,
  status text not null default 'active' check (status in ('active', 'suspended', 'revoked')),
  issued_at timestamptz not null default now(),
  expires_at_epoch_sec bigint not null default 0,
  last_check_at timestamptz,
  notes text not null default '',
  updated_at timestamptz not null default now()
);

create index if not exists idx_ctrader_licenses_email on public.ctrader_licenses (lower(customer_email));
create index if not exists idx_ctrader_licenses_status on public.ctrader_licenses (status);

alter table public.ctrader_licenses enable row level security;

drop policy if exists "Admins or owning member read licenses" on public.ctrader_licenses;
create policy "Admins or owning member read licenses"
  on public.ctrader_licenses
  for select
  to authenticated
  using (
    (select private.is_admin())
    or lower(customer_email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  );

drop policy if exists "Admins insert licenses" on public.ctrader_licenses;
create policy "Admins insert licenses"
  on public.ctrader_licenses
  for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admins update licenses" on public.ctrader_licenses;
create policy "Admins update licenses"
  on public.ctrader_licenses
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admins delete licenses" on public.ctrader_licenses;
create policy "Admins delete licenses"
  on public.ctrader_licenses
  for delete
  to authenticated
  using ((select private.is_admin()));

-- Idempotent column addition if table already existed before logo_url was added
alter table public.cms_algo_bots add column if not exists logo_url text;

-- ----------------------------------------------------------------------------
-- 6. EXPLICIT DATA API GRANTS
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.cms_articles, public.cms_brokers, public.cms_algo_bots to anon, authenticated;
grant insert, update, delete on public.cms_articles, public.cms_brokers, public.cms_algo_bots, public.ctrader_licenses to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.ctrader_licenses to authenticated;

-- Ensure drminhdat.work@gmail.com has 'admin' role if already registered in auth.users / public.profiles
insert into public.profiles (id, email, full_name, avatar_url, role)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', 'NGUYEN DAT'),
  coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
  'admin'
from auth.users u
where lower(coalesce(u.email, '')) = 'drminhdat.work@gmail.com'
on conflict (id) do update set
  role = 'admin',
  updated_at = now();

update public.profiles
set role = 'admin', updated_at = now()
where lower(email) = 'drminhdat.work@gmail.com';

-- Demote any other non-authorized profiles back to 'member'
update public.profiles
set role = 'member', updated_at = now()
where lower(email) <> 'drminhdat.work@gmail.com' and role = 'admin';
