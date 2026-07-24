-- Client interaction timeline (calls, visits, notes, etc.)

do $$
begin
  create type interaction_type as enum ('call', 'visit', 'note', 'appointment', 'email');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.interactions (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references public.companies (id) on delete cascade,
  client_id   uuid not null references public.clients (id) on delete cascade,
  type        interaction_type not null,
  content     text,
  occurred_at timestamptz not null default now(),
  created_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

create index if not exists interactions_client_occurred_idx
  on public.interactions (client_id, occurred_at desc);

alter table public.interactions enable row level security;

drop policy if exists "Company owners manage interactions" on public.interactions;
create policy "Company owners manage interactions"
  on public.interactions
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
