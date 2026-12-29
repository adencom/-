-- Yafa Golden Coffee — Store Schema (Supabase / Postgres)
-- Run this in Supabase SQL Editor, or via the create_migration tool.

create table if not exists public.products (
  id bigint generated always as identity primary key,
  slug text unique not null,
  name_ar text not null,
  name_en text,
  category text not null check (category in ('nano','roasted','green','qahwa','gift')),
  price numeric(10,2) not null,
  old_price numeric(10,2),
  weight text not null default '250غ',
  weight_prices jsonb not null default '[]'::jsonb,  -- أسعار لكل وزن (اختياري)
  image_url text,
  badge text,
  rating numeric(3,1) default 4.8,
  reviews int default 0,
  origin text,
  notes text,
  description text,
  stock int not null default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  customer_name text not null,
  email text not null,
  phone text,
  address text,
  country text,
  notes text,
  subtotal numeric(10,2) not null,
  shipping numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  status text not null default 'pending' check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  created_at timestamptz default now()
);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id bigint references public.products(id),
  product_name text not null,
  weight text,
  grind text,
  qty int not null default 1,
  unit_price numeric(10,2) not null
);

create table if not exists public.newsletter_subscribers (
  id bigint generated always as identity primary key,
  email text unique not null,
  created_at timestamptz default now()
);

-- RLS: public can read active products; orders are insert-only for anon
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.newsletter_subscribers enable row level security;

drop policy if exists "products public read" on public.products;
create policy "products public read" on public.products for select using (is_active = true);

drop policy if exists "orders anon insert" on public.orders;
create policy "orders anon insert" on public.orders for insert with check (true);

drop policy if exists "order_items anon insert" on public.order_items;
create policy "order_items anon insert" on public.order_items for insert with check (true);

drop policy if exists "newsletter anon insert" on public.newsletter_subscribers;
create policy "newsletter anon insert" on public.newsletter_subscribers for insert with check (true);

-- Seed products (matching frontend)
insert into public.products (slug, name_ar, name_en, category, price, old_price, weight, badge, rating, reviews, origin, notes, stock) values
  ('nano-lot-yafa','نانو لوت يافع الفاخر','Yafa Nano Lot Reserve','nano',38,46,'250غ','نانو لوت • محدود',4.9,128,'يافع — 2,350م','شوكولاتة داكنة • كرز مجفف • بهارات',14),
  ('yafa-signature','قهوة يافع المختصة — تحميص متوسط','Yafa Signature Medium','roasted',24,null,'250غ','الأكثر مبيعاً',4.8,214,'يافع — 2,100م','كراميل • تفاح أحمر • مكسرات',42),
  ('green-beans','بن يمني أخضر — للتحميص','Yemen Green Beans','green',18,null,'500غ','للمحامص',4.7,56,'يافع — 1,900م','أخضر خام • جاهز للتحميص',30),
  ('arabic-qahwa','قهوة عربية بالهيل — يافع','Yafa Arabic Qahwa','qahwa',22,26,'250غ','تراثي',4.9,167,'يافع — تراث موكا','هيل • قرنفل • قرفة خفيفة',25),
  ('golden-espresso','اسبريسو يافع الذهبي','Yafa Golden Espresso','roasted',26,null,'250غ','اسبريسو',4.8,98,'يافع — 2,200م','كاكاو • عسل • توابل دافئة',38),
  ('gift-box','بوكس الهدايا الذهبي','Golden Gift Box','gift',65,79,'500غ ×2','هدية فاخرة',5.0,73,'يافع — تشكيلة','نانو لوت + سيجنتشر + بطاقة',12),
  ('filter-light','فلتر يافع — تحميص فاتح','Yafa Filter Light Roast','roasted',25,null,'250غ','فلتر / V60',4.7,84,'يافع — 2,350م','برغموت • خوخ • زهور بيضاء',20),
  ('heritage-mocha','موكا التراثية — يافع','Yafa Heritage Mocha','qahwa',28,null,'250غ','موكا',4.8,112,'يافع — إرث موكا','شوكولاتة • نبيذ • تراب',18)
on conflict (slug) do nothing;

-- ── الأقسام (فلاتر المتجر) ──
create table if not exists public.categories (
  id bigint generated always as identity primary key,
  slug text unique not null check (slug ~ '^[a-z0-9_-]+$'),
  name_ar text not null,
  name_en text,
  icon text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select using (is_active = true);
