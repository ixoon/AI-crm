# Production checklist

Everything needed to run AI CRM on Vercel + Supabase cloud with real payments.
Work through the sections in order — later steps depend on earlier ones.

## 1. Supabase — database

Apply all migrations to the production project, in filename order:

```
supabase/migrations/20260323000000_auth_profiles.sql
supabase/migrations/20260323100000_services.sql
supabase/migrations/20260323200000_clients_appointments.sql
supabase/migrations/20260323300000_interactions.sql
supabase/migrations/20260323400000_storage_logos.sql
supabase/migrations/20260323500000_subscriptions.sql
```

Either `supabase db push` with the CLI, or paste each file into the SQL Editor.

Verify afterwards:

- `companies` has `subscription_status`, `subscription_plan`, `paypal_subscription_id`
- table `app_settings` exists with RLS enabled and **no policies** (server-only by design)
- Storage bucket `logos` exists and is public

## 2. Supabase — auth URLs

Authentication → **URL Configuration**:

| Field | Value |
|-------|-------|
| Site URL | `https://your-domain.com` |
| Redirect URLs | `https://your-domain.com/auth/callback`, `http://localhost:3000/auth/callback` |

Google sign-in setup is in [`SUPABASE_AUTH.md`](./SUPABASE_AUTH.md).

## 3. Vercel — environment variables

Set for the **Production** environment (see `.env.example` for the full list):

| Variable | Notes |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | production Supabase project |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | server only, never exposed |
| `NEXT_PUBLIC_APP_URL` | `https://your-domain.com`, no trailing slash |
| `BREVO_API_KEY` | |
| `BREVO_SENDER_EMAIL` | must be verified in Brevo |
| `BREVO_SENDER_NAME` | |
| `PAYPAL_MODE` | `live` |
| `PAYPAL_CLIENT_ID` | **Live** app credentials |
| `PAYPAL_CLIENT_SECRET` | **Live** app credentials |
| `PAYPAL_WEBHOOK_ID` | from the live webhook |
| `PAYMENTS_ENABLED` | `true` to enforce billing, `false` for a soft launch |

Redeploy after changing environment variables — Next.js inlines
`NEXT_PUBLIC_*` values at build time.

## 4. PayPal — going live

1. [PayPal Developer Dashboard](https://developer.paypal.com/) → switch to **Live** →
   **Apps & Credentials** → create or open your app → copy Client ID and Secret
2. While there, check the app's **Features** list. If *Advanced (Expanded) Credit and
   Debit Card Payments* is not offered, embedded card fields are not available for your
   account country and the hosted PayPal card form is the only option.
3. Create a **live webhook**:
   - URL: `https://your-domain.com/api/webhooks/paypal`
   - Events: `BILLING.SUBSCRIPTION.ACTIVATED`, `BILLING.SUBSCRIPTION.CANCELLED`,
     `BILLING.SUBSCRIPTION.EXPIRED`, `BILLING.SUBSCRIPTION.SUSPENDED`,
     `PAYMENT.SALE.COMPLETED`, `PAYMENT.SALE.DENIED`
   - Copy the webhook ID into `PAYPAL_WEBHOOK_ID`
4. Confirm EUR is accepted on the business account

Billing plans are created automatically on the first visit to `/subscribe` and cached
in `app_settings`. Cache keys are namespaced per mode (`paypal_plan_trial_live` vs
`..._sandbox`), so switching between sandbox and live never reuses the wrong plan.

### Testing live payments

PayPal refuses payments to your own account, so you cannot test the checkout with the
same account that receives the money. Use a second PayPal account as the buyer, or ask
someone else. Note that sandbox mode only accepts generated test cards — real cards are
always rejected there.

## 5. Brevo — email

- Verify `BREVO_SENDER_EMAIL` in the Brevo dashboard
- Add SPF/DKIM records for the sending domain to stay out of spam
- Email links use `NEXT_PUBLIC_APP_URL`, so it must be the production URL

## 6. Smoke test

| Check | Expected |
|-------|----------|
| `/` | landing page loads |
| `/register/company` with email | confirmation email arrives, then login works |
| Google sign-in | lands on dashboard or `/register/company/complete` |
| `/subscribe` | both plan options render, PayPal buttons load |
| Paid subscription | dashboard becomes accessible |
| `/book/[slug]` | public booking works, company gets an email |
| Confirm / decline booking | customer gets an email |
| Logo upload in settings | image appears and lands in the `logos` bucket |
| Client PDF download | PDF renders with the logo |

## 7. Security

- `.env.local` is gitignored; production secrets live only in Vercel
- `SUPABASE_SERVICE_ROLE_KEY` and `PAYPAL_CLIENT_SECRET` are server-only
- Rotate any secret that has ever been pasted into a chat, log or screenshot
- `app_settings` intentionally has no RLS policies — only the service role reaches it
