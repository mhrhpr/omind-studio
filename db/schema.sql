-- Draft schema only. Review and apply to a dedicated store database after provisioning.
create extension if not exists pgcrypto;

create table if not exists product_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  slug text not null unique,
  title text not null,
  description text,
  category_id uuid references product_categories(id),
  tribe_label text,
  pattern_label text,
  dimensions text,
  material text,
  price_amount bigint not null check (price_amount >= 0),
  currency_code char(3) not null default 'IRT',
  inventory_quantity integer not null default 0 check (inventory_quantity >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  storage_path text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid not null references customers(id),
  status text not null default 'pending'
    check (status in ('pending','awaiting_payment','paid','processing','shipped','completed','cancelled','refunded')),
  currency_code char(3) not null default 'IRT',
  subtotal_amount bigint not null check (subtotal_amount >= 0),
  shipping_amount bigint not null default 0 check (shipping_amount >= 0),
  total_amount bigint not null check (total_amount >= 0),
  shipping_address jsonb not null,
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  sku_snapshot text not null,
  title_snapshot text not null,
  quantity integer not null check (quantity > 0),
  unit_price_amount bigint not null check (unit_price_amount >= 0),
  line_total_amount bigint not null check (line_total_amount >= 0)
);

create table if not exists payment_attempts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  provider text not null,
  provider_reference text,
  idempotency_key text not null unique,
  amount bigint not null check (amount > 0),
  currency_code char(3) not null default 'IRT',
  status text not null default 'created'
    check (status in ('created','pending','succeeded','failed','refunded')),
  verified_at timestamptz,
  provider_payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists products_published_category_idx on products(is_published, category_id);
create index if not exists orders_customer_created_idx on orders(customer_id, created_at desc);
create index if not exists payment_attempts_order_idx on payment_attempts(order_id, created_at desc);
create table if not exists admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  entity_type text not null,
  entity_id text,
  actor text not null,
  details jsonb,
  created_at timestamptz not null default now()
);
create index if not exists orders_status_created_idx on orders(status, created_at desc);
create index if not exists products_slug_idx on products(slug);

create unique index if not exists payment_one_active_attempt_per_order on payment_attempts(order_id) where status in ('created','pending');
