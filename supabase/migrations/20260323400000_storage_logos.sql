-- Supabase Storage bucket for company logos (public read for PDF/booking)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'logos',
  'logos',
  true,
  2097152,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Company owners upload logos" on storage.objects;
create policy "Company owners upload logos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] in (
      select id::text from public.companies where owner_id = auth.uid()
    )
  );

drop policy if exists "Company owners update logos" on storage.objects;
create policy "Company owners update logos"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] in (
      select id::text from public.companies where owner_id = auth.uid()
    )
  )
  with check (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] in (
      select id::text from public.companies where owner_id = auth.uid()
    )
  );

drop policy if exists "Company owners delete logos" on storage.objects;
create policy "Company owners delete logos"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'logos'
    and (storage.foldername(name))[1] in (
      select id::text from public.companies where owner_id = auth.uid()
    )
  );

drop policy if exists "Public read logos" on storage.objects;
create policy "Public read logos"
  on storage.objects
  for select
  to public
  using (bucket_id = 'logos');
