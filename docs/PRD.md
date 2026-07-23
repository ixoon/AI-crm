# PRD — AI-CRM za male firme

## 1. Pregled proizvoda
AI-CRM je web aplikacija za male firme i preduzetnike (zubari, automehaničari, saloni,
i slično) za vođenje klijenata i zakazivanje termina. Aplikacija je **generička** — ista
za svaku delatnost — a razlike između struka se rešavaju kroz konfigurabilne usluge i
fleksibilna polja, a ne kroz poseban kod.

- **Cilj:** jednostavan, moderan alat gde firma vodi bazu klijenata i prima/potvrđuje
  termine, uz email komunikaciju.
- **Jezik interfejsa:** engleski.
- **Naplata:** firme kasnije plaćaju ~5€/mesec (PayPal). U prvoj verziji naplata je
  odložena, ali baza je pripremljena za pretplatu.

## 2. Tipovi korisnika
1. **Company owner** — jedna firma = jedan nalog. Vidi dashboard, klijente, termine,
   usluge, generiše PDF, potvrđuje/odbija termine.
2. **Client (end customer)** — pravi svoj nalog i zakazuje termin kod firme preko
   javnog linka firme. Vidi svoje termine i njihov status.

## 3. Osnovne funkcionalnosti (MVP)

### 3.1 Autentikacija
- Registracija/prijava: email + lozinka **i** Google/Microsoft OAuth (Supabase Auth).
- Dva role-a: `company_owner` i `client`.

### 3.2 Upravljanje klijentima (CRM)
- Firma dodaje/menja/briše klijente: ime, telefon, email, adresa, napomene.
- Beleženje **poslednjeg poziva** i **poslednje posete** (datum/vreme).
- **Custom fields (JSONB)** po klijentu za podatke specifične za struku
  (npr. tablica/VIN za automehaničara, alergije za zubara).
- **Timeline** interakcija po klijentu (pozivi, posete, napomene, termini, email-ovi).

### 3.3 Usluge (Services)
- Firma definiše svoju listu usluga (naziv, trajanje, opciono cena).
- Pri registraciji firma bira delatnost → ponudimo **industrijske presete**
  (unapred popunjene usluge) koje može da menja.

### 3.4 Zakazivanje termina
- Svaka firma ima **javni link za zakazivanje** (`/book/[slug]`).
- Klijent (ulogovan) bira uslugu, predlaže datum/vreme i unosi **razlog dolaska**.
- Termin se kreira sa statusom **`pending`** (na čekanju).
- Firma u dashboardu vidi termin na čekanju i **potvrđuje ili odbija**; može da
  ostavi **komentar na termin**.
- **Otkazivanje/izmenu radi samo firma** (klijent ne otkazuje sam u ovoj verziji).

### 3.5 Obaveštenja i email (Brevo)
- Kad klijent zakaže:
  - firma dobija **in-dashboard obaveštenje** + **email**;
- Kad firma potvrdi ili odbije:
  - klijent dobija **email** sa ishodom.
- **Bez podsetnika pre termina** u ovoj verziji.

### 3.6 PDF izveštaj o klijentu
- Firma preuzima PDF za klijenta koji sadrži:
  - osnovne podatke (kontakt + napomene),
  - **istoriju termina/interakcija (timeline)**,
  - **logo/branding firme**.

### 3.7 Dashboard
- Moderan, profesionalan izgled.
- Sadrži: kartice statistike (broj klijenata, termini danas, termini na čekanju)
  + lista **termina na čekanju** za brzo potvrđivanje.

## 4. Van opsega (za sada)
- Podsetnici (email/SMS) pre termina.
- Više korisnika/uloga unutar jedne firme.
- Klijentsko otkazivanje/pomeranje termina.
- Automatski slotovi na osnovu radnog vremena (klijent predlaže vreme, firma potvrđuje).
- Aktivna naplata (integracija PayPal-a se dodaje kasnije).

## 5. Ključne odluke proizvoda
| Tema | Odluka |
|---|---|
| Delatnosti | Jedna generička app; razlike kroz usluge + custom fields (JSONB) |
| Model naloga | 1 firma = 1 nalog; klijenti imaju svoje naloge |
| Dostupnost termina | Klijent predlaže vreme, firma potvrđuje (bez auto-slotova) |
| Email | Brevo (transakcioni email) |
| Podsetnici | Ne u MVP-u |
| PDF | Podaci + timeline + logo firme |
| Jezik | Engleski |
| Tema | Svetla osnova + tamni akcenti + toggle; akcenat indigo/ljubičasta |
| Naplata | 5€/mes preko PayPal-a, odloženo; baza spremna za pretplatu |
| Hosting | Vercel + Supabase cloud |

## 6. Kriterijumi uspeha (MVP)
- Firma se registruje, doda klijente i usluge.
- Klijent zakaže termin → firma dobije email + obaveštenje → potvrdi/odbije →
  klijent dobije email.
- Firma preuzme PDF sa podacima i istorijom klijenta.
- Sve radi na besplatnim planovima (Supabase, Vercel, Brevo).
