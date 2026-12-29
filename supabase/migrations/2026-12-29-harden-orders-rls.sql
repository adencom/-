-- تقوية أمنية: منع الكتابة المباشرة في الطلبات من المتصفح
--
-- كانت السياسات تسمح لأي زائر (anon) بالإدخال المباشر في orders و order_items
-- عبر REST، أي تجاوز دالة place_order (تحقّق الأسعار، توليد رقم الطلب، الإشعارات).
-- الطلبات تُنشأ فقط عبر place_order وهي SECURITY DEFINER (تعمل بصلاحية المالك
-- وRLS غير مفروضة على المالك: relforcerowsecurity = false) — فالحذف آمن.
--
-- ملاحظة: قراءة الطلبات من المتصفح غير مسموحة أصلًا (لا سياسة SELECT)؛
-- تتبّع/إلغاء الطلب يجري عبر order_lookup و cancel_order المحميتين برقم الطلب والجوال.

drop policy if exists "orders anon insert" on public.orders;
drop policy if exists "order_items anon insert" on public.order_items;

-- سياسة النشرة البريدية تبقى (المتجر يُدخلها مباشرة من المتصفح).
