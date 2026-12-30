const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// Line Dry ile ayni deterministik SemVer -> Android versionCode formulu:
// major * 10000 + minor * 100 + patch  (orn. 1.0.0 -> 10000, 1.0.1 -> 10001, 1.1.0 -> 10100)
function computeVersionCode(version) {
  const clean = String(version || '').trim().split(/[-+]/)[0];
  const parts = clean.split('.');
  if (parts.length !== 3 || parts.some((p) => !/^\d+$/.test(p))) {
    throw new Error(`package.json version gecersiz (X.Y.Z beklenir): "${version}"`);
  }
  const [major, minor, patch] = parts.map(Number);
  if (minor >= 100 || patch >= 100) {
    throw new Error(`minor ve patch 0-99 araliginda olmali: "${version}"`);
  }
  return major * 10000 + minor * 100 + patch;
}

function syncVersions({ checkOnly = false, silent = false } = {}) {
  const pkgPath = path.join(ROOT, 'package.json');
  const pkgOriginal = fs.readFileSync(pkgPath, 'utf8');
  const pkg = JSON.parse(pkgOriginal);
  const version = String(pkg.version || '').trim();
  const versionCode = computeVersionCode(version);

  const drifted = [];
  const updated = [];

  // 1. package.json icindeki versionCode alanini SemVer formuluyle esitle
  const nextPkg = pkgOriginal.replace(
    /("versionCode"\s*:\s*)\d+/,
    `$1${versionCode}`
  );
  if (!/"versionCode"\s*:\s*\d+/.test(pkgOriginal)) {
    throw new Error('package.json icinde "versionCode" alani bulunamadi.');
  }
  if (nextPkg !== pkgOriginal) {
    if (checkOnly) {
      drifted.push('package.json');
    } else {
      fs.writeFileSync(pkgPath, nextPkg, 'utf8');
      updated.push('package.json');
    }
  }

  // 2. package-lock.json kok surum alanlarini esitle (varsa)
  const lockPath = path.join(ROOT, 'package-lock.json');
  if (fs.existsSync(lockPath)) {
    const lockOriginal = fs.readFileSync(lockPath, 'utf8');
    const lockObj = JSON.parse(lockOriginal);
    const lockDrifted =
      lockObj.version !== version ||
      (lockObj.packages && lockObj.packages[''] && lockObj.packages[''].version !== version);

    if (lockDrifted) {
      if (checkOnly) {
        drifted.push('package-lock.json');
      } else {
        lockObj.version = version;
        if (lockObj.packages && lockObj.packages['']) {
          lockObj.packages[''].version = version;
        }
        const eol = lockOriginal.includes('\r\n') ? '\r\n' : '\n';
        const serialized = JSON.stringify(lockObj, null, 2).replace(/\n/g, eol) + eol;
        fs.writeFileSync(lockPath, serialized, 'utf8');
        updated.push('package-lock.json');
      }
    }
  }

  // 3. Web ve Android yapilandirma hedefleri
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
      ],
    },
  ];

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

module.exports = { computeVersionCode, syncVersions };
