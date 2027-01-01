-- أسعار الشحن والتوصيل من لوحة التحكم (بدل الرقم الثابت 8$)
--
-- قبل هذا الملف: سعر الشحن كان مكتوبًا في الكود (`const ship = 8` في app.js)
-- ومكتوبًا داخل `place_order` (`v_ship numeric := 8`) ⇒ لا يمكن للمالك تعديله
-- إلا بتعديل الكود وإعادة رفعه.
--
-- بعد هذا الملف:
--   • عمود `store_settings.shipping` يحفظ قواعد الشحن:
--       { mode: 'flat' | 'by_city', flat: 8, freeOver: 0, cities: [{name, price}] }
--   • `public.calc_shipping(subtotal, city)` يحسب الشحن (شحن مجاني فوق حد، وسعر لكل مدينة).
--   • `place_order` يحسب الشحن على الخادم من الإعدادات + يخزّن مدينة العميل.
--   • `public_settings()` يُرجع معدّلات العملة + قواعد الشحن للمتجر.
--   • `admin_shipping` / `admin_set_shipping` للقراءة والتعديل من لوحة التحكم.

alter table public.store_settings
  add column if not exists shipping jsonb not null
  default '{"mode":"flat","flat":8,"freeOver":0,"cities":[]}'::jsonb;

-- مدينة العميل في الطلب (تظهر في لوحة التحكم وتُستخدم في حساب الشحن)
alter table public.orders
  add column if not exists city text;

create or replace function public.public_settings()
returns jsonb
language sql
stable security definer
set search_path to 'public', 'pg_temp'
as $function$
  select jsonb_build_object(
    'rates', coalesce((select rates from public.store_settings where id = 1),
                      '{"USD":1,"SAR":3.75,"YER":1600}'::jsonb),
    'shipping', coalesce((select shipping from public.store_settings where id = 1),
                         '{"mode":"flat","flat":8,"freeOver":0,"cities":[]}'::jsonb)
  );
$function$;

create or replace function public.calc_shipping(p_subtotal numeric, p_city text default null)
returns numeric
language plpgsql
stable security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  s jsonb;
  v_mode text;
  v_free_over numeric;
  v_price numeric;
begin
  if coalesce(p_subtotal, 0) <= 0 then
    return 0;
  end if;

  s := coalesce((select shipping from public.store_settings where id = 1),
                '{"mode":"flat","flat":8,"freeOver":0,"cities":[]}'::jsonb);

  v_free_over := coalesce((s->>'freeOver')::numeric, 0);
  if v_free_over > 0 and p_subtotal >= v_free_over then
    return 0;
  end if;

  v_mode := coalesce(s->>'mode', 'flat');
  if v_mode = 'by_city'
     and coalesce(btrim(p_city), '') <> ''
     and jsonb_typeof(s->'cities') = 'array' then
    select (e->>'price')::numeric into v_price
      from jsonb_array_elements(s->'cities') e
     where lower(btrim(e->>'name')) = lower(btrim(p_city))
     limit 1;
  end if;

  if v_price is null then
    v_price := coalesce((s->>'flat')::numeric, 8);
  end if;
  if v_price < 0 then v_price := 0; end if;
  return v_price;
end $function$;

create or replace function public.admin_shipping(p_password text)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  return coalesce((select shipping from public.store_settings where id = 1),
                  '{"mode":"flat","flat":8,"freeOver":0,"cities":[]}'::jsonb);
end $function$;

create or replace function public.admin_set_shipping(p_password text, p jsonb)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v jsonb;
  v_mode text;
  v_cities jsonb := '[]'::jsonb;
  e jsonb;
  v_name text;
  v_price numeric;
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'invalid_shipping'; end if;

  v_mode := coalesce(nullif(p->>'mode', ''), 'flat');
  if v_mode not in ('flat', 'by_city') then raise exception 'invalid_shipping_mode'; end if;

  if jsonb_typeof(p->'cities') = 'array' then
    for e in select * from jsonb_array_elements(p->'cities') loop
      v_name := btrim(coalesce(e->>'name', ''));
      begin
        v_price := coalesce((e->>'price')::numeric, 0);
      exception when others then
        v_price := -1;
      end;
      if v_name <> '' and v_price >= 0 then
        v_cities := v_cities || jsonb_build_object('name', v_name, 'price', v_price);
      end if;
    end loop;
  end if;

  v := jsonb_build_object(
    'mode', v_mode,
    'flat', greatest(0, coalesce((p->>'flat')::numeric, 8)),
    'freeOver', greatest(0, coalesce((p->>'freeOver')::numeric, 0)),
    'cities', v_cities
  );

  insert into public.store_settings (id, shipping, updated_at) values (1, v, now())
  on conflict (id) do update set shipping = excluded.shipping, updated_at = now();

  return v;
end $function$;

-- place_order: الشحن من الإعدادات + تخزين المدينة
create or replace function public.place_order(p_customer jsonb, p_items jsonb)
returns text
language plpgsql
security definer
set search_path to 'public', 'extensions', 'pg_temp'
as $function$
declare
  v_id uuid; v_code text; v_sub numeric := 0; v_ship numeric := 0; v_city text;
  v_items jsonb := '[]'::jsonb; it jsonb; v_pid bigint; v_qty int; v_stock int;
  v_base numeric; v_price numeric; v_name text; v_weight text; v_wp jsonb; rec jsonb;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_cart';
  end if;

  if coalesce(btrim(p_customer->>'name'), '') = ''
     or coalesce(btrim(p_customer->>'phone'), '') = ''
     or coalesce(btrim(p_customer->>'address'), '') = '' then
    raise exception 'code_required';
  end if;

  v_city := nullif(btrim(p_customer->>'city'), '');

  for it in select * from jsonb_array_elements(p_items) loop
    v_pid := nullif(it->>'product_id', '')::bigint;
    v_qty := greatest(coalesce((it->>'qty')::int, 1), 1);
    v_weight := nullif(it->>'weight', '');

    select p.name_ar, coalesce(p.stock, 0), p.price, p.weight_prices
      into v_name, v_stock, v_base, v_wp
      from public.products p
     where p.id = v_pid and p.is_active = true;

    if v_name is null then raise exception 'product_unavailable'; end if;
    if v_qty > v_stock then raise exception 'out_of_stock'; end if;

    v_price := null;
    if v_weight is not null and v_wp is not null and jsonb_typeof(v_wp) = 'array' then
      select coalesce((e->>'p')::numeric, (e->>'price')::numeric) into v_price
        from jsonb_array_elements(v_wp) e
       where (e->>'w') = v_weight or (e->>'weight') = v_weight
       limit 1;
    end if;
    if v_price is null or v_price <= 0 then v_price := v_base; end if;

    v_sub := v_sub + (v_price * v_qty);
    v_items := v_items || jsonb_build_object('product_id', v_pid, 'name', v_name, 'weight', v_weight, 'grind', it->>'grind', 'qty', v_qty, 'price', v_price);
  end loop;

  v_ship := public.calc_shipping(v_sub, v_city);

  v_code := 'YGC-' || upper(substr(md5(random()::text), 1, 6));

  insert into public.orders (order_code, customer_name, email, phone, address, city, country, notes, subtotal, shipping, total, status)
  values (v_code, btrim(p_customer->>'name'), coalesce(p_customer->>'email',''), p_customer->>'phone',
          p_customer->>'address', v_city, p_customer->>'country', p_customer->>'notes',
          v_sub, v_ship, v_sub + v_ship, 'pending')
  returning id into v_id;

  for rec in select * from jsonb_array_elements(v_items) loop
    insert into public.order_items (order_id, product_id, product_name, weight, grind, qty, unit_price)
    values (v_id, nullif(rec->>'product_id', '')::bigint, rec->>'name', rec->>'weight', rec->>'grind', (rec->>'qty')::int, (rec->>'price')::numeric);
  end loop;

  return v_code;
end $function$;

grant execute on function public.calc_shipping(numeric, text) to anon, authenticated;
grant execute on function public.admin_shipping(text) to anon, authenticated;
grant execute on function public.admin_set_shipping(text, jsonb) to anon, authenticated;
