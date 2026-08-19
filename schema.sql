-- ============================================================
-- CHARAN MOBILES — DATABASE SCHEMA
-- Run this once in the Supabase SQL editor (or via `supabase db push`)
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- ENUMS ----------
do $$ begin
  create type product_condition as enum ('NEW','USED','REFURBISHED','OPEN_BOX');
exception when duplicate_object then null; end $$;

do $$ begin
  create type product_category as enum ('MOBILE_PHONES','ACCESSORIES');
exception when duplicate_object then null; end $$;

do $$ begin
  create type stock_status as enum ('IN_STOCK','OUT_OF_STOCK','LIMITED');
exception when duplicate_object then null; end $$;

do $$ begin
  create type user_role as enum ('OWNER','ADMIN','CUSTOMER');
exception when duplicate_object then null; end $$;

-- ---------- profiles ----------
-- One row per authenticated staff user. Created automatically when
-- an auth.users row is created (see trigger below).
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  role user_role not null default 'CUSTOMER',
  permissions text[] not null default '{}',
  -- Internal auth email behind the public-facing username (e.g. "Charanmobiles").
  -- Only ever read server-side with the service-role key during login —
  -- never returned to the browser. See /api/owner/login.
  auth_email text unique,
  created_at timestamptz not null default now()
);

-- ---------- products ----------
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category product_category not null,
  brand text not null,
  price numeric(10,2) not null check (price >= 0),
  previous_price numeric(10,2) check (previous_price is null or previous_price >= 0),
  condition product_condition not null default 'NEW',
  description text,
  specifications jsonb default '{}'::jsonb,
  stock_status stock_status not null default 'IN_STOCK',
  featured boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_published on products (published);
create index if not exists idx_products_category on products (category);
create index if not exists idx_products_brand on products (brand);
create index if not exists idx_products_featured on products (featured) where featured = true;
-- Full text search across name/brand/description
alter table products add column if not exists search_vector tsvector
  generated always as (
    setweight(to_tsvector('english', coalesce(name,'')), 'A') ||
    setweight(to_tsvector('english', coalesce(brand,'')), 'B') ||
    setweight(to_tsvector('english', coalesce(description,'')), 'C')
  ) stored;
create index if not exists idx_products_search on products using gin (search_vector);

-- ---------- product_images ----------
create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url text not null,
  storage_path text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_product_images_product on product_images (product_id);

-- ---------- offers ----------
create table if not exists offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  percentage numeric(5,2),
  product_id uuid references products(id) on delete set null,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- gifts ----------
create table if not exists gifts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text,
  description text,
  product_id uuid references products(id) on delete set null,
  availability text,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- events ----------
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  poster_url text,
  event_date date,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- reviews ----------
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  stars int not null check (stars between 1 and 5),
  review text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- security_logs ----------
-- Server-side only table. Never exposed to anon/customer roles.
create table if not exists security_logs (
  id uuid primary key default gen_random_uuid(),
  event_type text not null, -- e.g. 'LOGIN_FAILED', 'LOGIN_LOCKED', 'LOGIN_SUCCESS'
  ip_address text,
  user_agent text,
  attempt_count int not null default 1,
  created_at timestamptz not null default now()
);
create index if not exists idx_security_logs_created on security_logs (created_at desc);

-- ---------- shop_settings ----------
-- Single-row table (id fixed to 1).
create table if not exists shop_settings (
  id int primary key default 1,
  business_name text not null default 'CHARAN MOBILES',
  owner_name text not null default 'Muthu Kumar.M',
  phone text not null default '6360509055',
  whatsapp text not null default '6360509055',
  address text not null default 'Near Sooryanarayana Temple, Naravi, Belthangady Taluk, Dakshina Kannada District, Karnataka 574109',
  instagram text not null default 'https://www.instagram.com/charanmobiles09?igsh=anR2ajczeWRrcHoy',
  logo_url text,
  constraint single_row check (id = 1)
);
insert into shop_settings (id) values (1) on conflict (id) do nothing;

-- ---------- updated_at trigger for products ----------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_updated_at on products;
create trigger trg_products_updated_at
  before update on products
  for each row execute function set_updated_at();

-- ---------- auto-create profile row on signup ----------
-- The owner account is created in Supabase Auth with an email (see README).
-- This trigger gives it a profile row; role/username are then set manually
-- once (see README step 4) so 'Charanmobiles' never has to be a real email.
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, role)
  values (new.id, split_part(new.email, '@', 1), 'CUSTOMER')
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
