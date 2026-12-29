// إعدادات اتصال قاعدة البيانات (مفتاح عام — الحماية عبر سياسات RLS والدوال المحمية بكلمة مرور)
window.YAFA_DB = {
  url: 'https://axxlpehptrdxcnebljjf.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF4eGxwZWhwdHJkeGNuZWJsampmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0MTk1NTMsImV4cCI6MjExMzk5NTU1M30.D9YxbtYanUFNAIlsNg31UBBh_D_QZ4n5n_Ehk68giTY'
};

// عملات العرض — النسبة إلى الدولار (قاعدة البيانات هي المصدر عند توفرها)
window.YAFA_CURRENCIES = {
  USD: { code: 'USD', label: 'دولار أمريكي', short: 'دولار', symbol: '$',    rate: 1,    decimals: 2, position: 'before' },
  SAR: { code: 'SAR', label: 'ريال سعودي',  short: 'سعودي', symbol: 'ر.س', rate: 3.75, decimals: 2, position: 'after'  },
  YER: { code: 'YER', label: 'ريال يمني',   short: 'يمني',  symbol: 'ر.ي', rate: 1600, decimals: 0, round: 50, position: 'after' }
};

/* ─── هوية التواصل ───────────────────────────────────────────────
   بريدان منفصلان، ولكل واحد دوره:
   • officialEmail = البريد الرسمي للإدارة (الشركة، التراخيص، الجهات الرسمية، الخصوصية والبيانات، الأمان).
   • salesEmail    = خدمة العملاء والمبيعات (كل رسالة من عميل أو شريك: استفسار، طلب، شكوى، تثبيت التطبيق، تسويق).

   في HTML: ضع السمة data-yafa-email="official" أو data-yafa-email="sales"
   (أو data-yafa-email بدون قيمة = خدمة العملاء والمبيعات) وسيُملأ النص والرابط تلقائيًا.
   لتغيير أي بريد: عدّل السطرين هنا فقط ثم ارفع رقم ?v= لملف store-config.js. */
window.YAFA_CONTACT = {
  officialEmail: 'yafagoldencoffeeygc@gmail.com',
  officialLabel: 'البريد الرسمي للإدارة',

  salesEmail: 'abnaden972@gmail.com',
  salesLabel: 'خدمة العملاء والمبيعات',

  /* توافق خلفي: أي كود قديم يقرأ supportEmail يحصل على خدمة العملاء */
  get supportEmail() { return this.salesEmail; },

  phone: '+967770755572',
  phoneDisplay: '+967 770 755 572',
  address: 'اليمن — عدن — المنصورة',

  email(kind) {
    return kind === 'official' ? this.officialEmail : this.salesEmail;
  },

  label(kind) {
    return kind === 'official' ? this.officialLabel : this.salesLabel;
  },

  /* رابط بريد جاهز مع موضوع ورسالة مسبقة */
  mailto(subject, body, kind) {
    var q = [];
    if (subject) q.push('subject=' + encodeURIComponent(subject));
    if (body) q.push('body=' + encodeURIComponent(body));
    return 'mailto:' + this.email(kind) + (q.length ? '?' + q.join('&') : '');
  },

  /* يملأ كل عنصر يحمل data-yafa-email بنص البريد ورابطه المناسبين */
  hydrate(root) {
    var self = this;
    (root || document).querySelectorAll('[data-yafa-email]').forEach(function (el) {
      var kind = (el.getAttribute('data-yafa-email') || 'sales').toLowerCase();
      var subject = el.getAttribute('data-yafa-subject') || '';
      if (el.tagName === 'A') el.setAttribute('href', self.mailto(subject, null, kind));
      if (!el.hasAttribute('data-yafa-keep-text')) el.textContent = self.email(kind);
    });
    (root || document).querySelectorAll('[data-yafa-phone]').forEach(function (el) {
      if (el.tagName === 'A') el.setAttribute('href', 'tel:' + self.phone);
      if (!el.hasAttribute('data-yafa-keep-text')) el.textContent = self.phoneDisplay;
    });
  }
};

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { window.YAFA_CONTACT.hydrate(); });
  } else {
    window.YAFA_CONTACT.hydrate();
  }
}

window.yafaApi = {
  headers() {
    return {
      'apikey': window.YAFA_DB.key,
      'Authorization': 'Bearer ' + window.YAFA_DB.key,
      'Content-Type': 'application/json'
    };
  },
  async rpc(fn, args) {
    const res = await fetch(`${window.YAFA_DB.url}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: this.headers(),
      body: JSON.stringify(args)
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      const msg = (data && (data.message || data.error)) || 'request_failed';
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  },
  async settings() {
    const res = await fetch(`${window.YAFA_DB.url}/rest/v1/rpc/public_settings`, {
      method: 'POST',
      headers: this.headers(),
      body: '{}'
    });
    if (!res.ok) throw new Error('settings_failed');
    return res.json();
  },
  /* إدخال صف في جدول عام (يُستخدم لقائمة المشتركين لدى التسويق) */
  async insert(table, rows) {
    const res = await fetch(`${window.YAFA_DB.url}/rest/v1/${table}`, {
      method: 'POST',
      headers: Object.assign(this.headers(), { 'Prefer': 'return=minimal' }),
      body: JSON.stringify(rows)
    });
    if (!res.ok) {
      const text = await res.text();
      let data = null; try { data = JSON.parse(text); } catch (e) { data = text; }
      const err = new Error((data && (data.message || data.error)) || 'insert_failed');
      err.status = res.status;
      err.code = data && data.code;
      throw err;
    }
    return true;
  },
  /* الأقسام المنشورة (يحرّرها المدير من لوحة التحكم) */
  async categories() {
    const res = await fetch(`${window.YAFA_DB.url}/rest/v1/categories?select=slug,name_ar,name_en,icon,sort_order&order=sort_order.asc,id.asc`, {
      headers: this.headers()
    });
    if (!res.ok) throw new Error('categories_failed');
    return res.json();
  },
  async products() {
    const res = await fetch(`${window.YAFA_DB.url}/rest/v1/products?select=*&is_active=eq.true&order=id.asc`, {
      headers: this.headers()
    });
    if (!res.ok) throw new Error('products_failed');
    return res.json();
  }
};

/* ─── رابط المتجر الموثوق ──────────────────────────────────────────
   ⚠️ رابط المعاينة (‎*.e2b.app‎) محمي بتوكن ولا يفتح على أجهزة أخرى،
   لذا لا نشاركه أبداً.

   STORE_PUBLIC_URL: ضع هنا رابط النشر الدائم بعد النشر (مثال:
     'https://yafagolden.com/'  أو  'https://adencom.github.io/-/')
   إن تُرك فارغاً: نستخدم الدومين الحالي فقط إذا كان دومين منشوراً حقيقياً. */
(function () {
  var STORE_PUBLIC_URL = 'https://adencom.github.io/-/'; // ← الرابط العام الدائم (GitHub Pages)

  function host() { return location.hostname || ''; }

  function isPreviewHost() {
    return /\.e2b\.app$/i.test(host()) || /^\d+-/.test(host());
  }

  function isLocalHost() {
    return /^(localhost|127\.|0\.0\.0\.0|\[::1\]|)$/i.test(host()) ||
           host() === 'appassets.androidplatform.net' ||
           location.protocol === 'file:';
  }

  function currentPathBase() {
    return location.origin + location.pathname.replace(/[^/]*\.html$/, '');
  }

  window.yafaIsPreview = function () {
    return isPreviewHost() || isLocalHost();
  };

  window.yafaStoreUrl = function () {
    if (STORE_PUBLIC_URL) return STORE_PUBLIC_URL;
    if (isPreviewHost() || isLocalHost()) return '';
    return currentPathBase();
  };
})();
