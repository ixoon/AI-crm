-- Safe to re-run: auth schema, trigger, RLS, backfill existing auth users

do $$
begin
  create type user_role as enum ('company_owner', 'client');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  full_name  text,
  email      text,
  phone      text,
  role       user_role not null default 'client',
  created_at timestamptz not null default now()
);

create table if not exists public.companies (
  id                  uuid primary key default gen_random_uuid(),
  owner_id            uuid not null references auth.users (id) on delete cascade,
  name                text not null,
  slug                text not null unique,
  industry            text,
  logo_url            text,
  phone               text,
  email               text,
  address             text,
  accent_color        text default 'indigo',
  subscription_status text default 'trial',
  subscription_plan   text default 'free',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists companies_owner_id_idx on public.companies (owner_id);

alter table public.profiles enable row level security;
alter table public.companies enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Company owners read own company" on public.companies;
create policy "Company owners read own company"
  on public.companies for select
  using (owner_id = auth.uid());

drop policy if exists "Company owners manage own company" on public.companies;
create policy "Company owners manage own company"
  on public.companies for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  chosen_role user_role;
  meta_role text;
begin
  meta_role := new.raw_user_meta_data ->> 'role';

  if meta_role in ('company_owner', 'client') then
    chosen_role := meta_role::user_role;
  else
    chosen_role := 'client';
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    chosen_role
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Backfill profiles for users created before the trigger existed
insert into public.profiles (id, email, full_name, role)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'full_name', ''),
  case
    when (u.raw_user_meta_data ->> 'role') = 'company_owner' then 'company_owner'::user_role
    else 'client'::user_role
  end
from auth.users u
where not exists (
  select 1 from public.profiles p where p.id = u.id
);
