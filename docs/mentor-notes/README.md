# NokoNotes — Mentor İnceleme Notları

> **Tarih:** 22 Aralık 2026  
> **İncelenen Sürüm:** `v2.0.2`  
> **Not:** Bu klasör, uygulamana hiç dokunmadan sana ve Antigravity'ye yol göstermek için bırakıldı. Burada teknik terim bilmene gerek yok; neyi ne zaman yaptırmak istersen başındaki kodu (ör. **`M-03`**) Antigravity'ye söylemen yeterli.  
> **Gelir Modeli & Premium Fikirleri:** Google Play'de para kazanma seçeneklerini (reklam vs. küçük premium özellikler) ve hangi özelliklerin **"NokoNotes Plus"** olabileceğini ayrı rehberde topladık: **[Gelir Modeli ve Premium Rehberi](monetization-guide.md)**.  
> **Son Güncelleme & Teknik Rapor (`v2.3.0`):** mufuks için hazırlanan son gelişmeler, 8-persona (Ücretsiz + Plus) simülasyon ve Frontend/Backend inceleme özeti: **[v2.3.0 Geliştirme ve QA Raporu](progress-report-v2.3.0.md)**.  
> **Mentor Yanıtı & Temizlik Planı (`v2.4.0`):** Rapordaki 3 soruya yanıtlar + tasarımı değiştirmeden yapılacak backend bugfix (`A-01` – `A-06`) ve sadeleştirme (`B-01` – `B-06`) listesi: **[v2.4.0 Mentor Yanıtı](mentor-reply-v2.4.0.md)**.

---

## Önce Tebrikler: Neler Çok Güzel Olmuş?

Uygulamayı baştan sona inceledik ve gerçekten çok özenli bir iş çıkmış:

- **8 Dilde Eksiksiz Çeviri:** Türkçe'den Japonca'ya kadar 8 dilin tamamında tek bir eksik kelime bile yok. Hatta Amerika için inç/libre ve Pazar başlangıçlı takvim, İngiltere için kilo/litre ve Pazartesi başlangıçlı takvim ayrımı bile düşünülmüş.
- **İnce Düşünülmüş Kullanıcı Deneyimi:** Gece modunda açılışta göz alan beyaz parlama olmaması, 3 farklı yazı boyutu seçeneği, dışarıdan ses dosyası indirmeden çalışan açılış mühür sesi, telefonun kendi çirkin uyarı kutuları yerine uygulamaya uyumlu pastel pencereler harika duruyor.
- **Akıllı Alışveriş ve Bütçe Mantığı:** Kredi kartı harcamalarının iki kez sayılmaması, taksit kuruş farkının son taksite eklenmesi, aynı harcamayı yanlışlıkla üst üste eklemeyi önleyen 15 saniyelik koruma ve market listesinde aynı ürün eklenince miktarın otomatik toplanması çok akıllıca.
- **Gizlilik ve Mağaza Hazırlığı:** İnternetsiz çalışma, sıfır reklam/takip, gereksiz telefon izni istememe ve iki dilli gizlilik politikası Google Play için çok doğru bir temel oluşturmuş.

---

## Küçük Bir İpucu: Kodun Düzenli Kalması Neden Önemli?

Uygulamaya her yeni özellik eklediğinde arka plandaki dosyalar doğal olarak büyüyor. Evdeki bir çekmeceyi düşün: her şey tek büyük çekmecede üst üste birikirse, bir gün yeni bir şey koymak istediğinde alttaki başka bir şey dağılabilir.

Yazılımda bu çekmeceleri düzenli tutmaya **"Temiz Kod (Clean Code)"** ve **"SOLID"** ilkeleri deniyor — senin bu kavramları ezberlemene hiç gerek yok! Biz projenin ana kural dosyasına (`AGENTS.md`) bu kuralları ve *"sana teknik terimlerle değil, sade Türkçe ile konuşma"* kuralını ekledik. Bundan sonra Antigravity'den yeni bir özellik istediğinde arka planda her parçayı kendi yerinde düzenli tutarak ilerleyecek; böylece yeni bir fikir eklediğinde eski çalışan ekranlar bozulmayacak.

---

## Önceliklendirilmiş Öneriler

Aşağıdaki maddeleri önem sırasına göre 3 gruba ayırdık (`M-01` – `M-17`). Acele yok — hangisini istersen kodunu Antigravity'ye söyleyip tek tek yaptırabilirsin.

### 🔴 Öncelik 1 — Telefonda Güvenle Kullanmak ve Google Play'e Çıkmadan Önce (`M-01` – `M-06`)

- [x] **`M-01` · Gizlilik politikasındaki taslak notunu temizle** *(v1.0.0'da `cervocraft@gmail.com` eklendi ve taslak uyarısı kaldırıldı)*  
  *Ne olur?* Gizlilik politikası sayfasının en altında *"yayın öncesi kendi iletişim e-postanızla güncelleyin"* notu hâlâ görünür durumda. Google Play'e yüklemeden önce oraya kendi destek e-postanı yazıp taslak uyarısını kaldırmak gerekiyor.

- [x] **`M-02` · Test telefonunda güncellerken eski notların silinmemesini sağla** *(v2.2.0'da sabit mühür altyapısı kuruldu)*  
  *Ne olur?* GitHub her yeni test kurulum dosyası (APK) ürettiğinde uygulamayı farklı bir dijital kimlikle imzalıyor. Bu yüzden yeni sürümü telefonundaki eskisinin **üstüne güncelleyemezsin**; eski uygulamayı silip kurman gerekir ve yedek almadıysan içindeki tüm notlar/bütçe silinir. Tek bir sabit imza anahtarı tanımlanınca yeni sürümler verilerin hiç kaybolmadan üstüne kurulur.

- [x] **`M-03` · Android telefonun geri tuşunu düzelt**  
  *Ne olur?* Uygulamada bir pencere (ör. onay veya düzenleme penceresi) açıkken telefonun geri tuşuna basıldığında pencere yarım kapanabiliyor ve arka planda işlem takılı kalabiliyor. Ayrıca Bütçe'de bir ayın içindeyken geri tuşu "Aylar" listesine dönmek yerine uygulamadan çıkıyor. Bunu doğal telefon hissine getirelim.

- [x] **`M-04` · Taksitli harcama silerken gerçekten "Vazgeç" diyebilme**  
  *Ne olur?* Taksitli bir harcamanın silme (`✕`) tuşuna yanlışlıkla dokunulduğunda çıkan soruda "Vazgeç"e basılsa bile o ayın taksiti yine de siliniyor. Kullanıcıya net 3 seçenek verelim: *"Tüm taksitleri sil"*, *"Sadece bu ayı sil"* ve *"Vazgeç (hiçbirini silme)"*.

- [x] **`M-05` · Yedek yüklerken mevcut verileri daha güvenli koru**  
  *Ne olur?* *"Yedekten Geri Yükle"* ile bir dosya seçildiğinde uygulama dosyayı tamamen kontrol etmeden mevcut kayıtların üzerine yazıyor. Önce dosyanın sağlam olduğundan emin olup sonra değiştirmesi, yanlış veya bozuk bir dosya seçildiğinde mevcut verilerini korur.

- [x] **`M-06` · Google Play sürüm paketinin (AAB) hatasız ve imzalı çıktığını garantile** *(baştan 4 anahtar kontrolü, temiz silme ve imza doğrulaması eklendi)*  
  *Ne olur?* Mağazaya yüklenecek paketi oluşturan otomatik sistem şu an gizli anahtar şifrelerinden biri eksikse dakikalarca bekleyip en sonda hata veriyor; ayrıca çıkan paketin gerçekten doğru imzalanıp imzalanmadığını kontrol etmiyor. Baştan tam kontrol ve sonda imza doğrulaması eklemek mağaza yüklemesinde sürprizleri sıfırlar.

---

### 🟡 Öncelik 2 — Günlük Kullanımı, Hızı ve Derleme Tasarrufunu İyileştirecek Dokunuşlar (`M-07` – `M-11`)

- [x] **`M-07` · Yabancı dillerde büyük "I" harfli ürünlerin doğru reyona düşmesi**  
  *Ne olur?* Uygulama İngilizce veya İtalyanca kullanılırken büyük `I` ile yazılan ürünler (ör. `ICE TEA`, `INSALATA`) Türkçe kural yüzünden tanınamayıp "Diğer" reyonuna düşüyor. Küçük bir düzeltmeyle tüm dillerde doğru reyona yerleşir.

- [x] **`M-08` · Ürün düzenlerken parmak kaymasıyla sekme değişmesini engelle**  
  *Ne olur?* Alışveriş ürünü düzenleme penceresi açıkken parmak hafifçe sağa-sola kayarsa arka planda başka sekmeye geçebiliyor. Diğer pencerelerdeki gibi bunu da kilitleyelim.

- [x] **`M-09` · Bütçe ekranındaki 3 küçük pürüzü gider**  
  *Ne olur?*
  1. "Sonraki Aya Devret" derken eldeki nakitten fazla tutar girilebiliyor; ayrıca devir kaydı sonradan silinirse önceki ayın bakiyesi geri dönmüyor.
  2. Harcama eklerken tarihi başka bir aya seçersen kayıt o aya gidiyor ama ekranda kısa bir bilgi görünmediği için "eklenmedi mi?" diye şaşırtabiliyor.
  3. Harcama açıklaması eklerken 80 harf izin verirken düzenlerken 60 harfle sınırlıyor; ikisini eşitleyelim.

- [x] **`M-10` · Uygulamanın paket boyutunu ~1.5 MB küçült** *(v2.4.0'da tamamlandı)*  
  *Ne olur?* Küçük sekme ikonu için 1.5 MB'lık dev bir resim dosyası pakete dahil ediliyor. Aynı ikonun 56 KB'lık hafif hâlini kullanmak uygulamayı gereksiz yükten kurtarır.

- [x] **`M-11` · GitHub otomatik derlemesini hızlandır ve ücretsiz dakikanı koru** *(belge değişikliklerinde gereksiz derleme kapatıldı, ortak kurulum tekilleştirildi, sürüm adlı paketler ve kalite kontrolü eklendi)*  
  *Ne olur?* Şu an sadece not veya belge dosyası güncellendiğinde bile GitHub sıfırdan 5 dakikalık Android derlemesi yapıyor ve peş peşe yapılan kayıtların hepsini aynı anda çalıştırarak aylık ücretsiz derleme dakikanı harcıyor. Ayrıca iki derleme dosyası birbirinin kopyası olduğu için bir renk veya ayar değişince iki yeri birden değiştirmek gerekiyor. Bunu tek düzenli yapıya alıp hızlandıralım, indirilen dosya adına da sürüm numarasını (ör. `nokonotes-v2.0.2.apk`) yazalım.

---

### 🟢 Öncelik 3 — Uygulama Büyüdükçe Rahat Etmek ve "NokoNotes Plus" Altyapısı (`M-12` – `M-17`)

- [x] **`M-12` · Sürüm numarasını tek yerden güncelle** *(tek komutla tüm dosyalara otomatik sürüm eşitleme kuruldu)*  
  *Ne olur?* Yeni sürüm çıkarırken şu an 5 ayrı dosyada sürüm numarasını tek tek değiştirmek gerekiyor. Tek bir yerden otomatik güncellenirse unutma riski biter.

- [x] **`M-13` · Arka plan paket sürümlerini sabitle** *(paket kilidi eklendi ve kararlı kurulum aktif edildi)*  
  *Ne olur?* Uygulamayı telefona paketleyen yardımcı araçların sürümleri kilitli olmadığı için bir gün dışarıda çıkan yeni bir güncelleme derlemeyi habersiz bozabilir. Sürümleri sabitlemek her zaman aynı güvenli sonucu verir ve derlemeyi de hızlandırır.

- [x] **`M-14` · Kayıtlar çoğaldıkça uygulamanın aynı hızda kalmasını sağla** *(aktif sekme çizimi + gereksiz tema/dil DOM tarama koruması tamamlandı)*  
  *Ne olur?* Şu an tek bir göreve tik atıldığında bile arka plandaki tüm sekmeler sıfırdan yenileniyor. Aylar ve notlar biriktikçe uygulamanın hep akıcı kalması için sadece açık olan ekranın yenilenmesi yeterli.

- [x] **`M-15` · Kullanılmayan eski kodları temizle ve otomatik kontrol ekle** *(ölü kod temizliği + `npm test` tamamlandı)*  
  *Ne olur?* İlk sürümden kalma artık kullanılmayan örnek metinler temizlenir. Ayrıca Antigravity'nin her değişiklikten sonra 1 saniyede çalıştırabileceği ufak bir otomatik kontrol eklenirse, yeni bir şey eklerken bütçe hesaplarının veya 8 dilin bozulmadığı anında anlaşılır.

- [x] **`M-16` · Büyük dosyaları kademeli olarak düzenli parçalara ayır (Temiz Kod & SOLID)** *(pencereler, veri kaydı/koruması ve açılış ses motoru ayrı düzenli dosyalara ayrıldı; arka plan kilidi ve bozuk yedek koruması güçlendirildi)*  
  *Ne olur?* Ana dosyalar oldukça büyüdü. İleride yeni özellikler eklerken Antigravity'nin hata yapmaması ve uygulamanın kolay gelişmesi için hesaplama, veri kaydı, pencere yönetimi ve ekran çizimi gibi kısımlar zamanla düzenli, küçük parçalara ayrılabilir.

- [x] **`M-17` · "NokoNotes Plus" (Premium) için temiz özellik kapısı altyapısı kur** *(v2.2.0'da tamamlandı)*  
  *Ne olur?* Mağazadan gelir elde etmek istediğinde (ör. özel temalar, parmak izi kilidi, yıllık bütçe grafiği, sınırsız kumbara/liste gibi) hangi özelliğin ücretsiz, hangisinin Plus olduğunu tek bir düzenli listeden yönetebileceğin temiz bir temel kurulur. İleride Google Play ödeme sistemi eklendiğinde hiçbir ekranı baştan yazmadan tek noktadan bağlanır. Detaylı fikirler [monetization-guide.md](monetization-guide.md) içinde!

---

## Antigravity'ye Kopyalayıp Yapıştırabileceğin Hazır Mesajlar

Teknik detay anlatmana hiç gerek yok; istediğin zaman aşağıdakilerden birini Antigravity'ye yazman yeterli:

- **Tek bir maddeyi yaptırmak için:**
  > `docs/mentor-notes/agent-playbook.md` içindeki **M-03** maddesini incele. Teknik terim kullanmadan bana 2-3 cümleyle neyin düzeleceğini anlat; onay verince uygula.

- **Yayın öncesi kritik maddelere bakmak için:**
  > `docs/mentor-notes/agent-playbook.md` içindeki Öncelik 1 maddelerine (`M-01` – `M-06`) bak. Hangisini tek başına yapabilirsin, hangisinde benden bilgi/onay lazım, sade bir liste çıkar.

- **Yeni bir Premium ("NokoNotes Plus") özelliği eklemek için:**
  > `docs/mentor-notes/monetization-guide.md` ve `M-17` kurallarını oku. Uygulamaya **yıllık bütçe özeti** (veya **PIN/parmak izi kilidi**) eklemek istiyorum; bunu Plus özelliği olarak nasıl sade ve temiz tasarlayacağını teknik terim kullanmadan anlat.

- **Derleme hızını ve ücretsiz GitHub dakikasını iyileştirmek için:**
  > `docs/mentor-notes/agent-playbook.md` içindeki **M-11** ve **M-13** maddelerini incele, kısaca özetle ve uygula.

- **Yeni bir özellik istemeden önce güvenlik kontrolü için:**
  > Yeni bir özellik eklemeden önce `docs/mentor-notes/agent-playbook.md` içindeki hızlı doğrulama kontrollerini çalıştır; her şey temiz mi bakalım.
