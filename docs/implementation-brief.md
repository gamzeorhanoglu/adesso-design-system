# ADS ile ekran tasarımı ve uygulama brief’i

Bu brief’i ADS ile yeni ekran üretirken veya mevcut bir ekranı ADS’ye taşırken kullan. Her ekran için aşağıdaki ürün kararlarını bir kez kaydet. Figma ve kod teslimlerinde aynı onaylı planı kullan.

## 1. Ürün kararları

- **Amaç** — Kullanıcı kim, bu ekranda hangi soruya cevap bulmalı veya hangi işi bitirmeli?
- **Öncelik** — İlk bakışta görülecek bilgi hangisi? Birincil eylem varsa etiketi, hedefi ve sonucu ne?
- **Kapsam** — Hangi bölümler, gerçek içerikler ve durumlar gerekli? Hangi platform, genişlikler, temalar ve teslim türleri kapsamda?
- **Kaynak** — Verilen ürün brief’ini, ekranı ve marka varlıklarını kullan. Mevcut projeden belli olan bilgileri yeniden sorma. Benchmark varsa hangi yerleşim özelliğinin örnek alındığını yaz.

## 2. ADS kaynaklarını doğrula

Yayımlanmış ADS bileşenlerini ve semantik değişkenlerini esas al. Figma bağlantısı verilmişse instance, varyant, değişken ve mod bağlantılarını incele. Kod tesliminde seçilen parçanın hedef dağıtımda bulunduğunu, kanonik adını ve varyantını ads.config.json üzerinden doğrula. Güncel değeri kaynaktan çöz. İkinci bir token listesi oluşturma.

Model, ürünün ihtiyacına göre mevcut ADS parçalarıyla yeni bir bölüm düzeni kurabilir. Örneğin bir hizmet anlatımında başlık, görsel ve ADS Button’ı iki sütunda birleştirebilir. Yeni bir kontrol, durum, varyant, token veya eksik Code Connect eşlemesi gerekiyorsa bunu planda açıkça belirt. Yeni ADS öğesi onaylandığında Figma kaynağı, konfigürasyon, paket, test ve dokümantasyon adımlarını tüketici ekrandan önce tamamla.

## 3. Ekran planını sabitle

Bölümleri okuma sırasıyla aşağıdaki tabloya yaz. Çok bölümlü ekranlarda ürün kompozisyonlarını ve ADS eksiklerini aynı planda göster, tek onay al. İstenen her bölüm için bir satır bulunmalı.

| Bölüm ve amacı | İçerik ve eylem | Yerleşim ve yüzey | ADS bileşeni, varyantı ve görsel | Dar genişlik ve özel durum |
|---|---|---|---|---|
| [Bölüm adı ve kullanıcı ihtiyacı] | [Başlık, veri, eylem ve hedef] | [Sütun, hizalama, yüzey rolü] | [Doğrulanmış instance veya ürün kompozisyonu] | [Neyin sarıldığı, taşındığı veya gizlendiği] |

Sayfa türüne göre kompozisyon seç. Tanıtım sayfasında görselli hero, kanıt, medya bölümü ve kapanış eylemi için proje kompozisyon rehberini uygula. Dashboard ve portallarda masaüstünde (≥ 1200 px) Sidebar ve Page Header birlikte zorunludur. Tablet ve mobilde (< 1200 px) ikisinin yerine Web App Mobile Header ve Mobile Drawer kullan. Özeti ve detayları kullanıcının kararına göre sırala. Formda alanları görev sırasına göre grupla. Mevcut ekranın migrasyonunda ürün içeriğini, logosunu ve akışını koru, karşılığı olan parçaları ADS instance’larıyla değiştir.

## 4. Yerleşimi ölçülebilir biçimde tarif et

| Karar | Uygulama kuralı | Kabul ölçütü |
|---|---|---|
| Ana eksen | İçerik sınırını, kolonları ve kenar boşluğunu planla. Aynı gruptaki başlık, kart ve tabloyu ortak eksene oturt. | Başlık ve ilk içerik aynı hizada başlar. Tam genişlikteki yüzey içinde içerik ekseni korunur. |
| Boşluk | Başlık–açıklama, grup içi, kart içi ve bölümler arası ilişkiler için ADS spacing ölçeğinden değer seç. Seçilen tokenları ekran planına bir kez yaz. | Başlık kendi açıklamasına sonraki gruptan daha yakındır. Aynı ilişki ekran boyunca aynı boşluğu kullanır. |
| Boyutlandırma | Figma’da içerik akışına Auto Layout ver. Alanı paylaşan öğede Fill, içeriği saran eksende Hug kullan. Kodda aynı davranışı grid veya flex ile kur. Sabit ölçüyü bileşen anatomisi ya da görsel oranı gerektirdiğinde kullan. | Açıklama bir satır uzadığında kart büyür ve sonraki bölüm aşağı kayar. Buton etiketi kesilmez. |
| Performans göstergeleri | KPI Card’ı yalnızca web uygulamalarında kullan. Tek metrik için Single, ilişkili üç metrik için ayraçlı Multiple seç. | Her metrikte en fazla bir yön göster. Artış yeşil, düşüş kırmızı olmalı. |
| Tekrarlanan kartlar | Stats Card’ı yalnızca web sitelerinde sabit sayılar ve başarılar için kullan. Yan yana kartlara eşit genişlik (Fill) ve eşit aralık ver. Content Card’ları sırada en fazla üç adet ve Fill yerleştir. İçerik sığmadığında kolon sayısını azalt. | Kart dizilimi ara genişliklerde de okunur. Mobilde okuma sırası korunur. |
| Taşma | Clip content’i görsel maskesi veya tanımlı kaydırma alanında kullan. Sayfa ve içerik sarmalayıcılarında taşmanın nedenini düzelt. | Uzun başlık, odak halkası ve son satır görünür. Sabit eylem son içeriği örtmez. |

## 5. Görsel kararları role bağla

Sayfa başlığı, bölüm başlığı, kart başlığı ve gövde için yayımlanmış ADS metin stillerini seç. Aynı roldeki metinlerde stili koru. Zemin, içerik, ikon, kenarlık ve etkileşim durumlarını ilgili semantik değişkene bağla. İkon gruplarında uygun tinted yüzeyi, tanıtım alanlarında içerikle uyumlu yayımlanmış gradient stilini kullan. Her görsel alan için konu, oran ve kırpma odağını tarif et. Tema kapsamdaysa aynı kompozisyon ve instance’lar üzerinde modu değiştirerek kontrol et.

## 6. Etkileşim ve durumlar

Her eylem için tetikleyiciyi, hedefi ve görünür sonucu belirt. Veri kullanan bölümlerde anlamlı olan yüklenme, boş, hata ve dolu durumlarını tanımla. Örneğin filtre sonucu boşsa filtre erişilebilir kalır ve sonuç alanı temizleme eylemini sunar. Etkileşimli öğelerde ADS’nin desteklediği klavye, odak ve devre dışı durumlarını koru. Yeni ve onaylı davranışı kodda odaklı bir hook’a al, görsel kararları sunum katmanında tut.

## 7. Erişilebilirlik

Bu ölçütleri ekran planına dahil et. Figma’da görsel kararları ölç ve beklenen davranışı tanımla. Çalışan arayüzde klavye, ekran okuyucu ve sistem ayarlarıyla doğrula.

| Konu | Uygulama ve kabul ölçütü |
|---|---|
| Kontrast ve durumlar | Kapsamdaki her temada gerçek zemin üzerinde normal metin için en az 4.5:1, büyük metin için 3:1 kontrast sağla. Büyük metin eşiği web’de 24 CSS px veya kalın yazıda yaklaşık 18.7 CSS px’tir. Kontrolü veya durumunu tanımak için gerekli görsel işaretlerde en az 3:1 hedefle. Hata, seçim ve başarıyı metin, ikon veya biçimle de belirt. |
| Klavye ve odak | Web’de her eyleme klavyeyle ulaş ve eylemi çalıştır. Odak sırası görev akışını izlemeli, ADS odak göstergesi görünür kalmalı. Sabit başlık ve alt çubuk odaktaki öğeyi örtmemeli. Dialog açıldığında odağı içine al, açıkken içinde tut ve kapandığında tetikleyiciye döndür. |
| Anlam ve erişilebilir ad | Gezinmede bağlantı, işlemde düğme semantiğini sağlayan ADS bileşenini kullan. İkon düğmesine eylemi anlatan ad ver (ör. “Filtreleri aç”). Dekoratif ikonları ekran okuyucudan gizle. Form alanını görünür etiketi ve varsa hata mesajıyla programatik olarak ilişkilendir. Ekran okuyucuyla ad, rol, durum ve okuma sırasını kontrol et. |
| Dokunma alanı | Mobilde bağımsız kontroller için proje hedefi web’de en az 44 × 44 CSS px, yerel uygulamada platformun dokunma hedefidir. Küçük ikonun çevresindeki etkileşim alanını ölç. Komşu hedeflerin alanları çakışmamalı. |
| Metin büyütme | Web’de metni %200’e, mobilde sistem yazısını desteklenen büyük boyuta getir. Başlıklar sarılmalı, kartlar uzamalı, tüm eylemler ve son içerik erişilebilir kalmalı. |
| Azaltılmış hareket | Sistem azaltılmış hareket tercihini aç. Web’de `prefers-reduced-motion` tercihine uy. Dekoratif hareketi kaldır, geçişi sadeleştir ve işlemin sonucunu sabit metin veya durum göstergesiyle de ilet. |

Yayımlanmış ADS bileşeni veya token eşleşmesi bu ölçütlerden birini karşılamıyorsa etkilenen bileşeni, modu, durumu ve gözlenen sonucu kaydet. Önce uygun yayımlanmış eşleşmeyi kontrol et. Sistem değişikliği gerekiyorsa mevcut ADS onay sürecini izle.

## 8. Teslim öncesi kabul

- Hedeflenen en dar, ara ve en geniş görünümde gerçek içerikle ekranı incele. Uzun Türkçe etiket, iki satırlı başlık, eksik görsel ve boş veri gibi ilgili örnekleri dene.
- Her plan satırını teslimdeki görünür karşılığıyla eşleştir. Figma ve kod birlikte istenmişse aynı içerik ve genişlikte bölüm sırası, hizalama, boşluk ve eylem davranışını karşılaştır.
- Figma’da instance, değişken, tema ve yeniden boyutlandırmayı kontrol et. Çalışan arayüzde eylemleri, klavye sırasını, görünür odağı ve kaydırmayı dene. Proje denetimini çalıştır: `node .agents/skills/adeso-design-system/scripts/audit-ads.mjs dist`.
- Teslimde kontrol edilen ekranları, genişlikleri, durumları ve varsa açık kalan kararları kısaca bildir. Yalnızca gerçekten denenen kontrolleri doğrulanmış olarak işaretle.

### Zorunlu tasarımcı gözüyle inceleme

Her ekranı teslimden önce hedef genişlikte, %100 yakınlaştırmada ve gerçek içerikle incele. İlk bakışta amaç anlaşılıyor mu? Başlık, açıklama ve ana eylem amaçlanan sırada okunuyor mu? Uzun başlığın satır kırılımını, gövde ve etiketlerin okunurluğunu kontrol et. Vurgu yanlış öğedeyse yayımlanmış ADS metin stilini, sütun genişliğini veya boşluğu düzelt.

Ardından tam sayfayı ve ilişkili ekranları yan yana incele. Her bölümün düzeni anlattığı ilişkiyi görünür kılmalı. Örneğin Keşif, Uygulama ve Teslim bölümünde sıra ve her aşamanın çıktısı okunabilmeli. Hizmet karşılaştırmasında ortak özellikler hizalanmalı. Tekrarlanan kart dizileri, gereksiz boşluklar ve birbirine rakip başlıklar için kompozisyonu yeniden değerlendir.

Teslimde incelenen ekranı ve genişliği, tipografi ve kompozisyona ilişkin somut gözlemi, varsa düzeltmeyi kaydet. Düzeltmeden sonra ekranı yeniden görüntüle. Görsel inceleme yapılamadıysa bu kabul ölçütünü “doğrulanmadı” olarak bildir.

## Kısa çağrı metni

ADS uygulama brief’ini ve güncel proje kurallarını uygula. Ürün hedefi: […]. İstenen ekranlar ve içerik: […]. Referans veya mevcut proje: […]. Verilen bilgilerle ekran planını oluştur, yerleşim kararlarını ve ADS eksiklerini tek planda göster. Onaylanan planı uygula ve kabul ölçütleriyle doğrula.
