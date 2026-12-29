/* جولدن يافع كوفي — العمل دون اتصال + تحميل تطبيق أندرويد */
(function () {
  'use strict';

  var IN_APP = !!(window.YafaApp) || location.hostname === 'appassets.androidplatform.net';
  var APK_PATH = 'download/yafa-golden-coffee.apk';
  var UA = navigator.userAgent || '';

  /* متصفحات التطبيقات (واتساب، تيليجرام، فيسبوك، إنستغرام…) تمنع تنزيل ملفات APK
     فتبدو الصفحة سليمة لكن زر التحميل «لا يعمل». نكتشفها ونحوّل المستخدم للمتصفح. */
  var MESSENGER = /(WhatsApp|Telegram|FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat|LinkedIn|Twitter)/i.test(UA);
  var WEBVIEW = /;\s*wv\)/i.test(UA) || /Version\/4\.0\s+Chrome/i.test(UA);

  window.yafaInMessenger = MESSENGER || WEBVIEW;

  /* الرابط المباشر للملف (بلا بارامترات) — يُستخدم للنسخ أو الفتح يدويًا */
  window.yafaApkUrl = function () {
    try { return new URL(APK_PATH, location.href).href.split('?')[0]; }
    catch (e) { return APK_PATH; }
  };

  /* فتح الصفحة الحالية في متصفح حقيقي (كروم) بدل متصفح تطبيق المحادثة */
  window.yafaOpenInBrowser = function () {
    var href = location.href;
    try {
      var scheme = href.indexOf('http://') === 0 ? 'http' : 'https';
      var noScheme = href.replace(/^https?:\/\//, '').replace(/#.*$/, '');
      location.href = 'intent://' + noScheme + '#Intent;scheme=' + scheme +
        ';package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(href) + ';end';
      return true;
    } catch (e) { }
    try { window.open(href, '_system'); return true; } catch (e) { }
    return false;
  };

  /* ─── Service Worker (للمتصفح فقط) ─── */
  if ('serviceWorker' in navigator && !IN_APP) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { scope: './' }).catch(function (err) {
        console.warn('[Yafa] تعذر تسجيل service worker:', err);
      });
    });
  }

  /* ─── عند العمل داخل التطبيق: أخفِ أزرار التحميل ─── */
  if (IN_APP) {
    document.documentElement.setAttribute('data-in-app', 'true');
    var style = document.createElement('style');
    style.textContent = '.js-apk-only{display:none !important}';
    document.head.appendChild(style);
  }

  /* ─── تحميل ملف APK ─── */
  window.downloadApk = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    if (IN_APP) {
      if (window.toast) toast('أنت تستخدم التطبيق بالفعل ✓');
      return;
    }
    if (window.yafaInMessenger) {
      if (window.toast) toast('متصفح واتساب/تيليجرام لا ينزّل ملفات APK — افتح الصفحة في كروم');
      window.yafaOpenInBrowser();
      return;
    }
    var a = document.createElement('a');
    a.href = APK_PATH;
    a.download = 'yafa-golden-coffee.apk';
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (window.toast) {
      toast('جارٍ تحميل التطبيق… افتح الملف ثم اختر «تثبيت»');
    }
  };

  // توافق مع الأزرار القديمة
  window.yafaInstall = window.downloadApk;

  /* ─── نسخ رابط الملف ─── */
  window.yafaCopyApkLink = function (btn) {
    var url = window.yafaApkUrl();
    var done = function () {
      if (window.toast) toast('تم نسخ الرابط ✓ الصقه في شريط عنوان كروم');
      else if (btn) btn.textContent = 'تم النسخ ✓';
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { fallback(); });
        return;
      }
    } catch (e) { }
    fallback();
    function fallback() {
      try {
        var t = document.createElement('textarea');
        t.value = url;
        t.setAttribute('readonly', '');
        t.style.position = 'fixed';
        t.style.opacity = '0';
        document.body.appendChild(t);
        t.select();
        document.execCommand('copy');
        t.remove();
        done();
      } catch (e2) { }
    }
  };
})();
