-- Clients, appointments, notifications (MVP booking loop)

do $$
begin
  create type appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type appointment_creator as enum ('client', 'company');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type notification_type as enum ('new_booking', 'cancellation', 'system');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.clients (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references public.companies (id) on delete cascade,
  user_id       uuid references auth.users (id) on delete set null,
  name          text not null,
  email         text,
  phone         text,
  address       text,
  notes         text,
  custom_fields jsonb not null default '{}'::jsonb,
  last_call_at  timestamptz,
  last_visit_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists clients_company_id_idx on public.clients (company_id);
create index if not exists clients_user_id_idx on public.clients (user_id);
create unique index if not exists clients_company_user_unique
  on public.clients (company_id, user_id)
  where user_id is not null;

create table if not exists public.appointments (
  id              uuid primary key default gen_random_uuid(),
  company_id      uuid not null references public.companies (id) on delete cascade,
  client_id       uuid not null references public.clients (id) on delete cascade,
  service_id      uuid references public.services (id) on delete set null,
  starts_at       timestamptz not null,
  ends_at         timestamptz,
  status          appointment_status not null default 'pending',
  reason          text,
  company_comment text,
  created_by      appointment_creator not null default 'client',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists appointments_company_status_idx on public.appointments (company_id, status);
create index if not exists appointments_client_id_idx on public.appointments (client_id);
create index if not exists appointments_starts_at_idx on public.appointments (starts_at);

create table if not exists public.notifications (
  id                     uuid primary key default gen_random_uuid(),
  company_id             uuid not null references public.companies (id) on delete cascade,
  type                   notification_type not null,
  title                  text not null,
  body                   text,
  related_appointment_id uuid references public.appointments (id) on delete cascade,
  is_read                boolean not null default false,
  created_at             timestamptz not null default now()
);

create index if not exists notifications_company_read_idx on public.notifications (company_id, is_read);

drop trigger if exists clients_set_updated_at on public.clients;
create trigger clients_set_updated_at
  before update on public.clients
  for each row
  execute function public.set_updated_at();

drop trigger if exists appointments_set_updated_at on public.appointments;
create trigger appointments_set_updated_at
  before update on public.appointments
  for each row
  execute function public.set_updated_at();

alter table public.clients enable row level security;
alter table public.appointments enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "Company owners manage clients" on public.clients;
create policy "Company owners manage clients"
  on public.clients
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

drop policy if exists "Clients read own client records" on public.clients;
create policy "Clients read own client records"
  on public.clients for select
  using (user_id = auth.uid());

drop policy if exists "Company owners manage appointments" on public.appointments;
create policy "Company owners manage appointments"
  on public.appointments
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

drop policy if exists "Clients read own appointments" on public.appointments;
create policy "Clients read own appointments"
  on public.appointments for select
  using (
    client_id in (
      select id from public.clients where user_id = auth.uid()
    )
  );

drop policy if exists "Clients create own appointments" on public.appointments;
create policy "Clients create own appointments"
  on public.appointments for insert
  with check (
    created_by = 'client'
    and client_id in (
      select id from public.clients where user_id = auth.uid()
    )
  );

drop policy if exists "Company owners manage notifications" on public.notifications;
create policy "Company owners manage notifications"
  on public.notifications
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
