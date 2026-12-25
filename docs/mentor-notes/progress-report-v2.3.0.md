# NokoNotes — Geliştirme, QA Simülasyonu ve Mimari Özet Raporu (`v2.1.0` → `v2.3.0`)

> **Tarih:** 23 Aralık 2026  
> **Hazırlanan Kişi:** Ufuk (`mufuks` — Teknik Mentor)  
> **Kapsam:** `v2.1.0` – `v2.3.0` arası yapılan güncellemeler, mentor maddeleri (`M-01` – `M-17`) durumu, 8-persona (Ücretsiz + Plus) headless Chromium QA simülasyonu ve Frontend/Backend teknik inceleme özeti.

---

## 1. Sürüm Özeti (`v2.1.0` → `v2.3.0`)

### `v2.1.0` (Tamamlandı & Test Edildi)
- **Splash Senkronu:** Açılış görselleri (`step-paper`, `step-deer`, `step-noko`, `step-notes`) ile Web Audio API sentez sesleri tek zaman çizelgesinde kilitlendi.
- **UX & Marka Temizliği:** Alışveriş listesine Notlar ile tutarlı `📋 Kopyala` chip'i (ortak `panoyaKopyala` yardımcısı) eklendi; 8 dildeki bütçe yer tutucularından marka isimleri (*Migros, Esselunga, Tesco*) kaldırıldı.
- **İlk Açılış Gizlilik Kartı:** 8 dilde çalışan, cihaz dilini otomatik algılayan *"Verilerin yalnızca sende"* onay kartı (`#privacy-welcome-modal`) eklendi.
- **Sürükle-Bırak Sıralama (`reorder.js`):** Yapılacaklar, Takvim ve Notlar için sol kenar `⋮⋮` tutamacıyla touch/mouse uyumlu sıralama eklendi.
- **Tamamlanan Mentor Maddeleri:** `M-03`, `M-04`, `M-05`, `M-07`, `M-08`, `M-09`.

### `v2.2.0` & `v2.2.1` (Tamamlandı & Gerçek Cihazda Doğrulandı)
- **mufuks `v2.1.0` Geri Bildirimleri Çözüldü:**
  - Tüm koyu temalarda (`night`, `nightsky`, `space`, `halloween`, `is_iceland`) `<select>`, `<option>`, `<input type="date|time">` kontrastı (`color-scheme: dark` + `-webkit-text-fill-color`) düzeltildi.
  - Mobil klavye açılınca `.bottom-nav` gizleme (`body.keyboard-open` + `visualViewport` dinleyicisi) ve dar ekranda 5 sekmenin (*"Yapılacaklar"* kırpılmadan) sığması sağlandı.
  - Bütçe not önerileri `<datalist>` yerine input altında açılan `#budget-note-chips` balonlarına taşındı (Android'de input üstünü örtme sorunu bitti).
  - Alışveriş birim seçicisinde `"Diğer birimler"` `<optgroup>` başlığı yerine sade `────────` ayırıcı eklendi.
- **SOLID Modüler Yeni Katmanlar:**
  - `themes.js` — Veri odaklı **42 tema** kataloğu: 7 Ücretsiz (*Gündüz, Gece, 4 Mevsim + Okabe-Ito Renk Körlüğü Dostu*) + 35 NokoNotes Plus (*2027 Özel Aqua Splash, Doğa, Gece/Uzay, Kırtasiye, Canlı, Özel Gün, 18 Dünya Ülkesi*). Tüm dinamik temalar `--bg-desk`, `--bg-paper`, `--bg-surface`, `--composer-*`, koyu not kartları ve status-bar rengini tam güncelliyor; ülke temaları tüm dillerde gerçek ülke adlarını (*İtalya/Italy/Italia, Yunanistan/Greece/Grecia* vb.) kullanıyor.
  - `entitlements.js` (`M-17`) — Merkezi `FEATURE_CATALOG`, `isPlusActive()`, `isFeatureUnlocked()`, `isThemeUnlocked()` ve değiştirilebilir `activeBillingAdapter` sözleşmesi (`localPreviewBillingAdapter` Test Modu + 10 saniyelik canlı tema önizleme).
  - `budget-lock.js` — Yalnızca Bütçe sekmesini koruyan 4 haneli PIN (SHA-256 + deterministik fallback; düz metin saklanmaz) ve opsiyonel platform biyometriği (WebAuthn `PublicKeyCredential` — Parmak İzi / Face ID) + Bütçe başlığında hızlı `🔒 Kilitle`.
- **Navigasyon Düzeltmesi:** Yatay tema/liste kaydırırken kazara sekme değişmesini önlemek için `appContent` yatay swipe sekme geçişi kaldırıldı; sekmeler yalnızca alt menüden değişiyor.
- **Sabit CI İmza (`M-02`):** `.github/workflows/build-android-apk.yml` içine `env:` üzerinden `DEBUG_KEYSTORE_BASE64` desteği, `trap` ile geçici dosya temizliği, dinamik alias tespiti ve `apksigner verify --min-sdk-version 21` (v1+v2+v3) zorunlu doğrulaması eklendi. **Gerçek cihazda (Samsung A51) doğrulandı:** `v2.2.0` → `v2.3.0` eski uygulamayı silmeden, mevcut veriler ve profil korunarak üstüne güncellendi!

### `v2.3.0` (Tamamlandı & Gerçek Cihazda Test Aşamasında)
- **`reminders.js` + `@capacitor/local-notifications` (`^8.0.0`):**
  - Takvim kayıtlarına **Saat (`HH:MM`)**, **Bildirim zamanı** (*Tam saatinde / 15 dk önce / 1 saat önce / 1 gün önce / Yok*) ve **Tekrarlama** (*Tek sefer / Her gün [30g] / Her hafta [26h] / Her ay [12a], ay sonu clamping: 31 Oca → 28 Şub*) eklendi.
  - **Akıllı Düzenleme & Silme (`pastelChoice`):** Tekrarlayan kayıtta düzenleme (*Sadece bu gün* vs *Bu ve sonraki tüm tekrarlar*) ve silme (*Sadece bu gün* / *Bu aydaki tekrarlar* / *Tüm tekrarlar* / *Vazgeç*) seçenekleri eklendi.
  - **Android & iOS Native Bildirim Köprüsü:** Yüksek öncelikli `nokonotes_reminders` kanalı, `allowWhileIdle: true`, iOS'un 64 bekleyen bildirim sınırına uyumlu ilk 50 aktif bildirim limiti, tamamlanan/silinen görevlerde otomatik iptal ve `POST_NOTIFICATIONS` + `RECEIVE_BOOT_COMPLETED` manifest izinleri eklendi (`AD_ID` kapalı ve gereksiz izin sayısı hâlâ 0).
  - **%100 Reklamsız:** Başlangıçta AdMob/reklam SDK'sı eklenmeden sade Freemium (*NokoNotes Plus*) yolu benimsendi.

---

## 2. Mentor Backlog Durumu (`M-01` – `M-17`)

| Durum | Maddeler | Özet |
| :--- | :--- | :--- |
| ✅ **Tamamlandı (8/17)** | `M-02`, `M-03`, `M-04`, `M-05`, `M-07`, `M-08`, `M-09`, `M-17` | Sabit debug keystore, Android backButton, 3 seçenekli taksit silme, bellek içi yedek doğrulama + quota uyarısı, locale-safe reyon tespiti, modal swipe koruması, bütçe kenar durumları, Plus feature-gate mimarisi. |
| ⏳ **Açık — Yayın Öncesi (2)** | `M-01`, `M-06` | `docs/privacy-policy.html` gerçek geliştirici e-postası; `build-android-release.yml` 4-secret ön kontrol + `trap` + `jarsigner -verify`. |
| ⏳ **Açık — Performans / DX (7)** | `M-10`, `M-11`, `M-12`, `M-13`, `M-14`, `M-15`, `M-16` | 1.45 MB `icon-only.png` → 55 KB `icon-192.png`, CI path-filter + concurrency + tek workflow, tek yerden sürüm güncelleme, paket sürüm sabitleme, aktif sekme bazlı render, otomatik test script'i, büyük dosyaların kademeli parçalanması. |

---

## 3. Otomatik Testler & 8-Persona (`360×800`, Ücretsiz + Plus) Simülasyon Raporu

Headless Edge Chromium (`360×800` — Samsung A51 genişliği) üzerinde tüm sürümlerde E2E doğrulama ve 8 farklı ülke/dil personasının (*4 Ücretsiz + 4 Plus*) uçtan uca simülasyonu çalıştırıldı:
- **Otomatik E2E:** `v2.2.0` (`31/31`), `v2.2.1` (`14/14`), `v2.3.0` (`17/17`) — **0 runtime JS hatası**, **8/8 dil %100 anahtar eşitliği**, **0 çevrilmemiş `{param}` veya ham anahtar sızıntısı**.

| Persona | Dil / Para | Tier | Tema | Test Sonucu & Bulgular |
| :--- | :--- | :--- | :--- | :--- |
| **Ayşe (29)** · Antrenör | 🇹🇷 `tr` / `TRY` | ✨ Plus | Türkiye | **Bug #31:** Takvim & Bugünün İşleri satırında `"Ders"` kelimesi `12px`'e sıkışıp bölündü. PIN yedek/geri yüklemede korundu ✓ |
| **Yumi (26)** · Kakeibo | 🇯🇵 `ja` / `JPY` | ✨ Plus | Japonya | 0 hata, 0 taşma, PIN & haftalık tekrar temiz ✓ |
| **Giulia (31)** · Mimar | 🇮🇹 `it` / `EUR` | ✨ Plus | İtalya | **Bug #31:** `"Lezione"` rozet yanında `17px`'e sıkıştı. İtalyanca çeviriler ve aylık tekrar temiz ✓ |
| **Mateo (27)** · Freelancer | 🇪🇸 `es` / `USD` | Free → Plus | Meksika | **Bug #31:** `"Factura"` sıkıştı. 10 sn önizleme & Plus geçişi sorunsuz ✓ |
| **Lukas (22)** · Öğrenci | 🇩🇪 `de` / `EUR` | 🌿 Free | Gece | 0 taşma; Almanca uzun kelimeler ve koyu tema açılır kutuları temiz ✓ |
| **Camille (34)** · Anne | 🇫🇷 `fr` / `EUR` | 🌿 Free | Renk Körlüğü Dostu | **Bug #34 (Yeni):** `360px` genişlikte Notlar üst barındaki `"+ Nouvelle note"` butonu sağ kenardan `13px` taşıyor (`right=373 > 360`). |
| **Sam (19)** · Öğrenci | 🇺🇸 `en` / `USD` | 🌿 Free | İlkbahar | 0 hata, `lb/gal` ve Pazar başlangıçlı takvim temiz ✓ |
| **Oliver (42)** · Ofis | 🇬🇧 `en-GB` / `GBP` | 🌿 Free | Kış | 0 hata, `£`, `kg/lt` ve Pazartesi başlangıçlı takvim temiz ✓ |

### Yakalanan Somut Hatalar *(Sonraki Düzeltme Turuna Alındı — Henüz Kodlanmadı)*
1. **Bug #31 (Gülçin'in ekran görüntüsü + TR/IT/ES simülasyonu):** `.item-body` üzerinde `flex-direction: row` kaldığı için `.item-text` ile `.todo-meta-row` yan yana sıkışıp `"Ders"` → `"Der / s"` şeklinde bölünüyor. Çözüm: `.item-body` dikey (`flex-direction: column; align-items: flex-start`).
2. **Bug #34 (Camille FR · `360px`):** Notlar üst satırında 5 renk noktası + `"+ Nouvelle note"` tek satıra sığmıyor. Çözüm: dar ekranda `flex-wrap: wrap` veya kompakt buton boşluğu.

---

## 4. Frontend & Backend Mühendislik İnceleme Özeti

### 🎨 Frontend Değerlendirmesi
- **Güvenlik (XSS):** Tüm `.js` dosyalarında `innerHTML` denetimi yapıldı — **sıfır kullanıcı girdisi** `innerHTML` içine basılıyor (yalnızca temizleme `""` ve sabit SVG şablonları).
- **Dosya Büyüklükleri:** `style.css` (`4.380` satır / 82 KB), `app.js` (`3.501` satır / 121 KB), `i18n.js` (`3.084` satır / 131 KB), `budget.js` (`1.973` satır / 69 KB). Yeni eklenen özellikler (`themes.js`, `reminders.js`, `budget-lock.js`, `entitlements.js`, `reorder.js`) ayrı sorumluluk modüllerinde tutuldu; uzun vadede `M-16` ile `app.js` kademeli bölünebilir.
- **Performans & Paket Boyutu:**
  - `M-14`: `ekraniGuncelle()` hâlâ 5 sekmenin tamamını yeniden çiziyor; veri büyüyünce aktif sekme bazlı render büyük akıcılık kazandırır.
  - `M-10`: `scripts/prepare-web.js` ve `sw.js` içindeki `1.45 MB` `assets/icon-only.png` yerine `55 KB` `assets/icon-192.png` kullanımı paketi anında hafifletir.

### ⚙️ Backend / Veri / Güvenlik Değerlendirmesi
- **Mimari Avantaj:** %100 local-first / sunucusuz yapı (`STORAGE_KEY = "listele_beni_veriler_v1"` tüm sürümlerde geriye dönük uyumlu); 0 sunucu maliyeti, 0 veri ihlali yüzeyi.
- **Kritik Eksik — "Bütçe PIN'imi Unuttum" Kurtarma Akışı:** Kullanıcı PIN'i unutur ve biyometri aktif değilse Bütçe'ye erişemez (tek çare tüm veriyi sıfırlamak olur). Öneri: PIN kurulumunda opsiyonel tek soruluk kurtarma kelimesi + 5 yanlış denemede 30 sn bekleme süresi.
- **Yedek Dosyası Mahremiyeti:** `.json` yedeği şu an düz metin `data` içeriyor (`budgetPinHash` dahil). Plus/v1.1 aşamasında opsiyonel şifreli/encoded yedek (`encodedData`) planlanıyor.
- **Mağaza Çıkışı Öncesi Kalan 2 Teknik Kapı:** `M-01` (gizlilik politikası destek e-postası) ve `M-06` (`build-android-release.yml` 4-secret kontrolü + `trap` + `jarsigner -verify`).

---

## 5. Mağaza `v1.0` Stratejisi — Tek Anahtarlı Plus Gizleme Planı *(Görüşe Açık)*

Gülçin'e gelen dış geri bildirim doğrultusunda çok temiz bir yayın stratejisi planlandı:
- `entitlements.js` içine tek bir merkezi yayın bayrağı (**`PLUS_ENABLED = true | false`**) eklenecek:
  - **Geliştirme & Kapalı Test (`PLUS_ENABLED = true`):** Tüm 42 tema, Bütçe Kilidi, Takvim Bildirimleri ve Test Modu tam açık test edilir.
  - **Google Play / App Store `v1.0` İlk Çıkış (`PLUS_ENABLED = false`):** Ödeme bağlantısı henüz yokken mağaza incelemesinde red riskini sıfırlamak için tüm Plus rozetleri, kilitli temalar, Test Modu, Bütçe Kilidi ve `⏰ Saat / Hatırlat` tuşu tek satırla gizlenir; uygulama %100 ücretsiz, reklamsız ve kilitsiz olarak yayınlanır.
  - **`v1.1` Güncellemesi:** Gerçek Google Play Billing / Apple StoreKit adaptörü `setBillingAdapter()` ile bağlanıp `PLUS_ENABLED = true` yapılır.

### Ufuk'tan Görüş Beklenen 3 Nokta
1. **`v1.0` Free-only → `v1.1` Plus (`PLUS_ENABLED` feature flag)** yaklaşımı ve mağaza inceleme stratejisi hakkında ne düşünüyorsun?
2. **Bütçe PIN kurtarma** akışında sade bir güvenlik sorusu mu yoksa başka bir lokal kurtarma deseni mi önerirsin?
3. Sıradaki bakım turunda (`Bug #31`, `Bug #34`, `M-10`, `M-06`, `M-11`) öncelik sıran nasıl olur?
