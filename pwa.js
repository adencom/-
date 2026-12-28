/* جولدن يافع كوفي — تثبيت التطبيق (PWA) */
(function () {
  'use strict';

  var deferredPrompt = null;
  var DISMISS_KEY = 'yafa_install_dismissed';
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  /* ─── تسجيل Service Worker ─── */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function (err) {
        console.warn('[Yafa PWA] تعذر تسجيل service worker:', err);
      });
    });

    // تحديث متاح
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      // تم تفعيل نسخة جديدة — لا نعيد التحميل تلقائياً لتجنّب فقدان السلة
    });
  }

  /* ─── حدث التثبيت (أندرويد / كروم) ─── */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (!isStandalone) showBanner();
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    hideBanner();
    try { localStorage.setItem(DISMISS_KEY, 'installed'); } catch (e) {}
    toast('تم تثبيت التطبيق على جهازك ✓', false);
  });

  /* ─── الأمراض المتاحة للتثبيت ─── */
  window.yafaInstall = async function () {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      var choice = await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (choice.outcome === 'accepted') {
        toast('جارٍ التثبيت… ✓', false);
      }
      hideBanner();
      return;
    }
    if (isStandalone) {
      toast('التطبيق مثبّت بالفعل على جهازك ✓', false);
      return;
    }
    if (isIOS) {
      showIosHint();
      return;
    }
    // كروم على أندرويد قد يخفي الحدث — نعطي التعليمات
    toast('من قائمة المتصفح ⋮ اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»', false);
  };

  /* ─── الشريط السفلي ─── */
  function showBanner() {
    if (document.getElementById('pwaBanner')) return;
    if (isDismissed() || snoozed()) return;

    var el = document.createElement('div');
    el.id = 'pwaBanner';
    el.dir = 'rtl';
    el.innerHTML =
      '<div style="display:flex;align-items:center;gap:12px">' +
        '<img src="icons/icon-192.png" alt="" style="width:46px;height:46px;border-radius:12px;border:1px solid rgba(201,168,106,.45)">' +
        '<div style="line-height:1.35">' +
          '<p style="margin:0;font-weight:900;font-size:14px;color:#F7F1E6">ثبّت متجر يافع على جوالك</p>' +
          '<p style="margin:2px 0 0;font-size:12px;color:rgba(247,241,230,.65)">تسوّق أسرع — يعمل حتى بدون إنترنت</p>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin-top:12px">' +
        '<button id="pwaInstallBtn" style="flex:1;background:linear-gradient(135deg,#C9A86A,#A88A4F);color:#0F0D0A;font-weight:900;border:0;border-radius:999px;padding:11px 16px;font-size:13px;cursor:pointer;font-family:inherit">تثبيت التطبيق</button>' +
        '<button id="pwaLaterBtn" style="background:transparent;color:rgba(247,241,230,.7);font-weight:700;border:1px solid rgba(201,168,106,.3);border-radius:999px;padding:11px 14px;font-size:13px;cursor:pointer;font-family:inherit">لاحقاً</button>' +
        '<button id="pwaCloseBtn" aria-label="إغلاق" style="background:transparent;color:rgba(247,241,230,.55);border:0;font-size:18px;cursor:pointer;padding:4px 6px;line-height:1">✕</button>' +
      '</div>';

    el.style.cssText = [
      'position:fixed', 'bottom:16px', 'left:16px', 'z-index:65',
      'width:min(330px,calc(100vw - 32px))',
      'background:#0F0D0A', 'border:1px solid rgba(201,168,106,.35)',
      'border-radius:22px', 'padding:14px',
      'box-shadow:0 24px 48px -12px rgba(0,0,0,.6)',
      'font-family:Tajawal,sans-serif',
      'transform:translateY(140%)', 'opacity:0',
      'transition:transform .45s cubic-bezier(.4,0,.2,1),opacity .45s'
    ].join(';');

    document.body.appendChild(el);
    requestAnimationFrame(function () {
      el.style.transform = 'translateY(0)';
      el.style.opacity = '1';
    });

    document.getElementById('pwaInstallBtn').addEventListener('click', window.yafaInstall);
    document.getElementById('pwaLaterBtn').addEventListener('click', function () {
      dismiss(); hideBanner();
    });
    document.getElementById('pwaCloseBtn').addEventListener('click', function () {
      dismiss(); hideBanner();
    });
  }

  function hideBanner() {
    var el = document.getElementById('pwaBanner');
    if (!el) return;
    el.style.transform = 'translateY(140%)';
    el.style.opacity = '0';
    setTimeout(function () { el.remove(); }, 450);
  }

  function isDismissed() {
    try { return localStorage.getItem(DISMISS_KEY) === 'installed'; } catch (e) { return false; }
  }

  function dismiss() {
    try {
      var until = Date.now() + 3 * 24 * 60 * 60 * 1000; // 3 أيام
      localStorage.setItem('yafa_install_snooze', String(until));
    } catch (e) {}
  }

  function snoozed() {
    try {
      var until = Number(localStorage.getItem('yafa_install_snooze') || 0);
      return until > Date.now();
    } catch (e) { return false; }
  }

  /* ─── تعليمات iOS ─── */
  function showIosHint() {
    if (document.getElementById('iosHint')) return;
    var el = document.createElement('div');
    el.id = 'iosHint';
    el.dir = 'rtl';
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">' +
        '<p style="margin:0;font-weight:900;font-size:14px;color:#F7F1E6">التثبيت على iPhone</p>' +
        '<button id="iosClose" style="background:none;border:0;color:rgba(247,241,230,.6);font-size:18px;cursor:pointer;line-height:1">✕</button>' +
      '</div>' +
      '<ol style="margin:8px 0 0;padding-inline-start:18px;color:rgba(247,241,230,.8);font-size:13px;line-height:1.9">' +
        '<li>افتح الصفحة في متصفح <b>Safari</b></li>' +
        '<li>اضغط زر المشاركة <b>􀈂</b></li>' +
        '<li>اختر <b>إضافة إلى الشاشة الرئيسية</b></li>' +
      '</ol>';
    el.style.cssText = [
      'position:fixed', 'bottom:16px', 'left:16px', 'z-index:66',
      'width:min(330px,calc(100vw - 32px))',
      'background:#0F0D0A', 'border:1px solid rgba(201,168,106,.35)',
      'border-radius:22px', 'padding:14px 16px',
      'box-shadow:0 24px 48px -12px rgba(0,0,0,.6)',
      'font-family:Tajawal,sans-serif'
    ].join(';');
    document.body.appendChild(el);
    document.getElementById('iosClose').addEventListener('click', function () { el.remove(); });
    setTimeout(function () { if (el.parentNode) el.remove(); }, 15000);
  }

  /* ─── إشعار خفيف ─── */
  function toast(msg) {
    var wrap = document.getElementById('toastWrap');
    if (!wrap) { console.log('[Yafa PWA]', msg); return; }
    var el = document.createElement('div');
    el.className = 'toast bg-ink text-cream px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold max-w-xs';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity .3s';
      el.style.opacity = '0';
      setTimeout(function () { el.remove(); }, 300);
    }, 3200);
  }

  /* ─── إظهار الشريط إذا كان التثبيت متاحاً مسبقاً ─── */
  window.addEventListener('load', function () {
    if (isStandalone) return;
    if (snoozed() || isDismissed()) return;
    // إذا لم يُطلق كروم الحدث (مثلاً زار سابقاً) نعرض الشريط بعد تأخير لطيف
    setTimeout(function () {
      if (deferredPrompt) showBanner();
    }, 4000);
  });

  window.yafaShowInstallBanner = showBanner;
})();
