# Denge Raporu: Vakıf eşiği ve yurt bedeli — 2026-12-28

**Commit:** fd79b7c üzerinde ölçüldü | **Ayar dosyaları:** `src/data/vakif.ts`, `src/data/isletme.ts`
**Kanıt:** simülasyon (gerçek motor, `tools/denge/`); oyun testi ve telemetri yok.

## Özet

| Karar | Sonuç | Sebep |
|---|---|---|
| `VAKIF_ESIK` 300 → ~400 | **350 yapıldı** | Tutkulu ilk vakıf 10 → 14 gün. 400 ilk vakıfta aynı sonucu verdi, işletmelerini yönetmeyen oyuncunun holdingini 150 günün ötesine attı |
| Yurt bedeli 100 M → 50 M | **100 M kaldı** | Yurt zaten ilk holding hayatında, 13–34 saatte açılıyor. 50 M en çok 4 saat kazandırıyor |
| `HOLDING_ESIK` 40 | **Kaldı** | İlk holding 80–96 günde |

400'ün ortalama ilk vakfı 20 güne yaklaştıracağı tahmini (`2026-12-14-hikayeli-prolog.md`) tutmadı: 12–14 günde kaldı.

## Yöntem

- 150 gün, arketip başına 2 tohum. Üç oyuncu davranışı:
  - **Yöneten:** işletmeleri yönetir, saatlik kazanç düşünce sıfırlar. Varsayılan bot.
  - **Aceleci** (`HEMEN=1`): vakfı ve holdingi düğme açılır açılmaz kurar.
  - **Yönetmeyen** (`YONET=0`): işletmeleri açar, yalnızca kantin istasyonu yükseltir.
- 300 ve 350 eşikleri aceleci botla ayrıca 8 tohum, 30 gün koşturuldu.
- `YURT_BEDEL` ve `HEMEN` ortam değişkenleri eklendi. Çıktıya şirket açılışları eklendi: holdingden ve hayat başından geçen saat, kaçıncı hayat, net bedel.

## Vakıf eşiği

Gün; R / O / T = rahat / ortalama / tutkulu. İki tohum farklıysa ikisi de yazıldı.

| Eşik | İlk vakıf, yöneten | İlk holding, yöneten | İlk vakıf, aceleci | İlk vakıf, yönetmeyen | İlk holding, yönetmeyen |
|---|---|---|---|---|---|
| 300 | 16 / 12–14 / 10 | 88 / 78–80 / 76 | 7,5 / 7,5 / 5,6 | 22 / 18 / 20 | 130 / 128 / 126 |
| **350** | 16 / 12–14 / 14 | 83 / 84–96 / 80 | 8 / 7,5 / 7,6 | 22 / 18 / 20 | 130 / 128 / 126 |
| 400 | 16 / 12–14 / 14 | 97 / 76–84 / 74 | 9,5 / 7,5 / 7,6 | 22 / 22 / 22 | >150 |
| 450 | 16 / 12–14 / 14 | 97 / 76–84 / 82 | ölçülmedi | ölçülmedi | ölçülmedi |
| 500 | 22 / 12–14 / 14 | 118–139 / 94–102 / 96 | 11,5 / 9,5 / 9,5 | ölçülmedi | ölçülmedi |

- Yöneten bot ilk vakfı 550–800 MP'de kuruyor. 300–400 aralığındaki eşik bu yüzden ona çoğunlukla değmiyor; eşik asıl olarak en erken kurulabilecek günü belirliyor.
- Hayat süresi medyanı 300, 350 ve 400'de 2 gün.
- İlk holding eşikle düzgün artmıyor (84–96, sonra 76–84). Hayatlar yaklaşık 2 günlük adımlarla bittiği için birkaç günlük fark gürültü sayılmalı.
- **Açık kalan zayıflık:** aceleci ortalama oyuncu 350'de de 400'de de 7,5. günde kuruyor; 10 gün hedefinin altında. Bunu ancak 450 ve üstü taşıyabilir: yöneten botta ortalama için düğme 450'de 9,5. günde açılıyor. 400'ün bile yönetmeyen oyuncuya maliyeti yüksek olduğu için oyun testi olmadan yapılmadı.

## Yurt bedeli

İlk holdingden yurdun açılışına; hepsi ilk holding hayatında (o hayat en az 48 saat sürüyor).

| Vakıf eşiği, yurt bedeli | Yurt (saat, R / O / T) | Seramik (saat, R / O / T) | Yurdun geri ödemesi |
|---|---|---|---|
| 300, 100 M | 34 / 24–26 / 15 | 37 / 26–28 / 24 | ~0,5 sa |
| 300, 50 M | 30–34 / 24–26 / 13–14 | 37 / 26 / 24 | hesaplanmadı |
| **350, 100 M** | 34 / 24 / 13 | 37 / 26–28 / 24 | hesaplanmadı |
| 400, 100 M | 34 / 26 / 13–15 | 34 / 28–30 / 24 | ~0,5 sa |
| 400, 75 M | 34 / 26 / 13 | 34 / 28 / 15–24 | hesaplanmadı |
| 400, 50 M | 30–34 / 26 / 13 | 34 / 28 / 15–24 | ~0,2 sa |

- "Bir hayattan uzun sürüyorsa 50 M" koşulu gerçekleşmedi: en yavaş ölçüm 34 saat.
- Geri ödeme, net bedelin (bedel − açılış sermayesi) açılıştaki yurt gelirine bölümü; açılıştan sonraki yatırımlar dahil değil.
- **Yeni bulgu (B13), değiştirilmedi:** açılış sermayesi 20 M TL ve ağaçtaki Sermaye düğümü bunu seviye başına +%100 artırıyor (en çok ×11). 100 M bedelde Sv 4 yurdu bedavaya getiriyor, üstü kasaya para koyuyor; botun açılışlarının yarısından çoğunda net bedel eksi. 50 M bunu Sv 2'ye çekerdi, bedeli düşürmemenin ikinci sebebi bu.

## Eski kayıtlar

`vakifEngeli` eşiği yalnızca kuruluşta (ve düğmeyi gösterirken) sınar. Kurulmuş vakıf ve holdingler etkilenmez. Dönem MP'si 300–349 olan kayıtta vakıf düğmesi 350'ye kadar yeniden kilitlenir; MP kaybolmaz, genellikle bir hayat daha beklenir. Holding de vakıf şartını aradığı için aynı kayıtta o da bekler. Sunucu SQL'inde bu değerler geçmiyor.

## Modelin görmediği

- Bot VP ve Hisse harcamıyor (mütevelli, yönetim ağacı), bursiyer, kampanya, kurul kartı, birleşme, minigame ve arsa al-sat kullanmıyor. Bunlar oyuncuyu hızlandırır.
- Bot yatırımda hesapçı ve ziyaret kaçırmıyor. Gerçek oyuncu bu yönden yavaştır; yöneten ve yönetmeyen bot arasında bir yerde beklenir.
- Bot yurt için para biriktirmiyor; biriktiren oyuncu yurdu daha erken açabilir.
- 2 tohum var; 400 ve üstünde yönetmeyen oyuncunun holding günü 150 günden sonrası için ölçülmedi.

## Sonraki kontrol

- Oyun testi: ortalama oyuncunun ilk vakıf günü. 10'un altındaysa 450, 35'in üstündeyse 300.
- B13: Sermaye düğümü holding şirketlerine uygulanmalı mı? Ayrı karar.

## Yeniden üretmek için

```
GUN=150 TOHUM=2 VAKIF_ESIK=400 YURT_BEDEL=50000000 ETIKET=x npm run denge
HEMEN=1 ...   # aceleci    YONET=0 ...   # yönetmeyen
node tools/denge/ozet.cjs tools/denge/cikti/x.jsonl
```
