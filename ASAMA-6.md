# Aşama 6: Vakıf, Holding ve dört yeni işletme (katman 2–3)

Yeni hayat (katman 1) günler sürer. Bu aşama onun üstüne iki katman daha koyar: **Vakıf** (haftalar) ve **Holding** (aylar). Holding ayrıca dört yeni işletmenin kapısını açar: **Seramik fabrikası**, **Teknokent**, **Havacılık ve uzay**, **Özel yurt**.

Sayılar `src/data/vakif.ts`, `src/data/holding.ts` ve `src/data/isletme2.ts` dosyalarındadır; denge Aşama 9'da yapılır.

## Katmanların özeti

| Katman | Sıfırlar | Kazandırır | Kalır |
|---|---|---|---|
| 1 Yeni hayat | Hayatın her şeyi | Miras Puanı (MP), hayalet | Ağaç, hayaletler, vakıf, holding |
| 2 Vakıf | Hayat + MP, ağaç, hayaletler | Vakıf Puanı (VP), emekli hayalet gücü | Bursiyerler, mezunlar, fon, mütevelli, holding |
| 3 Holding | Vakıf + yeni hayat katmanı | Hisse | Yönetim ağacı, yeni işletmeler, emekli gücü |

Bütün katmanlarda kalanlar: görülmüş sahneler, toplam MP, toplam VP, toplam Hisse (leaderboard ölçütleri), aklanan toplam kara para, Gölge dalının açıklığı.

## Katman 2: Vakıf

**Şart:** rektörlük, en az bir açık işletme ve bu dönemde (son vakıftan beri) kazanılan MP, şu anki hayatın MP'siyle birlikte **en az 350** (2026-12-28 dengesi; önce 300, ondan önce 100). Rektörlük görev süresi (36 saat) dolmuş olmalı.

**VP = ⌊√(dönem MP ÷ 10) × VP çarpanı⌋.** 100 MP → 3 VP, 400 MP → 6 VP, 1000 MP → 10 VP.

Vakıf kurulunca:
- Hayat biter (MP'si döneme sayılır), Miras Puanı, ağaç ve hayaletler sıfırlanır.
- Hayaletler **emekli** olur: seviyelerinin toplamı **emekli gücüne** eklenir. Bütün Bilgi ve TL geliri `1 + 0,005 × emekli gücü` ile çarpılır.
- Prolog yeniden uzun başlar (hayat sayısı 1'e döner). Hikâyeli prologda bu madde geçersiz: prolog her hayatta aynı uzunluktadır ve kayıtlı bir yol varken vakıftan sonra da geçilebilir.

### Burs fonu ve bursiyerler
- **Fon** vakfın parasıdır; TL değildir, hayatlar arasında kalır.
- **Kontenjan** 2'den başlar (Mütevelli ile 6'ya çıkar). Her kontenjana bir alanda bursiyer yerleşir: Mühendislik, İşletme, Sosyal bilimler, Hukuk.
- Bursiyer okurken saatte **1 Fon** harcar; fon biterse okul durur.
- Mezuniyet süresi 6 saat × (1 + 0,05 × o alanın mezun sayısı) × Mütevelli hız indirimi. Mezun olan yerine otomatik olarak aynı alandan yenisi gelir.
- **Mezunlar** kalıcıdır (vakıf boyunca):

| Alan | Mezun başına |
|---|---|
| Mühendislik | Bilgi +%4 |
| İşletme | TL +%4 |
| Sosyal bilimler | Başlangıç sevilirlik ve saygınlık +1 (en çok +25) |
| Hukuk | Denetim artışı −%5 (bölen) |

### Fon kaynakları
- **Bağış:** temiz TL ile (saniyelik gelir × 600, en az 1.000 TL; her bağışta ×1,25, hayat başına sıfırlanır) → +1 Fon.
- **Kampanyalar** (aynı anda bir tane):

| Kampanya | Süre | Fon | Şart | Bedel (saniyelik gelir ×) |
|---|---|---|---|---|
| Sosyal medya kampanyası | 1 sa | 2 | – | 120 |
| Mezunlar gecesi | 2 sa | 4 | Sevilirlik 50 | 300 |
| Sanayici turu | 4 sa | 9 | Saygınlık 55 | 900 |
| Yıldızlar gecesi | 8 sa | 20 | İkisi de 60 | 2400 |

  Kazanç `× (0,7 + 0,6 × ilgili stat/100) × Mütevelli kampanya çarpanı`.
- **Bağış kampanyası yönetimi** minigame'i (aşağıda).

### Mütevelli heyeti (VP ağacı)

| Düğüm | Etki / sv | Maks |
|---|---|---|
| Kontenjan | +1 bursiyer | 4 |
| Hızlı mezuniyet | Süre −%10 | 5 |
| Kampanya ağı | Kampanya Fon'u +%25 | 8 |
| Miras çarpanı | MP kazancı +%15 | 20 |
| Emekliler derneği | Emekli bonusu +%50 | 5 |
| Hayalet hafızası | Vakıf kurulurken en güçlü hayalet kalır (+1 / sv) | 3 |
| Kısa yol | Prolog hedefleri −%5 (hikâyeli prologda: kariyer birikimi +%5) | 6 |

## Katman 3: Holding

**Şart:** vakıf şartları ve bu dönemde (son holdingden beri) kazanılan VP, şu anki vakfın kazanacağıyla birlikte **en az 40** (2026-12-14 dengesi; önce 20, sonra 30).

**Hisse = ⌊√(2 × dönem VP) × Hisse çarpanı⌋.** 20 VP → 6 Hisse.

Holding kurulunca vakıf katmanı (VP, mütevelli, fon, bursiyerler, mezunlar) ve altı sıfırlanır; emekli gücü kalır.

### Holding işletmeleri ve şirket satın alma
İlk holdingden sonra her hayatta, rektör olunca dört şirket TL ile **satın alınabilir** (rakip holdingden):

| Şirket | Bedel | Şart |
|---|---|---|
| Özel yurt | 100 milyon TL | Sevilirlik 55 |
| Seramik fabrikası | 400 milyon TL | – |
| Teknokent | 2 milyar TL | Saygınlık 60 |
| Havacılık ve uzay | 20 milyar TL | Saygınlık 65 |

**İşletme merdiveni (2026-12-14 dengesi).** Sırayla açılan her işletme bir öncekini geçer: holding şirketlerinin bütün TL bedelleri ve gelirleri ölçek çarpanıyla büyür (yurt ×1000, seramik ×250, uzay ×2000; teknokent yatırımı zaten gelirle ölçeklenir, yalnızca sabit bedelleri ×1000). Geri ödeme süreleri değişmez. Bir hayatta arsa ~0,5 milyon TL/sn'de doyarken yurt ~0,5, seramik ~1,5, teknokent ve uzay 5–20 milyon TL/sn'ye çıkar. Patent telifi çıkış değerinin saniyede milyonda ikisidir (bir patent geliri ~%5 artırır).

### Birleşmeler (sinerjiler)
İki işletme de açıksa bir hayat boyunca birleştirilebilir. Birleşen iki işletmenin TL geliri ×1,25 (Birleşme uzmanı ile artar), ayrıca:

| Birleşme | Ortaklar | Özel etki |
|---|---|---|
| Tedarik zinciri | Çiftlik + Kantin | Tedarik indirimi tam |
| Malzeme ve uzay | Seramik + Uzay | Isı kalkanı etkisi ×2 |
| Ar-Ge kümesi | Teknokent + Seramik | Fırın toleransı +%25, patent şansı +%15 |
| Savunma sanayii | Teknokent + Uzay | Fırlatma ödülü +%50 |
| Kampüs kenti | Arsa + Yurt | Yurt talebi +%20 |
| Yemekhane | Kantin + Yurt | Kantin müşterisi +%25 |

Bedel: iki şirketin açılış bedelinin toplamı × 0,5 (kantin, arsa, çiftlik için sabit 100 bin TL sayılır).

### Yönetim kurulu
- Her **4 saatte** bir toplantı. Desteden 3 kart (Koltuk ile 5'e kadar) gelir; biri seçilir. Seçilmeden yenisi gelmez.
- Etkiler 4 saat sürer (anlık olanlar hariç). On iki kart: Agresif büyüme, Temettü, Ar-Ge bütçesi, Küçülme, Sosyal sorumluluk, Halka arz, Lobi, Yeni pazar, Kriz yönetimi, Teknoloji transferi, Birleşme fırsatı, Performans primi.

### Yönetim ağacı (Hisse)

| Düğüm | Etki / sv | Maks |
|---|---|---|
| Sermaye artırımı | TL geliri +%25 | 20 |
| Akademi | Bilgi geliri +%30 | 20 |
| Satın alma ekibi | Satın alma bedeli −%15 | 5 |
| Koltuk | Kurul kartı +1 | 2 |
| Vakıf bağlantısı | VP +%25 | 10 |
| Birleşme uzmanı | Birleşme etkisi +%50 | 4 |
| Tanıdık ihale | İhale bedeli −%20 | 4 |

## Dört yeni işletme

### Seramik ve malzeme fabrikası
Hasan'ın uzmanlığı. Hammadde → fırın → ürün.
- **Fırın sıcaklığı** 800–1700 °C arasında elle ayarlanır. Her ürünün ideal sıcaklığı vardır; kalite `1 − ((T − ideal) ÷ tolerans)²` (tolerans 150 °C). Satış fiyatı `× (0,2 + 0,8 × kalite)`. Sıcaklık arttıkça yakıt gideri artar.
- **Ürünler:** çini (1000 °C), vitrifiye (1200 °C), porselen (1350 °C, Ar-Ge), alümina teknik seramik (1600 °C, Ar-Ge), ısı kalkanı karosu (1500 °C, Ar-Ge; uzay şirketine gider).
- **Fırınlar:** sayı (en çok 8) ve hat seviyesi üretim hızını belirler.
- **Siparişler:** 40 dakikada bir sözleşme teklifi (ürün, adet, en düşük kalite, süre, piyasanın 2–3 katı ödeme). En çok iki sözleşme. Süresi geçen sözleşme saygınlık −1.
- **Ar-Ge:** sinterleme (tolerans ×1,5), tünel fırın (hız ×2), porselen, alümina, ısı kalkanı.
- **Ana eylem:** "Fırını yükle", 5 saniyelik üretim.

### Teknokent ve girişim fabrikası
- **Girişimler:** beş sektör (Yapay zekâ, Malzeme, Savunma, Biyoteknoloji, Oyun); risk, süre ve getiri farklı. Aşamalar: Tohum → Seri A → Seri B → Çıkış. Her aşama başında yatırım (TL), sonunda başarı zarı. Başarısız girişim kapanır. Çıkışta toplam yatırım × sektör çarpanı geri döner.
- **Mühendisler:** TL ile işe alınır, girişimlere atanır. Her mühendis başarıyı +%3, hızı +%15 artırır.
- **Patentler:** çıkışta sektör şansıyla. Her patent saniyelik telif geliri getirir; Malzeme patenti fırın toleransını, Savunma patenti fırlatma başarısını artırır.
- **Ar-Ge:** kuluçka katı (+1 girişim yeri), hızlandırıcı (süre −%25), melek ağı (yatırım −%20), patent ofisi (patent şansı +%20).
- **Ana eylem:** "Mentorluk", süren aşamaları kısaltır.

### Havacılık ve uzay
- **Üretim hattı:** gövde, motor, aviyonik ve uydu hatları; seviye arttıkça hızlanır.
- **Fırlatma pencereleri:** 3 saatte bir 45 dakikalık pencere. Her pencerenin havası vardır: açık, rüzgârlı (−%10 başarı) ya da fırtına (iptal).
- **Fırlatma:** bir gövde + motor + aviyonik + uydu. Başarı %75 + Ar-Ge + ısı kalkanı + savunma patentleri. Başarılı fırlatma görev ödülü verir ve uyduyu yörüngeye koyar. Uydu 24 saat boyunca saniyelik gelir getirir.
- **Ar-Ge:** yeniden kullanılabilir roket, gelişmiş aviyonik, yeni yakıt, büyük faydalı yük (çift uydu), yer istasyonu (uydu geliri +%50).
- **Ana eylem:** "Montaj", bütün hatları ilerletir.

### Özel yurt
- **Odalar:** bloklar ve katlar (kat başına 20 oda; en çok 6 blok × 8 kat).
- **Fiyat:** aylık ücret oyuncu tarafından ayarlanır. Doluluk = talep × (adil fiyat ÷ fiyat)^1,5. Talep gerçek takvimin akademik dönemine göre değişir (Temmuz–Ağustos düşük); memnuniyet ve sevilirlik talebi artırır. Bir oyun ayı bir saattir.
- **Ek hizmetler:** yemekhane, çamaşırhane, etüt salonu, spor salonu, güvenlik, Wi-Fi. Memnuniyeti ve adil fiyatı artırır, gideri vardır.
- **Memnuniyet** (0–100) hedefe doğru yavaş kayar. 40'ın altında şikâyetler kampüs akışına düşer ve sevilirlik aşınır; 80'in üstünde övgü gelir.
- Arsadaki her öğrenci evi yurt talebini +%3 artırır (en çok +%30).
- **Ana eylem:** "Oda turu", hem kira hem memnuniyet.

### Gölge hattaki karşılıkları
Her yeni işletmenin bir riskli seçeneği vardır: kurşunlu sır (seramik), şişirilmiş değerleme (teknokent), izinsiz ihracat (uzay), yangın merdivenine oda (yurt).

### Hayaletler
Hayaletler yeni işletmelerde de görev alır ve ana eylemi kendileri yapar.

## Yeni minigame'ler

| Oyun | Katman | Pencere | Bekleme | Oynanış | Ödül |
|---|---|---|---|---|---|
| Bağış kampanyası yönetimi | Vakıf | 12:00–14:00, 19:00–23:00 | 40 dk | Bağışçının ilgisine göre doğru projeyi seç (burs, laboratuvar, kütüphane, spor, yurt) | Doğru başına 0,25 Fon |
| Yönetim kurulu pazarlığı | Holding | 10:00–12:00, 15:00–17:00 | 45 dk | Rakip holdingin temsilcisine bastır ya da anlaş; sabrı biterse anlaşma masadan kalkar | Anlaşma değeri × saniyelik gelirin 60 katı TL |

## Kayıt
`SAVE_VERSION` 7: `vakif`, `holding`, `miras.donem`, yeni işletme durumları ve birleşmeler. Eski kayıtlar boş katmanlarla açılır.

## Görseller
Yeni işletme odaları Gemini görselleri gelene kadar işletmeye özgü duvar ve tezgâhla durur. Promptlar `GORSEL-PROMPTLARI.md` sonunda.
