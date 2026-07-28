# Supabase Auth — Google sign-in

Google is the only social provider. Email + password works without any of this setup.

The flow is: app `/auth/oauth` → Supabase → Google → Supabase → app `/auth/callback`.
Two things must be configured: credentials in Supabase, and matching redirect URLs.

## 1. URL configuration

Supabase Dashboard → **Authentication** → **URL Configuration**

| Field | Value |
|-------|-------|
| **Site URL** | your production URL, e.g. `https://your-domain.com` |
| **Redirect URLs** | `https://your-domain.com/auth/callback` and `http://localhost:3000/auth/callback` |

Add both redirect URLs so local dev and production both work.

The app builds its redirect from `NEXT_PUBLIC_APP_URL`, so that variable must match
the URL users actually open — including `https://` and without a trailing slash.

## 2. Google Cloud Console

1. [Google Cloud Console](https://console.cloud.google.com/) → create or select a project
2. **APIs & Services** → **OAuth consent screen** → configure it
   - User type **External**
   - Fill in app name, support email, developer contact
   - Add your production domain under **Authorized domains**
   - **Publish the app** (status must be *In production*). While it is in *Testing*,
     only manually added test users can sign in.
3. **Credentials** → **Create credentials** → **OAuth client ID** → **Web application**
4. Under **Authorized redirect URIs** add the Supabase callback exactly:

   ```
   https://kopeqpimjidjuymnjbql.supabase.co/auth/v1/callback
   ```

   This URL is also shown in Supabase → Authentication → Providers → Google.

5. Copy the **Client ID** and **Client secret**.

## 3. Enable the provider in Supabase

Supabase → **Authentication** → **Providers** → **Google** → enable, paste Client ID
and Client secret, save.

Keep **Email** provider enabled as well for password signup.

## 4. Test

1. `/register/company` → **Continue with Google** → you land on `/register/company/complete`
   to enter the business name, then the dashboard
2. `/login/company` → **Continue with Google** → dashboard
3. Customer side: `/register` → Google → `/account`

## 5. Common errors

| Error | Cause and fix |
|-------|---------------|
| `Provider is not enabled` | Google is still off in Supabase, or credentials are wrong |
| `redirect_uri_mismatch` | The URI in Google Cloud does not match the Supabase callback exactly |
| Invalid redirect after login | Add `/auth/callback` to the Supabase **Redirect URLs** list |
| Only your own account can sign in | Google consent screen is still in *Testing*, publish it |
| `no_company_account` on company login | That Google account has no business account yet — use `/register/company` first |
| Redirects to `localhost` in production | `NEXT_PUBLIC_APP_URL` is wrong in Vercel |
