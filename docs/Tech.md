# Tech — Arhitektura AI-CRM

## 1. Tehnološki stack
- **Framework:** Next.js 16.2.11 (App Router) + React 19 + TypeScript.
  - ⚠️ Ova verzija Next.js-a ima breaking changes. Pre pisanja koda OBAVEZNO pročitati
    relevantni vodič u `node_modules/next/dist/docs/`.
- **Styling:** Tailwind CSS v4 + **shadcn/ui** komponente.
- **Tema:** `next-themes` — svetla osnova + tamni akcenti + toggle. Akcentna boja: indigo.
- **Backend / baza:** Supabase (Postgres + Auth + RLS + Storage).
- **Auth:** Supabase Auth (email/lozinka + Google OAuth), `@supabase/ssr`.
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

## 8. Environment varijable
Kompletna lista sa komentarima je u `.env.example`. Sažeto: Supabase (URL, publishable
key, service role), `NEXT_PUBLIC_APP_URL`, Brevo (API key + sender), PayPal (mode,
client id/secret, webhook id) i `PAYMENTS_ENABLED` kao master prekidač za naplatu.

## 9. Naplata (PayPal Subscriptions)
- €5/mesec. Korisnik na `/subscribe` bira **plaćanje odmah** ili **7-dnevni free trial** —
  to su dva odvojena PayPal billing plana.
- Planovi i proizvod se kreiraju automatski pri prvom checkout-u i keširaju u
  `app_settings`, sa ključevima odvojenim po modu (`..._sandbox` / `..._live`).
- `lib/payments/` — `env.ts` (config), `paypal.ts` (API klijent), `actions.ts`
  (aktivacija), `subscription.ts` (statusi i pristup).
- Statusi u `companies.subscription_status`: `trial`, `active`, `incomplete`, `inactive`.
  Pristup dashboardu imaju `trial` i `active`; guard je u `app/dashboard/layout.tsx`.
- Webhook `app/api/webhooks/paypal/route.ts` verifikuje potpis kad je `PAYPAL_WEBHOOK_ID`
  postavljen i sinhronizuje status na otkazivanje/suspenziju/naplatu.
- `PAYMENTS_ENABLED=false` daje svim firmama pristup bez naplate (soft launch, testiranje).

## 10. Hosting i produkcija
- **Vercel** za Next.js (Hobby plan za razvoj; Pro kad krene komercijalna naplata).
- **Supabase cloud** (Free tier) za bazu, auth, storage.
- Produkcijski checklist: `docs/PRODUCTION.md`. Google OAuth: `docs/SUPABASE_AUTH.md`.
