/** إعداد Tailwind لبناء CSS محلي (بدل CDN) — يضمن عمل المتجر والتطبيق بلا إنترنت */
const path = require('path');

module.exports = {
  content: [
    path.join(__dirname, '..', 'index.html'),
    path.join(__dirname, '..', 'admin.html'),
    path.join(__dirname, '..', 'privacy.html'),
    path.join(__dirname, '..', 'install.html'),
    path.join(__dirname, '..', 'app.js'),
    path.join(__dirname, '..', 'admin.js'),
    path.join(__dirname, '..', 'pwa.js')
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0F0D0A',
        coal: '#1A1510',
        cream: '#F7F1E6',
        sand: '#EDE3D0',
        gold: '#C9A86A',
        golddark: '#A88A4F',
        goldlight: '#E8D5A8',
        coffee: '#2B1D12',
        terracotta: '#8C5A2B'
      },
      fontFamily: {
        sans: ['Tajawal', 'Cairo', 'sans-serif'],
        serif: ['Amiri', 'serif']
      }
    }
  }
};
