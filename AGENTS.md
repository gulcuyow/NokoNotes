---
description: NokoNotes proje mimarisi, sıfır jargon iletişim kuralı, etik monetizasyon/Plus yaklaşımı, Clean Code & SOLID ilkeleri ve mentor notları rehberi
---

# NokoNotes — Antigravity Çalışma Rehberi

Bu dosya, **NokoNotes** reposunda çalışan Antigravity (ve diğer AI ajanları) için iletişim tarzını, ürün/gelir modeli yaklaşımını, mühendislik standartlarını ve proje kurallarını tanımlar.

## 0. Proje Sahibiyle İletişim ve Güvenlik Kuralı (Sıfır Jargon)
- Proje sahibi yazılım geliştirici değildir; uygulamayı seninle birlikte ("vibe coding") geliştiriyor.
- **Konuşurken teknik terim kullanma:** `DOM`, `localStorage`, `Promise`, `regex`, `keystore`, `SOLID`, `DRY`, `concurrency`, `CI/CD`, `SHA-256`, `minifyEnabled`, `entitlement`, `adapter` gibi kavramları ham hâliyle yığmak yerine **kullanıcıya yansıyan somut etkiyle** anlat (ör. *"telefonda üstüne güncelleme yapabilmek için"*, *"yeni özellik eklerken eski ekranların bozulmaması için"*).
- **Karar gerektiğinde sade seçenek sun:** Her seçeneğin artısını/eksisini 1 cümleyle yaz ve önerdiğini açıkça belirt.
- **Vibe Coding Emniyet Kemeri:** Birden fazla ekranı veya dosya yapısını etkileyen değişikliklere başlamadan önce neyin değişeceğini 2–3 sade cümleyle özetleyip onay al. Kullanıcı açıkça istemedikçe `git push` yapma veya mevcut veriyi riske atacak yıkıcı işlem çalıştırma.
- **Teknik kalite senin sorumluluğun:** Proje sahibi teknik detay sormasa bile aşağıdaki **Clean Code & SOLID** ve **monetizasyon mimarisi** kurallarını arka planda sessizce ve eksiksiz uygula; koda geçici yama, kopyala-yapıştır blok veya dağınık yapı bırakma.

## 1. Ürün Kimliği, Gizlilik ve Gelir Modeli (Monetizasyon) Yaklaşımı
- **Ürün Ruhu:** Sakin, göz yormayan, çevrimdışı çalışan, mobil öncelikli Web / PWA (`sw.js`, `manifest.json`) + Capacitor Android (`com.cervocraft.nokonotes`, API 36) kişisel defter uygulaması.
- **Sıfır Bağımlılıklı Yalın Web Mimarisi:** Ön yüz saf HTML + CSS + Vanilla JS ile çalışır; kullanıcı açıkça istemedikçe bundler/framework (React, Vite vb.) veya dış ağdan font (Google Fonts vb.) eklenmez.
- **Tercih Edilen Gelir Modeli — Etik Freemium ("NokoNotes Plus"):**
  - Proje sahibi uygulamayı Google Play'de yayınlayıp gelir elde etmeyi hedefliyor.
  - Öncelikli önerilen model: **Reklamsız Freemium + Tek Seferlik "NokoNotes Plus" (veya küçük tema/koleksiyon paketleri)** — Google Play Billing ile, sunucu maliyeti olmadan ve uygulamanın gizlilik/sakinlik ruhunu koruyarak.
  - **Güven Kuralı (Veri Asla Rehin Alınmaz):** Temel görev/takvim, temel alışveriş listesi, temel notlar, aylık bütçe, Gündüz/Gece teması ve JSON yedek alma/geri yükleme her zaman ücretsiz kalır. Mevcut kullanıcıların kayıtlı verileri (ör. önceden eklenmiş listeler/kumbaralar) yeni bir Plus sınırı yüzünden asla gizlenmez veya silinmez; sınırlar yalnızca yeni öğe eklerken nazikçe uygulanır.
  - **Reklam Kuralı (Yalnızca Kullanıcı Açıkça İsterse):** Kendiliğinden reklam SDK'sı (AdMob vb.) ekleme. Proje sahibi açıkça reklam (tercihen yalnızca isteğe bağlı ödüllü video) isterse şu 4 zorunlu uyum adımını hatırlatıp birlikte uygula: (1) `scripts/configure-android-release.js` içindeki `AD_ID` engelini kaldırma, (2) `docs/privacy-policy.html` metnini güncelleme, (3) Google Play Data Safety bildirimi, (4) AB/UK kullanıcıları için yasal rıza (UMP) akışı.
  - Detaylı ücretsiz/premium öneri listesi [docs/mentor-notes/monetization-guide.md](docs/mentor-notes/monetization-guide.md) dosyasındadır. Yeni bir özellik önerirken veya tasarlarken bu rehberle uyumlu ücretsiz/Plus konumlandırmasını baştan düşün.

## 2. Dosya Yapısı ve Yükleme Sırası
[index.html](index.html) içindeki `<script>` sırası global bağımlılık nedeniyle korunmalıdır:
1. `i18n.js` — `APP_BRAND_NAME`, `LANGUAGES` (8 dil), `CURRENCIES`, `THEMES`, `TRANSLATIONS`, `t()`, `detectBrowserLanguage()`, `yuzdeFormatla()`
2. `brand.js` — CervoCraft bağımsız stüdyo marka sabitleri (`CERVOCRAFT_BRAND`, `CERVOCRAFT_PALETTE`, `CERVOCRAFT_ASSETS`)
3. `themes.js` — 42 temalık katalog (`THEME_GROUPS`, `EXTRA_THEME_CATALOG`) ve kontrast/pigment motoru (`dinamikTemaUygula`, `temaKoyuMu`)
4. `entitlements.js` — Merkezi `PLUS_ENABLED`, `FEATURE_CATALOG`, `FREE_LIMITS` ve `BillingAdapter` katmanı
5. `budget-lock.js` — 4 haneli PIN + kurtarma sorusu özetleme ve 5 yanlış deneme bekleme kilidi
6. `dialogs.js` — Promise tabanlı pastel dialog motoru (çakışma korumalı) ve OCP `MODAL_CLOSERS` pencere kapatıcı (`modalKapaticiKaydet`, `acikModaliKapat`, `herhangiBirModalAcikMi`)
7. `reminders.js` — Takvim saat/tekrarlama ve `@capacitor/local-notifications` bildirim motoru
8. `shopping-smart.js` — `SHOPPING_CATEGORIES`, `COMMON_GROCERY_SUGGESTIONS`, `temizleUrunAdi()`, `detectShoppingCategory()`, `getCategoryMeta()`
9. `budget.js` — Bütçe, taksit, sabit gider, birikim kumbarası, şema doğrulama (`butceVerisiniDogrula`) ve aylık özet matematiği (`hesaplaAyOzeti`)
10. `storage.js` — `STORAGE_KEY`, yerel kalıcılık (`verileriYukle`, `verileriKaydet`), öğe bazlı şema temizliği (`veriyiNormalizeEt`), pano kopyalama (`panoyaKopyala`) ve dosya indirme/paylaşım (`dosyaIndirVeyaPaylas`)
11. `reorder.js` — Dokunmatik/fare destekli sürükle-bırak sıralama yardımcısı (`dizideTasi`, `surukleSiralaBagla`)
12. `splash-audio.js` — Açılış animasyonu ve Web Audio organik ses motoru (`acilisAnimasyonunuOynat`)
13. `app.js` — Ana `state`, sekmeler, modallar, yedekleme/CSV, mobil arka plan yaşam döngüsü ve Capacitor geri tuşu

Yardımcı ve derleme dosyaları:
- `docs/walkthrough_master.md` — NokoNotes ana mimari özeti, veri şeması ve doğrulama rehberi.
- `docs/cervocraft-standard.md` — CervoCraft kardeş projeleri ortak mimari, marka, SemVer, Android 16, iOS ve CI/CD çatısı.
- `scripts/sync-version.js` — `package.json` (`version`, `versionCode`) üzerinden tüm dosyalara tek kaynak sürüm senkronu (`npm run version:sync` / `version:check`).
- `scripts/prepare-web.js` — Sürüm tutarlılığını doğrular ve web dosyalarını `www/` içine kopyalar. Yeni bir web dosyası/asset eklenirse buraya (ve PWA önbelleği için `sw.js` içine) eklenmelidir.
- `scripts/setup-android-assets.sh` — APK ve Release AAB hatlarının ortak Capacitor + ikon/açılış ekranı kurulum scripti (tek `cap sync`).
- `scripts/configure-android-release.js` — Android API 36, `versionCode`/`versionName`, `testOnly=false`, ProGuard, `< 600dp` dikey kilit ve izin denetimi.
- `scripts/configure-ios.js` & `ios-templates/PrivacyInfo.xcprivacy` — Turnkey iOS `Info.plist` (8 dil, iPhone dikey / iPad serbest), `project.pbxproj` sürüm/imza ve Apple gizlilik bildirimi yapılandırıcısı.
- `.github/workflows/build-android-apk.yml`, `build-android-release.yml` ve `ios-build.yml` — Android APK/AAB (`npm ci` + `npm test` kapılı) ve manuel tetiklemeli sıfır maliyetli iOS Simulator / TestFlight derleme hatları.

## 3. Clean Code & SOLID Tasarım Disiplini (Zorunlu)
Kod tabanı büyüdükçe yeni özellik (veya Plus özelliği) eklerken eski çalışan yerleri bozmamak için tüm değişikliklerde şu ilkelere uy:

- **Tek Sorumluluk (Single Responsibility — SRP):**
  - Her fonksiyon tek ve net bir iş yapsın; 50+ satırlık "her şeyi yapan" dev fonksiyonlar yazma.
  - **Saf iş mantığını** (bütçe hesapları, taksit bölme, veri doğrulama/normalizasyon, reyon tahmini, paylaşım/CSV metni üretimi, Plus erişim kuralları) **DOM çiziminden ve `localStorage` yazımından ayrı** tut.
  - `app.js` (2.600+ satır) ve `budget.js` (1.800+ satır) zaten yeterince büyük; yeni bağımsız alt özellikler eklerken (ör. `entitlements.js`, uygulama kilidi, yıllık raporlar, hatırlatıcılar) bu dosyaları rastgele şişirmek yerine küçük, tek sorumlu script dosyaları olarak ayır (`index.html`, `prepare-web.js` ve `sw.js` güncelleyerek).
- **Genişlemeye Açık, Değişikliğe Kapalı (Open/Closed — OCP):**
  - Yeni tema, dil, bütçe kategorisi, alışveriş reyonu, modal veya Plus özelliği eklerken dağınık `if/else` zincirleri kurma; yapılandırma tablolarını (`THEMES`, `LANGUAGES`, `EXPENSE_CATEGORIES`, `SHOPPING_CATEGORIES`, merkezi `FEATURE_CATALOG`) veya genel seçicileri (`.modal-backdrop`) kullan.
- **Tekrarsızlık (DRY) ve Tek Doğruluk Kaynağı (Single Source of Truth):**
  - Aynı kodu iki yere kopyalama (ör. iki GitHub Actions workflow'undaki ortak Android kurulum adımları, `Escape` ve `backButton` kapatma mantığı, JSON/CSV paylaşım-indirme akışı, pano kopyalama). Tek ortak yardımcı fonksiyon veya script kullan.
  - Sürüm numarası, `maxlength` sınırları, ücretsiz/Plus limitleri ve modal durumları gibi değerleri birden fazla yerde çelişecek şekilde kopyalama.
- **Arayüz/Sözleşme Netliği ve Bağımlılık Tersine Çevirme (ISP & DIP):**
  - Fonksiyonlar tüm global `state`'i gizlice kurcalamak yerine ihtiyaç duyduğu veriyi parametre olarak alsın (ör. `detectShoppingCategory(itemName, locale)`, `veriyiNormalizeEt(raw)`).
  - **Ödeme / Özellik Kapısı İzolasyonu:** Premium kontrolleri doğrudan ödeme eklentisine bağlama. Arayüz yalnızca merkezi bir `entitlements` katmanına (`isFeatureUnlocked(featureId)`, `getFeatureLimit(limitKey)`) sorsun; Google Play Billing / RevenueCat bağlantısı ayrı bir adaptör arkasında kalsın. Böylece web önizleme ve test ortamında sorunsuz çalışır.
  - Ortak bir yardımcı (ör. diyalog motoru) farklı senaryoları zorlamamalı; 2 seçenekli onay ile 3 seçenekli karar (taksit silme) ayrı ve net sözleşmeyle çalışmalıdır.
- **Temiz Kod & Boy Scout Kuralı:**
  - Anlamlı fonksiyon/değişken adları kullan, sihirli sayıları sabit olarak adlandır, erken dönüş (`early return`) ile iç içe `if` derinliğini azalt.
  - Dokunduğun alanda kullanılmayan ölü kod, eski yorum veya çelişkili sınıf adı bırakma.

## 4. Zorunlu Proje Güvenlik & Kalite Kuralları

### A. Çoklu Dil (i18n) Eşitliği
- Desteklenen **8 dil** (`tr`, `en`, `en-GB`, `it`, `de`, `fr`, `es`, `ja`) her zaman **%100 anahtar eşitliğinde** tutulmalıdır.
- Yeni bir arayüz metni veya Plus tanıtım metni eklendiğinde `TRANSLATIONS` içinde tüm diller güncellenmelidir (`en-GB`, `en` üzerine yalnızca UK farklarını uygular).
- Kullanıcı girdisi normalizasyonunda `"tr-TR"` sabit olarak yazılmaz; aktif dil locale'i (`aktifLocale()`) veya dile bağımsız normalizasyon kullanılmalıdır.

### B. Veri Güvenliği ve Geriye Uyumluluk
- Tüm kullanıcı verileri tek `localStorage` anahtarında saklanır: `STORAGE_KEY = "listele_beni_veriler_v1"`.
- Veri şeması değişirse `verileriYukle()` / `butceVerisiniDogrula()` içinde eski kayıtları bozmayan güvenli migration eklenmelidir.
- Yedek geri yükleme (`importBackupFile`) işlemlerinde veri önce bellekte doğrulanıp normalize edilmeli, geçersizse mevcut `localStorage` kaydına dokunulmamalıdır.

### C. Modal, Erişilebilirlik ve Android Geri Tuşu Sözleşmesi
- Tüm modallar `.modal-backdrop` ve `hidden` özelliği ile yönetilir; kapatma butonları `.icon-btn` sınıfını kullanır.
- `herhangiBirModalAcikMi()`, `Escape` tuşu ve Capacitor `backButton` akışı ortak kapatma mantığıyla tek kaynaktan çalışmalı; Promise tabanlı diyaloglar her kapatma yolunda mutlaka çözülmelidir.
- Yıkıcı işlemlerde (ör. taksit silme) kullanıcıya her zaman güvenli bir **"Vazgeç / Hiçbirini Silme"** seçeneği bırakılmalıdır.

### D. Sürüm Güncelleme & CI/CD Kuralları
- Sürüm yükseltilirken yalnızca `package.json` içindeki `version` (`X.Y.Z`) güncellenir ve `npm run version:sync` çalıştırılır (`versionCode` deterministik `major×10000 + minor×100 + patch` formülüyle otomatik hesaplanır; `package.json`, `package-lock.json`, `app.js`, `sw.js`, `index.html`, `scripts/configure-android-release.js` tek komutta eşitlenir; `npm run prepare:web` ve `npm test` kaymaları anında yakalar).
- Release imzalama secret'ları standart 4'lüdür (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) ve `v*` tag push'unda veya manuel `build-android-release.yml` tetiklemesinde tek merkezi `build-android-apk.yml` üzerinden imzalı `.apk` + `.aab` üretilip doğrulanır.
- GitHub Actions workflow'larında secret değerleri asla doğrudan `run:` satırına `${{ secrets.* }}` olarak gömülmez, `env:` üzerinden okunur; derleme işi `permissions: contents: read` ve `timeout-minutes` ile çalışır; çıktı APK/AAB mutlaka imza doğrulamasından geçirilir.

### E. Değişiklik Sonrası Doğrulama
- Her mantıksal değişiklikten sonra `npm test` ve `npm run version:check` çalıştırılmalıdır (tüm JS sözdizimi, 8 dil `i18n` eşitliği, sürüm senkronu, bütçe/dialog/depolama ve CI güvenlik testlerini < 1 sn içinde doğrular).

## 5. Mentor Notları ile Çalışma Protokolü
- Mentor inceleme notları `docs/mentor-notes/` altında tutulur:
  - [docs/mentor-notes/README.md](docs/mentor-notes/README.md) — Proje sahibi için sade, jargonsuz özet ve hazır istemler.
  - [docs/mentor-notes/monetization-guide.md](docs/mentor-notes/monetization-guide.md) — Gelir modeli, ücretsiz/Plus ayrımı ve Google Play strateji rehberi.
  - [docs/mentor-notes/agent-playbook.md](docs/mentor-notes/agent-playbook.md) — `M-01` .. `M-17` kodlu teknik görev detayları, SOLID/Clean Code kriterleri ve durum tablosu.
  - [docs/mentor-notes/mentor-reply-v2.4.0.md](docs/mentor-notes/mentor-reply-v2.4.0.md) — `v2.4.0` inceleme yanıtı, 3 soruya mentor kararları ve `A-01`..`A-06` / `B-01`..`B-06` backend bugfix & sadeleştirme listesi.
- Kullanıcı bir mentor maddesi üzerinde çalışmak istediğinde (ör. *"M-03'ü yapalım"*):
  1. Önce `docs/mentor-notes/agent-playbook.md` içindeki ilgili maddeyi oku.
  2. Kullanıcıya teknik terim kullanmadan 2–3 cümleyle neyin iyileşeceğini anlat.
  3. Mevcut ürün sadeliğini bozmadan, Clean Code & SOLID kurallarına uygun en yalın çözümü uygula.
  4. Doğrulama komutlarını çalıştır; tamamlandığında hem `agent-playbook.md` hem `README.md` içindeki ilgili maddeyi `[x]` olarak işaretle.
  5. Kullanıcı açıkça istemedikçe diğer mentor maddelerine kendiliğinden dokunma.
