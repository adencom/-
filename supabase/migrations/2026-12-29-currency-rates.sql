-- أسعار صرف العملات (مطبَّق على المشروع axxlpehptrdxcnebljjf)
-- الأسعار الأساسية في جدول products بالدولار، والتحويل للعرض فقط.

create table if not exists public.store_settings (
  id int primary key default 1,
  rates jsonb not null default '{"USD":1,"SAR":3.75,"YER":1900}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint store_settings_single_row check (id = 1)
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

alter table public.store_settings enable row level security;

drop policy if exists store_settings_public_read on public.store_settings;
create policy store_settings_public_read on public.store_settings for select using (true);

grant select on public.store_settings to anon, authenticated;

-- قراءة عامة للنسب (بلا كلمة مرور)
create or replace function public.public_settings()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object(
    'rates', coalesce((select rates from public.store_settings where id = 1),
                      '{"USD":1,"SAR":3.75,"YER":1900}'::jsonb)
  );
$$;

-- تعديل النسب من لوحة التحكم
create or replace function public.admin_set_rates(p_password text, p_rates jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v jsonb;
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  if p_rates is null or jsonb_typeof(p_rates) <> 'object' then raise exception 'invalid_rates'; end if;

  v := jsonb_build_object(
    'USD', 1,
    'SAR', greatest(0.01, coalesce((p_rates->>'SAR')::numeric, 3.75)),
    'YER', greatest(1,    coalesce((p_rates->>'YER')::numeric, 1900))
  );

  insert into public.store_settings (id, rates, updated_at) values (1, v, now())
  on conflict (id) do update set rates = excluded.rates, updated_at = now();

  return v;
end $$;

grant execute on function public.public_settings() to anon, authenticated;
grant execute on function public.admin_set_rates(text, jsonb) to anon, authenticated;
