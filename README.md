# جولدن يافع كوفي — متجر القهوة المختصة اليمنية

> **للعودة إلى العمل لاحقًا:** راجع [`docs/STATUS.md`](docs/STATUS.md) — يحتوي حالة المشروع والروابط الحيّة وأوامر التشغيل والنقاط المعلّقة.


متجر عربي (RTL) بنفس هوية موقع [yafagolden.com/ar](https://yafagolden.com/ar/):
«ريادة القهوة المختصة اليمنية… من البذرة إلى الكوب.»

## الهوية البصرية
- **الشعار الرسمي**: `assets/logo.png` — البادج الدائري (YGC + YAFA GOLDEN COFFEE) بخلفية شفافة، منقول من الشعار المرفق
- يُستخدم في: الترويسة، التذييل، لوحة التحكم، أيقونة التطبيق (أندرويد تكيّفية)، favicon، صورة المشاركة
- ألوان: أسود دافئ `#0F0D0A`، كريمي `#F7F1E6`، ذهبي `#C9A86A`، بني قهوة `#2B1D12`
- خطوط: Tajawal (نص) + Amiri (عناوين) — عربي بالكامل، اتجاه RTL
- أقسام مطابقة للموقع الأصلي: Hero + إحصائيات (2019 / 100% / 2,350م)، قصتنا، الرؤية والرسالة، القيم الخمس، السجل التجاري 16605، الشهادات، التواصل (عدن — المنصورة، yafagoldencoffeeygc@gmail.com، +967 770 755 572)

## المميزات
- 8 منتجات: نانو لوت، محمص، بن أخضر، قهوة عربية، هدايا — مع صور مولّدة بالذكاء الاصطناعي
- فلترة حسب التصنيف + بحث + ترتيب (سعر/تقييم)
- عرض سريع للمنتج مع خيارات الوزن وطريقة التحضير (حبوب كاملة / اسبريسو / فلتر / عربية)
- سلة تسوق (درج جانبي) مع شحن ثابت لكل طلب، مفضلة، إشعارات Toast
- إتمام طلب (الدفع عند الاستلام) + رقم طلب + حفظ في localStorage
- نشرة بريدية، تصميم متجاوب بالكامل

## التشغيل
```bash
python3 serve.py 8000
# ثم افتح http://localhost:8000
```
> استخدم `serve.py` بدل `http.server` — يضبط نوع `manifest.webmanifest` ويمنع تخزين `sw.js`.
أو أي خادمم ثابت (Vite / Netlify / Vercel).

## قاعدة البيانات (Supabase)
- المشروع: `yafa-golden-store` — ref: `axxlpehptrdxcnebljjf` (eu-west-1)
- الجداول: `products` (8 منتجات مزروعة)، `orders`، `order_items`، `newsletter_subscribers`
- التخزين: bucket عام `product-images` (قراءة عامة، الكتابة عبر Edge Function محمية بكلمة المرور)
- **Edge Function:** `upload-image` — تتحقق من كلمة مرور اللوحة ثم ترفع الصورة بمفتاح service_role (لا يُكشف أبداً في المتصفح)
- السكيمة الكاملة في `supabase/schema.sql`
- الواجهة تعمل حالياً بـ localStorage؛ لربط Supabase أضف مفتاح anon وفعّل استدعاءات REST في `app.js` (السياسات تسمح بالقراءة العامة والإدخال).

## لوحة التحكم
- الرابط: `/admin.html` (أو رابط «لوحة التحكم» في تذييل المتجر)
- كلمة المرور الافتراضية: `yafa2026` — **غيّرها من تبويب «الإعدادات»** بعد أول دخول
- المزايا:
  - **إحصائيات** المبيعات والطلبات والمخزون المنخفض
  - **الطلبات**: تفاصيل كاملة + تغيير الحالة (بانتظار → مؤكد → مشحون → مسلّم / ملغى)
  - **المنتجات**: إضافة/تعديل/حذف، **تعديل سريع للسعر والمخزون من الجدول**، وإظهار/إخفاء بضغطة
  - **الصور**: رفع صورة من الجهاز (سحب وإفلات) مع ضغط تلقائي إلى Supabase Storage، أو اختيار من مكتبة الصور، أو لصق رابط
  - **الإعدادات**: تغيير كلمة المرور + معلومات المشروع

### كيف تعمل الحماية
- المتجر يستخدم مفتاح publishable عام (آمن للعرض) — لا يوجد مفتاح سري في أي ملف
- كلمة المرور تُخزَّن مشفّرة بـ bcrypt داخل جدول `admin_secrets` (RLS مفعّل، بدون أي سياسة = لا وصول مباشر)
- كل عمليات الإدارة تمرّ عبر دوال RPC في Postgres (`admin_products`, `admin_save_product`, `admin_delete_product`, `admin_orders`, `admin_update_order_status`, `admin_set_password`) وتتحقق من كلمة المرور داخلياً
- إتمام الطلب من المتجر يمرّ عبر دالة `place_order` التي تتحقق من الأسعار والمخزون من قاعدة البيانات

## مشاركة الرابط ونشره

### ⚠️ مهم: رابط المعاينة لا يصلح للمشاركة
رابط المعاينة (`*.e2b.app`) **محمي بتوكن**، وأي جهاز آخر يفتحه يحصل على:

```
403 FORBIDDEN — MISSING TRAFFIC ACCESS TOKEN
```

لهذا:
- زر المشاركة **لا يشارك** رابط المعاينة إطلاقاً، ويعرض تنبيهاً بدلاً منه
- الرابط الدائم يُضبط في متغير واحد: `STORE_PUBLIC_URL` داخل `store-config.js`
- بمجرد النشر (GitHub Pages / Netlify) ضع الرابط هناك وسيعمل زر المشاركة في كل مكان

### 1) رابط المعاينة (فوري)
```
https://8000-ibwm3iurs0koklqq4v1qc.e2b.app
```
يعمل على الجوال والكمبيوتر ومتوافق مع التثبيت (HTTPS). الرابط مؤقت ومرتبط بجلسة المعاينة.

### 2) مشاركة من داخل المتجر
- زر **↗ مشاركة** في الهيدر، وفي القائمة على الجوال، وفي التذييل
- يفتح **نافذة مشاركة** تعمل في أي متصفح: رابط جاهز + نسخ بضغطة + أزرار واتساب/تيليجرام/X/فيسبوك/بريد
- على الجوال يظهر زر إضافي **مشاركة عبر تطبيقات الجهاز** (Web Share API)
- النسخ يعمل بثلاث طبقات: Clipboard API ← `execCommand` ← تحديد الرابط يدوياً (حتى داخل iframe أو بدون HTTPS)
- الرابط المستخدم يُحلّ تلقائياً من `window.yafaStoreUrl()`: الدومين الحالي إن كان منشوراً، وإلا الرابط الاحتياطي في `store-config.js`

### 3) معاينة غنية عند الإرسال (Open Graph)
الرابط يظهر في واتساب/تيليجرام/فيسبوك/تويتر ببطاقة تحتوي:
- العنوان: «جولدن يافع كوفي — القهوة المختصة اليمنية»
- الوصف: قهوة يمنية مختصة من مدرجات يافع…
- صورة `assets/og-image.jpg` (1200×630) بشعار العلامة

> ⚠️ وسوم المشاركة تحتاج رابطاً مطلقاً. عند ربط دومين نهائي استبدل
> `https://8000-ibwm3iurs0koklqq4v1qc.e2b.app` في `index.html` (وسم `canonical` + وسوم `og:*` و`twitter:*`).

### 4) النشر الدائم (خيارات)
| الخيار | الخطوات | النتيجة |
|---|---|---|
| **GitHub Pages** | Settings ← Pages ← Source: **GitHub Actions** (سير العمل جاهز في `.github/workflows/pages.yml`) | `https://adencom.github.io/-/` |
| **Netlify Drop** | اسحب المجلد إلى app.netlify.com/drop | دومين مجاني + HTTPS + إمكانية دومين خاص |
| **Vercel** | New Project ← استورد المستودع (Static) | دومين `.vercel.app` |
| **Cloudflare Pages** | Upload assets | دومين `.pages.dev` |

بعد النشر: بدّل روابط `og:*` إلى الدومين الجديد، وأضف `CNAME` إذا استخدمت دوميناً مخصصاً، وأعد فحص البطاقة عبر
`https://developers.facebook.com/tools/debug/` (زر «Scrape Again»).

## حماية المشروع على GitHub

> صلاحيات الاتصال الحالية من Arena تسمح بالكود فقط (git/PR) وليس إعدادات المستودع،
> لذا يجب تنفيذ الخطتين التاليتين من لوحة GitHub (مرة واحدة، دقيقتان).

### أ) جعل المستودع خاصاً (Private)
1. افتح `https://github.com/adencom/-/settings`
2. انزل إلى **Danger Zone** ← **Change repository visibility** ← **Change to private**
3. اكتب اسم المستودع `-` للتأكيد ← **I understand, change repository visibility**

⚠️ تنبيهات قبل التحويل:
- **GitHub Pages** على الحساب المجاني يتوقف مع المستودع الخاص (يحتاج Pro) — بديلك: Netlify/Vercel.
- روابط الإصدارات العامة (APK) تتوقف عن العمل للزوار غير المسجلين، لكن زر التحميل في المتجر
  يستخدم المسار المحلي `download/yafa-golden-coffee.apk` فيظل يعمل على أي استضافة.

### ب) حماية فرع `main`
1. افتح `https://github.com/adencom/-/settings/branches`
2. **Add branch protection rule** ← Branch name pattern: `main`
3. فعّل:
   - ✅ **Require a pull request before merging** (Approvals: 1)
   - ✅ **Dismiss stale pull request approvals when new commits are pushed**
   - ✅ **Require review from Code Owners** (الملف `.github/CODEOWNERS` جاهز)
   - ✅ **Require conversation resolution before merging**
   - ✅ **Do not allow bypassing the above settings**
   - ✅ **Restrict deletions** و **Block force pushes**
4. **Create**

بعد التفعيل: لا يمكن الدفع مباشرة إلى `main`، ولا حذف الفرع، ولا إعادة كتابة التاريخ — كل تعديل يمرّ بطلب سحب ومراجعة.

### ج) إضافات جاهزة في المشروع
- `.github/CODEOWNERS` — يحدد `@adencom` كمالك للمراجعة
- `SECURITY.md` — سياسة الإبلاغ عن الثغرات + تأكيد عدم وجود أسرار في الكود
- الحماية الفعلية للبيانات موجودة أصلاً: RLS + دوال RPC بكلمة مرور مشفّرة

## تطبيق أندرويد (APK)

زر **تحميل تطبيق أندرويد (APK)** في الهيدر والقائمة والتذييل ينزّل ملف التطبيق مباشرة.

| العنصر | القيمة |
|---|---|
| الملف | `download/yafa-golden-coffee.apk` (≈ 2.6 ميجابايت) |
| رابط بديل دائم | `https://github.com/adencom/-/releases/latest/download/yafa-golden-coffee.apk` |
| المتطلبات | أندرويد 7.0+ (API 24) |
| الحزمة | `com.yafagolden.store` |
| التوقيع | APK Signature Scheme v2/v3 (مفتاح debug — مناسب للتوزيع المباشر) |
| البناء | GitHub Actions: `.github/workflows/android.yml` |

### طريقة التثبيت
1. اضغط زر **⬇️ تحميل تطبيق أندرويد (APK)** في المتجر
2. افتح الملف من إشعار التنزيل
3. عند رسالة «تثبيت تطبيقات غير معروفة» → **السماح** ← **تثبيت**

### كيف يعمل التطبيق
- تطبيق **WebView** يحمل ملفات المتجر داخله (`android/app/src/main/assets/www`) عبر أصل آمن
  `https://appassets.androidplatform.net` → يعمل بملء الشاشة وبدون إنترنت
- يقرأ المنتجات ويرسل الطلبات إلى Supabase عند توفر الشبكة (وإلا يعمل محلياً)
- الروابط الخارجية (واتساب، بريد، هاتف) تُفتح في تطبيقات النظام
- زر التحميل يختفي تلقائياً داخل التطبيق نفسه

### إعادة البناء
كل تعديل على ملفات المتجر يشغّل بناءً جديداً تلقائياً، ويُحدَّث الملف في `download/` والإصدارات.
للبناء يدوياً: Actions ← **Build Android APK** ← Run workflow. أو محلياً:

```bash
cd android && ./gradlew assembleRelease   # يحتاج Android SDK + JDK 17
```

> لنشر التطبيق على Google Play لاحقاً: أنشئ keystore خاصاً بك وفعّل `signingConfigs.release`
> بدل استخدام مفتاح debug.

## التثبيت على أندرويد (PWA) — للمتصفح
المتجر تطبيق ويب قابل للتثبيت — يعمل بملء الشاشة، وبدون شريط المتصفح، وحتى بدون إنترنت بعد أول زيارة.

**طريقة التثبيت:**
1. افتح رابط المتجر في **Chrome على أندرويد**
2. يظهر شريط «ثبّت متجر يافع على جوالك» أسفل الشاشة → اضغط **تثبيت التطبيق**
3. أو من قائمة المتصفح ⋮ ← **تثبيت التطبيق / إضافة إلى الشاشة الرئيسية**
4. على iPhone (Safari): زر المشاركة ← **إضافة إلى الشاشة الرئيسية**

**المتطلبات التقنية (منفّذة):**
- `manifest.webmanifest` — الاسم عربي، `dir: rtl`، `display: standalone`، أيقونات 192/512 + maskable، اختصارات (المتجر/قصتنا/تواصل)
- `sw.js` — Service Worker يخزّن الواجهة والصور، تنقّل بالشبكة أولاً مع رجوع للكاش، ولا يخزّن لوحة التحكم أو طلبات Supabase
- `pwa.js` — تسجيل الـ SW، التقاط `beforeinstallprompt`، شريط تثبيت عربي، تعليمات iOS، وإشعار بعد التثبيت
- أيقونات في `icons/` مولّدة من هوية العلامة (حبة قهوة ذهبية داخل حلقة على أسود)
- زر «📱 تثبيت التطبيق» في تذييل الموقع

> التثبيت يعمل على **HTTPS** أو `localhost` فقط (متطلب المتصفحات). روابط المعاينة والاستضافة تدعم ذلك.

## الحالة
- المتجر يقرأ المنتجات من Supabase تلقائياً، ويحفظ الطلبات في `orders` + `order_items`
- في حال تعذر الاتصال يعمل المتجر بنسخة محلية احتياطية دون توقف

## الملفات
- `index.html` — الواجهة الكاملة
- `app.js` — منطق المتجر (سلة/فلترة/طلبات)
- `admin.html` + `admin.js` — لوحة التحكم
- `store-config.js` — إعدادات اتصال قاعدة البيانات ودوال API
- `manifest.webmanifest` + `sw.js` + `pwa.js` — دعم التثبيت على الجوال والعمل دون اتصال
- `icons/` — أيقونات التطبيق (192 / 512 / maskable / apple-touch)
- `serve.py` — خادم تطوير بأنواع MIME صحيحة (`application/manifest+json`)
- `assets/` — صور Hero والمنتجات
- `supabase/schema.sql` — سكيمة قاعدة البيانات (الجداول الأساسية)
- `supabase/admin.sql` — دوال الإدارة المحمية بكلمة مرور

## الروابط العامة (الجاهزة للمشاركة)
- **المتجر:** https://adencom.github.io/-/
- **التحميل المباشر (APK):** https://adencom.github.io/-/download/yafa-golden-coffee.apk
- **رابط التحميل الدائم (بديل):** https://github.com/adencom/-/releases/latest/download/yafa-golden-coffee.apk

> رابط التحميل البديل لا يعتمد على الاستضافة إطلاقاً، ويُحدَّث تلقائياً مع كل بناء جديد للتطبيق.

## تطبيق أندرويد و Google Play
- **بناء تلقائي**: كل push يُنتج APK + AAB ويحدّث صفحة الإصدار.
- **تحميل APK:** https://github.com/adencom/-/releases/latest/download/yafa-golden-coffee.apk
- **حزمة Play (AAB):** https://github.com/adencom/-/releases/latest/download/yafa-golden-coffee.aab
- **مفتاح التوقيع الثابت:** `android/keystore/yafa-release.p12` + `android/keystore.properties`
  (بدونه كان كل بناء يوقّع بمفتاح مختلف، فيرفض أندرويد تثبيت التحديثات).
- **دليل النشر الكامل + نصوص المتجر:** [`docs/google-play.md`](docs/google-play.md)
- **سياسة الخصوصية:** https://adencom.github.io/-/privacy.html
