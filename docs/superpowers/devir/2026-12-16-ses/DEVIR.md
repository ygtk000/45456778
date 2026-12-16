# Devir notu: ses, müzik ve tanıdık portreleri (2026-12-16)

Bu not yeni oturum içindir. Önce bunu oku, sonra `OYUN-OZETI.md` ve `TASARIM.md`'ye göz at. Bütün konuşma Türkçe.

## Durum
- Oyun: Idle Mandal Tycoon (Preact + Vite + TypeScript + Vitest). Canlı site: https://ygtk000.github.io/45456778/ . `main`'e itmek GitHub Actions ile yayına alır.
- `main` hikâyeli prologla birlikte yayında (8 bölüm, Hayat defteri, kayıt v10). Geliştirme planının 0–8 aşamaları ve hikâyeli prolog tamam.
- Kalan: Aşama 9 (Cila). Bu oturumun işi aşağıdaki üç kalem. Vakıf eşiği bilerek değiştirilmedi (kullanıcı kararı); denge sayılarına dokunma.

## İş 1: Ses efektleri ve müzik (asıl iş, kullanıcıyla birlikte)

Oyunda şu an hiç ses yok. Kullanıcının isteği: **"Müzikler ve ses efektleri iyi hissettirmeli ve bağımlılık yapıcı olmalı."**

**Karar:** müzik ve efektler **Gemini'den** üretilecek; bu iş bu oturumda kullanıcıyla birlikte yapılacak. Kullanıcıda **Gemini Pro** var (uzun parça, 2–3 dk, için modeli Pro'ya çevirir; MP3 indirir). Gemini yalnızca müzik modeli olduğu için efektler, aralarında 2 saniye sessizlik olan "paket" parçalar olarak istenir; sen sessizlikten bölersin.

- Hazır promptlar ve dosya adları: `GEMINI-SES-PROMPTLARI.md` (bu klasörde). Kullanıcı bunları henüz üretmedi. Önce promptları kullanıcıyla gözden geçir (istersen iyileştir), o üretip MP3'leri getirsin.
- Gelen dosyaları işle: efekt paketlerini sessizlikten böl, müzik döngü noktalarını temizle (baş/son sessizlik, tıklamasız döngü), boyutu küçült (ogg/mp3, makul bit hızı). Tutmayan ya da kötü efekti Web Audio ile sentezle; kullanıcıya hangisinin sentez olduğunu söyle.

Yapılacak ses sistemi:
- `src/ses/` altında tek ses modülü: Web Audio API, tek `AudioContext`, ilk kullanıcı dokunuşunda açılır. Dış kütüphane ekleme.
- Efekt kullanımı: tıkta perdeyi hafifçe rastgele oynat (±%3–5); art arda tıklarda küçük perde tırmanışı (kombo hissi), duraklayınca sıfırlansın. Satın alma, toplu alım, bildirim, sayfa/seçim, bölüm sonu fanfarı, yeni tanıdık, sınav sayacı (son 3 saniye hızlanır), doğru/yanlış, rozet, rebirth (yeni hayat/vakıf/holding/nişan), denetim uyarısı. Ödül anlarında ses ve mevcut görsel efekt aynı anda.
- Müzik: sahneye göre parça (prolog, rektörlük/işletmeler, gölge hat, sınav, minigame), geçişlerde crossfade, efektlerin altında kalan düzey.
- Ayarlar: Müzik ve Efekt için ayrı aç/kapa ve ses düzeyi; `localStorage`'da (kayıt dosyasına girmesin, kayıt sürümü değişmesin). Ayar düğmesi mevcut arayüz diline uysun (keskin-modern kabuk, emoji yok, düz web formu yok). Sekme arka plana geçince müzik dursun. İlk açılışta müzik düşük düzeyde.
- Entegrasyon: `src/ui/` (`dokunus.ts`, `alim.ts`, `TopluDugme.tsx`, `Hikaye.tsx`, `SinavAni.tsx`, `Minigame.tsx`, `Olaylar.tsx`, `Miras.tsx`, `Golge.tsx`). Motor (`src/engine/`) sesten habersiz kalsın.
- Test: `AudioContext` sahtesiyle birkaç birim testi (ayar kalıcılığı, sessizdeyken çalmama, kombo sıfırlanması). Tam suite commit öncesi bir kez.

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
