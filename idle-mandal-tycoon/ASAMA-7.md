# Aşama 7: Üç yol, meydan okumalar, koleksiyon ve hikâye sonları

Bu aşama oyunun uç katmanını getirir: dördüncü rebirth katmanı (Üç yol), meydan okuma koşuları,
miras koleksiyonu, hikâye sonları ve dönüm noktaları, yol finalleri ve sonsuz mod. İlk gün
akışının tam hâli de burada: Hayat yolu paneli bütün oyunun haritasını kilitli adımlarıyla gösterir.

## 1. Üç yol (katman 4)

**Kuruluş şartı:** En az bir holding kurulmuş olmalı ve bu dönemin Hissesi (son yoldan beri
kazanılan Hisse + şimdi holding kurulsa kazanılacak Hisse) en az **60** olmalı.

**Kazanç:** Nişan = ⌊√(dönem Hissesi)⌋ (Nobel komitesi ve Gölge kabine düğümleri artırır).

**Sıfırlananlar:** Holding (Hisse, yönetim ağacı, kurul) ve altı. Emekli gücü, toplamlar,
koleksiyon ve yol ilerlemesi kalır.

**Yol seçimi:** Her kuruluşta üç yoldan biri seçilir. Bir yol şartı bir kez sağlandığında
kalıcı olarak açılır; sonraki kuruluşlarda yol değiştirilebilir.

| Yol | Açılma şartı | Pasif (yalnızca seçili yolda, seviye başına) | Minigame |
|---|---|---|---|
| Uluslararası Üniversite Başkanlığı | Sevilirlik ve saygınlık ortalaması ≥ 60, vicdan ≥ 0 | Bilgi +%50 | Rektörler zirvesi |
| Bilim Devleti | En az 6 Ar-Ge projesi bitmiş | Bilgi ve TL +%30 | Hakem masası |
| Gölge İmparatorluğu | Vicdan ≤ −5 ya da hayatlar boyu 1 Mr TL aklanmış | TL +%60 | Gece vardiyası |

Yol seviyesi = bitmiş proje sayısı + sonsuz proje sayısı.

### Yol projeleri

Her yolun sıralı **8 projesi** var. Proje TL ile başlatılır ve gerçek zamanlı sürer
(1 saat × 1,5^i; 1 saatten 17 saate). Bedel 10^(8+i) TL. Aynı anda bir proje sürer; süren proje
katman sıfırlamalarında da kalır. Her proje yolun seviyesini 1 artırır, bir **ofis eşyası**
(koleksiyon) ve kısa bir anı sahnesi verir.

8. proje yolun **finali**dir: hikâye finali sahnesi, vicdan ≥ 0 ise aydınlık, değilse karanlık
sürüm. Finalden sonra **sonsuz mod**: Sonsuz projeler (12 saat, bedel 10^15 × 3^n TL), her biri
+1 seviye.

### Yol ağacı (Nişan)

Her yolun beş kalıcı düğümü var; hangi yol seçili olursa olsun çalışır.

| Yol | Düğüm | Etki |
|---|---|---|
| Uluslararası | Erasmus ağı | Bilgi +%25 |
| | Çift diploma | MP kazancı +%20 |
| | Akreditasyon | Başlangıç statları +4 |
| | Zirve hazırlığı | Yol minigame ödülü +%50 |
| | Dünya sıralaması | VP kazancı +%20 |
| Bilim | Araştırma hibesi | Bilgi +%20 |
| | Patent havuzu | TL +%20 |
| | Hızlandırıcı | Proje süresi −%10 |
| | Hakem ağı | Yol minigame ödülü +%50 |
| | Nobel komitesi | Hisse kazancı +%20 |
| Gölge | Paravan şirketler | TL +%30 |
| | Sessiz ortak | MP kazancı +%20 |
| | Kalkan | Çevrimdışı limit +2 saat |
| | Gece mesaisi | Yol minigame ödülü +%50 |
| | Gölge kabine | Hisse kazancı +%20 |

### Yol minigame'leri (rektörlükte, yalnızca seçili yolun oyunu açık)

- **Rektörler zirvesi** (10:00–12:00, 15:00–17:00): Yabancı rektörün isteğini oku, doğru
  anlaşmayı seç (öğrenci değişimi, çift diploma, ortak laboratuvar, yaz okulu). Ödül: Bilgi.
- **Hakem masası** (07:00–09:00, 20:00–24:00): Makale özetindeki kusuru yakala; temizse kabul,
  kusurluysa ret. Ödül: Bilgi.
- **Gece vardiyası** (00:00–04:00, 22:00–24:00): Kasaları taşı; her kasa göze batmayı artırır.
  Zamanında "Kapat" de, yoksa o partiyi kaybedersin. Ödül: kara kasa.

## 2. Meydan okuma koşuları

İlk Miras Puanı kazanıldıktan sonra her yeni hayata bir meydan okumayla başlanabilir. Koşul
bozulursa meydan okuma o hayat için düşer; hayat normal sürer.

| Meydan okuma | Kural | Hedef | Kalıcı ödül |
|---|---|---|---|
| Temiz el | Tüccar işi, riskli iş ya da kara para yok; vicdan 0'ın altına inmez | Rektörken bu hayatta 1 Mr TL | Bilgi +%25 |
| Sadece işletmeler | Rektörlük Bilgisi ×0,25 | Bu hayatta 10 Mr TL | TL +%25 |
| Popülist | Rektörlük Bilgisi ×0,5 | Sevilirlik ≥ 95, saygınlık ≤ 30 | Başlangıç sevilirliği +10 |
| Evil Mandal | Rektörlük Bilgisi ×0,5 | Sevilirlik ≤ 20, saygınlık ≤ 20, vicdan ≤ −10 | Bilgi ve TL +%10 |

Tamamlanan her meydan okuma bir rozet de verir.

## 3. Miras koleksiyonu

Koleksiyon paneli (rektörlükte "Daha" çekmecesinde) beş sekme:

- **Rozetler** (27): Kariyer, katman, işletme, gölge ve koleksiyon kilometre taşları. Her rozet
  kalıcı olarak Bilgi ve TL'ye +%2 verir.
- **Sonlar** (8): Hikâye sonları, her hayat bittiğinde statlara ve vicdana göre belirlenir.
- **Eşyalar** (24): Yol projelerinden gelen ofis eşyaları ve hikâyeleri.
- **Anılar**: Görülmüş hikâye sahneleri (prolog bölümleri, dönüm noktaları, yol finalleri);
  dokununca yeniden okunur.
- **Meydan**: Meydan okumaların durumu.

## 4. Hikâye sonları ve dönüm noktaları

**Hayat sonu** (yeni hayat, vakıf, holding ya da yol kurulurken o hayatın sonu sahnesi gösterilir):

| Son | Şart (öncelik sırasıyla) |
|---|---|
| Gölgede kalan | Vicdan ≤ −10 |
| Efsane rektör | Sevilirlik ≥ 80 ve saygınlık ≥ 80 |
| Temiz sayfa | Vicdan ≥ 10 |
| Halkın adamı | Sevilirlik ≥ 80, saygınlık ≤ 40 |
| Fildişi kule | Saygınlık ≥ 80, sevilirlik ≤ 40 |
| Korkulan rektör | Sevilirlik ≤ 30, saygınlık ≥ 60 |
| Unutulan rektör | İkisi de ≤ 30 |
| Dengeli lider | Diğer her durum |

**Dönüm noktaları** (rektörlükte bir kez, sahne olarak): Sevilirlik ≥ 90, saygınlık ≥ 90, ikisi
≥ 85, sevilirlik ≤ 15, saygınlık ≤ 15, vicdan ≤ −12, vicdan ≥ 12, denetim ≥ 90.

## 5. İlk gün yol haritası

Hayat yolu paneli prolog evrelerinin altında bütün oyunun haritasını gösterir: Rektörlük,
İşletmeler, Gölge hat, Yeni hayat, Meydan okumalar, Vakıf, Holding, Üç yol, Yol finali ve sonsuz mod.
Her adım açık, sıradaki ya da kilitli görünür; kilitliler açılma şartını yazar. Panel rektörlükte
de açılır ("Daha" çekmecesi).

## 6. Kayıt

Sürüm 8: `yol`, `koleksiyon`, `holding.donem`, `hayat.meydan`, `hayat.meydanBozuk` eklenir.
Eski kayıtta `holding.donem` toplam Hisseden başlar. Bekleyen sahneler `koleksiyon.bekleyen`
kuyruğunda tutulur; arayüz sırayla gösterir.
