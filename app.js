// Yafa Golden Coffee — Store Logic
let PRODUCTS = [
  { id:1, name:"حبوب إسبريسو سبشل", en:"Special Espresso Beans", cat:"roasted", price:30, oldPrice:null, weight:"250غ", img:"assets/products/espresso-special-beans.jpg", badge:"اسبريسو", rating:4.8, reviews:176, origin:"يافع — 2200م", notes:"شوكولاتة داكنة • بندق • كراميل", desc:"خلطة عالمية للاسبريسو بتحميص أعمق: كريما كثيفة وقوام ممتلئ مع حلاوة كراميل ونهاية بندقية.", stock:40 },
  { id:2, name:"قلعة القارة — قهوة مختصة", en:"Alqara Castle", cat:"roasted", price:35, oldPrice:null, weight:"250غ", img:"assets/products/alqara-castle.jpg", badge:"قهوة مختصة", rating:4.9, reviews:138, origin:"حصن القارة — يافع", notes:"شوكولاتة • تمر • جوز", desc:"من مدرجات حصن القارة التاريخية. قوام ممتلئ ونكهة شوكولاتية عميقة مع حلاوة تمر — مثالية للفلتر والقهوة العربية.", stock:28 },
  { id:5, name:"قهوة المكسرات", en:"Nuts Coffee", cat:"roasted", price:24, oldPrice:null, weight:"250غ", img:"assets/products/nuts-coffee.jpg", badge:"بالمكسرات", rating:4.7, reviews:92, origin:"يافع — خلطة", notes:"لوز • بندق • جوز", desc:"قهوة محمصة مع مزيج مكسرات مطحونة (لوز، بندق، جوز). طريقة التحضير: ملعقة كبيرة لكل فنجان مع 120 مل حليب ساخن.", stock:30 },
  { id:10, name:"لا هوائي", en:"Anaerobic Fermentation", cat:"roasted", price:40, oldPrice:null, weight:"250غ", img:"https://axxlpehptrdxcnebljjf.supabase.co/storage/v1/object/public/product-images/20261228060226-e6x5a3-1000501372-jpg.jpg", badge:"تخمير لا هوائي", rating:4.9, reviews:64, origin:"يافع — 2350م", notes:"فراولة • نبيذ • كاكاو", desc:"معالجة لا هوائية نادرة تمنح كوباً عطرياً مكثفاً بنكهات الفراولة والنبيذ.", stock:14 },
  { id:11, name:"مزيج يمانيات", en:"Mazeg Yemenyat", cat:"roasted", price:30, oldPrice:null, weight:"250غ", img:"assets/products/yamaniyat.jpg", badge:"مزيج يماني", rating:4.9, reviews:214, origin:"يافع — 2000-2300م", notes:"زبيب • مشمش مجفف • عسل • برتقال", desc:"مزيج من أصناف يمنية مختصة (تيبيكا) بمعالجة طبيعية مجففة وتحميص متوسط. حلاوة عالية وحموضة طويلة ونهاية عسلية.", stock:36 },
  { id:12, name:"قهوة يافعي (محوج)", en:"Yafei Coffee — Spices", cat:"qahwa", price:23, oldPrice:null, weight:"250غ", img:"assets/products/yafei-spices.jpg", badge:"محوج", rating:4.8, reviews:158, origin:"يافع — بهارات يافع", notes:"هيل • قرفة • قرنفل • زنجبيل", desc:"خلطة يافعي المحوجة ببهارات يمنية أصيلة: هيل، قرفة، قرنفل وزنجبيل. 250 غرام.", stock:34 },
  { id:13, name:"قهوة تركي هيل", en:"Turkish Cardamom", cat:"qahwa", price:24, oldPrice:null, weight:"250غ", img:"assets/products/turkish-cardamom.jpg", badge:"هيل", rating:4.7, reviews:133, origin:"يافع — تركي", notes:"هيل أخضر • كاكاو • حلاوة خفيفة", desc:"طحنة تركية ناعمة مع هيل أخضر مطحون طازج. تُحضّر على الرمل أو على النار مباشرة. 250 غرام.", stock:36 },
  { id:14, name:"قهوة فرنسي بندق", en:"Hazelnut French Coffee", cat:"roasted", price:26, oldPrice:null, weight:"250غ", img:"assets/products/hazelnut-french.jpg", badge:"بندق", rating:4.7, reviews:96, origin:"يافع — فرنسي", notes:"بندق • كراميل • حليب", desc:"قهوة فرنسية بنكهة البندق، سهلة التحضير: تُحضّر مع الحليب ساخنة أو باردة. 250 غرام.", stock:28 },
  { id:15, name:"قهوة عربي سادة", en:"Arabian Coffee — Plain", cat:"qahwa", price:22, oldPrice:null, weight:"250غ", img:"assets/products/arabic-plain.jpg", badge:"سادة", rating:4.8, reviews:186, origin:"يافع — تراث", notes:"تحميص ذهبي • مكسرات • كراميل خفيف", desc:"قهوة عربية سادة بدون إضافات، محمصة ومطحونة على الطريقة اليمنية. 250 غرام.", stock:40 },
  { id:16, name:"قهوة تركي فاتحة", en:"Light Turkish Coffee", cat:"qahwa", price:23, oldPrice:null, weight:"250غ", img:"assets/products/turkish-light.jpg", badge:"فاتح", rating:4.7, reviews:87, origin:"يافع — تركي فاتح", notes:"فواكه • عسل • حمضية لطيفة", desc:"طحنة تركية بتحميص فاتح تحافظ على حموضة الفواكه وحلاوة العسل. 250 غرام.", stock:26 },
  { id:17, name:"ابتسامة مزارع", en:"Farmers Smile", cat:"roasted", price:30, oldPrice:null, weight:"250غ", img:"assets/products/farmers-smile.jpg", badge:"حصاد المزارع", rating:4.8, reviews:121, origin:"مزارع يافع الصغيرة", notes:"كرز • سكر بني • برتقال", desc:"محصول مختار من صغار المزارعين، معالجة طبيعية وتحميص متوسط فاتح يبرز الفواكه الحمراء.", stock:32 },
  { id:18, name:"قهوة يافعي (سادة)", en:"Yafei Coffee — Plain", cat:"qahwa", price:22, oldPrice:null, weight:"250غ", img:"assets/products/yafei-plain.jpg", badge:"سادة", rating:4.8, reviews:142, origin:"يافع — تقليدي", notes:"شوكولاتة خفيفة • مكسرات", desc:"خلطة يافعي السادة بتحميص تقليدي متوازن، جاهزة للدلة أو الفنجان. 250 غرام.", stock:36 },
  { id:19, name:"طحنة فلتر (V60)", en:"Ground Filter — V60", cat:"roasted", price:25, oldPrice:null, weight:"250غ", img:"assets/products/filter-ground-v60.jpg", badge:"V60", rating:4.8, reviews:109, origin:"يافع — 2350م", notes:"برغموت • خوخ • زهور بيضاء", desc:"مطحونة بدرجة V60 للتحضير اليدوي. تحميص فاتح يبرز الزهور والفواكه الحجرية. 250 غرام.", stock:30 },
  { id:20, name:"اسبريسو مطحون", en:"Espresso — Ground", cat:"roasted", price:26, oldPrice:null, weight:"250غ", img:"assets/products/espresso-ground.jpg", badge:"مطحون", rating:4.8, reviews:101, origin:"يافع — اسبريسو", notes:"كاكاو • كراميل • بندق", desc:"إسبريسو مطحون مسبقاً بدرجة مناسبة لماكينة البيت، كريما غنية ونهاية كراميل. 250 غرام.", stock:30 },
  { id:21, name:"حبوب إسبريسو ملكي", en:"Royal Espresso Beans", cat:"roasted", price:34, oldPrice:null, weight:"250غ", img:"assets/products/royal-espresso.jpg", badge:"ملكي", rating:5.0, reviews:119, origin:"يافع — إصدار ملكي", notes:"فواكه • زهور • شوكولاتة • نبيذ", desc:"إصدارنا الملكي للاسبريسو: تعقيد عطري وفواكه وطبقة شوكولاتة ونبيذية في النهاية.", stock:22 },
  { id:22, name:"قطوي", en:"Qatawi", cat:"roasted", price:30, oldPrice:null, weight:"250غ", img:"assets/products/qatawi.jpg", badge:"تراثي", rating:4.8, reviews:147, origin:"يافع — تراث", notes:"توابل • كاكاو • عسل", desc:"نكهة قطوي التراثية: تحميص تقليدي وتوازن بين الكاكاو والتوابل مع حلاوة عسلية.", stock:30 },
  { id:23, name:"جبل ثمر", en:"Mount Thamar", cat:"roasted", price:32, oldPrice:null, weight:"250غ", img:"assets/products/jabal-thamar.jpg", badge:"تيبيكا", rating:4.9, reviews:164, origin:"جبل ثمر — يافع", notes:"فواكه مجففة • عسل • لوز", desc:"صنف تيبيكا من مدرجات جبل ثمر. نظافة كوب عالية، حلاوة واضحة وحموضة رقيقة.", stock:26 },
  { id:24, name:"قهوة عربية بالهيل والزعفران", en:"Arabica (Cardamom - Saffron)", cat:"qahwa", price:26, oldPrice:null, weight:"250غ", img:"assets/products/arabica-cardamom-saffron.jpg", badge:"هيل وزعفران", rating:4.9, reviews:203, origin:"يافع — خلطة عربية", notes:"هيل • زعفران • قرنفل", desc:"قهوة عربية مطحونة مضاف إليها الهيل والزعفران على الطريقة اليمنية، جاهزة للدلة. 250 غرام.", stock:38 },
  { id:25, name:"قهوة تركي سبشل — وسط", en:"Special Turkish Coffee — Medium", cat:"qahwa", price:25, oldPrice:null, weight:"250غ", img:"assets/products/turkish-middle.jpg", badge:"تركي وسط", rating:4.7, reviews:88, origin:"يافع — تحميص تركي", notes:"كاكاو • مكسرات محمصة • سكر بني", desc:"طحنة تركية ناعمة بتحميص وسط، رغوة غنية ونكهة كاكاو متوازنة.", stock:34 }
];

/* ── تخزين آمن: بعض الأجهزة/الأوضاع تمنع localStorage وقد تُعطّل المتجر ── */
const yafaStore = (() => {
  try {
    const t = '__yafa_test__';
    localStorage.setItem(t, '1'); localStorage.removeItem(t);
    return localStorage;
  } catch (e) {
    const mem = {};
    return { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  }
})();
function yafaRead(key, fallback) {
  try { const raw = yafaStore.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
}

let cart = yafaRead('yafa_cart', []);
let wishlist = yafaRead('yafa_wishlist', []);
let activeFilter = 'all';
let CATEGORIES = []; // أقسام من قاعدة البيانات — تسقط إلى الأزرار الثابتة إن تعذّر الجلب
let searchQuery = '';
let sortMode = 'featured';

/* ── العملات: الأسعار داخل المتجر والقاعدة بالدولار، والتحويل للعرض فقط ── */
let CURRENCY = (function(){ try { return yafaStore.getItem('yafa_currency') || 'USD'; } catch(e){ return 'USD'; } })();

function currencies(){ return window.YAFA_CURRENCIES || {}; }
function currentCurrency(){
  const all = currencies();
  return all[CURRENCY] || all.USD || { code:'USD', symbol:'$', rate:1, decimals:2, position:'before' };
}
function fmt(n){
  const c = currentCurrency();
  let v = Number(n || 0) * (Number(c.rate) || 1);
  if (c.round) v = Math.round(v / c.round) * c.round;
  const num = v.toLocaleString('en-US', {
    minimumFractionDigits: c.decimals == null ? 2 : c.decimals,
    maximumFractionDigits: c.decimals == null ? 2 : c.decimals
  });
  return c.position === 'before' ? c.symbol + num : num + ' ' + c.symbol;
}
function setCurrency(code){
  const all = currencies();
  if (!all[code]) return;
  CURRENCY = code;
  try { yafaStore.setItem('yafa_currency', code); } catch(e){}
  syncCurrencyUI();
  try { renderProducts(); } catch(e){}
  try { renderCart(); } catch(e){}
  try { if (typeof quickId !== 'undefined' && quickId) quickView(quickId); } catch(e){}
  if (typeof toast === 'function') toast('العملة: ' + all[code].label);
}
function cycleCurrency(){
  const order = ['USD','SAR','YER'];
  const i = order.indexOf(CURRENCY);
  setCurrency(order[(i + 1) % order.length]);
}
function syncCurrencyUI(){
  const sel = document.getElementById('currencySelect');
  if (sel) sel.value = CURRENCY;
  const btn = document.getElementById('currencyBtn');
  if (btn) btn.textContent = currentCurrency().symbol;
  document.querySelectorAll('.currency-opt').forEach(b => {
    const on = b.dataset.cur === CURRENCY;
    b.classList.toggle('bg-ink', on);
    b.classList.toggle('text-cream', on);
    b.classList.toggle('border-ink', on);
  });
  const c = currentCurrency();
  document.querySelectorAll('.rate-note').forEach(el => {
    el.textContent = CURRENCY === 'USD'
      ? 'الأسعار بالدولار الأمريكي'
      : `الأسعار محوّلة تقريبيًا • 1$ = ${Number(c.rate).toLocaleString('en-US')} ${c.symbol} — الدفع يُحتسب بالدولار`;
  });
}
async function loadRates(){
  try {
    if (!window.yafaApi || !window.yafaApi.settings) return;
    const data = await window.yafaApi.settings();
    const rates = data && data.rates;
    const cfg = window.YAFA_CURRENCIES;
    if (rates && cfg) {
      ['USD','SAR','YER'].forEach(k => {
        if (rates[k] && cfg[k]) cfg[k].rate = Number(rates[k]);
      });
    }
    // إعدادات الشحن تُطبَّق دائمًا حتى لو تعذّر تحديث أسعار العملة
    try { loadShippingSettings(data && data.shipping); } catch (e) {}
    renderProducts(); renderCart(); syncCurrencyUI();
  } catch (e) { /* تبقى النسب والأسعار الافتراضية */ }
}

/* ─────────── الشحن والتوصيل (تُعدَّل من لوحة التحكم) ───────────
   القواعد تأتي من قاعدة البيانات: store_settings.shipping
   { mode:'flat'|'by_city', flat:8, freeOver:0, cities:[{name,price}] }
   الخادم يحسب الشحن بنفس القواعد (calc_shipping) عند حفظ الطلب. */
let SHIPPING = { mode: 'flat', flat: 8, freeOver: 0, cities: [] };

function loadShippingSettings(sh){
  if (!sh || typeof sh !== 'object') return;
  const flat = Number(sh.flat);
  const freeOver = Number(sh.freeOver);
  SHIPPING = {
    mode: sh.mode === 'by_city' ? 'by_city' : 'flat',
    flat: isFinite(flat) && flat >= 0 ? flat : 8,
    freeOver: isFinite(freeOver) && freeOver > 0 ? freeOver : 0,
    cities: Array.isArray(sh.cities)
      ? sh.cities.filter(c => c && String(c.name || '').trim())
          .map(c => ({ name: String(c.name).trim(), price: Number(c.price) || 0 }))
      : []
  };
  renderCityOptions();
  renderCart();
  refreshCheckoutTotals();
}

function cityRequired(){
  return SHIPPING.mode === 'by_city' && SHIPPING.cities.length > 0;
}
function selectedCity(){
  const el = document.getElementById('coCity');
  return el ? String(el.value || '').trim() : '';
}
function shippingFor(sub){
  if (!(sub > 0)) return 0;
  if (SHIPPING.freeOver > 0 && sub >= SHIPPING.freeOver) return 0;
  if (SHIPPING.mode === 'by_city') {
    const city = selectedCity();
    if (city) {
      const row = SHIPPING.cities.find(c => c.name === city);
      if (row) return Math.max(0, Number(row.price) || 0);
    }
  }
  return Math.max(0, Number(SHIPPING.flat) || 0);
}
function freeShippingLeft(sub){
  if (SHIPPING.freeOver > 0 && sub > 0 && sub < SHIPPING.freeOver) return SHIPPING.freeOver - sub;
  return 0;
}

/* قائمة المدن في نافذة الدفع — تظهر فقط إذا كان الشحن حسب المدينة */
function renderCityOptions(){
  const wrap = document.getElementById('coCityWrap');
  const sel = document.getElementById('coCity');
  if (!wrap || !sel) return;
  const need = cityRequired();
  wrap.classList.toggle('hidden', !need);
  if (!need) { sel.value = ''; return; }
  const cur = sel.value;
  sel.innerHTML = '<option value="">اختر مدينة التوصيل…</option>' +
    SHIPPING.cities.map(c => `<option value="${c.name}">${c.name} — ${fmt(c.price)}</option>`).join('');
  if (cur && SHIPPING.cities.some(c => c.name === cur)) sel.value = cur;
}

function refreshCheckoutTotals(){
  const t = totals();
  const needCity = cityRequired() && !selectedCity();
  if ($('coSubtotal')) $('coSubtotal').textContent = fmt(t.sub);
  if ($('coShipping')) {
    $('coShipping').textContent = t.sub === 0 ? '—'
      : needCity ? 'اختر المدينة'
      : (t.ship === 0 ? 'مجاني 🎉' : fmt(t.ship));
  }
  if ($('coTotal')) $('coTotal').textContent = fmt(needCity ? t.sub : t.total);
  const note = document.getElementById('coShipNote');
  if (note) {
    const left = freeShippingLeft(t.sub);
    note.textContent = left > 0
      ? `أضف ${fmt(left)} للحصول على شحن مجاني`
      : (SHIPPING.freeOver > 0 && t.sub >= SHIPPING.freeOver && t.sub > 0 ? 'شحن مجاني على طلبك ✓' : '');
    note.classList.toggle('hidden', !note.textContent);
  }
}
const $ = id => document.getElementById(id);

function saveCart(){ try{ yafaStore.setItem('yafa_cart', JSON.stringify(cart)); }catch(e){} }
function saveWishlist(){ try{ yafaStore.setItem('yafa_wishlist', JSON.stringify(wishlist)); }catch(e){} }

function getFiltered(){
  let list = PRODUCTS.filter(p => (activeFilter==='all' || p.cat===activeFilter) && (p.name.includes(searchQuery) || p.en.toLowerCase().includes(searchQuery.toLowerCase()) || p.notes.includes(searchQuery)));
  if(sortMode==='price-low') list.sort((a,b)=>a.price-b.price);
  if(sortMode==='price-high') list.sort((a,b)=>b.price-a.price);
  if(sortMode==='rating') list.sort((a,b)=>b.rating-a.rating);
  return list;
}

function renderProducts(){
  const list = getFiltered();
  const grid = $('productGrid');
  $('resultCount').textContent = `عرض ${list.length} من ${PRODUCTS.length} منتجات`;
  $('emptyState').classList.toggle('hidden', list.length>0);
  grid.innerHTML = list.map(p => {
    const inWish = wishlist.includes(p.id);
    const discount = p.oldPrice ? Math.round((1 - p.price/p.oldPrice)*100) : 0;
    return `
    <article class="bg-white rounded-[24px] border border-gold/20 overflow-hidden card-hover flex flex-col">
      <div class="relative cursor-pointer" onclick="quickView(${p.id})">
        <img src="${p.img}" alt="${p.name}" class="pimg" loading="lazy" decoding="async" onerror="imgRescue(this)">
        <span class="absolute top-3 right-3 bg-ink text-cream text-[11px] font-black px-3 py-1.5 rounded-full">${p.badge}</span>
        ${discount?`<span class="absolute top-3 left-3 bg-red-600 text-white text-[11px] font-black px-2.5 py-1.5 rounded-full">خصم ${discount}%</span>`:''}
        <button onclick="event.stopPropagation(); toggleWish(${p.id})" class="absolute bottom-3 left-3 w-9 h-9 rounded-full ${inWish?'bg-red-500 text-white':'bg-white/90 text-ink'} flex items-center justify-center shadow" aria-label="مفضلة">${inWish?'♥':'♡'}</button>
      </div>
      <div class="p-5 flex flex-col flex-1">
        <div class="flex items-center justify-between text-xs">
          <span class="font-bold text-golddark">${p.origin}</span>
          <span class="flex items-center gap-1 font-black">★ ${p.rating} <span class="text-coffee/50 font-medium">(${p.reviews})</span></span>
        </div>
        <h3 class="font-black text-[17px] mt-2 leading-snug cursor-pointer hover:text-golddark transition" onclick="quickView(${p.id})">${p.name}</h3>
        <p class="text-xs text-coffee/50 font-bold mt-0.5" dir="ltr" style="text-align:right">${p.en}</p>
        <p class="text-[13px] text-coffee/70 mt-2 line-clamp-2">${p.notes}</p>
        <div class="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-black text-xl">${fmt(p.price)}</span>
              ${p.oldPrice?`<span class="text-sm text-coffee/40 line-through">${fmt(p.oldPrice)}</span>`:''}
            </div>
            <p class="text-[11px] text-coffee/50 font-bold">${p.weight} • ${p.stock>0?`متوفر (${p.stock})`:'نفد'}</p>
          </div>
          ${p.stock>0
            ? `<button onclick="addToCart(${p.id})" class="btn-gold px-4 py-2.5 rounded-full text-sm shrink-0">أضف للسلة</button>`
            : `<button disabled class="px-4 py-2.5 rounded-full text-sm shrink-0 bg-coffee/10 text-coffee/40 font-black cursor-not-allowed">نفد المخزون</button>`}
        </div>
      </div>
    </article>`;
  }).join('');
}

/* ── شريط الأقسام: يُبنى من قاعدة البيانات، ويبقى كما هو إن تعذّر الجلب ── */
function renderFilters(){
  const bar = $('filters');
  if(!bar || !CATEGORIES.length) return;
  if(activeFilter !== 'all' && !CATEGORIES.some(c => c.slug === activeFilter)) activeFilter = 'all';
  const chip = (slug, label, icon) =>
    `<button data-filter="${slug}" onclick="setFilter('${slug}')" class="filter-btn${activeFilter===slug?' active':''} shrink-0 px-5 py-2.5 rounded-full border border-gold/40 font-bold text-sm bg-white">${icon ? icon + ' ' : ''}${label}</button>`;
  const used = new Set(PRODUCTS.map(p => p.cat));
  const list = CATEGORIES.filter(c => used.has(c.slug));
  const shown = list.length ? list : CATEGORIES;
  bar.innerHTML = chip('all', 'الكل', '') +
    shown.map(c => chip(c.slug, c.name_ar || c.slug, c.icon || '')).join('');
}

async function loadCategories(){
  try{
    const rows = await window.yafaApi.categories();
    if(Array.isArray(rows) && rows.length){ CATEGORIES = rows; renderFilters(); renderProducts(); }
  }catch(err){
    console.warn('[Yafa] تعذر تحميل الأقسام، استخدام الأقسام الافتراضية:', err.message);
  }
}

function setFilter(f){
  activeFilter = f;
  document.querySelectorAll('.filter-btn').forEach(b=>b.classList.toggle('active', b.dataset.filter===f));
  renderProducts();
}
function onSearch(v){ searchQuery = v.trim(); renderProducts(); }
function onSort(v){ sortMode = v; renderProducts(); }
function clearFilters(){ searchQuery=''; $('searchInput').value=''; setFilter('all'); onSort('featured'); $('sortSelect').value='featured'; }

function toggleSearch(){ $('searchBar').classList.toggle('hidden'); if(!$('searchBar').classList.contains('hidden')) $('searchInput').focus(); }
function toggleMobileMenu(){ $('mobileMenu').classList.toggle('hidden'); }

function toggleWish(id){
  if(wishlist.includes(id)){ wishlist = wishlist.filter(x=>x!==id); toast('أُزيل من المفضلة'); }
  else { wishlist.push(id); toast('أُضيف إلى المفضلة ♥'); }
  saveWishlist(); updateCounts(); renderProducts();
}
function toggleWishlistView(){
  if(wishlist.length===0){ toast('المفضلة فارغة — اضغط ♡ على أي منتج'); return; }
  searchQuery=''; activeFilter='all';
  // filter grid to wishlist only by temporary override
  const grid = $('productGrid');
  const list = PRODUCTS.filter(p=>wishlist.includes(p.id));
  $('resultCount').textContent = `المفضلة: ${list.length} منتجات`;
  $('emptyState').classList.add('hidden');
  // عرض مباشر لعناصر المفضلة
  grid.innerHTML = list.map(p=>`
    <article class="bg-white rounded-[24px] border border-gold/20 overflow-hidden card-hover flex flex-col">
      <div class="relative cursor-pointer" onclick="quickView(${p.id})"><img src="${p.img}" alt="${p.name}" class="pimg" loading="lazy" decoding="async" onerror="imgRescue(this)"><span class="absolute top-3 right-3 bg-ink text-cream text-[11px] font-black px-3 py-1.5 rounded-full">${p.badge}</span></div>
      <div class="p-5 flex flex-col flex-1"><h3 class="font-black">${p.name}</h3><p class="text-sm text-coffee/60 mt-1">${p.notes}</p>
      <div class="mt-auto pt-4 flex items-center justify-between"><span class="font-black text-xl">${fmt(p.price)}</span><button onclick="addToCart(${p.id})" class="btn-gold px-4 py-2.5 rounded-full text-sm">أضف للسلة</button></div></div>
    </article>`).join('');
  document.getElementById('shop').scrollIntoView({behavior:'smooth'});
  toast('عرض منتجات المفضلة — اضغط "الكل" للعودة');
}

function addToCart(id, opts={}){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p){ toast('هذا المنتج غير متوفر حاليًا'); return; }
  const stock = Number(p.stock) || 0;
  if(stock <= 0){ toast('نفد المخزون من «' + p.name + '» — سنوفّره قريبًا'); return; }
  const weight = opts.weight || p.weight;
  const unit = Number(opts.price) > 0 ? Number(opts.price) : p.price;
  const key = id + '|' + (opts.grind||'حبوب كاملة') + '|' + weight;
  const existing = cart.find(c=>c.key===key);
  const wanted = (existing ? existing.qty : 0) + (opts.qty||1);
  if(wanted > stock){
    toast('المتوفر من «' + p.name + '» ' + stock + ' قطعة فقط');
    return;
  }
  if(existing) { existing.qty += (opts.qty||1); existing.price = unit; }
  else cart.push({ key, id, name:p.name, img:p.img, price:unit, oldPrice:opts.oldPrice||null, weight, grind:opts.grind||'حبوب كاملة', qty:opts.qty||1 });
  saveCart(); updateCounts(); renderCart();
  toast(`أُضيف "${p.name}" إلى السلة ✓`);
  openCart();
}
function changeQty(key, delta){
  const item = cart.find(c=>c.key===key);
  if(!item) return;
  item.qty += delta;
  if(item.qty<=0) cart = cart.filter(c=>c.key!==key);
  saveCart(); updateCounts(); renderCart();
}
function removeFromCart(key){ cart = cart.filter(c=>c.key!==key); saveCart(); updateCounts(); renderCart(); }

function totals(){
  const sub = cart.reduce((s,c)=>s+c.price*c.qty,0);
  const ship = shippingFor(sub);
  return { sub, ship, total: sub+ship };
}

/* شارة إصدار التطبيق — تظهر داخل تطبيق أندرويد فقط */
(function showAppVersion(){
  try {
    if (window.YafaApp && window.YafaApp.version) {
      var v = window.YafaApp.version();
      var el = document.getElementById('appVersion');
      if (v && el) { el.textContent = 'الإصدار ' + v; el.classList.remove('hidden'); }
    }
  } catch (e) {}
})();

function updateCounts(){
  const count = cart.reduce((s,c)=>s+c.qty,0);
  $('cartCount').textContent = count;
  $('drawerCount').textContent = count;
  const wc = $('wishlistCount');
  wc.textContent = wishlist.length;
  wc.classList.toggle('hidden', wishlist.length===0);
  const wc2 = $('wishlistCount2');
  if (wc2) wc2.textContent = wishlist.length;
}

function renderCart(){
  const wrap = $('cartItems');
  if(cart.length===0){
    wrap.innerHTML = `<div class="text-center py-16"><p class="text-5xl mb-4">🛒</p><p class="font-black text-lg">سلتك فارغة</p><p class="text-sm text-coffee/60 mt-2">اكتشف محاصيل يافع النادرة</p><button onclick="closeCart();document.getElementById('shop').scrollIntoView({behavior:'smooth'})" class="btn-gold px-6 py-3 rounded-full mt-5 text-sm">تسوّق الآن</button></div>`;
  } else {
    wrap.innerHTML = cart.map(c=>`
      <div class="flex gap-3 bg-white rounded-2xl border border-gold/20 p-3">
        <img src="${c.img}" alt="${c.name}" class="w-20 h-20 rounded-xl object-contain bg-sand shrink-0">
        <div class="flex-1 min-w-0">
          <p class="font-black text-sm leading-snug">${c.name}</p>
          <p class="text-xs text-coffee/60 mt-0.5">${c.weight} • ${c.grind}</p>
          <div class="flex items-center justify-between mt-2">
            <div class="flex items-center gap-2 bg-cream rounded-full px-1 py-1">
              <button onclick="changeQty('${c.key}',-1)" class="w-7 h-7 rounded-full bg-white font-black">−</button>
              <span class="font-black text-sm w-5 text-center">${c.qty}</span>
              <button onclick="changeQty('${c.key}',1)" class="w-7 h-7 rounded-full bg-white font-black">+</button>
            </div>
            <span class="font-black">${fmt(c.price*c.qty)}</span>
          </div>
        </div>
        <button onclick="removeFromCart('${c.key}')" class="text-coffee/40 hover:text-red-600 self-start text-lg">✕</button>
      </div>`).join('');
  }
  const t = totals();
  $('subtotal').textContent = fmt(t.sub);
  $('shipping').textContent = t.sub===0 ? '—' : (t.ship===0 ? 'مجاني 🎉' : fmt(t.ship));
  $('total').textContent = fmt(t.total);
}

function openCart(){ $('cartOverlay').classList.remove('hidden'); $('cartDrawer').classList.remove('-translate-x-full'); document.body.style.overflow='hidden'; }
function closeCart(){ $('cartOverlay').classList.add('hidden'); $('cartDrawer').classList.add('-translate-x-full'); document.body.style.overflow=''; }

/* ── أوزان المنتج وأسعارها ─────────────────────────────────────────
   السعر يتغير تلقائيًا حسب الوزن المختار:
   - إذا حدّد التاجر أسعارًا لكل وزن في لوحة التحكم (weight_prices) تُستخدم كما هي.
   - وإلا يُحسب السعر بنسبة الوزن الجديد إلى الوزن الأساسي.
*/
function gramsOf(label){
  if(!label) return 0;
  const s = String(label).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const kg = s.match(/(\d+(?:[.,]\d+)?)\s*(?:كغ|كجم|كيلوغرام|كيلو|kg)/i);
  const gr = s.match(/(\d+(?:[.,]\d+)?)\s*(?:غ|غم|جرام|غرام|g)(?![a-z])/i);
  let g = 0;
  if (kg) g = parseFloat(kg[1].replace(',', '.')) * 1000;
  else if (gr) g = parseFloat(gr[1].replace(',', '.'));
  const mul = s.match(/[×xX*]\s*(\d+)/);
  if (mul) g = g * parseInt(mul[1], 10);
  return Math.round(g);
}
function fmtGrams(g){
  if (g >= 1000) { const k = g / 1000; return (Number.isInteger(k) ? k : k.toFixed(1)) + 'كغ'; }
  return g + 'غ';
}
function weightChoices(p){
  const custom = Array.isArray(p.weightPrices) ? p.weightPrices.filter(x => x && (x.w || x.weight)) : [];
  if (custom.length) {
    return custom.map(x => {
      const w = String(x.w || x.weight);
      const price = Number(x.p != null ? x.p : x.price);
      const op = Number(x.op != null ? x.op : x.oldPrice);
      return { w, price: price > 0 ? price : p.price, oldPrice: op > 0 ? op : null };
    });
  }
  const base = gramsOf(p.weight);
  if (!base || /[×xX*]/.test(String(p.weight))) return [{ w: p.weight, price: p.price, oldPrice: p.oldPrice }];
  const ladder = [...new Set([base, 500, 1000])].sort((a, b) => a - b);
  return ladder.map(g => ({
    w: fmtGrams(g),
    price: g === base ? p.price : Math.max(1, Math.round(p.price * g / base)),
    oldPrice: p.oldPrice ? (g === base ? p.oldPrice : Math.max(1, Math.round(p.oldPrice * g / base))) : null
  }));
}

let quickId = null;
function quickView(id){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p){ toast('هذا المنتج لم يعد متوفرًا'); return; }
  quickId = id;
  $('quickContent').innerHTML = `
    <div class="relative"><img src="${p.img}" alt="${p.name}" class="pimg pimg-tall md:rounded-r-[28px]" onerror="imgRescue(this)"><span class="absolute top-4 right-4 bg-ink text-cream text-xs font-black px-3 py-1.5 rounded-full">${p.badge}</span></div>
    <div class="p-6 lg:p-8">
      <p class="text-xs font-black tracking-widest text-golddark">${p.origin} • ${p.weight}</p>
      <h3 class="font-black text-2xl mt-2 leading-snug">${p.name}</h3>
      <p class="text-sm text-coffee/50 font-bold" dir="ltr" style="text-align:right">${p.en}</p>
      <div class="flex items-center gap-2 mt-3"><span class="text-amber-500">★★★★★</span><b>${p.rating}</b><span class="text-sm text-coffee/60">(${p.reviews} تقييم)</span></div>
      <p class="text-[15px] text-coffee/80 leading-relaxed mt-4">${p.desc}</p>
      <p class="mt-3 bg-white border border-gold/20 rounded-2xl px-4 py-3 text-sm"><b>نكهات:</b> ${p.notes}</p>
      <p class="font-black text-sm mt-5 mb-2">الوزن</p>
      <div class="flex flex-wrap gap-2" id="weightOpts">
        ${weightChoices(p).map((c,i)=>`<button data-v="${c.w}" data-price="${c.price}" data-old="${c.oldPrice||''}" onclick="selWeight(this)" class="weight-btn px-4 py-2 rounded-full border font-bold text-sm ${i===0?'bg-ink text-cream border-ink':'border-gold/40 bg-white'}">${c.w}<span class="text-[11px] opacity-70 mr-1">${fmt(c.price)}</span></button>`).join('')}
      </div>
      <p class="font-black text-sm mt-4 mb-2">طريقة التحضير</p>
      <div class="flex flex-wrap gap-2" id="grindOpts">
        ${['حبوب كاملة','مطحون اسبريسو','فلتر','قهوة عربية'].map((g,i)=>`<button onclick="selGrind(this,'${g}')" class="grind-btn px-4 py-2 rounded-full border font-bold text-sm ${i===0?'bg-ink text-cream border-ink':'border-gold/40 bg-white'}">${g}</button>`).join('')}
      </div>
      <div class="flex items-center justify-between mt-6 pt-5 border-t border-dashed border-gold/30">
        <div><span id="quickPrice" class="font-black text-3xl">${fmt(p.price)}</span><span id="quickOldPrice" class="text-coffee/40 line-through mr-2">${p.oldPrice?fmt(p.oldPrice):''}</span><p class="text-xs text-coffee/50 font-bold">${p.stock>0?`متوفر — ${p.stock} قطعة`:'نفد المخزون'}</p></div>
        ${p.stock>0
          ? `<button onclick="addFromQuick()" class="btn-gold px-7 py-3.5 rounded-full font-black">أضف للسلة</button>`
          : `<button disabled class="px-7 py-3.5 rounded-full font-black bg-coffee/10 text-coffee/40 cursor-not-allowed">نفد المخزون</button>`}
      </div>
    </div>`;
  $('quickModal').classList.remove('hidden'); $('quickModal').classList.add('flex'); document.body.style.overflow='hidden';
}
function selWeight(btn){
  document.querySelectorAll('.weight-btn').forEach(b=>{b.classList.remove('bg-ink','text-cream','border-ink');b.classList.add('bg-white')});
  btn.classList.add('bg-ink','text-cream','border-ink');
  const priceEl = $('quickPrice'), oldEl = $('quickOldPrice');
  if (priceEl) priceEl.textContent = fmt(Number(btn.dataset.price) || 0);
  if (oldEl) oldEl.textContent = btn.dataset.old ? fmt(Number(btn.dataset.old)) : '';
}
function selGrind(btn,g){ document.querySelectorAll('.grind-btn').forEach(b=>{b.classList.remove('bg-ink','text-cream','border-ink');b.classList.add('bg-white')}); btn.classList.add('bg-ink','text-cream','border-ink'); btn.dataset.v=g; }
function addFromQuick(){
  const p = PRODUCTS.find(x=>x.id===quickId);
  const wBtn = document.querySelector('.weight-btn.bg-ink');
  const gBtn = document.querySelector('.grind-btn.bg-ink');
  const w = (wBtn && wBtn.dataset.v) || (p && p.weight);
  const price = wBtn ? Number(wBtn.dataset.price) : (p ? p.price : 0);
  const oldPrice = wBtn && wBtn.dataset.old ? Number(wBtn.dataset.old) : null;
  const g = (gBtn && gBtn.dataset.v) || 'حبوب كاملة';
  closeQuick(); addToCart(quickId, {weight:w, grind:g, price, oldPrice});
}
function closeQuick(){ $('quickModal').classList.add('hidden'); $('quickModal').classList.remove('flex'); document.body.style.overflow=''; }

function openCheckout(){
  if(cart.length===0){ toast('السلة فارغة'); return; }
  closeCart();
  renderCityOptions();
  refreshCheckoutTotals();
  const errBox = $('coError'); if(errBox){ errBox.classList.add('hidden'); errBox.textContent = ''; }
  $('checkoutModal').classList.remove('hidden'); $('checkoutModal').classList.add('flex'); document.body.style.overflow='hidden';
}
function closeCheckout(){ $('checkoutModal').classList.add('hidden'); $('checkoutModal').classList.remove('flex'); document.body.style.overflow=''; }

async function placeOrder(e){
  e.preventDefault();
  if(cityRequired() && !selectedCity()){
    const box = $('coError');
    if(box){ box.textContent = 'يرجى اختيار مدينة التوصيل لحساب سعر الشحن.'; box.classList.remove('hidden'); }
    const sel = $('coCity'); if(sel) sel.focus();
    return;
  }
  const t = totals();
  const order = {
    id: 'YGC-' + Date.now().toString(36).toUpperCase(),
    name: $('coName').value, email: $('coEmail').value, phone: $('coPhone').value,
    address: $('coAddress').value, city: selectedCity(), country: $('coCountry').value, notes: $('coNotes').value,
    items: cart, subtotal: t.sub, shipping: t.ship, total: t.total, date: new Date().toISOString()
  };
  const orders = yafaRead('yafa_orders', []);
  orders.push(order); try{ yafaStore.setItem('yafa_orders', JSON.stringify(orders)); }catch(e){}

  const btn = e.target.querySelector('button[type="submit"], button.btn-gold');
  const label = btn ? btn.textContent : '';
  if(btn){ btn.disabled = true; btn.textContent = 'جارٍ إرسال الطلب…'; }

  let code;
  try{
    code = await submitOrder(order);
  }catch(err){
    if(btn){ btn.disabled = false; btn.textContent = label; }
    if(err && err.rejected){
      // رفض الخادم: لا نُسجّل الطلب محليًا ونُبقي السلة كما هي
      const list = yafaRead('yafa_orders', []);
      const idx = list.findIndex(o => o && o.id === order.id);
      if(idx >= 0){ list.splice(idx, 1); try{ yafaStore.setItem('yafa_orders', JSON.stringify(list)); }catch(e){} }
      toast(lastSubmitReject || 'تعذر إتمام الطلب');
      const box = $('coError');
      if(box){ box.textContent = lastSubmitReject || 'تعذر إتمام الطلب'; box.classList.remove('hidden'); }
      return;
    }
    throw err;
  }

  if(btn){ btn.disabled = false; btn.textContent = label; }
  const errBox = $('coError'); if(errBox){ errBox.classList.add('hidden'); errBox.textContent = ''; }
  $('orderId').textContent = code;

  // كل مراسلة العملاء تذهب إلى بريد التسويق والمبيعات، مع رقم الطلب جاهزًا
  const mail = $('orderContactMail');
  if(mail && window.YAFA_CONTACT){
    mail.setAttribute('href', window.YAFA_CONTACT.mailto(
      'استفسار عن الطلب ' + code,
      'مرحبًا جولدن يافع كوفي،\nلدي استفسار عن الطلب رقم ' + code +
      '.\nالاسم: ' + (order.name || '') + '\nالجوال: ' + (order.phone || '') + '\n'
    ));
  }

  lastOrder = { code: code, phone: order.phone || '' };
  rememberOrder(lastOrder);
  resetSuccessCancelUI();
  showOfflineNotice(code);

  closeCheckout();
  $('successModal').classList.remove('hidden'); $('successModal').classList.add('flex');
  cart = []; saveCart(); updateCounts(); renderCart();
  e.target.reset();
}
function closeSuccess(){ $('successModal').classList.add('hidden'); $('successModal').classList.remove('flex'); document.body.style.overflow=''; }

/* ─────────── إلغاء الطلب من جهة العميل ─────────── */
let lastOrder = null;

const ORDER_STATUS_AR = {
  pending:   { ar: 'بانتظار التأكيد', cls: 'bg-amber-100 text-amber-800 border-amber-200', ico: '⏳' },
  confirmed: { ar: 'مؤكد',            cls: 'bg-blue-100 text-blue-800 border-blue-200',    ico: '✓' },
  shipped:   { ar: 'تم الشحن',        cls: 'bg-indigo-100 text-indigo-800 border-indigo-200', ico: '🚚' },
  delivered: { ar: 'تم التسليم',      cls: 'bg-emerald-100 text-emerald-800 border-emerald-200', ico: '📦' },
  cancelled: { ar: 'ملغى',            cls: 'bg-red-100 text-red-700 border-red-200',       ico: '✕' }
};

const ORDER_ERRORS = {
  order_not_found: 'لم نجد طلبًا بهذا الرقم مع هذا الجوال. تأكد من رقم الطلب والجوال الذي طلبت به.',
  cannot_cancel:   'لا يمكن إلغاء الطلب بعد شحنه. تواصل مع خدمة العملاء وسنساعدك.',
  code_required:   'أدخل رقم الطلب.',
  phone_required:  'أدخل رقم الجوال الذي طلبت به.',
  invalid_phone:   'رقم الجوال غير صحيح.'
};

function orderErrorText(err){
  const m = (err && err.message) || '';
  for(const k in ORDER_ERRORS){ if(m.indexOf(k) !== -1) return ORDER_ERRORS[k]; }
  return 'تعذر تنفيذ الطلب الآن. تحقق من الاتصال وحاول مرة أخرى.';
}

function rememberOrder(o){
  try{ yafaStore.setItem('yafa_last_order', JSON.stringify({ code: o.code, phone: o.phone })); }catch(e){}
}
function savedOrder(){
  try{ return JSON.parse(yafaStore.getItem('yafa_last_order') || 'null'); }catch(e){ return null; }
}

function resetSuccessCancelUI(){
  const btn = $('successCancelBtn'); if(btn){ btn.disabled = false; btn.textContent = 'إلغاء الطلب'; btn.classList.remove('hidden'); }
  const note = $('successCancelNote'); if(note){ note.classList.add('hidden'); note.textContent = ''; }
}

function successCancelNote(msg){
  const note = $('successCancelNote');
  if(!note) return;
  note.textContent = msg;
  note.classList.remove('hidden');
}

async function cancelLastOrder(){
  const o = lastOrder || savedOrder();
  if(!o || !o.code){ toast('تعذر معرفة رقم الطلب — استخدم «تتبّع طلب سابق».'); return; }
  if(!o.phone){ openTrack(); return; }
  if(!confirm('هل تريد إلغاء الطلب ' + o.code + '؟')) return;

  const btn = $('successCancelBtn');
  const label = btn ? btn.textContent : '';
  if(btn){ btn.disabled = true; btn.textContent = 'جارٍ الإلغاء…'; }
  try{
    const res = await window.yafaApi.rpc('cancel_order', { p_code: o.code, p_phone: o.phone });
    if(btn){ btn.classList.add('hidden'); btn.disabled = false; btn.textContent = label; }
    successCancelNote(res && res.already
      ? 'هذا الطلب ملغى مسبقًا ✓'
      : 'تم إلغاء الطلب ' + o.code + ' بنجاح. لن يتم الشحن ولن يُطالب بأي مبلغ. شكرًا لك.');
    toast('تم إلغاء الطلب ✓');
  }catch(err){
    if(btn){ btn.disabled = false; btn.textContent = label; }
    successCancelNote(orderErrorText(err));
    toast('تعذر إلغاء الطلب');
  }
}

function openTrack(){
  const last = savedOrder() || lastOrder;
  if(last){
    if($('trkCode') && !$('trkCode').value) $('trkCode').value = last.code || '';
    if($('trkPhone') && !$('trkPhone').value) $('trkPhone').value = last.phone || '';
  }
  $('successModal').classList.add('hidden'); $('successModal').classList.remove('flex');
  $('trackModal').classList.remove('hidden'); $('trackModal').classList.add('flex');
  document.body.style.overflow = 'hidden';
  if($('trkResult')){ $('trkResult').innerHTML = ''; $('trkResult').classList.add('hidden'); }
}
function closeTrack(){
  if($('trackModal')){ $('trackModal').classList.add('hidden'); $('trackModal').classList.remove('flex'); }
  document.body.style.overflow = '';
}

async function lookupMyOrder(e){
  if(e) e.preventDefault();
  const code = ($('trkCode').value || '').trim().toUpperCase();
  const phone = ($('trkPhone').value || '').trim();
  const box = $('trkResult');
  box.classList.remove('hidden');
  box.innerHTML = '<p class="text-sm font-bold text-coffee/60 text-center py-3">جارٍ البحث…</p>';

  try{
    const o = await window.yafaApi.rpc('order_lookup', { p_code: code, p_phone: phone });
    if(!o || !o.order_code){ throw new Error('order_not_found'); }
    rememberOrder({ code: o.order_code, phone: phone });
    box.innerHTML = renderTrackResult(o, code, phone);
  }catch(err){
    box.innerHTML = '<div class="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-[12.5px] font-bold text-red-700 leading-relaxed">'
      + orderErrorText(err) + '</div>';
  }
}

function renderTrackResult(o, code, phone){
  const st = ORDER_STATUS_AR[o.status] || { ar: o.status, cls: 'bg-gray-100 text-gray-700 border-gray-200', ico: '•' };
  const when = o.created_at ? new Date(o.created_at).toLocaleString('ar-EG', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
  return `<div class="bg-white border border-gold/25 rounded-2xl p-4">
      <div class="flex items-center justify-between gap-2">
        <p class="font-black text-sm" dir="ltr">${orderEsc(o.order_code)}</p>
        <span class="text-[11.5px] font-black px-2.5 py-1 rounded-full border ${st.cls}">${st.ico} ${st.ar}</span>
      </div>
      <p class="text-[12px] text-coffee/60 font-bold mt-1.5">الإجمالي: <b class="text-golddark">$${Number(o.total || 0).toFixed(2)}</b>${o.items_count ? ' · ' + o.items_count + ' منتج' : ''}</p>
      ${when ? `<p class="text-[11.5px] text-coffee/50 mt-0.5">${when}</p>` : ''}
      ${o.can_cancel
        ? `<button type="button" onclick="cancelFromTrack('${orderEsc(code)}','${orderEsc(phone)}')"
                   class="mt-3 w-full py-2.5 rounded-full text-sm font-black border border-red-300 text-red-700 hover:bg-red-50 transition">إلغاء الطلب</button>`
        : `<p class="mt-3 text-[11.5px] font-bold ${o.status === 'cancelled' ? 'text-red-700' : 'text-coffee/55'} leading-relaxed">${
            o.status === 'cancelled' ? 'هذا الطلب ملغى — لن يتم شحنه.'
            : 'لا يمكن الإلغاء بعد الشحن. تواصل مع خدمة العملاء إن كان لديك استفسار.'
          }</p>`}
    </div>`;
}

async function cancelFromTrack(code, phone){
  if(!confirm('هل تريد إلغاء الطلب ' + code + '؟')) return;
  const box = $('trkResult');
  try{
    await window.yafaApi.rpc('cancel_order', { p_code: code, p_phone: phone });
    const o = await window.yafaApi.rpc('order_lookup', { p_code: code, p_phone: phone });
    box.innerHTML = '<div class="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 text-[12.5px] font-bold text-emerald-800 mb-3">تم إلغاء الطلب بنجاح ✓ لن يتم الشحن ولن يُطالب بأي مبلغ.</div>'
      + renderTrackResult(o || { order_code: code, status: 'cancelled', total: 0, can_cancel: false }, code, phone);
    toast('تم إلغاء الطلب ✓');
  }catch(err){
    box.innerHTML = '<div class="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-[12.5px] font-bold text-red-700 leading-relaxed">'
      + orderErrorText(err) + '</div>';
  }
}

function orderEsc(v){
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function subscribe(e){
  e.preventDefault();
  const email = ($('newsletterEmail').value || '').trim();
  if(!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)){ toast('أدخل بريدًا إلكترونيًا صحيحًا'); return; }

  const btn = e.target.querySelector('button');
  if(btn){ btn.disabled = true; btn.textContent = '…'; }

  const subs = yafaRead('yafa_newsletter', []);
  subs.push({email, date:new Date().toISOString()}); try{ yafaStore.setItem('yafa_newsletter', JSON.stringify(subs)); }catch(err){}

  // كل رسالة/اشتراك يذهب إلى قائمة التسويق والمبيعات في قاعدة البيانات
  try{
    if(window.yafaApi) await window.yafaApi.insert('newsletter_subscribers', [{ email }]);
    toast('تم الاشتراك بنجاح! أهلاً بك في عائلة يافع ☕');
  }catch(err){
    if(err.code === '23505' || err.status === 409) toast('أنت مشترك معنا بالفعل ☕');
    else {
      console.warn('[Yafa] تعذر حفظ الاشتراك في قاعدة البيانات:', err.message);
      toast('تم حفظ اشتراكك محليًا — راسلنا إن لم يصلك جديدنا');
    }
  }finally{
    if(btn){ btn.disabled = false; btn.textContent = 'اشتراك'; }
  }
  $('newsletterEmail').value='';
}

/* ─── الشهادات: صور مصغّرة تُفتح بعارض كامل ─────────────────────── */
const CERTS = [
  { img:'assets/certificates/trademark-yemen.jpg', icon:'🏅',
    title:'تسجيل علامة تجارية', issuer:'وزارة الصناعة والتجارة اليمنية',
    note:'رقم الشهادة 7457 · صدرت 25 مارس 2025 · حماية عشر سنوات حتى 2033' },
  { img:'assets/certificates/ministry-quality-yemen.jpg', icon:'⭐',
    title:'تقدير لحسن الجودة', issuer:'وزارة الصناعة والتجارة اليمنية',
    note:'خطاب شكر وعرفان موقّع من نائب وزير الصناعة والتجارة' },
  { img:'assets/certificates/certificate-fao.jpg', icon:'🌾',
    title:'مشاركة منظمة الفاو', issuer:'منظمة الأغذية والزراعة (FAO)',
    note:'المعرض العالمي الأول «من البذور إلى الأغذية» — روما، 10–13 أكتوبر 2025' },
  { img:'assets/certificates/certificate-smeps.jpg', icon:'🤝',
    title:'مشاركة SMEPS', issuer:'وكالة تنمية المنشآت الصغيرة والأصغر — اليمن',
    note:'البرنامج التدريبي في تذوق البن — مشروع الوصول للأسواق (ATM) · عدن، 20–22 أغسطس 2024' }
];
let certIndex = 0;

/* إن غابت الصورة (لم تُجلب بعد) نُظهر أيقونة بدل مربع مكسور */
function certImgFallback(img){
  if(!img || !img.parentNode) return;
  const holder = img.parentNode;
  const icon = img.getAttribute('data-icon') || '🏅';
  const alt = img.getAttribute('alt') || '';
  img.remove();
  if(holder.querySelector('.cert-fb')) return;
  const span = document.createElement('span');
  span.className = 'cert-fb absolute inset-0 flex flex-col items-center justify-center gap-1 text-coffee/35 px-2 text-center';
  span.innerHTML = `<span class="text-4xl">${icon}</span><span class="text-[10px] font-bold leading-tight">${alt}</span>`;
  holder.appendChild(span);
}

function openCert(i){
  if(!CERTS.length) return;
  certIndex = Math.max(0, Math.min(CERTS.length - 1, Number(i) || 0));
  const c = CERTS[certIndex];
  const img = $('certImg');
  img.src = c.img;
  img.alt = c.title + ' — ' + c.issuer;
  $('certTitle').textContent = c.title;
  $('certIssuer').textContent = c.issuer;
  const note = $('certNote');
  if(note) { note.textContent = c.note || ''; note.classList.toggle('hidden', !c.note); }
  $('certCount').textContent = `${certIndex + 1} / ${CERTS.length}`;
  $('certModal').classList.remove('hidden');
  $('certModal').classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function closeCert(){
  $('certModal').classList.add('hidden');
  $('certModal').classList.remove('flex');
  document.body.style.overflow = '';
}

function certNav(dir){
  openCert((certIndex + dir + CERTS.length) % CERTS.length);
}

document.addEventListener('keydown', function(e){
  const open = $('certModal') && !$('certModal').classList.contains('hidden');
  if(!open) return;
  if(e.key === 'Escape') closeCert();
  if(e.key === 'ArrowRight') certNav(-1);   // RTL: يمين = السابق
  if(e.key === 'ArrowLeft')  certNav(1);
});

const SHARE_TITLE = 'جولدن يافع كوفي — القهوة المختصة اليمنية';
const SHARE_TEXT  = 'قهوة يمنية مختصة من مدرجات يافع… من البذرة إلى الكوب ☕';

function storeShareUrl(){
  // لا نشارك أبداً رابط معاينة محمي (‎*.e2b.app‎) لأنه يرجع 403 للأجهزة الأخرى
  if (window.yafaStoreUrl) return window.yafaStoreUrl();
  const canon = document.querySelector('link[rel="canonical"]');
  if (canon && canon.href) return canon.href;
  return location.origin + '/';
}

function shareStore(){
  const url = storeShareUrl();
  const input = $('shareLink');
  const warn = $('shareWarn');
  const quick = $('shareQuick');

  input.value = url || 'لم يُنشر المتجر بعد';
  const hasUrl = !!url;
  if (warn) warn.classList.toggle('hidden', hasUrl);
  if (quick) quick.classList.toggle('opacity-40', !hasUrl);
  if ($('copyShareBtn')) $('copyShareBtn').disabled = !hasUrl;
  if ($('shNative')) $('shNative').style.display = (navigator.share && hasUrl) ? '' : 'none';

  const enc = encodeURIComponent;
  const text = SHARE_TEXT + '\n' + url;
  if (!hasUrl) {
    ['shWa','shTg','shX','shFb','shMail'].forEach(id => { const el = $(id); if (el) el.removeAttribute('href'); });
  } else {
  if ($('shWa')) $('shWa').href = 'https://wa.me/?text=' + enc(text);
  if ($('shTg')) $('shTg').href = 'https://t.me/share/url?url=' + enc(url) + '&text=' + enc(SHARE_TEXT);
  if ($('shX'))  $('shX').href  = 'https://twitter.com/intent/tweet?url=' + enc(url) + '&text=' + enc(SHARE_TEXT);
  if ($('shFb')) $('shFb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + enc(url);
  if ($('shMail')) $('shMail').href = 'mailto:?subject=' + enc(SHARE_TITLE) + '&body=' + enc(text);
  }
  $('shareHint').classList.add('hidden');
  $('shareModal').classList.remove('hidden');
  $('shareModal').classList.add('flex');
  document.body.style.overflow = 'hidden';

  // تحديد الرابط تلقائياً ليسهل النسخ اليدوي إن مُنع الوصول للحافظة
  setTimeout(() => { try { input.focus(); input.setSelectionRange(0, input.value.length); } catch(e){} }, 120);
}

function closeShare(){
  $('shareModal').classList.add('hidden');
  $('shareModal').classList.remove('flex');
  document.body.style.overflow = '';
}

function copyShareLink(){
  const input = $('shareLink');
  const url = input.value;
  if (!url || !storeShareUrl()) {
    toast('لا يوجد رابط دائم بعد — انشر المتجر أولاً', true);
    return;
  }
  const done = () => {
    const hint = $('shareHint');
    hint.textContent = '✓ تم نسخ الرابط';
    hint.className = 'text-[11px] mt-2 font-bold text-emerald-700';
    hint.classList.remove('hidden');
    const btn = $('copyShareBtn');
    const old = btn.textContent; btn.textContent = '✓ تم';
    setTimeout(() => { btn.textContent = old; }, 1600);
    toast('تم نسخ رابط المتجر ✓');
  };
  const manual = () => {
    input.focus();
    input.select();
    try { document.execCommand('copy'); done(); return; } catch (e) {}
    const hint = $('shareHint');
    hint.textContent = 'الرابط محدد — اضغط Ctrl+C (أو ⌘+C) للنسخ';
    hint.className = 'text-[11px] mt-2 font-bold text-golddark';
    hint.classList.remove('hidden');
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(url).then(done).catch(manual);
  } else {
    manual();
  }
}

async function nativeShare(){
  const url = storeShareUrl();
  if (!url) { toast('لا يوجد رابط دائم بعد — انشر المتجر أولاً', true); return; }
  if (!navigator.share) {
    copyShareLink();
    return;
  }
  try {
    await navigator.share({ title: SHARE_TITLE, text: SHARE_TEXT, url });
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    copyShareLink();
  }
}

function toast(msg){
  const el = document.createElement('div');
  el.className = 'toast bg-ink text-cream px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold flex items-center gap-2 max-w-xs';
  el.innerHTML = `<span class="text-gold">●</span> ${msg}`;
  $('toastWrap').appendChild(el);
  setTimeout(()=>{ el.style.opacity='0'; el.style.transition='opacity .3s'; setTimeout(()=>el.remove(),300); }, 2600);
}

/* إن فشل تحميل صورة محلية (نسخة تطبيق قديمة لا تحوي الصور) → نجلبها من الموقع الرسمي */
function imgRescue(el){
  if(!el || el.dataset.rescued) return;
  const src = el.getAttribute('src') || '';
  if(!src || /^https?:/i.test(src)) return;
  el.dataset.rescued = '1';
  el.src = 'https://adencom.github.io/-/' + src.replace(/^\.?\//,'');
}

// ─── الاتصال بقاعدة البيانات (Supabase) ───────────────────────────
function mapDbProduct(r){
  return {
    id: r.id,
    name: r.name_ar,
    en: r.name_en || '',
    cat: r.category,
    price: Number(r.price),
    oldPrice: r.old_price ? Number(r.old_price) : null,
    weight: r.weight || '250غ',
    weightPrices: r.weight_prices || null,
    img: r.image_url || 'assets/product-roasted.jpg',
    badge: r.badge || '',
    rating: Number(r.rating || 4.8),
    reviews: r.reviews || 0,
    origin: r.origin || 'يافع',
    notes: r.notes || '',
    desc: r.description || '',
    stock: r.stock || 0
  };
}

async function loadProducts(){
  try{
    const rows = await window.yafaApi.products();
    if(Array.isArray(rows) && rows.length){
      PRODUCTS = rows.map(mapDbProduct);
      renderProducts();
      $('dbStatus').textContent = 'متصل بقاعدة البيانات';
    }
  }catch(err){
    console.warn('[Yafa] تعذر تحميل المنتجات من قاعدة البيانات، استخدام البيانات المحلية:', err.message);
    const el = $('dbStatus'); if(el) el.textContent = 'وضع محلي';
  }
}

let lastSubmitOffline = false;
let lastSubmitReject = '';

/* رسائل رفض الخادم (مخزون/تفعيل/بيانات ناقصة) — تُعرض للعميل ولا يُسجَّل الطلب */
const REJECT_MESSAGES = {
  out_of_stock: 'الكمية المطلوبة أكبر من المتوفر حاليًا في المخزون. عدّل الكمية ثم أعد المحاولة.',
  product_unavailable: 'أحد المنتجات في سلتك لم يعد متوفرًا. حدّث الصفحة ثم أضف المنتج من جديد.',
  empty_cart: 'السلة فارغة.',
  code_required: 'يرجى تعبئة الاسم والجوال والعنوان لإتمام الطلب.'
};
function rejectMessage(err){
  const raw = String((err && (err.message || err.error_description || err.details)) || '');
  const key = Object.keys(REJECT_MESSAGES).find(k => raw.includes(k));
  return key ? REJECT_MESSAGES[key] : '';
}

async function submitOrder(order){
  lastSubmitReject = '';
  try{
    if(!window.yafaApi) throw new Error('no_api');
    const code = await window.yafaApi.rpc('place_order', {
      p_customer: {
        name: order.name, email: order.email, phone: order.phone,
        address: order.address, city: order.city || '', country: order.country, notes: order.notes
      },
      p_items: order.items.map(i => ({
        product_id: String(i.id), product_name: i.name, weight: i.weight, grind: i.grind,
        qty: i.qty, unit_price: i.price
      }))
    });
    lastSubmitOffline = false;
    return code ? String(code).replace(/^"|"$/g,'') : order.id;
  }catch(err){
    const reject = rejectMessage(err);
    if(reject){ lastSubmitReject = reject; const e2 = new Error('rejected'); e2.rejected = true; throw e2; }
    console.warn('[Yafa] تعذر حفظ الطلب في قاعدة البيانات، تم حفظه محلياً:', err.message);
    lastSubmitOffline = true;
    return order.id;
  }
}

/* رسالة تحذير إن لم يُسجَّل الطلب في الخادم (شبكة/خادم) حتى لا يضيع طلب العميل */
function showOfflineNotice(code){
  const el = $('successNotice');
  if(!el) return;
  if(!lastSubmitOffline){ el.classList.add('hidden'); el.innerHTML = ''; return; }
  const wa = 'https://wa.me/967770755572?text=' + encodeURIComponent('طلب جديد من المتجر — رقم الطلب: ' + code);
  el.innerHTML = '⚠️ لم نتمكن من تسجيل الطلب في الخادم الآن (مشكلة اتصال). ' +
    'طلبك محفوظ في جهازك — أرسله لنا بضغطة واحدة حتى لا يتأخر:' +
    '<a href="' + wa + '" target="_blank" rel="noopener" class="mt-2 block bg-emerald-600 text-white rounded-xl py-2 font-black">📱 إرسال الطلب على واتساب</a>';
  el.classList.remove('hidden');
}

// Init
try { window.__yafaReady = true; if (window.YafaApp && window.YafaApp.ready) window.YafaApp.ready(); } catch (e) {}
syncCurrencyUI();
renderProducts(); renderCart(); updateCounts();
if(window.yafaApi) { loadProducts(); loadRates(); loadCategories(); }
