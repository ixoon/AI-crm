-- Services catalog per company + updated_at on companies

create table if not exists public.services (
  id               uuid primary key default gen_random_uuid(),
  company_id       uuid not null references public.companies (id) on delete cascade,
  name             text not null,
  duration_minutes int not null default 30 check (duration_minutes > 0),
  price            numeric(10, 2),
  is_active        boolean not null default true,
  created_at       timestamptz not null default now()
);

create index if not exists services_company_id_idx on public.services (company_id);

alter table public.services enable row level security;

drop policy if exists "Company owners manage services" on public.services;
create policy "Company owners manage services"
  on public.services
  for all
  using (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  )
  with check (
    company_id in (
      select id from public.companies where owner_id = auth.uid()
    )
  );

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists companies_set_updated_at on public.companies;
create trigger companies_set_updated_at
  before update on public.companies
  for each row
  execute function public.set_updated_at();
