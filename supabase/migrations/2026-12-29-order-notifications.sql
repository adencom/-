-- إشعارات الطلبات: بريد خدمة العملاء والمبيعات + واتساب المبيعات
-- 1) جدول إعدادات سرّي (بلا سياسات RLS = لا وصول من المتصفح، فقط عبر دوال محمية)
-- 2) جدول سجل الإشعارات (يُقرأ من لوحة التحكم)
-- 3) مُشغّل على جدول orders يستدعي Edge Function بعد كل طلب عبر pg_net

create extension if not exists pg_net;

create table if not exists public.notify_settings (
  id int primary key default 1,
  enabled boolean not null default true,
  email_to text not null default 'abnaden972@gmail.com',
  email_from text not null default 'جولدن يافع كوفي <abnaden972@gmail.com>',
  brevo_key text,
  resend_key text,
  whatsapp_to text not null default '967779743694',
  callmebot_key text,
  whatsapp_webhook text,
  edge_url text not null default 'https://axxlpehptrdxcnebljjf.supabase.co/functions/v1/notify-order',
  notify_secret text not null default encode(gen_random_bytes(24), 'hex'),
  updated_at timestamptz not null default now(),
  constraint notify_settings_single_row check (id = 1)
);

insert into public.notify_settings (id) values (1) on conflict (id) do nothing;

alter table public.notify_settings enable row level security;
-- لا نُنشئ أي policy: لا قراءة ولا كتابة مباشرة من المتصفح. الوصول عبر دوال security definer فقط.

create table if not exists public.order_notifications (
  id bigint generated always as identity primary key,
  order_code text,
  channel text not null,          -- email | whatsapp
  status text not null,           -- sent | failed | skipped
  detail text,
  created_at timestamptz not null default now()
);

alter table public.order_notifications enable row level security;

create index if not exists order_notifications_created_idx on public.order_notifications (created_at desc);

-- ── قراءة الإعدادات (المفاتيح مقنّعة) ──
create or replace function public.admin_notify_settings(p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s public.notify_settings;
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  select * into s from public.notify_settings where id = 1;
  return jsonb_build_object(
    'enabled',        s.enabled,
    'email_to',       s.email_to,
    'email_from',     s.email_from,
    'whatsapp_to',    s.whatsapp_to,
    'edge_url',       s.edge_url,
    'has_brevo',      coalesce(s.brevo_key, '') <> '',
    'has_resend',     coalesce(s.resend_key, '') <> '',
    'has_callmebot',  coalesce(s.callmebot_key, '') <> '',
    'has_webhook',    coalesce(s.whatsapp_webhook, '') <> '',
    'updated_at',     s.updated_at
  );
end $$;

-- ── حفظ الإعدادات (المفاتيح: نص لإضافتها/تغييرها، أو "-" لمسحها، أو غياب الحقل لتركها) ──
create or replace function public.admin_save_notify_settings(p_password text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s public.notify_settings; wa text;
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;

  -- توحيد رقم الواتساب: أرقام فقط بلا + أو مسافات، وحذف الأصفار البادئة (00967… ← 967…)
  wa := regexp_replace(coalesce(nullif(trim(p->>'whatsapp_to'), ''), whatsapp_to), '\D', '', 'g');
  wa := regexp_replace(wa, '^0+', '');

  update public.notify_settings set
    enabled          = coalesce((p->>'enabled')::boolean, enabled),
    email_to         = coalesce(nullif(trim(p->>'email_to'), ''), email_to),
    email_from       = coalesce(nullif(trim(p->>'email_from'), ''), email_from),
    whatsapp_to      = wa,
    edge_url         = coalesce(nullif(trim(p->>'edge_url'), ''), edge_url),
    brevo_key        = case when p ? 'brevo_key'   then nullif(case when trim(p->>'brevo_key')   = '-' then '' else trim(p->>'brevo_key')   end, '') else brevo_key   end,
    resend_key       = case when p ? 'resend_key'  then nullif(case when trim(p->>'resend_key')  = '-' then '' else trim(p->>'resend_key')  end, '') else resend_key  end,
    callmebot_key    = case when p ? 'callmebot_key' then nullif(case when trim(p->>'callmebot_key') = '-' then '' else trim(p->>'callmebot_key') end, '') else callmebot_key end,
    whatsapp_webhook = case when p ? 'whatsapp_webhook' then nullif(case when trim(p->>'whatsapp_webhook') = '-' then '' else trim(p->>'whatsapp_webhook') end, '') else whatsapp_webhook end,
    updated_at       = now()
  where id = 1
  returning * into s;

  return jsonb_build_object('ok', true, 'email_to', s.email_to, 'whatsapp_to', s.whatsapp_to, 'enabled', s.enabled);
end $$;

-- ── آخر الإشعارات ──
create or replace function public.admin_order_notifications(p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  return coalesce((
    select jsonb_agg(x) from (
      select id, order_code, channel, status, detail, created_at
      from public.order_notifications order by created_at desc limit 40
    ) x
  ), '[]'::jsonb);
end $$;

-- ── إرسال إشعار تجريبي من اللوحة ──
create or replace function public.admin_test_notify(p_password text)
returns boolean language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s public.notify_settings;
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  select * into s from public.notify_settings where id = 1;
  perform net.http_post(
    url := s.edge_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-notify-secret', s.notify_secret),
    body := jsonb_build_object('test', true),
    timeout_milliseconds := 8000
  );
  return true;
end $$;

-- ── المُشغّل: بعد كل طلب جديد ──
create or replace function public.notify_new_order()
returns trigger language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s public.notify_settings;
begin
  select * into s from public.notify_settings where id = 1;
  if s.id is null or not s.enabled then return new; end if;

  perform net.http_post(
    url := s.edge_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-notify-secret', s.notify_secret),
    body := jsonb_build_object('order_id', new.id, 'order_code', new.order_code),
    timeout_milliseconds := 8000
  );
  return new;
end $$;

drop trigger if exists trg_notify_new_order on public.orders;
create trigger trg_notify_new_order
after insert on public.orders
for each row execute function public.notify_new_order();

revoke all on function public.admin_notify_settings(text) from public;
revoke all on function public.admin_save_notify_settings(text, jsonb) from public;
revoke all on function public.admin_order_notifications(text) from public;
revoke all on function public.admin_test_notify(text) from public;
grant execute on function public.admin_notify_settings(text) to anon, authenticated;
grant execute on function public.admin_save_notify_settings(text, jsonb) to anon, authenticated;
grant execute on function public.admin_order_notifications(text) to anon, authenticated;
grant execute on function public.admin_test_notify(text) to anon, authenticated;
