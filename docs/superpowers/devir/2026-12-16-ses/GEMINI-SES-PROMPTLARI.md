# Gemini ses ve müzik promptları

Her kod bloğu ayrı bir Gemini mesajı. Hepsi enstrümantal. İndirilen MP3'ü başlıktaki adla kaydet. Uzun parçalar için modeli **Pro**'ya çevir.

## Müzik (Pro, uzun parça)

### `muzik-prolog.mp3`
```
Instrumental only, no vocals. A warm, nostalgic, gently uplifting background theme for a cozy story-driven mobile game about a boy growing up in 1960s-70s Eskişehir, Turkey, and becoming a scientist. Soft acoustic guitar, light piano, warm strings, a subtle Turkish color from a gentle bağlama or kanun motif used sparingly. Medium-slow tempo around 90 BPM, hopeful and heartfelt, never sad. Steady energy from start to finish with no long intro, no fade-out and no big ending, so it loops seamlessly as game background music. Leave space in the mix so sound effects stay clear. Deliver the result as a single MP3 file named muzik-prolog.mp3.
```

### `muzik-rektorluk.mp3`
```
Instrumental only, no vocals. A cheerful, catchy, feel-good background loop for an idle tycoon mobile game where you run a university and grow businesses. Bouncy pizzicato strings, marimba, light plucky synths, soft drums and a memorable, hummable main melody that rewards long listening without getting tiring. Around 110 BPM, warm and optimistic, a gentle sense of progress and growth. Steady energy throughout, no long intro, no fade-out, no big ending, so it loops seamlessly. Mixed softly so frequent clicking sound effects stay clear on top. Deliver the result as a single MP3 file named muzik-rektorluk.mp3.
```

### `muzik-golge.mp3`
```
Instrumental only, no vocals. A tense, sly, noir-style background loop for the secret shady-business side of a tycoon mobile game. Minor key, pulsing low bass, muted plucked strings, soft brushed drums, a sneaky clarinet or muted trumpet motif, subtle suspense. Around 95 BPM, mysterious and a little playful, not horror. Steady energy throughout, no long intro, no fade-out, no big ending, so it loops seamlessly. Deliver the result as a single MP3 file named muzik-golge.mp3.
```

## Müzik (kısa parça)

### `muzik-sinav.mp3`
```
Instrumental only, no vocals. A short, driving, focused loop for a timed exam quiz moment in a mobile game. Ticking percussion, staccato strings, light synth pulse, rising urgency without stress, around 130 BPM. Constant energy, no intro, no fade-out, loops seamlessly. Deliver the result as a single MP3 file named muzik-sinav.mp3.
```

### `muzik-minigame.mp3`
```
Instrumental only, no vocals. A short, energetic, fun loop for quick arcade mini-games inside a cozy tycoon mobile game. Upbeat drums, plucky synths, bright brass stabs, playful and competitive, around 140 BPM. Constant energy, no intro, no fade-out, loops seamlessly. Deliver the result as a single MP3 file named muzik-minigame.mp3.
```

## Efekt paketleri (kısa parça)

### `sfx-paket-1.mp3` (arayüz)
```
Instrumental only, no vocals, no background music. A sound effects pack for a polished cozy mobile game, bright and satisfying, all in the same soft, warm, slightly magical style. Dry and close, no reverb tails, no echo. Each sound under one second. Play exactly these 8 separate sounds in this order, each one short, with 2 full seconds of complete silence between them: 1) a crisp, satisfying button tap; 2) a soft coin "ka-ching" purchase chime; 3) a bigger, richer purchase chime for buying many at once; 4) a gentle two-note notification ping; 5) a soft paper page turn; 6) a confirm click with a tiny sparkle; 7) a light ticking clock, four ticks; 8) a soft woosh transition. Deliver the result as a single MP3 file named sfx-paket-1.mp3.
```

### `sfx-paket-2.mp3` (ödül ve sınav)
```
Instrumental only, no vocals, no background music. A sound effects pack for a polished cozy mobile game, rewarding and juicy, all in the same warm, bright, slightly magical style. Dry and close, no reverb tails, no echo. Each sound under one second, except the fanfare and the prestige swell which may last up to three seconds. Play exactly these 8 separate sounds in this order, each one short, with 2 full seconds of complete silence between them: 1) a bright correct-answer chime; 2) a soft, gentle wrong-answer tone that is not harsh; 3) a short triumphant fanfare for finishing a chapter; 4) a sparkly achievement badge unlock jingle; 5) a big rising celebratory swell for starting a new life (prestige); 6) a warm, short "new friend" motif; 7) a tense low alarm pulse for an inspection warning; 8) a short level-up arpeggio. Deliver the result as a single MP3 file named sfx-paket-2.mp3.
```

## Eşleme (oyundaki adlar)

Paketler bölünüp `src/assets/ses/` altına şu adlarla konur. Gelmeyen ya da kötü çıkan efekt için oyunda Web Audio sentezi zaten çalıyor.

| Paket | Sıra | Dosya | Oyunda |
|---|---|---|---|
| 1 | 1 | `sfx-tik.mp3` | Ana eylem, boş alana dokunuş (kombo perdesi) |
| 1 | 2 | `sfx-alim.mp3` | Tek alım |
| 1 | 3 | `sfx-topluAlim.mp3` | ×10 / ×100 / Maks alım |
| 1 | 4 | `sfx-bildirim.mp3` | Nurten Hanım bildirimi |
| 1 | 5 | `sfx-sayfa.mp3` | Hikâye sayfası, sekme |
| 1 | 6 | `sfx-secim.mp3` | Seçim, onay düğmesi |
| 1 | 7 | `sfx-tiktak.mp3` | Sınav ve minigame sayacı (tek tık alınır) |
| 1 | 8 | `sfx-woosh.mp3` | Panel açılışı, fırında su verme |
| 2 | 1 | `sfx-dogru.mp3` | Doğru cevap |
| 2 | 2 | `sfx-yanlis.mp3` | Yanlış cevap |
| 2 | 3 | `sfx-fanfar.mp3` | Bölüm sonu, minigame bitişi |
| 2 | 4 | `sfx-rozet.mp3` | Rozet |
| 2 | 5 | `sfx-rebirth.mp3` | Yeni hayat, vakıf, holding, yol (perde katmana göre iner) |
| 2 | 6 | `sfx-tanidik.mp3` | Yeni tanıdık |
| 2 | 7 | `sfx-denetim.mp3` | Müfettiş baskını |
| 2 | 8 | `sfx-seviye.mp3` | Sınavda parlak sonuç |

Müzikler: `muzik-prolog`, `muzik-rektorluk`, `muzik-golge`, `muzik-sinav`, `muzik-minigame` (`.mp3`).
