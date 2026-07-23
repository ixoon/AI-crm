# Tech — Arhitektura AI-CRM

## 1. Tehnološki stack
- **Framework:** Next.js 16.2.11 (App Router) + React 19 + TypeScript.
  - ⚠️ Ova verzija Next.js-a ima breaking changes. Pre pisanja koda OBAVEZNO pročitati
    relevantni vodič u `node_modules/next/dist/docs/`.
- **Styling:** Tailwind CSS v4 + **shadcn/ui** komponente.
- **Tema:** `next-themes` — svetla osnova + tamni akcenti + toggle. Akcentna boja: indigo.
- **Backend / baza:** Supabase (Postgres + Auth + RLS + Storage).
- **Auth:** Supabase Auth (email/lozinka + Google/Microsoft OAuth), `@supabase/ssr`.
- **Email:** Brevo (transactional email API).
- **PDF:** `@react-pdf/renderer` (server-side generisanje PDF-a).
- **Deploy:** Vercel (frontend + API routes) + Supabase cloud.

## 2. Dev tooling / MCP
- **Supabase MCP** i **shadcn MCP** se konfigurišu za lakši razvoj (upravljanje šemom,
  dodavanje shadcn komponenti).
- Konfiguracija ide u `.cursor/mcp.json` (dodaje se u fazi setupa).

## 3. Struktura foldera (predlog)
```
app/
  (marketing)/            # javne stranice (landing)
  (auth)/                 # login, register
  book/[slug]/            # javno zakazivanje po firmi
  dashboard/              # zaštićena zona firme
    clients/
    appointments/
    services/
    settings/
  api/
    pdf/                  # generisanje PDF-a
    webhooks/             # (kasnije) PayPal itd.
components/
  ui/                     # shadcn komponente
  ...
lib/
  supabase/               # server & client helpers (@supabase/ssr)
  email/                  # Brevo klijent + template-i
  pdf/                    # PDF dokument komponente
docs/
```

## 4. Autentikacija i autorizacija
- Supabase Auth čuva korisnike u `auth.users`.
- Tabela `profiles` čuva `role` (`company_owner` | `client`).
- **Company owner** — pristupa samo podacima svoje firme.
- **Client** — pristupa samo svojim terminima.
- Zaštita ruta preko middleware-a (`@supabase/ssr`) + RLS na nivou baze.

## 5. Multi-tenancy (izolacija podataka)
- Model: **jedna baza + Row Level Security (RLS)** po `company_id`.
- Sve tabele koje pripadaju firmi imaju `company_id`.
- RLS politike dozvoljavaju pristup samo redovima firme čiji je `owner_id = auth.uid()`.
- Klijent pristupa svojim redovima preko veze `clients.user_id = auth.uid()`.
- Detalji šeme i politika u `docs/DB.md`.

## 6. Ključni tokovi

### 6.1 Zakazivanje (booking)
1. Klijent otvara `/book/[slug]`, uloguje se / registruje.
2. Bira uslugu, predlaže datum/vreme, unosi razlog dolaska.
3. Server kreira/poveže `clients` red za tu firmu i `appointments` sa statusom `pending`.
4. Kreira se `notifications` red za firmu + šalje se email firmi (Brevo).

### 6.2 Potvrda/odbijanje
1. Firma u dashboardu vidi termin `pending` + obaveštenje.
2. Potvrdi (`confirmed`) ili odbije (`cancelled`), opciono doda komentar.
3. Klijentu se šalje email sa ishodom (Brevo).

### 6.3 PDF
1. Firma na kartici klijenta klikne "Download PDF".
2. `app/api/pdf/route.ts` učita podatke + timeline i vrati PDF (`@react-pdf/renderer`)
   sa logom firme.

## 7. Email (Brevo)
- Transakcioni email preko Brevo API-ja iz server koda (API routes / server actions).
- Template-i: `new_booking` (firmi), `booking_confirmed` / `booking_rejected` (klijentu).
- API ključ u env varijablama, nikad na klijentu.

## 8. Environment varijable (predlog)
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=      # samo server
BREVO_API_KEY=                  # samo server
NEXT_PUBLIC_APP_URL=
```

## 9. Naplata (kasnije)
- Polja u `companies` (`subscription_status`, `subscription_plan`) su spremna.
- PayPal integracija (webhook u `app/api/webhooks/`) dodaje se u kasnijoj fazi.

## 10. Hosting
- **Vercel** za Next.js (Hobby plan za razvoj; Pro kad krene komercijalna naplata).
- **Supabase cloud** (Free tier) za bazu, auth, storage.
