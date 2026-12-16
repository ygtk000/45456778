# Idle Mandal Tycoon: Oyun Tasarım Belgesi

Bu belge, `/grill-me` oturumunda kullanıcıyla birlikte verilen tüm tasarım kararlarını toplar. Henüz kod yoktur; bu belge geliştirmenin başlangıç noktasıdır.

> **Hatırlatma (oyun bittiğinde):** Kullanıcı, oyun bittiğinde **leaderboard** bölümünün (diğer oyuncularla karşılaştırma) eklenmesinin hatırlatılmasını istedi. Ayrıntıları 11. bölümde.

---

## 1. Özet

- **Oyun adı:** Idle Mandal Tycoon
- **Tür:** Katmanlı rebirth (prestij) sistemli, hikâye ağırlıklı idle / tycoon.
- **Tema:** İTÜ rektörü Prof. Dr. Hasan Mandal'ı çocukluğundan rektörlüğe kadar yönetiriz. Rektörlükten sonra farklı işletmeleri yönetiriz; her işletme ayrı ve ciddi bir idle sistemidir.
- **Oyuncu ritmi:** Günde 5–10 kısa giriş; ilk günlerde daha sık.
- **Gerçek para mekaniği yok:** Reklam yok, satın alma yok. (Oyun içi para birimleri bundan bağımsızdır.)
- **Ton:** Resmi dil + ironi. Gerçek ad kullanılır. Oyunun hiçbir yerinde "kurgudur" tipi bir ibare yer almaz.
- **Kapsam kararı:** Tüm özellikler ilk sürümde tam derinlikte gelecek (kısıtlama istenmedi). Geliştirme sırası ayrıca planlanacaktır.

## 2. Teknoloji

- Web uygulaması, **PWA** (kurulabilir, çevrimdışı çalışır). Bu repodaki PWA altyapısı (`sw.js`, `manifest.json`) örnek alınabilir.
- **Hafif framework + derleme aracı:** Vite + TypeScript, arayüz için Preact ya da Svelte benzeri bir katman (seçim geliştirme başında yapılacak).
- **Kayıt:** Yerel kayıt + dosya olarak dışa/içe aktarma. Hesap gerektirmez. (Leaderboard için sunucu tarafı ayrıca gerekir, 11. bölüm.)
- **Konum:** Oyun reponun kökündedir.

## 3. Görsel ve ses

- **Stil:** Arayüz akademik evrak estetiğinde (transkript, form, kâğıt dokusu). Karakterler ve işletmeler düz vektör karikatür.
- **Ana ekran düzeni:** Tek ana ekran + açılır paneller. Ortada **Hasan'ın masası**; her şey masanın üzerindeki objelere dokunularak açılır. Masanın önünde aktif **chibi Hasan** görünür.
- **Ses:** Kısa ses efektleri + **her bölüme ve işletmeye özel müzik**. Müzik telifli parçalardan alınmaz; telifsiz kaynaklardan ya da üretilmiş olarak eklenir. Ses kapatılabilir.

## 4. Chibi Hasan

- **Tarz:** Gerçekçi karikatür chibi. Kafa büyük, tatlı; yüz hatları ve ayırt edici özellikler gerçeğe benzer.
- **Görsel referans:** LoL TFT (Teamfight Tactics) chibi tarzı birebir uygulanır: kafa gövdeyle neredeyse eşit ve yana eğik, minik gövde, iri tombul eller, kocaman ayakkabılar; renkli irisli, kalın üst kapaklı, büyük parlamalı gözler; kalın kaşlar; saç altı ve çene altı yumuşak gölgeler, kenar ışığı, doygun renkler, kontur yok; el sallama, zıplama ve göz kırpma animasyonu. Riot'un kendi çizim/model dosyaları kullanılmaz; çizimler bu tarzda özgün olarak yapılır.
- **8 evre**, prolog bölümleriyle eşleşir (kariyer boyunca fiziksel evrim görülür):
  1. Çocuk (Eskişehir)
  2. Lise öğrencisi
  3. ODTÜ öğrencisi
  4. Doktora öğrencisi (Newcastle)
  5. Doçent / profesör
  6. Rektör yardımcısı (Sabancı)
  7. YÖK yöneticisi
  8. TÜBİTAK başkanı
  - Rektörlük aşaması için ek bir son görünüm.
- **Nerelerde görünür:** Ana ekranda masanın önünde (her zaman, tepki verir, tıklanınca küçük animasyon yapar); üst barda küçük portre; hikâye sahnelerinde büyük çizim; her işletmede mini kameo (iş kıyafetiyle).
- **İfadeler ve tepkiler:** Temel duygular (mutlu, üzgün, şaşırmış, sinirli, yorgun, gururlu); statlara bağlı duruş (sevilirlik yüksekse gülümser, saygınlık yüksekse dik durur, vicdan düşerse gölgeler artar); olay tepkileri (baskın, skandal, başarı, minigame sonu); boşta durma animasyonları (kahve, evrak imzalama, telefon).

## 5. Oyun akışı

### 5.1 Prolog (8 bölüm)

Her rebirth'te önce çocukluktan rektörlüğe giden hikâyesel kısım oynanır; oyuna prolog hissi verir.

| # | Bölüm | Not |
|---|---|---|
| 1 | Eskişehir çocukluk | Radyo, ansiklopedi, fizik merakı |
| 2 | Lise ve üniversite sınavı | Üniversite sınavı anı |
| 3 | ODTÜ Metalurji | Lisans, laboratuvar, ilk yayın |
| 4 | Newcastle doktora | Seramik araştırma, tez, savunma |
| 5 | Doçentlik ve profesörlük | Yayın, proje, hakem raporu |
| 6 | Sabancı rektör yardımcılığı | İlk yöneticilik |
| 7 | YÖK | Yükseköğretim yönetimi |
| 8 | TÜBİTAK başkanlığı | Son bölüm; ardından İTÜ rektörlüğü |

- Prolog **okunan ve karar verilen bir hikâyedir** (tasarım: `docs/superpowers/specs/2026-12-14-hikayeli-prolog-design.md`, içerik: `docs/superpowers/specs/2026-12-14-hikaye-defteri.md`). Tıklama ekonomisi ve prolog yükseltmeleri yoktur; ekrana dokunmak metni ilerletir.
- Her bölüm: bölüm kapısı, kısa sayfalı sahne zinciri (2–3 seçenek), bir ya da iki **sınav anı** (30–90 saniyelik beceri oyunu; parlak, yeterli, zayıf), yaşanan yola göre değişen kapanış sahnesi ve bölüm özeti.
- Seçimler gizli **izler** (Merak, Disiplin, Çevre, Hırs, Vicdan), **bayraklar** ve sekiz geri dönen **tanıdık** biriktirir.
- İlk hayatta prolog tek oturumda, yaklaşık **1–2 saat** sürer. İdle ritmi rektörlükte başlar.
- Prolog biterken izler ve sınav kademeleri **kariyer birikimine** çevrilir: rektörlüğün başlangıç Bilgi/sn'si, tık gücü ve Bilgisi (ortalama yolun 0,5–2 katı).
- Gerçek bilgiler resmi kaynaklara dayanır (TÜBİTAK, İTÜ, TÜBA özgeçmişleri). Lisans okulu bilgisi kaynaklarda farklı geçtiği için ODTÜ (çoğunluk kaynak) kullanıldı; çocukluk ve anılar kurgusal olarak yazılır.
- **Tekrar oynanabilirlik:** Her yeni hayatta prolog yeniden oynanır; geniş dallanma başka sahneler ve kapanışlar açar. Görülmüş sahneler hızlı geçilir. Önceki bir yol kayıtlıysa oyuncu prologu geçen hayatın yolundan **geçebilir**; o zaman yeni sahne ya da koleksiyon kazanılmaz.

### 5.2 Rektörlük

- **Görevler (hepsi bir arada):** Gelen kutusu + karar kartları, öğrenci Instagram DM sohbetleri ve rektörün günlük takvimi.
- **Görüşme ve talep türleri:** Öğrenci DM talepleri (burs, yurt, harç, kantin zamları, kulüp bütçesi, sınav itirazları), bakanlık ve kurum görüşmeleri, sanayici ve iş dünyası görüşmeleri, uluslararası ve akademik görüşmeler.
- **Statlar: Sevilirlik ve Saygınlık**
  - İşletme çarpanı olarak çalışır (sevilirlik kantin/yurt gibi müşteri işlerini, saygınlık arsa/teknokent/havacılık gibi yatırım işlerini besler).
  - Kilit açıcı eşikler (yeni görevler, işletmeler, hikâye sahneleri).
  - İki stat birbirini dengeler (sert karar saygınlığı artırırken sevilirliği düşürebilir, ve tersi).
  - Seçimler hikâyeyi çatallar (Hasan'ın ne tür bir lider olduğunu belirler).

### 5.3 Tıklama eylemi (aktif oynanış)

- Her bölümde **bölüme özel eylem** vardır (Prolog: "Ders çalış", Rektörlük: "İmza at", Kantin: "Yemek servis et", Çiftlik: "Hasat et").
- Bazı bölümlerde ayrıca **sürükle-eşleştir** mini oyunları bulunur.
- Otomasyonlar açıldıkça elle yapılan iş azalır ve oyun gerçek idle'a dönüşür.

### 5.4 Minigame'ler (para kazandırır, her zaman oynanamaz)

- **Başlangıç oyunları:** Evrak ve imza yarışı (rektörlük), Kantin servis hızı (kantin).
- **Katmanla gelenler:** Vakıf: bağış kampanyası yönetimi. Holding: yönetim kurulu pazarlığı. 4. katman: her yol için birer özel oyun.
- **Açılma kuralı:** Bekleme süresi (oynayınca bir süre kilitlenir) + günün saatine bağlı pencereler (öğle yoğunluğu, final haftası gibi).
- **Ödül:** Anlık kazanç; o anki işletme gelirine orantılı olduğu için oyun ilerledikçe değerini korur.
- **Hayaletler:** Minigame'i oynamazlar; bekleme süresini kısaltır ya da pencereyi uzatırlar.

## 6. Oyun giriş ritmi (günde 5–10 giriş)

- İlk günlerde kısa zamanlayıcılar (30 sn – 5 dk); gün ilerledikçe uzar.
- **Çevrimdışı limit:** Başta 2 saat; ağaç yükseltmeleriyle 8–12 saate çıkar.
- **Dolan depo:** Kaynak deposu dolar ve girişi gerektirir, ama ceza yoktur.
- Günün saatine bağlı fırsat ve minigame pencereleri.
- **İlk gün akışı:** Tüm menüler ve bildirimler ilk girişte görünür ama kilitlidir; ilerledikçe açılır, böylece hedefler baştan bilinir.

## 7. İşletmeler (rektörlükten sonra)

Hepsi portföy modelindedir: aynı anda arka planda çalışır, ortak bir merkezden yönetilir, ortak bir meta kaynağa ve ortak prestij ağacına bağlıdır. İlk 3 işletme rektörlükte açılır; kalan 4'ü Holding katmanında gelir.

### 7.1 Kantin (ilk 3'ten biri)
Müşteri akışı ve kuyruk (ders arası/öğle dalgaları, kasa ve personel); menü ve tarif geliştirme; mutfak üretim zinciri (malzeme → hazırlık → pişirme → servis); şube açma ve zincirleşme.

### 7.2 Arsa (ilk 3'ten biri)
Arsa → bina → kira zinciri; şehir haritası ve mahalle geliştirme; piyasa dalgalanması ve zamanlama; kampüs çevresi etkisi (sevilirlik ve saygınlık değeri etkiler).

### 7.3 Çiftlik (ilk 3'ten biri)
Ekim-hasat ve mevsim döngüsü; hayvancılık ve üretim zinciri; kantinle tedarik bağlantısı; araştırma ve sera teknolojisi.

### 7.4 Seramik ve malzeme fabrikası (Holding)
Mandal'ın uzmanlık alanı. Hammadde → fırın → ürün zinciri; fırın sıcaklığı ve kalite dengesi; malzeme Ar-Ge ağacı; sipariş ve sözleşme sistemi.

### 7.5 Teknokent ve girişim fabrikası (Holding)
Start-up portföyü (farklı sektör, risk ve getiri); ekip ve mühendis yönetimi; patent ve fikri mülkiyet.

### 7.6 Havacılık ve uzay şirketi (Holding)
Roket ve uydu üretim hattı; fırlatma pencereleri ve görev zamanlaması.

### 7.7 Özel yurt (Holding)
Oda doluluk ve fiyat dengesi; bina genişletme ve ek hizmetler; sakin memnuniyeti ve şikayetler (sosyal medyaya yansır).

### 7.8 Sinerjiler
Çiftlik → Kantin (tedarik); Seramik → Havacılık; Teknokent → Seramik ve Havacılık; Arsa → Yurt ve Kantin.

## 8. Gölge hat (kara para ve riskli işler)

- Oyuncu karakteri kötü değildir, ama meşru olmayan yollardan para kazanmaya yönelebilir.
- **Türler:** Kaçak arsa ve imar, kara para aklama zinciri, kaçak ticaret ve çıkar.
- **Her işletmeye bir riskli seçenek** gelir (ör. kantinde kaliteden kısma, yurtta kapasite aşımı, teknokentte sahte metrik); kazancı artırır, denetim ölçeğini doldurur.
- **Aklama zinciri güçlü ama "op" değil:** Kapasite sınırı ve yüksek komisyon; şüphe birikimi ve soğuma süresi; aklanabilecek miktar işletmelerin temiz cirosuyla sınırlı.
- **Riskin bedeli:**
  - Denetim ölçeği; dolunca **baskın** (birikimin bir kısmı gider).
  - İtibar kaybı (tüm işletme çarpanları düşer).
  - Hayalet kaybı (bir yönetici hayalet bir süre çalışamaz).
  - Yüksek getiri çarpanı (riske değsin diye).
- **Vicdan göstergesi:** Hikâye sonlarını, sosyal medya tonunu, gölge dalının açılmasını ve hayalet/karakter tepkilerini etkiler.
- **Sosyal medya bağlantısı:** Yakalanınca öğrenciler paylaşır, özel kalem müdürü bildirim getirir.

## 9. Sosyal medya (oyun içi)

- **Tarz:** Kısa gönderi akışı (X/Twitter benzeri).
- **Gönderi üretimi:** Olay şablonlarıyla tetiklenen, **çeşidi bol** gönderiler; rastgele kampüs gündemi. Kategoriler: kantin ve yemek şikayetleri, ders-sınav-not esprileri, kampüs ve yurt yaşamı, rektör ve skandal gündemi.
- **Son aşama:** Oyuncular da öğrenci gibi gönderi yazabilir (serbest metin + sunucuda otomatik filtre). Leaderboard ile birlikte gelir.

## 10. Rebirth sistemi (4 katman)

Her katman bir öncekinden çok daha uzun sürer, daha büyük kalıcı bonus ve yeni mekanik verir.

| Katman | Ad | Sıklık | Yeni mekanikler |
|---|---|---|---|
| 1 | **Yeni Hayat** | 2–3 günde bir | Prolog yeniden (yeni dallar); kalıcı puan ağacı; hayalet yöneticiler |
| 2 | **Vakıf** | Haftalar | Burs fonu dağıtımı; bağış kampanyaları (+ bağış kampanyası minigame'i) |
| 3 | **Holding** | Aylar | Şirket satın alma ve birleşme; yeni işletme türleri (7.4–7.7); yönetim kurulu karar kartları (+ yönetim kurulu pazarlığı minigame'i) |
| 4 | **Üç yol** | Uzun vadeli | Uluslararası Üniversite Başkanlığı, Bilim Devleti, Gölge İmparatorluğu. Vicdan ve oyun tarzına göre açılır; yollara özel minigame'ler |

- **İlk rebirth:** 2–3 gün sonra.
- **Kalıcı puan ağacı:** Bilgi (kariyer birikimi, çevrimdışı, araştırma), İnsan (sevilirlik, hayalet slotları, sosyal medya), İş ve Ticaret (işletme çarpanları, otomasyon), Gölge (riskli iş kapasitesi, denetim direnci).
- **Hayalet koşular:** Her geçmiş hayat bir hayalet olur ve bir işletmeye **yönetici** olarak yerleştirilir (yönetici olan işletme otomatik çalışır). Tipi prologda biriken izlere göre belirlenir (vicdan düşükse Gölge); seviyesi o hayatın gelirine göre; slot sayısı sınırlıdır ve katmanla artar.
- **Vakıf rebirth'inde kalanlar:** Anı kartları, rozetler ve koleksiyon; hayaletler emekli olup küçük kalıcı bonus bırakır.
- **Meydan okuma koşuları:** Temiz el (hiç riskli iş yapmadan), Sadece işletmeler, Popülist (sevilirlik %100 saygınlık düşük), **Evil Mandal** (sevilirlik ve saygınlık az, korkulan rektör). Tamamlayınca kalıcı rozet ve bonus.
- **Miras koleksiyonu:** Anı kartları, madalya ve rozetler, hikâye sonları, ofis eşyaları ve dekor.
- **Uç oyun:** Hikâye finali + sonsuz mod; yeni içerik güncellemelerle; koleksiyon tamamlama.

## 11. Leaderboard (en son aşama) ve sosyal özellikler

> **Hatırlatma:** Oyun tamamlandığında kullanıcıya leaderboard'u eklemeyi hatırlat.

- **Sıralama ölçütleri (ayrı tablolar):** Toplam Miras Puanı, sezonluk gelir, meydan okuma tamamlama, kara para ilişkisi.
- **Oyuncu gönderileri:** Serbest metin + otomatik filtre (küfür ve kişisel veri filtresi sunucuda çalışır).
- **Hile önleme:** Makul sınır kontrolü; sunucu imkânsız değerleri (ör. 1 saatte aşırı yüksek puan) reddeder.
- **Sunucu gerekir:** Saf PWA tek başına yetmez; sunucu tarafı (kayıt, skor doğrulama, filtre) ayrıca tasarlanacak.

## 12. Para birimleri ve kaynaklar

Her bölümün kendi kaynağı + ortak meta kaynak:
- Prolog: Bilgi.
- Rektörlük: Sevilirlik ve Saygınlık.
- İşletmeler: TL ve kendi kaynakları (ekin, malzeme, arsa m² vb.).
- Hepsi ortak bir **prestij kaynağına (Miras Puanı)** dönüşür.

## 13. Karakterler

- **Chibi Hasan:** 4. bölüm.
- **Özel kalem müdürü (kurgusal asistan):** Bildirimleri getirir (baskın, sosyal medya olayları vb.).
- **Öğrenci temsilcisi:** Öğrencilerin sesi; sosyal medya ve DM'lerde sık görünür.
- **Rakip rektör adayı / rakip holding:** Hikâye sürtüşmesi.
- **Gölge "Tüccar" (kurgusal):** Riskli ve kara para işlerini öneren karakter.
- **Gazeteci ve haberci:** Olayları haberleştirir.

## 14. Henüz belirlenmemiş

- Tüm sayısal denge değerleri (maliyetler, gelirler, katman süreleri, minigame ödül oranları).
- Metin içeriği (bölüm hikâyeleri, gönderi şablonları, DM metinleri, kart metinleri).
- Framework seçimi (Preact / Svelte) ve geliştirme sırası.
- Sezon temaları ve sezon süresi (leaderboard).
