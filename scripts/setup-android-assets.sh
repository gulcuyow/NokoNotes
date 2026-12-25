#!/usr/bin/env bash
set -euo pipefail

# NokoNotes — Ortak Capacitor Android kurulumu, uygulama ikonu ve acilis ekrani yerlestirme (M-11)
# Her iki GitHub Actions workflow'u (APK & Release AAB) bu tek kaynagi kullanir.

if [ ! -d "android" ]; then
  npx cap add android
fi

npx capacitor-assets generate --android \
  --iconBackgroundColor '#d8e7da' \
  --iconBackgroundColorDark '#1c1b18' \
  --splashBackgroundColor '#d8e7da' \
  --splashBackgroundColorDark '#1c1b18'

if [ -f "android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png" ] || [ -f "android/app/src/main/res/mipmap-hdpi/ic_launcher_foreground.png" ]; then
  rm -f android/app/src/main/res/drawable-v24/ic_launcher_foreground.xml
  rm -f android/app/src/main/res/drawable/ic_launcher_foreground.xml
  mkdir -p android/app/src/main/res/mipmap-anydpi-v26
  BG_REF="@color/ic_launcher_background"
  if [ -f "android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_background.png" ] || [ -f "android/app/src/main/res/mipmap-hdpi/ic_launcher_background.png" ]; then
    BG_REF="@mipmap/ic_launcher_background"
  fi
  cat > android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml << EOF
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="${BG_REF}"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
EOF
  cp android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml
fi

# Tek seferlik cap sync (onceki cift sync kaldirildi)
npx cap sync android
