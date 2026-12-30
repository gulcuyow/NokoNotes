const fs = require('fs');
const path = require('path');
const { syncVersions } = require('./sync-version');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'www');

// Paketleme oncesi surum tutarliligini dogrula (M-12)
syncVersions({ checkOnly: true });

// Sadece uygulamanin calismasi icin gereken web dosyalarini www/ klasorune kopyalar.
const WEB_FILES = [
  'index.html',
  'style.css',
  'i18n.js',
  'brand.js',
  'themes.js',
  'entitlements.js',
  'budget-lock.js',
  'dialogs.js',
  'reminders.js',
  'shopping-smart.js',
  'budget.js',
  'storage.js',
  'reorder.js',
  'splash-audio.js',
  'app.js',
];

const BRAND_ASSETS = [
  'cervocraft-monogram-ink-gold.webp',
  'cervocraft-monogram-ink.webp',
  'cervocraft-seal-terracotta.webp',
];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const file of WEB_FILES) {
  const src = path.join(ROOT, file);
  const dest = path.join(OUT, file);
  if (!fs.existsSync(src)) {
    throw new Error(`Eksik dosya: ${file}`);
  }
  fs.copyFileSync(src, dest);
}

// Hafif favicon / uygulama simgesi varsa www/assets altina da kopyala (M-10)
const iconSrc = path.join(ROOT, 'assets', 'icon-192.png');
if (fs.existsSync(iconSrc)) {
  fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
  fs.copyFileSync(iconSrc, path.join(OUT, 'assets', 'icon-192.png'));
}

// CervoCraft hafif marka gorselleri (www/assets/brand/)
const brandOutDir = path.join(OUT, 'assets', 'brand');
fs.mkdirSync(brandOutDir, { recursive: true });
for (const file of BRAND_ASSETS) {
  const src = path.join(ROOT, 'assets', 'brand', file);
  if (!fs.existsSync(src)) {
    throw new Error(`Eksik marka dosyasi: assets/brand/${file}`);
  }
  fs.copyFileSync(src, path.join(brandOutDir, file));
}

console.log(`www/ hazirlandi (${WEB_FILES.length} dosya + simge + ${BRAND_ASSETS.length} CervoCraft marka gorseli kopyalandi).`);
