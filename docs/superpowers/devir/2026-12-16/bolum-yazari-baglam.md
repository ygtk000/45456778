# Bölüm yazarı bağlamı (Task 9–15 ortak)

Brief (`task-8-brief.md`) genel gereksinimdir; aşağıdaki kararlar onu GEÇERSİZ KILAR ya da tamamlar.

## Bağlayıcı kaynaklar
- Hikâye defteri (her şeyin otoritesi): `docs/superpowers/specs/2026-12-14-hikaye-defteri.md`
  - §1 ton ve teknik yazım kuralları (§1.11 özellikle), §2 tanıdıklar, §3 bayrak sözlüğü (kendi bölümün + önceki bölümlerin bayrakları),
    §4 iz ekonomisi ve sınavlar, §5.x KENDİ BÖLÜM HARİTAN, §7 Bilgi ödülleri, §8 yazar kontrol listesi.
- Referans uygulama (aynı kalıbı izle): `src/data/hikaye/eskisehir.ts` ve `src/data/hikaye/eskisehir.test.ts`.
- Tipler: `src/data/hikaye/tipler.ts`; sınav parametre sözleşmesi: `src/data/hikaye/sinavParametre.ts`; sınav havuzları: `src/data/hikaye/sinav.ts`.
- Doğrulayıcı: `src/engine/hikayeDogrula.ts` (`bolumHatalari`, `BOLUM_TOHUMLARI`). Kayıt: `src/data/hikaye/index.ts`.
- Yan kadro adları: `src/ui/hikayeYardim.ts` `YAN_KADRO` (yeni yan karakter gerekiyorsa buraya ekle).

## Kararlar (ledger R13–R18)
- R13: Motor "varyant grubu" yok. Kapanışa gitmek için seçim/`sonraki` bölümün İLK kapanış id'sini hedefler; motor (`hedefCoz`) koşulu tutan ilk kapanışı seçer, yoksa sonuncuyu. Sahne varyantları koşullu seçeneklerin arkasında ayrı sahneler olarak yazılır.
- R14: Rektörlük kartlarını (`tanidiklar.ts`) YAZMA — Task 5 yazdı. Brief'teki "tanidiklar.ts" ve "HAYAT_KARARLARI" maddeleri geçersiz (HAYAT_KARARLARI kaldırıldı). Yalnız `<bolum>.ts`, `<bolum>.test.ts`, `index.ts` kaydı (+ gerekiyorsa `BOLUM_TOHUMLARI` ve `YAN_KADRO`).
- R15: Bilgi'yi MOTOR öder (`src/data/hikaye/bilgiOdul.ts` `BILGI_ODUL[bolum]`: sahne kilometre taşı, sınav kademe ödülü, kapanış ödülü). Yazar seçeneklere yalnız `$S` (iz seçeneği) ya da `$D` (karanlık seçenek) Bilgi'sini yazar — değerleri `BILGI_ODUL[bolum].iz` / `.karanlik`'ten okur (Eskişehir'deki gibi sabit içe aktararak). Başka Bilgi miktarı yazma.
- R16: `<bolum>.hazirlik` bayrağı bölümün `anaSinav`'ına tek seferlik +%10 kolaylık verir. Bölümde sınavdan önce bu bayrağı koyan bir hazırlık seçimi olsun.
- R17: `giris.tekrar` sahne değil, giriş sahnesinde bir seçenektir (§1.11). Tanışma bölümü yeni tanıdığı +3'e çıkarabilir.
- R18 (yeni): `lise` için motor genişletmesi Task 9'a aittir — `hazirlikVar` `tekrarSinav`'a da (lise.sinav2) uygulanır; bayrak `lise.hazirlik` ilk sınavdan SONRA (dershane yılında) konursa sinav2'yi kolaylaştırır, önce konursa ana sınavı. Tek bayrak, tek kullanım: hangi sınav önce kayda geçerse o kullanır. Test ekle. Diğer bölümler `hikaye.ts`'e dokunmaz.
- Bilgi testi: her bölüm testinde zayıf / yeterli / parlak uç yolların Bilgi toplamı §7.3 hedeflerinin ±%5'inde olmalı (Eskişehir testindeki kalıp).
- Bölümler arası bayraklar: önceki bölüm bayraklarını okuyan sahneler için doğrulayıcının o dalları gezebilmesi adına `BOLUM_TOHUMLARI[<bolum>]`'a tohum ekle (`hikayeDogrula.ts` / `index.ts`'de nerede tanımlıysa).

## Gerçek/kurgu, ton
- "(Kurgudur)" ibaresi HİÇBİR yerde olmayacak. Hukuki çekince yazma. Emoji yok.
- Tam derinlik: kısaltma, yer tutucu bırakma. Defterdeki haritanın tamamını yaz.

## Doğrulama
- `npx tsc --noEmit`, `npx vitest run` (tamamı), `npm run build` — build çıktısında "built in" görmelisin.
- Playwright ile bölümü bir kez oyna (dev sunucusu; önceki bölümleri `prologuGec`/kayıt düzenleyerek atlayabilirsin), en az bir seçim, sınav, kapanış ekran görüntüsü al: `/tmp/claude-0/s/045198974283/scratchpad/t<N>/` altına.
- Commit mesajı: "Hikâyeli prolog: <Bölüm>" + gövde, sonunda:
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_012Lx7qgwtdSwsfU8dVsRBLX
  Commit'te ve kodda model adı geçmesin.

## Dalga 1'den çıkan kararlar (R19–R22) ve dersler
- R19: Bölüm Bilgi testi "iz seçen yol" (her iz kapısında iz seçeneği) üzerinden yapılır: yeterli/parlak ±%5, zayıf ±%10. Diğer dürüst yollar yalnız ±%25 aralığında olmalı. `BILGI_ODUL`'ü değiştirme.
- R20: `hikaye.test.ts`'deki tek ortak filtre, henüz `ICERIK_HAZIR`'da olmayan bilinen bölüm öneklerine ait `[olu-kosul]` hatalarını atlar. Kendi kopyanı ekleme; önceki bölümlerin bayraklarını defterdeki adlarla birebir oku. (Newcastle bayrakları dev'e henüz girmemiş olabilir; filtre bunu tolere eder.)
- Sınav motoru yeni bölüm özel davranışları için genişletilebilir (ör. Lise `sizanSoruVar`, Newcastle `savunmaUyarla`, `SicaklikHedefi.baslik/nasil/eylem`). Defterde bölümünün sınavına "kurucuya" notu varsa ŞİMDİ uygula (R21/R22: tam derinlik). Değişiklikleri `sinavAni.ts`'te ayrı, adı bölüme özgü bir fonksiyonda tut; birleştirme çakışmalarını küçültür.
- Sık inceleme bulguları (yazarken önle):
  - Her yolda görünen sayfa/sonuç, oyuncunun o yolda yapmadığı bir şeyi olmuş gibi anlatmasın (ör. dershaneye gitmeyene "dershaneden arkadaş"). Gerekirse koşullu seçenek kopyası ya da nötr ifade.
  - Önceki seçimle çelişen seçenek açık kalmasın (`bayrakYok`).
  - Tanıdık vedası sınav notuna göre değil, ilişki değerine göre değişir.
  - Kapanış metni, oyuncunun sınavda gerçekte gördüğüyle tutarlı olsun.
  - Zaman kipi: sayfalar şimdiki/geniş zaman, sonuç cümleleri geçmiş (§1.1); bir sayfada karıştırma.
  - `[kilit]`: her sahnede en az bir koşulsuz seçenek; açık seçenek ≤3.
  - Doğrulayıcı durum sınırı (20.000): büyük tohumları böl.
- Rapor dosyası: ana depodaki `.superpowers` yoluna yazamazsan worktree içindeki aynı göreli yola yaz ve yolu söyle.
