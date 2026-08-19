-- ============================================================
-- CHARAN MOBILES — ROW LEVEL SECURITY POLICIES
-- Run after schema.sql. This is what actually enforces
-- "customers can only read published/approved/active data" —
-- never trust a client-side role check instead of this.
-- ============================================================

alter table profiles         enable row level security;
alter table products         enable row level security;
alter table product_images   enable row level security;
alter table offers           enable row level security;
alter table gifts            enable row level security;
alter table events           enable row level security;
alter table reviews          enable row level security;
alter table security_logs    enable row level security;
alter table shop_settings    enable row level security;

-- ---------- helper: is the current user OWNER or ADMIN? ----------
create or replace function is_staff()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role in ('OWNER','ADMIN')
  );
$$ language sql stable security definer;

create or replace function is_owner()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'OWNER'
  );
$$ language sql stable security definer;

-- ---------- profiles ----------
drop policy if exists "staff can view profiles" on profiles;
create policy "staff can view profiles" on profiles
  for select using (is_staff() or id = auth.uid());

drop policy if exists "owner manages profiles" on profiles;
create policy "owner manages profiles" on profiles
  for all using (is_owner()) with check (is_owner());

-- ---------- products ----------
drop policy if exists "public reads published products" on products;
create policy "public reads published products" on products
  for select using (published = true or is_staff());

drop policy if exists "staff writes products" on products;
create policy "staff writes products" on products
  for insert with check (is_staff());
drop policy if exists "staff updates products" on products;
create policy "staff updates products" on products
  for update using (is_staff()) with check (is_staff());
drop policy if exists "owner deletes products" on products;
create policy "owner deletes products" on products
  for delete using (is_owner());

-- ---------- product_images ----------
drop policy if exists "public reads images of published products" on product_images;
create policy "public reads images of published products" on product_images
  for select using (
    is_staff() or exists (
      select 1 from products p where p.id = product_id and p.published = true
    )
  );

drop policy if exists "staff manages product images" on product_images;
create policy "staff manages product images" on product_images
  for all using (is_staff()) with check (is_staff());

-- ---------- offers ----------
drop policy if exists "public reads active offers" on offers;
create policy "public reads active offers" on offers
  for select using (active = true or is_staff());

drop policy if exists "staff manages offers" on offers;
create policy "staff manages offers" on offers
  for all using (is_staff()) with check (is_staff());

-- ---------- gifts ----------
drop policy if exists "public reads active gifts" on gifts;
create policy "public reads active gifts" on gifts
  for select using (active = true or is_staff());

drop policy if exists "staff manages gifts" on gifts;
create policy "staff manages gifts" on gifts
  for all using (is_staff()) with check (is_staff());

-- ---------- events ----------
drop policy if exists "public reads active events" on events;
create policy "public reads active events" on events
  for select using (active = true or is_staff());

drop policy if exists "staff manages events" on events;
create policy "staff manages events" on events
  for all using (is_staff()) with check (is_staff());

-- ---------- reviews ----------
drop policy if exists "public reads approved reviews" on reviews;
create policy "public reads approved reviews" on reviews
  for select using (approved = true or is_staff());

-- Anyone (including anonymous visitors) may submit a review,
-- but it always lands unapproved until staff approve it.
drop policy if exists "anyone can submit a review" on reviews;
create policy "anyone can submit a review" on reviews
  for insert with check (approved = false);

drop policy if exists "staff moderates reviews" on reviews;
create policy "staff moderates reviews" on reviews
  for update using (is_staff()) with check (is_staff());
drop policy if exists "staff deletes reviews" on reviews;
create policy "staff deletes reviews" on reviews
  for delete using (is_staff());

-- ---------- security_logs ----------
-- No public policy at all — only the service-role key (which
-- bypasses RLS entirely, server-side only) can write these.
-- Owner can read from the dashboard.
drop policy if exists "owner reads security logs" on security_logs;
create policy "owner reads security logs" on security_logs
  for select using (is_owner());

-- ---------- shop_settings ----------
drop policy if exists "public reads shop settings" on shop_settings;
create policy "public reads shop settings" on shop_settings
  for select using (true);

drop policy if exists "owner updates shop settings" on shop_settings;
create policy "owner updates shop settings" on shop_settings
  for update using (is_owner()) with check (is_owner());
