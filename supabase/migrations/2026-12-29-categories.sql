-- أقسام المتجر: جدول + سياسة قراءة عامة + دوال إدارة محمية بكلمة المرور
-- شغّله بعد schema.sql و admin.sql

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

-- الزوار يقرأون الأقسام المفعّلة فقط
drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select using (is_active = true);

insert into public.categories (slug, name_ar, name_en, icon, sort_order) values
  ('nano',    'نانو لوت',   'Nano Lot',     '💎', 1),
  ('roasted', 'قهوة محمصة', 'Roasted',      '☕', 2),
  ('green',   'بن أخضر',    'Green Beans',  '🌱', 3),
  ('qahwa',   'قهوة عربية', 'Arabic Qahwa', '🫖', 4),
  ('gift',    'هدايا',      'Gifts',        '🎁', 5)
on conflict (slug) do nothing;

-- ── قراءة الأقسام (لوحة التحكم) ──
create or replace function public.admin_categories(p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  return coalesce((
    select jsonb_agg(x) from (
      select c.id, c.slug, c.name_ar, c.name_en, c.icon, c.sort_order, c.is_active, c.created_at,
             (select count(*) from public.products p where p.category = c.slug) as products_count
      from public.categories c order by c.sort_order, c.id
    ) x
  ), '[]'::jsonb);
end $$;

-- ── إضافة / تعديل قسم ──
create or replace function public.admin_save_category(p_password text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare
  v_id bigint;
  v_slug text;
  v_old_slug text;
  v_row public.categories;
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;

  v_slug := lower(trim(coalesce(p->>'slug', '')));
  if v_slug = '' then raise exception 'slug_required'; end if;
  if v_slug !~ '^[a-z0-9_-]+$' then raise exception 'slug_invalid'; end if;
  if coalesce(trim(p->>'name_ar'), '') = '' then raise exception 'name_required'; end if;

  if coalesce(p->>'id', '') <> '' then
    v_id := (p->>'id')::bigint;
    select slug into v_old_slug from public.categories where id = v_id;
    if v_old_slug is null then raise exception 'not_found'; end if;

    update public.categories set
      slug       = v_slug,
      name_ar    = trim(p->>'name_ar'),
      name_en    = nullif(trim(coalesce(p->>'name_en', '')), ''),
      icon       = nullif(trim(coalesce(p->>'icon', '')), ''),
      sort_order = coalesce(nullif(p->>'sort_order','')::int, sort_order),
      is_active  = coalesce(nullif(p->>'is_active','')::boolean, is_active)
    where id = v_id
    returning * into v_row;

    -- تغيير الرمز يتبعه في المنتجات المرتبطة
    if v_slug <> v_old_slug then
      update public.products set category = v_slug where category = v_old_slug;
    end if;
  else
    insert into public.categories (slug, name_ar, name_en, icon, sort_order, is_active)
    values (v_slug, trim(p->>'name_ar'), nullif(trim(coalesce(p->>'name_en','')), ''),
            nullif(trim(coalesce(p->>'icon','')), ''),
            coalesce(nullif(p->>'sort_order','')::int, 99),
            coalesce(nullif(p->>'is_active','')::boolean, true))
    returning * into v_row;
  end if;

  return to_jsonb(v_row);
end $$;

-- ── حذف قسم (ممنوع إن كان فيه منتجات) ──
create or replace function public.admin_delete_category(p_password text, p_id bigint)
returns boolean language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare v_slug text; v_count int;
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  select slug into v_slug from public.categories where id = p_id;
  if v_slug is null then raise exception 'not_found'; end if;
  select count(*) into v_count from public.products where category = v_slug;
  if v_count > 0 then raise exception 'category_in_use'; end if;
  delete from public.categories where id = p_id;
  return true;
end $$;

revoke all on function public.admin_categories(text) from public;
revoke all on function public.admin_save_category(text, jsonb) from public;
revoke all on function public.admin_delete_category(text, bigint) from public;
grant execute on function public.admin_categories(text) to anon, authenticated;
grant execute on function public.admin_save_category(text, jsonb) to anon, authenticated;
grant execute on function public.admin_delete_category(text, bigint) to anon, authenticated;
