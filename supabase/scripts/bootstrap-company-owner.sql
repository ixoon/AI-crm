-- Run AFTER creating a user in Supabase Auth (Authentication → Users → Add user).
-- Replace placeholders with the auth user UUID and company details.

-- 1) Set profile role to company_owner
-- update public.profiles
-- set role = 'company_owner', full_name = 'Demo Owner'
-- where id = '<AUTH_USER_UUID>';

-- 2) Create company row (skip if already exists)
-- insert into public.companies (owner_id, name, slug, email, subscription_status)
-- values (
--   '<AUTH_USER_UUID>',
--   'Demo Clinic',
--   'demo-clinic',
--   'owner@example.com',
--   'trial'
-- );

-- Tip: when signing up via API, pass user metadata:
-- { "role": "company_owner", "full_name": "Demo Owner" }
-- then run only the companies insert.
