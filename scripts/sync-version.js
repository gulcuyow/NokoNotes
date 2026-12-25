const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function syncVersions({ checkOnly = false, silent = false } = {}) {
  const pkgPath = path.join(ROOT, 'package.json');
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const version = String(pkg.version || '').trim();
  const versionCode = Number(pkg.versionCode);

  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`package.json version gecersiz: "${version}"`);
  }
  if (!Number.isInteger(versionCode) || versionCode < 1) {
    throw new Error(`package.json versionCode pozitif tamsayi olmali: "${pkg.versionCode}"`);
  }

  const targets = [
    {
      relPath: 'app.js',
      replacements: [
        {
          pattern: /const APP_VERSION = "[^"]+";/,
          replacement: `const APP_VERSION = "${version}";`,
          label: 'APP_VERSION',
        },
      ],
    },
    {
      relPath: 'sw.js',
      replacements: [
        {
          pattern: /const CACHE_NAME = "nokonotes-v[^"]+";/,
          replacement: `const CACHE_NAME = "nokonotes-v${version}";`,
          label: 'CACHE_NAME',
        },
      ],
    },
    {
      relPath: 'index.html',
      replacements: [
        {
          pattern: /(id="app-version-footer"[^>]*>[^<]*·\s*v)([0-9]+\.[0-9]+\.[0-9]+)/,
          replacement: `$1${version}`,
          label: '#app-version-footer',
        },
      ],
    },
    {
      relPath: path.join('scripts', 'configure-android-release.js'),
      replacements: [
        {
          pattern: /const versionName = pkg\.version \|\| '[^']+';/,
          replacement: `const versionName = pkg.version || '${version}';`,
          label: 'versionName fallback',
        },
        {
          pattern: /const versionCode = Number\(pkg\.versionCode\) \|\| \d+;/,
          replacement: `const versionCode = Number(pkg.versionCode) || ${versionCode};`,
          label: 'versionCode fallback',
        },
      ],
    },
  ];

  const drifted = [];
  const updated = [];

  for (const target of targets) {
    const absPath = path.join(ROOT, target.relPath);
    const original = fs.readFileSync(absPath, 'utf8');
    let next = original;

    for (const rule of target.replacements) {
      if (!rule.pattern.test(next)) {
        throw new Error(`${target.relPath} icinde "${rule.label}" deseni bulunamadi.`);
      }
      next = next.replace(rule.pattern, rule.replacement);
    }

    if (next !== original) {
      if (checkOnly) {
        drifted.push(target.relPath);
      } else {
        fs.writeFileSync(absPath, next, 'utf8');
        updated.push(target.relPath);
      }
    }
  }

  if (checkOnly && drifted.length > 0) {
    const msg =
      `Surum uyumsuzlugu (package.json v${version} / code ${versionCode}): ` +
      `${drifted.join(', ')}. "npm run version:sync" calistirin.`;
    throw new Error(msg);
  }

  if (!silent) {
    if (checkOnly) {
      console.log(`Surum senkronu OK: v${version} (versionCode ${versionCode})`);
    } else if (updated.length > 0) {
      console.log(`Surum v${version} (code ${versionCode}) esitlendi: ${updated.join(', ')}`);
    } else {
      console.log(`Tum dosyalar zaten v${version} (code ${versionCode}) ile uyumlu.`);
    }
  }

  return { version, versionCode, updated, drifted };
}

if (require.main === module) {
  const checkOnly = process.argv.includes('--check');
  try {
    syncVersions({ checkOnly });
  } catch (err) {
    console.error(`HATA: ${err.message}`);
    process.exit(1);
  }
}

module.exports = { syncVersions };
