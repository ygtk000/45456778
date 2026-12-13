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

Her evre için 4 görsel: Hasan'ın bekleme pozu, tıklama (eylem) pozu, masa ve nesne ızgarası (3 sütun × 2 satır). Her nesne ızgarasındaki ilk üç nesne masada baştan durur; son üçü o bölümün yükseltmeleridir ve alınınca masada belirir.

Kod ön eki evre numarasıdır (`0-HASAN-BEKLE` gibi). Çocuk ve genç evrelerde, o evrenin chibi görselini yüz referansı olarak yükle.

### Evre 0: Eskişehir, çocukluk (ana eylem: Merak et)

| | |
|---|---|
| Bekleme | Masaya iki eliyle yaslanmış, kalem havada, merakla gülümsüyor |
| Eylem | "Buldum!" anı: işaret parmağı havada, ağzı açık, gözler parlıyor |
| Masa | Dantel örtülü küçük ahşap mutfak masası |
| Baştan masada | Tabaklı çay bardağı, eski tahta kasalı radyo, bir avuç bilye |
| Yükseltmeler | Açık defter (Yeni defter), karton kütüphane kartı (Kütüphane kartı), ansiklopedi ciltleri (Komşunun ansiklopedisi) |

```
0-HASAN-BEKLE: Hasan as an 8-year-old boy in 1960s Eskişehir, matching the attached chibi-0-eskisehir image: no mustache, no glasses, chubby cheeks, messy dark-brown curly hair, orange t-shirt. Top of the head at 16%. Pose: both forearms resting forward as if leaning on a table at 62% height, holding a yellow pencil up in his right hand, curious excited grin.
```

```
0-HASAN-EYLEM: Same boy, same head size and position as 0-HASAN-BEKLE. Pose: "eureka" moment, right index finger pointing straight up next to his head, mouth wide open in delight, eyes sparkling, left hand still resting at 62% height.
```

```
0-MASA: A small 1960s Turkish wooden kitchen table covered with a white lace tablecloth that hangs over the front edge, front view. Completely empty on top. Follow the DESK proportions exactly.
```

```
0-NESNE: Object sheet, 3 columns by 2 rows, 3:2 landscape image. Row 1: (1) a Turkish tulip tea glass on a small saucer; (2) an old 1960s wooden table radio with a fabric speaker grille and two knobs; (3) a small pile of colorful glass marbles. Row 2: (4) an open school notebook with childish pencil drawings of stars and machines and a pencil on it; (5) a small beige cardboard library card; (6) a stack of three old thick encyclopedia volumes in dark green with gold spines (no readable text).
```

### Evre 1: Lise ve üniversite sınavı (ana eylem: Soru çöz)

| | |
|---|---|
| Bekleme | Kalemi kulağının arkasında, kaşları çatık, kararlı ama yorgun |
| Eylem | Soruyu çözdü: yumruk havada, zafer gülüşü |
| Masa | Oyma izli eski ahşap okul sırası |
| Baştan masada | Çalar saat, kalem kutusu, optik form |
| Yükseltmeler | Renkli ayraçlı soru bankası yığını (Soru bankası), arkadaşlarıyla çekilmiş çerçeveli fotoğraf (Etüt grubu), deneme sınavı kitapçığı (Haftalık deneme sınavı) |

```
1-HASAN-BEKLE: Hasan as a 17-year-old high school student in 1970s Turkey, matching the attached chibi-1-lise image: no mustache, no glasses, thick dark-brown curly hair, navy blue school blazer with a small badge, white shirt, thin red tie. Top of the head at 10%. Pose: a pencil tucked behind his ear, hands clasped in front of him at 58% height, determined frown, slightly tired eyes.
```

```
1-HASAN-EYLEM: Same student, same head size and position as 1-HASAN-BEKLE. Pose: he just solved a hard question, right fist pumped up beside his head, big triumphant grin, eyes closed with joy.
```

```
1-MASA: An old wooden school desk with a slanted top, carved initials and scratches on the surface, metal legs, front view. Completely empty on top. Follow the DESK proportions exactly.
```

```
1-NESNE: Object sheet, 3 columns by 2 rows, 3:2 landscape image. Row 1: (1) a red twin-bell alarm clock; (2) a zippered fabric pencil case with pencils sticking out; (3) a multiple-choice optical answer sheet with filled bubbles (no readable text). Row 2: (4) a tall stack of exam prep books with many colorful sticky tabs; (5) a small framed photo of four smiling teenage friends studying together; (6) a thin exam booklet with a blank cover and a pencil on top.
```

### Evre 2: ODTÜ Metalurji (ana eylem: Deney yap)

| | |
|---|---|
| Bekleme | Maşayla tuttuğu kızgın metal numuneye bakıyor, gururlu |
| Eylem | Koruyucu gözlük inmiş, numuneyi zafer gibi havaya kaldırmış, kıvılcımlar |
| Masa | Çelik üstlü laboratuvar tezgâhı |
| Baştan masada | Mikroskop, içi kor hâlinde pota, numune tepsisi |
| Yükseltmeler | Katlanmış beyaz önlük (Laboratuvar önlüğü), kenarı notlu fotokopi deste (Asistanın ders notları), termos ve yanık masa lambası (Gece laboratuvarı) |

```
2-HASAN-BEKLE: Hasan as a 21-year-old metallurgical engineering student at METU (ODTÜ), late 1970s, matching the attached chibi-2-odtu image: thin young dark mustache, no glasses, thick dark-brown curly hair, brown hoodie. Top of the head at 6%. Pose: holding long steel tongs with a small glowing orange-hot metal sample at chest height, looking at it with a proud smile.
```

```
2-HASAN-EYLEM: Same student, same head size and position as 2-HASAN-BEKLE. Pose: clear safety goggles pulled down over his eyes, lifting the glowing sample high above his head with the tongs like a trophy, a few bright orange sparks around it, huge grin.
```

```
2-MASA: A sturdy laboratory bench with a brushed steel top and grey metal cabinet doors on the front, front view. Completely empty on top. Follow the DESK proportions exactly.
```

```
2-NESNE: Object sheet, 3 columns by 2 rows, 3:2 landscape image. Row 1: (1) a classic black and white laboratory microscope; (2) a small ceramic crucible glowing orange-hot inside; (3) a metal tray holding four small metal and ceramic samples. Row 2: (4) a neatly folded white lab coat; (5) a thick stack of photocopied lecture notes held by a binder clip, with handwritten notes in the margins (no readable text); (6) a tall steel thermos flask next to a small desk lamp that is switched on.
```

### Evre 3: Newcastle, doktora (ana eylem: Numune pişir)

| | |
|---|---|
| Bekleme | Seramik numuneyi ışığa tutup inceliyor, dalgın |
| Eylem | Fırın eldiveniyle sıcak seramik plakayı tutuyor, şaşkın sevinç |
| Masa | Dağınık İngiliz üniversitesi çalışma masası |
| Baştan masada | İngiliz çayı kupası, eski bej bilgisayar, seramik numuneler |
| Yükseltmeler | Kadranlı küçük laboratuvar fırını (Fırın ayarı), danışmanın masa saati ve iğnelenmiş not (Danışman görüşmesi), kırmızı düzeltmeli el yazması (Makale taslağı) |

```
3-HASAN-BEKLE: Hasan as a 27-year-old PhD student at Newcastle University, England, 1980s, matching the attached chibi-3-newcastle image: full dark mustache, dark-brown curly hair, rectangular dark-framed glasses for the first time, white lab coat over a grey cable-knit sweater, a striped university scarf, clear safety goggles pushed up on his forehead. Top of the head at 6%. Pose: holding a small ceramic sample up to the light at eye level, studying it closely, focused and slightly sleepy.
```

```
3-HASAN-EYLEM: Same student, same head size and position as 3-HASAN-BEKLE. Pose: wearing thick oven mitts, holding a freshly fired glowing ceramic tile in front of his chest, surprised and delighted expression, a little steam rising from the tile.
```

```
3-MASA: A cluttered-looking but empty-topped 1980s British university office desk in light oak with a drawer unit on the right, front view. Completely empty on top. Follow the DESK proportions exactly.
```

```
3-NESNE: Object sheet, 3 columns by 2 rows, 3:2 landscape image. Row 1: (1) a big mug of milky English tea; (2) an old beige 1980s desktop computer with a boxy monitor showing green text lines (not readable); (3) a few small white and grey ceramic samples on a little tray. Row 2: (4) a small benchtop laboratory kiln with a dial and a glowing orange window; (5) a small brass desk clock with a handwritten note pinned next to it (no readable text); (6) a manuscript stack with many red pen corrections and paper clips (no readable text).
```

### Evre 4: Doçentlik ve profesörlük (ana eylem: Makale yaz)

| | |
|---|---|
| Bekleme | Elinde ahşap çubuk, ders anlatır gibi, kendinden emin |
| Eylem | Basılmış makaleyi iki eliyle havaya kaldırmış, gururla gülüyor |
| Masa | Sınıftaki hoca masası |
| Baştan masada | Tepegöz, tebeşir kutusu, kırmızı kalemli sınav kâğıtları |
| Yükseltmeler | Öğrencileriyle çerçeveli grup fotoğrafı (Yüksek lisans öğrencileri), madeni para simgeli klasör (Proje bütçesi), altın mühürlü çerçeveli belge (Patent başvurusu) |

```
4-HASAN-BEKLE: Hasan as a 35-year-old associate professor in Turkey, matching the attached chibi-4-docentlik image: full dark mustache, dark curly hair with a few grey strands, rectangular dark-framed glasses, grey tweed blazer with elbow patches, light blue shirt, blue tie. Top of the head at 6%. Pose: holding a wooden pointer stick up to his right as if lecturing, a piece of white chalk in his left hand, confident smile.
```

```
4-HASAN-EYLEM: Same professor, same head size and position as 4-HASAN-BEKLE. Pose: holding a freshly printed academic paper up with both hands at face height, proudly showing it to the viewer, beaming.
```

```
4-MASA: A plain wooden teacher's desk at the front of a classroom, with a modesty panel on the front, front view. Completely empty on top. Follow the DESK proportions exactly.
```

```
4-NESNE: Object sheet, 3 columns by 2 rows, 3:2 landscape image. Row 1: (1) an old grey overhead projector; (2) a small open box of white chalk sticks; (3) a stack of exam papers with a red pen on top and red tick marks (no readable text). Row 2: (4) a small framed group photo of five smiling graduate students in lab coats; (5) a blue ring binder with a big gold coin symbol on the spine; (6) a framed certificate with a shiny gold seal and a red ribbon (no readable text).
```

### Evre 5: Sabancı, rektör yardımcılığı (ana eylem: Toplantı yönet)

| | |
|---|---|
| Bekleme | Kol saatine bakıyor, meşgul ama neşeli |
| Eylem | Toplantıda söz almış: bir eli havada, konuşuyor, işaret ediyor |
| Masa | Modern açık renk ofis masası |
| Baştan masada | Dizüstü bilgisayar, masa telefonu, saksı bitkisi |
| Yükseltmeler | Gündem kâğıdı takılı sekreterlik (Net gündem), üç masa isim kartı (Komisyon kurmak), küçük fabrika maketi ve el sıkışma kupası (Sanayi iş birliği) |

```
5-HASAN-BEKLE: Hasan as a 45-year-old vice-rector at Sabancı University, matching the attached chibi-5-sabanci image: dark mustache with some grey, curly hair turning grey at the sides, rectangular dark-framed glasses, dark blue suit, white shirt, red tie. Top of the head at 6%. Pose: raising his left wrist at chest height to check his wristwatch, a leather folder tucked under his right arm, busy but cheerful.
```

```
5-HASAN-EYLEM: Same man, same head size and position as 5-HASAN-BEKLE. Pose: leading a meeting, right hand raised with the index finger making a point, mouth open mid-sentence, eyebrows raised, confident.
```

```
5-MASA: A modern light oak office desk with clean lines and a white front panel, front view. Completely empty on top. Follow the DESK proportions exactly.
```

```
5-NESNE: Object sheet, 3 columns by 2 rows, 3:2 landscape image. Row 1: (1) an open silver laptop with a soft glowing screen (no text); (2) a grey office desk phone with a coiled cord; (3) a small green potted plant in a white pot. Row 2: (4) a clipboard with a one-page agenda and three tick marks (no readable text); (5) three small white folded table name cards standing in a row (blank); (6) a small model of a factory with a chimney next to a small golden trophy shaped like two hands shaking.
```

### Evre 6: YÖK (ana eylem: Mevzuat incele)

| | |
|---|---|
| Bekleme | Gözlüğü burnunun ucunda, kalın mevzuat kitabını okuyor, ciddi |
| Eylem | Koca ıstampayı havaya kaldırmış, damga vurmak üzere, gözünde kararlılık |
| Masa | Koyu ahşap, resmî devlet masası |
| Baştan masada | Masa bayrağı (Türk bayrağı), ıstampa ve mühür, çay bardağı |
| Yükseltmeler | Yedi eki ataşlı genelge (Genelge taslağı), ayaklı masa mikrofonu (Rektörler toplantısı), basılı sütun grafiği (İstatistik birimi) |

```
6-HASAN-BEKLE: Hasan as a 50-year-old senior official at the Turkish Council of Higher Education (YÖK), matching the attached chibi-6-yok image: mustache mostly grey, curly hair mostly grey, rectangular dark-framed glasses sitting low on his nose, charcoal grey suit, white shirt, blue tie. Top of the head at 6%. Pose: reading a thick regulation book held open in both hands at chest height, looking over his glasses, serious with a hint of a smile.
```

```
6-HASAN-EYLEM: Same official, same head size and position as 6-HASAN-BEKLE. Pose: raising a big wooden rubber stamp high in his right hand, about to stamp, determined look, left hand at 62% height.
```

```
6-MASA: A large formal government office desk in dark walnut with a leather inlay border on the top edge and heavy carved front panels, front view. Completely empty on top. Follow the DESK proportions exactly.
```

```
6-NESNE: Object sheet, 3 columns by 2 rows, 3:2 landscape image. Row 1: (1) a small Turkish flag on a chrome desk stand; (2) a red ink pad with a wooden rubber stamp next to it; (3) a Turkish tulip tea glass on a saucer. Row 2: (4) a single official document with seven attachments clipped behind it, fanned out (no readable text); (5) a black gooseneck conference desk microphone with a red light; (6) a printed bar chart and pie chart on a sheet of paper standing in a small acrylic holder (no readable text).
```

### Evre 7: TÜBİTAK Başkanlığı (ana eylem: Proje değerlendir)

| | |
|---|---|
| Bekleme | Elinde maket roket, gururla gülümsüyor |
| Eylem | Proje dosyasını açmış, başparmak yukarıda, "onaylandı" bakışı |
| Masa | Cam üstlü modern masa |
| Baştan masada | Grafik gösteren tablet, kahve fincanı, uydu maketi |
| Yükseltmeler | Hakem etiketli üç dosya (Hakem havuzu), başvuru zarfı yığını (Çağrı programları), parlayan ağ küresi maketi (Ulusal Ar-Ge ağı) |

```
7-HASAN-BEKLE: Hasan as a 55-year-old president of TÜBİTAK, matching the attached chibi-7-tubitak image: grey mustache, salt-and-pepper curly hair, rectangular dark-framed glasses, dark purple-grey suit, white shirt, red tie, a lanyard badge (no readable text). Top of the head at 6%. Pose: holding a small white and red model rocket at shoulder height in his right hand, left hand on his hip, beaming with pride.
```

```
7-HASAN-EYLEM: Same man, same head size and position as 7-HASAN-BEKLE. Pose: holding an open project folder in his left hand at chest height and giving a big thumbs up with his right hand, approving smile.
```

```
7-MASA: A sleek modern executive desk with a thick glass top on a dark metal frame and a frosted glass front panel, front view. Completely empty on top. Follow the DESK proportions exactly.
```

```
7-NESNE: Object sheet, 3 columns by 2 rows, 3:2 landscape image. Row 1: (1) a tablet on a small stand showing colorful graphs (no readable text); (2) a white coffee cup on a saucer; (3) a small model of a satellite with solar panels on a stand. Row 2: (4) three stacked project folders with colored reviewer stickers; (5) a tall stack of white application envelopes tied with string; (6) a small glowing blue globe made of connected dots and lines on a stand.
```

---

## Toplam

| Grup | Görsel |
|---|---|
| Rektörlük | 5 poz + 1 masa + 2 nesne ızgarası = 8 |
| Prolog | 8 evre × (2 poz + 1 masa + 1 nesne ızgarası) = 32 |
| **Toplam** | **40 görsel** |

Gölge hat (kara para) için masanın çekmecesindeki küçük anahtar deliği şimdiden çizildi; Aşama 5'te çekmece açılabilir olacak.
