# Görsel promptları (Gemini / Nano Banana)

Her görseli Gemini'de ayrı bir sohbet mesajı olarak üret. Promptlar İngilizce, çünkü model İngilizce talimatta daha tutarlı. Her kod bloğu eksiksiz bir prompt: olduğu gibi kopyalayıp yapıştırman yeterli.

## Genel kurallar

- **Arka plan:** Gemini uygulaması şeffaf PNG vermiyor. Bu yüzden her promptta düz **magenta (#FF00FF)** arka plan isteniyor. Magentayı oyuna koyarken ben silerim. Magenta, Hasan'ın kıyafetlerinde hiç olmayan bir renk olduğu için kenarlar temiz çıkar.
- **Kare format:** Gemini oranı sorarsa 1:1 seç.
- **Referans fotoğraflar:**
  - Adım 1'de Hasan Mandal'ın 3 fotoğrafını yükle.
  - Sonraki her adımda, Adım 1'de beğendiğin rektör görselini de yükle; yüz tutarlılığı buna bağlı.
- **Arka plan silme:** `python3 scripts/chibi-arkaplan-sil.py <gelen-gorsel> src/assets/chibi/<dosya-adı>.webp` magentayı siler, görseli kırpar ve 512×512 boyutuna getirir. Oyun `chibi-<evre>-*.webp` adlı dosyaları kendiliğinden bulur; görseli henüz gelmemiş evrelerde eski SVG çizim görünür.
- **Dosya adları:** Görselleri aşağıdaki adlarla bana gönder, ben `src/assets/chibi/` klasörüne yerleştiririm.
- **Kafa uymazsa:** Beğenmediğin görselde prompta şunu ekleyip tekrar dene: "Make the head bigger and the body smaller, more like a TFT Little Legend."

---

## Adım 1: Ana referans (rektör)

**Dosya:** `chibi-8-rektor.png`
**Yükle:** 3 fotoğraf

```
Create a full-body chibi character of the man in the reference photos, as the rector of Istanbul Technical University, around 60 years old. Keep the face recognizable as the man in the reference images: round friendly face, olive skin, thick dark mustache, strong dark eyebrows, short dense curly hair, warm smile with crinkled eyes. Short curly hair is salt-and-pepper grey. He wears rectangular dark-grey framed glasses. Dark navy suit, white shirt, gold and dark-green striped tie, small round gold lapel pin, and a ceremonial gold rector's chain with a round medallion over his chest. He holds a dark fountain pen with a gold nib in one hand and rests the other hand on his hip, smiling proudly. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

Bunu beğenene kadar tekrarla. Diğer bütün görseller bu görseli referans alacak.

---

## Adım 2: Hayat evreleri

**Her biri için yükle:** Adım 1'in görseli (gerekirse 3 fotoğraf da)

### Evre 0: Eskişehir, çocukluk

**Dosya:** `chibi-0-eskisehir.png`

```
Use the attached chibi rector as the character reference: same art style, same face shape, same proportions and rendering. Show the same person as an 8-year-old boy in 1960s Eskişehir, Turkey. No mustache, no glasses, chubby cheeks, messy thick dark-brown curly hair. Orange t-shirt, short brown shorts, red sneakers with white soles, a scraped band-aid on one knee. He is holding a small notebook and a pencil with a curious, excited grin. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Evre 1: Lise ve üniversite sınavı

**Dosya:** `chibi-1-lise.png`

```
Use the attached chibi rector as the character reference: same art style, same face shape, same proportions and rendering. Show the same person as a 17-year-old high school student in 1970s Turkey. No mustache yet, no glasses, thick dark-brown curly hair neatly combed. Classic Turkish high school uniform: navy blue blazer with a small school badge, white shirt, thin red tie, grey trousers, black school shoes. He hugs a thick stack of exam prep books and looks determined, slightly tired, with a pencil behind his ear. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Evre 2: ODTÜ Metalurji

**Dosya:** `chibi-2-odtu.png`

```
Use the attached chibi rector as the character reference: same art style, same face shape, same proportions and rendering. Show the same person as a 21-year-old metallurgical engineering student at Middle East Technical University (ODTÜ), late 1970s. A young thin dark mustache, no glasses, thick dark-brown curly hair, slightly longer. Brown hoodie with the hood down, jeans, white sneakers, a canvas backpack strap on one shoulder. He holds up a small glowing orange-hot metal sample with tongs, smiling proudly. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Evre 3: Newcastle, doktora

**Dosya:** `chibi-3-newcastle.png`

```
Use the attached chibi rector as the character reference: same art style, same face shape, same proportions and rendering. Show the same person as a 27-year-old PhD student at Newcastle University, England, 1980s. Full dark mustache, dark-brown curly hair, and for the first time rectangular dark-framed glasses. White lab coat over a grey sweater, safety goggles pushed up on his forehead, a striped university scarf. He holds a ceramic sample in one hand and a clipboard in the other, focused and slightly sleepy. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Evre 4: Doçentlik ve profesörlük

**Dosya:** `chibi-4-docentlik.png`

```
Use the attached chibi rector as the character reference: same art style, same face shape, same proportions and rendering. Show the same person as a 35-year-old associate professor in Turkey. Full dark mustache, dark curly hair with a few grey strands, rectangular dark-framed glasses. Grey-blue tweed blazer with elbow patches, light blue shirt, blue tie, brown trousers. He points a wooden pointer at nothing in the air as if lecturing, a piece of chalk in the other hand, confident smile. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Evre 5: Sabancı, rektör yardımcılığı

**Dosya:** `chibi-5-sabanci.png`

```
Use the attached chibi rector as the character reference: same art style, same face shape, same proportions and rendering. Show the same person as a 45-year-old vice-rector at Sabancı University. Dark mustache with some grey, curly hair turning grey at the sides, rectangular dark-framed glasses. Dark blue suit, white shirt, red tie, black shoes. He carries a leather folder under one arm and checks a wristwatch with the other, busy but cheerful. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Evre 6: YÖK

**Dosya:** `chibi-6-yok.png`

```
Use the attached chibi rector as the character reference: same art style, same face shape, same proportions and rendering. Show the same person as a 50-year-old senior official at the Turkish Council of Higher Education (YÖK). Mustache mostly grey, curly hair mostly grey and slightly thinner, rectangular dark-framed glasses. Charcoal grey suit, white shirt, blue tie. He holds a big official rubber stamp in one hand and a sheet of paper with a red stamp mark in the other, serious with a hint of a smile. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Evre 7: TÜBİTAK Başkanlığı

**Dosya:** `chibi-7-tubitak.png`

```
Use the attached chibi rector as the character reference: same art style, same face shape, same proportions and rendering. Show the same person as a 55-year-old president of TÜBİTAK, Turkey's science and technology research council. Grey mustache, salt-and-pepper curly hair, rectangular dark-framed glasses. Dark purple-grey suit, white shirt, red tie, small lanyard badge. He holds a small model rocket in one hand and gives a thumbs up with the other, beaming with pride. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

---

## Adım 3: Rektörün ruh hâlleri

Oyunda Hasan'ın yüzü, saygınlık ve sevilirlik değerlerine göre değişiyor. Bu görsellerin hepsi aynı rektör kıyafetiyle çizilir, sadece ifade ve poz değişir.

**Yükle:** Adım 1'in görseli

### `chibi-8-mutlu.png`

```
Use the attached chibi rector as the character reference. Keep the exact same outfit, art style, proportions and rendering; change only the expression and pose. He waves happily with one hand, the other on his hip, big open smile. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `chibi-8-yorgun.png`

```
Use the attached chibi rector as the character reference. Keep the exact same outfit, art style, proportions and rendering; change only the expression and pose. He looks exhausted: droopy eyelids, dark circles under the eyes, loosened tie, slouched shoulders, holding a coffee cup, a small sweat drop on his forehead. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `chibi-8-sasirmis.png`

```
Use the attached chibi rector as the character reference. Keep the exact same outfit, art style, proportions and rendering; change only the expression and pose. He looks shocked: eyes wide open behind his glasses, eyebrows raised high, mouth in a small round O, both hands raised in surprise, glasses slightly slipping down his nose. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `chibi-8-gururlu.png`

```
Use the attached chibi rector as the character reference. Keep the exact same outfit, art style, proportions and rendering; change only the expression and pose. He looks very proud: arms crossed, chin raised, eyes closed with a smug satisfied smile, small sparkles around him. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

---

## Adım 4: Yan karakter

### Özel Kalem Müdürü Nurten Hanım

Bildirimlerde görünür.

**Dosya:** `nurten.png`
**Yükle:** Adım 1'in görseli (sadece stil için)

```
Use the attached image only as an art style reference, not as the character. Create a new chibi character: Nurten Hanım, a 50-year-old Turkish executive assistant to a university rector. Short neat auburn bob haircut, small pearl earrings, thin gold-rimmed reading glasses on a chain, burgundy blazer over a cream blouse, dark skirt, low heels. She holds a tablet and a phone pressed to her ear, efficient and slightly stern but kind. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

---

## Adım 4b: Tanıdıklar (hikâyeli prolog)

Prologdaki sekiz tekrar eden kişi. Hikâye kartında konuşanın portresi olarak görünür; görseli gelmemiş kişide adın baş harfleri görünür. Her kişi tek portreyle temsil edilir (en çok görüldüğü yaş). Kişiler ve görünüşleri hikâye defterinden: `docs/superpowers/specs/2026-12-14-hikaye-defteri.md` §2.

**Her biri için yükle:** Adım 1'in görseli (sadece stil için)
**Arka plan silme:** `python3 scripts/chibi-arkaplan-sil.py <gelen-gorsel> src/assets/tanidik/<dosya-adı>.webp`

### Cevdet Tokgöz (çocukluk arkadaşı)

Eskişehir'den lisede ve sonra bayramlarda görülür; portre orta yaşlı hâlidir.

**Dosya:** `tanidik-cocukluk.png`

```
Use the attached image only as an art style reference, not as the character. Create a new chibi character: Cevdet, a 45-year-old Turkish lathe workshop owner from Eskişehir, Hasan's childhood friend. Short and stocky, big strong hands, thick dark eyebrows, short dark hair greying at the temples. Navy work overalls with a small embroidered patch, a knitted vest over it, reading glasses pushed up on his forehead. He holds a small polished steel machined part in one hand and waves warmly with the other, a shy but proud smile. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Nevzat Durusoy (Nevzat Bey, fizik öğretmeni)

Lisede tanışılır; mektuplarla ve ziyaretlerle döner.

**Dosya:** `tanidik-ogretmen.png`

```
Use the attached image only as an art style reference, not as the character. Create a new chibi character: Nevzat Bey, a 55-year-old Turkish high school physics teacher in the late 1970s. Thin and tall, neat grey hair, round glasses hanging on a thin cord around his neck, grey knitted vest over a white shirt, dark trousers. He holds an old wooden slide rule in one hand and a piece of chalk in the other, a calm, gently demanding expression with a hint of a smile. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Kemal Ertan (ODTÜ laboratuvar arkadaşı)

ODTÜ'de tanışılır; mühendis ve şirket sahibi olarak döner.

**Dosya:** `tanidik-labArkadasi.png`

```
Use the attached image only as an art style reference, not as the character. Create a new chibi character: Kemal, a 35-year-old Turkish materials engineer, Hasan's old university lab partner. Medium build, thick black mustache, slightly messy black hair, a pencil tucked behind one ear. Light blue lab coat over a checked shirt, heat-resistant gloves sticking out of one coat pocket. He holds a small ceramic crucible with tongs, grinning with easygoing confidence. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Prof. Margaret Whitfield (Newcastle danışmanı)

Newcastle'da tanışılır; Avrupa fonu ve konferanslarla döner.

**Dosya:** `tanidik-danisman.png`

```
Use the attached image only as an art style reference, not as the character. Create a new chibi character: Professor Margaret Whitfield, a 60-year-old British ceramics professor at Newcastle University. Short neat white hair, sharp blue eyes, reading glasses on a chain around her neck, brown tweed jacket over a cream turtleneck, tweed skirt, sensible brown shoes. She holds a cup of tea on a saucer in one hand and a red pen in the other, a dry, approving half-smile. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Ferit Kalaycı (rakip akademisyen)

Doçentlikte tanışılır; YÖK'te, TÜBİTAK'ta ve rektörlükte döner.

**Dosya:** `tanidik-rakip.png`

```
Use the attached image only as an art style reference, not as the character. Create a new chibi character: Ferit, a 45-year-old Turkish materials science professor, Hasan's academic rival. Same age as Hasan, clean-shaven, neatly combed dark hair, thin rectangular glasses. A grey suit that is visibly one size too big, sleeves slightly long, a dark tie. He carries an overstuffed leather briefcase bursting with papers and holds a single marked-up report, a serious, scrutinizing expression with one eyebrow raised. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Tarık Demirsoy (sanayici, mütevelli)

Sabancı'da tanışılır; YÖK'te, TÜBİTAK'ta ve rektörlükte döner.

**Dosya:** `tanidik-mutevelli.png`

```
Use the attached image only as an art style reference, not as the character. Create a new chibi character: Tarık Bey, a 58-year-old Turkish industrialist, owner of a ceramics and refractory company. Slightly portly, slicked-back silver hair, well-groomed short grey beard, a charcoal suit with a shiny silk tie and a small ceramic pin on his lapel. He holds a leather-bound ledger notebook under one arm and offers a handshake with the other, a broad, generous but calculating smile. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Selahattin Güvenç (Selahattin Bey, bürokrat)

YÖK'te tanışılır; TÜBİTAK'ta ve rektörlükte döner.

**Dosya:** `tanidik-burokrat.png`

```
Use the attached image only as an art style reference, not as the character. Create a new chibi character: Selahattin Bey, a 55-year-old senior Turkish civil servant in Ankara. Grey suit, white shirt, plain dark tie, a neat grey mustache, combed-back grey hair. Two pens clipped in his breast pocket. He holds a thin official folder in one hand and a small tulip-shaped Turkish tea glass on a saucer in the other, a patient, knowing, polite expression. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### Dr. Defne Yalın (genç araştırmacı)

TÜBİTAK'ta tanışılır; rektörlükte döner.

**Dosya:** `tanidik-gencArastirmaci.png`

```
Use the attached image only as an art style reference, not as the character. Create a new chibi character: Dr. Defne Yalın, a 32-year-old Turkish materials scientist. Shoulder-length dark brown hair, glasses pushed up on top of her head, a white lab coat over a mustard sweater and jeans, sneakers. A packet of crackers sticks out of her coat pocket. She holds a small glossy ceramic-coated sample tile up proudly, an eager, quick, determined expression. Art style: exactly like Teamfight Tactics (TFT) chibi champion splash art and Little Legends. Oversized head that is about 55% of the total height, tiny stubby body, short legs, chunky hands and big rounded shoes. Large glossy expressive eyes with bright highlights. Soft painterly 3D-rendered shading, smooth gradients, warm golden rim light from behind, subtle ambient occlusion, vibrant saturated colors, clean readable silhouette, premium mobile-game character asset. Full body, centered, three-quarter view, feet fully visible, small soft shadow under the feet. Single character only. No text, no logo, no frame, no extra objects in the background. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

---


## Adım 4c: Tanıdıkların genç hâlleri

Cevdet ve Kemal prologun ilk bölümlerinde genç. Oyun o bölümlerde yetişkin portreyi göstermez; bu görsel gelene kadar baş harfler görünür.

**Yükle:** 8 tanıdığın 4×2 ızgara görseli (yüzler ve stil için).
**Gelince:** soldan sağa üç hücreye bölünür; `src/assets/tanidik/tanidik-cocukluk-cocuk.webp`, `tanidik-cocukluk-genc.webp`, `tanidik-labArkadasi-genc.webp`.

```
Use the attached image as the style and face reference. Draw three chibi characters side by side in one wide image, as a 3x1 grid with equal spacing, each character fully separate from the others. They are younger versions of two characters from the attached image, so keep their faces, eyebrows, hair color and proportions recognizable. Left: Cevdet (the man in navy work overalls, top left in the reference) as a 9-year-old boy in 1960s Eskişehir, Turkey: thick dark eyebrows, short messy dark hair, patched knees on short trousers, a striped knitted sweater, a scraped old leather football under one arm, a cheeky grin. Middle: the same Cevdet as a 16-year-old high school student in the late 1970s: same eyebrows and hair, grey school blazer with the tie loosened, sleeves pushed up, a small wrench in his hand, a cocky friendly smile, no glasses. Right: Kemal (the man with the mustache in the light blue lab coat, top row in the reference) as a 20-year-old university metallurgy student in the early 1980s: slim, a thin young mustache, slightly messy black hair, a pencil behind one ear, an oversized white lab coat over a checked shirt, holding a notebook and safety goggles, an easygoing grin. Art style: exactly like the attached image and Teamfight Tactics (TFT) chibi champion splash art. Oversized head about 55% of the total height, tiny stubby body, chunky hands, big rounded shoes, large glossy expressive eyes, soft painterly 3D-rendered shading, warm golden rim light, vibrant colors. Full body, three-quarter view, feet fully visible. No text, no labels, no captions, no logo, no frame. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture, no shadow on the background.
```

## Toplam

- 9 hayat evresi (Adım 1–2)
- 4 ruh hâli (Adım 3)
- 1 yan karakter (Adım 4)
- 8 tanıdık (Adım 4b)
- 3 genç tanıdık (Adım 4c)

**Toplam 22 görsel.** İşletmeler (kantin, arsa, çiftlik) için gereken görsellerin promptlarını Aşama 3'te ayrıca yazacağım.

---

# Masa sahneleri (ana ekran)

Ana ekran, Hasan'ın masasının arkasında durduğu bir sahne. Oyuncu Hasan'a ve masadaki nesnelere dokunarak oynuyor. Oyun tıklama bölgelerini görselin yüzdesi olarak tuttuğu için **bütün sahneler aynı kompozisyonda** olmalı.

**Dosya adı:** `sahne-<evre>-<ruh hâli>.webp` (ör. `sahne-8-yorgun`). Prolog evrelerinde ruh hâli yok; `sahne-0-mutlu` gibi adlandır.

**Her adımda yükle:** Rektör masa sahnesi görseli (ilk gönderdiğin, kalemli ve masalı olan). Kompozisyonu o belirliyor.

## Adım 5: Rektör masası, telefon ve takvim eklenmiş

Şu an masada telefon ve takvim yok; o yüzden bu ikisi masanın altında düğme olarak duruyor. Bu görsel gelince onlar da masaya taşınır.

**Dosya:** `sahne-8-mutlu.png`

```
Use the attached image as the exact base. Keep the character, pose, expression, desk, art style, framing, size and position exactly the same. Only add two objects on the desk: a modern black smartphone lying flat on the desk between the coffee cup and the black desk blotter, with its screen glowing slightly; and a small red flip desk calendar standing on the right side of the desk in front of the stack of books, showing a big date number. Keep everything else identical. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture, no glow on the background.
```

## Adım 6: Rektör masası, ruh hâlleri

**Yükle:** Adım 5'in görseli

### `sahne-8-gururlu.png`

```
Use the attached image as the exact base. Keep the desk, every object on the desk, the outfit, art style, framing, size and position exactly the same; change only the character's expression and arms. He now has his arms crossed proudly over his chest, chin slightly raised, eyes closed with a smug satisfied smile, a few small golden sparkles around his head. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `sahne-8-yorgun.png`

```
Use the attached image as the exact base. Keep the desk, every object on the desk, the outfit, art style, framing, size and position exactly the same; change only the character's expression and arms. He now looks exhausted: droopy half-closed eyes, dark circles, loosened tie, slumped shoulders, one hand holding his forehead, a small sweat drop. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `sahne-8-sasirmis.png`

```
Use the attached image as the exact base. Keep the desk, every object on the desk, the outfit, art style, framing, size and position exactly the same; change only the character's expression and arms. He now looks shocked: eyes wide open behind his glasses, eyebrows raised high, mouth in a small round O, both palms raised beside his face, glasses slightly slipping down. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

## Adım 7: Prolog masaları

Her evrede Hasan, o döneme uygun bir masanın arkasında. Masadaki nesneler o bölümün hikâyesine göre değişir. Çocuk ve genç evrelerde yüz için 1. bölümdeki evre görselini de yükle (ör. ODTÜ için `chibi-2-odtu`).

**Yükle:** Rektör masa sahnesi + o evrenin chibi görseli

### `sahne-0-mutlu.png`: Eskişehir, çocukluk

```
Use the first attached image only for composition, framing, camera angle, scale and art style: a chibi character standing behind a desk, centered, the desk filling the lower third, the head near the top. Use the second attached image for the character: the same 8-year-old boy, same face, hair and orange t-shirt. Replace the rector's desk with a small wooden 1960s Turkish kitchen table covered with a lace tablecloth. On the table: an open notebook with pencil drawings, a glass of tea in a tulip glass on a small saucer, a stack of old comic books, a small radio, a few marbles. The boy is leaning on the table with an excited grin, holding a pencil up. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `sahne-1-lise.png`: Lise ve üniversite sınavı

```
Use the first attached image only for composition, framing, camera angle, scale and art style: a chibi character standing behind a desk, centered, the desk filling the lower third, the head near the top. Use the second attached image for the character: the same 17-year-old student in a navy school blazer and red tie. Replace the desk with an old wooden school desk with a carved surface. On the desk: tall stacks of exam prep books with colorful sticky notes, an optical answer sheet, an alarm clock, a pencil case, a glass of tea. He looks determined and slightly tired, holding a pencil. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `sahne-2-odtu.png`: ODTÜ Metalurji

```
Use the first attached image only for composition, framing, camera angle, scale and art style: a chibi character standing behind a desk, centered, the desk filling the lower third, the head near the top. Use the second attached image for the character: the same young university student with a thin mustache and a brown hoodie. Replace the desk with a metallurgy lab bench with a steel top. On the bench: a small glowing orange crucible, metal samples, tongs, a microscope, a lab notebook, safety gloves. He grins proudly holding a glowing metal sample with tongs. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `sahne-3-newcastle.png`: Newcastle, doktora

```
Use the first attached image only for composition, framing, camera angle, scale and art style: a chibi character standing behind a desk, centered, the desk filling the lower third, the head near the top. Use the second attached image for the character: the same PhD student in a white lab coat, striped scarf and safety goggles on his forehead. Replace the desk with a cluttered British university research desk. On the desk: a stack of research papers, ceramic samples, a mug of English tea, an old beige 1980s computer, a rainy-window postcard. He holds a ceramic sample and looks focused. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `sahne-4-docentlik.png`: Doçentlik ve profesörlük

```
Use the first attached image only for composition, framing, camera angle, scale and art style: a chibi character standing behind a desk, centered, the desk filling the lower third, the head near the top. Use the second attached image for the character: the same associate professor in a grey tweed blazer and blue tie. Replace the desk with a lecturer's wooden desk in a classroom. On the desk: a stack of exam papers to grade with a red pen, an overhead projector, chalk, a few published journal articles, a glass of tea. He holds a wooden pointer and smiles confidently. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `sahne-5-sabanci.png`: Sabancı, rektör yardımcılığı

```
Use the first attached image only for composition, framing, camera angle, scale and art style: a chibi character standing behind a desk, centered, the desk filling the lower third, the head near the top. Use the second attached image for the character: the same vice-rector in a dark blue suit and red tie. Replace the desk with a modern light wooden office desk. On the desk: a laptop, a leather folder, a desk phone, neatly stacked files, a small plant, a cup of coffee. He checks his wristwatch, busy but cheerful. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `sahne-6-yok.png`: YÖK

```
Use the first attached image only for composition, framing, camera angle, scale and art style: a chibi character standing behind a desk, centered, the desk filling the lower third, the head near the top. Use the second attached image for the character: the same official in a charcoal grey suit and blue tie. Replace the desk with a large formal government office desk in dark wood. On the desk: towering stacks of official documents, a big rubber stamp and ink pad, a small Turkish flag on a stand, a nameplate without readable text, a glass of tea. He holds the rubber stamp, serious with a hint of a smile. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

### `sahne-7-tubitak.png`: TÜBİTAK Başkanlığı

```
Use the first attached image only for composition, framing, camera angle, scale and art style: a chibi character standing behind a desk, centered, the desk filling the lower third, the head near the top. Use the second attached image for the character: the same science council president in a dark purple-grey suit, red tie and lanyard badge. Replace the desk with a sleek modern desk with a glass top. On the desk: a small model rocket, a satellite model, a tablet showing graphs, a stack of research grant files, a cup of coffee. He gives a thumbs up, beaming with pride. Background: perfectly flat solid magenta #FF00FF, no gradient, no texture.
```

Bu sahneler gelince her birinin masa nesnelerini tıklanabilir yaparım.
