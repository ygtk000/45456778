# Devir notu — Hikâyeli prolog (2026-12-16)

Yeni oturum buradan başlar. Plan: `docs/superpowers/plans/2026-12-14-hikayeli-prolog.md`. Tasarım: `docs/superpowers/specs/2026-12-14-hikayeli-prolog-design.md`. Otorite: hikâye defteri `docs/superpowers/specs/2026-12-14-hikaye-defteri.md`.

Geliştirme dalı: `claude/determined-pasteur-jtui6o` (main'e yalnız iş bitip test edilince; main'e itmek siteyi yayınlar).

## Durum

| Görev | Durum |
|---|---|
| T1–T7 altyapı, motor, sınavlar, ekran | Bitti, dalda |
| T8 Eskişehir, T9 Lise, T10 ODTÜ, T11 Newcastle, T12 Doçentlik, T13 Sabancı | Bitti, incelendi, dalda (450 test geçiyor) |
| T15 TÜBİTAK | Yazıldı (tek commit), **incelenmedi**, dala **alınmadı**. Yama: `tubitak-3fff654.patch` (taban 1ad22e5) |
| T14 YÖK | **Yarım** (yok.ts ~970 satır yazılmıştı, testler, sinavAni/SinavAni/Hikaye/style değişiklikleri; doğrulanmadı). Yama: `yok-wip-0ea6be6.patch` (taban 1ad22e5) |
| T16 Hayat defteri, T17 bot ve denge, T18 belgeler/görseller/yayın | Başlanmadı |
| Son genel inceleme | Başlanmadı |

Kararlar ve geçmiş: `sdd-ledger.md` (R1–R23). Bölüm yazarı kuralları ve inceleme kontrol listesi: `bolum-yazari-baglam.md`. Ortak bölüm brief'i: `bolum-brief.md`.

## Yamalar nasıl uygulanır

Yamalar eski tabana (1ad22e5) göre; dalda o tarihten beri Newcastle, Sabancı, Doçentlik eklendi. Önerilen yol:

```bash
git switch -c wip/tubitak 1ad22e5 && git am docs/superpowers/devir/2026-12-16/tubitak-3fff654.patch
git switch claude/determined-pasteur-jtui6o && git merge --no-ff wip/tubitak   # çakışmaları çöz
```

Bilinen çakışmalar: `src/data/hikaye/index.ts` (her bölümü koru: YAZILAN, ICERIK_HAZIR, BOLUM_TOHUMLARI; her bölümün tohum dizisi `],` ile kapanır), `src/ui/Hikaye.tsx` ve `src/ui/SinavAni.tsx` (dalda zaten `bayrak`, `sinavId`, `sizan` prop'ları var — yamadaki aynı adlı `bayrak` kopyasını at, yalnız bütçe paneli kullanımını bağla), `src/engine/sinavAni.ts`/`sinavAni.test.ts`/`sinav.ts`/`style.css` (iki tarafı da koru). YÖK yaması için aynı yol (`wip/yok`); YÖK yarım olduğu için önce yazımı bitir.

Birleştirmeden sonra: `npx tsc --noEmit`, `npx vitest run`, `npm run build` ("built in" ara; "error" grep'i yanıltır).

## Kullanım tasarrufu kararları (kullanıcı onayladı)

- Paralel ajan yok; işler sırayla.
- Tarayıcı (Playwright) oynatması bölüm başına değil, en sonda bir kez.
- Yazar çalışırken yalnız kendi bölüm testi; tam paket commit'ten önce bir kez.
- İnceleyiciler test çalıştırmaz; küçük düzeltme turlarını ayrı ajan değil, yönetici kendisi kontrol eder; yeniden inceleme gerekiyorsa aynı inceleyiciye devam ettirilir.
- Ajana bütün defter yerine yalnız ilgili bölümlerin kısa özeti verilir.
- T16–T18 ajan açmadan doğrudan yapılır; en sonda tek bir genel inceleme.

## Sıradaki adımlar

1. TÜBİTAK yamasını dala al (çakışmaları çöz), tek inceleme (defter §5.8, §3.8, §6; rektörlüğün okuduğu `tubitak.*` bayrakları ve önceki bölüm bayrak adları — artık hepsi dalda, doğrulayıcı R20 filtresi olmadan da temiz olmalı), gerekirse düzeltme.
2. YÖK: yamayı uygula, kalan yazımı bitir (defter §5.7), testler, inceleme, dala al. YÖK eklenince `hikaye.test.ts`'teki R20 filtresini sil ("Task 15'ten sonra sil").
3. T16, T17, T18; sonra tek genel inceleme; sonra main'e alıp Actions'ın yeşil olduğunu doğrula.

## Değişmeyen kurallar

"(Kurgudur)" ibaresi hiçbir yerde yok; hukuki çekince yazılmaz. Emoji yok. Kısaltma yapılmaz, tam derinlik. Commit sonu:

```
Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_012Lx7qgwtdSwsfU8dVsRBLX
```
