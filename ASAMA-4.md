# Aşama 4: Yeni Hayat (rebirth, katman 1)

Rektörlüğe ulaşıp en az bir işletme açan oyuncu hayatını **Miras Puanı**na (MP) çevirebilir: Hasan Eskişehir'de yeniden çocuk olur, ama arkasında bir hayalet, cebinde puan ağacı ve her bölümde önüne çıkan hayat kararları vardır. Sayılar `src/data/miras.ts` dosyasındadır; denge Aşama 9'da yapılır.

## Miras Puanı

Bir hayatın değeri iki sayaçtan ölçülür: o hayatta kazanılan toplam Bilgi ve kasaya giren toplam TL (servis, kira, ürün satışı, minigame, parsel satışı; açılış sermayesi ve şans kartı sayılmaz).

```
MP = ⌊(log10(Bilgi) − 14)²⌋ + ⌊(log10(TL) − 4)²⌋      (negatif kısım 0)
```

Prolog tek başına MP getirmez: puan rektörlükte birikir. 10¹⁸ Bilgi ve 10⁸ TL'lik bir hayat 32 MP. (Eşik 2026-12-14 dengesinde 11'den 14'e çıktı; bkz. design/balance/2026-12-14-ilerleme.md.) Toplam kazanılan MP ileride leaderboard'un "Toplam Miras" ölçütüdür.

**Şart:** Rektörlük + en az bir açık işletme + **rektörlük görev süresi** (rektör olduktan sonra 36 saat, gerçek zaman; çevrimdışı da sayılır) + kazanç ≥ 1 MP.

## Ne sıfırlanır, ne kalır

| Sıfırlanır | Kalır |
|---|---|
| Bilgi, bölüm, yükseltmeler, statlar, olaylar, akış | Miras Puanı ve ağaç |
| TL, işletmeler, Ar-Ge, minigame beklemeleri | Hayaletler ve görevleri |
| Hayat kararları | Görülmüş hikâye sahneleri, hayat sayısı |

Yeni hayat başlarken statlar 50 + ağaç bonusuyla, çevrimdışı limit 2 saat + ağaç bonusuyla başlar.

## Prolog kısalması

> **Not (2026-12, hikâyeli prolog):** Prolog kısalması ve hayat kararı kartları kalktı. Prolog artık okunan bir hikâyedir; her hayatta yeniden oynanır, ikinci hayattan itibaren geçilebilir. Kestirme yol yeni anlamıyla "Kariyer birikimi +%8"dir. Hayalet tipi kartlardan değil izlerden gelir. Bu bölüm tarihsel kayıttır; güncel durum için OYUN-OZETI.md §5.

Her bölüm hedefi `0,8^(hayat−1) × (1 − 0,08 × Kestirme yol)` ile çarpılır (en az %15). İkinci hayatta prolog %20, beşinci hayatta %59 kısadır.

## Hayat kararı kartları

İkinci hayattan itibaren her prolog bölümü biterken dört kart çıkar; biri seçilir. Etkiler o hayat boyunca sürer, birikir.

| Kart | Etki |
|---|---|
| **Eğitim yolu** | Bilgi +%25 |
| **Mentor ve rehber** | Tık gücü +%50, saygınlık +3 |
| **Şans olayı** | Kasaya TL (bölüm ilerledikçe artar), sevilirlik +3 |
| **Karanlık yol** | Bilgi +%40, sevilirlik −3, vicdan −1 (gölge hatta etkisi olacak) |

Her bölümün kartları o dönemin hikâyesine yazılmıştır (Eskişehir'de mahalle ustası, ODTÜ'de hoca, Newcastle'da danışman...).

## Hayaletler

Biten her hayat bir hayalet olur.

- **Tip** o hayatın en çok seçilen kart türüdür: Eğitim → **Hoca**, Mentor → **Rehber**, Şans → **Talihli**, Karanlık → **Gölge**. Kart seçilmemiş ilk hayat → **Öncü**.
- **Seviye** = `max(1, ⌊log10 Bilgi⌋ − 10 + ⌊log10 TL / 3⌋)`.
- **Görev yerleri:** Rektörlük, Kantin, Arsa, Çiftlik. Aynı anda görevdeki hayalet sayısı = 1 + "Hayalet ofisi".

Görevdeki hayaletin yaptıkları:

| Yer | Otomasyon | Minigame |
|---|---|---|
| Rektörlük | Saniyede 0,5 × seviye imza (Bilgi), prologda ders çalışır | Evrak yarışı |
| Kantin | Saniyede 0,5 × seviye servis dokunuşu | Kantin servis |
| Arsa | Kira kasasını kendisi toplar | – |
| Çiftlik | Olgun tarlaları hasat edip yeniden eker | – |

Ayrıca bulunduğu işletmenin gelirini `1 + 0,1 × seviye` ile çarpar.

| Tip | Farkı |
|---|---|
| Öncü | Dengeli |
| Hoca | Otomasyon iki kat hızlı |
| Rehber | Gelir çarpanı iki kat (0,2 × seviye) |
| Talihli | Minigame penceresini seviye × 10 dk uzatır (en çok 90 dk) |
| Gölge | Gelir çarpanı 0,15 × seviye |

Öncü, Hoca, Rehber ve Gölge minigame beklemesini seviye başına %6 kısaltır (en çok %60). "Hayalet eğitimi" bütün hayalet etkilerini artırır.

## Kalıcı puan ağacı

Dört dal; her dalın ilk düğümü açıktır, diğerleri bir önceki düğümün en az 1 seviyesini ister.

**Bilgi:** Hızlı okuma (Bilgi +%25/sv), Kestirme yol (prolog −%8/sv; hikâyeli prologda kariyer birikimi +%8/sv), Uzun nöbet (çevrimdışı +1 sa/sv), Kalem gücü (tık +%50/sv), Araştırma bütçesi (Ar-Ge −%10/sv).

**İnsan:** Halkla ilişkiler (başlangıç sevilirlik +5/sv), Kürsü (başlangıç saygınlık +5/sv), Hayalet ofisi (+1 görev yeri), Hayalet eğitimi (hayalet etkisi +%25/sv), Kampüs fenomeni (saygınlığın Bilgi çarpanı +%20/sv).

**İş ve Ticaret:** Sermaye (kantin, arsa ve çiftliğin açılış sermayesi +%100/sv; holding şirketlerine uygulanmaz), Ticaret odası (TL geliri +%20/sv), Tanıdık komisyon (ihale −%15/sv), Pazarlıkçı (kantin ve ürün fiyatı +%10/sv), Geniş salon (kuyruk ve kira kasası +%25/sv).

**Gölge:** Kayıt dışı, Denetim direnci, Tüccarın güveni. Gölge hatla (Aşama 5) açılır; o zamana kadar kilitli görünür.

## Arayüz

- Raf: **Miras** düğmesi (rektörlükte ve ilk yeni hayattan sonra prologda). Panelde üç sekme: Yeni hayat, Ağaç, Hayaletler.
- Hayat kararı: bölüm biterken dört kartlık seçim ekranı.
- Görevdeki hayalet sahnede yarı saydam, hafif süzülen bir Hasan olarak görünür; dokununca Hayaletler sekmesi açılır.
- Üst barda hayat sayısı (II, III...) madalyonun üstünde.

## Kayıt

Sürüm 5: `miras` (kalıcı) ve `hayat` (bu hayatın sayaçları ve kararları). Eski kayıt birinci hayat olarak açılır.
