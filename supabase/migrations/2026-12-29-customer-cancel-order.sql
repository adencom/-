-- إلغاء الطلب من جهة العميل (بدون لوحة التحكم)
-- القاعدة: لا يُلغى الطلب إلا إذا كان بحالة pending (قبل الشحن)،
-- ولا يُكشف أو يُلغى إلا بمعرفة رقم الطلب + آخر 9 أرقام من جوال صاحب الطلب.
-- قرار تصميمي: لا حذف للسجل — الحالة تصبح 'cancelled' فيبقى الأثر للمحاسبة.

-- ── نوع الحدث في سجل الإشعارات: new | cancel ──
alter table public.order_notifications add column if not exists event text not null default 'new';

-- ── عرض حالة الطلب للعميل ──
create or replace function public.order_lookup(p_code text, p_phone text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare o public.orders; d text; n int;
begin
  d := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 9);
  if coalesce(trim(p_code), '') = '' then raise exception 'code_required'; end if;
  if length(d) < 7 then raise exception 'phone_required'; end if;

  select * into o from public.orders
   where upper(trim(order_code)) = upper(trim(p_code))
     and right(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), 9) = d
   limit 1;

  if o.id is null then raise exception 'order_not_found'; end if;
  select count(*) into n from public.order_items where order_id = o.id;

  return jsonb_build_object(
    'order_code',  o.order_code,
    'status',      o.status,
    'total',       o.total,
    'items_count', n,
    'created_at',  o.created_at,
    'can_cancel',  o.status = 'pending'
  );
end $$;

-- ── إلغاء الطلب ──
create or replace function public.cancel_order(p_code text, p_phone text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare o public.orders; d text; s public.notify_settings;
begin
  d := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 9);
  if coalesce(trim(p_code), '') = '' then raise exception 'code_required'; end if;
  if length(d) < 7 then raise exception 'phone_required'; end if;

  select * into o from public.orders
   where upper(trim(order_code)) = upper(trim(p_code))
     and right(regexp_replace(coalesce(phone, ''), '\D', '', 'g'), 9) = d
   limit 1;

  if o.id is null then raise exception 'order_not_found'; end if;
  if o.status = 'cancelled' then
    return jsonb_build_object('ok', true, 'status', 'cancelled', 'already', true);
  end if;
  if o.status <> 'pending' then raise exception 'cannot_cancel'; end if;

  update public.orders set status = 'cancelled' where id = o.id;

  -- إشعار واتساب للمبيعات (لا يُفشل الإلغاء إن تعذّر الإشعار)
  begin
    select * into s from public.notify_settings where id = 1;
    if s.id is not null and s.enabled then
      perform net.http_post(
        url := s.edge_url,
        headers := jsonb_build_object('Content-Type', 'application/json', 'x-notify-secret', s.notify_secret),
        body := jsonb_build_object('order_id', o.id, 'event', 'cancel'),
        timeout_milliseconds := 8000
      );
    end if;
  exception when others then null;
  end;

  return jsonb_build_object('ok', true, 'status', 'cancelled', 'already', false, 'order_code', o.order_code);
end $$;

-- ── سجل الإشعارات (مع نوع الحدث) ──
create or replace function public.admin_order_notifications(p_password text)
returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
begin
  if not public.admin_check(p_password) then raise exception 'unauthorized'; end if;
  return coalesce((
    select jsonb_agg(x) from (
      select id, order_code, channel, status, detail, event, created_at
      from public.order_notifications order by created_at desc limit 40
    ) x
  ), '[]'::jsonb);
end $$;

revoke all on function public.order_lookup(text, text) from public;
revoke all on function public.cancel_order(text, text) from public;
grant execute on function public.order_lookup(text, text) to anon, authenticated;
grant execute on function public.cancel_order(text, text) to anon, authenticated;

notify pgrst, 'reload schema';
