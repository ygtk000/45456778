# Gemini görsel brifi: masa sahneleri

Bu belge Gemini'ye (Nano Banana) oyunun bütün masa sahnelerini, baştan oyunda nasıl kullanılacağını bilerek çizdirmek için. Promptlar İngilizce; açıklamalar Türkçe.

## Fikir: sahne katmanlardan kurulur

Her bölümün ana ekranı tek bir resim değil, oyunun üst üste koyduğu katmanlardır:

| Katman | Ne | Neden ayrı |
|---|---|---|
| Hasan | Belden yukarısı, masanın arkasında | Ruh hâli ve tıklama pozu değişince yalnızca o değişir |
| Masa | Üstü boş masa | Bütün pozlar aynı masanın arkasında durur |
| Nesneler | Masadaki her eşya ayrı | Tıklanır; durumu değişir (tepsi dolar, telefon yanar); yükseltme alınınca belirir |

Bütün Hasan ve masa görselleri **aynı kare çerçeveyi** paylaşır; oyun onları birebir üst üste koyar. Nesneler ızgara hâlinde toplu çizilir, oyun her birini kesip masada yerine koyar.

## Nasıl kullanılır

1. Gemini'de **yeni bir sohbet** aç. Hepsini aynı sohbette çizdir; Gemini önceki görselleri hatırladıkça tutarlılık artar.
2. Şunları yükle: Hasan Mandal'ın 3 fotoğrafı, gönderdiğin rektör masa sahnesi, oyundaki `chibi-0-eskisehir` … `chibi-7-tubitak` görselleri (çocuk ve genç yüzleri için).
3. Aşağıdaki **Ana mesaj**'ı gönder. Gemini kuralları onaylasın.
4. Sonra varlık mesajlarını sırayla gönder (önce rektör, çünkü stil referansı o olacak). Her mesaj bir kodla başlar (`R-MASA` gibi).
5. Görselleri kodlarıyla adlandırıp bana gönder (`R-MASA.png` gibi). Arka planı silip kesme ve yerleştirme işini ben yaparım.

Beğenmediğin görsel için aynı sohbette "Redo R-HASAN-YORGUN: …" diyerek neyin değişeceğini yaz.

---

## Ana mesaj

```
You are the art director and illustrator for a mobile idle/clicker game called "Idle Mandal Tycoon". The player follows the life of a real Turkish professor, Hasan Mandal (the man in the attached photos), from his childhood in 1960s Eskişehir to becoming the rector of Istanbul Technical University (İTÜ). Every chapter of his life has its own main screen: Hasan stands behind a desk that fits that period of his life, and the player taps him and the objects on the desk.

I will ask you for many images, one message at a time, each starting with a code like R-MASA or 3-NESNE. All of them must look like one consistent set. The game will remove the background, cut the images and stack them as layers in code, so the technical rules below are strict.

ART STYLE (all images)
- Chibi caricature exactly like the attached rector-at-desk image: oversized head, small body, big glossy expressive eyes, thick dark outlines around every shape, soft painterly shading, warm saturated colors, premium mobile-game quality.
- Same camera for everything: straight front view, slightly from above (about 15 degrees looking down), no perspective distortion, no tilt.
- Same lighting for everything: soft key light from the upper left, warm golden rim light from behind on the right.
- Hasan's face must stay recognizable in every image: round friendly face, olive skin, thick mustache (from university age on), strong dark eyebrows, short dense curly hair, rectangular dark-framed glasses (from PhD age on), warm smile with crinkled eyes. Hair gets greyer with age.

BACKGROUND (all images)
- Perfectly flat solid magenta #FF00FF. No gradient, no texture, no floor, no wall, no glow or light spilling onto the background, no cast shadow on the background.
- Nothing pink, purple or magenta inside the drawings themselves.
- No text, letters, numbers or logos anywhere, unless I ask for them.

THREE KINDS OF IMAGES

1) CHARACTER images (codes ending in -HASAN-...): square 1:1. Only Hasan, no desk, no furniture. Draw him from the top of his head down to the bottom edge of the image; his body continues past the bottom edge (cut off by the frame). He is centered horizontally. Fixed proportions inside the square:
   - top of the head at 6% of the image height (child: 16%, teenager: 10%)
   - chin at about 42%
   - shoulders at about 50%
   - unless I say otherwise, keep both hands and anything he holds between 15% and 62% of the image height, because a desk will cover everything below 62%.
   Every character image of the same chapter must have exactly the same head size and position, so poses can be swapped in place.

2) DESK images (codes ending in -MASA): square 1:1, the same frame as the character images. Only the desk, completely empty on top, no character, no objects. Fixed proportions:
   - the back edge of the desk top at 58% of the image height
   - the front edge of the desk top at 70%
   - the bottom of the desk at 95%
   - the desk spans from 5% to 95% of the image width
   The desk top surface (between 58% and 70%) must be clearly visible and empty, because objects will be placed on it.

3) OBJECT SHEETS (codes ending in -NESNE): a grid of separate objects in one image, for the game to cut apart.
   - 3 columns by 3 rows, square image; or 3 columns by 2 rows, 3:2 landscape image, as I say.
   - Every cell is square and holds exactly one object, centered, filling about 75% of the cell, standing on an imaginary baseline at 85% of the cell height.
   - Objects must not touch or overlap each other or the cell borders. Leave wide magenta gaps between cells. Do not draw grid lines.
   - Every object is drawn in the same front, slightly-from-above view as the desks, as if it were standing on the desk top.

When you understand, reply only with "Ready" and wait for my first code.
```

---

## Rektörlük (evre 8)

Önce bunlar çizilir; diğer bütün evreler bu masanın stilini izler.

### Hasan'ın pozları

| Kod | Ne zaman görünür | Duruş |
|---|---|---|
| R-HASAN-MUTLU | Sevilirlik normal | Sağ elinde dolma kalem havada, sol eli belde, kocaman gülümseme (gönderdiğin görseldeki poz) |
| R-HASAN-GURURLU | Saygınlık yüksek | Kollar göğüste kavuşuk, çene hafif yukarıda, gözler kapalı, kendinden memnun gülümseme |
| R-HASAN-YORGUN | İki stat da düşük | Bir eli alnında, omuzlar düşük, gözaltları mor, kravat gevşek |
| R-HASAN-SASIRMIS | Sevilirlik düşük (skandal) | Avuçlar yüzün iki yanında açık, gözler kocaman, ağız yuvarlak, gözlük burnundan kaymış |
| R-HASAN-EYLEM | Her tıklamada yarım saniye | Öne eğilmiş, kalemin ucu aşağıda masaya değiyor, dili hafif dışarıda, imza atıyor |

```
R-HASAN-MUTLU: Hasan as the İTÜ rector, about 60 years old, salt-and-pepper curly hair, grey-black mustache, rectangular dark-grey glasses. Dark navy suit, white shirt, gold and dark-green striped tie, a gold rector's chain of square links with a big round gold medallion on his chest. Pose: holding a dark blue fountain pen with a gold nib up in his right hand at shoulder height, left hand on his hip, big happy open smile. Same pose and outfit as the attached rector-at-desk image, but without the desk.
```

```
R-HASAN-GURURLU: Same character, outfit, head size and position as R-HASAN-MUTLU. Pose: arms crossed over his chest above the 62% line, chin slightly raised, eyes closed, smug satisfied smile, three small golden sparkles near his head. The fountain pen is tucked in his breast pocket.
```

```
R-HASAN-YORGUN: Same character, outfit, head size and position as R-HASAN-MUTLU. Pose: exhausted, one hand pressed against his forehead, the other hand loosening his tie, slumped shoulders, droopy half-closed eyes, dark circles under the eyes, a small sweat drop on his temple, mouth a tired wavy line.
```

```
R-HASAN-SASIRMIS: Same character, outfit, head size and position as R-HASAN-MUTLU. Pose: shocked, both open palms raised beside his face, eyes wide open, eyebrows high, mouth a small round O, glasses slipping down his nose.
```

```
R-HASAN-EYLEM: Same character, outfit, head size and position as R-HASAN-MUTLU. Pose: signing a document. He leans forward slightly with a focused expression, tongue just peeking out of the corner of his mouth, eyes looking down. His right hand holds the fountain pen with the nib pointing straight down, and the pen tip reaches down to 70% of the image height, as if touching a paper on a desk in front of him. His left hand rests flat at 64% of the image height.
```

### Masa

```
R-MASA: The rector's desk from the attached rector-at-desk image: a large curved mahogany executive desk with carved panels and thin gold trim, front view. Completely empty on top. In the middle of the front panel there is one small drawer with a small brass keyhole. Follow the DESK proportions exactly.
```

### Masadaki nesneler

| Kod / hücre | Nesne | Oyunda ne yapar |
|---|---|---|
| A1 / A2 | Yeşil banker lambası, açık / kapalı | Dokununca açılır-kapanır; kapalıyken sahne loşlaşır |
| A3 / A4 | Akıllı telefon, ekranı sönük / ekranı yanık | Telefon paneli (mesajlar ve kampüs akışı); yeni mesaj varken ekranı yanar |
| A5 | Kırmızı çevirmeli masa takvimi | Takvim paneli; üstüne toplantı sayısını oyun yazar |
| A6 / A7 / A8 | Evrak tepsisi: boş / yarı dolu / tepeleme dolu | Gelen kutusu; bekleyen evrak arttıkça dolar |
| A9 | Deri sümen ve üstünde imza bekleyen evrak | Ana eylem (İmza at); Hasan'ın kalemi buraya iner |
| B1 | İnce belli çay bardağı, tabağıyla | Tepki ("Nurten Hanım'ın çayı…") |
| B2 | Kitap yığını | Tepki |
| B3 | Boş isimlik | Üstüne "Prof. Dr. Hasan Mandal" yazısını oyun koyar |
| B4 | İTÜ arısı biblosu | Tepki; dokununca vızıldar |
| B5 | Dizüstü bilgisayar | İşletmeler paneli (Aşama 3) |
| B6 | Islak imza seti: mürekkep hokkası ve kalem standı | **Yükseltme:** Islak imza seti alınınca belirir |
| B7 | Masa zili ve dahili telefon | **Yükseltme:** Özel kalem ekibi; dokununca Nurten Hanım'ın bildirimleri açılır |
| B8 | E-imza kart okuyucu ve USB anahtar | **Yükseltme:** E-imza altyapısı |
| B9 | Öğrenci konseyinden hediye küçük flama ve kupa | **Yükseltme:** Öğrenci konseyi |

```
R-NESNE-A: Object sheet, 3 columns by 3 rows, square image. Row 1: (1) a green glass banker's desk lamp with a brass stand, switched ON, the bulb glowing warm yellow under the shade; (2) the exact same lamp switched OFF, no glow; (3) a modern black smartphone lying flat, screen OFF and dark. Row 2: (4) the exact same smartphone with its screen ON, glowing bright blue-white with a few abstract message bubbles (no readable text); (5) a small red flip desk calendar standing on its stand, with a big blank white page; (6) an empty dark wooden in-tray for documents. Row 3: (7) the exact same in-tray half full with a neat stack of papers; (8) the exact same in-tray overflowing with a tall messy stack of papers and folders; (9) a dark leather desk blotter pad seen from the front, lying flat, with two sheets of paper on it waiting to be signed.
```

```
R-NESNE-B: Object sheet, 3 columns by 3 rows, square image. Row 1: (1) a Turkish tulip-shaped tea glass full of red tea on a small saucer with a teaspoon; (2) a stack of four thick hardcover academic books in dark red, navy and green, with gold lines on the spines (no readable text); (3) a blank brass and dark wood desk nameplate, the brass plate empty. Row 2: (4) a cute small figurine of a chibi honeybee mascot in yellow and black, standing on a round wooden base; (5) a closed silver laptop, slightly open with a soft glowing screen (no text); (6) a glass inkwell with dark blue ink and a brass pen stand holding two fountain pens. Row 3: (7) a brass reception desk bell next to a small beige desk intercom phone with buttons; (8) a small electronic card reader with a smart card inserted and a USB security key beside it; (9) a small triangular red and white student council pennant on a wooden stand next to a small golden trophy cup.
```

---

## Prolog evreleri (evre 0–7)

Her evre için **2 görsel**:

| Kod | Ne | Oyunda |
|---|---|---|
| `N-HASAN` | Hasan'ın o dönemki pozu, magenta zemin üzerinde, belden yukarısı | Arka planı silinir, odayla masanın arasına konur; masanın arka kenarının altı gizlenir |
| `N-ODA` | Oda ve masa tek resimde, masanın üstündeki başlangıç eşyalarıyla, 9:16 dikey | Ekranı kaplar; eşyalara dokununca Hasan laf eder |

Tıklamada ayrı eylem pozu yok; Hasan zıplar ve kıvılcım çıkar. Yükseltmeler masada belirmez, Gelişim panelinde görünür.

Rektörlük görsellerinin çizildiği **aynı sohbette** devam et. Önce aşağıdaki **Prolog kuralları** mesajını gönder, "Ready" gelince evreleri sırayla iste. Çocuk ve genç evrelerde o evrenin `chibi-N` görselini mesajla birlikte yeniden yükle.

### Hepsi tek mesajda

Gemini bir cevapta güvenilir şekilde yalnızca bir görsel çizer. Bu yüzden bütün kurallar ve 16 istek tek mesajda gider, Gemini sırayla her cevapta bir görsel çizer, sen yalnızca "next" yazarsın. Mesajla birlikte şu sırayla 9 görsel yükle: `R-ODA`, sonra `chibi-0-eskisehir` … `chibi-7-tubitak`.

```
I attached 9 reference images, in this order:
- Image 1: the rector room (R-ODA) you drew. It is the style reference for every ROOM image.
- Images 2 to 9: chibi references of Hasan for chapters 0 to 7, in order (image 2 = chibi-0-eskisehir, image 3 = chibi-1-lise, image 4 = chibi-2-odtu, image 5 = chibi-3-newcastle, image 6 = chibi-4-docentlik, image 7 = chibi-5-sabanci, image 8 = chibi-6-yok, image 9 = chibi-7-tubitak). Use the matching one for each -HASAN image.

New rules for the next 16 images (the earlier chapters of Hasan's life, codes 0- to 7-). Each chapter has only TWO images.

A) CHARACTER images (codes ending in -HASAN): same rules as the rector character images. Square 1:1, flat magenta #FF00FF background, only Hasan, centered, body continuing past the bottom edge. Top of the head at 6% of the image height (child: 16%, teenager: 10%), chin at about 42%, shoulders at about 50%. Everything below 62% will be hidden behind a desk, so keep both hands and anything he holds between 15% and 60% of the image height. One cheerful idle pose that reads well at small size.

B) ROOM images (codes ending in -ODA): a complete background scene, NOT on magenta. Portrait 9:16. Same chibi painterly style, thick outlines, camera and lighting as the rector room image (R-ODA) you drew. Straight front view of the room's back wall with the floor in front, and a desk standing in the room facing the viewer, with NO person.
   - The desk is centered and spans from 3% to 97% of the image width.
   - The back edge of the desk top is a perfectly straight horizontal line at exactly 70% of the image height. Nothing may stick up from the desk's back edge in the middle of the desk.
   - The front edge of the desk top is at 76%. The front panel of the desk goes down to 94%, with floor visible below and at the sides.
   - The desk top between 30% and 70% of the image width stays EMPTY (the character's hands go there). Put the desk objects I list only on the left end (3–28%) and the right end (72–97%) of the desk top, standing on it, nicely sized and clearly separated so a player can tap each one.
   - The wall area between 25% and 75% of the width and 30% and 70% of the height stays calm and simple (a character will stand in front of it). Put windows, shelves, posters and decorations at the sides and the upper part of the wall.
   - Warm, inviting, detailed, full of period details. No people, no text, no letters, no logos, no readable writing anywhere.

HOW TO WORK
- Below are all 16 image requests. Generate them ONE AT A TIME, in the order listed, exactly one image per reply.
- Start each reply with the code of the image (for example "0-HASAN"), then the image. No other text.
- After each image, stop and wait. When I write "next", generate the next one in the list. If I write "redo" with a comment, redraw the last image with that change and then wait again.
- Never combine several images into one picture, never make a collage or a grid.
- Start now with the first one: 0-HASAN.

THE 16 IMAGES

1. 0-HASAN: Hasan as an 8-year-old boy in 1960s Eskişehir, matching reference image 2 (chibi-0-eskisehir): no mustache, no glasses, chubby cheeks, messy dark-brown curly hair, orange t-shirt. Top of the head at 16%. Pose: both forearms resting forward as if leaning on a table at 60% height, holding a yellow pencil up in his right hand, curious excited grin.

2. 0-ODA: A cozy 1960s Turkish family home kitchen in Eskişehir. Back wall with pale green painted plaster and a lower band of white tiles, a small window with lace curtains on the left showing red-tiled rooftops, a wooden shelf with copper pots and a small samovar-style teapot on the right, an old round wall clock high on the wall, a woven rug on the wooden floor. The desk: a small wooden kitchen table covered with a white lace tablecloth hanging over the front edge. On the left end of the table: a Turkish tulip tea glass on a small saucer and an old 1960s wooden table radio with a fabric speaker grille and two knobs. On the right end: a small pile of colorful glass marbles. Follow the ROOM rules exactly.

3. 1-HASAN: Hasan as a 17-year-old high school student in 1970s Turkey, matching reference image 3 (chibi-1-lise): no mustache, no glasses, thick dark-brown curly hair, navy blue school blazer with a small badge, white shirt, thin red tie. Top of the head at 10%. Pose: a pencil tucked behind his ear, hands clasped in front of him at 56% height, determined frown, slightly tired eyes.

4. 1-ODA: A 1970s Turkish high school classroom. Back wall painted cream above and light green below, a big dark-green chalkboard high on the wall with chalk formulas and geometric drawings (no readable letters or numbers, only shapes and squiggles), a tall window with green frames on the left letting in sunlight, a world map and a bookshelf on the right, a pair of student desks partly visible at the sides, wooden floor. The desk: an old wooden school desk with a slanted top, carved initials and scratches, metal legs. On the left end of the desk: a red twin-bell alarm clock and a zippered fabric pencil case with pencils sticking out. On the right end: a multiple-choice optical answer sheet lying on the desk with filled bubbles. Follow the ROOM rules exactly.

5. 2-HASAN: Hasan as a 21-year-old metallurgical engineering student at METU (ODTÜ), late 1970s, matching reference image 4 (chibi-2-odtu): thin young dark mustache, no glasses, thick dark-brown curly hair, brown hoodie. Top of the head at 6%. Pose: holding long steel tongs with a small glowing orange-hot metal sample at chest height, looking at it with a proud smile.

6. 2-ODA: A late-1970s university metallurgy laboratory. Grey-blue tiled back wall, a big industrial furnace with a glowing orange door on the left side, metal shelves with glass flasks, ingots and sample boxes on the right, a periodic-table-style poster made only of colored squares (no letters), tall factory-style windows high on the wall, grey concrete floor. The desk: a sturdy laboratory bench with a brushed steel top and grey metal cabinet doors on the front. On the left end of the bench: a classic black and white laboratory microscope. On the right end: a small ceramic crucible glowing orange-hot inside and a metal tray holding four small metal and ceramic samples. Follow the ROOM rules exactly.

7. 3-HASAN: Hasan as a 27-year-old PhD student at Newcastle University, England, 1980s, matching reference image 5 (chibi-3-newcastle): full dark mustache, dark-brown curly hair, rectangular dark-framed glasses for the first time, white lab coat over a grey cable-knit sweater, a striped university scarf, clear safety goggles pushed up on his forehead. Top of the head at 6%. Pose: holding a small ceramic sample up to the light at eye level, studying it closely, focused and slightly sleepy.

8. 3-ODA: A 1980s British university postgraduate office in Newcastle. Red brick back wall, a tall sash window on the left with grey rainy sky and a glimpse of old stone buildings and a bridge, a crowded bookshelf with folders and a cork board with pinned papers and photos (no readable text) on the right, a radiator under the window, worn green carpet. The desk: a 1980s light oak office desk with a drawer unit on the right. On the left end of the desk: a big mug of milky English tea and an old beige 1980s desktop computer with a boxy monitor showing green lines (not readable). On the right end: a few small white and grey ceramic samples on a little tray. Follow the ROOM rules exactly.

9. 4-HASAN: Hasan as a 35-year-old associate professor in Turkey, matching reference image 6 (chibi-4-docentlik): full dark mustache, dark curly hair with a few grey strands, rectangular dark-framed glasses, grey tweed blazer with elbow patches, light blue shirt, blue tie. Top of the head at 6%. Pose: holding a wooden pointer stick up to his right as if lecturing, a piece of white chalk in his left hand, confident smile.

10. 4-ODA: A 1990s Turkish university lecture hall seen from the students' side, looking at the front. Wood-panelled back wall, a long green chalkboard high on the wall with diagrams of crystal lattices and arrows (no readable letters or numbers), a pull-down white projection screen rolled up above it, tall windows with beige blinds on the left, a framed portrait-shaped plain frame and a notice board on the right, the first row of wooden lecture seats visible at the very bottom corners. The desk: a plain wooden teacher's desk with a modesty panel on the front. On the left end of the desk: an old grey overhead projector. On the right end: a small open box of white chalk sticks and a stack of exam papers with a red pen on top and red tick marks (no readable text). Follow the ROOM rules exactly.

11. 5-HASAN: Hasan as a 45-year-old vice-rector at Sabancı University, matching reference image 7 (chibi-5-sabanci): dark mustache with some grey, curly hair turning grey at the sides, rectangular dark-framed glasses, dark blue suit, white shirt, red tie. Top of the head at 6%. Pose: raising his left wrist at chest height to check his wristwatch, a leather folder tucked under his right arm, busy but cheerful.

12. 5-ODA: A bright modern 2000s university executive office. A big floor-to-ceiling glass wall behind with a view of a green hilly campus with modern white buildings and a blue sky, light grey wall sections at the sides, a white bookshelf with binders and a small trophy on the left, a tall green plant and a framed abstract art print on the right, light wooden floor. The desk: a modern light oak office desk with clean lines and a white front panel. On the left end of the desk: an open silver laptop with a soft glowing screen (no text) and a grey office desk phone with a coiled cord. On the right end: a small green potted plant in a white pot. Follow the ROOM rules exactly.

13. 6-HASAN: Hasan as a 50-year-old senior official at the Turkish Council of Higher Education (YÖK), matching reference image 8 (chibi-6-yok): mustache mostly grey, curly hair mostly grey, rectangular dark-framed glasses sitting low on his nose, charcoal grey suit, white shirt, blue tie. Top of the head at 6%. Pose: reading a thick regulation book held open in both hands at chest height, looking over his glasses, serious with a hint of a smile.

14. 6-ODA: A formal Turkish state office in Ankara in the 2000s. Dark wood-panelled back wall, heavy burgundy velvet curtains on both sides with gold tassels, a tall Turkish flag on a pole standing in the back left corner, a glass-fronted cabinet full of thick law books on the right, an empty ornate gold frame high in the center of the wall (leave it blank), a dark red patterned carpet. The desk: a large formal government desk in dark walnut with a leather inlay border on the top edge and heavy carved front panels. On the left end of the desk: a small Turkish flag on a chrome desk stand and a Turkish tulip tea glass on a saucer. On the right end: a red ink pad with a wooden rubber stamp next to it. Follow the ROOM rules exactly.

15. 7-HASAN: Hasan as a 55-year-old president of TÜBİTAK, matching reference image 9 (chibi-7-tubitak): grey mustache, salt-and-pepper curly hair, rectangular dark-framed glasses, dark purple-grey suit, white shirt, red tie, a lanyard badge (no readable text). Top of the head at 6%. Pose: holding a small white and red model rocket at shoulder height in his right hand, left hand on his hip, beaming with pride.

16. 7-ODA: A sleek 2010s science agency president's office in Ankara. Dark blue-grey back wall with glowing thin light strips, a large wall screen on the left showing a colorful world map with glowing connection lines (no text), a big window on the right with an evening Ankara skyline and a tall tower, a display shelf with a model of a satellite dish and a few glass awards, a polished dark floor. The desk: a sleek modern executive desk with a thick glass top on a dark metal frame and a frosted glass front panel. On the left end of the desk: a tablet on a small stand showing colorful graphs (no readable text) and a white coffee cup on a saucer. On the right end: a small model of a satellite with solar panels on a stand. Follow the ROOM rules exactly.
```

### Prolog kuralları

```
New rules for the next 16 images (the earlier chapters of Hasan's life, codes 0- to 7-). Each chapter has only TWO images.

A) CHARACTER images (codes ending in -HASAN): same rules as the rector character images. Square 1:1, flat magenta #FF00FF background, only Hasan, centered, body continuing past the bottom edge. Top of the head at 6% of the image height (child: 16%, teenager: 10%), chin at about 42%, shoulders at about 50%. Everything below 62% will be hidden behind a desk, so keep both hands and anything he holds between 15% and 60% of the image height. One cheerful idle pose that reads well at small size.

B) ROOM images (codes ending in -ODA): a complete background scene, NOT on magenta. Portrait 9:16. Same chibi painterly style, thick outlines, camera and lighting as the rector room image (R-ODA) you drew. Straight front view of the room's back wall with the floor in front, and a desk standing in the room facing the viewer, with NO person.
   - The desk is centered and spans from 3% to 97% of the image width.
   - The back edge of the desk top is a perfectly straight horizontal line at exactly 70% of the image height. Nothing may stick up from the desk's back edge in the middle of the desk.
   - The front edge of the desk top is at 76%. The front panel of the desk goes down to 94%, with floor visible below and at the sides.
   - The desk top between 30% and 70% of the image width stays EMPTY (the character's hands go there). Put the desk objects I list only on the left end (3–28%) and the right end (72–97%) of the desk top, standing on it, nicely sized and clearly separated so a player can tap each one.
   - The wall area between 25% and 75% of the width and 30% and 70% of the height stays calm and simple (a character will stand in front of it). Put windows, shelves, posters and decorations at the sides and the upper part of the wall.
   - Warm, inviting, detailed, full of period details. No people, no text, no letters, no logos, no readable writing anywhere.

Reply only with "Ready".
```

### Evre 0: Eskişehir, çocukluk (ana eylem: Merak et)

| | |
|---|---|
| Hasan | 8 yaşında, masaya yaslanmış, sarı kalem havada, meraklı sırıtış |
| Oda | 1960'lar Eskişehir evi, mutfak |
| Masa | Dantel örtülü küçük ahşap mutfak masası |
| Masada | Solda: tabaklı çay bardağı, tahta kasalı radyo. Sağda: bir avuç bilye |

```
0-HASAN: Hasan as an 8-year-old boy in 1960s Eskişehir, matching the attached chibi-0-eskisehir image: no mustache, no glasses, chubby cheeks, messy dark-brown curly hair, orange t-shirt. Top of the head at 16%. Pose: both forearms resting forward as if leaning on a table at 60% height, holding a yellow pencil up in his right hand, curious excited grin.
```

```
0-ODA: A cozy 1960s Turkish family home kitchen in Eskişehir. Back wall with pale green painted plaster and a lower band of white tiles, a small window with lace curtains on the left showing red-tiled rooftops, a wooden shelf with copper pots and a small samovar-style teapot on the right, an old round wall clock high on the wall, a woven rug on the wooden floor. The desk: a small wooden kitchen table covered with a white lace tablecloth hanging over the front edge. On the left end of the table: a Turkish tulip tea glass on a small saucer and an old 1960s wooden table radio with a fabric speaker grille and two knobs. On the right end: a small pile of colorful glass marbles. Follow the ROOM rules exactly.
```

### Evre 1: Lise ve üniversite sınavı (ana eylem: Soru çöz)

| | |
|---|---|
| Hasan | 17 yaşında, kalem kulağının arkasında, kaşları çatık, kararlı |
| Oda | 1970'ler sınıfı, kara tahta |
| Masa | Oyma izli eski ahşap okul sırası |
| Masada | Solda: çalar saat, kalem kutusu. Sağda: optik form |

```
1-HASAN: Hasan as a 17-year-old high school student in 1970s Turkey, matching the attached chibi-1-lise image: no mustache, no glasses, thick dark-brown curly hair, navy blue school blazer with a small badge, white shirt, thin red tie. Top of the head at 10%. Pose: a pencil tucked behind his ear, hands clasped in front of him at 56% height, determined frown, slightly tired eyes.
```

```
1-ODA: A 1970s Turkish high school classroom. Back wall painted cream above and light green below, a big dark-green chalkboard high on the wall with chalk formulas and geometric drawings (no readable letters or numbers, only shapes and squiggles), a tall window with green frames on the left letting in sunlight, a world map and a bookshelf on the right, a pair of student desks partly visible at the sides, wooden floor. The desk: an old wooden school desk with a slanted top, carved initials and scratches, metal legs. On the left end of the desk: a red twin-bell alarm clock and a zippered fabric pencil case with pencils sticking out. On the right end: a multiple-choice optical answer sheet lying on the desk with filled bubbles. Follow the ROOM rules exactly.
```

### Evre 2: ODTÜ Metalurji (ana eylem: Deney yap)

| | |
|---|---|
| Hasan | 21 yaşında, maşayla kızgın metal numune tutuyor, gururlu |
| Oda | 1970'ler sonu üniversite metalurji laboratuvarı |
| Masa | Çelik üstlü laboratuvar tezgâhı |
| Masada | Solda: mikroskop. Sağda: içi kor hâlinde pota, numune tepsisi |

```
2-HASAN: Hasan as a 21-year-old metallurgical engineering student at METU (ODTÜ), late 1970s, matching the attached chibi-2-odtu image: thin young dark mustache, no glasses, thick dark-brown curly hair, brown hoodie. Top of the head at 6%. Pose: holding long steel tongs with a small glowing orange-hot metal sample at chest height, looking at it with a proud smile.
```

```
2-ODA: A late-1970s university metallurgy laboratory. Grey-blue tiled back wall, a big industrial furnace with a glowing orange door on the left side, metal shelves with glass flasks, ingots and sample boxes on the right, a periodic-table-style poster made only of colored squares (no letters), tall factory-style windows high on the wall, grey concrete floor. The desk: a sturdy laboratory bench with a brushed steel top and grey metal cabinet doors on the front. On the left end of the bench: a classic black and white laboratory microscope. On the right end: a small ceramic crucible glowing orange-hot inside and a metal tray holding four small metal and ceramic samples. Follow the ROOM rules exactly.
```

### Evre 3: Newcastle, doktora (ana eylem: Numune pişir)

| | |
|---|---|
| Hasan | 27 yaşında, seramik numuneyi ışığa tutmuş inceliyor |
| Oda | 1980'ler İngiliz üniversitesi çalışma odası, tuğla duvar |
| Masa | Açık meşe İngiliz ofis masası |
| Masada | Solda: İngiliz çayı kupası, bej bilgisayar. Sağda: seramik numuneler |

```
3-HASAN: Hasan as a 27-year-old PhD student at Newcastle University, England, 1980s, matching the attached chibi-3-newcastle image: full dark mustache, dark-brown curly hair, rectangular dark-framed glasses for the first time, white lab coat over a grey cable-knit sweater, a striped university scarf, clear safety goggles pushed up on his forehead. Top of the head at 6%. Pose: holding a small ceramic sample up to the light at eye level, studying it closely, focused and slightly sleepy.
```

```
3-ODA: A 1980s British university postgraduate office in Newcastle. Red brick back wall, a tall sash window on the left with grey rainy sky and a glimpse of old stone buildings and a bridge, a crowded bookshelf with folders and a cork board with pinned papers and photos (no readable text) on the right, a radiator under the window, worn green carpet. The desk: a 1980s light oak office desk with a drawer unit on the right. On the left end of the desk: a big mug of milky English tea and an old beige 1980s desktop computer with a boxy monitor showing green lines (not readable). On the right end: a few small white and grey ceramic samples on a little tray. Follow the ROOM rules exactly.
```

### Evre 4: Doçentlik ve profesörlük (ana eylem: Makale yaz)

| | |
|---|---|
| Hasan | 35 yaşında, ahşap çubukla ders anlatıyor, kendinden emin |
| Oda | Amfi, kara tahta, perde |
| Masa | Kürsüdeki hoca masası |
| Masada | Solda: tepegöz. Sağda: tebeşir kutusu, kırmızı kalemli sınav kâğıtları |

```
4-HASAN: Hasan as a 35-year-old associate professor in Turkey, matching the attached chibi-4-docentlik image: full dark mustache, dark curly hair with a few grey strands, rectangular dark-framed glasses, grey tweed blazer with elbow patches, light blue shirt, blue tie. Top of the head at 6%. Pose: holding a wooden pointer stick up to his right as if lecturing, a piece of white chalk in his left hand, confident smile.
```

```
4-ODA: A 1990s Turkish university lecture hall seen from the students' side, looking at the front. Wood-panelled back wall, a long green chalkboard high on the wall with diagrams of crystal lattices and arrows (no readable letters or numbers), a pull-down white projection screen rolled up above it, tall windows with beige blinds on the left, a framed portrait-shaped plain frame and a notice board on the right, the first row of wooden lecture seats visible at the very bottom corners. The desk: a plain wooden teacher's desk with a modesty panel on the front. On the left end of the desk: an old grey overhead projector. On the right end: a small open box of white chalk sticks and a stack of exam papers with a red pen on top and red tick marks (no readable text). Follow the ROOM rules exactly.
```

### Evre 5: Sabancı, rektör yardımcılığı (ana eylem: Toplantı yönet)

| | |
|---|---|
| Hasan | 45 yaşında, kol saatine bakıyor, koltuğunun altında deri dosya |
| Oda | 2000'ler modern cam ofis, kampüs manzarası |
| Masa | Açık meşe modern ofis masası |
| Masada | Solda: dizüstü, masa telefonu. Sağda: saksı bitkisi |

```
5-HASAN: Hasan as a 45-year-old vice-rector at Sabancı University, matching the attached chibi-5-sabanci image: dark mustache with some grey, curly hair turning grey at the sides, rectangular dark-framed glasses, dark blue suit, white shirt, red tie. Top of the head at 6%. Pose: raising his left wrist at chest height to check his wristwatch, a leather folder tucked under his right arm, busy but cheerful.
```

```
5-ODA: A bright modern 2000s university executive office. A big floor-to-ceiling glass wall behind with a view of a green hilly campus with modern white buildings and a blue sky, light grey wall sections at the sides, a white bookshelf with binders and a small trophy on the left, a tall green plant and a framed abstract art print on the right, light wooden floor. The desk: a modern light oak office desk with clean lines and a white front panel. On the left end of the desk: an open silver laptop with a soft glowing screen (no text) and a grey office desk phone with a coiled cord. On the right end: a small green potted plant in a white pot. Follow the ROOM rules exactly.
```

### Evre 6: YÖK (ana eylem: Mevzuat incele)

| | |
|---|---|
| Hasan | 50 yaşında, gözlük burnunun ucunda, kalın mevzuat kitabı okuyor |
| Oda | Bordo perdeli resmî devlet makam odası |
| Masa | Koyu ceviz resmî masa |
| Masada | Solda: Türk bayrağı, çay bardağı. Sağda: ıstampa ve mühür |

```
6-HASAN: Hasan as a 50-year-old senior official at the Turkish Council of Higher Education (YÖK), matching the attached chibi-6-yok image: mustache mostly grey, curly hair mostly grey, rectangular dark-framed glasses sitting low on his nose, charcoal grey suit, white shirt, blue tie. Top of the head at 6%. Pose: reading a thick regulation book held open in both hands at chest height, looking over his glasses, serious with a hint of a smile.
```

```
6-ODA: A formal Turkish state office in Ankara in the 2000s. Dark wood-panelled back wall, heavy burgundy velvet curtains on both sides with gold tassels, a tall Turkish flag on a pole standing in the back left corner, a glass-fronted cabinet full of thick law books on the right, an empty ornate gold frame high in the center of the wall (leave it blank), a dark red patterned carpet. The desk: a large formal government desk in dark walnut with a leather inlay border on the top edge and heavy carved front panels. On the left end of the desk: a small Turkish flag on a chrome desk stand and a Turkish tulip tea glass on a saucer. On the right end: a red ink pad with a wooden rubber stamp next to it. Follow the ROOM rules exactly.
```

### Evre 7: TÜBİTAK Başkanlığı (ana eylem: Proje değerlendir)

| | |
|---|---|
| Hasan | 55 yaşında, elinde maket roket, eli belinde, gururlu |
| Oda | 2010'lar teknoloji makamı, ekranlar, Ankara manzarası |
| Masa | Cam üstlü modern yönetici masası |
| Masada | Solda: grafik gösteren tablet, kahve fincanı. Sağda: uydu maketi |

```
7-HASAN: Hasan as a 55-year-old president of TÜBİTAK, matching the attached chibi-7-tubitak image: grey mustache, salt-and-pepper curly hair, rectangular dark-framed glasses, dark purple-grey suit, white shirt, red tie, a lanyard badge (no readable text). Top of the head at 6%. Pose: holding a small white and red model rocket at shoulder height in his right hand, left hand on his hip, beaming with pride.
```

```
7-ODA: A sleek 2010s science agency president's office in Ankara. Dark blue-grey back wall with glowing thin light strips, a large wall screen on the left showing a colorful world map with glowing connection lines (no text), a big window on the right with an evening Ankara skyline and a tall tower, a display shelf with a model of a satellite dish and a few glass awards, a polished dark floor. The desk: a sleek modern executive desk with a thick glass top on a dark metal frame and a frosted glass front panel. On the left end of the desk: a tablet on a small stand showing colorful graphs (no readable text) and a white coffee cup on a saucer. On the right end: a small model of a satellite with solar panels on a stand. Follow the ROOM rules exactly.
```

## İşletmeler (Aşama 3)

Prologla aynı biçim: işletme başına **2 görsel** (`-HASAN` ve `-ODA`). Hasan, rektör yüzüyle (yaklaşık 60 yaş, kır saç, gri-siyah bıyık, gözlük) ama iş kıyafetiyle. Rektör görsellerinin çizildiği sohbette devam et; prolog kuralları mesajı orada zaten var. O sohbet kapandıysa önce **Prolog kuralları** mesajını gönder.

| Kod | Ne | Masadaki eşyalar ne açar |
|---|---|---|
| K-HASAN / K-ODA | Kantin, tezgâh arkasında | Kasa: satış özeti. Semaver: menü. Menü tahtası (duvar): tarifler |
| A-HASAN / A-ODA | Emlak ofisi | Tapu klasörleri: parseller. Bina maketi: inşaat. Şehir haritası (duvar): harita |
| C-HASAN / C-ODA | Çiftlik pazarı tezgâhı | Sebze sepeti: tarlalar. Süt güğümü: hayvanlar. Mevsim takvimi (duvar): mevsim |

```
I need 6 more images with the same rules as the chapter images (CHARACTER rules for -HASAN, ROOM rules for -ODA). These are Hasan's businesses after he became rector. In all three -HASAN images he is the same man as the rector images: about 60 years old, salt-and-pepper curly hair, grey-black mustache, rectangular dark-grey glasses, same face, same head size and position (top of the head at 6%). Generate them one at a time, one image per reply, and wait for "next" between them. Start with K-HASAN.

1. K-HASAN: Hasan running the university canteen. White shirt with rolled-up sleeves, a dark green apron with a small honeybee patch, a white paper canteen cap. Pose: proudly holding a round steel tray with two Turkish tulip tea glasses and a sesame simit at chest height in his left hand, giving a thumbs up with his right hand, big cheerful grin.

2. K-ODA: A bright, busy Turkish university canteen in the 2020s. Back wall with cream tiles and a long service window to a steaming kitchen with stainless steel shelves and pots (no people). On the right side wall a big dark menu chalkboard with only drawings of food icons (tea glass, simit, toast, soup bowl, no letters, no numbers, no prices). A glass pastry display case with simit and pogaca at the left edge. Strings of small warm lights near the ceiling. Checkered floor. The desk: a long canteen service counter with a stainless steel top and a wooden front panel. On the left end of the counter: an old-fashioned cash register and a stack of paper napkins. On the right end: a big shiny brass Turkish tea samovar with a few tulip tea glasses on a tray. Follow the ROOM rules exactly.

3. A-HASAN: Hasan as a real estate developer. Navy suit, white shirt, gold tie, a white construction hard hat on his head (the hat sits on his curly hair; top of the hard hat at 4%). Pose: holding a rolled-up blue architectural blueprint under his left arm, pointing forward confidently with his right index finger at shoulder height, satisfied grin.

4. A-ODA: A stylish real estate development office with a view over Istanbul. Back wall with a big window on the right showing Istanbul hills, the Bosphorus with a bridge and many apartment towers and cranes. On the left side wall a large framed city map of Istanbul drawn as colorful neighbourhood blocks (no text, no labels). A shelf with a few rolled blueprints and a small model crane. Warm wooden floor, a green plant. The desk: a wide dark wooden executive desk with a dark leather top inlay. On the left end of the desk: a stack of thick red and blue land deed folders with a gold stamp seal on top (no readable text). On the right end: a small white architectural model of a modern apartment building on a square base. Follow the ROOM rules exactly.

5. C-HASAN: Hasan as a farmer. Checkered flannel shirt in red and green, blue denim overalls, a wide straw hat on his head (top of the hat at 3%), a small sprig of wheat behind his ear. Pose: holding a woven basket full of red tomatoes, green peppers and eggs at chest height with both hands, laughing happily.

6. C-ODA: A cozy farm market stall inside a big red wooden barn in the Turkish countryside. Back wall of red wooden planks with a big open barn door in the right part showing golden wheat fields, green hills, a small tractor and a blue sky. On the left side wall hangs a wooden seasons calendar with four painted panels (blossom, sun, autumn leaf, snowflake; no text). Hay bales and wooden crates at the sides, farm tools hanging high on the wall, a few chickens near the floor at the far left. Wooden plank floor with some straw. The desk: a long rustic wooden market table made of thick planks. On the left end of the table: a woven basket overflowing with tomatoes, peppers, potatoes and a few eggs. On the right end: a shiny metal milk can and a small burlap sack of wheat grain. Follow the ROOM rules exactly.
```

---

## İşletmeler (Aşama 6)

Aşama 3 işletmeleriyle aynı biçim ve aynı sohbet: işletme başına **2 görsel** (`-HASAN` ve `-ODA`). Görseller gelene kadar oyun bu dört mekânı düz renkli duvar ve tezgâhla çiziyor; görsel gelince eşyalar tıklanabilir olur.

| Kod | Ne | Masadaki eşyalar ne açar |
|---|---|---|
| Y-HASAN / Y-ODA | Öğrenci yurdu, resepsiyon | Bina maketi: odalar ve ücret. Şikâyet kutusu: hizmetler. Akademik takvim (duvar): dönem |
| S-HASAN / S-ODA | Seramik fabrikası, fırın başı | Fırın: sıcaklık ve ürün. Sipariş panosu: siparişler. Termometre (duvar): kalite |
| T-HASAN / T-ODA | Teknokent kuluçka ofisi | Girişim masaları: girişimler. Patent dosyası: patentler. Demo day ekranı (duvar): yatırım |
| U-HASAN / U-ODA | Uzay şirketi, montaj hangarı | Parça rafı: üretim hatları. Roket maketi: fırlatma. Pencere saati (duvar): fırlatma penceresi |

```
I need 8 more images with the same rules as before (CHARACTER rules for -HASAN, ROOM rules for -ODA). These are Hasan's bigger businesses, bought later with his holding. In all four -HASAN images he is the same man as the rector images: about 60 years old, salt-and-pepper curly hair, grey-black mustache, rectangular dark-grey glasses, same face, same head size and position (top of the head at 6%). Generate them one at a time, one image per reply, and wait for "next" between them. Start with Y-HASAN.

1. Y-HASAN: Hasan running a student dormitory. Light blue shirt, a navy knitted cardigan, a lanyard with a key card, a big ring of old brass room keys hanging from his belt. Pose: holding up a single brass room key with a round wooden tag in his right hand like a gift, left hand on his chest, warm fatherly smile.

2. Y-ODA: The reception lobby of a cozy Turkish university student dormitory. Back wall with warm beige paint, a wall of small wooden mail cubbies with a few letters and parcels on the left, a cork notice board with colorful pinned flyers (no readable text) and a big wall calendar showing a semester drawn as colored blocks (no letters, no numbers) on the right, a window showing a green campus courtyard with students far away, potted plants, a worn but clean tiled floor. The desk: a light wooden reception counter with a cream front panel. On the left end of the counter: a small white architectural model of three dormitory blocks with tiny lit yellow windows. On the right end: a red metal complaint and suggestion box with a slot on top and a small bell. Follow the ROOM rules exactly.

3. S-HASAN: Hasan as the owner of a ceramics factory, which fits his materials science career. Grey work coat over a white shirt, heat-resistant leather gloves tucked in the pocket, safety goggles pushed up on his forehead. Pose: holding a freshly glazed blue and white Iznik-style tile with tulip patterns at chest height in both hands, eyes sparkling with pride.

4. S-ODA: A traditional ceramics workshop and factory floor. Back wall of exposed orange brick, a big round industrial kiln with a glowing orange-hot open door on the left side, wooden shelves full of drying vases, plates and blue Iznik tiles on the right, a large round analog temperature dial gauge high on the wall (no readable numbers, only tick marks and a red needle), dusty sunlight from high factory windows, concrete floor with clay dust. The desk: a heavy wooden worktable with a thick top dusted with white clay. On the left end of the table: a stack of glazed tiles and a small potter's wheel with an unfinished vase. On the right end: a clipboard with a few order sheets on a metal hook board (no readable text). Follow the ROOM rules exactly.

5. T-HASAN: Hasan as a technopark investor and startup mentor. Dark navy blazer over a black crew-neck t-shirt, white sneakers, a lanyard badge, a smartwatch. Pose: standing with a confident grin, holding a tablet in his left hand showing a green line chart going up, pointing at it with his right index finger.

6. T-ODA: A bright modern technopark startup incubator office. Back wall of white panels and a big glass wall on the left showing other glass-walled offices with whiteboards, a large wall screen on the right showing a colorful bar chart going up (no text), hanging green plants, exposed ceiling pipes and warm pendant lights, light grey floor. The desk: a long white standing desk with a light wooden top. On the left end of the desk: two small laptops facing different directions with sticky notes on them and a small model drone. On the right end: a blue folder with a gold patent seal ribbon on top and a small trophy cup. Follow the ROOM rules exactly.

7. U-HASAN: Hasan as the head of a space company. A white flight-control polo shirt under a dark blue zip-up jacket with a small round mission patch (a crescent and a satellite, no text), a headset with a microphone around his neck. Pose: holding a small rocket model upright in his right hand, saluting playfully with his left hand at his eyebrow, big grin.

8. U-ODA: A spacecraft assembly hangar with a mission control corner. Back wall of large grey metal panels, a tall white rocket standing in a scaffold on the right side behind the glass, a clean-room window on the left showing engineers in white suits far away working on a satellite with golden foil, a big digital countdown wall clock high on the wall with glowing green bars (no readable numbers), yellow and black hazard stripes on the floor, bright white lights. The desk: a sleek dark grey control console with small blinking lights on its front panel. On the left end of the console: a metal parts rack with four small trays holding a rocket body piece, an engine nozzle, a green circuit board and a tiny satellite. On the right end: a small white rocket model on a launch pad stand. Follow the ROOM rules exactly.
```

---

## Toplam

| Grup | Görsel |
|---|---|
| Rektörlük | 5 poz + 1 masa + 2 nesne ızgarası + 1 oda = 9 |
| Prolog | 8 evre × (1 Hasan + 1 oda) = 16 |
| İşletmeler | 3 işletme × (1 Hasan + 1 oda) = 6 |
| Aşama 6 işletmeleri | 4 işletme × (1 Hasan + 1 oda) = 8 |
| **Toplam** | **39 görsel** |

Gölge hat (kara para) için masanın çekmecesindeki küçük anahtar deliği şimdiden çizildi; Aşama 5'te çekmece açılabilir olacak.
