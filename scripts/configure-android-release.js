const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const versionName = pkg.version || '2.3.0';
const versionCode = Number(pkg.versionCode) || 8;
const shouldConfigureReleaseSigning =
  Boolean(process.env.KEYSTORE_PATH) || process.env.CONFIGURE_RELEASE_SIGNING === 'true';

const androidDir = path.join(ROOT, 'android');
if (!fs.existsSync(androidDir)) {
  throw new Error('android/ klasoru bulunamadi. Once "npx cap add android" calistirin.');
}

// 1. variables.gradle — Google Play 2026 zorunlu Android 16 (API 36) kontrolu
const varsPath = path.join(androidDir, 'variables.gradle');
if (fs.existsSync(varsPath)) {
  let vars = fs.readFileSync(varsPath, 'utf8');
  vars = vars.replace(/minSdkVersion\s*=\s*\d+/g, 'minSdkVersion = 24');
  vars = vars.replace(/compileSdkVersion\s*=\s*\d+/g, 'compileSdkVersion = 36');
  vars = vars.replace(/targetSdkVersion\s*=\s*\d+/g, 'targetSdkVersion = 36');
  fs.writeFileSync(varsPath, vars, 'utf8');
  console.log('variables.gradle -> minSdk=24, compileSdk=36, targetSdk=36');
}

// 1b. gradle.properties — testOnly bayragini acikca kapat (Android 13+ / Samsung One UI APK kurulum uyumlulugu)
const gradlePropsPath = path.join(androidDir, 'gradle.properties');
if (fs.existsSync(gradlePropsPath)) {
  let props = fs.readFileSync(gradlePropsPath, 'utf8');
  if (!props.includes('android.injected.testOnly')) {
    props = props.trimEnd() + '\nandroid.injected.testOnly=false\n';
    fs.writeFileSync(gradlePropsPath, props, 'utf8');
  }
  console.log('gradle.properties -> android.injected.testOnly=false dogrulandi');
}

// 2. android/app/build.gradle — versionCode, versionName ve evrensel v1+v2+v3 imza uyumlulugu
const appGradlePath = path.join(androidDir, 'app', 'build.gradle');
if (fs.existsSync(appGradlePath)) {
  let gradle = fs.readFileSync(appGradlePath, 'utf8');
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${versionName}"`);

  if (!gradle.includes('enableV1Signing')) {
    const releaseSigningPart = shouldConfigureReleaseSigning
      ? `
        release {
            def ksPath = System.getenv("KEYSTORE_PATH")
            if (ksPath) {
                storeFile file(ksPath)
                storePassword System.getenv("KEYSTORE_PASSWORD")
                keyAlias System.getenv("KEY_ALIAS")
                keyPassword System.getenv("KEY_PASSWORD")
                enableV1Signing = true
                enableV2Signing = true
                enableV3Signing = true
            }
        }`
      : '';

    const signingBlock = `
    signingConfigs {
        debug {
            enableV1Signing = true
            enableV2Signing = true
            enableV3Signing = true
        }${releaseSigningPart}
    }
    buildTypes {`;
    gradle = gradle.replace(/buildTypes\s*\{/, signingBlock);

    if (shouldConfigureReleaseSigning) {
      gradle = gradle.replace(
        /(buildTypes\s*\{[\s\S]*?release\s*\{)/,
        `$1\n            if (System.getenv("KEYSTORE_PATH")) {\n                signingConfig signingConfigs.release\n            }`
      );
    }
  }

  fs.writeFileSync(appGradlePath, gradle, 'utf8');
  console.log(
    `app/build.gradle -> versionCode=${versionCode}, versionName=${versionName}, v1+v2+v3 imza aktif, releaseSigning=${shouldConfigureReleaseSigning}`
  );
}

// 3. proguard-rules.pro — Capacitor pluginleri icin guvenli R8/ProGuard kurallari
const proguardPath = path.join(androidDir, 'app', 'proguard-rules.pro');
const capKeepRules = `
# NokoNotes — Capacitor WebView ve eklenti koruma kurallari
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.** { *; }
-keepclassmembers class * {
    @com.getcapacitor.PluginMethod <methods>;
}
`;
if (fs.existsSync(proguardPath)) {
  const existing = fs.readFileSync(proguardPath, 'utf8');
  if (!existing.includes('com.getcapacitor.**')) {
    fs.writeFileSync(proguardPath, existing + capKeepRules, 'utf8');
  }
  console.log('proguard-rules.pro -> Capacitor koruma kurallari dogrulandi');
}

// 4. AndroidManifest.xml — Izin, AD_ID ve android:exported guvenlik denetimi
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');

  if (!manifest.includes('xmlns:tools=')) {
    manifest = manifest.replace(
      /<manifest(\s)/,
      '<manifest xmlns:tools="http://schemas.android.com/tools"$1'
    );
  }

  // Android 13+ yerel takvim hatirlatmalari icin bildirim ve yeniden baslatma izinlerini koru
  if (!manifest.includes('android.permission.POST_NOTIFICATIONS')) {
    manifest = manifest.replace(
      '</manifest>',
      '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n</manifest>'
    );
  }
  if (!manifest.includes('android.permission.RECEIVE_BOOT_COMPLETED')) {
    manifest = manifest.replace(
      '</manifest>',
      '    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />\n</manifest>'
    );
  }

  // Reklam SDK'si kullanmadigimiz icin AD_ID iznini acikca engelle
  if (!manifest.includes('com.google.android.gms.permission.AD_ID')) {
    manifest = manifest.replace(
      '</manifest>',
      '    <uses-permission android:name="com.google.android.gms.permission.AD_ID" tools:node="remove" />\n</manifest>'
    );
  }

  // Tehlikeli / gereksiz izinlerin bulunmadigini dogrula
  const yasakliIzinler = [
    'android.permission.CAMERA',
    'android.permission.ACCESS_FINE_LOCATION',
    'android.permission.ACCESS_COARSE_LOCATION',
    'android.permission.READ_CONTACTS',
    'android.permission.RECORD_AUDIO',
    'android.permission.READ_EXTERNAL_STORAGE',
    'android.permission.WRITE_EXTERNAL_STORAGE',
  ];
  const bulunanYasakli = yasakliIzinler.filter((p) => manifest.includes(p));
  if (bulunanYasakli.length > 0) {
    throw new Error(`Gereksiz izin tespit edildi: ${bulunanYasakli.join(', ')}`);
  }

  if (!manifest.includes('android:exported="true"')) {
    throw new Error('MainActivity uzerinde android:exported="true" bulunamadi!');
  }

  fs.writeFileSync(manifestPath, manifest, 'utf8');
  console.log('AndroidManifest.xml -> 0 gereksiz izin, AD_ID engelli, android:exported dogrulandi');
}
