/* جولدن يافع كوفي — العمل دون اتصال + تحميل تطبيق أندرويد */
(function () {
  'use strict';

  var IN_APP = !!(window.YafaApp) || location.hostname === 'appassets.androidplatform.net';
  var APK_PATH = 'download/yafa-golden-coffee.apk';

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
})();
