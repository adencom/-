// لوحة تحكم جولدن يافع كوفي
const $ = id => document.getElementById(id);
const fmt = n => '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtInt = n => Number(n || 0).toLocaleString('en-US');

let PW = sessionStorage.getItem('yafa_admin_pw') || '';
let PRODUCTS = [];
let ORDERS = [];
let SUBSCRIBERS = [];
let CATEGORIES = [];
let CAT_FALLBACK = [
  { slug:'nano', name_ar:'نانو لوت', icon:'💎' },
  { slug:'roasted', name_ar:'قهوة محمصة', icon:'☕' },
  { slug:'green', name_ar:'بن أخضر', icon:'🌱' },
  { slug:'qahwa', name_ar:'قهوة عربية', icon:'🫖' },
  { slug:'gift', name_ar:'هدايا', icon:'🎁' }
];
let confirmAction = null;

const STATUS = {
  pending:   { label: 'بانتظار التأكيد', cls: 'bg-amber-100 text-amber-800 border-amber-200', ico: '⏳' },
  confirmed: { label: 'مؤكد',            cls: 'bg-blue-100 text-blue-800 border-blue-200',    ico: '✓' },
  shipped:   { label: 'تم الشحن',        cls: 'bg-indigo-100 text-indigo-800 border-indigo-200', ico: '🚚' },
  delivered: { label: 'تم التسليم',      cls: 'bg-emerald-100 text-emerald-800 border-emerald-200', ico: '📦' },
  cancelled: { label: 'ملغى',            cls: 'bg-red-100 text-red-700 border-red-200',       ico: '✕' }
};
const CAT = { nano: 'نانو لوت', roasted: 'محمص', green: 'بن أخضر', qahwa: 'قهوة عربية', gift: 'هدايا' };

/* اسم القسم العرضي — من قاعدة البيانات أولًا ثم القاموس الاحتياطي */
function catLabel(slug) {
  const c = CATEGORIES.find(x => x.slug === slug);
  if (c) return (c.icon ? c.icon + ' ' : '') + c.name_ar;
  return CAT[slug] || slug || '—';
}
function catOptions() {
  return (CATEGORIES.length ? CATEGORIES : CAT_FALLBACK);
}

/* ─────────── مصادقة ─────────── */
async function login(e) {
  e && e.preventDefault();
  const pw = $('pwInput').value;
  const btn = $('loginBtn');
  const errBox = $('loginError');
  errBox.classList.add('hidden');
  btn.disabled = true; btn.textContent = 'جارٍ التحقق…';
  try {
    const ok = await window.yafaApi.rpc('admin_check', { p_password: pw });
    if (ok === true) {
      PW = pw;
      sessionStorage.setItem('yafa_admin_pw', pw);
      enterApp();
    } else {
      showLoginError('كلمة المرور غير صحيحة');
    }
  } catch (err) {
    showLoginError(err.status === 404
      ? 'دوال الإدارة غير مهيّأة في قاعدة البيانات'
      : 'تعذر الاتصال بقاعدة البيانات: ' + err.message);
  } finally {
    btn.disabled = false; btn.textContent = 'دخول';
  }
}

function showLoginError(msg) {
  const box = $('loginError');
  box.textContent = msg;
  box.classList.remove('hidden');
  $('pwInput').select();
}

function enterApp() {
  $('loginScreen').classList.add('hidden');
  $('app').classList.remove('hidden');
  $('overviewDate').textContent = new Date().toLocaleDateString('ar-EG', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  refreshAll();
}

function logout() {
  PW = '';
  sessionStorage.removeItem('yafa_admin_pw');
  $('app').classList.add('hidden');
  $('loginScreen').classList.remove('hidden');
  $('pwInput').value = '';
}

function handleAuthError(err) {
  if (String(err.message).includes('unauthorized')) {
    toast('انتهت الجلسة — أدخل كلمة المرور من جديد', true);
    logout();
    return true;
  }
  return false;
}

/* ─────────── تحميل البيانات ─────────── */
async function refreshAll() {
  if (!PW) return;
  try {
    const [products, orders, subs, cats] = await Promise.all([
      window.yafaApi.rpc('admin_products', { p_password: PW }),
      window.yafaApi.rpc('admin_orders', { p_password: PW }),
      window.yafaApi.rpc('admin_subscribers', { p_password: PW }).catch(() => []),
      window.yafaApi.rpc('admin_categories', { p_password: PW }).catch(() => [])
    ]);
    PRODUCTS = Array.isArray(products) ? products : [];
    ORDERS = Array.isArray(orders) ? orders : [];
    SUBSCRIBERS = Array.isArray(subs) ? subs : [];
    CATEGORIES = Array.isArray(cats) ? cats : [];
    renderOverview();
    renderSubscribers();
    renderOrders();
    renderCategories();
    fillCategorySelect();
    renderProductsTable();
    loadNotify();
    loadRatesAdmin();
    loadShippingAdmin();
  } catch (err) {
    if (handleAuthError(err)) return;
    toast('تعذر تحميل البيانات: ' + err.message, true);
  }
}

/* ─────────── نظرة عامة ─────────── */
function renderOverview() {
  syncRangeChips(RANGE);
  const scoped = ORDERS.filter(inRange);
  const valid = scoped.filter(o => o.status !== 'cancelled');
  const revenue = valid.reduce((s, o) => s + Number(o.total || 0), 0);
  const pending = scoped.filter(o => o.status === 'pending').length;
  const active = PRODUCTS.filter(p => p.is_active);
  const low = active.filter(p => Number(p.stock) <= 15).length;

  $('statRevenue').textContent = fmt(revenue);
  $('statOrders').textContent = fmtInt(scoped.length);
  $('statPending').textContent = fmtInt(pending);
  $('statProducts').textContent = fmtInt(active.length);
  $('statLow').textContent = fmtInt(low);
  $('statAov').textContent = valid.length ? fmt(revenue / valid.length) : '$0';

  if ($('overviewDate')) $('overviewDate').textContent = 'الفترة: ' + rangeLabel();
  renderSalesChart();

  $('recentOrders').innerHTML = scoped.slice(0, 5).map(o => {
    const s = STATUS[o.status] || STATUS.pending;
    return `
    <div class="flex items-center justify-between gap-3 p-3 rounded-2xl border border-gold/15 hover:bg-cream/70 transition">
      <div class="min-w-0">
        <p class="font-black text-sm truncate">${esc(o.customer_name || 'بدون اسم')}</p>
        <p class="text-[11px] text-coffee/50 font-bold" dir="ltr" style="text-align:right">${o.order_code}</p>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="text-[11px] font-black px-2.5 py-1 rounded-full border ${s.cls}">${s.ico} ${s.label}</span>
        <span class="font-black text-sm">${fmt(o.total)}</span>
      </div>
    </div>`;
  }).join('') || `<p class="text-sm text-coffee/50 py-6 text-center">لا توجد طلبات بعد</p>`;

  const sold = {};
  scoped.forEach(o => (o.items || []).forEach(i => {
    const key = i.product_name;
    sold[key] = sold[key] || { qty: 0, total: 0 };
    sold[key].qty += Number(i.qty || 0);
    sold[key].total += Number(i.qty || 0) * Number(i.unit_price || 0);
  }));
  const top = Object.entries(sold).sort((a, b) => b[1].qty - a[1].qty).slice(0, 5);
  const maxQty = top.length ? top[0][1].qty : 1;
  $('topProducts').innerHTML = top.length ? top.map(([name, v]) => `
    <div>
      <div class="flex items-center justify-between text-sm mb-1">
        <span class="font-bold truncate pl-2">${esc(name)}</span>
        <span class="font-black text-golddark shrink-0">${v.qty}</span>
      </div>
      <div class="h-2 rounded-full bg-sand overflow-hidden">
        <div class="h-full gold-grad" style="width:${Math.max(8, (v.qty / maxQty) * 100)}%"></div>
      </div>
    </div>`).join('') : `<p class="text-sm text-coffee/50 py-6 text-center">لا مبيعات بعد</p>`;
}



/* ─────────── التسويق والمبيعات: قائمة المشتركين ─────────── */
function renderSubscribers() {
  const count = SUBSCRIBERS.length;
  if ($('statSubs')) $('statSubs').textContent = fmtInt(count);
  const box = $('subscribersList');
  if (!box) return;
  if (!count) {
    box.innerHTML = `<p class="text-sm text-coffee/50 py-6 text-center sm:col-span-2 lg:col-span-3">لا مشتركين بعد — زر «اشترك» في المتجر يضيفهم هنا تلقائيًا</p>`;
    return;
  }
  box.innerHTML = SUBSCRIBERS.slice(0, 60).map(s => {
    const d = s.created_at ? new Date(s.created_at) : null;
    const when = d ? d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) : '';
    return `<div class="flex items-center justify-between gap-2 bg-cream/60 border border-gold/15 rounded-xl px-3 py-2">
      <a href="mailto:${esc(s.email)}" class="text-[12.5px] font-bold truncate hover:text-golddark" dir="ltr">${esc(s.email)}</a>
      <span class="text-[10.5px] text-coffee/45 shrink-0">${when}</span>
    </div>`;
  }).join('');
}

function exportSubscribersCsv() {
  if (!SUBSCRIBERS.length) { toast('لا مشتركين للتصدير بعد'); return; }
  const rows = [['البريد', 'تاريخ الاشتراك']];
  SUBSCRIBERS.forEach(s => {
    const d = s.created_at ? new Date(s.created_at) : null;
    rows.push([s.email || '', d ? d.toISOString().slice(0, 10) : '']);
  });
  const csv = '\uFEFF' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  try {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `yafa-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('تم تصدير ' + SUBSCRIBERS.length + ' مشترك ✓');
  } catch (e) {
    toast('تعذر التصدير — جرّب من متصفح آخر', true);
  }
}

/* ─────────── إشعارات واتساب للطلبات ─────────── */
let NOTIFY = null;

function notifHint(msg, kind) {
  const el = $('ntHint');
  if (!el) return;
  el.textContent = msg;
  el.className = 'mt-2 text-[11.5px] font-bold leading-relaxed ' +
    (kind === 'ok' ? 'text-emerald-700' : kind === 'warn' ? 'text-amber-700' : 'text-red-600');
}

async function loadNotify() {
  try {
    const [cfg, log] = await Promise.all([
      window.yafaApi.rpc('admin_notify_settings', { p_password: PW }),
      window.yafaApi.rpc('admin_order_notifications', { p_password: PW }).catch(() => [])
    ]);
    NOTIFY = cfg || null;
    if (cfg) {
      if ($('ntEnabled')) $('ntEnabled').checked = !!cfg.enabled;
      if ($('ntWhatsappTo')) $('ntWhatsappTo').value = cfg.whatsapp_to || '';
      if ($('ntCallmebot')) $('ntCallmebot').value = '';
      if ($('ntCallmebotState')) $('ntCallmebotState').textContent = cfg.has_callmebot ? '· محفوظ ✓' : '· غير مضبوط';
    }
    renderNotifLog(Array.isArray(log) ? log : []);
  } catch (err) {
    if (!handleAuthError(err)) notifHint('تعذر تحميل إعدادات الإشعارات: ' + err.message, 'err');
  }
}

function renderNotifLog(list) {
  const box = $('notifLog');
  if (!box) return;
  if (!list.length) {
    box.innerHTML = `<p class="text-[12px] text-coffee/45 py-4 text-center">لا إشعارات بعد — تُسجَّل هنا أول رسالة واتساب تُرسَل بعد طلب جديد.</p>`;
    return;
  }
  const ST = { sent: ['تم الإرسال', 'bg-emerald-100 text-emerald-800'], failed: ['فشل', 'bg-red-100 text-red-700'], skipped: ['بانتظار المفتاح', 'bg-amber-100 text-amber-800'] };
  box.innerHTML = list.map(n => {
    const s = ST[n.status] || [n.status, 'bg-gray-100 text-gray-600'];
    const d = n.created_at ? new Date(n.created_at).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    const why = n.status === 'failed' && /too many requests|503|403/i.test(String(n.detail || ''))
      ? 'تجاوز حد CallMeBot المجاني (١٦ رسالة/٤ ساعات) — أعد الإرسال لاحقًا'
      : (n.detail || '');
    return `<div class="flex items-start justify-between gap-2 bg-cream/60 border border-gold/15 rounded-xl px-3 py-2">
      <div class="min-w-0">
        <p class="text-[12px] font-bold">${n.event === 'cancel' ? '✕ إلغاء' : '🛎️ طلب'} · 💬 واتساب${n.order_code ? ' · <span dir="ltr">' + esc(n.order_code) + '</span>' : ''}</p>
        ${why ? `<p class="text-[10.5px] text-coffee/45 truncate" dir="ltr" style="text-align:right">${esc(String(why).slice(0, 90))}</p>` : ''}
      </div>
      <div class="text-left shrink-0">
        <span class="text-[10.5px] font-black px-2 py-0.5 rounded-full ${s[1]}">${s[0]}</span>
        <p class="text-[10px] text-coffee/40 mt-0.5">${d}</p>
      </div>
    </div>`;
  }).join('');
}

async function saveNotifySettings() {
  const payload = {
    enabled: $('ntEnabled').checked,
    whatsapp_to: $('ntWhatsappTo').value.trim()
  };
  const callmebot = $('ntCallmebot').value.trim();
  if (callmebot) payload.callmebot_key = callmebot;

  try {
    await window.yafaApi.rpc('admin_save_notify_settings', { p_password: PW, p: payload });
    notifHint('تم حفظ إعدادات واتساب ✓', 'ok');
    await loadNotify();
  } catch (err) {
    if (handleAuthError(err)) return;
    notifHint('تعذر الحفظ: ' + err.message, 'err');
  }
}

async function testNotify() {
  try {
    notifHint('جارٍ إرسال رسالة واتساب تجريبية…', 'warn');
    await window.yafaApi.rpc('admin_test_notify', { p_password: PW });
    notifHint('أُرسل الطلب — ستصل رسالة واتساب على الرقم المضبوط خلال ثوانٍ (إن كان المفتاح صحيحًا والرقم على واتساب).', 'ok');
    toast('تم طلب إرسال رسالة تجريبية ✓');
    setTimeout(loadNotify, 5000);
  } catch (err) {
    if (handleAuthError(err)) return;
    notifHint('تعذر الإرسال: ' + err.message, 'err');
  }
}

/* ─────────── الأقسام ─────────── */
function renderCategories() {
  const body = $('categoriesBody');
  if (!body) return;

  if (!CATEGORIES.length) {
    body.innerHTML = `<tr><td colspan="6" class="text-center py-12 text-sm text-coffee/50">
      لا أقسام محمّلة — تأكد من تنفيذ ملف <span dir="ltr" class="font-mono">supabase/migrations/2026-12-29-categories.sql</span> ثم اضغط تحديث
    </td></tr>`;
    return;
  }

  body.innerHTML = CATEGORIES.map(c => `
    <tr class="border-t border-gold/10 hover:bg-cream/60 transition">
      <td class="px-4 py-3">
        <p class="font-black text-sm">${c.icon ? esc(c.icon) + ' ' : ''}${esc(c.name_ar)}</p>
        ${c.name_en ? `<p class="text-[11px] text-coffee/50 font-bold" dir="ltr" style="text-align:right">${esc(c.name_en)}</p>` : ''}
      </td>
      <td class="px-3 py-3"><span class="font-mono text-[11px] bg-sand px-2 py-1 rounded-lg" dir="ltr">${esc(c.slug)}</span></td>
      <td class="px-3 py-3 text-center">
        <span class="text-xs font-black ${Number(c.products_count) > 0 ? 'text-golddark' : 'text-coffee/40'}">${fmtInt(c.products_count)}</span>
      </td>
      <td class="px-3 py-3 text-center">
        <input type="number" min="0" value="${Number(c.sort_order) || 0}" onchange="quickUpdateCategory(${Number(c.id)}, 'sort_order', this.value)"
               class="w-16 bg-cream border border-transparent hover:border-gold/40 focus:border-gold rounded-lg px-2 py-1 text-sm font-black text-center transition">
      </td>
      <td class="px-3 py-3 text-center">
        <button onclick="quickToggleCategory(${Number(c.id)}, ${c.is_active ? 'false' : 'true'})"
                class="text-[11px] font-black px-2.5 py-1 rounded-full transition ${c.is_active ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}"
                title="اضغط للتبديل">${c.is_active ? 'ظاهر' : 'مخفي'}</button>
      </td>
      <td class="px-4 py-3 text-left whitespace-nowrap">
        <button onclick="openCategoryForm(${Number(c.id)})" class="text-xs font-black px-3 py-1.5 rounded-full border border-gold/40 hover:bg-ink hover:text-cream transition">تعديل</button>
        <button onclick="askDeleteCategory(${Number(c.id)}, '${escapeAttr(c.name_ar)}', ${Number(c.products_count)})"
                class="text-xs font-black px-3 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-600 hover:text-white transition">حذف</button>
      </td>
    </tr>`).join('');
}

/* قائمة الأقسام داخل نموذج المنتج */
function fillCategorySelect() {
  const sel = $('pCategory');
  if (!sel) return;
  const current = sel.value;
  sel.innerHTML = catOptions().map(c =>
    `<option value="${esc(c.slug)}">${c.icon ? esc(c.icon) + ' ' : ''}${esc(c.name_ar)}</option>`
  ).join('');
  if (current && [...sel.options].some(o => o.value === current)) sel.value = current;
}

function openCategoryForm(id) {
  const c = id ? CATEGORIES.find(x => Number(x.id) === Number(id)) : null;
  $('categoryFormTitle').textContent = c ? 'تعديل القسم' : 'قسم جديد';
  $('cId').value = c ? c.id : '';
  $('cNameAr').value = c ? c.name_ar || '' : '';
  $('cNameEn').value = c ? c.name_en || '' : '';
  $('cSlug').value = c ? c.slug || '' : '';
  $('cIcon').value = c ? c.icon || '' : '';
  $('cSort').value = c ? (c.sort_order != null ? c.sort_order : 99) : (Math.max(0, ...CATEGORIES.map(x => Number(x.sort_order) || 0)) + 1);
  $('cActive').checked = c ? !!c.is_active : true;
  const hint = $('categoryFormHint');
  if (hint) { hint.classList.add('hidden'); hint.textContent = ''; }
  $('categoryModal').classList.remove('hidden');
  $('categoryModal').classList.add('flex');
  setTimeout(() => $('cNameAr').focus(), 60);
}

function closeCategoryForm() {
  $('categoryModal').classList.add('hidden');
  $('categoryModal').classList.remove('flex');
}

/* توليد الرمز تلقائيًا من الاسم الإنجليزي أو العربي */
function slugifyCategory(text) {
  const base = String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'cat-' + Date.now().toString(36);
}

function categoryHint(msg, isError = true) {
  const hint = $('categoryFormHint');
  if (!hint) return;
  hint.textContent = msg;
  hint.className = 'text-[12px] font-bold ' + (isError ? 'text-red-600' : 'text-emerald-700');
}

async function saveCategory(e) {
  e.preventDefault();
  const btn = $('categorySaveBtn');
  const payload = {
    id: $('cId').value || null,
    name_ar: $('cNameAr').value.trim(),
    name_en: $('cNameEn').value.trim(),
    slug: ($('cSlug').value.trim() || slugifyCategory($('cNameEn').value || $('cNameAr').value)).toLowerCase(),
    icon: $('cIcon').value.trim(),
    sort_order: $('cSort').value,
    is_active: $('cActive').checked
  };
  if (!payload.name_ar) { categoryHint('الاسم بالعربية مطلوب'); return; }
  if (!/^[a-z0-9_-]+$/.test(payload.slug)) { categoryHint('الرمز: حروف إنجليزية صغيرة وأرقام و«-» فقط'); return; }

  btn.disabled = true; btn.textContent = 'جارٍ الحفظ…';
  try {
    await window.yafaApi.rpc('admin_save_category', { p_password: PW, p: payload });
    closeCategoryForm();
    await refreshAll();
    toast(payload.id ? 'تم تحديث القسم ✓' : 'تمت إضافة القسم ✓');
  } catch (err) {
    if (handleAuthError(err)) return;
    const m = String(err.message || '');
    categoryHint(
      m.includes('slug_invalid') ? 'الرمز غير صالح: حروف إنجليزية صغيرة وأرقام و«-» فقط' :
      m.includes('name_required') ? 'الاسم بالعربية مطلوب' :
      m.includes('duplicate key') || m.includes('categories_slug_key') ? 'هذا الرمز مستخدم بقسم آخر — اختر رمزًا مختلفًا' :
      'تعذر الحفظ: ' + m
    );
  } finally {
    btn.disabled = false; btn.textContent = 'حفظ القسم';
  }
}

function askDeleteCategory(id, name, count) {
  if (Number(count) > 0) {
    toast('لا يمكن حذف «' + name + '» — فيه ' + count + ' منتجات. انقل المنتجات أو أخفِ القسم.', true);
    return;
  }
  $('confirmText').textContent = 'سيتم حذف قسم «' + name + '» نهائيًا. لا يمكن التراجع.';
  confirmAction = async () => {
    try {
      await window.yafaApi.rpc('admin_delete_category', { p_password: PW, p_id: Number(id) });
      await refreshAll();
      toast('تم حذف القسم');
    } catch (err) {
      if (handleAuthError(err)) return;
      toast('تعذر الحذف: ' + err.message, true);
    }
  };
  $('confirmModal').classList.remove('hidden');
  $('confirmModal').classList.add('flex');
}

async function quickUpdateCategory(id, field, value) {
  const c = CATEGORIES.find(x => Number(x.id) === Number(id));
  if (!c) return;
  const payload = { id: c.id, slug: c.slug, name_ar: c.name_ar, name_en: c.name_en || '', icon: c.icon || '', sort_order: c.sort_order, is_active: c.is_active };
  payload[field] = field === 'sort_order' ? Number(value) || 0 : value;
  try {
    await window.yafaApi.rpc('admin_save_category', { p_password: PW, p: payload });
    c[field] = payload[field];
    renderCategories();
    fillCategorySelect();
    toast('تم التحديث ✓');
  } catch (err) {
    if (handleAuthError(err)) return;
    toast('تعذر التحديث: ' + err.message, true);
    await refreshAll();
  }
}

function quickToggleCategory(id, nextActive) {
  const c = CATEGORIES.find(x => Number(x.id) === Number(id));
  if (!c) return;
  const payload = { id: c.id, slug: c.slug, name_ar: c.name_ar, name_en: c.name_en || '', icon: c.icon || '', sort_order: c.sort_order, is_active: !!nextActive };
  window.yafaApi.rpc('admin_save_category', { p_password: PW, p: payload })
    .then(() => { c.is_active = !!nextActive; renderCategories(); toast(nextActive ? 'القسم ظاهر الآن ✓' : 'القسم مخفي من المتجر'); })
    .catch(err => { handleAuthError(err); toast('تعذر التعديل: ' + err.message, true); });
}

/* ─────────── أسعار صرف العملات ─────────── */
async function loadRatesAdmin() {
  try {
    const data = await window.yafaApi.settings();
    const r = (data && data.rates) || {};
    if (r.SAR && $('rateSAR')) $('rateSAR').value = r.SAR;
    if (r.YER && $('rateYER')) $('rateYER').value = r.YER;
  } catch (e) { /* تجاهل */ }
}
async function saveRates() {
  const SAR = Number($('rateSAR').value), YER = Number($('rateYER').value);
  if (!(SAR > 0) || !(YER > 0)) { toast('أدخل قيمًا صحيحة للنسب', true); return; }
  try {
    const v = await window.yafaApi.rpc('admin_set_rates', { p_password: PW, p_rates: { SAR, YER } });
    if ($('rateSAR')) $('rateSAR').value = v.SAR;
    if ($('rateYER')) $('rateYER').value = v.YER;
    toast('تم حفظ أسعار الصرف ✓');
  } catch (err) {
    if (handleAuthError(err)) return;
    toast('تعذر الحفظ: ' + err.message, true);
  }
}

/* تهريب نص قبل إدخاله في HTML */
function escapeHtml(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ─────────── إعدادات الشحن والتوصيل ─────────── */
let SHIP = { mode: 'flat', flat: 8, freeOver: 0, cities: [] };

async function loadShippingAdmin() {
  try {
    const sh = await window.yafaApi.rpc('admin_shipping', { p_password: PW });
    if (sh && typeof sh === 'object') applyShippingForm(sh);
  } catch (e) {
    if (handleAuthError && handleAuthError(e)) return;
  }
}

function applyShippingForm(sh) {
  SHIP = {
    mode: sh.mode === 'by_city' ? 'by_city' : 'flat',
    flat: Number(sh.flat) >= 0 ? Number(sh.flat) : 8,
    freeOver: Number(sh.freeOver) > 0 ? Number(sh.freeOver) : 0,
    cities: Array.isArray(sh.cities) ? sh.cities.map(c => ({ name: String(c.name || ''), price: Number(c.price) || 0 })) : []
  };
  if ($('shipMode')) $('shipMode').value = SHIP.mode;
  if ($('shipFlat')) $('shipFlat').value = SHIP.flat;
  if ($('shipFreeOver')) $('shipFreeOver').value = SHIP.freeOver;
  renderShippingCities(true);
  updateShipStatus();
}

function updateShipStatus() {
  const el = $('shipStatus');
  if (!el) return;
  el.textContent = SHIP.mode === 'by_city'
    ? `حسب المدينة · ${SHIP.cities.length} مدينة`
    : (SHIP.freeOver > 0 ? `موحّد ${SHIP.flat}$ · مجاني فوق ${SHIP.freeOver}$` : `موحّد ${SHIP.flat}$`);
}

function renderShippingCities(keepValues) {
  const mode = $('shipMode') ? $('shipMode').value : 'flat';
  const block = $('shipCitiesBlock');
  if (block) block.classList.toggle('hidden', mode !== 'by_city');
  const wrap = $('shipCities');
  if (!wrap) return;
  if (!keepValues) collectCities();
  wrap.innerHTML = SHIP.cities.map((c, i) => `
    <div class="flex items-center gap-2" data-city-row="${i}">
      <input value="${escapeHtml(c.name)}" placeholder="اسم المدينة" data-city-name
             class="flex-1 bg-cream border border-gold/30 rounded-2xl px-3 py-2 text-sm">
      <input value="${Number(c.price)}" type="number" min="0" step="0.5" placeholder="0" data-city-price
             class="w-24 bg-cream border border-gold/30 rounded-2xl px-3 py-2 text-sm">
      <span class="text-[11px] font-black text-coffee/50">$</span>
      <button type="button" onclick="removeCityRow(${i})" class="w-8 h-8 rounded-full hover:bg-red-50 text-red-600 shrink-0">✕</button>
    </div>`).join('');
  if (!SHIP.cities.length) {
    wrap.innerHTML = '<p class="text-[11px] text-coffee/45">لا توجد مدن بعد — أضف مدينة لتحديد سعر خاص لها.</p>';
  }
}

function collectCities() {
  const wrap = $('shipCities');
  if (!wrap) return;
  const rows = Array.from(wrap.querySelectorAll('[data-city-row]'));
  SHIP.cities = rows.map(r => ({
    name: (r.querySelector('[data-city-name]').value || '').trim(),
    price: Math.max(0, Number(r.querySelector('[data-city-price]').value) || 0)
  })).filter(c => c.name);
}

function addCityRow(name, price) {
  collectCities();
  SHIP.cities.push({ name: name || '', price: price == null ? 0 : price });
  renderShippingCities(true);
  const wrap = $('shipCities');
  const inputs = wrap ? wrap.querySelectorAll('[data-city-name]') : [];
  if (inputs.length) inputs[inputs.length - 1].focus();
}

function removeCityRow(i) {
  collectCities();
  SHIP.cities.splice(i, 1);
  renderShippingCities(true);
}

async function saveShipping() {
  collectCities();
  const payload = {
    mode: $('shipMode') ? $('shipMode').value : 'flat',
    flat: Number($('shipFlat') ? $('shipFlat').value : 8),
    freeOver: Number($('shipFreeOver') ? $('shipFreeOver').value : 0),
    cities: SHIP.cities
  };
  if (payload.mode === 'by_city' && !payload.cities.length) {
    toast('أضف مدينة واحدة على الأقل أو اختر الشحن الموحّد', true);
    return;
  }
  try {
    const v = await window.yafaApi.rpc('admin_set_shipping', { p_password: PW, p: payload });
    applyShippingForm(v || payload);
    toast('تم حفظ إعدادات الشحن ✓');
  } catch (err) {
    if (handleAuthError(err)) return;
    toast('تعذر الحفظ: ' + err.message, true);
  }
}

/* ─────────── نطاق زمني + رسم المبيعات + تصدير ─────────── */
let RANGE = 'all';

function orderDate(o) {
  const t = Date.parse(o && o.created_at);
  return isNaN(t) ? null : new Date(t);
}
function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
function inRange(o) {
  if (RANGE === 'all') return true;
  const d = orderDate(o);
  if (!d) return false;
  const now = new Date();
  if (RANGE === 'today') return d.getTime() >= startOfDay(now).getTime();
  const days = RANGE === '7' ? 7 : 30;
  const from = startOfDay(now); from.setDate(from.getDate() - (days - 1));
  return d.getTime() >= from.getTime();
}
function rangeLabel() {
  return RANGE === 'today' ? 'اليوم' : RANGE === '7' ? 'آخر ٧ أيام' : RANGE === '30' ? 'آخر ٣٠ يومًا' : 'كل الفترات';
}
function syncRangeChips(r) {
  document.querySelectorAll('.range-chip').forEach(b => {
    const on = b.dataset.range === r;
    b.classList.toggle('bg-ink', on);
    b.classList.toggle('text-cream', on);
    b.classList.toggle('text-coffee/60', !on);
  });
}
function setRange(r) {
  RANGE = r;
  syncRangeChips(r);
  renderOverview();
}
function renderSalesChart() {
  const wrap = document.getElementById('salesChart');
  const daysWrap = document.getElementById('salesChartDays');
  const summary = document.getElementById('chartSummary');
  if (!wrap || !daysWrap) return;

  const N = 14, today = startOfDay(new Date());
  const days = [];
  for (let i = N - 1; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); days.push(d); }

  const sums = days.map(d => ORDERS
    .filter(o => o.status !== 'cancelled')
    .filter(o => { const od = orderDate(o); return od && startOfDay(od).getTime() === d.getTime(); })
    .reduce((s, o) => s + Number(o.total || 0), 0));

  const total = sums.reduce((a, b) => a + b, 0);
  const max = Math.max(1, ...sums);
  if (summary) summary.textContent = total > 0 ? `${fmt(total)} خلال ${N} يومًا` : 'لا مبيعات في هذه الفترة';

  wrap.innerHTML = sums.map((v, i) => {
    const h = v > 0 ? Math.max(6, Math.round((v / max) * 100)) : 2;
    const d = days[i];
    const label = d.toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit' });
    return `<div class="flex-1 flex items-end h-full" title="${label} — ${fmt(v)}">
      <div class="w-full rounded-t-md ${v > 0 ? 'gold-grad' : 'bg-sand'}" style="height:${h}%"></div>
    </div>`;
  }).join('');

  daysWrap.innerHTML = days.map((d, i) => {
    const show = i === days.length - 1 || i % 3 === 0;
    return `<div class="flex-1 text-center text-[9px] font-bold text-coffee/40">${show ? d.getDate() : ''}</div>`;
  }).join('');
}

function exportOrdersCsv() {
  const rows = [['رقم الطلب', 'التاريخ', 'العميل', 'الهاتف', 'العنوان', 'الحالة', 'الأصناف', 'الإجمالي', 'المنتجات']];
  const S = { pending: 'بانتظار التأكيد', confirmed: 'مؤكد', shipped: 'تم الشحن', delivered: 'تم التسليم', cancelled: 'ملغى' };
  ORDERS.filter(inRange).forEach(o => {
    const items = (o.items || []).map(i => `${i.product_name} ×${i.qty}${i.weight ? ' (' + i.weight + ')' : ''}`).join(' | ');
    const d = orderDate(o);
    rows.push([
      o.order_code || '', d ? d.toISOString().slice(0, 16).replace('T', ' ') : '',
      o.customer_name || '', o.customer_phone || '', o.customer_address || '',
      S[o.status] || o.status || '', (o.items || []).length, Number(o.total || 0).toFixed(2), items
    ]);
  });
  const csv = '\uFEFF' + rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  try {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `yafa-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('تم تصدير ' + (rows.length - 1) + ' طلب ✓');
  } catch (e) {
    toast('تعذر التصدير — جرّب من متصفح آخر');
  }
}

/* ─────────── الطلبات ─────────── */
function renderOrders() {
  const q = ($('orderSearch')?.value || '').trim().toLowerCase();
  const f = $('orderFilter')?.value || 'all';
  const list = ORDERS.filter(o => {
    const okStatus = f === 'all' || o.status === f;
    const okQuery = !q || (o.customer_name || '').toLowerCase().includes(q)
      || (o.order_code || '').toLowerCase().includes(q)
      || (o.phone || '').includes(q) || (o.email || '').toLowerCase().includes(q);
    return okStatus && okQuery;
  });

  $('ordersList').innerHTML = list.map(o => {
    const s = STATUS[o.status] || STATUS.pending;
    const date = new Date(o.created_at).toLocaleString('ar-EG', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    return `
    <details class="bg-white rounded-[24px] border border-gold/20 overflow-hidden group">
      <summary class="cursor-pointer list-none p-4 flex flex-wrap items-center gap-3 justify-between hover:bg-cream/50 transition">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-11 h-11 rounded-2xl bg-sand flex items-center justify-center font-black text-golddark shrink-0">${(o.customer_name || '؟').charAt(0)}</div>
          <div class="min-w-0">
            <p class="font-black text-[15px] truncate">${esc(o.customer_name || 'بدون اسم')}</p>
            <p class="text-[11px] text-coffee/50 font-bold" dir="ltr" style="text-align:right">${o.order_code}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-[11px] text-coffee/50 font-bold hidden md:block">${date}</span>
          <span class="text-[11px] font-black px-2.5 py-1 rounded-full border ${s.cls}">${s.ico} ${s.label}</span>
          <span class="font-black">${fmt(o.total)}</span>
          <span class="text-coffee/40 group-open:rotate-180 transition">▾</span>
        </div>
      </summary>
      <div class="px-4 pb-4 pt-1 border-t border-dashed border-gold/20">
        <div class="grid md:grid-cols-2 gap-4 mt-3">
          <div class="text-sm space-y-1.5">
            <p class="font-black text-xs text-coffee/50 mb-1">بيانات العميل</p>
            <p>📧 <a href="mailto:${esc(o.email)}" class="hover:text-golddark" dir="ltr">${esc(o.email)}</a></p>
            <p>📱 <a href="tel:${esc(o.phone || '')}" class="hover:text-golddark" dir="ltr">${esc(o.phone || '—')}</a></p>
            <p>📍 ${esc(o.address || '—')}${o.city ? ' — ' + esc(o.city) : ''}${o.country ? ' — ' + esc(o.country) : ''}</p>
            ${o.notes ? `<p class="text-coffee/60">📝 ${esc(o.notes)}</p>` : ''}
          </div>
          <div>
            <p class="font-black text-xs text-coffee/50 mb-1.5">المنتجات (${(o.items || []).length})</p>
            <div class="space-y-1.5">
              ${(o.items || []).map(i => `
                <div class="flex items-center justify-between gap-2 text-sm bg-cream/70 rounded-xl px-3 py-2">
                  <span class="truncate">${esc(i.product_name)} <span class="text-coffee/50 text-[11px]">×${i.qty} · ${esc(i.grind || '')}</span></span>
                  <span class="font-black shrink-0">${fmt(Number(i.unit_price) * Number(i.qty))}</span>
                </div>`).join('') || '<p class="text-sm text-coffee/50">—</p>'}
            </div>
            <div class="flex justify-between text-xs mt-2 pt-2 border-t border-dashed border-gold/30">
              <span>الشحن</span><span class="font-bold">${Number(o.shipping) === 0 ? 'مجاني' : fmt(o.shipping)}</span>
            </div>
          </div>
        </div>
        <div class="flex items-center gap-2 mt-4 flex-wrap">
          <span class="text-xs font-black text-coffee/50">تغيير الحالة:</span>
          ${Object.entries(STATUS).map(([k, v]) => `
            <button onclick="setStatus('${o.id}','${k}')"
              class="text-[11px] font-black px-3 py-1.5 rounded-full border transition ${o.status === k ? 'border-ink bg-ink text-cream' : 'border-gold/30 hover:bg-ink hover:text-cream'}">${v.label}</button>
          `).join('')}
        </div>
      </div>
    </details>`;
  }).join('') || `<div class="bg-white rounded-[24px] border border-gold/20 p-12 text-center">
      <p class="text-4xl mb-3">📭</p>
      <p class="font-black">لا توجد طلبات مطابقة</p>
      <p class="text-sm text-coffee/50 mt-1">ستظهر الطلبات الجديدة هنا فور وصولها.</p>
    </div>`;
}

async function setStatus(id, status) {
  try {
    await window.yafaApi.rpc('admin_update_order_status', { p_password: PW, p_order_id: id, p_status: status });
    const o = ORDERS.find(x => x.id === id);
    if (o) o.status = status;
    renderOverview(); renderOrders();
    toast('تم تحديث حالة الطلب إلى: ' + STATUS[status].label);
  } catch (err) {
    if (handleAuthError(err)) return;
    toast('تعذر التحديث: ' + err.message, true);
  }
}

/* ─────────── المنتجات ─────────── */
function renderProductsTable() {
  $('productsBody').innerHTML = PRODUCTS.map(p => `
    <tr class="border-t border-gold/10 hover:bg-cream/40 transition">
      <td class="px-4 py-3">
        <div class="flex items-center gap-3">
          <img src="${esc(p.image_url || 'assets/product-roasted.jpg')}" alt="" class="w-12 h-12 rounded-xl object-contain bg-sand border border-gold/20 shrink-0">
          <div class="min-w-0">
            <p class="font-black text-sm truncate max-w-[210px]">${esc(p.name_ar)}</p>
            <p class="text-[11px] text-coffee/50 font-bold truncate max-w-[210px]" dir="ltr" style="text-align:right">${esc(p.name_en || p.slug)}</p>
          </div>
        </div>
      </td>
      <td class="px-3 py-3"><span class="text-[11px] font-black px-2.5 py-1 rounded-full bg-sand">${esc(catLabel(p.category))}</span></td>
      <td class="px-3 py-3 whitespace-nowrap">
        <div class="flex items-center gap-1">
          <span class="text-coffee/40 text-xs font-bold">$</span>
          <input type="number" step="0.01" min="0" value="${p.price}" onchange="quickUpdate('${p.id}','price',this.value)"
                 class="w-20 bg-cream border border-transparent hover:border-gold/40 focus:border-gold rounded-lg px-2 py-1 text-sm font-black transition">
        </div>
        ${p.old_price ? `<span class="text-[11px] text-coffee/40 line-through block mt-0.5">${fmt(p.old_price)}</span>` : ''}
      </td>
      <td class="px-3 py-3">
        <input type="number" min="0" value="${p.stock}" onchange="quickUpdate('${p.id}','stock',this.value)"
               class="w-16 bg-cream border border-transparent hover:border-gold/40 focus:border-gold rounded-lg px-2 py-1 text-sm font-black transition ${Number(p.stock) <= 15 ? 'text-red-600' : 'text-emerald-700'}">
        <span class="text-[11px] text-coffee/50 block mt-0.5">${esc(p.weight || '')}</span>
      </td>
      <td class="px-3 py-3">
        <button onclick="quickToggleActive('${p.id}')" class="text-[11px] font-black px-2.5 py-1 rounded-full transition ${p.is_active ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}"
                title="اضغط للتبديل">${p.is_active ? 'معروض' : 'مخفي'}</button>
      </td>
      <td class="px-4 py-3 text-left whitespace-nowrap">
        <button onclick='openProductForm(${JSON.stringify(p.id)})' class="text-xs font-black px-3 py-1.5 rounded-full border border-gold/40 hover:bg-ink hover:text-cream transition">تعديل</button>
        <button onclick="askDelete('${p.id}', '${escapeAttr(p.name_ar)}')" class="text-xs font-black px-3 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-600 hover:text-white transition">حذف</button>
      </td>
    </tr>`).join('') || `<tr><td colspan="6" class="text-center py-12 text-sm text-coffee/50">لا منتجات — أضف أول منتج</td></tr>`;
}

/* ── أسعار الأوزان ── */
function addWeightRow(w, pr, op) {
  const wrap = document.getElementById('pWeightPrices');
  if (!wrap) return;
  const row = document.createElement('div');
  row.className = 'flex gap-2 items-center';
  row.innerHTML = `
    <input class="wweight flex-1 bg-white border border-gold/30 rounded-xl px-3 py-2 text-sm" placeholder="الوزن (مثال: 500غ)" value="${esc(w || '')}">
    <input class="wprice w-24 bg-white border border-gold/30 rounded-xl px-3 py-2 text-sm" type="number" step="0.01" min="0" placeholder="السعر" value="${pr == null ? '' : pr}">
    <input class="wold w-24 bg-white border border-gold/30 rounded-xl px-3 py-2 text-sm" type="number" step="0.01" min="0" placeholder="قبل الخصم" value="${op == null ? '' : op}">
    <button type="button" onclick="this.parentNode.remove()" class="w-9 h-9 rounded-xl bg-red-50 text-red-600 font-black shrink-0" aria-label="حذف">✕</button>`;
  wrap.appendChild(row);
}
function readWeightPrices() {
  return [...document.querySelectorAll('#pWeightPrices .wweight')].map(inp => {
    const w = inp.value.trim();
    const pr = Number(inp.parentNode.querySelector('.wprice').value);
    const op = Number(inp.parentNode.querySelector('.wold').value);
    return (w && pr > 0) ? { w, p: pr, op: op > 0 ? op : null } : null;
  }).filter(Boolean);
}
function fillWeightPrices(list) {
  const wrap = document.getElementById('pWeightPrices');
  if (!wrap) return;
  wrap.innerHTML = '';
  (Array.isArray(list) ? list : []).forEach(x => addWeightRow(x.w || x.weight, x.p != null ? x.p : x.price, x.op != null ? x.op : x.oldPrice));
}

function openProductForm(id) {
  const form = $('productForm');
  form.reset();
  $('pId').value = '';
  $('pActive').checked = true;

  $('pWeight').value = '250غ';
  fillWeightPrices([]);
  $('pRating').value = '4.8';
  $('pStock').value = '20';

  if (id) {
    const p = PRODUCTS.find(x => String(x.id) === String(id));
    if (!p) return;
    $('productFormTitle').textContent = 'تعديل المنتج';
    $('pId').value = p.id;
    $('pNameAr').value = p.name_ar || '';
    $('pNameEn').value = p.name_en || '';
    $('pSlug').value = p.slug || '';
    $('pCategory').value = p.category || 'roasted';
    $('pWeight').value = p.weight || '250غ';
    $('pPrice').value = p.price ?? '';
    $('pOldPrice').value = p.old_price ?? '';
    fillWeightPrices(p.weight_prices);
    $('pStock').value = p.stock ?? 0;
    $('pBadge').value = p.badge || '';
    $('pOrigin').value = p.origin || '';
    $('pRating').value = p.rating ?? 4.8;
    $('pImage').value = p.image_url || '';
    $('pNotes').value = p.notes || '';
    $('pDesc').value = p.description || '';
    $('pActive').checked = !!p.is_active;
  } else {
    $('productFormTitle').textContent = 'منتج جديد';
    $('pImage').value = '';
  }
  updateImagePreview();
  renderImageLibrary();
  $('uploadStatus').classList.add('hidden');
  $('productModal').classList.remove('hidden');
  $('productModal').classList.add('flex');
  setTimeout(() => $('pNameAr').focus(), 60);
}

function closeProductForm() {
  $('productModal').classList.add('hidden');
  $('productModal').classList.remove('flex');
}

async function saveProduct(e) {
  e.preventDefault();
  const btn = $('productSaveBtn');
  btn.disabled = true; btn.textContent = 'جارٍ الحفظ…';
  const payload = {
    id: $('pId').value || null,
    name_ar: $('pNameAr').value.trim(),
    name_en: $('pNameEn').value.trim(),
    slug: $('pSlug').value.trim(),
    category: $('pCategory').value,
    weight: $('pWeight').value.trim() || '250غ',
    price: $('pPrice').value,
    old_price: $('pOldPrice').value,
    weight_prices: readWeightPrices(),
    stock: $('pStock').value,
    badge: $('pBadge').value.trim(),
    origin: $('pOrigin').value.trim(),
    rating: $('pRating').value,
    image_url: $('pImage').value.trim(),
    notes: $('pNotes').value.trim(),
    description: $('pDesc').value.trim(),
    is_active: $('pActive').checked
  };
  try {
    await window.yafaApi.rpc('admin_save_product', { p_password: PW, p: payload });
    closeProductForm();
    await refreshAll();
    toast(payload.id ? 'تم تحديث المنتج ✓' : 'تمت إضافة المنتج ✓');
  } catch (err) {
    if (handleAuthError(err)) return;
    toast('تعذر الحفظ: ' + err.message, true);
  } finally {
    btn.disabled = false; btn.textContent = 'حفظ المنتج';
  }
}

function askDelete(id, name) {
  confirmAction = async () => {
    await window.yafaApi.rpc('admin_delete_product', { p_password: PW, p_id: Number(id) });
    await refreshAll();
    toast('تم حذف المنتج');
  };
  $('confirmText').textContent = 'سيتم حذف «' + name + '» نهائياً. إذا كان المنتج مرتبطاً بطلبات سابقة فسيُخفى بدلاً من الحذف.';
  $('confirmModal').classList.remove('hidden');
  $('confirmModal').classList.add('flex');
}

function closeConfirm() {
  confirmAction = null;
  $('confirmModal').classList.add('hidden');
  $('confirmModal').classList.remove('flex');
}

/* ─────────── الصور: ضغط + رفع + مكتبة ─────────── */
const IMAGE_LIBRARY = [
  'assets/product-nano-lot.jpg', 'assets/product-roasted.jpg', 'assets/product-green.jpg',
  'assets/product-qahwa.jpg', 'assets/product-espresso.jpg', 'assets/product-gift.jpg',
  'assets/product-filter.jpg', 'assets/hero-yafa.jpg'
];

function renderImageLibrary() {
  const urls = [...new Set([...IMAGE_LIBRARY, ...PRODUCTS.map(p => p.image_url).filter(Boolean)])].slice(0, 16);
  const box = $('imageLibrary');
  if (!box) return;
  box.innerHTML = urls.map(u => `
    <button type="button" onclick="pickImage('${u.replace(/'/g, "\\'")}')" title="${esc(u)}"
            class="w-9 h-9 rounded-lg overflow-hidden border border-gold/30 hover:ring-2 hover:ring-gold transition">
      <img src="${esc(u)}" alt="" class="w-full h-full object-contain bg-sand">
    </button>`).join('');
}

function pickImage(u) {
  $('pImage').value = u;
  updateImagePreview();
}

function clearImage() {
  $('pImage').value = '';
  updateImagePreview();
}

function updateImagePreview() {
  const u = ($('pImage').value || '').trim();
  const img = $('pImagePreview'), empty = $('pImageEmpty');
  if (!img) return;
  if (u) {
    img.src = u;
    img.classList.remove('hidden');
    empty.classList.add('hidden');
    img.onerror = () => { img.classList.add('hidden'); empty.classList.remove('hidden'); };
  } else {
    img.classList.add('hidden');
    empty.classList.remove('hidden');
  }
}

function compressImage(file, maxDim = 1200, quality = 0.85) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.naturalWidth, h = img.naturalHeight;
      const scale = Math.min(1, maxDim / Math.max(w, h));
      w = Math.max(1, Math.round(w * scale));
      h = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#F7F1E6';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      resolve({ dataUrl, base64: dataUrl.split(',')[1], contentType: 'image/jpeg' });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image_decode_failed')); };
    img.src = url;
  });
}

async function uploadImage(file) {
  if (!file) return;
  if (!/^image\//.test(file.type)) {
    setUploadStatus('نوع الملف غير مدعوم — استخدم JPG أو PNG أو WebP', true);
    return;
  }
  if (file.size > 12 * 1024 * 1024) {
    setUploadStatus('الصورة كبيرة جداً (الحد 12 ميجابايت قبل الضغط)', true);
    return;
  }

  try {
    setUploadStatus('جارٍ ضغط الصورة…', false);
    const { base64, contentType } = await compressImage(file);

    setUploadStatus('جارٍ رفع الصورة إلى السحابة…', false);

    let res, raw = '';
    try {
      res = await fetch(`${window.YAFA_DB.url}/functions/v1/upload-image`, {
        method: 'POST',
        headers: window.yafaApi.headers(),
        body: JSON.stringify({ password: PW, dataBase64: base64, contentType, filename: file.name })
      });
      raw = await res.text();
    } catch (netErr) {
      setUploadStatus('تعذر الاتصال بالسحابة (' + netErr.message + ') — تحقق من الإنترنت', true);
      return;
    }

    let data = {};
    try { data = raw ? JSON.parse(raw) : {}; } catch { data = { raw }; }

    if (!res.ok || !data.url) {
      const why = data.error === 'unauthorized'
        ? 'كلمة المرور غير مقبولة — أعد تسجيل الدخول'
        : (data.error || data.detail || data.message || `HTTP ${res.status}`);
      setUploadStatus('فشل الرفع: ' + why, true);
      console.error('[Yafa] upload failed', res.status, raw);
      return;
    }

    $('pImage').value = data.url;
    updateImagePreview();
    setUploadStatus('✓ تم رفع الصورة — لا تنسَ حفظ المنتج', false);
    toast('تم رفع الصورة ✓');
  } catch (err) {
    setUploadStatus('خطأ: ' + err.message, true);
    console.error('[Yafa] upload error', err);
  }
}

/* ─────────── اختبار الرفع من الإعدادات ─────────── */
async function testUpload() {
  const out = $('uploadTestResult');
  out.classList.remove('hidden');
  out.className = 'mt-2 text-[11px] font-bold text-golddark leading-relaxed';
  out.textContent = 'جارٍ الاختبار…';
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 8;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#C9A86A';
    ctx.fillRect(0, 0, 8, 8);
    const dataUrl = canvas.toDataURL('image/png');
    const res = await fetch(`${window.YAFA_DB.url}/functions/v1/upload-image`, {
      method: 'POST',
      headers: window.yafaApi.headers(),
      body: JSON.stringify({
        password: PW,
        dataBase64: dataUrl.split(',')[1],
        contentType: 'image/png',
        filename: 'test.png'
      })
    });
    const text = await res.text();
    if (res.ok) {
      out.className = 'mt-2 text-[11px] font-bold text-emerald-700 leading-relaxed break-all';
      out.textContent = '✓ الرفع يعمل (HTTP ' + res.status + ')';
    } else {
      out.className = 'mt-2 text-[11px] font-bold text-red-600 leading-relaxed break-all';
      out.textContent = '✕ HTTP ' + res.status + ' — ' + text.slice(0, 220);
    }
  } catch (err) {
    out.className = 'mt-2 text-[11px] font-bold text-red-600 leading-relaxed break-all';
    out.textContent = '✕ تعذر الاتصال: ' + err.message;
  }
}

function wireImageInputs() {
  const zone = $('pDropZone'), input = $('pFile');
  if (!zone || !input) return;

  // لا نستخدم input.click() إطلاقاً — الوسم <label for="pFile"> يفتح النافذة أصلياً
  input.addEventListener('change', e => {
    const f = e.target.files && e.target.files[0];
    if (f) uploadImage(f);
    input.value = '';
  });

  ['dragenter', 'dragover'].forEach(ev => zone.addEventListener(ev, e => {
    e.preventDefault(); e.stopPropagation();
    zone.classList.add('bg-white', 'border-gold');
  }));
  ['dragleave', 'dragend'].forEach(ev => zone.addEventListener(ev, e => {
    e.preventDefault();
    zone.classList.remove('bg-white', 'border-gold');
  }));

  zone.addEventListener('dragenter', stopDefault);
  function stopDefault(e) { e.preventDefault(); e.stopPropagation(); }

  zone.addEventListener('drop', e => {
    e.preventDefault(); e.stopPropagation();
    zone.classList.remove('bg-white', 'border-gold');
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!f) return;
    if (!/^image\//.test(f.type)) {
      setUploadStatus('الملف ليس صورة — استخدم JPG أو PNG أو WebP', true);
      return;
    }
    uploadImage(f);
  });

  // لصق رابط مباشرة
  $('pImage').addEventListener('input', updateImagePreview);
  // السماح بالنقر على المنطقة كاملة (بدون حقل داخلها الآن)
  zone.addEventListener('click', e => {
    if (e.target.closest('label')) return;
    $('pFile').click();
  });
}

function setUploadStatus(msg, isError) {
  const el = $('uploadStatus');
  if (!el) return;
  el.classList.remove('hidden');
  el.className = isError
    ? 'text-[11px] font-bold text-red-600 mt-0 leading-relaxed'
    : 'text-[11px] font-bold text-golddark mt-0 leading-relaxed';
  el.textContent = msg;
}

/* ─────────── تعديل سريع (سعر / مخزون / إظهار) ─────────── */
function productPayload(p) {
  return {
    id: p.id,
    name_ar: p.name_ar,
    name_en: p.name_en || '',
    slug: p.slug || '',
    category: p.category,
    weight: p.weight || '250غ',
    price: p.price,
    old_price: p.old_price == null ? '' : p.old_price,
    stock: p.stock,
    badge: p.badge || '',
    origin: p.origin || '',
    rating: p.rating,
    image_url: p.image_url || '',
    notes: p.notes || '',
    description: p.description || '',
    is_active: !!p.is_active
  };
}

async function quickUpdate(id, field, value) {
  const p = PRODUCTS.find(x => String(x.id) === String(id));
  if (!p) return;
  if (field === 'price' || field === 'stock') {
    const num = Number(value);
    if (!isFinite(num) || num < 0) { toast('قيمة غير صحيحة', true); refreshAll(); return; }
    if (Number(p[field]) === num) return;
    p[field] = num;
  }
  const payload = productPayload(p);
  try {
    const saved = await window.yafaApi.rpc('admin_save_product', { p_password: PW, p: payload });
    if (saved && saved.id) {
      Object.assign(p, saved);
      p.price = Number(p.price);
      p.stock = Number(p.stock);
      p.rating = Number(p.rating || 4.8);
      p.old_price = saved.old_price == null ? null : Number(saved.old_price);
      p.is_active = !!saved.is_active;
      if (saved.image_url) p.image_url = saved.image_url;
    }
    renderProductsTable();
    renderOverview();
    toast(field === 'price' ? 'تم تحديث السعر ✓' : 'تم تحديث المخزون ✓');
  } catch (err) {
    if (handleAuthError(err)) return;
    toast('تعذر الحفظ: ' + err.message, true);
    refreshAll();
  }
}

async function quickToggleActive(id) {
  const p = PRODUCTS.find(x => String(x.id) === String(id));
  if (!p) return;
  const next = !p.is_active;
  try {
    await window.yafaApi.rpc('admin_save_product', { p_password: PW, p: { ...productPayload(p), is_active: next } });
    p.is_active = next;
    renderProductsTable();
    renderOverview();
    toast(next ? 'المنتج معروض الآن في المتجر' : 'تم إخفاء المنتج من المتجر');
  } catch (err) {
    if (handleAuthError(err)) return;
    toast('تعذر التحديث: ' + err.message, true);
  }
}

/* ─────────── كلمة المرور ─────────── */
async function changePassword(e) {
  e.preventDefault();
  const oldPw = $('pwOld').value;
  const a = $('pwNew').value, b = $('pwNew2').value;
  if (a !== b) { toast('كلمتا المرور غير متطابقتين', true); return; }
  try {
    await window.yafaApi.rpc('admin_set_password', { p_old: oldPw, p_new: a });
    PW = a;
    sessionStorage.setItem('yafa_admin_pw', a);
    $('pwForm').reset();
    toast('تم تغيير كلمة المرور ✓');
  } catch (err) {
    if (String(err.message).includes('unauthorized')) { toast('كلمة المرور الحالية غير صحيحة', true); return; }
    if (String(err.message).includes('weak_password')) { toast('كلمة المرور الجديدة قصيرة جداً', true); return; }
    toast('تعذر التغيير: ' + err.message, true);
  }
}

/* ─────────── أدوات ─────────── */
function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
  ['overview', 'orders', 'products', 'categories', 'settings'].forEach(n => {
    $('tab-' + n).classList.toggle('hidden', n !== name);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toast(msg, isError) {
  const el = document.createElement('div');
  el.className = 'toast px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold max-w-xs ' +
    (isError ? 'bg-red-600 text-white' : 'bg-ink text-cream');
  el.textContent = msg;
  $('toastWrap').appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .3s'; el.style.opacity = '0';
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function escapeAttr(s) { return String(s ?? '').replace(/'/g, '\\u0027').replace(/"/g, '&quot;'); }

/* ─────────── تهيئة ─────────── */
document.addEventListener('DOMContentLoaded', () => {
  $('loginForm').addEventListener('submit', login);
  $('productForm').addEventListener('submit', saveProduct);
  $('categoryForm').addEventListener('submit', saveCategory);
  $('pwForm').addEventListener('submit', changePassword);

  // توليد رمز القسم تلقائيًا من الاسم (لا يكتبه المدير يدويًا إلا إن أراد)
  const autoSlug = () => {
    if ($('cId').value) return;                       // في التعديل لا نلمس الرمز
    if ($('cSlug').dataset.touched === '1') return;    // كُتب يدويًا
    $('cSlug').value = slugifyCategory($('cNameEn').value || $('cNameAr').value);
  };
  if ($('cNameEn')) $('cNameEn').addEventListener('input', autoSlug);
  if ($('cNameAr')) $('cNameAr').addEventListener('input', autoSlug);
  if ($('cSlug')) $('cSlug').addEventListener('input', () => { $('cSlug').dataset.touched = '1'; });
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
  wireImageInputs();
  renderImageLibrary();
  $('confirmYes').addEventListener('click', async () => {
    const fn = confirmAction;
    closeConfirm();
    if (fn) { try { await fn(); } catch (err) { if (!handleAuthError(err)) toast('تعذر التنفيذ: ' + err.message, true); } }
  });

  if (PW) {
    window.yafaApi.rpc('admin_check', { p_password: PW })
      .then(ok => ok === true ? enterApp() : logout())
      .catch(() => { $('pwInput').focus(); });
  } else {
    setTimeout(() => $('pwInput').focus(), 300);
  }
});
