-- ApexVault Capital - Complete Supabase Schema & RLS (v2.1)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text default '',
  inviter_code text default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  is_active boolean not null default true,
  preferences jsonb not null default '{"notifications": true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists inviter_code text default '';

create table if not exists public.activity_logs (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete set null,
  event_type text not null,
  path text not null default '/',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.tracked_wallets (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete cascade,
  label text not null,
  network text not null,
  address text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.strategies (
  id bigint generated always as identity primary key,
  name text not null,
  asset text not null,
  apy_range text not null,
  risk_tier text not null default 'Moderate',
  min_allocation text not null default '$5,000',
  description text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = uid and role = 'admin' and is_active = true);
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'full_name', ''), 'user')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.activity_logs enable row level security;
alter table public.tracked_wallets enable row level security;
alter table public.strategies enable row level security;

drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select to authenticated using (auth.uid() = id or public.is_admin(auth.uid()));

drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles for update to authenticated using (auth.uid() = id or public.is_admin(auth.uid())) with check (auth.uid() = id or public.is_admin(auth.uid()));

drop policy if exists "activity_insert" on public.activity_logs;
create policy "activity_insert" on public.activity_logs for insert to anon, authenticated with check (true);

drop policy if exists "activity_select" on public.activity_logs;
create policy "activity_select" on public.activity_logs for select to authenticated using (user_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "wallets_all_own_or_admin" on public.tracked_wallets;
create policy "wallets_all_own_or_admin" on public.tracked_wallets for all to authenticated using (user_id = auth.uid() or public.is_admin(auth.uid())) with check (user_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "strategies_public_read" on public.strategies;
create policy "strategies_public_read" on public.strategies for select to anon, authenticated using (is_active = true);

alter publication supabase_realtime add table public.profiles;
alter publication supabase_realtime add table public.activity_logs;
