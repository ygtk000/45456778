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
