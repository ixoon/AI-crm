# Supabase Auth — Google & Microsoft

OAuth buttons in the app redirect through `/auth/oauth` → Supabase → `/auth/callback`.
You must enable providers in Supabase and set redirect URLs.

## 1. URL configuration

Supabase Dashboard → **Authentication** → **URL Configuration**

| Field | Local dev | Production (Vercel) |
|--------|-----------|-------------------|
| **Site URL** | `http://localhost:3000` | `https://your-domain.com` |
| **Redirect URLs** | `http://localhost:3000/auth/callback` | `https://your-domain.com/auth/callback` |

Add both URLs if you use local + Vercel.

`.env.local`:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

On Vercel, set `NEXT_PUBLIC_APP_URL` to your production URL.

## 2. Google

1. [Google Cloud Console](https://console.cloud.google.com/) → create/select project  
2. **APIs & Services** → **OAuth consent screen** → configure (External is fine for dev)  
3. **Credentials** → **Create credentials** → **OAuth client ID** → **Web application**  
4. **Authorized redirect URI** (exact):

   `https://kopeqpimjidjuymnjbql.supabase.co/auth/v1/callback`

   (Supabase Dashboard → Authentication → Providers → Google shows this URL.)

5. Copy **Client ID** and **Client secret** into Supabase → **Authentication** → **Providers** → **Google** → Enable.

## 3. Microsoft (Azure)

1. [Azure Portal](https://portal.azure.com/) → **Microsoft Entra ID** → **App registrations** → **New registration**  
2. Redirect URI: **Web** → same Supabase callback:

   `https://kopeqpimjidjuymnjbql.supabase.co/auth/v1/callback`

3. Create a **Client secret** under **Certificates & secrets**  
4. Supabase → **Authentication** → **Providers** → **Azure** → Enable  
   - Application (client) ID  
   - Client secret  
   - (Optional) Tenant: `common` for personal + work Microsoft accounts  

Supabase uses the provider key **`azure`** (labeled Microsoft in the UI).

## 4. Email (optional)

Authentication → **Providers** → **Email** — keep enabled for password signup.

If **Confirm email** is on, users must confirm before password login; OAuth usually skips that.

## 5. Test

1. `/login/company` or `/register/company` → **Continue with Google**  
2. After Google, business signup may ask for **business name** on `/register/company/complete`  
3. Customer: `/register` → Google → `/account`

If you see *“Provider is not enabled”*, the provider is still off in Supabase or credentials are wrong.

## 6. Common errors

| Error | Fix |
|--------|-----|
| Provider not enabled | Turn on Google/Azure in Supabase providers |
| Redirect URI mismatch | Match Google/Azure redirect to Supabase callback URL exactly |
| Invalid redirect | Add `/auth/callback` to Supabase redirect URLs list |
| `no_company_account` on company **login** | Use **register** flow or email signup first; login OAuth is for existing business accounts only |
