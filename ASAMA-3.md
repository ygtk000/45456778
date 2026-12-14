# Aşama 3: İlk üç işletme

Rektörlükten sonra Hasan para kazanmaya başlar. Kantin, arsa ve çiftlik birer ayrı idle sistemidir; hepsi aynı anda arka planda çalışır, birbirini besler. Sayılar ilk taslaktır, `src/data/isletme.ts` dosyasında toplanır; denge Aşama 9'da yapılacak.

## Para birimleri

| Kaynak | Nereden | Nereye |
|---|---|---|
| **Bilgi** | Rektörlük (imza, yükseltmeler) | İşletmeyi açmak (ihale), Ar-Ge (tarif, sera, sistemler) |
| **TL** | Kantin satışı, kira, ürün satışı | İstasyon, şube, arsa, bina, tarla, hayvan |
| **Ürün** | Çiftlik (ekin, yumurta, süt) | Pazara satılır ya da kantine tedarik edilir |
| **Sevilirlik / Saygınlık** | Rektörlük kararları, mahalle geliştirme, binalar | İşletme çarpanları ve kilitler |

Akademi işletmeyi finanse eder: Bilgi, işletmelerin Ar-Ge'sine harcanır. Rektörlük bu yüzden işletmeler açıldıktan sonra da önemini korur.

## Açılış

Üç işletme de rektörlük ekranında baştan görünür ama kilitlidir.

| İşletme | Şart | Bedel |
|---|---|---|
| Kantin | Rektörlük | 2 trilyon Bilgi ("Kantin ihalesi") |
| Arsa | Saygınlık ≥ 55 | 30 trilyon Bilgi ("Emlak şirketi kuruluşu") |
| Çiftlik | Sevilirlik ≥ 55 | 100 trilyon Bilgi ("Ziraat arazisi tahsisi") |

Açılışta kasaya başlangıç sermayesi girer (kantin 100 TL, arsa 5.000 TL, çiftlik 1.500 TL); böylece hangi işletme önce açılırsa açılsın ilk alım beklemeden yapılır.

## Mekânlar ve ekran

Her işletme kendi masa sahnesidir (ana tarz): Hasan iş kıyafetiyle kendi tezgâhının arkasında durur. Kantinde tezgâh, arsada emlak masası, çiftlikte çiftlik pazarı tezgâhı. Ekranın üstünde **mekân şeridi** (Rektörlük, Kantin, Arsa, Çiftlik) vardır; kilitli olanlar şartıyla görünür. Rektörün masasındaki dizüstü bilgisayar **Portföy** panelini açar: işletmelerin özeti ve açılış ihaleleri.

Gemini görselleri gelene kadar işletmeler, rektör chibisi ve döneme uygun CSS masasıyla yedek sahnede gösterilir.

## Kantin

**Ana eylem:** Yemek servis et (kuyruktan porsiyon servis eder; kuyruk boşsa ayaküstü bir müşteri).

**Üretim zinciri.** Dört istasyon: malzeme, hazırlık, pişirme, servis. Her istasyonun saniyelik porsiyon kapasitesi vardır; kantinin hızı en yavaş istasyondur (darboğaz panelde vurgulanır). İstasyon seviyesi TL ile alınır; 10, 25, 50, 100 ve 200. seviyede kapasite iki katına çıkar.

**Müşteri akışı.** Müşteri gelişi = taban × saat dalgası × sevilirlik × menü popülerliği × şube çarpanı.

| Saat | Dalga |
|---|---|
| 11:30–14:00 öğle | ×3 |
| 08:00–18:00 arası her saatin :50–:59'u (ders arası) | ×2 |
| 18:00–22:00 | ×0,8 |
| 22:00–07:00 | ×0,2 |
| diğer | ×1 |

Servis edilemeyen müşteriler kuyrukta bekler; kuyruk dolarsa yeni gelenler gider. Kuyruk kapasitesi servis istasyonuyla büyür.

**Menü ve tarif.** Menüde aynı anda 2 yemek (Ar-Ge ile 5'e çıkar). Her tarifin fiyatı, malzeme maliyeti ve popülerliği var; porsiyon kârı menü ortalamasıdır. Yeni tarifler Bilgi ile Ar-Ge'den açılır: çay, simit, tost, mercimek çorbası, patates kızartması, menemen, sütlaç, tavuk döner.

**Şubeler.** Her şube müşteri akışını, istasyon kapasitesini ve kuyruğu üç katına çıkarır; şube bedeli 5.000 TL × 5^şube. İlk şubeden sonraki her şube için arsada bir **ticari bina** gerekir (Arsa → Kantin).

**Tedarik (Çiftlik → Kantin).** Tedarik açıkken kantin, tariflerinin ürününü çiftlik silosundan alır. Bir tarifin ürünü karşılandığı oranda malzeme maliyeti %60'a kadar düşer, popülerliği %20'ye kadar artar.

## Arsa

**Ana eylem:** Kira topla (kira kasasını TL'ye aktarır).

**Şehir haritası.** Altı mahalle: Ayazağa, Maslak (ikisi kampüs çevresi), Sarıyer, Levent, Beşiktaş, Kadıköy. Her mahallede 3 parsel. Pahalı mahalle daha çok kira getirir ama kendini daha geç öder: konut Ayazağa'da yaklaşık 1 saatte, Kadıköy'de yaklaşık 6 saatte kendini öder (mahalle getirisi: 1 / 0,75 / 0,55 / 0,4 / 0,3 / 0,22).

**Piyasa.** Her mahallenin fiyat endeksi zamanla dalgalanır (saatler süren büyük dalga + kısa dalgalanma). Ucuzken al, pahalıyken sat: zamanlama önemlidir. Endeks kiraya da (karekökü kadar) yansır.

**Binalar.** Boş parsele bina yapılır; inşaat gerçek zamanlı sürer (10–60 dk).

| Bina | Kira | Özelliği |
|---|---|---|
| Konut | ×1 | |
| Ticari | ×1,3 | Kantin şubesi için yer |
| Öğrenci evi | ×1,1 × sevilirlik | Kampüs çevresinde yapılırsa +2 sevilirlik |
| Ofis | ×1,5 × saygınlık | Kampüs çevresinde yapılırsa +2 saygınlık |

**Kira kasası** 2 saatlik kirayı alır, dolunca kira birikmez (dolan depo). Ar-Ge'deki "E-tahsilat sistemi" kasayı otomatik boşaltır.

**Mahalle geliştirme.** TL ile mahalleye yatırım: kira +%15, değer +%10 her seviyede. Kampüs çevresi mahallelerde her seviye +1 sevilirlik ve +1 saygınlık.

## Çiftlik

**Ana eylem:** Hasat et (olgun tarlaların hepsini hasat eder, aynı ekini yeniden eker).

**Mevsimler.** Gerçek zamanlı döngü: her mevsim 3 saat, bir yıl 12 saat. Her ekin yalnızca kendi mevsimlerinde ekilir (sera Ar-Ge'si bu kuralı kaldırır). Mevsimi dışındaki ürün pazarda 1,5 kat pahalıdır.

| Ekin | Süre | Mevsim | Kantinde |
|---|---|---|---|
| Buğday | 20 dk | İlkbahar, Sonbahar | Simit, tost |
| Domates | 30 dk | İlkbahar, Yaz | Menemen |
| Patates | 25 dk | İlkbahar, Sonbahar, Kış | Patates kızartması |
| Mercimek | 40 dk | Sonbahar, Kış | Mercimek çorbası |
| Çay | 60 dk | Yaz | Çay |
| Mısır | 35 dk | Yaz | Yem |

**Tarlalar.** 2 tarlayla başlar, TL ile 12'ye kadar. Her tarla seviyesi verimi 1,5 katına çıkarır (en çok 25. seviye; bedel 20 TL × 1,65^seviye). Silo en az üç tam hasatı alacak kadar büyür.

**Hayvancılık.** Kümes (tavuk → yumurta) ve ahır (inek → süt). Hayvanlar silodaki buğday ve mısırı yem olarak yer; yem yoksa TL ile yem alınır, TL de yoksa üretim durur. Kümes ve ahır seviyesi hayvan kapasitesini belirler.

**Silo.** Ürünler siloda birikir (kapasite sınırlı, dolan depo). Ürün pazara satılır ya da tedarikle kantine gider.

**Ar-Ge (Bilgi):** Sera, damla sulama (büyüme −%25), tohum ıslahı (verim +%50), hasat makinesi (otomatik hasat), soğuk hava deposu (silo ×3), yem fabrikası (yem −%40).

## Sinerjiler

| Yön | Etki |
|---|---|
| Çiftlik → Kantin | Tedarik: malzeme maliyeti düşer, popülerlik artar |
| Arsa → Kantin | Ticari bina = yeni şube yeri |
| Arsa → Statlar | Kampüs çevresi geliştirme ve binalar sevilirlik/saygınlık verir |
| Statlar → İşletmeler | Sevilirlik: kantin müşterisi, öğrenci evi kirası. Saygınlık: ofis kirası |
| Rektörlük → Hepsi | Bilgi ile ihale ve Ar-Ge |

## Minigame'ler

Her minigame'in **bekleme süresi** (oynayınca kilitlenir) ve **pencereleri** (günün belirli saatleri) vardır. Kilitliyken kart neden kilitli olduğunu ve ne zaman açılacağını söyler. Ödül, o anki gelirin belli saniyesi kadardır; oyun ilerledikçe değerini korur.

| Oyun | Mekân | Pencere | Bekleme | Oynanış (30 sn) | Ödül |
|---|---|---|---|---|---|
| Evrak ve imza yarışı | Rektörlük | 09:00–18:00 | 30 dk | Evrak gelir: imzala ya da reddet. Sahte tarih, şişirilmiş tutar, taklit imza gibi işaretleri yakala | Her doğru: 20 sn'lik Bilgi; seri bonusu |
| Kantin servis hızı | Kantin | 11:30–14:00 ve 16:30–18:30 | 20 dk | Kuyruktaki öğrencinin siparişini menüden seç; sabırları tükenmeden | Her servis: 30 sn'lik kantin kârı; seri bonusu |

Hayaletler (Aşama 4) bekleme süresini kısaltacak ya da pencereyi uzatacak.

## Kayıt

Kayıt sürümü 4. Eski kayıtlarda işletmeler kapalı başlar.
