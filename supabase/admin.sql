-- Yafa Golden Coffee — طبقة الإدارة المحمية بكلمة مرور
-- شغّل هذا الملف في Supabase SQL Editor بعد schema.sql
-- كلمة المرور الافتراضية: yafa2026  (غيّرها من لوحة التحكم ← الإعدادات)

create extension if not exists pgcrypto with schema extensions;

-- ── جدول الأسرار: بدون أي سياسة RLS = لا وصول مباشر من المتصفح ──
create table if not exists public.admin_secrets (
  id int primary key,
  password_hash text not null,
  updated_at timestamptz default now(),
  constraint admin_secrets_singleton check (id = 1)
);

insert into public.admin_secrets (id, password_hash)
values (1, extensions.crypt('yafa2026', extensions.gen_salt('bf', 10)))
on conflict (id) do nothing;

alter table public.admin_secrets enable row level security;

-- ── التحقق من كلمة المرور ──
create or replace function public.admin_check(p_password text)
returns boolean language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare ok boolean;
begin
  select (password_hash = extensions.crypt(p_password, password_hash)) into ok
  from public.admin_secrets where id = 1;
  return coalesce(ok, false);
end $$;

-- ── كل المنتجات (بما فيها المخفية) ──
create or replace function public.admin_products(p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  return coalesce((select jsonb_agg(to_jsonb(p) order by p.id) from public.products p), '[]'::jsonb);
end $$;

-- ── إضافة أو تعديل منتج ──
create or replace function public.admin_save_product(p_password text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare v_row public.products; v_id bigint; v_wp jsonb;
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  v_wp := case when jsonb_typeof(p->'weight_prices') = 'array' then p->'weight_prices' else '[]'::jsonb end;
  v_id := nullif(p->>'id','')::bigint;
  if v_id is null then
    insert into public.products (slug,name_ar,name_en,category,price,old_price,weight,image_url,badge,rating,reviews,origin,notes,description,stock,is_active,weight_prices)
    values (
      coalesce(nullif(p->>'slug',''), 'p-' || substr(md5(random()::text),1,8)),
      coalesce(nullif(p->>'name_ar',''),'منتج جديد'),
      p->>'name_en', coalesce(nullif(p->>'category',''),'roasted'),
      coalesce((p->>'price')::numeric, 0), nullif(p->>'old_price','')::numeric,
      coalesce(nullif(p->>'weight',''),'250غ'), p->>'image_url', p->>'badge',
      coalesce((p->>'rating')::numeric, 4.8), coalesce((p->>'reviews')::int, 0),
      p->>'origin', p->>'notes', p->>'description',
      coalesce((p->>'stock')::int, 0), coalesce((p->>'is_active')::boolean, true), v_wp
    ) returning * into v_row;
  else
    update public.products set
      slug = coalesce(nullif(p->>'slug',''), slug),
      name_ar = coalesce(nullif(p->>'name_ar',''), name_ar),
      name_en = p->>'name_en',
      category = coalesce(nullif(p->>'category',''), category),
      price = coalesce((p->>'price')::numeric, price),
      old_price = nullif(p->>'old_price','')::numeric,
      weight = coalesce(nullif(p->>'weight',''), weight),
      image_url = p->>'image_url', badge = p->>'badge',
      rating = coalesce((p->>'rating')::numeric, rating),
      reviews = coalesce((p->>'reviews')::int, reviews),
      origin = p->>'origin', notes = p->>'notes', description = p->>'description',
      stock = coalesce((p->>'stock')::int, stock),
      is_active = coalesce((p->>'is_active')::boolean, is_active),
      weight_prices = v_wp
    where id = v_id returning * into v_row;
  end if;
  return to_jsonb(v_row);
end $$;

-- ── حذف منتج (إخفاء تلقائي إذا كان مرتبطاً بطلبات) ──
create or replace function public.admin_delete_product(p_password text, p_id bigint)
returns boolean language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  begin
    delete from public.products where id = p_id;
  exception when foreign_key_violation then
    update public.products set is_active = false where id = p_id;
  end;
  return true;
end $$;

-- ── الطلبات مع عناصرها ──
create or replace function public.admin_orders(p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  return coalesce((
    select jsonb_agg(o) from (
      select ord.*, (select coalesce(jsonb_agg(to_jsonb(i)), '[]'::jsonb)
                     from public.order_items i where i.order_id = ord.id) as items
      from public.orders ord order by ord.created_at desc limit 200
    ) o
  ), '[]'::jsonb);
end $$;

-- ── تغيير حالة الطلب ──
create or replace function public.admin_update_order_status(p_password text, p_order_id uuid, p_status text)
returns boolean language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  update public.orders set status = p_status where id = p_order_id;
  return true;
end $$;

-- ── تغيير كلمة المرور ──
create or replace function public.admin_set_password(p_old text, p_new text)
returns boolean language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.admin_check(p_old) then raise exception 'unauthorized'; end if;
  if length(coalesce(p_new,'')) < 6 then raise exception 'weak_password'; end if;
  update public.admin_secrets
    set password_hash = extensions.crypt(p_new, extensions.gen_salt('bf', 10)), updated_at = now()
  where id = 1;
  return true;
end $$;

-- ── إنشاء طلب من المتجر (يتحقق من السعر من قاعدة البيانات) ──
create or replace function public.place_order(p_customer jsonb, p_items jsonb)
returns text language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare v_id uuid; v_code text; v_sub numeric := 0; v_ship numeric := 0; it jsonb; v_pid bigint; v_price numeric; v_qty int;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then raise exception 'empty_cart'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    v_pid := nullif(it->>'product_id','')::bigint;
    v_qty := greatest(coalesce((it->>'qty')::int, 1), 1);
    select price into v_price from public.products where id = v_pid and is_active = true;
    if v_price is null then v_price := coalesce((it->>'unit_price')::numeric, 0); end if;
    v_sub := v_sub + v_price * v_qty;
  end loop;
  v_ship := 8;
  v_code := 'YGC-' || upper(substr(md5(random()::text), 1, 6));
  insert into public.orders (order_code, customer_name, email, phone, address, country, notes, subtotal, shipping, total, status)
  values (v_code, coalesce(p_customer->>'name',''), coalesce(p_customer->>'email',''), p_customer->>'phone',
          p_customer->>'address', p_customer->>'country', p_customer->>'notes', v_sub, v_ship, v_sub + v_ship, 'pending')
  returning id into v_id;
  for it in select * from jsonb_array_elements(p_items) loop
    v_pid := nullif(it->>'product_id','')::bigint;
    v_qty := greatest(coalesce((it->>'qty')::int, 1), 1);
    declare v_name text; begin
      select name_ar into v_name from public.products where id = v_pid;
      if v_name is null then v_name := coalesce(it->>'product_name', 'منتج'); end if;
      insert into public.order_items (order_id, product_id, product_name, weight, grind, qty, unit_price)
      values (v_id, v_pid, v_name, it->>'weight', it->>'grind', v_qty, coalesce((it->>'unit_price')::numeric, 0));
    end;
  end loop;
  return v_code;
end $$;

-- ── الصلاحيات ──
grant execute on function public.admin_check(text) to anon, authenticated;
grant execute on function public.admin_products(text) to anon, authenticated;
grant execute on function public.admin_save_product(text, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_product(text, bigint) to anon, authenticated;
grant execute on function public.admin_orders(text) to anon, authenticated;
grant execute on function public.admin_update_order_status(text, uuid, text) to anon, authenticated;
grant execute on function public.admin_set_password(text, text) to anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to anon, authenticated;

-- ── قائمة بريد التسويق والمبيعات (المشتركون) ──
create or replace function public.admin_subscribers(p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  return coalesce((
    select jsonb_agg(x) from (
      select s.email, s.created_at from public.newsletter_subscribers s
      order by s.created_at desc limit 2000
    ) x
  ), '[]'::jsonb);
end $$;

revoke all on function public.admin_subscribers(text) from public;
grant execute on function public.admin_subscribers(text) to anon, authenticated;
