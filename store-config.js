// إعدادات اتصال قاعدة البيانات (مفتاح عام — الحماية عبر سياسات RLS والدوال المحمية بكلمة مرور)
window.YAFA_DB = {
  url: 'https://axxlpehptrdxcnebljjf.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF4eGxwZWhwdHJkeGNuZWJsampmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0MTk1NTMsImV4cCI6MjExMzk5NTU1M30.D9YxbtYanUFNAIlsNg31UBBh_D_QZ4n5n_Ehk68giTY'
};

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
  async products() {
    const res = await fetch(`${window.YAFA_DB.url}/rest/v1/products?select=*&is_active=eq.true&order=id.asc`, {
      headers: this.headers()
    });
    if (!res.ok) throw new Error('products_failed');
    return res.json();
  }
};

/* ─── رابط المتجر الموثوق ──────────────────────────────────────────
   يُستخدم في زر المشاركة ووسوم المشاركة.
   - على دومين منشور (https) → يستخدم الدومين الحالي تلقائياً
   - داخل تطبيق أندرويد أو بيئة محلية → يستخدم الرابط الاحتياطي أدناه
   🔗 عند ربط دومينك: عدّل STORE_FALLBACK_URL فقط. */
(function () {
  var STORE_FALLBACK_URL = 'https://8000-ibwm3iurs0koklqq4v1qc.e2b.app/';

  function isPublicHost() {
    var h = location.hostname;
    if (!/^https?:$/.test(location.protocol)) return false;
    if (/^(localhost|127\.|0\.0\.0\.0|\[::1\])$/.test(h)) return false;
    if (h === 'appassets.androidplatform.net') return false;
    if (h === '') return false;
    return true;
  }

  window.yafaStoreUrl = function () {
    if (isPublicHost()) {
      return location.origin + location.pathname.replace(/[^/]*\.html$/, '').replace(/\/?$/, '/');
    }
    return STORE_FALLBACK_URL;
  };
})();
