# NokoNotes — `v2.4.0` Mentor Yanıtı, Backend Bugfix & Sadeleştirme Notları

> **Tarih:** 25 Aralık 2026  
> **Yanıtlanan Rapor:** [progress-report-v2.3.0.md](progress-report-v2.3.0.md) & `v2.4.0` (`5b3ece1`)  
> **Not:** Tasarımı değiştirmeden ve yeni özellik eklemeden; hem rapordaki 3 sorunun cevabını hem de arka plandaki temizlik/hata düzeltme maddelerini (`A-01` – `A-06` ve `B-01` – `B-06`) aşağıda topladık.

---

## 1. Kısa Tebrik & Genel Durum (Gülçin İçin Özet)

`v2.1.0` → `v2.4.0` arasındaki ilerleme gerçekten çok etkileyici:
- 42 temalık modüler yapı, ücretsiz **Renk Körlüğü Dostu** tema, 8 ülkeli otomatik test simülasyonu, Play Protect uyumlu sabit güncelleme mührü, özel geyik ayak izi bildirim simgesi ve **8 dil × 400/400 anahtar %100 eksiksiz çeviri** harika görünüyor.
- Yeni özelliklerin tamamı (`themes.js`, `entitlements.js`, `budget-lock.js`, `reminders.js`, `reorder.js`) tek sorumlu ayrı modüller hâlinde temizce kurulmuş.

---

## 2. Rapordaki 3 Soruya Mentor Cevapları

1. **`v1.0` Free-only → `v1.1` Plus Yayın Stratejisi:**
   - **Onay / Çok Mantıklı:** Mağaza çıkışına kadar `v0.x.y` şeklinde ilerleyip Google Play'e ilk çıkışta yalnızca ücretsiz sürümle **`v1.0.0`** olarak çıkmak, ardından ödeme bağlantısıyla **`v1.1.0`** sürümünde Plus'ı açmak en sağlıklı strateji.
   - **Kritik Android Kuralı:** Görünen sürüm adı (`version`) `1.0.0`'a düşse bile `package.json` içindeki **`versionCode` (şu an `9`) asla geri çekilmemeli** (`10, 11, 12...` diye artmaya devam etmeli). Yoksa ne test telefonunda üstüne kurulur ne Google Play kabul eder.

2. **Bütçe Kilidi & Kurtarma Deseni:**
   - Seçenekli olması güzel; telefonda desen (pattern) alışkanlığı yaygın olsa da **gereksiz karmaşıklıktan (overcode) kaçınmak** için `v1.1.0` çıkışında mevcut sade **4 haneli PIN + güvenlik sorulu kurtarma + 5 yanlışta 30 sn bekleme** akışıyla çıkmak en doğru karar. Desen kilidi gerçek kullanıcı talebine göre ileride eklenebilir.

3. **Sıradaki Öncelik Sırası:**
   - `Bug #31`, `Bug #34` ve `M-10` zaten `v2.4.0` ile tamamlandı.
   - Yayın öncesi planlanan `M-06`, `M-11` (ve `M-12`, `M-13`, `M-16`) ile aşağıdaki **A / B** maddeleri tamamlandı; mentor listesinde geriye yalnızca **`M-01`** kaldı (detaylar Bölüm 5'te).

---

## 3. Grup A — Tasarımı Değiştirmeden Backend & Mantık Bugfix'leri (`A-01` – `A-06`)

| Kod | Başlık | Ana Dosyalar | Durum |
| --- | --- | --- | --- |
| `A-01` | Bütçe kilidi aktifken CSV / JSON dışa aktarma bypass'ını kapat | `app.js` | `[x]` Tamamlandı |
| `A-02` | Bildirim senkronunu yalnızca görevler veya dil değiştiğinde çalıştır | `app.js`, `reminders.js` | `[x]` Tamamlandı |
| `A-03` | PIN kurtarma cevabındaki sabit `"tr-TR"` küçük harf hatasını düzelt | `budget-lock.js`, `budget.js` | `[x]` Tamamlandı |
| `A-04` | "Tüm Verileri Sıfırla" akışında PIN sayacı, oturum kilidi ve bildirim temizliği | `app.js`, `budget-lock.js` | `[x]` Tamamlandı |
| `A-05` | Android geri tuşunda Bütçe detayından dönerken arama kutusunu temizle | `app.js` | `[x]` Tamamlandı |
| `A-06` | Devir (`carryover`) düzenlemesinde `savedOut` senkronu + statik footer sürümü | `budget.js`, `index.html` | `[x]` Tamamlandı |

### Teknik Detaylar (Antigravity İçin)

- **`A-01` — Bütçe Kilidi Varken CSV / JSON Dışa Aktarma Bypass'ı (`app.js` L2651, L2698):**
  - *Sorun:* Üst başlıkta bütçe kilidi gizleniyor (`L800`), ancak Bütçe kilitliyken (`butceKilitliMi(state.data.settings) === true`) Profil → **Bütçeyi Excel (CSV) İndir** veya **Yedeği İndir** butonuna basılırsa PIN sorulmadan tüm bütçe kayıtları dışa aktarılabiliyor.
  - *Çözüm:* `exportExcelBtn` ve `exportBackupBtn` başında bütçe kilitliyse işlemi durdurup kullanıcıya önce Bütçe kilidini açması gerektiğini sakin bir `pastelAlert` (veya PIN doğrulama) ile bildir.
  - *Kabul Kriteri:* Bütçe kilitliyken CSV ve JSON yedek alınamaz; kilit açılınca normal çalışır.

- **`A-02` — Her Tıklamada 50 Android Bildirimini Yeniden Kurmayı Önle (`app.js` L733–761):**
  - *Sorun:* `ekraniGuncelle()` her küçük etkileşimde (alışverişe tik atma, not düzenleme, bütçe girişi dahil) `bildirimSenkronunuPlanla()` çağırıyor; Android'de her seferinde `getPending → cancel(50) → schedule(50)` IPC çalışıyor (pil kaybı + Android 13–16 AlarmManager hız sınırı riski).
  - *Çözüm:* `bildirimSenkronunuPlanla()` içinde aktif bildirim adaylarından hafif bir imza metni (`id|date|time|remindBefore|done|text|lang`) üret; son senkronize edilen imzayla birebir aynıysa native eklentiyi hiç çağırma.
  - *Kabul Kriteri:* Alışveriş, Notlar, Bütçe veya tema değişikliklerinde `takvimBildirimleriniSenkronizeEt` yeniden tetiklenmez; yalnızca takvim/bildirim verisi veya dil değiştiğinde çalışır.

- **`A-03` — `kurtarmaOzetle()` Sabit `"tr-TR"` Küçük Harf Hatası (`budget-lock.js` L39; `budget.js` L221):**
  - *Sorun:* `kurtarmaOzetle()` metni `.toLocaleLowerCase("tr-TR")` ile küçültüyor. İngilizce/İtalyanca/Almanca bir kullanıcı kurulumda `"Italy"` (büyük `I`) yazıp kurtarırken `"italy"` (küçük `i`) yazarsa `"ıtaly" !== "italy"` nedeniyle kendi kilidini açamaz.
  - *Çözüm:* `kurtarmaOzetle(cevapStr, locale)` aktif dile göre normalize etsin (TR için `toLocaleLowerCase("tr-TR")`, diğer diller için `.toLowerCase()`; geriye dönük uyumluluk için doğrulama sırasında mevcut kayıtlı hash eşleşmezse yedek olarak eski `"tr-TR"` hash'i de kontrol edilebilir). Benzer biçimde `budget.js` L221'deki sabit `"tr-TR"` de standart `.toLowerCase()` ile sadeleştirilsin.
  - *Kabul Kriteri:* `"Italy"` / `"italy"` (`en`, `it`) ve `"Ispanak"` / `"ıspanak"` (`tr`) kurtarma akışında tutarlı eşleşir.

- **`A-04` — "Tüm Verileri Sıfırla" Eksik Temizliği (`app.js` L2818–2830):**
  - *Sorun:* `resetAllDataBtn` yalnızca `STORAGE_KEY` siliyor; aktif 30 sn PIN bekleme sayacı (`nokonotes_pin_guard_v1`), oturum kilit bayrağı (`budgetUnlockedThisSession`) ve (özellikle `A-02` sonrası) eski bekleyen yerel bildirimler açıkça temizlenmiyor.
  - *Çözüm:* Sıfırlama akışında `pinDenemeleriSifirla()`, `butceyiTekrarKilitle()` ve `takvimBildirimleriniSenkronizeEt([], lang)` çağır.
  - *Kabul Kriteri:* Sıfırlama sonrası eski PIN kilidi, 30 sn bekleme cezası ve bekleyen cihaz bildirimleri kalmaz.

- **`A-05` — Android Geri Tuşunda Bütçe Arama Temizliği (`app.js` L2839–2843):**
  - *Sorun:* Bütçe detayından Android geri tuşuyla çıkarken `budgetUI.selectedMonthKey = null` yapılıyor ama `state.searchQuery` ve `searchInput.value` temizlenmiyor (`#budget-back-btn` ile tutarsız).
  - *Çözüm:* Ortak küçük bir `butceAylarinaDon()` yardımcısı kullan; hem buton hem `backButton` aynı fonksiyonu çağırsın (DRY).

- **`A-06` — Devir Düzenleme Senkronu & Statik Alt Bilgi Sürümü (`budget.js`, `index.html`):**
  - *Sorun:* `carryover` kaydı *silindiğinde* kaynak ayın `savedOut` tutarı iade ediliyor ama `tx-edit-form` ile *düzenlendiğinde* kaynak ayın `savedOut` tutarı eski değerde kalıyor. Ayrıca `index.html` `#app-version-footer` statik metni `v2.3.0` kalmış.
  - *Çözüm:* `tx-edit-form` kaydında `tx.category === "carryover" && tx.carryoverFromMonth` varsa eski/yeni tutar farkını kaynak ayın `savedOut` alanına yansıt; `index.html` alt bilgisini `package.json` sürümüyle eşitle.

---

## 4. Grup B — Overcode'dan Kaçınma & Clean Code Sadeleştirmeleri (`B-01` – `B-06`)

| Kod | Başlık | Ana Dosyalar | Durum |
| --- | --- | --- | --- |
| `B-01` | Ölü kod & kullanılmayan ~20 `i18n` anahtarını temizle | `i18n.js` | `[x]` Tamamlandı |
| `B-02` | 5 koyu tema ID tekrarını tek `data-dark="true"` özniteliğine indir | `themes.js`, `app.js`, `style.css`, `index.html` | `[x]` Tamamlandı |
| `B-03` | JSON & CSV indirme/paylaşma kodunu tek `dosyaIndirVeyaPaylas()` yap | `app.js` | `[x]` Tamamlandı |
| `B-04` | `ekraniGuncelle()` içinde gereksiz `temayiUygula`/`diliUygula` tekrarını kes | `app.js` | `[x]` Tamamlandı |
| `B-05` | `REPEAT_HORIZONS.daily` ufkunu 60–90 güne indir (overcode'suz veri koruması) | `reminders.js` | `[x]` Tamamlandı |
| `B-06` | Harici paketsiz 1 saniyelik `node --test` regresyon kontrolü (`M-15`) | `tests/health.test.js`, `package.json` | `[x]` Tamamlandı |

### Teknik Detaylar (Antigravity İçin)

- **`B-01` — Ölü Kod Temizliği (`i18n.js`):**
  - Kullanılmadığı doğrulanan `STARTER_SAMPLES` (~165 satır) ve ölü çeviri anahtarlarını (`subtitles.budgetPreview`, `todo.editPrompt`, `todo.colorNone`, `shopping.shareCopied`, `shopping.otherUnitsLabel`, `notes.hint`, `budget.saveSurplus*`, `budget.savedOutSummary`, `budget.resetSavedOutBtn`, `budget.newCatPrompt`, `profile.tierSpecial`, `profile.themeGroups.accessibility`, `profile.swipeTip`, `budgetLock.statusOff`, `budgetLock.statusOn`) 8 dilin tamamından temizle; 8 dil %100 anahtar eşitliğini doğrula.

- **`B-02` — Tek `data-dark="true"` ile Koyu Tema Tekrarını Bitir (OCP + DRY):**
  - `style.css` içinde 7 ayrı blokta tekrarlanan `[data-theme="night"], [data-theme="nightsky"], [data-theme="space"], [data-theme="halloween"], [data-theme="is_iceland"]` seçicilerini tek `[data-dark="true"]` kuralına indir.
  - `temayiUygula()` ve `index.html` erken tema betiği `document.body.dataset.dark = temaKoyuMu(tema) ? "true" : "false"` ayarlasın. Yeni koyu tema eklendiğinde `style.css` hiç değişmez.

- **`B-03` — Ortak Dosya İndir/Paylaş Yardımcısı (DRY — `app.js`):**
  - `exportBackupBtn` (L2660–2689) ve `exportExcelBtn` (L2735–2765) içindeki birebir aynı Capacitor `Filesystem.writeFile + Share.share` ve tarayıcı `Blob` indirme kodunu tek `dosyaIndirVeyaPaylas({ fileName, content, mimeType })` fonksiyonunda topla.

- **`B-04` — `ekraniGuncelle()` Gereksiz Tam DOM Taramasını Kes (`app.js` L741–762):**
  - Aktif sekme bazlı çizim (`M-14`) zaten yapılmış; ancak her tıklamada hâlâ `temayiUygula()` ve tüm `[data-i18n]` düğümlerini tarayan `diliUygula()` çalışıyor.
  - `temayiUygula()` ve `diliUygula()` yalnızca ilk açılışta ve dil/tema/yazı boyutu/yedek yükleme değişimlerinde çalışacak şekilde `ekraniGuncelle({ full = false } = {})` yapısına geçir.

- **`B-05` — Tekrarlayan Görev Veri Şişmesine Sade Koruma (`reminders.js` L12–18):**
  - `REPEAT_HORIZONS.daily = 365` ile 3 günlük görev eklemek `todos` dizisini anında 1.095 kayda çıkarıyor. Karmaşık bir sanal tekrar motoru yazarak overcode oluşturmak yerine `daily: 90` (3 ay) gibi gerçekçi bir ufuk kullan; zaten mevcut olan `isLastInSeries` rozeti seri biterken yenileme hatırlatıyor.

- **`B-06` — Harici Paketsiz Mini Test Ağı (`M-15`):**
  - `tests/health.test.js` ve `"test": "node --test tests/*.test.js"` ekle: 10 JS dosyası sözdizimi, 8 dil `i18n` eşitliği, `index.html` `data-i18n` bütünlüğü, `detectShoppingCategory`, `kurtarmaOzetle`, `veriyiNormalizeEt` ve `hesaplaAyOzeti` testleri < 1 sn'de koşsun.

---

## 5. Tamamlanan Mimari İyileştirmeler & Yayın Öncesi El Devri Notu

### Gülçin İçin Sade Özet ("Tasarımına Hiç Dokunulmadı")

Ekranların, renklerin, yazıların ve uygulama içi akışın tamamı birebir korundu. Yalnızca arka planda uygulamanın uzun vadede daha sağlam, daha güvenli ve daha hızlı derlenir olması için kalan teknik maddeler (`M-06`, `M-11`, `M-12`, `M-13`, `M-16`) ve 3 güvenlik katmanı tamamlandı:

- **Bütçe gizliliği güçlendi:** Bütçe kilidi açıkken uygulamayı alta aldığında (veya başka uygulamaya geçtiğinde) açık bütçe pencereleri kapanıyor ve Bütçe otomatik olarak yeniden kilitleniyor.
- **Gece yarısı tarih yenilemesi:** Uygulama açık unutulup ertesi güne geçildiğinde takvim ve tarih alanları kendini otomatik olarak yeni güne güncelliyor.
- **Bozuk yedek koruması:** Dışarıdan bozuk veya eksik bir yedek dosyası seçilse bile uygulama sayı hatasına düşmeden güvenli biçimde temizliyor.
- **Düzenli dosya yapısı:** Büyük ana dosya düzenli ve küçük parçalara (pencereler, veri kaydı, açılış sesi) ayrıldı; yeni özellik eklerken eski ekranların bozulma riski azaldı.
- **Daha hızlı ve güvenli derleme:** Sadece not/belge güncellendiğinde GitHub boşuna 5 dakikalık Android derlemesi çalıştırmıyor; indirilen APK ve mağaza paketinin adına sürüm numarası ekleniyor ve mağaza paketinin gerçekten imzalandığı otomatik doğrulanıyor.

Mentor listesindeki **17 maddeden 16'sı tamamlandı.**

### Google Play `v1.0.0` (Ücretsiz İlk Çıkış) Öncesi Kalan 3 Adım

1. **`M-01` — Destek e-postasını ekle:** [docs/privacy-policy.html](../privacy-policy.html) içindeki taslak uyarısını kaldırıp kendi gerçek destek e-postanı yaz.
2. **Test Modu düğmesini mağaza öncesi gizle (Önemli):** Şu an NokoNotes Plus penceresinde geliştirme amaçlı *"Test Modu: Plus'ı Ücretsiz Aç"* düğmesi görünüyor. Google Play'e ilk ücretsiz `v1.0.0` sürümünü yüklemeden önce bu test düğmesini gizlemek (ve `v1.0.0` sürümünde nelerin ücretsiz/gizli kalacağını netleştirmek) gerekir; aksi hâlde mağaza incelemesinde test satın alma düğmesi reddedilebilir.
3. **Sürüm ve mağaza anahtarları:**
   - Mağazaya ilk çıkışta sürümü `1.0.0` yaparken `package.json` içindeki `versionCode` değerini **`10`** yap (asla geriye çekme) ve Antigravity'den tek komutla tüm dosyalara eşitlemesini iste.
   - Mağaza paketi (AAB) üretmeden önce GitHub ayarlarına 4 imzalama anahtarını ekle (eksik biri varsa sistem artık ilk 10 saniyede hangi anahtarın eksik olduğunu söylüyor).

*(Test telefonunda yeni APK kurulduğunda 1 dakikalık hızlı kontrol: Bütçe kilitliyken uygulamayı alta alıp geri dönünce tekrar PIN istiyor mu, geri tuşu açık pencereleri temiz kapatıyor mu?)*

### Antigravity İçin Kısa Teknik El Devri Kuralları

Bu commit'lerden sonra repoda geçerli yeni yapılar:
1. **Yeni modüller & yükleme sırası (`AGENTS.md` Bölüm 2):** `dialogs.js` (dialog motoru + OCP `MODAL_CLOSERS`, `reminders.js` ve `budget.js` öncesinde yüklenir), `storage.js` (kalıcılık, öğe bazlı şema temizliği, pano ve paylaşım), `splash-audio.js` (açılış animasyonu ve Web Audio sentezi). Yeni bir web JS dosyası eklendiğinde `index.html`, `scripts/prepare-web.js` ve `sw.js` listelerinin üçü de güncellenmelidir (`npm test` bunu zorunlu kontrol eder).
2. **Yeni modal eklerken:** `app.js` içinde `modalKapaticiKaydet("yeni-modal-id", kapatmaFonksiyonu)` kaydı ekle. Tüm `.modal-backdrop` pencerelerinin kayıtlı olduğu `tests/health.test.js` tarafından otomatik doğrulanır.
3. **Tek kaynaktan sürüm yükseltme (`M-12`):** Yalnızca `package.json` (`version`, `versionCode`) düzenle ve `npm run version:sync` çalıştır (`app.js`, `sw.js`, `index.html`, `scripts/configure-android-release.js` otomatik eşitlenir; `npm run prepare:web` ve `npm test` sürüm kaymasında hata verir).
4. **Kilitli bağımlılıklar (`M-13`):** CI artık `npm ci` kullanır. `package.json` bağımlılıkları değişirse `npm install --package-lock-only` ile `package-lock.json` güncellenmelidir.
5. **Ortak Android kurulumu (`M-11`):** İkon/açılış ekranı veya Capacitor Android kurulum ayarları iki workflow'da değil, yalnızca `scripts/setup-android-assets.sh` (LF satır sonu zorunlu) içinde düzenlenir.
6. **Her değişiklik sonrası doğrulama:** `npm test && npm run version:check` çalıştır (11 test, < 0.5 sn).

