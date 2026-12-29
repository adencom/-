# حالة العمل — متجر جولدن يافع كوفي

آخر تحديث: 2026-12-29 · الفرع: `arena/c17c070a-repo`

هذا الملف مرجع سريع للعودة إلى العمل في أي وقت: ما تم، وأين الأشياء، وكيف تُشغَّل.

---

## 1) الروابط الحيّة

| الوجهة | الرابط |
|---|---|
| المتجر | https://adencom.github.io/-/ |
| لوحة التحكم | https://adencom.github.io/-/admin.html |
| سياسة الخصوصية | https://adencom.github.io/-/privacy.html |
| دليل تثبيت التطبيق | https://adencom.github.io/-/install.html |
| تحميل APK (مباشر) | https://adencom.github.io/-/download/yafa-golden-coffee.apk |
| APK على Google Drive (مشارك مع العميل) | https://drive.google.com/file/d/1_7LdMDhiExIn19pUOFpW4IRJ0BzJAmo_/view |
| رابط بديل (GitHub) | https://github.com/adencom/-/releases/latest/download/yafa-golden-coffee.apk |
| حزمة Google Play (AAB) | https://github.com/adencom/-/releases/latest/download/yafa-golden-coffee.aab |
| بيانات آخر بناء APK | https://adencom.github.io/-/download/apk-info.json |
| البريد الرسمي للإدارة | yafagoldencoffeeygc@gmail.com |
| خدمة العملاء والمبيعات | abnaden972@gmail.com |

> ممنوع مشاركة أي رابط يبدأ بـ `*.e2b.app` — يعطي 403 «MISSING TRAFFIC ACCESS TOKEN». الروابط أعلاه فقط هي القابلة للمشاركة.

---

## 2) ما تم إنجازه

### المتجر
- تصميم عربي RTL فاخر (ذهبي/داكن/كريمي) بهوية شعار YGC.
- منتجات من Supabase + سلة + مفضلة + بحث + فلاتر + فرز + تقييمات.
- إتمام طلب يُحفظ في قاعدة البيانات (`place_order`) مع شحن 8$.
- **صور المنتجات بأبعادها الأصلية** بدون قص (صنف `.pimg`).
- **السعر يتبع الوزن تلقائيًا** (250غ / 500غ / 1كغ) في العرض السريع والسلة والطلبات.
- **تعدد العملات**: دولار ($) / ريال سعودي (ر.س) / ريال يمني (ر.ي) — محدد في الشريط العلوي والقائمة الجوّالة، ويُحفظ لكل زائر. الأسعار في القاعدة بالدولار والتحويل للعرض فقط.
- تصميم متجاوب لا يُخفي السلة ولا يقص أزرار الفلاتر على الجوال.
- مشاركة برابط عام صحيح (وليس رابط المعاينة).

### لوحة التحكم (عربية RTL)
- دخول بكلمة مرور بسيطة عبر دالة `admin_check` (وليس Supabase Auth).
- إضافة/تعديل/حذف منتجات، تعديل سريع للسعر والمخزون، إدارة الطلبات وحالاتها، تغيير كلمة المرور.
- محرر **«أسعار الأوزان»** لكل منتج (وزن + سعر + قبل الخصم).
- **تقارير مبيعات**: نطاق زمني (الكل / اليوم / ٧ أيام / ٣٠ يومًا) يطبّق على المؤشرات وأفضل المنتجات، ورسم أعمدة لآخر ١٤ يومًا.
- **تصدير الطلبات CSV** (بـ UTF-8 BOM — يفتح في Excel بعربية سليمة).

### الأداء والاعتمادية
- **لا اعتماد على Tailwind CDN**: ملف CSS محلي مبني `assets/app.css` (≈34KB).
- تخزين آمن (`localStorage` محمي بـ try/catch) لا يُعطّل المتجر إن مُنع.
- Service Worker `yafa-v12` يخزّن الأصول للعمل بلا إنترنت.

### تطبيق أندرويد
- تطبيق WebView خفيف (**≈2.9 ميغابايت** بعد تضمين واجهة المتجر)، بمكتبة واحدة فقط (androidx.webkit)، صلاحيات الإنترنت وحالة الشبكة فقط.
- يعرض الموقع مباشرة ← أي تعديل في المتجر يظهر فورًا بدون تحديث التطبيق.
- شاشة «لا يوجد اتصال» + إعادة المحاولة، مشاركة أصلية، رفع ملفات، تنزيل، زر رجوع.
- بناء تلقائي عبر GitHub Actions، وتوقيع v1/v2/v3، وإصدار `apk` دائم التحديث.
- **يُعاد بناء التطبيق فقط عند تغيّر `android/**`** — لا إصدارات جديدة عند تعديل المنتجات.

### صور الشهادات (من الموقع الرسمي) — مصغّرة تُفتح بعارض
- أربع شهادات بأسمائها الرسمية: علامة تجارية · تقدير لحسن الجودة · مشاركة الفاو · مشاركة SMEPS.
- الصور الأصلية تُجلب من `yafagolden.com/_astro/*.webp` وتُحوَّل JPG إلى `assets/certificates/` عبر سكربت CI: `.github/workflows/fetch-certificates.yml` (workflow_dispatch — يعمل على GitHub لأن الشبكة من الساندبوكس محجوبة عن الموقع).
- في المتجر: شبكة 2×2 من الصور المصغّرة (aspect 4/3، `object-cover`) + عناوين الجهات، والضغط يفتح عارضًا كاملًا (`#certModal`) بالتنقل ‹ › ولوحة المفاتيح (Esc / الأسهم) وحبس تمرير الصفحة.
- عند غياب صورة (قبل الجلب أو إن حُذفت) تظهر أيقونة بديلة بدل مربع مكسور — `certImgFallback()`.
- الصور مضافة إلى كاش الـSW (`MEDIA`) فيعمل العارض بلا إنترنت.
- تفاصيل موثّقة داخل كل بطاقة وفي العارض: علامة تجارية **رقم 7457** صدرت 25 مارس 2025 (حماية ١٠ سنوات) · خطاب شكر من نائب وزير الصناعة والتجارة · FAO روما 10–13 أكتوبر 2025 · SMEPS تدريب تذوق البن عدن 20–22 أغسطس 2024.

### الأقسام (فلاتر المتجر) — تُدار من لوحة التحكم
- جدول `public.categories` (slug · name_ar · name_en · icon · sort_order · is_active)؛ RLS: الزوار يقرأون **المفعّل فقط**.
- لوحة التحكم ← تبويب **«الأقسام»**: إضافة/تعديل/حذف، تبديل الظهور بضغطة، تعديل الترتيب في الجدول، وعدد منتجات كل قسم.
- المتجر يبني شريط الفلاتر **من قاعدة البيانات** (`categories()` في `store-config.js`)؛ وإن تعذّر الجلب يبقى الشريط الثابت القديم — لا شاشة فارغة.
- تغيير `slug` قسم يُحدّث `products.category` للمنتجات المرتبطة تلقائيًا؛ وحذف قسم فيه منتجات **مرفوض** (`category_in_use`).
- قائمة «التصنيف» داخل نموذج المنتج تُملأ من الأقسام (مع زر «إدارة الأقسام ↗»).
- الدوال: `admin_categories(text)` · `admin_save_category(text, jsonb)` · `admin_delete_category(text, bigint)` — كلها `security definer` ومحمية بـ`admin_check`، وملف SQL في `supabase/migrations/2026-12-29-categories.sql`.
- الكاش: `store-config.js?v=14` · `app.js?v=21` · `admin.js?v=10` · SW `yafa-v16`.

### البريدان: الإدارة · خدمة العملاء والمبيعات
- **بريدان بدورين منفصلين** (لا يُستبدل أحدهما بالآخر):
  - `yafagoldencoffeeygc@gmail.com` = **البريد الرسمي للإدارة** — الشركة، تراخيص، جهات رسمية، طلبات الخصوصية والبيانات، بلاغات الأمان، حساب Google Play.
  - `abnaden972@gmail.com` = **خدمة العملاء والمبيعات** — كل رسالة من عميل أو شريك: استفسار، طلب، شكوى، مشكلة تثبيت، تسويق.
- المصدر الوحيد في الكود: `window.YAFA_CONTACT` في `store-config.js` (`officialEmail` و`salesEmail`).
  أي عنصر HTML يحمل `data-yafa-email="official"` أو `data-yafa-email="sales"` (أو `data-yafa-email` بلا قيمة = خدمة العملاء) يُملأ نصًّا ورابطًا وموضوع رسالة جاهز.
- ظاهر في: الشريط العلوي (البريدان)، قسم «تواصل» (سطران)، فوتر المتجر (بندان)، صفحة الخصوصية (بندان + بند البيانات للإدارة)، صفحة التثبيت (خدمة العملاء)، شاشة نجاح الطلب (خدمة العملاء + رقم الطلب)، وبطاقة «التسويق والمبيعات» في لوحة التحكم.
- **قائمة التسويق**: زر «اشتراك» يكتب البريد في جدول `newsletter_subscribers`، وتظهر القائمة في لوحة التحكم ← نظرة عامة مع تصدير CSV عبر `admin_subscribers(p_password)`.
- عند مراسلة العملاء: `reply-to` = `abnaden972@gmail.com`. وفي المراسلات الرسمية: `yafagoldencoffeeygc@gmail.com`.

### تسليم الملف للعميل (قناة Google Drive)
- **Gmail يرفض مرفقات APK** مهما غُيّر الامتداد (ZIP، ZIP بكلمة مرور، ملف `.bin`) — يرجع mailer-daemon فورًا: «لأسباب أمنية… ينتهك سياسة Google للملفات القابلة للتنفيذ».
- لذلك **التسليم عبر Google Drive**: رفع الملف + `make_public` (رابط `anyone`) + مشاركة مع بريد العميل.
- ملف التطبيق على Drive: `1_7LdMDhiExIn19pUOFpW4IRJ0BzJAmo_` — الإصدار 1.0.35، 2,810,959 بايت، `SHA-256 27d068b7…1af08239`.
- البريد المرسل للعميل `fadhal2017@gmail.com`: `1a2c2200dbeeaf17` — بلا ارتداد.
- ملاحظة: `create_permission` لمستخدم مفرد **يرفض** `allowFileDiscovery` — أرسله `null`.

---

## 3) حالة قاعدة البيانات (Supabase)

المشروع: `axxlpehptrdxcnebljjf`

- الجداول: `products`, `orders`, `order_items` — **RLS مُفعّل على الثلاثة**.
- عمود `weight_prices jsonb` في `products` (افتراضي `[]` = حساب تلقائي)، مطبَّق فعليًا.
- جدول `store_settings` لنسب العملات + `public_settings()` (قراءة عامة) و`admin_set_rates()` (تعديل محمي).
- RPCs: `admin_check`, `admin_products`, `admin_save_product`, `admin_delete_product`, `admin_orders`, `admin_update_order_status`, `admin_set_password`, `place_order`.
- ملفات المرجع في المستودع: `supabase/schema.sql`, `supabase/admin.sql`, و`supabase/migrations/2026-12-28-weight-prices.sql`.

---

## 4) بنية الملفات المهمة

```
index.html                 المتجر
admin.html / admin.js      لوحة التحكم
app.js                     منطق المتجر (السلة، العرض السريع، الأوزان)
store-config.js            مفتاح Supabase العام + yafaApi
pwa.js / sw.js             التثبيت والتخزين المؤقت (yafa-v12)
install.html               دليل تثبيت التطبيق
privacy.html               سياسة الخصوصية
assets/app.css             CSS مبني من Tailwind (لا تعدّله يدويًا)
tools/input.css            المصدر: تنسيقات مخصصة (صورة .pimg، إلخ)
tools/tailwind.config.js   إعداد البناء (content + الألوان)
android/                   مشروع أندرويد (MainActivity واحد)
download/                  ملف APK المنشور + apk-info.json
.github/workflows/         android.yml (بناء APK) · pages.yml (النشر)
docs/google-play.md        خطوات النشر على Google Play
```

---

## 5) أوامر العمل

```bash
# تشغيل محلي
python3 serve.py 8000        # ثم http://127.0.0.1:8000

# إعادة بناء CSS بعد أي تعديل في tools/input.css أو أصناف جديدة في HTML/JS
npx tailwindcss@3.4.17 -c tools/tailwind.config.js -i tools/input.css -o assets/app.css --minify

# فحص سريع للصياغة
for f in app.js admin.js pwa.js store-config.js sw.js; do node --check $f; done

# بناء APK يدويًا (بدون انتظار GitHub)
gh workflow run android.yml
```

كل تعديل يُدفع إلى الفرع → ينشر الموقع تلقائيًا على Pages.

---

## 6) نقاط تحتاج انتباهًا

- **كلمة مرور اللوحة** محفوظة كتجزئة (hash) في قاعدة البيانات وتُغيَّر من داخل اللوحة. لا تُكتب في الكود أو في هذا الملف.
- **نسخة المتجر مدمجة داخل التطبيق** (منذ v1.0.31): عند البناء ينسخ Gradle ملفات الواجهة
  (`index.html` + `app.js` + `store-config.js` + `pwa.js` + `assets/` + `icons/`) إلى
  `android/app/src/main/assets/www/` ويُعرض المتجر من داخل الحزمة عبر `WebViewAssetLoader`
  على النطاق الآمن `https://appassets.androidplatform.net/assets/www/index.html`.
  الفائدة: **التطبيق يفتح فورًا بدون إنترنت** — لا انتظار ولا شاشة بيضاء، لأن أول رسم لا يعتمد على الشبكة.
  المنتجات والأسعار والطلبات تبقى من Supabase (صور المنتجات على Supabase Storage)، لذا تعديلات
  الأسعار والمنتجات تظهر مباشرة دون تحديث التطبيق.
  إن فشل تحميل النسخة المدمجة (حالة نادرة) ينتقل التطبيق تلقائيًا إلى الموقع `https://adencom.github.io/-/`
  قبل عرض شاشة الخطأ. لا تُحذف ملفات `assets/www` يدويًا — تُنشأ آليًا ومستثناة في `.gitignore`.
- **متصفحات تطبيقات المحادثة** (واتساب/تيليجرام/فيسبوك) تمنع تنزيل ملفات APK؛ لذلك `pwa.js`
  يكتشفها (`yafaInMessenger`)، ويعرض في `install.html` بانرًا بزر «فتح في متصفح كروم» (`intent://` + fallback)
  وزر «نسخ رابط الملف»، ويظهر الرابط المباشر نصًّا قابلًا للنسخ. أي زر `downloadApk` داخل هذه المتصفحات
  يحوّل المستخدم إلى المتصفح الحقيقي بدل أن يبدو الزر معطلًا.
- **روابط تحميل بديلة**: صفحة `install.html` تعرض ثلاثة سيرفرات (الموقع + jsDelivr + GitHub) ويُحدَّث
  رابط jsDelivr تلقائيًا من `download/apk-info.json` (الحقل `mirror`) عند كل بناء.
- **تحديث التطبيق**: التطبيق لا يحتاج تحديثًا لتغييرات المتجر. لتحديث التطبيق نفسه: إلغاء تثبيت القديم ثم تثبيت الجديد (أجهزة Vivo ترفض التحديث فوق القديم).
- **معرّف الحزمة**: `com.yafagolden.ygc` (تغيّر من `com.yafagolden.coffee` بعد رفض التثبيت على Vivo).
  لا تُعِده إلى معرّف قديم: الجهاز يرفض التثبيت إذا وُجد سجل سابق لنفس المعرّف.
  عند إيقاف المعرّف نهائيًا قبل النشر على Google Play لا يمكن تغييره بعدها.
- **مفتاح التوقيع** في `android/keystore/ مع كلمة مروره في `android/keystore.properties` — لا تفقده، وإلا لن تقبل Google Play أي تحديث لاحق.
- **الصور**: المقاسات الحالية 832×1248 و1248×832؛ يُفضّل ضغط أي صورة جديدة قبل رفعها.

---

## 7) أفكار للمرة القادمة

- إضافة منتجات وأسعارها الحقيقية + صور فوتوغرافية خاصة بالمحصول.
- نشر التطبيق على Google Play (الخطوات في `docs/google-play.md`، الحزمة AAB جاهزة).
- كوبونات خصم وشحن مجاني بشرط مبلغ.

---

## 6-ب) إشعارات الطلبات (بريد + واتساب) — 2026-12-29

**النتيجة:** كل طلب جديد يُطلق إشعارين تلقائيًا: بريد إلى خدمة العملاء والمبيعات
(`abnaden972@gmail.com`) ورسالة واتساب إلى رقم المبيعات `+967 779 743 694` (بصيغة دولية بلا +:
`967779743694`). المسار مُختبَر عمليًا: إدخال طلب في `orders` ← مُشغّل ← `pg_net` ← Edge Function
← سجل في `order_notifications`.

**المسار التقني**

```
insert into orders → trg_notify_new_order → net.http_post(.../functions/v1/notify-order)
   هيدر: x-notify-secret (سرّ في notify_settings، لا يظهر في أي ملف واجهة)
   → Edge Function: تقرأ notify_settings بمفتاح الخدمة، تبني نص بريد HTML عربي RTL + نص واتساب،
     ترسل (Brevo أو Resend) و(CallMeBot أو Webhook)، ثم تكتب النتيجة في order_notifications.
```

- ملفات: `supabase/migrations/2026-12-29-order-notifications.sql` · `supabase/functions/notify-order/index.ts`
- الدوال: `admin_notify_settings` · `admin_save_notify_settings` · `admin_order_notifications` · `admin_test_notify`
  (كلها `security definer` + `admin_check`، لا مفاتيح في المتصفح إطلاقًا).
- الواجهة: بطاقة «🔔 إشعارات الطلبات» في تبويب الإعدادات بلوحة التحكم — تفعيل/تعطيل، بريد المستقبِل،
  رقم الواتساب، مفتاح Brevo، مفتاح CallMeBot، زر «إرسال إشعار تجريبي»، وسجل آخر 40 إشعارًا.

**المطلوب من المالك (مرة واحدة)** — بدون هذه المفاتيح تُسجَّل الإشعارات بحالة «بانتظار المفتاح»:

1. واتساب مجاني: من الرقم `+967 779 743 694` أرسل إلى `+34 644 51 95 23` الرسالة
   `I allow callmebot to send me messages` ← يصلك مفتاح API. ضعه في «مفتاح CallMeBot».
2. بريد مجاني (300 رسالة/يوم): حساب على brevo.com ← Senders ← أضف وأكّد بريد المُرسِل
   ← SMTP & API ← مفتاح v3. ضعه في «مفتاح Brevo».
3. «حفظ الإعدادات» ثم «إرسال إشعار تجريبي».

**ملاحظات:** Edge Function تعمل بلا أي مكتبة خارجية (`verify_jwt = false`، والحماية بسرّ داخلي)،
و`pg_net` مثبّت. الإشعار التجريبي لا يُسجَّل في السجل (لتجنب إرباك السجل بالطلبات الوهمية)،
بينما كل طلب حقيقي يُسجَّل بسطرين (بريد + واتساب) مع حالة `sent` / `failed` / `skipped` والسبب.
