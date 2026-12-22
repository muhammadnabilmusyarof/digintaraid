-- DigintaraID Supabase Schema
-- Jalankan di Supabase SQL Editor (Project -> SQL Editor -> New Query)

create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text unique not null,
  description text default '',
  image text default '',
  product_type text default 'general',
  sort_order int default 1,
  created_at timestamptz default now(),
  updated_at timestamptz
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  product_type text default 'general',
  description text not null,
  price text default '',
  base_price numeric default 0,
  image text default '',
  images jsonb default '[]'::jsonb,
  specifications jsonb default '{}'::jsonb,
  featured boolean default false,
  needs_design boolean default false,
  config jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz
);

create table if not exists public.designs (
  id text primary key,
  code text not null,
  title text not null,
  category text not null,
  image text not null,
  description text default '',
  tags jsonb default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz
);

-- Aktifkan RLS di semua tabel
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.designs enable row level security;

-- Grant akses ke role Supabase API (service_role untuk backend, anon untuk read)
grant usage on schema public to anon, authenticated, service_role;
grant all on table public.categories, public.products, public.designs to service_role;
grant select on table public.categories, public.products, public.designs to anon, authenticated;

-- Policy baca publik (anon)
do $$
begin
  if not exists (select 1 from pg_policies where tablename = 'categories' and policyname = 'Public read categories') then
    create policy "Public read categories" on public.categories for select to anon using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'products' and policyname = 'Public read products') then
    create policy "Public read products" on public.products for select to anon using (true);
  end if;
  if not exists (select 1 from pg_policies where tablename = 'designs' and policyname = 'Public read designs') then
    create policy "Public read designs" on public.designs for select to anon using (true);
  end if;
end $$;
