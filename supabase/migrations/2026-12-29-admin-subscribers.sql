-- قائمة المشتركين لبريد التسويق والمبيعات — تُقرأ من لوحة التحكم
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
