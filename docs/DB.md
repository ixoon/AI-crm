# DB — Šema baze (Supabase / Postgres)

Sve tabele su u `public` šemi. Multi-tenancy je preko **RLS po `company_id`**.
Primary key je `uuid` (`gen_random_uuid()`), vremena su `timestamptz`.

## 1. Pregled tabela
| Tabela | Opis |
|---|---|
| `profiles` | Prošireni podaci korisnika (veza na `auth.users`), role |
| `companies` | Firme (1 firma = 1 owner nalog) |
| `clients` | CRM zapisi klijenata u vlasništvu firme |
| `services` | Usluge koje firma nudi |
| `appointments` | Termini (sa statusom potvrde) |
| `interactions` | Timeline interakcija po klijentu |
| `notifications` | In-dashboard obaveštenja za firmu |

## 2. Enumeracije
```sql
create type user_role as enum ('company_owner', 'client');
create type appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
create type appointment_creator as enum ('client', 'company');
create type interaction_type as enum ('call', 'visit', 'note', 'appointment', 'email');
create type notification_type as enum ('new_booking', 'cancellation', 'system');
```

## 3. Tabele

### 3.1 profiles
```sql
create table profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text,
  email      text,
  phone      text,
  role       user_role not null default 'client',
  created_at timestamptz not null default now()
);
```

### 3.2 companies
```sql
create table companies (
  id                  uuid primary key default gen_random_uuid(),
  owner_id            uuid not null references auth.users(id) on delete cascade,
  name                text not null,
  slug                text not null unique,          -- javni booking link: /book/[slug]
  industry            text,                           -- dentist | mechanic | salon | other
  logo_url            text,
  phone               text,
  email               text,
  address             text,
  accent_color        text default 'indigo',
  subscription_status text default 'trial',           -- trial | active | inactive
  subscription_plan   text default 'free',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index on companies (owner_id);
```

### 3.3 clients
```sql
create table clients (
  id            uuid primary key default gen_random_uuid(),
  company_id    uuid not null references companies(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete set null, -- ako klijent ima nalog
  name          text not null,
  email         text,
  phone         text,
  address       text,
  notes         text,
  custom_fields jsonb not null default '{}'::jsonb,   -- polja specifična za struku
  last_call_at  timestamptz,
  last_visit_at timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index on clients (company_id);
create index on clients (user_id);
```

### 3.4 services
```sql
create table services (
  id               uuid primary key default gen_random_uuid(),
  company_id       uuid not null references companies(id) on delete cascade,
  name             text not null,
  duration_minutes int not null default 30,
  price            numeric(10,2),
  is_active        boolean not null default true,
  created_at       timestamptz not null default now()
);
create index on services (company_id);
```

### 3.5 appointments
```sql
create table appointments (
  id              uuid primary key default gen_random_uuid(),
  company_id      uuid not null references companies(id) on delete cascade,
  client_id       uuid not null references clients(id) on delete cascade,
  service_id      uuid references services(id) on delete set null,
  starts_at       timestamptz not null,
  ends_at         timestamptz,
  status          appointment_status not null default 'pending',
  reason          text,                               -- razlog dolaska
  company_comment text,                               -- komentar firme na termin
  created_by      appointment_creator not null default 'client',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index on appointments (company_id, status);
create index on appointments (client_id);
create index on appointments (starts_at);
```

### 3.6 interactions (timeline)
```sql
create table interactions (
  id          uuid primary key default gen_random_uuid(),
  company_id  uuid not null references companies(id) on delete cascade,
  client_id   uuid not null references clients(id) on delete cascade,
  type        interaction_type not null,
  content     text,
  occurred_at timestamptz not null default now(),
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index on interactions (client_id, occurred_at desc);
```

### 3.7 notifications
```sql
create table notifications (
  id                     uuid primary key default gen_random_uuid(),
  company_id             uuid not null references companies(id) on delete cascade,
  type                   notification_type not null,
  title                  text not null,
  body                   text,
  related_appointment_id uuid references appointments(id) on delete cascade,
  is_read                boolean not null default false,
  created_at             timestamptz not null default now()
);
create index on notifications (company_id, is_read);
```

## 4. Row Level Security (RLS)

Uključivanje RLS na svim tabelama:
```sql
alter table profiles      enable row level security;
alter table companies     enable row level security;
alter table clients       enable row level security;
alter table services      enable row level security;
alter table appointments  enable row level security;
alter table interactions  enable row level security;
alter table notifications enable row level security;
```

Pomoćna napomena: firma je "vlasnik" reda kada je `companies.owner_id = auth.uid()`.

### 4.1 profiles
```sql
create policy "own profile - select" on profiles
  for select using (id = auth.uid());
create policy "own profile - update" on profiles
  for update using (id = auth.uid());
create policy "own profile - insert" on profiles
  for insert with check (id = auth.uid());
```

### 4.2 companies
```sql
create policy "owner reads own company" on companies
  for select using (owner_id = auth.uid());
create policy "owner manages own company" on companies
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
-- Javni booking: čitanje osnovnih podataka firme po slug-u rešiti preko
-- posebne RPC/handler rute (server), ne otvarati celu tabelu anon korisnicima.
```

### 4.3 clients / services / appointments / interactions / notifications
Obrazac (primer za `clients`, isti princip za ostale sa `company_id`):
```sql
create policy "company owner manages clients" on clients
  for all
  using      (company_id in (select id from companies where owner_id = auth.uid()))
  with check (company_id in (select id from companies where owner_id = auth.uid()));

-- Klijent vidi svoje klijent-zapise (ako ima nalog):
create policy "client reads own client record" on clients
  for select using (user_id = auth.uid());
```

Za `appointments` (klijent vidi/kreira svoje termine):
```sql
create policy "company owner manages appointments" on appointments
  for all
  using      (company_id in (select id from companies where owner_id = auth.uid()))
  with check (company_id in (select id from companies where owner_id = auth.uid()));

create policy "client reads own appointments" on appointments
  for select using (
    client_id in (select id from clients where user_id = auth.uid())
  );

create policy "client creates own appointment" on appointments
  for insert with check (
    created_by = 'client'
    and client_id in (select id from clients where user_id = auth.uid())
  );
```

> Napomena: kompletne politike za `services` (klijent treba read pristup aktivnim
> uslugama firme radi zakazivanja), `interactions` i `notifications` finalizuju se
> tokom setupa. Preporuka: čitanje javnih podataka za booking ide preko server rute
> sa `service_role` ključem umesto širokih anon politika.

## 5. Trigeri (predlog)
- `updated_at` auto-update trigger na `companies`, `clients`, `appointments`.
- On `auth.users` insert → kreiraj `profiles` red (Supabase trigger/hook).
- On `appointments` insert (od strane klijenta) → kreiraj `notifications` red za firmu.

## 6. Storage (Supabase)
- Bucket `logos` — logo firme (koristi se u PDF-u i UI-ju).
- (Opciono kasnije) bucket za PDF izveštaje ako se budu čuvali.
