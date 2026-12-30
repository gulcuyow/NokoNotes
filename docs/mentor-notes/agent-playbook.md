# NokoNotes — Antigravity Teknik Görev Rehberi (Mentor Playbook)

Bu dosya, [README.md](README.md) içindeki mentor önerilerinin teknik karşılığını, dosya/satır referanslarını, **Clean Code & SOLID** kriterlerini ve kabul koşullarını içerir. `v2.4.0` sonrası eklenen backend bugfix (`A-01` – `A-06`) ve sadeleştirme (`B-01` – `B-06`) maddeleri için [mentor-reply-v2.4.0.md](mentor-reply-v2.4.0.md) dosyasına bak.

> **Önemli İletişim ve Çalışma Kuralı:**  
> 1. Proje sahibi yazılım geliştirici değildir; kullanıcıya açıklamaları teknik jargon kullanmadan, sade günlük Türkçe ve kullanıcı etkisi odağıyla yap.  
> 2. Kullanıcı açıkça istemedikçe maddeleri topluca değil, yalnızca seçilen kod(lar) üzerinden uygula ve `git push` yapma.  
> 3. Her uygulamada `AGENTS.md` içindeki **Clean Code & SOLID** ilkelerini koru; geçici yama veya kopyala-yapıştır blok bırakma.  
> 4. Tamamlanan her maddeyi hem aşağıdaki tabloda hem `README.md` içinde `[x]` olarak işaretle.

---

## Durum Özeti

| Kod | Öncelik | Başlık | Ana Dosyalar | Durum |
| --- | --- | --- | --- | --- |
| `M-01` | 🔴 Öncelik 1 | Gizlilik politikasındaki taslak e-posta notunu temizle | `docs/privacy-policy.html` | `[x]` Tamamlandı |
| `M-02` | 🔴 Öncelik 1 | CI debug APK için sabit keystore desteği (üstüne güncelleme) | `.github/workflows/build-android-apk.yml` | `[x]` Tamamlandı |
| `M-03` | 🔴 Öncelik 1 | Android geri tuşu modal kapatma & bütçe geri dönüşü | `app.js`, `index.html` | `[x]` Tamamlandı |
| `M-04` | 🔴 Öncelik 1 | Taksitli işlem silmede 3 seçenekli güvenli diyalog | `budget.js`, `app.js`, `index.html`, `i18n.js` | `[x]` Tamamlandı |
| `M-05` | 🔴 Öncelik 1 | Yedekten geri yüklemede önce bellek içi doğrulama | `app.js` | `[x]` Tamamlandı |
| `M-06` | 🔴 Öncelik 1 | Release AAB workflow güvenliği, secret kontrolü ve imza doğrulaması | `.github/workflows/build-android-release.yml`, `scripts/configure-android-release.js` | `[x]` Tamamlandı |
| `M-07` | 🟡 Öncelik 2 | `detectShoppingCategory` locale küçük harf düzeltmesi | `shopping-smart.js` | `[x]` Tamamlandı |
| `M-08` | 🟡 Öncelik 2 | `herhangiBirModalAcikMi()` içine `shoppingEditModal` (genel seçici) | `app.js` | `[x]` Tamamlandı |
| `M-09` | 🟡 Öncelik 2 | Bütçe kenar durumları (devir, farklı ay bildirimi, maxlength) | `budget.js`, `index.html`, `i18n.js` | `[x]` Tamamlandı |
| `M-10` | 🟡 Öncelik 2 | 1.49 MB `icon-only.png` yerine hafif favicon/web ikonu | `index.html`, `scripts/prepare-web.js`, `sw.js` | `[x]` Tamamlandı |
| `M-11` | 🟡 Öncelik 2 | CI hızlandırma, dakika tasarrufu, DRY ortak kurulum & kalite kapısı | `.github/workflows/*.yml`, `scripts/setup-android-assets.sh` | `[x]` Tamamlandı |
| `M-12` | 🟢 Öncelik 3 | Tek kaynaktan (`package.json`) sürüm senkronizasyonu | `scripts/sync-version.js`, `package.json`, `app.js`, `sw.js`, `index.html` | `[x]` Tamamlandı |
| `M-13` | 🟢 Öncelik 3 | `package-lock.json` commit + CI'da `npm ci` ve npm cache | `package-lock.json`, `.github/workflows/*.yml` | `[x]` Tamamlandı |
| `M-14` | 🟢 Öncelik 3 | `ekraniGuncelle()` hedefli/kısmi yeniden çizim | `app.js`, `budget.js` | `[x]` Tamamlandı |
| `M-15` | 🟢 Öncelik 3 | Ölü kod temizliği + sıfır bağımlılıklı `node --test` kontrolü | `i18n.js`, `tests/` | `[x]` Tamamlandı |
| `M-16` | 🟢 Öncelik 3 | Kademeli Clean Code & SOLID mimari sadeleştirme (`dialogs.js`, `storage.js`, `splash-audio.js`) | `dialogs.js`, `storage.js`, `splash-audio.js`, `app.js`, `budget.js`, `index.html`, `scripts/prepare-web.js`, `sw.js` | `[x]` Tamamlandı |
| `M-17` | 🟢 Öncelik 3 | "NokoNotes Plus" özellik kapısı (`FEATURE_CATALOG` + `BillingAdapter` — SOLID) | yeni `entitlements.js`, `index.html`, `i18n.js`, `scripts/prepare-web.js`, `sw.js` | `[x]` Tamamlandı |

---

## Görev Detayları ve Kabul Kriterleri

### `M-01` — Gizlilik Politikasındaki Taslak Notunu Temizle
- **Konum:** `docs/privacy-policy.html` (satır 118 ve 149)
- **Sorun:** HTML içinde `*(yayın öncesi kendi iletişim e-postanızla güncelleyin)*` ve İngilizce karşılığı düz metin olarak görünüyor.
- **Önerilen Yaklaşım:** Kullanıcıdan gerçek geliştirici destek e-posta adresini sade bir soruyla iste; hem `#policy-tr` hem `#policy-en` bölümünde güncelleyip taslak notlarını kaldır.
- **Kabul Kriteri:** Dosyada yer tutucu/taslak metni kalmaz; iki dilde de geçerli e-posta görünür.

### `M-02` — CI Debug APK İçin Sabit Keystore Desteği
- **Konum:** `.github/workflows/build-android-apk.yml` (satır 76–115)
- **Sorun:** Temiz GitHub runner'ında hem `./gradlew assembleDebug` (otomatik `~/.android/debug.keystore`) hem `apksigner` fallback bloğu (`${RUNNER_TEMP}/nokonotes-debug.keystore`) her koşuda yeni bir sertifika üretiyor. Farklı sertifika nedeniyle telefonda mevcut kurulumun üstüne güncelleme yapılamıyor (`INSTALL_FAILED_UPDATE_INCOMPATIBLE`), silip kurmak yerel veriyi siliyor.
- **Önerilen Yaklaşım:**
  - Opsiyonel `DEBUG_KEYSTORE_BASE64` secret'ını `env:` üzerinden destekle. Secret tanımlıysa `tr -d '\r\n ' | base64 -d` ile decode edip doğrudan sabit anahtarla (v1+v2+v3) imzala ve iş bitiminde `trap 'rm -f ...' EXIT` ile temizle.
  - Secret yoksa mevcut fallback çalışmaya devam etsin ama log'a tek satırlık uyarı yazsın.
  - Not: `configure-android-release.js` `minSdkVersion = 24` ayarlıyor, `apksigner` `--min-sdk-version 21` kullanıyor; v1+v2+v3 uyumluluğunu koruyorsan bunu bilinçli yorumla belgele ve son doğrulamada `apksigner verify` başarısız olursa adımı kesin durdur.
  - Kullanıcıya GitHub Secrets ekleme adımlarını adım adım, jargonsuz açıkla.
- **Kabul Kriteri:** Aynı secret ile art arda üretilen iki APK birebir aynı SHA-256 sertifika parmak izine sahip olur ve Android cihazda veri silmeden üstüne kurulur.

### `M-03` — Android Geri Tuşu Modal Kapatma ve Bütçe Geri Dönüşü
- **Konum:** `app.js` (satır 2116–2131 ve 2447–2465)
- **Sorun:**
  1. `backButton` dinleyicisi `.icon-close-btn, .ghost-btn` arıyor; ancak tüm modallardaki kapatma butonları `.icon-btn` sınıfında. Bu nedenle her zaman `acikModal.hidden = true` yedek yoluna düşüyor.
  2. `dialog-modal` bu şekilde gizlendiğinde `activeDialogResolver` hiç çözülmüyor (Promise askıda kalıyor). Diğer modallarda düzenleme state'leri (`editingNoteId`, `editingListId`, `editingShoppingItemId`, `budgetUI.editingTxId`) temizlenmiyor.
  3. Bütçe ay detayındayken (`budgetUI.selectedMonthKey`) geri tuşu "← Aylar" görünümüne dönmek yerine uygulamadan çıkıyor.
- **Önerilen Yaklaşım (DRY + SRP):**
  - `Escape` ve Capacitor `backButton` için tek ortak `acikModaliKapat()` fonksiyonu yaz (öncelik en üstteki `dialogModal`, ardından diğer açık modalın kendi `*PenceresiniKapat()` fonksiyonu).
  - Açık modal yoksa ve `state.activeTab === "budget" && budgetUI.selectedMonthKey` ise ay detayından aylar görünümüne dön.
- **Kabul Kriteri:** Tüm modallarda `backButton` ve `Escape` aynı temiz kapatma akışını çalıştırır; `pastelConfirm`/`pastelPrompt` geri tuşuyla `false`/`null` döndürerek çözülür; Bütçe detayından geri tuşu aylar listesine döner.

### `M-04` — Taksitli İşlem Silmede 3 Seçenekli Güvenli Diyalog
- **Konum:** `budget.js` (`islemSil`, satır 1165–1185), `app.js` (dialog motoru), `index.html` (`#dialog-modal`), `i18n.js`
- **Sorun:** `pastelConfirm` yalnızca `true`/`false` döndürdüğü için kullanıcı `Vazgeç`, `✕` veya `ESC` yaptığında dahi `else` dalı çalışıp tek taksiti siliyor.
- **Önerilen Yaklaşım (ISP / Temiz Sözleşme):**
  - Dialog motoruna temiz bir 3 seçenekli yardımcı (`pastelChoice`) ekle: `"all"` (Tüm taksitleri sil), `"single"` (Sadece bu ayı sil), `null` (Vazgeç / `✕` / `ESC` → hiçbir şey silme).
  - Yeni buton metinlerini 8 dilin tamamına (`i18n.js`) ekle.
- **Kabul Kriteri:** `Vazgeç`, `✕` veya `ESC` ile kapatıldığında `state.data.budget.transactions` hiç değişmez; 8 dilde anahtar eşitliği %100 korunur.

### `M-05` — Yedekten Geri Yüklemede Önce Bellek İçi Doğrulama
- **Konum:** `app.js` (`verileriYukle`, satır 352–432; `importBackupFile`, satır 2394–2428)
- **Sorun:** `importBackupFile`, `localStorage.setItem(STORAGE_KEY, JSON.stringify(kaynak))` çağrısını doğrulama/normalizasyon öncesi yapıyor.
- **Önerilen Yaklaşım (SRP):**
  - `verileriYukle()` içindeki normalize/migration mantığını saf, yan etkisiz bir `veriyiNormalizeEt(cozulmus)` fonksiyonuna ayır.
  - `importBackupFile` önce bellek içinde `veriyiNormalizeEt(kaynak)` ile doğrulasın, kullanıcı onayladıktan sonra `state.data = temizVeri; verileriKaydet();` ile güvenli yazsın.
  - `verileriKaydet()` içinde `QuotaExceededError` oluşursa sessiz kalmak yerine kullanıcıya anlaşılır (8 dilde) bir uyarı göster.
- **Kabul Kriteri:** Bozuk veya eksik JSON seçildiğinde mevcut `localStorage` kaydı hiç değişmez.

### `M-06` — Release AAB Workflow Güvenliği, Secret Kontrolü ve İmza Doğrulaması
- **Konum:** `.github/workflows/build-android-release.yml` (satır 25–31, 78–102) ve `scripts/configure-android-release.js` (satır 43–103)
- **Sorunlar:**
  1. Başlangıç kontrolü sadece `KEYSTORE_BASE64`'e bakıyor; `KEYSTORE_PASSWORD`, `KEY_ALIAS` veya `KEY_PASSWORD` eksikse 4–5 dakika boşa derleyip en sonda başarısız oluyor.
  2. `if [ -z "${{ secrets.KEYSTORE_BASE64 }}" ]` doğrudan `run:` içine gömülmüş (`env:` üzerinden okunmalı).
  3. `echo "$KEYSTORE_BASE64" | base64 -d` kopyala-yapıştır satır sonu/boşlukta (`\r\n`) kırılgan.
  4. `./gradlew bundleRelease` hata verirse geçici `${RUNNER_TEMP}/nokonotes-upload.jks` silinmeden kalıyor (`trap` yok).
  5. Çıktı `nokonotes-release.aab` için hiçbir imza doğrulaması yok — `configure-android-release.js` regex'i bir gün `build.gradle` değişikliğine takılırsa sessizce imzasız AAB üretilebilir.
  6. Not: `configure-android-release.js` `proguard-rules.pro` ekliyor ancak `build.gradle` içinde `minifyEnabled` varsayılan `false` kalıyor; bu bilinçli tercihse yorumla netleştirilmeli (Play Console mapping uyarısı sürpriz olmasın).
- **Önerilen Yaklaşım:**
  - En başta tek bir `env:` tabanlı adım ile 4 secret'ın tamamını (`KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) doğrula.
  - Decode işlemini `printf '%s' "$KEYSTORE_BASE64" | tr -d '\r\n ' | base64 -d > "${RUNNER_TEMP}/nokonotes-upload.jks"` ve `trap 'rm -f "${RUNNER_TEMP}/nokonotes-upload.jks"' EXIT` ile yap.
  - `bundleRelease` sonrası `jarsigner -verify -verbose -certs nokonotes-release.aab` ile AAB'nin gerçekten upload key ile imzalandığını doğrula ve `aapt2` / manifest özetini logla.
- **Kabul Kriteri:** Eksik herhangi bir secret ilk 10 saniyede yakalanır; secret'lar yalnızca `env:` üzerinden okunur; imzasız AAB durumunda workflow mutlaka hata verir.

### `M-07` — `detectShoppingCategory` Locale Küçük Harf Düzeltmesi
- **Konum:** `shopping-smart.js` (satır 211)
- **Sorun:** `temizleUrunAdi(itemName).toLocaleLowerCase("tr-TR")` sabit Türkçe kuralı uyguladığı için İngilizce/İtalyanca gibi dillerde büyük `I` → `ı` dönüşümü gerçekleşiyor (`"ICE TEA"` → `"ıce tea"`, `"INSALATA"` → `"ınsalata"`).
- **Önerilen Yaklaşım (DIP / Saf Fonksiyon):** `detectShoppingCategory(itemName, locale)` fonksiyonunu global duruma bağımlı kılmadan opsiyonel `locale` parametresiyle çalıştır; hem verilen `locale` hem standart `.toLowerCase()` ile eşleşmeyi güvenli yap.
- **Kabul Kriteri:** `"Ispanak"` (`tr` → `produce`), `"ICE TEA"` (`en` → `drinks`), `"INSALATA"` (`it` → `produce`) doğru reyonlara atanır.

### `M-08` — `herhangiBirModalAcikMi()` Eksik Modal Düzeltmesi
- **Konum:** `app.js` (satır 285–297)
- **Sorun:** `shoppingEditModal` kontrol edilmiyor; açıkken yatay swipe sekmeyi değiştirebiliyor.
- **Önerilen Yaklaşım (OCP):** Elle modal ID listesi tutmak yerine doğrudan `Boolean(document.querySelector(".modal-backdrop:not([hidden])"))` döndür; yeni eklenecek modallar da sıfır ek kodla kapsansın.
- **Kabul Kriteri:** Herhangi bir modal (özellikle `shoppingEditModal`) açıkken yatay kaydırma sekme değiştirmez.

### `M-09` — Bütçe Kenar Durumları
- **Konum:** `budget.js` (`islemEkle` satır 1086–1088, `sonrakiAyaDevret` satır 1232–1274), `index.html` (satır 448 & 868)
- **Sorunlar & Öneriler:**
  1. `sonrakiAyaDevret()`: Girilen tutar `s.cashInHand` değerini aşarsa kullanıcıyı uyar; oluşturulan `carryover` işlemine `carryoverFromMonth` ekleyerek bu işlem silindiğinde kaynak ayın `savedOut` değerini tutarlı düşür (eski kayıtlarla geriye uyumlu).
  2. `islemEkle()`: `monthKey !== budgetUI.selectedMonthKey` ise kaydın hangi aya eklendiğini kısa, sakin bir bilgi mesajıyla bildir (8 dilde).
  3. `#tx-note-input` (`maxlength="80"`) ve `#edit-tx-note` (`maxlength="60"`) sınırlarını 80 olarak eşitle.
- **Kabul Kriteri:** 75 karakterlik bütçe notu düzenlenirken kırpılmaz; devir silme ve farklı ay tarihli işlem akışlarında şaşırtıcı sessiz durum oluşmaz.

### `M-10` — 1.49 MB Favicon / Web Paketi Yükünü Küçült
- **Konum:** `index.html` (satır 12), `scripts/prepare-web.js` (satır 29–33), `sw.js` (satır 14)
- **Sorun:** `assets/icon-only.png` (1.49 MB) hem favicon olarak kullanılıyor hem Android `www/assets/` paketine ve PWA önbelleğine kopyalanıyor. `assets/icon-192.png` yalnızca 56 KB.
- **Önerilen Yaklaşım:** `index.html` favicon'unu `assets/icon-192.png` yap, `prepare-web.js` içinde `icon-192.png` kopyala ve `sw.js` içindeki `APP_ASSETS`'ten `assets/icon-only.png` satırını çıkar. (`assets/icon-only.png` dosyası `capacitor-assets` için repoda korunmalıdır.)
- **Kabul Kriteri:** `www/` boyutu ~1.45 MB küçülür; sekme ve PWA ikonları sorunsuz görünür; Android ikon üretimi etkilenmez.

### `M-11` — CI Hızlandırma, Dakika Tasarrufu, DRY Ortak Kurulum & Kalite Kapısı
- **Konum:** `.github/workflows/build-android-apk.yml`, `.github/workflows/build-android-release.yml`, yeni ortak script (ör. `scripts/setup-android-assets.js` veya `.sh`)
- **Sorunlar:**
  1. `build-android-apk.yml` üzerinde `paths-ignore` yok — `docs/**`, `AGENTS.md`, `*.md` değişikliklerinde bile 5 dk Android derlemesi çalışıp private repo dakikasını tüketiyor.
  2. `concurrency` (`cancel-in-progress: true`) yok — peş peşe push'lar paralel derleme yığıyor.
  3. Gradle cache yok — her koşuda tüm Android/Gradle bağımlılıkları sıfırdan iniyor.
  4. `npx cap sync android` iki workflow'da da gereksiz yere 2 kez çalışıyor (`cap add` → `capacitor-assets` → tek `cap sync` yeterli).
  5. İki workflow'un ilk ~70 satırı (adaptive icon XML yaması, renk kodları `#d8e7da` vb.) birebir kopya (DRY ihlali).
  6. `permissions: contents: read` ve `timeout-minutes: 25` tanımlı değil.
  7. Derleme öncesi hızlı kalite kapısı (`node --check` + 8 dil `i18n` kontrolü) yok; ayrıca artifact adlarında sürüm etiketi (`nokonotes-v2.0.2.apk`) bulunmuyor.
- **Önerilen Yaklaşım (DRY + Hız + Güvenlik):**
  - `build-android-apk.yml` `on.push` içine `paths-ignore: ['docs/**', 'AGENTS.md', '**.md']` ve `concurrency: { group: 'android-apk-${{ github.ref }}', cancel-in-progress: true }` ekle.
  - Her iki workflow'a `permissions: { contents: read }`, `timeout-minutes: 25` ve `setup-java` için `cache: 'gradle'` ekle. *(İsteğe bağlı olarak `M-13` birlikte uygulanırsa `npm ci` + `setup-node` `cache: 'npm'` de aktif edilir.)*
  - Ortak Capacitor + adaptive icon kurulumunu tek bir yardımcı script'e (`scripts/setup-android-assets.js` veya `.sh`) taşıyarak iki workflow arasındaki ~70 satırlık tekrarı kaldır; `npx cap sync android` tek sefer çalışsın.
  - Derleme adımından önce 2 saniyelik JS sözdizimi + `i18n` anahtar eşitliği kontrol adımı ekle.
  - Çıktı dosyalarını `package.json` sürümüyle adlandır (ör. `nokonotes-v${VERSION}.apk` / `nokonotes-v${VERSION}-code${CODE}.aab`).
- **Kabul Kriteri:** Sadece doküman değişikliği push'landığında APK workflow'u tetiklenmez; iki workflow'da ortak kurulum tek kaynaktan çalışır; hatalı JS/i18n Android derlemesine geçmeden saniyeler içinde yakalanır.

### `M-12` — Tek Kaynaktan (`package.json`) Sürüm Senkronizasyonu
- **Konum:** `package.json`, `scripts/`, `index.html`, `app.js`, `sw.js`, `scripts/configure-android-release.js`
- **Sorun:** Her sürüm artışında 5 ayrı dosya elle düzenleniyor.
- **Önerilen Yaklaşım (Single Source of Truth):** `scripts/sync-version.js` (`npm run version:sync`) ekle; `package.json` içindeki `version` değerini `app.js`, `sw.js` ve `index.html` içine işlesin; `prepare-web.js` sürüm uyuşmazlığı varsa hata vererek uyarsın.
- **Kabul Kriteri:** Sürüm yükseltmede tek kaynak `package.json` olur; sürümler arası kayma yakalanır.

### `M-13` — Deterministik CI Derlemesi (`package-lock.json` + `npm ci`)
- **Konum:** `package-lock.json`, `.github/workflows/*.yml`
- **Sorun:** `package-lock.json` repoda yok ve workflow'lar `npm install` çalıştırıyor.
- **Önerilen Yaklaşım:** `npm install --package-lock-only` ile `package-lock.json` üretip repoya ekle; iki workflow'da `npm ci` kullan ve `setup-node` üzerinde `cache: 'npm'` aç.
- **Kabul Kriteri:** CI koşuları her seferinde aynı Capacitor ve eklenti sürümleriyle tekrarlanabilir ve daha hızlı şekilde derlenir.

### `M-14` — `ekraniGuncelle()` Hedefli Yeniden Çizim
- **Konum:** `app.js` (satır 569–581)
- **Sorun:** Tek bir görev tiklendiğinde bile gizli 4 sekmenin tamamı ve tüm `[data-i18n]` düğümleri sıfırdan yeniden çiziliyor.
- **Önerilen Yaklaşım (SRP):** `ekraniGuncelle({ full = false } = {})` veya ayrıştırılmış `diliVeTemayiUygula()` + `aktifSekmeyiCiz()` yardımcılarıyla yalnızca gereken yüzeyi güncelle; dil/tema/yazı boyutu/yedek yükleme anında tam çizim çalıştır.
- **Kabul Kriteri:** Görev/alışveriş/bütçe etkileşimlerinde diğer gizli sekmelerin DOM'u yeniden kurulmaz; tüm sayaçlar ve rozetler anlık doğru kalır.

### `M-15` — Ölü Kod Temizliği ve Harici Paketsiz Mini Test Ağı
- **Konum:** `i18n.js` (satır 2214–2384 ve kullanılmayan `budget.saveSurplus*` anahtarları), yeni `tests/health.test.js`
- **Sorun:** Kullanılmayan `STARTER_SAMPLES` (~165 satır) dosya boyutunu gereksiz büyütüyor ve otomatik regresyon kontrolü yok.
- **Önerilen Yaklaşım:**
  1. Kullanılmadığı doğrulanan `STARTER_SAMPLES` ve ölü `i18n` anahtarlarını temizle.
  2. `package.json` içine `"test": "node --test tests/*.test.js"` ekle; harici paket gerektirmeden 8 dil `i18n` anahtar eşitliğini, `index.html` anahtarlarını, `detectShoppingCategory` çok dilli testlerini ve `hesaplaAyOzeti` finansal matematiğini doğrula.
- **Kabul Kriteri:** `npm test` harici bağımlılık indirmeden < 1 saniyede geçer ve CI kalite kapısından (`M-11`) da çağrılabilir.

### `M-16` — Kademeli Clean Code & SOLID Mimari Sadeleştirme
- **Konum:** `app.js` (2.638 satır), `budget.js` (1.841 satır), `index.html`, `scripts/prepare-web.js`, `sw.js`
- **Sorun:** Uygulama büyüdükçe veri normalizasyonu, dosya paylaşımı, modal/diyalog yönetimi, açılış ses motoru ve tüm sekme çizimleri tek dev `app.js` içinde birikmiş durumda. Bu yapı uzun vadede her yeni özellikte istenmeyen yan etki riskini artırır.
- **Önerilen Yaklaşım (Bundler eklemeden, kademeli ve geriye uyumlu):**
  1. **Saf mantık ayrımı (SRP):** Veri doğrulama/normalizasyon ve bütçe hesap fonksiyonları DOM'a dokunmasın (parametre alsın, sonuç döndürsün).
  2. **Ortak yardımcılar (DRY):**
     - JSON yedek ve CSV dışa aktarmadaki tekrarlanan Capacitor `Filesystem + Share` / tarayıcı `Blob` indirme kodunu tek `dosyaIndirVeyaPaylas({ fileName, content, mimeType })` fonksiyonunda topla.
     - Kopyalama (`navigator.clipboard` + textarea fallback) için tek `panoyaKopyala(metin)` yardımcısı kullan (şu an `app.js` içinde iki yerde tekrarlanıyor: alışveriş paylaşımı ve not kopyalama).
  3. **Sorumluluk bazlı dosya bölme (isteğe bağlı, adım adım):** Uygun zamanlarda bağımsız alt sistemleri küçük dosyalara çıkar (ör. `dialogs.js`, `splash-audio.js`, `storage.js`); her bölmede `index.html` `<script>` sırasını, `scripts/prepare-web.js` listesini ve `sw.js` `APP_ASSETS` listesini birlikte güncelle.
- **Kabul Kriteri:** Hiçbir kullanıcı özelliği veya `localStorage` verisi etkilenmeden tekrarlanan bloklar kalkar; her fonksiyon tek ve anlaşılır bir sorumluluğa sahip olur.

### `M-17` — "NokoNotes Plus" Özellik Kapısı Altyapısı (`FEATURE_CATALOG` + `BillingAdapter`)
- **Konum:** Yeni `entitlements.js`, `index.html`, `i18n.js`, `scripts/prepare-web.js`, `sw.js`; strateji referansı: [monetization-guide.md](monetization-guide.md)
- **Sorun / Fırsat:** Uygulama mağazadan gelir elde edecek şekilde büyürken premium kontrollerin (`if (isPro)` vb.) `app.js`, `budget.js` ve tema kodlarına dağınık şekilde serpilmesi hem bakımı zorlaştırır hem de Google Play Billing entegrasyonunu riskli kılar. `i18n.js` içinde `THEMES[*].tier` alanı zaten bu fikrin başlangıcını taşıyor.
- **Önerilen Yaklaşım (SOLID — SRP + OCP + DIP):**
  1. **Merkezi Özellik Kataloğu (`entitlements.js`):**
     - Hangi özelliklerin ücretsiz, hangilerinin `plus` (veya ayrı tema paketi) olduğu ve sayısal sınırlar (ör. ücretsizde maks. 3 alışveriş listesi, 2 kumbara, 2 özel bütçe kategorisi; Plus'ta `Infinity`) tek bir `FEATURE_CATALOG` ve `FREE_LIMITS` sözlüğünde tanımlansın.
     - Saf sorgu fonksiyonları dışa açılsın: `isPlusActive()`, `isFeatureUnlocked(featureId)`, `getFeatureLimit(limitKey)`, `canAddMore(limitKey, currentCount)`.
  2. **Bağımlılık İzolasyonu (`BillingAdapter` — DIP):**
     - İş mantığı ve arayüz asla doğrudan Google Play Billing / RevenueCat SDK'sına bağımlı olmasın. Küçük bir `BillingAdapter` arayüzü (`init`, `getOfferings`, `purchase(productId)`, `restorePurchases`, `isEntitled`) tanımla.
     - Web / geliştirme ortamında güvenli bir `localMockAdapter` çalışsın; Android release zamanı yalnızca native Google Play Billing (veya RevenueCat Capacitor plugin) adaptörü takılsın.
  3. **Kullanıcı Dostu Kilit / Önizleme UX'i (Güven Kuralı):**
     - Kullanıcının mevcut kayıtlı verileri (ör. sınırı aşan mevcut listeler veya kumbaralar) asla silinmez/gizlenmez; sınır yalnızca **yeni ekleme** anında nazik, pastel bir **"✨ NokoNotes Plus"** tanıtım modalıyla gösterilir.
     - Kilitli temalarda 10 saniyelik canlı önizleme desteklenebilir.
     - JSON yedek alma/geri yükleme, temel görevler, temel alışveriş, temel notlar, aylık bütçe ve Gündüz/Gece teması her zaman ücretsiz kalır.
  4. **Reklam Seçilirse Zorunlu Uyum Kontrol Listesi (Yalnızca Kullanıcı Açıkça İsterse):**
     - Reklam (tercihen yalnızca isteğe bağlı ödüllü video) istenirse: `scripts/configure-android-release.js` içindeki `AD_ID` `tools:node="remove"` satırının kaldırılması, `docs/privacy-policy.html` gizlilik politikasının güncellenmesi, AB/UK kullanıcıları için UMP rıza diyaloğu eklenmesi ve Google Play Data Safety formunun güncellenmesi gerekir.
- **Kabul Kriteri:** Yeni bir Plus özelliği veya tema paketi eklendiğinde yalnızca `FEATURE_CATALOG` güncellenir; iş mantığında ödeme SDK'sına doğrudan bağımlılık yoktur; yeni eklenen `entitlements.js` dosyası `index.html`, `scripts/prepare-web.js` ve `sw.js` listelerine eklenir; 8 dil anahtar eşitliği korunur.

---

## Her Görev Sonrası Clean Code & SOLID Hızlı Öz-Denetim

Değişikliği bitirmeden önce kendine şu 5 soruyu sor:
1. **SRP:** Yazdığım veya büyüttüğüm bir fonksiyon hem hesaplama hem DOM çizimi hem kayıt işini aynı anda mı yapıyor? Ayırabilir miyim?
2. **DRY:** Aynı mantığı başka bir dosyada veya 50 satır yukarıda tekrar mı yazdım?
3. **OCP / Genişlenebilirlik:** Yeni bir dil, tema, kategori, modal veya Plus özelliği eklendiğinde bu kod bozulmadan çalışacak mı?
4. **Sıfır Regresyon:** `localStorage` eski kullanıcı verileri, 8 dil anahtar eşitliği ve Android geri tuşu sağlam mı?
5. **Sıfır Jargon Rapor:** Kullanıcıya yapacağım özet teknik terimlerden arınmış, sade ve güven verici mi?

---

## Hızlı Doğrulama Komutları (Değişiklik Sonrası)

### 0. Tek Komutlu Tam Sağlık ve Sürüm Kontrolü (Önerilen)

```bash
npm test && npm run version:check
```

### 1. JavaScript Sözdizimi Kontrolü

**Windows PowerShell:**
```powershell
foreach ($f in 'i18n.js','brand.js','themes.js','entitlements.js','budget-lock.js','dialogs.js','reminders.js','shopping-smart.js','budget.js','storage.js','reorder.js','splash-audio.js','app.js','sw.js') { node --check $f; if ($LASTEXITCODE -ne 0) { exit 1 } }; Write-Output "JS syntax: OK"
```

**macOS / Linux (Bash):**
```bash
for f in i18n.js brand.js themes.js entitlements.js budget-lock.js dialogs.js reminders.js shopping-smart.js budget.js storage.js reorder.js splash-audio.js app.js sw.js; do node --check "$f" || exit 1; done && echo "JS syntax: OK"
```

### 2. 8 Dil `i18n` Anahtar Eşitliği Kontrolü

**Windows PowerShell:**
```powershell
@'
const fs = require("fs"), vm = require("vm");
const ctx = { navigator: { language: "tr-TR" }, console };
vm.runInNewContext(fs.readFileSync("i18n.js", "utf8") + "\nthis.__out = { LANGUAGES, TRANSLATIONS };", ctx);
const flat = (o, p = "") => Object.entries(o || {}).reduce((a, [k, v]) => {
  const n = p ? p + "." + k : k;
  return v && typeof v === "object" && !Array.isArray(v) ? Object.assign(a, flat(v, n)) : (a[n] = v, a);
}, {});
const tr = Object.keys(flat(ctx.__out.TRANSLATIONS.tr));
let ok = true;
for (const l of ctx.__out.LANGUAGES) {
  const cur = flat(ctx.__out.TRANSLATIONS[l.code]);
  const miss = tr.filter(k => !(k in cur));
  const extra = Object.keys(cur).filter(k => !tr.includes(k));
  if (miss.length || extra.length) { ok = false; console.error(l.code, { miss, extra }); }
}
if (!ok) process.exit(1);
console.log("OK: 8 dil x " + tr.length + " anahtar tam eslesiyor.");
'@ | node
```

**macOS / Linux (Bash):**
```bash
node <<'EOF'
const fs = require("fs"), vm = require("vm");
const ctx = { navigator: { language: "tr-TR" }, console };
vm.runInNewContext(fs.readFileSync("i18n.js", "utf8") + "\nthis.__out = { LANGUAGES, TRANSLATIONS };", ctx);
const flat = (o, p = "") => Object.entries(o || {}).reduce((a, [k, v]) => {
  const n = p ? p + "." + k : k;
  return v && typeof v === "object" && !Array.isArray(v) ? Object.assign(a, flat(v, n)) : (a[n] = v, a);
}, {});
const tr = Object.keys(flat(ctx.__out.TRANSLATIONS.tr));
let ok = true;
for (const l of ctx.__out.LANGUAGES) {
  const cur = flat(ctx.__out.TRANSLATIONS[l.code]);
  const miss = tr.filter(k => !(k in cur));
  const extra = Object.keys(cur).filter(k => !tr.includes(k));
  if (miss.length || extra.length) { ok = false; console.error(l.code, { miss, extra }); }
}
if (!ok) process.exit(1);
console.log("OK: 8 dil x " + tr.length + " anahtar tam eslesiyor.");
EOF
```
