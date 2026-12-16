# Devir notu: ses, müzik ve tanıdık portreleri (2026-12-16)

Bu not yeni oturum içindir. Önce bunu oku, sonra `OYUN-OZETI.md` ve `TASARIM.md`'ye göz at. Bütün konuşma Türkçe.

## Durum
- Oyun: Idle Mandal Tycoon (Preact + Vite + TypeScript + Vitest). Canlı site: https://ygtk000.github.io/45456778/ . `main`'e itmek GitHub Actions ile yayına alır.
- `main` hikâyeli prologla birlikte yayında (8 bölüm, Hayat defteri, kayıt v10). Geliştirme planının 0–8 aşamaları ve hikâyeli prolog tamam.
- Kalan: Aşama 9 (Cila). Bu oturumun işi aşağıdaki üç kalem. Vakıf eşiği bilerek değiştirilmedi (kullanıcı kararı); denge sayılarına dokunma.

## İş 1: Ses efektleri ve müzik (asıl iş)

Oyunda şu an hiç ses yok. Kullanıcının isteği: **"Müzikler ve ses efektleri iyi hissettirmeli ve bağımlılık yapıcı olmalı."** Müziği sen üret (kodla). Kullanıcı Gemini'yi yalnızca "ezici üstünlükle daha iyi" ise istiyor; bu yüzden sistem, ileride dosya tabanlı parçalar (mp3/ogg) takılabilecek şekilde kurulmalı. Gemini parçası gelirse aynı yuvaya girer.

Yaklaşım (önerilen, gerekçesiyle değiştirebilirsin):
- `src/ses/` altında tek bir ses modülü: Web Audio API, tek `AudioContext`, ilk kullanıcı dokunuşunda açılır (tarayıcı otomatik oynatma kuralı). Dış kütüphane ekleme, dosya gerektirme.
- **Efektler sentezle üretilir** (osilatör + zarf + gürültü + filtre). İdle/clicker hissi için:
  - Tık: kısa, parlak, her tıkta perdeyi hafifçe rastgele oynat (±%3–5) ki tekrar yormasın; art arda tıklarda küçük bir perde tırmanışı (kombo hissi), duraklayınca sıfırlansın.
  - Satın alma / yükseltme: yükselen iki-üç notalı "ka-ching" arpej; toplu alımda daha dolgun.
  - Bildirim (Nurten Hanım, gelen kutusu, DM): yumuşak iki nota.
  - Hikâye: sayfa çevirme / seçim onayı; bölüm sonu ve kapanış için kısa fanfar; "Yeni tanıdık" ve "Hatırlıyorsun" için ayrı küçük motif.
  - Sınav anı: geri sayım tık-takı (son 3 saniyede hızlanır), doğru (parlak), yanlış (kısa, cezalandırmayan alçak ses).
  - Rozet, dönüm noktası, rebirth (yeni hayat / vakıf / holding / nişan): büyük, ödül hissi veren yükselen motif.
  - Minigame'ler, baskın / denetim uyarısı (gölge hat için gerilimli).
  - Ödül anlarında ses + mevcut görsel efekt aynı anda gelsin; "juice" ama kulak yormayan seviyede.
- **Müzik prosedürel ve döngülü**: sahneye göre değişen birkaç tema, yumuşak geçişle (crossfade):
  - Prolog (sıcak, nostaljik; bölüm ilerledikçe enstrüman katmanı artabilir),
  - Rektörlük / işletmeler (rahat, ilerleme hissi veren, loop'ta göze batmayan),
  - Gölge hat (gerilimli, minör),
  - Sınav anı (tempolu, kısa).
  Uzun dinlemede bıkkınlık yapmaması için bölümleri ve varyasyonları rastgele sırala; ses düzeyi efektlerin altında kalsın.
- **Ayarlar**: Müzik ve Efekt için ayrı aç/kapa ve ses düzeyi; tercihler `localStorage`'da (kayıt dosyasına girmesin, kayıt sürümünü değiştirme). Ayar düğmesi mevcut arayüz diline uysun (keskin-modern kabuk, emoji yok, düz web formu yok). Sekme arka plana geçince müzik kısılsın/dursun.
- Erişilebilirlik: `prefers-reduced-motion` sesi kapatmaz; ama ilk açılışta müzik düşük düzeyde başlasın.
- Entegrasyon noktaları: `src/ui/` altındaki dokunuş / alım / bildirim / hikâye / sınav bileşenleri (`dokunus.ts`, `alim.ts`, `TopluDugme.tsx`, `Hikaye.tsx`, `SinavAni.tsx`, `Minigame.tsx`, `Olaylar.tsx`, `Miras.tsx`, `Golge.tsx`). Motor (`src/engine/`) sesten habersiz kalsın; ses arayüz katmanından tetiklensin.
- Test: ses modülü için `AudioContext` sahtesiyle birkaç birim testi (ayar kalıcılığı, sessizdeyken çalmama, tık perde tırmanışı sıfırlanması). Tam suite bir kez, commit öncesi.

## İş 2: Tanıdık portreleri
- Hikâye kartında konuşan tanıdık için şu an baş harfler görünüyor (`src/ui/Hikaye.tsx`, `KisiSerit`; yalnız `hasan` için sprite var).
- Kullanıcı Gemini'den **tek görselde 4×2 ızgara** hâlinde 8 portre getirecek (magenta #FF00FF arka plan). Sıra: üst satır Cevdet (cocukluk), Nevzat (ogretmen), Kemal (labArkadasi), Margaret (danisman); alt satır Ferit (rakip), Tarık (mutevelli), Selahattin (burokrat), Defne (gencArastirmaci).
- Görseli 8 hücreye böl, her birini `python3 scripts/chibi-arkaplan-sil.py` ile magentadan temizle, `src/assets/tanidik/tanidik-<anahtar>.webp` olarak kaydet (anahtarlar parantez içindekiler; `GORSEL-PROMPTLARI.md` Adım 4b ile aynı).
- `KisiSerit`'i `import.meta.glob('../assets/tanidik/tanidik-*.webp', …)` ile görsel varsa portreyi, yoksa baş harfleri gösterecek şekilde bağla (Hasan'daki `yuz-kirp` / `yuzStili` desenini kullan). Görsel gelmeden de kod yazılabilir.

## İş 3: Yayın
- Bitince tsc + tam test + build, Playwright ile bir kısa kontrol (ses ayar düğmesi, bir tık, bir hikâye seçimi; konsolda hata yok).
- `main`'e itmeden önce kullanıcıdan onay al. İttikten sonra Actions'ın yeşil bittiğini doğrula.

## Çalışma kuralları (kullanıcının onayladığı)
- Paralel ajan yok; mümkünse ajan kullanmadan kendin yap. Testleri odaklı çalıştır, tam suite commit öncesi bir kez. Playwright sonda bir kez.
- Hiçbir yerde "(Kurgudur)" ibaresi yok; hukuki endişe yok.
- Görsel dil: sıcak TFT-chibi sahne, keskin-modern arayüz kabuğu, emoji yok.
- vidIQ kredisi kullanıcıya sormadan harcanmaz. PR açılmaz (istenmedikçe).
- Commit sonuna şu iki satır:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
  ve oturumun kendi `Claude-Session:` satırı. Commit ve kodda model adı geçmez.
- Supabase test hesabı açarsan iş bitince sil.
