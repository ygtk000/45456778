# Prolog sonu taban ölçümü (bugünkü tıklama prologu)

Amaç: Hikâyeli prolog, bugünkü tıklama prologunun bittiği noktaya (rektörlüğe varış) aynı değerlerle kalibre edilecek. Bu belge o noktayı ölçer.

- Komut: `GUN=120 TOHUM=2 ETIKET=prolog-taban npx vitest run -c tools/denge/vitest.config.ts`
- Tohum: 1 ve 2 (prolog deterministik; iki tohum aynı sonucu verir). Süre: 120 gün. Commit: fb8891d (+ `tools/denge/oyuncu.ts` ölçüm kaydı).
- Ham değerler çarpansız: `bilgiSn` = prolog yükseltmelerinden `amount * owned` (auto), `tik` = 1 (taban) + click yükseltmeleri `amount * owned`, `bilgi` = rektörlüğe geçişteki `state.bilgi`.
- Süre = hayatın başından rektörlüğe varışa gerçek saat. Ziyaret düzeni bölümleri yalnızca ziyaret sırasında bitirir; bu yüzden değerler ziyaret aralığına yuvarlanır.
- Medyanlar: 1. hayat n=2 (tohum başına bir), 2.+ hayatlar tüm tohum ve katmanlardaki (vakıf/holding sonrası dahil) tüm sonraki varışlar (rahat n=86, ortalama n=108, tutkulu n=118).

## 1. hayat (oyun başı)

| arketip | süre (gerçek saat) | bilgiSn | tik | bilgi |
|---|---|---|---|---|
| rahat | 24.00 | 2.146e10 | 5.249e8 | 2.917e12 |
| ortalama | 8.00 | 2.146e10 | 7.876e8 | 2.219e12 |
| tutkulu | 2.67 | 5.055e9 | 2.632e8 | 3.698e11 |

## 2.+ hayatlar (medyan)

| arketip | süre (gerçek saat) | bilgiSn | tik | bilgi |
|---|---|---|---|---|
| rahat | 3.22 | 1.133e9 | 1.347e8 | 3.206e11 |
| ortalama | 0.04 | 2.000e6 | 1.411e8 | 3.779e11 |
| tutkulu | 0.04 | 1.000e5 | 1.351e8 | 4.159e11 |

(2.+ hayatlarda miras ve ağaç etkisiyle prolog neredeyse anında biter; bu satırlar hikâyeli prologun hedefi değil, bilgi amaçlıdır.)

## İlk vakıf ve holding günü (gerçek gün)

| arketip | ilk vakıf | ilk holding |
|---|---|---|
| rahat | 22 (iki tohum) | 116 / 115 |
| ortalama | 20 (iki tohum) | 83 (iki tohum) |
| tutkulu | 10 (iki tohum) | 76 (iki tohum) |

## Hedef

PROLOG_TABAN_HEDEF = ortalama arketip 1. hayat medyanı = `{ bilgiSn: 21455237688, tik: 787633219, bilgi: 2218795949084 }` (≈ 2.146e10, 7.876e8, 2.219e12; süre 8 saat).
