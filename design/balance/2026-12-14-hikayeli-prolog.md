# Hikâyeli prolog denge ölçümü

Amaç: Hikâyeli prologun rektörlüğe varış değerlerini (Bilgi/sn, tık gücü, Bilgi) tıklama prologunun tabanıyla (`2026-12-14-prolog-taban.md`) karşılaştırmak ve ilk vakıf ile ilk holding gününün bozulmadığını görmek.

- Komut: `GUN=120 TOHUM=2 ETIKET=hikaye npx vitest run -c tools/denge/vitest.config.ts`
- Tohum: 1 ve 2. Süre: 120 gün. Commit: ce4f67d (+ bu belgeyle gelen `tools/denge/oyuncu.ts` hikâye botu).
- Bot: prologu motorun kendi hikâye fonksiyonlarıyla oynar (`aktifSahne`, `acikSecenekler`, `secimYap`, `devam`, `sinavBitir`, `bolumBitir`, `prologuGec`). Seçim tohumlu rastgele. Sınav kademesi olasılıkları: rahat {parlak 0,1, yeterli 0,7, zayıf 0,2}, ortalama {0,3, 0,6, 0,1}, tutkulu {0,6, 0,35, 0,05}. Okuma süresi sahne başına 25 sn, sınav anı başına 60 sn. Kayıtlı bir yol varken her hayatta bir kez %50 olasılıkla prologu geçer.
- Oturum: Tasarım prologun tek oturumda bittiğini söyler. Bu yüzden prolog sürerken ziyaret rektörlüğe varana dek uzar (en çok 4 saat); o oturumla örtüşen ziyaretler atlanır.
- Varış değerleri çarpansız: `bilgiSn` ve `tik` = `hikaye.birikim` (ağaç bonusları dahil), `bilgi` = son hikâye adımından hemen sonra, rektörlük üretimi başlamadan önceki `state.bilgi` (hikâye ödülleri + başlangıç Bilgisi).
- "Oyun başı" = her koşunun ilk varışı (n=2). "Sonraki" = vakıf ve holding sonrası dahil bütün sonraki varışlar.

## Rektörlüğe varış: oyun başı (medyan, tabana oranı)

| arketip | süre (gerçek saat) | bilgiSn | tik | bilgi |
|---|---|---|---|---|
| rahat | 0,76 (taban 24,00) | 2,038e10 (0,95×) | 7,744e8 (0,98×) | 2,933e12 (1,32×) |
| ortalama | 0,74 (taban 8,00) | 2,538e10 (1,18×) | 9,565e8 (1,21×) | 3,811e12 (1,72×) |
| tutkulu | 0,76 (taban 2,67) | 2,752e10 (1,28×) | 9,740e8 (1,24×) | 4,016e12 (1,81×) |

Oranlar tabanın ortalama arketip değerine (`PROLOG_TABAN_HEDEF`) göredir. Üç değer de bütün arketiplerde 0,5–2× bandında.

Bilgi oranı Bilgi/sn oranından yüksek, çünkü hikâye ödülleri (sahne, sınav, kapanış; yol başına yaklaşık 0,9–1,2e12) başlangıç Bilgisinin üstüne eklenir. Hikâyesiz ölçüm (20 tohum, 20 yol medyanı, yalnız prolog): rahat ödül 0,86e12 + başlangıç 2,31e12; ortalama 1,02e12 + 2,51e12; tutkulu 1,22e12 + 2,81e12.

## Rektörlüğe varış: sonraki hayatlar (medyan)

| arketip | n | okunan prolog (saat) | geçilen prolog (saat) | bilgiSn | tik | bilgi |
|---|---|---|---|---|---|---|
| rahat | 113 | 0,74 (n=73) | 0,01 (n=40) | 2,779e10 | 1,023e9 | 3,784e12 |
| ortalama | 116 | 0,74 (n=74) | 0,01 (n=42) | 3,034e10 | 1,132e9 | 4,088e12 |
| tutkulu | 118 | 0,74 (n=75) | 0,01 (n=43) | 3,325e10 | 1,248e9 | 4,544e12 |

Sonraki hayatlarda Kestirme yol ve Kısa yol birikimi büyütür (bant ağaç bonuslarından önce uygulanır, karar R10).

## İlk vakıf ve ilk holding günü (gerçek gün)

| arketip | ilk vakıf (taban) | fark | ilk holding (taban) | fark |
|---|---|---|---|---|
| rahat | 16 / 16 (22) | −%27 | 88 / 88 (116 / 115) | −%24 |
| ortalama | 14 / 12 (20) | −%35 | 80 / 78 (83) | −%5 |
| tutkulu | 10 / 10 (10) | %0 | 76 / 76 (76) | %0 |

Plan ±%15 istiyordu. Tutkulu ve ortalama holding bu sınırda; rahat vakıf ve holding ile ortalama vakıf sınırın dışında, ve hepsi erken.

## Neden erken ve neden sabit ayarlanmadı

Deney: `PROLOG_TABAN_HEDEF` üç bileşeniyle yarıya indirildi (`ETIKET=deney-yarim`). Varış değerleri yarıya indi (oyun başı bilgiSn 0,47× / 0,59× / 0,64×), ama ilk vakıf ve ilk holding günleri tek gün bile değişmedi (rahat 16 / 88, ortalama 14–12 / 80–78, tutkulu 10 / 76). Yani kariyer birikimi sabitleri bu günleri belirlemiyor; planın "yalnızca birikim sabitlerini ayarla" kuralı bu sapmayı düzeltemez. Sabitler değiştirilmedi.

Sapmanın kaynağı tempo:
- Tıklama prologu ilk hayatta rahat oyuncuda 24, ortalamada 8 saat sürüyordu. Hikâyeli prolog tasarım gereği tek oturumda biter (burada 45 dakika). Bu saatler rektörlüğe, yani MP birikimine kalır.
- Aynı bot, ziyaret süresine bağlı okuyarak koşturulduğunda (prolog ziyaret dışında ilerlemiyor; ilk koşu) prolog rahatta 58, ortalamada 14, tutkuluda 4 saat sürdü ve ilk vakıf ortalamada 22 / 23 güne döndü (taban 20). Rahatta ise 50 / 37 güne kaydı. Gerçek oyuncu bu iki uç arasında bir yerdedir.

Tasarımın mutlak hedefleri tutuyor: ilk vakıf 2–4 hafta (ortalama 12–14 gün, alt sınırda), ilk holding 3–4 ay (76–88 gün, alt sınırın biraz altında). Taban koşusunda da tutkulu ilk vakıf 10 gündü.

## Kurucuya kalan karar

Tempo kaynaklı bu erkene çekilme kabul edilebilir mi? Kabul edilmezse sabitlere değil üst katman eşiklerine dokunmak gerekir (`VAKIF_ESIK` 300 → yaklaşık 400 ortalama ilk vakfı 20 güne yaklaştırır; ölçülmedi). Bu belge bir değişiklik önermez; ilk oyun testindeki gerçek prolog süresi beklenmeli.

**Karar (2026-12-28):** `VAKIF_ESIK` 350. 400 ölçüldü ve ortalama ilk vakfı geciktirmedi; bkz. `2026-12-28-son-kararlar.md`.
