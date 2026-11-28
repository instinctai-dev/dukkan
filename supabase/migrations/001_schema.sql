-- Dukkan: WhatsApp-order store manager. Run once in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users (id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  name text not null check (char_length(name) between 1 and 60),
  whatsapp text not null check (whatsapp ~ '^[0-9]{8,15}$'),
  currency text not null default 'EGP' check (currency ~ '^[A-Z]{3}$'),
  delivery_fee numeric not null default 0 check (delivery_fee >= 0),
  about text not null default '' check (char_length(about) <= 140),
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists stores_one_per_owner on public.stores (owner);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 300),
  price numeric not null check (price >= 0),
  category text not null default '' check (char_length(category) <= 40),
  image_url text not null default '' check (char_length(image_url) <= 500),
  stock integer check (stock is null or stock >= 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists products_store on public.products (store_id);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  customer_name text not null check (char_length(customer_name) between 1 and 60),
  customer_phone text not null check (char_length(customer_phone) between 7 and 16),
  address text not null check (char_length(address) between 1 and 200),
  notes text not null default '' check (char_length(notes) <= 200),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  subtotal numeric not null check (subtotal >= 0),
  delivery_fee numeric not null default 0 check (delivery_fee >= 0),
  total numeric not null check (total >= 0),
  status text not null default 'new' check (status in ('new','confirmed','shipped','done','cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists orders_store on public.orders (store_id, created_at desc);

alter table public.stores enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- stores: owner manages; anyone can read a published store's public fields
create policy stores_owner_all on public.stores
  for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy stores_public_read on public.stores
  for select to anon using (published = true);

-- products: owner manages; anyone can read products of a published store
create policy products_owner_all on public.products
  for all to authenticated
  using (store_id in (select id from public.stores where owner = auth.uid()))
  with check (store_id in (select id from public.stores where owner = auth.uid()));
create policy products_public_read on public.products
  for select to anon
  using (store_id in (select id from public.stores where published = true));

-- orders: owner reads and updates their store's orders; anyone can place one at a published store
create policy orders_owner_read on public.orders
  for select to authenticated
  using (store_id in (select id from public.stores where owner = auth.uid()));
create policy orders_owner_update on public.orders
  for update to authenticated
  using (store_id in (select id from public.stores where owner = auth.uid()))
  with check (store_id in (select id from public.stores where owner = auth.uid()));
create policy orders_public_insert on public.orders
  for insert to anon
  with check (store_id in (select id from public.stores where published = true));

-- Table privileges (RLS above decides which rows each role can touch)
grant usage on schema public to anon, authenticated;
grant select on public.stores, public.products to anon;
grant insert on public.orders to anon;
grant select, insert, update, delete on public.stores, public.products to authenticated;
grant select, update on public.orders to authenticated;
