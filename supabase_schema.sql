-- ApexVault Capital Safe Idempotent Schema (v9)
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'client',
  balance numeric not null default 0,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

create table if not exists public.custody_wallets (
  asset text primary key,
  address text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.strategies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  apy numeric not null,
  lockup_days int not null default 30,
  min_deposit numeric not null default 500,
  description text,
  active boolean not null default true
);

create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  asset text not null,
  amount numeric not null,
  txid text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  asset text not null,
  amount numeric not null,
  destination_address text not null,
  outbound_txid text,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.public_ledger (
  id uuid primary key default gen_random_uuid(),
  asset text not null,
  amount numeric not null,
  masked_txid text not null,
  settled_at timestamptz not null default now()
);

create table if not exists public.site_content (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.tracked_wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null,
  chain text not null,
  address text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text unique not null,
  deposit_id uuid references public.deposits(id) on delete set null,
  user_id uuid not null references public.profiles(id) on delete cascade,
  client_email text not null,
  asset text not null,
  amount numeric not null,
  txid text,
  status text not null default 'issued',
  issued_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.custody_wallets enable row level security;
alter table public.strategies enable row level security;
alter table public.deposits enable row level security;
alter table public.withdrawals enable row level security;
alter table public.public_ledger enable row level security;
alter table public.site_content enable row level security;
alter table public.announcements enable row level security;
alter table public.tracked_wallets enable row level security;
alter table public.invoices enable row level security;

drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "Admins update profiles" on public.profiles;
create policy "Admins update profiles" on public.profiles for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read site_content" on public.site_content;
create policy "Public read site_content" on public.site_content for select using (true);
drop policy if exists "Admins manage site_content" on public.site_content;
create policy "Admins manage site_content" on public.site_content for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read announcements" on public.announcements;
create policy "Public read announcements" on public.announcements for select using (true);
drop policy if exists "Admins manage announcements" on public.announcements;
create policy "Admins manage announcements" on public.announcements for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public read ledger" on public.public_ledger;
create policy "Public read ledger" on public.public_ledger for select using (true);
drop policy if exists "Admins manage ledger" on public.public_ledger;
create policy "Admins manage ledger" on public.public_ledger for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users read own invoices" on public.invoices;
create policy "Users read own invoices" on public.invoices for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Admins manage invoices" on public.invoices;
create policy "Admins manage invoices" on public.invoices for all using (public.is_admin()) with check (public.is_admin());
