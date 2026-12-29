/**
 * بناء مخرجات النشر على Vercel.
 *
 * الهدف: نشر ملفات المتجر فقط (HTML/CSS/JS/الصور/الأيقونات/ملف APK)
 * دون كشف بقية المستودع (مثل مفاتيح التوقيع أو ملفات قاعدة البيانات).
 *
 * يعمل بـ Node وحده بدون أي حزم خارجية.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'public');

const FILES = [
  'index.html',
  'admin.html',
  'install.html',
  'privacy.html',
  'manifest.webmanifest',
  'favicon.ico',
  'robots.txt',
  'sw.js',
  'app.js',
  'admin.js',
  'pwa.js',
  'store-config.js',
];

const DIRS = ['assets', 'icons', 'download'];

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return 0;
  let n = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      n += copyDir(s, d);
    } else if (entry.isFile()) {
      // استثناء الصور المصدرية الثقيلة غير المستخدمة في الصفحات
      if (s.includes(path.sep + 'image-search' + path.sep)) continue;
      copyFile(s, d);
      n++;
    }
  }
  return n;
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

let count = 0;
for (const f of FILES) {
  const src = path.join(root, f);
  if (fs.existsSync(src)) {
    copyFile(src, path.join(out, f));
    count++;
  }
}
for (const d of DIRS) {
  count += copyDir(path.join(root, d), path.join(out, d));
}

console.log('[vercel-build] تم نسخ ' + count + ' ملفًا إلى public/');
