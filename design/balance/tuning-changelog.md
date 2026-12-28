# Ayar değişiklik günlüğü

## 2026-12-14 — MP_BILGI_ESIK 11 → 14; GOREV_SURESI_SAAT 36 (yeni); VAKIF_ESIK 100 → 300; HOLDING_ESIK 20 → 30
**Neden:** B1–B4, `design/balance/2026-12-14-ilerleme.md`. Prolog tek başına MP veriyordu, hayatlar dakikalara iniyordu, vakıf ve holding hedeflerin çok önündeydi.
**Beklenen:** Hayat 2–3 gün, ilk vakıf 2–4 hafta, ilk holding 3–4 ay (simülasyon medyanları: 2–2,5 gün, 18–26 gün, 97–106 gün).
**Kontrol:** İlk oyun testi ya da 30 günlük bulut kaydı. Ortalama oyuncuda hayat 4 günü ya da ilk vakıf 35 günü geçerse geri çekilecek.
**Eski kayıtlar:** Rektörlüğü bu sürümden önce başlamış kayıtlarda görev süresi dolmuş sayılır.

## 2026-12-14 — KIRA_ORANI 1/600 → 1/1800; mahalle getirisi (yeni): Ayazağa 1, Maslak 0,75, Sarıyer 0,55, Levent 0,4, Beşiktaş 0,3, Kadıköy 0,22
**Neden:** B5, `design/balance/2026-12-14-isletme.md`. Arsa her mahallede ~25 dakikada kendini ödüyordu.
**Beklenen:** Konut geri ödemesi 1–6 saat; zirve TL/s ~15 M → ~1 M; ilk holding ortalama oyuncuda ~50 → ~60 gün.
**Kontrol:** Oyun testi. Arsa açıldıktan sonra ilk gün TL artmıyor gibi hissedilirse Ayazağa/Maslak getirisi yükseltilecek.

## 2026-12-14 — Kampüs Ekonomisi: parsel satışı yalnızca kârlıysa sayılır (Parsel.alis, yeni)
**Neden:** B8, `design/balance/2026-12-14-isletme.md`. Tasarım "kârlı satış" diyordu, kod binalı her satışı sayıyordu.
**Beklenen:** Kampüs Ekonomisi puanı zararına al-sat ile şişirilemez. Kârlı satış piyasa dibinde alıp tepede satmayı gerektirir (konut için mümkün).
**Kontrol:** Bir sonraki Kampüs Ekonomisi döneminde ilk %10'un puan bileşimi; parsel satışı hâlâ toplamın %80'inden fazlaysa ağırlık 50 → 25.

## 2026-12-14 — İşletme merdiveni: SUBE_CARPAN 3 (yeni), SUBE_BUYUME 12 → 5; tarla verimi ×1,5/sv (en çok 25), seviye bedeli 200×1,6^sv → 20×1,65^sv; holding işletmeleri OLCEK ile (yurt ×1000, seramik ×250, teknokent ×1000, uzay ×2000); PATENT_TELIF 0,0002 → 0,000002; HOLDING_ESIK 30 → 40
**Neden:** B6, B7, B10–B12, `design/balance/2026-12-14-isletme.md`. Kullanıcı kararı: her yeni işletme öncekini geçsin.
**Beklenen:** Holding hayatında seramik > yurt ≈ arsa, teknokent ve uzay en üstte; ilk holding 3–4 ay (sim: 116 / 83 / 76 gün).
**Kontrol:** Oyun testi. Holding açıldıktan sonra yurt bir hayatta karşılanamıyorsa açılış bedeli 100 M → 50 M. Teknokent tek başına TL'nin %90'ını geçerse girişim çarpanı düşürülecek.
**Eski kayıtlar:** Yurt ücreti yeni alt sınırın altındaysa ×1000.

## 2026-12-14 — Temiz El: 200 × mezun + log(TL) → 1000 × mezun + temizSaniye / 6 (69. dönemden itibaren, TEMIZ_EL_YENI_DONEM)
**Neden:** B9, `design/balance/2026-12-14-isletme.md`. Log ölçekli TL herkese ~1000 veriyordu; emek farkı ±20.
**Beklenen:** 5 günde rahat ~2,7 B, ortalama ~5,8 B, tutkulu ~12,3 B puan; ligler arası aynı ölçek.
**Kontrol:** 74. dönem (ilk yeni Temiz El) sonunda ilk 10'un puanı ile oynama dakikası; temizSaniye oynama süresinin 10 katını aşan oyuncu varsa adım tavanı 600 → 120 sn.

## 2026-12-16: Hikâyeli prolog. Kariyer birikimi `PROLOG_TABAN_HEDEF` = tıklama prologu ortalama varışı (değişmedi); bant 0,5–2×
**Neden:** Tıklama prologu ve yükseltmeleri kalktı; rektörlüğün başlangıç Bilgi/sn, tık ve Bilgisini kariyer birikimi kuruyor. Ölçüm: `design/balance/2026-12-14-hikayeli-prolog.md`.
**Beklenen:** Oyun başı varış bilgiSn 0,95–1,28×, tik 0,98–1,24×, Bilgi 1,32–1,81× (taban: ortalama arketip). Prolog ilk hayatta tek oturumda 45 dakika–2 saat. İlk vakıf rahat 16, ortalama 12–14, tutkulu 10 gün; ilk holding 88 / 78–80 / 76 gün.
**Kontrol:** İlk oyun testi. Ortalama oyuncuda ilk vakıf 10 günün altına inerse `VAKIF_ESIK` yükseltilecek (birikim sabitleri bu günü değiştirmiyor, yarıya indirme deneyiyle görüldü).
**Eski kayıtlar:** Prolog ortasındaki v9 kayıtlarında tamamlanmış bölümler için ortalama yol birikimi yazılır; rektörlükteki kayıtlar değişmez.

## 2026-12-28 — VAKIF_ESIK 300 → 350; yurt açılış bedeli 100 M TL kaldı
**Neden:** `design/balance/2026-12-28-son-kararlar.md`. 350, sık oynayanın ilk vakfını 10. günden 14. güne taşıyor. 400 ilk vakıfta bundan fazlasını vermiyor, işletmelerini yönetmeyen oyuncunun ilk holdingini 150 günün ötesine atıyor. Yurt 100 M ile de ilk holding hayatının içinde açılıyor; 50 M bunu en çok 4 saat öne alıyor.
**Beklenen:** İlk vakıf rahat 16, ortalama 12–14, tutkulu 14 gün; ilk holding 80–96 gün, işletme yönetmeyende 126–130 gün. Yurt ilk holdingden 13–34 saat sonra.
**Kontrol:** Oyun testi. Ortalama oyuncu ilk vakfı 10 günden önce kuruyorsa (düğme açılır açılmaz basan bot 7,5. günde kuruyor) 450 denenecek; ilk vakıf 35 günü ya da ilk holding 5 ayı geçerse 300'e dönülecek. Yurt ilk holding hayatında açılamıyorsa 75 M.
**Eski kayıtlar:** Eşik yalnızca kuruluş anında sınanır. Kurulmuş vakıflar etkilenmez; dönem MP'si 300–349 olan kayıtta düğme 350'ye kadar yeniden kilitlenir, MP kaybolmaz.

## 2026-12-28 — Sermaye düğümü holding şirketlerine uygulanmaz (B13)
**Neden:** Holding şirketi TL ile alınıyor, açılış sermayesi de TL. Düğüm sermayeyi ×11'e kadar büyüttüğü için Sv 4'te yurt bedavaya geliyor, üstünde para kazandırıyordu. Kullanıcı onayıyla ayrıldı; kantin, arsa ve çiftlikte aynen sürüyor.
**Beklenen:** Yurdun net bedeli indirimsiz 80 M TL. Yalnızca Satın alma ekibi Sv 5 ve Lobi kartı birlikteyken bedel (17,5 M) sermayenin (20 M) biraz altına iner; fark önemsiz sayıldı.
**Kontrol:** Yurt ilk holding hayatında (en az 48 saat) açılabiliyor olmalı; açılamıyorsa bedel 75 M. Ölçüldü (120 gün, 2 tohum): holdingden 34 / 24 / 13 saat sonra, düzeltme öncesiyle aynı; net bedel medyanı 80 M.
**Eski kayıtlar:** Açılmış şirketler etkilenmez.
