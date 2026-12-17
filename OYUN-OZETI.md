# Idle Mandal Tycoon: oyunun bütün hâli

> **Gemini'ye not:** Bu metin, geliştirilmekte olan bir tarayıcı oyununun tam özetidir. Oyunun yapımcısıyla birlikte oyunu düşünmen, eleştirmen ve yeni fikirler üretmen için yazıldı. Oyunun neredeyse tamamı kodlandı ve çalışıyor; çevrimiçi özellikler, ses ve müzik de yapıldı. Sayısal dengenin cilası, erişilebilirlik ve performans kaldı. En sonda açık sorular ve sıradaki işler listesi var. Fikir önerirken mevcut sistemlerle nasıl bağlanacağını da düşün: oyunun bütün parçaları birbirini besleyecek şekilde kuruldu.

---

## 1. Kısaca oyun

- **Ad:** Idle Mandal Tycoon.
- **Tür:** Hikâye ağırlıklı idle / tycoon oyunu. Dört katmanlı rebirth (prestij) sistemi var.
- **Konu:** İTÜ rektörü Prof. Dr. Hasan Mandal'ın hayatı. Oyuncu Hasan'ı Eskişehir'deki çocukluğundan başlayıp gerçek kariyer basamaklarından geçirerek İTÜ rektörlüğüne getirir. Rektörlükten sonra işletmeler kurar: kantin, arsa, çiftlik, sonra yurt, seramik fabrikası, teknokent, havacılık ve uzay. İsterse "gölge hat"ta kara paraya bulaşır. Sonra hayatını yeniden yaşar; her yeni hayatta öncekilerden kalıcı güç taşır.
- **Ton:** Hafif ve sevecen mizah. Resmi dil + ironi. Gerçek ad ve gerçek kariyer kullanılır. Çocukluk anıları ve ayrıntılar uydurmadır ama sevgiyle yazılır. Oyunun hiçbir yerinde "bu bir kurgudur" türü bir uyarı yazısı yoktur; bu yapımcının kesin kararı.
- **Platform:** Tarayıcıda çalışan, telefona kurulabilen web uygulaması (PWA). Çevrimdışı çalışır. Dikey telefon ekranı için tasarlandı (390 px ve 360 px genişlikte test ediliyor).
- **Gerçek para yok:** Reklam yok, satın alma yok.
- **Oyuncu ritmi:** Günde 5–10 kısa giriş. İlk günlerde zamanlayıcılar kısa (30 sn – 5 dk), ilerledikçe uzar. Oyun kapalıyken de ilerler (çevrimdışı ilerleme, başta 2 saat sınırlı, yükseltmelerle uzar).

## 2. Görsel dil

- **Ana sahne:** Her bölümün ana ekranı bir "masa sahnesi". Hasan belden yukarısı görünür şekilde masasının arkasında durur, masada tıklanabilir eşyalar vardır (telefon, evrak, dizüstü, kahve vb.). Her eşya bir paneli açar.
- **Karakter tarzı:** TFT (Teamfight Tactics) tarzı chibi: büyük, yana eğik kafa, minik gövde, iri tombul eller, kocaman ayakkabılar, parlak renkli gözler, kalın kaşlar, yumuşak gölgeler, kontur yok. Sıcak ve sevimli.
- **Arayüz kabuğu:** Sahne sıcak ve sevimliyken arayüz keskin ve modern: pahlı (köşesi kesik) kutular, ince altın çizgiler, koyu cam görünümlü yüzeyler, büyük harfli küçük etiketler. Sıradan web formu görüntüsü ve emoji kullanılmaz; ikonlar özel çizilmiş vektörler.
- **Chibi evreleri:** Hasan dokuz görünümde: çocuk, lise öğrencisi, ODTÜ öğrencisi, doktora öğrencisi, doçent/profesör, rektör yardımcısı, YÖK yöneticisi, TÜBİTAK başkanı, rektör. Rektör görünümünün ifadeleri statlara göre değişir (mutlu, gururlu, şaşırmış, yorgun).
- **Görseller:** Sahne görselleri Gemini (Nano Banana) ile üretiliyor; prompt'ları geliştirici yazıyor, yapımcı Gemini'de çizdiriyor, sonra oyuna kesilip yerleştiriliyor. Rektörlük, sekiz prolog evresi ve yedi işletmenin odaları çizildi. Sekiz tanıdığın da chibi portresi var; hikâye kartında konuşanın yüzü görünür. Cevdet ve Kemal genç oldukları bölümlerde genç hâlleriyle çizildi.
- **Ses:** Sahneye göre beş müzik (prolog, rektörlük ve işletmeler, gölge hat, sınav, minigame), aralarında yumuşak geçiş. Sıcak, parlak, hafif büyülü efektler: dokunuş (art arda dokunuşlarda perde tırmanır), alım, toplu alım, bildirim, sayfa, seçim, sayaç tıkırtısı (son saniyelerde hızlanır), doğru/yanlış, bölüm sonu fanfarı, rozet, yeni hayat, yeni tanıdık, denetim alarmı. Müzik ve efektler ayrı ayrı açılıp kısılabilir.
- **Üst bar (HUD):** Solda yuvarlak çerçevede Hasan'ın yüz portresi, evre numarası ("Evre 9/9"), kaçıncı hayat olduğu (Roma rakamıyla), bölüm adı ve rektörlükte iki stat çubuğu. Sağda para birimleri (Bilgi ampul ikonuyla, TL ₺ ikonuyla), her birinin saniyelik artışı.
- **Bölüm hedefi çubuğu:** Prologda ekranın altında "Bölüm hedefi n / m" yazısı ve yükleme ekranlarındaki gibi eğik çizgili (/ / /), parıltılı altın bir ilerleme çubuğu.
- **Alt raf:** Ekranın altında ikonlu düğmeler (Gelişim, Oyunlar, Miras vb.). Dörtten fazlası "Daha" çekmecesine gider. Ortada büyük ana eylem düğmesi ("İmza at" gibi).
- **Mekân şeridi:** Rektörlükte ekranın üstünde Rektörlük, Kantin, Arsa, Çiftlik... sekmeleri; kilitliler şartıyla görünür, yatay kaydırılır.

## 3. Karakterler

- **Hasan Mandal:** Oyuncunun yönettiği karakter.
- **Özel Kalem Müdürü Nurten Hanım:** Asistan. Bildirimleri o getirir ("Efendim, gelen kutunuz doldu..."). Bildirimlerde yüz portresiyle görünür.
- **Öğrenciler:** DM'lerde ve kampüs sosyal medya akışında konuşurlar (öğrenci ağzıyla, esprili).
- **Tüccar (şapkalı misafir):** Gölge hattın kapısını açan, kirli işler öneren gizemli adam.
- **Rakip holding temsilcisi:** Yönetim kurulu pazarlığında karşı masada.
- **Hayaletler:** Hasan'ın önceki hayatları; yarı saydam, süzülen bir Hasan olarak görünür ve işletmelerde yöneticilik yapar.
- **Bursiyerler:** Vakfın okuttuğu öğrenciler (adı ve memleketiyle).
- **Yabancı rektörler:** Rektörler zirvesi oyununda.

## 4. Para birimleri ve kaynaklar

| Kaynak | Nedir | Nereden | Nereye |
|---|---|---|---|
| **Bilgi** | Ana kaynak | Prolog ve rektörlükte tıklama ve otomasyon | Yükseltmeler, bölüm hedefleri, işletme ihaleleri, Ar-Ge |
| **Sevilirlik / Saygınlık** | Rektörlük statları (0–100) | Rektörlük kararları, binalar, hizmetler | Çarpanlar, kilitler, hikâye sonları |
| **TL** | İşletme parası | Satış, kira, ürün, uydu, telif | İstasyon, bina, tarla, şirket, proje |
| **Ürün** | Çiftlik ürünleri | Hasat, hayvanlar | Pazar ya da kantine tedarik |
| **Kara para** | Harcanamaz | Tüccar işleri, riskli seçenekler | Aklanınca TL olur |
| **Vicdan** | Ahlak göstergesi (−50 ile +10) | Seçimler | Sahne karanlığı, gündem, sonlar, yollar |
| **Miras Puanı (MP)** | 1. katman puanı | Yeni hayat | Kalıcı ağaç |
| **Vakıf Puanı (VP)** | 2. katman puanı | Vakıf kurmak | Mütevelli ağacı |
| **Hisse** | 3. katman puanı | Holding kurmak | Yönetim ağacı |
| **Nişan** | 4. katman puanı | Yol kurmak | Nişan ağacı |
| **Fon** | Vakıf parası | Bağış, kampanya, minigame | Bursiyerleri okutmak |

Sayılar `break_infinity` ile çok büyük değerlere kadar gider; "Kd" (katrilyon), "Tr", "Mr" gibi Türkçe kısaltmalarla yazılır.

## 5. Prolog: çocukluktan rektörlüğe (8 bölüm)

Prolog okunan ve karar verilen bir hikâyedir. Tıklama ekonomisi, ana eylem düğmesi ve prolog yükseltmeleri yoktur; ekrana dokunmak metni ilerletir. İlk hayatta tek oturumda, yaklaşık 1–2 saatte biter (bölüm başına 6–12 dakika). İdle ritmi rektörlükte başlar.

**Bir bölümün akışı:**
1. **Bölüm kapısı:** Bölüm adı, yıl ve yer. Arkada o evrenin masa sahnesi.
2. **Sahne zinciri:** Her sahne telefonda bir ekranı geçmeyen kısa sayfalardan oluşur. Sonunda 2–3 seçenek ya da "Devam" vardır. Seçimin sonucu hemen kısa bir cümleyle görünür; bir iz değiştiyse küçük bir etiket çıkar.
3. **Sınav anı:** Hikâyenin içinden açılan 30–90 saniyelik beceri oyunu. Sonuç üç kademe: parlak, yeterli, zayıf. Sonraki sahneler kademeye göre değişir.
4. **Bölüm sonu:** Kapanış sahnesi yaşanan yola göre değişir (her bölümde en az üç varyant). Ardından bölüm özeti: kararlar, sınav sonucu, tanışılan kişiler, kazanılan Bilgi.

| # | Bölüm | Sınav anı | Oyun |
|---|---|---|---|
| 1 | Eskişehir: Çocukluk | Radyoyu sök, geri tak | Parça sırasını hatırla ve tekrar et |
| 2 | Lise ve Üniversite Sınavı | Üniversite sınavı (zayıfsa bir yıl sonra yeniden) | Zamanlı çoktan seçmeli sorular |
| 3 | ODTÜ Metalurji | Isıl işlem deneyi | Sıcaklık eğrisini izle, doğru anda söndür |
| 4 | Newcastle: Doktora (seramik) | Fırın ateşleme ve tez savunması | Fırın sıcaklığını tut; jüri sorularına süre dolmadan en iyi cevap |
| 5 | Doçentlik ve Profesörlük | Hakem raporu | Eleştirileri düzeltmelerle eşleştir |
| 6 | Sabancı: Rektör Yardımcılığı | Kriz toplantısı | Gündem maddelerini aciliyete göre sırala |
| 7 | YÖK | Mevzuat incelemesi | Taslak yönetmelikte çelişen maddeleri işaretle |
| 8 | TÜBİTAK Başkanlığı | Proje değerlendirme | Sınırlı bütçeyi altı projeye dağıt |

**Kişilik izleri:** Seçimler ve sınav sonuçları gizli izler biriktirir: Merak, Disiplin, Çevre, Hırs ve Vicdan. Disiplin sınav anlarında süreyi ve toleransı gerçekten artırır. İzler bir hayat boyunca kalır, yeni hayatta sıfırlanır.

**Bayraklar ve tanıdıklar:** Tek tek olaylar bayrak olarak kaydedilir ("ansiklopediyi iade etmedi") ve sonraki bölümlerde koşul olur. Sekiz tanıdık bölümler arasında geri döner, her birinin ilişki değeri vardır (−2…+3): çocukluk arkadaşı Cevdet, fizik öğretmeni Nevzat Bey, ODTÜ'den laboratuvar arkadaşı Kemal, Newcastle'da danışman Prof. Whitfield, rakip akademisyen Ferit, sanayici ve mütevelli Tarık Bey, YÖK'te bürokrat Selahattin Bey, TÜBİTAK'ta genç araştırmacı Dr. Defne Yalın. Rektörlükte ilişkiye ve bayraklara göre gelen kutusuna tanıdık kartları düşer.

**Kariyer birikimi:** Prolog biterken izler, sınav kademeleri ve bölüm ödülleri rektörlüğün başlangıcına çevrilir: bir Bilgi/sn tabanı (Merak ağırlıklı), bir tık gücü tabanı (Disiplin ağırlıklı) ve bir başlangıç Bilgisi. Ortalama yol eski tıklama prologunun rektörlüğe vardığı değerlere denk gelir; en iyi yol bunun yaklaşık iki katı, en zayıf yol yarısıdır. Çevre başlangıç sevilirliğine, Hırs başlangıç saygınlığına en çok +10 ekler. Prolog tek başına Miras Puanı getirmez.

**Sonraki hayatlar:** Her hayat farklı bir hayattır; prolog yeniden oynanır ve geniş dallanma başka sahneler açar. Görülmüş sahneler hızlı geçilir. Önceki bir prolog yolu kayıtlıysa prologun başında ve her bölüm kapısında **Prologu geç** seçeneği çıkar: kalan bölümler geçen hayatın seçimleri ve sınav kademeleriyle kendiliğinden yaşanır. Bu yolla hiçbir sahne görülmüş sayılmaz, yeni dal ya da koleksiyon kazanılmaz.

## 6. Rektörlük (sonsuz bölüm)

- **Ana eylem:** "İmza at" (Bilgi). Yükseltmeler: ıslak imza seti, özel kalem ekibi, e-imza altyapısı (saygınlık 60 ister), öğrenci konseyi buluşmaları (sevilirlik 60 ister).
- **Üç görev kanalı:**
  - **Gelen kutusu:** resmi yazılar, karar kartları (yaklaşık 4 dakikada bir, en çok 6 bekler).
  - **Öğrenci DM'leri:** burs, yurt, harç, kantin zammı, kulüp bütçesi, sınav itirazı (3 dakikada bir, en çok 6).
  - **Takvim:** bakanlık, sanayici, uluslararası görüşmeler; süreli (2 saat), kaçırılırsa saygınlık −2.
  - Kanal dolunca yenisi gelmez (dolan depo), Nurten Hanım haber verir.
- **Statlar:** Sevilirlik ve saygınlık. Kararlar birini artırırken diğerini düşürebilir. İkisi de çarpan olarak çalışır (sevilirlik müşteri işlerini, saygınlık yatırım işlerini besler), eşiklerde kilit açar ve hayatın sonunu belirler.
- **Kampüs akışı:** X/Twitter benzeri öğrenci gönderileri: kantin şikâyetleri, sınav esprileri, yurt hayatı, rektör gündemi. Şablonlardan üretilir, tekrarsızdır, olaylara tepki verir (kantinde kaliteden kısılırsa kötü yorumlar, baskın olursa skandal gönderileri, vicdan düşükse rektör gündemi olumsuzlaşır).
- **Portföy:** Rektör masasındaki dizüstü; işletmelerin özeti ve açılış ihaleleri.

## 7. İşletmeler

Hepsi aynı anda arka planda çalışır. Her işletmenin kendi odası (masa sahnesi) var: Hasan iş kıyafetiyle tezgâhın arkasında, odadaki eşyalar panelleri açar. Her işletmenin kendi ana eylemi, Ar-Ge'si (Bilgi ile) ve bir riskli seçeneği var.

### İlk üç (rektörlükte açılır, Bilgi ile ihale)

| İşletme | Şart | Bedel |
|---|---|---|
| Kantin | Rektörlük | 2 trilyon Bilgi |
| Arsa | Saygınlık ≥ 55 | 30 trilyon Bilgi |
| Çiftlik | Sevilirlik ≥ 55 | 100 trilyon Bilgi |

**Kantin** (ana eylem: Yemek servis et)
- Dört istasyonlu üretim zinciri: malzeme → hazırlık → pişirme → servis. Kantinin hızı en yavaş istasyon kadardır (darboğaz vurgulanır).
- Müşteri gelişi gerçek saate göre dalgalanır: öğle 11:30–14:00 ×3, ders araları ×2, gece ×0,2. Kuyruk dolarsa müşteri gider.
- Menüde 2–5 yemek; tarifler Ar-Ge ile açılır: çay, simit, tost, mercimek çorbası, patates kızartması, menemen, sütlaç, tavuk döner.
- Şubeler; ilk şubeden sonrakiler için arsada ticari bina gerekir.

**Arsa** (ana eylem: Kira topla)
- Altı mahalle: Ayazağa, Maslak (kampüs çevresi), Sarıyer, Levent, Beşiktaş, Kadıköy. Her birinde 3 parsel.
- Dalgalanan piyasa endeksi: ucuzken al, pahalıyken sat.
- Binalar: konut, ticari (kantin şubesi yeri), öğrenci evi (sevilirlik), ofis (saygınlık). İnşaat gerçek zamanlı.
- Kira kasası 2 saatlik kirayı alır; "E-tahsilat" Ar-Ge'si otomatik toplar.
- Mahalle geliştirme; kampüs çevresinde statları da artırır.

**Çiftlik** (ana eylem: Hasat et)
- Gerçek zamanlı mevsimler (her mevsim 3 saat). Ekinler kendi mevsiminde ekilir: buğday, domates, patates, mercimek, çay, mısır.
- Kümes (yumurta) ve ahır (süt); hayvanlar silodan yem yer.
- Silo, pazar; kantine tedarik (maliyeti düşürür, popülerliği artırır).
- Ar-Ge: sera, damla sulama, tohum ıslahı, hasat makinesi, soğuk hava deposu, yem fabrikası.

### Holding'le gelen dört şirket (TL ile satın alınır)

| Şirket | Bedel | Şart |
|---|---|---|
| Özel yurt | 200 bin TL | Sevilirlik 55 |
| Seramik fabrikası | 1 milyon TL | – |
| Teknokent | 5 milyon TL | Saygınlık 60 |
| Havacılık ve uzay | 25 milyon TL | Saygınlık 65 |

**Seramik fabrikası** (Hasan'ın gerçek uzmanlığı; ana eylem: Fırını yükle)
- Fırın sıcaklığı 800–1700 °C arasında elle ayarlanır. Her ürünün ideal sıcaklığı var; uzaklaştıkça kalite ve fiyat düşer, sıcaklık arttıkça yakıt gideri artar.
- Ürünler: çini, vitrifiye, porselen, alümina teknik seramik, ısı kalkanı karosu (uzay şirketine gider).
- Sözleşmeli siparişler (40 dakikada bir teklif, kalite şartı, süre; kaçırılırsa saygınlık −1).

**Teknokent** (ana eylem: Mentorluk)
- Girişimler beş sektörde: yapay zekâ, malzeme, savunma, biyoteknoloji, oyun. Aşamalar: tohum → Seri A → Seri B → çıkış. Her aşamada yatırım ve başarı zarı; başarısız olan kapanır.
- Mühendisler işe alınır ve girişimlere atanır.
- Patentler telif geliri getirir; malzeme patenti fırına, savunma patenti fırlatmaya yarar.

**Havacılık ve uzay** (ana eylem: Montaj)
- Dört üretim hattı: gövde, motor, aviyonik, uydu.
- 3 saatte bir 45 dakikalık fırlatma penceresi; hava durumu (açık, rüzgârlı, fırtına).
- Başarılı fırlatma ödül verir, uydu 24 saat gelir getirir.

**Özel yurt** (ana eylem: Oda turu)
- Bloklar ve katlar; aylık ücreti oyuncu belirler. Doluluk ücrete, adil fiyata ve gerçek takvimin akademik dönemine bağlı (yaz ayları düşük).
- Hizmetler: yemekhane, çamaşırhane, etüt salonu, spor salonu, güvenlik, Wi-Fi.
- Memnuniyet 40'ın altında şikâyetler kampüs akışına düşer, 80'in üstünde övgü gelir.

### Sinerjiler ve birleşmeler
- Çiftlik → kantin tedariği; arsa → kantin şubesi ve yurt talebi; seramik → uzay (ısı kalkanı); teknokent → seramik ve uzay (patentler).
- Holding katmanında altı birleşme: Tedarik zinciri, Malzeme ve uzay, Ar-Ge kümesi, Savunma sanayii, Kampüs kenti, Yemekhane. Birleşen iki işletmenin geliri artar, ayrıca özel bir etki gelir.

## 8. Minigame'ler

Hepsi 30–40 saniyelik, kısa ve dokunmatik. Her birinin **bekleme süresi** (oynayınca kilitlenir) ve **gerçek saate bağlı pencereleri** var. Ödül o anki gelirle orantılı, bu yüzden oyun boyunca değerini korur. Kilitli kart neden kilitli olduğunu ve ne zaman açılacağını söyler.

| Oyun | Nerede | Pencere | Bekleme | Oynanış |
|---|---|---|---|---|
| Evrak ve imza yarışı | Rektörlük | 09:00–18:00 | 30 dk | Evrak gelir; sahte tarih, şişirilmiş tutar, taklit imzayı yakala, gerisini imzala |
| Kantin servis hızı | Kantin | 11:30–14:00, 16:30–18:30 | 20 dk | Kuyruktaki öğrencinin siparişini sabrı bitmeden seç |
| Bağış kampanyası yönetimi | Vakıf | 12:00–14:00, 19:00–23:00 | 40 dk | Bağışçının gönlünü çalan projeyi bul: burs, laboratuvar, kütüphane, spor, yurt |
| Yönetim kurulu pazarlığı | Holding | 10:00–12:00, 15:00–17:00 | 45 dk | Rakibe bastır; teklif yükselir ama sabrı azalır, ne zaman anlaşacağını bil |
| Rektörler zirvesi | Uluslararası yol | 10:00–12:00, 15:00–17:00 | 45 dk | Yabancı rektörün isteğine doğru anlaşmayı seç (değişim, çift diploma, ortak lab, yaz okulu) |
| Hakem masası | Bilim Devleti yolu | 07:00–09:00, 20:00–24:00 | 45 dk | Makale özetindeki kusuru yakala (p-hacking, eksik kaynak vb.); kabul ya da ret |
| Gece vardiyası | Gölge İmparatorluğu yolu | 22:00–04:00 | 45 dk | Bodrumdan kasa taşı; her kasa riski artırır, yakalanmadan "Kapat" de |

Hayaletler minigame oynamaz ama beklemeyi kısaltır ya da pencereyi uzatır.

## 9. Gölge hat (kara para)

Temiz para yavaş akar. Gölge hat isteğe bağlı, hızlı ve riskli ikinci bir ekonomi.

- **Tüccar:** Hasan rektörken ve bir işletmesi varken "şapkalı misafir" sahnesiyle kapıyı çalar. Yaklaşık 45 dakikada bir teklif getirir (en çok 3 bekler, 3 saat geçerli). Yedi iş: kaçak çay, imar imzası, hayali ihracat, burs fonu "yönetimi", komşu kantin ihalesi, kaçak kum ocağı, sahte fatura. Her iş temiz TL yatırımı ister, süre sonunda 2–3,4 katı kara para getirir; %4–15 batma ihtimali var.
- **Riskli seçenekler:** Her işletmede bir anahtar: kantinde kaliteden kısma, arsada kaçak kat, çiftlikte etiket oyunu, seramikte kurşunlu sır, teknokentte şişirilmiş değerleme, uzayda izinsiz ihracat, yurtta yangın merdivenine oda. Açıkken kara para üretir, denetimi doldurur, bedeli vardır.
- **Aklama:** Kara para bir işletmenin cirosu üzerinden aklanır (komisyonlu, saatlik kapasiteli).
- **Denetim (0–100):** 50 ve 80'de uyarı, 80 üstünde şerit kırmızı nabız atar. 100'de **baskın**: kara kasanın %60'ına el konur, gelir 6 saat düşer, bir hayalet ifade vermeye gider, statlar düşer, skandal gönderileri yağar.
- **Vicdan:** Tertemiz, Temiz, Lekeli, Kirli, Kapkara. Düştükçe odanın kenarları kararır, gündem olumsuzlaşır. Burs fonuna bağışla yükseltilebilir.
- **Kara kasa şeridi:** HUD altında miktar ve denetim çubuğu.

## 10. Dört rebirth katmanı

Her katman bir öncekinden çok daha uzun sürer, daha büyük kalıcı güç ve yeni mekanik verir. Her katman kendinden alttakileri sıfırlar.

### Katman 1: Yeni hayat (günler)
- **Şart:** Rektörlük + en az bir işletme + en az 1 Miras Puanı + dolmuş rektörlük görev süresi (rektör olduktan sonra 36 saat). Prolog tek başına MP getirmez; puan rektörlükte birikir.
- **MP:** O hayatta kazanılan Bilgi ve TL'nin logaritmasından hesaplanır.
- **Sıfırlanır:** Bilgi, bölüm, yükseltmeler, statlar, TL, işletmeler. **Kalır:** MP ve ağaç, hayaletler, görülmüş sahneler.
- **Prolog yeniden yaşanır:** Her yeni hayatta prolog baştan oynanır; görülmüş sahneler hızlı geçilir, istenirse prolog geçen hayatın yolundan geçilir (bkz. 5).
- **Hayaletler:** Biten her hayat bir hayalet olur. Tipi o hayatın izlerine göre: vicdan −4 ya da altındaysa Gölge; yoksa en yüksek iz (Merak → Hoca, Çevre → Rehber, Hırs → Talihli, Disiplin → Öncü). Seviyesi o hayatın gelirine göre. Bir işletmeye yönetici olarak atanır: ana eylemi kendi yapar, geliri çarpar, minigame beklemesini kısaltır. Sahnede yarı saydam süzülen bir Hasan olarak görünür.
- **Kalıcı ağaç (MP):** Dört dal: Bilgi, İnsan, İş ve Ticaret, Gölge (Gölge dalı Tüccar'la ilk işte açılır).
- **Meydan okuma seçimi:** Yeni hayata başlarken bir meydan okuma seçilebilir (bkz. 11).

### Katman 2: Vakıf (haftalar)
- **Şart:** Bu dönemde en az 300 MP ve dolmuş bir rektörlük görev süresi.
- Miras Puanı, ağaç ve hayaletler sıfırlanır. Hayaletler **emekli** olur ve kalıcı bir "emekli gücü" bırakır (bütün gelire çarpan).
- **Burs fonu ve bursiyerler:** Dört alanda öğrenci okutulur (Mühendislik, İşletme, Sosyal bilimler, Hukuk). Mezunlar kalıcı bonus verir (Bilgi, TL, başlangıç statları, denetim direnci).
- **Fon kaynakları:** Bağış, dört kampanya (sosyal medya kampanyası, mezunlar gecesi, sanayici turu, yıldızlar gecesi), bağış minigame'i.
- **Mütevelli ağacı (VP):** Kontenjan, hızlı mezuniyet, kampanya ağı, MP çarpanı, emekliler derneği, hayalet hafızası, kısa yol.

### Katman 3: Holding (aylar)
- **Şart:** Bu dönemde en az 40 VP.
- Vakıf katmanı ve altı sıfırlanır. Dört yeni şirket satın alınabilir hâle gelir, birleşmeler açılır.
- **Yönetim kurulu:** 4 saatte bir toplantı; 3–5 kart gelir, biri seçilir (Agresif büyüme, Temettü, Ar-Ge bütçesi, Küçülme, Sosyal sorumluluk, Halka arz, Lobi, Yeni pazar, Kriz yönetimi, Teknoloji transferi, Birleşme fırsatı, Performans primi).
- **Yönetim ağacı (Hisse):** Sermaye artırımı, Akademi, Satın alma ekibi, Koltuk, Vakıf bağlantısı, Birleşme uzmanı, Tanıdık ihale.

### Katman 4: Üç yol (uç oyun)
- **Şart:** Bir holding kurulmuş olmalı ve bu dönemde en az 60 Hisse.
- **Nişan** = ⌊√(dönem Hissesi)⌋. Holding ve altı sıfırlanır.
- Üç yoldan biri seçilir; bir yolun şartı bir kez sağlanınca kalıcı açılır, sonraki kuruluşlarda yol değiştirilebilir:

| Yol | Açılma şartı | Pasif (seviye başına) | Oyunu |
|---|---|---|---|
| Uluslararası Üniversite Başkanlığı | Statların ortalaması ≥ 60, vicdan ≥ 0 | Bilgi +%50 | Rektörler zirvesi |
| Bilim Devleti | En az 6 Ar-Ge projesi bitmiş | Bilgi ve TL +%30 | Hakem masası |
| Gölge İmparatorluğu | Vicdan ≤ −5 ya da hayatlar boyu 1 Mr TL aklanmış | TL +%60 | Gece vardiyası |

- **Yol projeleri:** Her yolun sıralı 8 projesi var (gerçek zamanlı, 1 saatten 17 saate, 10^8'den 10^15 TL'ye). Her proje yol seviyesini 1 artırır ve bir **ofis eşyası** ile kısa bir anı sahnesi verir. Örnek Bilim Devleti projeleri: Açık laboratuvar, Süper bilgisayar, Patent havuzu, Parçacık hızlandırıcı, Bilim şehri, Uzay gözlemevi, Uluslararası bilim akademisi, final. Örnek Gölge projeleri: Paravan şirket, Gece kasası, Sessiz ortaklar, Denetim dostu, Medya kalkanı, Yurt dışı hesap, Gölge kabine, final.
- **Final:** 8. proje yolun hikâye finalidir; vicdan ≥ 0 ise aydınlık, değilse karanlık sürüm.
- **Sonsuz mod:** Finalden sonra bitmeyen "sonsuz projeler" (12 saat, bedeli her seferinde 3 katı), her biri +1 seviye.
- **Nişan ağacı:** Her yolun beş kalıcı düğümü (15 düğüm), hangi yol seçili olursa olsun çalışır: Erasmus ağı, Çift diploma, Akreditasyon, Zirve hazırlığı, Dünya sıralaması / Araştırma hibesi, Patent havuzu, Hızlandırıcı, Hakem ağı, Nobel komitesi / Paravan şirketler, Sessiz ortak, Kalkan, Gece mesaisi, Gölge kabine.

## 11. Meydan okumalar

İlk Miras Puanından sonra her yeni hayata bir kuralla başlanabilir. Kural bozulursa meydan okuma düşer, hayat normal sürer.

| Meydan okuma | Kural | Hedef | Kalıcı ödül |
|---|---|---|---|
| Temiz el | Tüccar işi, riskli iş, kara para yok; vicdan 0'ın altına inmez | Bu hayatta 1 Mr TL | Bilgi +%25 |
| Sadece işletmeler | Rektörlük Bilgisi dörtte bir | Bu hayatta 10 Mr TL | TL +%25 |
| Popülist | Rektörlük Bilgisi yarı yarıya | Sevilirlik ≥ 95, saygınlık ≤ 30 | Her hayata +10 sevilirlikle başla |
| Evil Mandal | Rektörlük Bilgisi yarı yarıya | Sevilirlik ve saygınlık ≤ 20, vicdan ≤ −10 (korkulan rektör) | Bilgi ve TL +%10 |

## 12. Hikâye sonları ve dönüm noktaları

**Hayat sonu:** Her hayat biterken (yeni hayat, vakıf, holding ya da yol kurulurken) statlara ve vicdana göre bir son sahnesi gösterilir ve koleksiyona yazılır:

| Son | Şart |
|---|---|
| Gölgede kalan | Vicdan ≤ −10 |
| Efsane rektör | Sevilirlik ve saygınlık ≥ 80 |
| Temiz sayfa | Vicdan ≥ 10 |
| Halkın adamı | Sevilirlik ≥ 80, saygınlık ≤ 40 |
| Fildişi kule | Saygınlık ≥ 80, sevilirlik ≤ 40 |
| Korkulan rektör | Sevilirlik ≤ 30, saygınlık ≥ 60 |
| Unutulan rektör | İkisi de ≤ 30 |
| Dengeli lider | Diğer her durum |

**Dönüm noktaları:** Rektörlükte bir kez görülen sahneler: sevilirlik 90'a çıkınca, saygınlık 90'a çıkınca, ikisi 85'e çıkınca, sevilirlik 15'e düşünce, saygınlık 15'e düşünce, vicdan −12'ye inince ya da +12'ye çıkınca, denetim 90'ı geçince.

Sahneler bir kuyrukta bekler ve oyuncu başka bir şeyle meşgul değilken sırayla gösterilir.

## 13. Koleksiyon

Rektörlükteki Koleksiyon panelinde altı sekme:
- **Rozetler (27):** Kariyer (Koltuk, Trilyoner kasa, Bilgi devi), katmanlar (Yeniden doğuş, Hanedan, Hayırsever, Patron, Yol ayrımı, Üç son, Sonsuzluk...), işletmeler (Kampüs imparatorluğu, Konglomera, Mezuniyet töreni...), karakter (Kampüsün sevgilisi, Temiz vicdan, Karanlık taraf, Çamaşırhane...), koleksiyon (Dört meydan, Bütün hayatlar). Her rozet kalıcı olarak Bilgi ve TL'ye +%2 verir.
- **Sonlar (8):** Görülen hikâye sonları, kaç kez görüldüğüyle; dokununca yeniden okunur.
- **Eşyalar (24):** Yol projelerinden gelen ofis eşyaları ve kısa hikâyeleri ("Stroopwafel kutusu: Boş. Ama hâlâ masada, hatıra diye.").
- **Anılar:** Görülmüş bütün hikâye sahneleri (prolog bölümleri, dönüm noktaları, yol anıları); dokununca yeniden okunur.
- **Meydan:** Meydan okumaların durumu ve ilerlemesi.
- **Hayat defteri:** Prolog bölümleri (her biri için görülmüş sahne ve kapanış varyantı sayısı, ilerleme çubuğu) ve tanınan kişiler. Görülmemiş bölüm ve kişi "???" görünür. Koleksiyon yüzdesine eklenir; hikâyeyi hiç görmemiş oyuncunun yüzdesi değişmez.

## 14. Hayat yolu paneli (oyunun haritası)

Prolog evrelerini yüz portreleriyle bir yol olarak gösterir; altında "Rektörlükten sonra" başlığıyla bütün oyunun haritası: İşletmeler, Gölge hat, Yeni hayat, Meydan okumalar, Vakıf, Holding, Üç yol, Yol finali, Sonsuz mod, Bütün koleksiyon. Her adım "Açık", "Sırada" ya da "Kilitli" görünür; kilitliler nasıl açılacağını yazar. Böylece oyuncu ilk günden hedefleri bilir.

## 15. Teknik durum

- Preact + Vite + TypeScript; büyük sayılar için break_infinity; PWA (çevrimdışı, kurulabilir).
- Oyun motoru saf ve test edilebilir; 182 otomatik test geçiyor.
- Kayıt tarayıcıda (localStorage), sürümlü (şu an sürüm 8); eski kayıtlar otomatik olarak yeni sürüme taşınır. Dosya olarak dışa/içe aktarma planlandı.
- Bütün sayısal denge değerleri ayrı veri dosyalarında; metinler (hikâye, gönderi, DM, kart) de kodun dışında.

## 16. Yapılanlar ve sıradakiler

| Aşama | Durum |
|---|---|
| 0. İskele | Bitti |
| 1. Çekirdek | Bitti |
| 2. Prolog ve rektörlük | Bitti |
| 3. İlk üç işletme | Bitti |
| 4. Yeni hayat | Bitti |
| 5. Gölge hat | Bitti |
| 6. Vakıf, Holding, dört yeni işletme | Bitti |
| 7. Üç yol, meydan okumalar, koleksiyon, sonlar | Bitti |
| 8. Sunucu (leaderboard, Ayazağa Panosu, bulut kaydı) | Bitti |
| Hikâyeli prolog | Bitti |
| **9. Cila** | **Sürüyor** (ses, müzik, tanıdık portreleri, performans ve erişilebilirlik bitti) |

**Aşama 9 (cila), kalanlar:**
- İşletme ve bölüm başına ayrı müzik (şimdilik prolog bölümleri ve işletmeler ortak parça çalar).
- iPhone'da ses denemesi.
- Sayısal denge: simülasyon hedefleri tutuyor; vakıf eşiği ve yurt açılış maliyeti kararları gerçek oyun denemesini bekliyor.

## 17. Üzerine düşünmen istenen sorular

1. **Denge** (ilk tur yapıldı, bkz. `design/balance/2026-12-14-ilerleme.md`)**:** Katman süreleri hedeflere (yeni hayat 2–3 günde bir, vakıf haftalar, holding aylar) nasıl oturtulur? Hangi oyuncu davranışı en kârlı strateji olur ve bu istenen bir şey mi?
2. **Leaderboard:** Hangi tablolar adil ve ilginç olur? Sezon ne kadar sürmeli, sezonun teması ne olabilir? Hile önleme için hangi sınırlar mantıklı?
3. **Öğrenci gönderileri:** Oyuncu gönderileri oyun dünyasına nasıl bağlanır (ör. gönderiler rektörün sevilirliğini etkiler mi, oylanır mı)? Moderasyon nasıl hafif tutulur?
4. **Gölge hat:** Kötü yol cazip ama "op" değil mi? Evil Mandal meydan okuması ve Gölge İmparatorluğu yeterince farklı mı?
5. **Uç oyun:** Sonsuz moddan sonra oyuncuyu ne tutar? Yeni içerik güncellemeleri hangi biçimde gelmeli (yeni işletme, yeni yol, yeni hikâye sonu, etkinlik)?
6. **Hikâye:** Hikâye sonları, dönüm noktaları ve yol finalleri için yeni sahne fikirleri; hafif ve sevecen mizahı koruyarak.
7. **Yeni minigame fikirleri:** 30–40 saniyelik, tek elle oynanan, mevcut işletmelerle bağlantılı.
8. **Sosyal medya:** Kampüs akışını daha canlı yapacak yeni gönderi kategorileri ve olay tetikleyicileri.
9. **İlk 10 dakika:** Yeni gelen bir oyuncuyu ilk girişte nasıl yakalarız?

Önerilerde lütfen: oyundaki gerçek kişiye karşı sevecen ve hafif mizahi tonu koru, emoji ve sıradan web formu görünümü önerme, ve önerinin hangi mevcut sistemle (katman, işletme, stat, vicdan, koleksiyon) bağlanacağını belirt.
