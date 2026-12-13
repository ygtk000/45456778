# Aşama 5: Gölge hat

Temiz para yavaş akar. Aşama 5, işletmelerin yanına isteğe bağlı, riskli ve hızlı bir ikinci ekonomi ekler: **kara para**. Kara para harcanamaz; ancak aklanınca TL olur. Her kirli adım **denetimi** artırır; denetim dolarsa **baskın** olur. Her kirli adım ayrıca **vicdandan** götürür.

Denge sayıları `src/data/golge.ts`, motor `src/engine/golge.ts`, arayüz `src/ui/Golge.tsx` dosyalarındadır.

## Tüccar
- Hasan rektörken ve en az bir işletme açıkken kapıyı çalar: "Şapkalı misafir" sahnesi (4 sayfa).
- Tanışmayla ilk teklif hemen gelir. Sonraki teklifler ortalama 45 dakikada bir gelir (±%20). En fazla 3 teklif bekler; her teklif 3 saat geçerlidir.
- Sonraki hayatlarda sahne tekrarlanmaz; Tüccar sessizce yeniden başlar.
- Rektörlük rafında **Tüccar** düğmesi, HUD altında **kara kasa şeridi** (miktar, denetim çubuğu, bekleyen teklif rozeti) görünür.

## İşler (teklifler)
Yedi iş: kaçak çay, imar imzası, hayali ihracat, burs fonu "yönetimi", komşu kantin ihalesi, kaçak kum ocağı, sahte fatura.

| Alan | Anlamı |
|---|---|
| Yatırım | Temiz TL; o anki saniyelik temiz gelirin 600–4800 katı (en az 200 TL) |
| Getiri | Yatırımın 2,1–3,4 katı **kara para** (Tüccar dalı +%15/sv) |
| Süre | 20 dk – 3 saat |
| Denetim / vicdan | Kabul anında |
| Batma | %4–15: yatırım gider, denetim bir kez daha artar |

Batıp batmayacağı kabul anında (tohumlu rng) belirlenir. Biten işi özel kalem haber verir.

## Riskli seçenekler
Her işletmede bir anahtar. Açıkken işletmenin temiz gelirine dokunmaz; üstüne kara para üretir.

| İşletme | Seçenek | Kara / temiz gelir | Denetim | Bedel |
|---|---|---|---|---|
| Kantin | Kaliteden kısma | ×0,8 | +21,6/saat | sevilirlik −2/saat, kantin gönderileri kötüleşir |
| Arsa | Kaçak kat | ×1,2 | +36/saat | saygınlık −1/saat |
| Çiftlik | Etiket oyunu | ×1,0 | +28,8/saat | – |

Her açılış vicdandan götürür (1–2). Görevdeki **Gölge** tipi hayalet, bulunduğu işletmenin riskli denetim artışını %30 azaltır.

## Aklama
- Kara para bir işletmenin cirosu üzerinden aklanır: kantin kasası (komisyon %30), kira makbuzu (%26, denetim ×1,2), rekor hasat (%27, denetim ×0,8).
- Saatlik kapasite: temiz saniyelik gelir × 1800 (en az 500 TL). Pencere bir saatte yenilenir.
- Kapasitenin tamamını aklamak denetimi +20 artırır (oransal).
- Aklanan net tutar TL olur ve bu hayatın TL sayacına (Miras Puanı) yazılır. Aklanan brüt toplam kalıcı `karaToplam` sayacında birikir.
- Kayıt dışı dalı: komisyon −%10/sv, kapasite +%25/sv.

## Denetim ve baskın
- 0–100 ölçek. Riskli iş yokken saniyede 0,004 (saatte 14,4) düşer; riskli iş açıkken yalnızca 0,001.
- 50 ve 80'de özel kalem uyarır; 80 üstünde şerit kırmızı nabız atar.
- Denetim dalı: artışları −%10/sv (en az %30'a kadar).
- **100'de baskın:** kara kasanın %60'ına el konur; işletme geliri 6 saat %70; görevdeki bir hayalet 4 saat "ifade verir" (çalışmaz); sevilirlik ve saygınlık −8; vicdan −2; bütün riskli seçenekler kapanır; denetim 25'e iner; akışa üç skandal gönderisi düşer. Baskın ekranı bunu tek tek sayar.

## Vicdan
- Bu hayata aittir; −50 ile +10 arasında. Adı: Tertemiz, Temiz, Lekeli, Kirli, Kapkara.
- −3'ün altında odanın kenarları kararır (vicdan düştükçe koyulaşır).
- −8 ve altında rektör hakkındaki gündem olumsuza döner.
- **Burs fonuna bağış:** temiz TL ile (saniyelik gelir × 900, her bağışta ×1,6), vicdan +1, sevilirlik +2.

## Gölge dalı
Ağacın Gölge dalı artık Tüccar'la ilk işte (bir teklif kabulü ya da bir riskli seçenek) kalıcı olarak açılır: Kayıt dışı, Denetim, Tüccar düğümleri. "Çekmecedeki kasa" sahnesi bu anı işaretler.

## Yeni hayat
Kara kasa, işler, teklifler, denetim, cezalar ve vicdan sıfırlanır. Gölge dalının açıklığı ve `karaToplam` kalır.

## Kayıt
`SAVE_VERSION` 6. Eski kayıtlar boş gölgeyle açılır (`golgeBirlestir`).
