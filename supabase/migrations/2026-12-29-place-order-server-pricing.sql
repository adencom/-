-- إصلاح جوهري في place_order: التسعير من الخادم حسب الوزن المختار
--
-- المشكلة قبل الإصلاح:
--   1) كان السعر يُؤخذ من عمود `products.price` دائمًا، متجاهلًا الوزن الذي اختاره العميل،
--      بينما أسعار الأوزان في `weight_prices` أعلى بكثير (مثال: يافع 250غ = 30، 500غ = 55، 1كغ = 105
--      مع سعر أساسي 10) → نقص في تحصيل المبالغ.
--   2) كان `order_items.unit_price` يُخزَّن من قيمة العميل (unit_price) القابلة للتلاعب،
--      فيختلف سطر الصنف عن إجمالي الطلب.
--   3) لم يكن هناك تحقق من المخزون على الخادم.
--
-- بعد الإصلاح:
--   • السعر يُحسب على الخادم: يطابق الوزن المختار في `weight_prices` (w/weight + p/price)،
--     وإلا يُستخدم سعر المنتج الأساسي. لا يُعتمد على أي سعر قادم من المتصفح.
--   • يُخزَّن نفس السعر المحسوب في `order_items.unit_price` ليتوافق السطر مع الإجمالي.
--   • يُرفض الطلب إذا كان المنتج غير متوفر أو الكمية تتجاوز المخزون، أو نقصت بيانات العميل (code_required).

create or replace function public.place_order(p_customer jsonb, p_items jsonb)
returns text
language plpgsql
security definer
set search_path to 'public', 'extensions', 'pg_temp'
 as $function$
declare
  v_id uuid;
  v_code text;
  v_sub numeric := 0;
  v_ship numeric := 8;
  v_items jsonb := '[]'::jsonb;
  it jsonb;
  v_pid bigint;
  v_qty int;
  v_stock int;
  v_base numeric;
  v_price numeric;
  v_name text;
  v_weight text;
  v_wp jsonb;
  rec jsonb;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'empty_cart';
  end if;

  -- بيانات العميل الأساسية إلزامية (كانت تُتحقق سابقًا في نسخة أقدم من الدالة)
  if coalesce(btrim(p_customer->>'name'), '') = ''
     or coalesce(btrim(p_customer->>'phone'), '') = ''
     or coalesce(btrim(p_customer->>'address'), '') = '' then
    raise exception 'code_required';
  end if;

  -- الجولة الأولى: تحقق من المنتجات والمخزون + حسم السعر من الخادم
  for it in select * from jsonb_array_elements(p_items) loop
    v_pid := nullif(it->>'product_id', '')::bigint;
    v_qty := greatest(coalesce((it->>'qty')::int, 1), 1);
    v_weight := nullif(it->>'weight', '');

    select p.name_ar, coalesce(p.stock, 0), p.price, p.weight_prices
      into v_name, v_stock, v_base, v_wp
      from public.products p
     where p.id = v_pid and p.is_active = true;

    if v_name is null then
      raise exception 'product_unavailable';
    end if;
    if v_qty > v_stock then
      raise exception 'out_of_stock';
    end if;

    v_price := null;
    if v_weight is not null and v_wp is not null and jsonb_typeof(v_wp) = 'array' then
      select coalesce((e->>'p')::numeric, (e->>'price')::numeric)
        into v_price
        from jsonb_array_elements(v_wp) e
       where (e->>'w') = v_weight or (e->>'weight') = v_weight
       limit 1;
    end if;
    if v_price is null or v_price <= 0 then
      v_price := v_base;
    end if;

    v_sub := v_sub + (v_price * v_qty);
    v_items := v_items || jsonb_build_object(
      'product_id', v_pid,
      'name', v_name,
      'weight', v_weight,
      'grind', it->>'grind',
      'qty', v_qty,
      'price', v_price
    );
  end loop;

  v_code := 'YGC-' || upper(substr(md5(random()::text), 1, 6));

  insert into public.orders (order_code, customer_name, email, phone, address, country, notes, subtotal, shipping, total, status)
  values (
    v_code,
    coalesce(p_customer->>'name', ''),
    coalesce(p_customer->>'email', ''),
    p_customer->>'phone',
    p_customer->>'address',
    p_customer->>'country',
    p_customer->>'notes',
    v_sub,
    v_ship,
    v_sub + v_ship,
    'pending'
  )
  returning id into v_id;

  -- الجولة الثانية: تخزين سطور الطلب بالسعر المحسوب على الخادم
  for rec in select * from jsonb_array_elements(v_items) loop
    insert into public.order_items (order_id, product_id, product_name, weight, grind, qty, unit_price)
    values (
      v_id,
      nullif(rec->>'product_id', '')::bigint,
      rec->>'name',
      rec->>'weight',
      rec->>'grind',
      (rec->>'qty')::int,
      (rec->>'price')::numeric
    );
  end loop;

  return v_code;
end $function$;
