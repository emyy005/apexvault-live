-- ============================================================================
-- APEXVAULT PRODUCTION POSTGRESQL SCHEMA & ROW-LEVEL SECURITY (RLS)
-- Execute this entire script in your Supabase SQL Editor
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES TABLE (Linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text,
  role text not null default 'client' check (role in ('client', 'admin')),
  balance numeric(18, 2) not null default 0.00,
  created_at timestamptz not null default now()
);

-- Auto-create profile when a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, balance)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'client',
    0.00
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function to check admin role without RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 2. DEPOSITS TABLE
create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  asset text not null,
  amount numeric(18, 2) not null check (amount > 0),
  txid text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- 3. WITHDRAWALS TABLE
create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  asset text not null,
  amount numeric(18, 2) not null check (amount > 0),
  destination_address text not null,
  outbound_txid text,
  status text not null default 'pending' check (status in ('pending', 'settled', 'rejected')),
  created_at timestamptz not null default now()
);

-- 4. PUBLIC PROOF-OF-SETTLEMENT LEDGER
create table if not exists public.public_ledger (
  id uuid primary key default gen_random_uuid(),
  asset text not null,
  amount numeric(18, 2) not null,
  destination_masked text not null,
  txid text not null,
  created_at timestamptz not null default now()
);

-- 5. CUSTODY WALLETS (Admin-managed deposit addresses)
create table if not exists public.custody_wallets (
  id uuid primary key default gen_random_uuid(),
  asset text unique not null,
  address text not null,
  updated_at timestamptz not null default now()
);

-- 6. VAULT STRATEGIES
create table if not exists public.strategies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  apy numeric(5, 2) not null,
  lockup_days int not null default 30,
  min_deposit numeric(18, 2) not null default 1000,
  description text,
  active boolean not null default true
);

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.deposits enable row level security;
alter table public.withdrawals enable row level security;
alter table public.public_ledger enable row level security;
alter table public.custody_wallets enable row level security;
alter table public.strategies enable row level security;

-- Profiles policies
create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "Admins update profiles" on public.profiles
  for update using (public.is_admin());

-- Deposits policies
create policy "Users view own deposits" on public.deposits
  for select using (auth.uid() = user_id or public.is_admin());
create policy "Users insert own deposits" on public.deposits
  for insert with check (auth.uid() = user_id);
create policy "Admins update deposits" on public.deposits
  for update using (public.is_admin());

-- Withdrawals policies
create policy "Users view own withdrawals" on public.withdrawals
  for select using (auth.uid() = user_id or public.is_admin());
create policy "Users insert own withdrawals" on public.withdrawals
  for insert with check (auth.uid() = user_id);
create policy "Admins update withdrawals" on public.withdrawals
  for update using (public.is_admin());

-- Public Ledger policies (Public read, admin write)
create policy "Anyone can read public ledger" on public.public_ledger
  for select using (true);
create policy "Admins insert public ledger" on public.public_ledger
  for insert with check (public.is_admin());

-- Custody Wallets policies (Authenticated read, admin write)
create policy "Authenticated users read custody wallets" on public.custody_wallets
  for select using (auth.role() = 'authenticated' or public.is_admin());
create policy "Admins manage custody wallets" on public.custody_wallets
  for all using (public.is_admin());

-- Strategies policies (Public read, admin write)
create policy "Anyone can read strategies" on public.strategies
  for select using (true);
create policy "Admins manage strategies" on public.strategies
  for all using (public.is_admin());

-- ============================================================================
-- SEED DEFAULT DATA
-- ============================================================================
insert into public.custody_wallets (asset, address) values
  ('USDT_TRC20', 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE'),
  ('USDC_ERC20', '0x71C7656EC7ab88b098defB751B7401B5f6d8976F'),
  ('BTC', 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh'),
  ('ETH', '0x71C7656EC7ab88b098defB751B7401B5f6d8976F')
on conflict (asset) do nothing;

insert into public.strategies (name, apy, lockup_days, min_deposit, description, active) values
  ('Sovereign T-Bill Treasury Vault', 6.80, 0, 1000, 'Liquid short-duration US Treasury backed stablecoin reserve with daily yield accrual.', true),
  ('Delta-Neutral Basis Arbitrage', 11.40, 30, 10000, 'Market-neutral funding rate capture across tier-1 institutional liquidity venues.', true),
  ('Prime Multi-Sig Yield Tranche', 14.80, 90, 50000, 'Institutional bespoke liquidity provisioning with segregated cold-vault collateral.', true);
