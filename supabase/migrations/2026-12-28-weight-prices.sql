-- أسعار الوزن لكل منتج (مطبَّق على المشروع axxlpehptrdxcnebljjf)
-- weight_prices = [{"w":"250غ","p":30,"op":null}, ...]
-- مصفوفة فارغة = يُحسب السعر تلقائيًا بنسبة الوزن داخل المتجر.

alter table public.products add column if not exists weight_prices jsonb not null default '[]'::jsonb;

comment on column public.products.weight_prices is
  'أسعار الأوزان: [{"w":"250غ","p":24,"op":null}, ...] — فارغة تعني حساب السعر تلقائيًا بنسبة الوزن';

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

grant execute on function public.admin_save_product(text, jsonb) to anon, authenticated;
