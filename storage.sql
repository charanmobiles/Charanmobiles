-- ============================================================
-- CHARAN MOBILES — STORAGE BUCKETS
-- Run in the Supabase SQL editor after schema.sql + rls_policies.sql.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('events', 'events', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('logo', 'logo', true)
on conflict (id) do nothing;

-- Public read for all three buckets (they only ever hold
-- published/public assets by application convention).
drop policy if exists "public read product images" on storage.objects;
create policy "public read product images" on storage.objects
  for select using (bucket_id in ('products','events','logo'));

-- Only staff (owner/admin, checked via profiles) may upload/replace/delete.
drop policy if exists "staff upload product images" on storage.objects;
create policy "staff upload product images" on storage.objects
  for insert with check (
    bucket_id in ('products','events','logo')
    and exists (select 1 from profiles where id = auth.uid() and role in ('OWNER','ADMIN'))
  );

drop policy if exists "staff update product images" on storage.objects;
create policy "staff update product images" on storage.objects
  for update using (
    bucket_id in ('products','events','logo')
    and exists (select 1 from profiles where id = auth.uid() and role in ('OWNER','ADMIN'))
  );

drop policy if exists "staff delete product images" on storage.objects;
create policy "staff delete product images" on storage.objects
  for delete using (
    bucket_id in ('products','events','logo')
    and exists (select 1 from profiles where id = auth.uid() and role in ('OWNER','ADMIN'))
  );
