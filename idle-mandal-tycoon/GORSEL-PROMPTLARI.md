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

## Toplam

- 9 hayat evresi (Adım 1–2)
- 4 ruh hâli (Adım 3)
- 1 yan karakter (Adım 4)

**Toplam 14 görsel.** İşletmeler (kantin, arsa, çiftlik) için gereken görsellerin promptlarını Aşama 3'te ayrıca yazacağım.
