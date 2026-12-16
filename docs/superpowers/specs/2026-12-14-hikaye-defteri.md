# Hikâye defteri: hikâyeli prologun ortak kaynağı

Tarih: 2026-12-14. Oyun: Idle Mandal Tycoon. Dil: Türkçe.
Üst belge: `docs/superpowers/specs/2026-12-14-hikayeli-prolog-design.md` (bundan sonra **tasarım**). Tipler: `src/data/hikaye/tipler.ts`.

## 0. Bu defter nasıl kullanılır

Sekiz bölüm yazarı bu defterden **aynı anda** çalışır. Bölümler arası her şey burada sabitlenmiştir: kişiler ve adları, bayrak kimlikleri, tanıdık ilişkisinin nasıl değiştiği, iz ekonomisi, sınav kimlikleri, Bilgi ödülleri, kapanış koşulları.

Öncelik sırası: **tasarım** > **bu defter** > yazarın kararı.

Yazar şunları **kendisi belirler**: sahne metinleri, kendi bölümünde yalnız o bölümde okunan ek bayraklar (`<bolum>.yerel_...`; bkz. 3.0), yan sahneler (bu defterdeki iskelete ek), sayfa sayıları.

Yazar şunları **değiştiremez**: bu defterdeki sahne kimlikleri, bayrak kimlikleri ve anlamları, tanıdık adları, tanışma sahneleri, iz kapılarının hangi izi verdiği, Bilgi değerleri, kapanış sırası ve koşulları. Değişiklik gerekiyorsa yazar uydurmaz, not düşer; defter güncellenir.

Bir bölüm yazarı başka bir bölümün bayrağını **okur ama kurmaz**. Bölümün kurduğu bayraklar bu defterin 3. bölümünde listelenenlerdir; listede olup bölüm haritasında yeri belirtilen her bayrak, o sahnede kurulmak zorundadır (sonraki bölümler ona güveniyor).

---

## 1. Ton ve yazım kuralları

### 1.1 Anlatıcı sesi ve zaman

**Karar: üçüncü tekil kişi, şimdiki zaman / geniş zaman. Anlatıcı bir "dosya memuru"dur.**

- Sayfalar üçüncü kişiyle, şimdiki ya da geniş zamanla yazılır: "Hasan defteri açar.", "Fırın ısınıyor; Kemal ısınmıyor."
- Gerekçe:
  1. Bugünkü giriş metinleri zaten böyle ("Küçük Hasan, her şeyin neden öyle olduğunu sorar", "Hasan bunu bir eksiklik değil, bir ölçüm hassasiyeti olarak kaydediyor"). Oyuncu prologun sesini tanıyor.
  2. Şimdiki zaman, okuma hızında ilerleyen sahne zincirine anlık bir his verir; oyuncu "olmuş bir şeyi" değil "olan bir şeyi" okur ve karar verir.
  3. Üçüncü kişi, resmi dil + ironinin taşıyıcısıdır. Anlatıcı, bir hayatı resmî bir dosyaya işler gibi anlatır: "kayda geçti", "uygun görüldü", "tutanağa geçmedi". İroni, bu resmî sesin küçük ve insani olaylara uygulanmasından doğar. Birinci kişi ("Ben…") bu mesafeyi yok eder; ikinci kişi ("Sen…") Hasan'ın gerçek kişiliğine fazla söz söyletir.
  4. Hasan gerçek kişidir. Onun iç sesini uydurmak yerine davranışını anlatmak, hem daha saygılı hem daha komiktir.
- Hasan'ın kendi sözleri **seyrek** ve kısadır, tırnak içinde: Hasan: "Bir daha ölçelim." Bir sahnede en çok bir Hasan repliği.
- Diğer kişiler tırnak içinde konuşur. Konuşan kişi sahnenin `kisi` alanındaysa metinde ad tekrarlanmaz; değilse "Nevzat Bey: "…"" biçimi kullanılır.
- **Sonuç cümlesi** ve **kapanışın son cümlesi** geçmiş zamanla yazılır (-di): seçim yapılmıştır, sonucu tutanağa geçer. ("Kemal deftere baktı, boş saat buldu.", "Tez savunuldu.")
- Hasan'a "küçük Hasan", "genç Hasan" yalnız Eskişehir ve lisede denir; ODTÜ'den sonra yalnız "Hasan". Unvan yalnız resmî bağlamda: "Dr. Mandal" (Newcastle sonrası), "Hocam" (öğrenciler), "Başkanım" (YÖK, TÜBİTAK), "Efendim" (Nurten Hanım ve bürokrasi).

### 1.2 Sayfa

- Bir sayfa **2–4 cümle, en çok 320 karakter** (boşluklar dahil). Telefonda bir ekranı geçmez.
- Bir sahne 1–4 sayfa. Ortalama 2.
- Her sahnenin **ilk sayfasının ilk cümlesi tek başına anlaşılır** olmalıdır: görülmüş sahnede "Hatırlıyorsun" özeti olarak bu cümle gösterilebilir.
- Paragraf içi satır sonu yok. Madde işareti yok. Liste gerekiyorsa cümleye gömülür.
- Bir sayfada en çok bir şaka. İroni cümlenin sonunda, çoğu zaman tek bir sözcükte durur ("Defter ise şikâyet etmez.").

### 1.3 Seçenek

- Sahne başına **2 ya da 3 seçenek**. (Tasarım 5.1.)
- Seçenek metni **en çok 60 karakter**.
- **Eylemle kurulur.** Türkçede fiil sonda durur; "fiil önce" kuralının bu dildeki karşılığı şudur: her seçenek, emir kipinde çekimli bir fiille biten kısa bir eylem cümlesidir. İsim cümlesi ("Sabır."), soru ("Neden olmasın?") ya da durum bildirimi ("Hasan yorgun.") seçenek olamaz. Örnek: "Şartı sor", "Kitapları al, teşekkür et", "Kibarca reddet".
- İkinci tekil emir kipi (oyuncu Hasan'dır): "sor", "al", "reddet". "Sorunuz", "alın" kullanılmaz.
- Seçenekte "Hasan" geçmez.
- Seçenekte sonucu ele veren sözcük yok ("…ve Merak kazan" yazılmaz). İz etiketi arayüzde ayrıca çıkar.
- Karanlık seçenek açıkça ne olduğunu söyler, süslenmez: "Zarfı aç", "Üç ölçümü grafikten çıkar". Oyuncu kandırılmaz.
- Koşullu (kilitli) seçeneğin kilit sebebi arayüzde kısa yazılır; yazar seçeneğin koşulunu verir, kilit metnini yazmaz (motor üretir: "Merak 3 gerekir", "Nevzat Bey'le ilişki yetmiyor").
- **İstisna:** Bugünkü üç önizlemenin (ODTÜ mesajı, Newcastle fırını, TÜBİTAK hakem masası) seçenek metinleri, Anılar'daki kayıtla tutarlı kalsın diye `src/data/onizleme.ts`'teki haliyle korunur.

### 1.4 Sonuç cümlesi

- Her seçeneğin `sonuc` alanı dolu olur. **Tek cümle, en çok 140 karakter, geçmiş zaman.**
- Seçimin hemen görünen sonucunu söyler, bir sonraki sahneyi anlatmaz.
- İroni burada yoğunlaşır: "Kemal hocaya sordu. Hoca da Hasan'a sordu. Döngü tamamlandı." tipi (bu örnek üç kısa cümle; 140 karakteri aşmadıkça kabul).
- Ahlak dersi verilmez. Karanlık seçimin sonucu da düz yazılır: "Kimse fark etmedi. Hasan fark etti."

### 1.5 Etiketler (yazar yazmaz, bilsin)

Arayüz seçimden sonra küçük etiket çıkarır: "Merak +", "Disiplin +", "Çevre +", "Hırs +", "Vicdan −". Tanıdık için 2. bölümdeki her kişinin **etiket cümlesi** kullanılır ("Nevzat Bey seni hatırlayacak" / "Nevzat Bey bunu not etti").

### 1.6 Yasaklar

- Emoji yok. Ünlem işareti en çok sahne başına bir ve yalnız konuşmada.
- Oyunun hiçbir yerinde "kurgudur", "gerçek kişilerle ilgisi yoktur" ya da benzeri bir ibare **olmaz**. Metinlerde hukuki çekince yapılmaz.
- Hasan dışında **gerçek kişi adı yok**. Bakanlar, rektörler, kurucu rektör, YÖK başkanı, hocalar: unvanla anılır ("Bakan", "Kurucu Rektör", "Bölüm Başkanı") ya da bu defterdeki uydurma adlarla.
- Hasan'ın gerçek ailesi (eşi, çocukları, kardeşleri) **hiç geçmez**. Çocuklukta yalnız uydurma bir "annesi" ve "babası" vardır; adları yoktur. ODTÜ'den sonra aile yalnız bayram ziyareti ve mektup olarak, adsız geçer.
- Siyaset yok: parti, seçim, darbe, siyasi kişi yok. Dönem yalnız eşyalarla, teknolojiyle ve kurum diliyle hissettirilir.
- Kimseyle alay edilmez; ironi kurumlara, bürokrasiye, sınavlara, Hasan'ın kendi titizliğine yönelir. Uydurma içerik (çocukluk, anekdotlar) hafif ve sevgi dolu tutulur.
- Gerçek kişiye kötü bir eylem yüklenmez; karanlık seçimler yalnız Hasan'ın oyuncu tarafından seçilen eylemleridir ve uydurma kişilerle yaşanır.

### 1.7 Gerçek ve kurgu

**Sabit duraklar** (her hayatta aynı, değiştirilemez):

1. Eskişehir'de çocukluk.
2. Lise ve üniversite sınavı.
3. ODTÜ Metalurji (lisans).
4. İngiltere, Newcastle: seramik malzemeler üzerine doktora.
5. Yurda dönüş; doçentlik ve profesörlük.
6. Sabancı Üniversitesi'nde rektör yardımcılığı.
7. YÖK'te görev.
8. TÜBİTAK başkanlığı.
9. İTÜ rektörlüğü (prolog biter, rektörlük başlar).

Dallar bu durakların **arasında** yaşanır. Hiçbir dal Hasan'ı bir duraktan saptırmaz: sınavda zayıf olan Hasan bir yıl dershaneye gider ama yine ODTÜ Metalurji'ye girer; savunmada zayıf olan Hasan düzeltme yapar ama yine doktor olur.

**Gerçek kurumlar adıyla geçer:** ODTÜ, Newcastle Üniversitesi, Sabancı Üniversitesi, YÖK, TÜBİTAK, İTÜ, ÖSYM, Eskişehirspor, Resmî Gazete, 2547 sayılı Kanun.
**Doçentlik bölümündeki üniversitenin adı verilmez** (kaynaklar tek bir kurumu kesinleştirmiyor): "üniversite", "fakülte", "bölüm" denir.
**Uydurma kurumlar** (yalnız bunlar kullanılır): Demirsoy Seramik ve Refrakter A.Ş., Tyneside Refractories Ltd., Porsuk Eğitim Vakfı, Tokgöz Torna (sonra Tokgöz Hassas Torna).

**Kişiler:** Hasan gerçek adıyla. Bütün tekrar eden kişiler uydurmadır ve bu defterdeki adları taşır (2. bölüm ve 1.10). Yazar yeni bir tekrar eden kişi uydurmaz; tek sahnelik figüranlar unvanla anılır ("bir kantinci", "jüri üyesi", "bir gazeteci").

### 1.8 Dönemler ve bölüm kapıları

Hasan'ın TÜBİTAK başkanlığına 2010'ların sonunda, İTÜ rektörlüğüne 2020'lerde geldiği kabulüyle. Kesin yıl yazılmaz; bölüm kapısında on yıl yazılır. Metinlerde yıl rakamı geçmez; dönem eşyayla hissettirilir.

| Bölüm | Kapı kartı (yer, dönem) | Hasan'ın yaşı (yaklaşık) | Dönem ipuçları (kullanılabilir) |
|---|---|---|---|
| eskisehir | Eskişehir, 1970'ler | 8–12 | Lambalı radyo, taksitle alınmış ciltli ansiklopedi, Porsuk Çayı, Odunpazarı, lületaşı, sanayi sitesindeki torna tezgâhları, Eskişehirspor maçları radyoda, karne günü, mahalle bakkalı, çeyrek bilet |
| lise | Eskişehir, 1970'lerin sonu | 15–18 | Dershane, test kitabı, optik form, hesap cetveli, mahalle kahvesinde maç, sınav sonucu gazetede |
| odtu | Ankara, ODTÜ, 1980'ler | 18–22 | Yurt odası, kafeterya, Ankara ayazı, laboratuvar fırını, mikroskop, daktiloyla rapor, not panosu, ankesörlü telefon, el yazısı not |
| newcastle | Newcastle, 1980'lerin sonu | 23–27 | Tyne nehri ve köprüleri, yağmur, çay, bodrum laboratuvarı, pub, mektup, telgraf kadar kısa telefonlar, slayt makinesi |
| docentlik | Yurda dönüş, 1990'lar | 28–36 | Faks, ilk masaüstü bilgisayar, disket, kalın dosyalar, posta kuyruğu, jüri raporu, tepegöz |
| sabanci | İstanbul, Tuzla, 2000'ler | 38–45 | Yeni kampüs, cam toplantı odaları, e-posta, projeksiyon, bağışçı yemekleri, cep telefonu |
| yok | Ankara, Yükseköğretim Kurulu, 2010'ların başı | 47–52 | Kurul salonu, mevzuat klasörleri, Resmî Gazete, resmî yazı dili ("ilgi (a)"), koridorlar |
| tubitak | Ankara, TÜBİTAK, 2010'ların sonu | 54–58 | Proje panelleri, değerlendirme sistemi, Avrupa fonları, basın fotoğrafları, bütçe tabloları |
| (rektör) | İstanbul, Ayazağa, 2020'ler | — | Gelen kutusu, öğrenci DM'leri, takvim |

### 1.9 Örnek sahne (ton ölçüsü)

```
id: lise.kitaplar        kisi: ogretmen        ruh: saskin
sayfa 1: Ders bitince Nevzat Bey, Hasan'ı kürsüye çağırır. Kürsüde üç kalın kitap durmaktadır; üçünün de sırtında "Üniversite" yazar.
sayfa 2: "Bu kitapları sana veriyorum. Ama bir şartım var." Kitaplar ağırdır. Şart, belli ki daha ağırdır.
seçenekler:
  - "Şartı sor"                  → +disiplin, T:ogretmen+1, B:lise.mektup_sozu, B:lise.ogretmen_kitaplari
        sonuç: Şart basitti: her ay bir problem. Basit şartlar en uzun sürenlerdir.
  - "Kitapları al, teşekkür et"  → +merak, B:lise.ogretmen_kitaplari
        sonuç: Hasan kitapları aldı. Şartı hiç öğrenmedi; Nevzat Bey de hiç söylemedi.
  - "Kibarca reddet"             → T:ogretmen−1, B:lise.kitap_red
        sonuç: Nevzat Bey kitapları rafa geri koydu. Raf bunu bir kazanç olarak gördü.
```

### 1.10 Yan kadro (tekrar eden ama tanıdık olmayan kişiler)

`kisi` alanına yazılacak dize sol sütundadır. Portre yoktur (yer tutucu çerçeve).

| `kisi` | Görünen ad | Bölüm(ler) | Kim |
|---|---|---|---|
| `anne` | Annesi | eskisehir, lise | Hasan'ın annesi. Tutumlu, kısa konuşur, her şeyi bez torbada saklar. Adı yok. |
| `baba` | Babası | eskisehir, lise | Hasan'ın babası. Demiryolu atölyesinde muhasebe memuru; her şeyi deftere yazar (Hasan'ın defter alışkanlığı buradan). Adı yok. |
| `usta_riza` | Usta Rıza | eskisehir, lise, sabanci | Rıza Tokgöz. Cevdet'in babası, sanayide torna ustası. Metalin nasıl soğuduğunu Hasan'a ilk o gösterir. Az konuşur, çok gösterir. |
| `saadet` | Saadet Hanım | eskisehir, lise, docentlik | Cevdet'in annesi. Ciltli ansiklopedi takımını taksitle almıştır; ciltlerin sırasını bozanı affetmez. |
| `hayriye` | Hayriye Hanım | eskisehir, lise | Mahalle kütüphanesinin görevlisi. Herkesin adını ve geciken her kitabı ezbere bilir. |
| `tuncay` | Tuncay | lise | Dershanedeki sıra arkadaşı. Zarfı getiren kişi. Kötü değil, sadece aceleci. Lise dışında dönmez (yalnız YÖK'te bir cümlelik anma). |
| `bolum_baskani` | Bölüm Başkanı | odtu | ODTÜ Metalurji bölüm başkanı. Adı yok; unvanıyla anılır. Az övgü, çok iş verir. |
| `pike` | Mr. Pike | newcastle | Norman Pike. Bodrum laboratuvarının teknisyeni. Çayını bırakıp izler, tek kelimeyle değerlendirir ("Lovely."). |
| `sezai` | Prof. Sezai Tunalı | docentlik, sabanci | Kıdemli bir profesör. İsim eklemece teklifini yapan ve Sabancı'da karşılığını isteyen kişi. Nazik, unutmayan biri. |
| `rektor` | Kurucu Rektör | sabanci | Sabancı'daki rektör. Adı yok. Kriz toplantılarında susmayı bilen kişi. |
| `bakan` | Bakan | yok, tubitak | Adı yok. Ekranda değil, telefonda ve çay masasında var. |
| `emre` | Emre Tokgöz | docentlik (doğar), yok, rektör | Cevdet'in oğlu. 1990'larda doğar; YÖK'te üniversite çağındadır; rektörlükte İTÜ Metalurji'de doktora öğrencisidir. |

### 1.11 Teknik yazım kuralları (her yazar aynı uygular)

- **Sahne kimliği:** `<bolum>.<kisa_ad>`, küçük harf, Türkçe karakter yok, alt çizgi: `lise.cevdet_mac`. Bölüm önekleri: `eskisehir`, `lise`, `odtu`, `newcastle`, `docentlik`, `sabanci`, `yok`, `tubitak`.
- **Giriş sahnesi:** `<bolum>.giris` (`BolumHikaye.giris`).
- **Varyant grubu:** Aynı anın koşula göre değişen halleri `<taban_id>.<ek>` kimliğini taşır (`lise.cevdet_mac.sicak`). Bir seçenek ya da sahne `sonraki: '<taban_id>'` gösterir; motor önce o tabanın varyantlarını **dosyadaki sırayla** dener, koşulu sağlanan ilk varyantı gösterir; hiçbiri sağlanmazsa koşulsuz taban sahneyi gösterir. Bu yüzden: (1) taban sahne **koşulsuzdur** ve "en kötü / en soğuk" hali anlatır, (2) varyantlar en dar koşuldan en genişe sıralanır. `Kosul.tanidik` yalnız "en az" bildiği için "soğuk" hal her zaman tabandır. *(Kurucuya not: motor bu kuralı uygulamalı. Uygulamazsa tek değişiklik, varyant seçiminin başka bir biçimde yazılmasıdır; kimlikler aynı kalır.)*
- **Kapanışa geçiş:** Omurganın son sahnesi `sonraki: '@kapanis'` taşır. Motor `BolumHikaye.kapanis` listesinden koşulu sağlanan ilkini seçer. Listenin **son elemanı koşulsuz** `<bolum>.kapanis_varsayilan` olur. Kapanış sahneleri `cikis: true` taşır ve seçeneksizdir.
- **Kapanış kimlikleri:** `<bolum>.kapanis_<ek>`. Koleksiyon ("Hayat defteri") bunları sayar.
- **Sınav kimlikleri** bu defterde sabittir (4.4) ve hayat boyunca `yol.kademe`'de durur. Sonraki bölümler sınav sonucunu bayrakla değil **`kosul.kademe`** ile okur: `{ sinav: 'lise.sinav', kademe: ['parlak'] }`.
- **Tanışma:** Her tanıdık, bölümünün **omurgasında** (her yolda görülen) bir sahnede tanışılır. Tanışma sahnesinin **her seçeneği** `etki.tanidik: { <id>: d }` taşır (d 0 olabilir). Motor tanımsız ilişkiyi 0 sayıp d ekler ve kalıcı kayda "tanışıldı" yazar. İlişki değeri motor tarafından −2…+3 aralığına kırpılır.
- **İkinci hayat sahneleri:** Her bölümde en az bir sahne ya da varyant `kosul.hayatEnAz: 2` taşır (haritalarda belirtildi). Bunlar kısa "tanıdıklık" anlarıdır; iz vermez.
- **Uygulama (karar R13, motorda varyant grubu yoktur):** Haritada `<id>.<ek>` diye yazılan kapanış dışı varyantlar **ayrı sahnedir** ve koşullu seçeneklerle açılır (kilitli seçenek arayüzde gizlidir). Kapanışa geçmek için seçenek ya da sahne bölümün **ilk** kapanış kimliğini gösterir; motor koşulu tutan ilk kapanışı seçer (`@kapanis` işareti yoktur).
- **`<bolum>.giris.tekrar` sahne değil, seçenektir:** Giriş sahnesine `kosul: { hayatEnAz: 2 }` taşıyan bir seçenek eklenir; metni haritadaki varyantın anını anlatır, sonucu o cümledir, `sonraki` girişin olağan hedefidir. Ayrı sahne en uzun yolu bir sahne uzatırdı. Doğrulayıcı için bölümün tohumlarına `{ hayat: 2 }` eklenir (`BOLUM_TOHUMLARI`). Girişin öteki seçeneği tek düz eylemdir ("Defteri aç").
- **Kademe dalı sahneleri** (sınavdan sonraki parlak / yeterli / zayıf sahneleri) seçeneksiz, düz `sonraki` sahneleri olabilir; seçenek yalnız hikâye ya da yönlendirme gerekiyorsa konur (ör. tanıdık ilişkisine bağlı sıcak veda seçeneği) ve Bilgi vermez.
- **Anılar:** Önizlemeden gelen üç sahne `ani` alanında eski anahtarlarını taşır: `odtu-dm`, `newcastle-firin`, `tubitak-makale`. Başka sahneye `ani` konmaz.
- **Ruh hâli (`ruh`):** `mutlu` (iyi haber, dostluk), `gururlu` (başarı, sınav parlak), `saskin` (beklenmedik teklif, ilk karşılaşma), `yorgun` (zayıf kademe, gece, bürokrasi). Boş bırakılırsa nötr.
- **Bilgi:** Yazar yalnız seçeneklerin `etki.bilgi` alanına 7. bölümdeki iki değerden birini yazar (`$S` ya da `$D`; `BILGI_ODUL[bolum].iz` / `.karanlik`). Sahne, sınav ve kapanış ödülleri motordan gelir (bkz. 7.4).
- Etkilerde `tl`, `sevilirlik`, `sayginlik` prologda **kullanılmaz** (rektörlüğe başlangıç izlerden hesaplanır; tasarım 7.6).

---

## 2. Tanıdıklar

Ortak kurallar:
- İlişki −2…+3. Tanışmada 0 (tanışma seçeneğine göre −1…+1).
- Bölüm başına bir tanıdığın ilişkisi **en çok ±2** değişir. İstisna: tanıdığın **tanışma bölümünde** ilişki +3'e kadar çıkabilir (motor 3'te keser).
- Geri dönüş sahneleri üç kademede yazılır: **sıcak** (≥2), **nötr** (≥0) ve taban **soğuk** (≤−1, ya da hiç ilgi görmemiş). Bazı sahnelerde bayrak varyantı sıcaktan da önce gelir (haritada belirtildi).
- Rektörlük kartları bugünkü `EventDef` biçimindedir (`channel`, `from`, `text`, `choices[].effects`: `sevilirlik`, `sayginlik`, `gelirSaniye`, `post`). Kart koşulları prolog durumunu (bayrak, ilişki, kademe, vicdan) okur; koşulların bu biçimde yazılması kurucunun işidir. Kart kimliği: `tanidik-<kisi>-<ad>`. Kart metni en çok 220 karakter.

### 2.1 `cocukluk` — Cevdet Tokgöz

- **Rol:** Mahalle arkadaşı. Usta Rıza'nın oğlu, Saadet Hanım'ın oğlu. Lise yerine sanayi meslek lisesine gider, babasının tezgâhını devralır (Tokgöz Torna → Tokgöz Hassas Torna). Yıllar sonra iş ister ya da yardım eder.
- **Tanışma:** `eskisehir.mahalle` (omurga).
- **Kişilik:** Gürültülü, cömert, sabırsız; Hasan'ın sorularına cevap vermez ama soruyu sevdiği için yanında durur. Ölçü almaz, göz kararı yapar ve çoğu zaman tutturur. Gücenir ama kin tutmaz; yalnız annesi tutar (ansiklopedi).
- **Görünüş (portre):** Kısa, iri elli, kalın kaşlı; çocukken yamalı dizli pantolon, sonra iş tulumu, yaşlılıkta yelek ve okuma gözlüğü alnında.
- **Etiket:** + "Cevdet seni unutmayacak" / − "Cevdet biraz kırıldı".
- **İlişki nasıl değişir:** Birlikte vakit geçirmek, sözünü tutmak, ansiklopediyi iade etmek, tezgâha yardım etmek **+**; maçı ekmek, ona yukarıdan bakmak, cildi "bulamamak" **−**.
- **Dönüşler:**
  | Bölüm | Sahne | Sıcak (≥2) | Nötr (≥0) | Soğuk (taban) |
  |---|---|---|---|---|
  | lise | `lise.cevdet_mac` | Elinde iki bilet var, babasından izin almış. | Maça çağırır, ısrar etmez. | Mahalle kahvesinden el sallar, çağırmaz. *Ön varyant `.ansiklopedi` (bayrak `eskisehir.ansiklopedi_iade_yok`): "Annem MA–ME'yi soruyor."* |
  | lise (zayıf kolu) | `lise.dershane_cevdet` | Tezgâhta hafta sonu iş ve çay. | Çay. | Görmezden gelir; Hasan vitrinden bakar. |
  | docentlik | `docentlik.bayram` | Kucağında bebek: "Adını Emre koyduk. O da soru soruyor." | Selamlaşma, kısa sohbet. | Dükkân kapalı, tabelada telefon numarası. *Ön varyant `.ansiklopedi`: Saadet Hanım cildi ister.* |
  | sabanci | `sabanci.cevdet` | Tezgâhı kapanıyor, bir şey istemez; Hasan iş önerebilir. | Yeğenine iş sorar. | Hasan gazetede "Tokgöz Torna: kapanış indirimi" ilanını görür. |
  | yok | `yok.torpil` (`.emre` varyantı) | Emre için yatay geçiş ricası: dostça, utanarak. | Aynı rica, resmî tonda. | (Varyant görülmez; taban sahne.) |
- **Rektörlük kartları:**
  1. `tanidik-cevdet-burs` — **koşul:** `eskisehir.ansiklopedi_iade_yok` var, `lise.cilt_iade` ve `docentlik.cilt_iade` yok. Kanal `dm`, kimden "Emre Tokgöz (Metalurji, doktora)". Metin: "Hocam merhaba, doktora bursu başvurum ektedir. Babam selam söyledi. Bir de anneannem 'MA–ME cildi hâlâ onda mı' diye sordu." Seçenekler: "Başvuru komisyona iletilsin" (sevilirlik +3) / "Cildi kargoyla gönderin" (sevilirlik +5, saygınlık −1) / "İkisi de yapılsın" (sevilirlik +6, gelirSaniye −30).
  2. `tanidik-cevdet-saat` — **koşul:** cocukluk ≥2. Kanal `inbox`, kimden "Tokgöz Hassas Torna". Metin: "Rektörlük binasındaki duvar saatinin 1970'lerden beri durduğu duyulmuştur. Tamir bedeli: bir çay. Usta Rıza'nın aletleriyle." Seçenekler: "Teklif kabul edilmiştir" (sevilirlik +4, saygınlık +1) / "İhaleye çıkılsın" (saygınlık +2, sevilirlik −1).
  3. `tanidik-cevdet-borc` — **koşul:** `yok.emre_torpil`. Kanal `dm`, kimden "Emre Tokgöz". Metin: "Hocam, yıllar önceki yatay geçişimi yeni öğrendim. Babam size borçlu olduğumuzu söylüyor. Ben borçlu kalmak istemiyorum; başvurumu normal sıradan değerlendirir misiniz?" Seçenekler: "Normal sıradan değerlendirilsin" (saygınlık +4) / "Gerek yok, kabul edildi" (sevilirlik +2, saygınlık −3, post: rektor/olumsuz).

### 2.2 `ogretmen` — Nevzat Durusoy (Nevzat Bey)

- **Rol:** Lisede fizik öğretmeni. Hasan'a üniversite kitaplarını verir, mektuplaşır, referans olur. Hasan rektör olduğunda seksenine yaklaşmıştır; emekli, hâlâ el yazısıyla mektup yazar.
- **Tanışma:** `lise.fizik_dersi` (omurga).
- **Kişilik:** Kuru mizah, uzun sessizlikler, tebeşir tozu. Övgüsü tek kelimedir ("Doğru."). Hesap cetvelini hiç bırakmaz. Öğrencilerinin hatasını değil, vazgeçişini affetmez.
- **Görünüş:** İnce, uzun, gri yelek, gözlük ipliği; yaşlılıkta aynı yelek, daha bol.
- **Etiket:** + "Nevzat Bey seni hatırlayacak" / − "Nevzat Bey bunu not etti".
- **İlişki nasıl değişir:** Soru sormak, şartı kabul etmek, mektuplara cevap vermek, zarfı ona götürmek, törene gitmek **+**; kitapları reddetmek **−**. Kısa cevap ya da çiçek göndermek 0'dır. Pasif ceza yoktur: soğuk ilişkide mektup gelmez, ama gelmemesi ilişkiyi ayrıca düşürmez.
- **Dönüşler:**
  | Bölüm | Sahne | Sıcak (≥2) | Nötr (≥0) | Soğuk |
  |---|---|---|---|---|
  | lise | `lise.veda_ogretmen` | Hesap cetvelini hediye eder. | El sıkışma, "Doğru." | Sınıf listesinde Hasan'ın adını bir an arar. |
  | lise (zayıf kolu) | `lise.dershane_mektup` | Dershaneye çözümlü bir problem yollar. | Kısa not: "Bir yıl kısa sürer." | Mektup yok. |
  | odtu | `odtu.mektup_nevzat` | Bir fizik bulmacası içeren mektup. | Kartpostal. | Posta kutusu boş. |
  | odtu | `odtu.ingilizce` (seçenek) | "Mektup iste" seçeneği açık (≥2). | Kilitli. | Kilitli. |
  | newcastle | `newcastle.mektup_nevzat` | "Seramik nedir, bir paragrafta anlat." | Bayram kartı. | Hiçbir şey; Hasan fark eder. |
  | docentlik | `docentlik.nevzat_emekli` | Emeklilik töreni daveti. (Yalnız ≥2'de görülür.) | — | — |
  | yok | `yok.nevzat` | "Yönetmeliğini okudum. Fizik daha kolaydı." (Yalnız ≥2.) | — | — |
- **Rektörlük kartları:**
  1. `tanidik-nevzat-mektup` — **koşul:** ogretmen ≥2. Kanal `inbox`, kimden "Özel (el yazısı)". Metin: "Rektörlüğünü gazeteden öğrendim. Tebrik ederim. Hesap cetvelim hâlâ sende mi? Lazım değil, merak ettim. N. D." Seçenekler: "Cevabı elle yazacağım" (sevilirlik +3, saygınlık +1) / "Özel kalem cevaplasın" (saygınlık +1). *`lise.hesap_cetveli` yoksa son cümle: "Bir problemim var, çözersen sevinirim."*
  2. `tanidik-nevzat-okul` — **koşul:** ogretmen ≥1 ve `lise.mektup_sozu`. Kanal `inbox`, kimden "Eskişehir'de bir lise müdürlüğü". Metin: "Emekli öğretmenimiz Nevzat Durusoy'un önerisiyle fizik laboratuvarımız için malzeme desteği rica olunur. Mevcut malzeme: bir sarkaç." Seçenekler: "İTÜ fizik bölümü ile görüşülsün" (sevilirlik +4, gelirSaniye −60) / "Bağış birimine yönlendirilsin" (saygınlık +1).
  3. `tanidik-nevzat-zarf` — **koşul:** `lise.zarf_ihbar`. Kanal `inbox`, kimden "ÖSYM". Metin: "Sınav güvenliği üzerine bir panelde konuşmanız rica olunur. Davette, 1970'lerde bir zarfı öğretmenine teslim eden bir öğrenciden söz edilmektedir." Seçenekler: "Katılınacaktır" (saygınlık +4, post: rektor/olumlu) / "Bu öğrenci ben değilim" (sevilirlik +2).

### 2.3 `labArkadasi` — Kemal Ertan

- **Rol:** ODTÜ'de sıra ve laboratuvar arkadaşı (önizlemedeki "Sıra arkadaşı Kemal"). Mezuniyetten sonra Karabük'te bir çelik fabrikasında çalışır, 2000'lerde Demirsoy Seramik'te Ar-Ge müdürü olur, 2010'larda küçük bir malzeme şirketi kurar. Ortak makale ya da intihal hikâyesinin öbür ucu.
- **Tanışma:** `odtu.ilk_lab` (omurga).
- **Kişilik:** Pratik, güler yüzlü, defterleri dağınık ama doğru. Hocaya değil arkadaşına sorar. Haksızlığı unutmaz ama itirafı hemen affeder.
- **Görünüş:** Uzun saçlı öğrenci, sonra bıyıklı mühendis, sonra kır saçlı şirket sahibi; hep bir kalem kulağında.
- **Etiket:** + "Kemal bunu unutmayacak" / − "Kemal'in yüzü düştü".
- **İlişki nasıl değişir:** Tezgâh/fırın paylaşmak, ortak bildiri, adını öne çıkarmak, itiraf **+**; tek isimle yayın, "hocaya sor", inkâr **−**. `odtu.odev_ortakligi` ilişkiyi o anda değiştirmez (Kemal bilmez), sonra ortaya çıkar.
- **Dönüşler:**
  | Bölüm | Sahne | Varyantlar (sırayla) |
  |---|---|---|
  | newcastle | `newcastle.mektup_kemal` | `.odev` (`odtu.odev_ortakligi` ve labArkadasi ≥0): "Proje defterim sende kalmış olabilir mi?" → itiraf seçeneği. `.sicak` (≥2): Karabük'ten espirili mektup. Taban: mektup yok. |
  | docentlik | `docentlik.kemal` | `.odev` (`odtu.odev_ortakligi`, `newcastle.itiraf` yok): "Eski bir defter buldum." `.ortak` (≥2): sanayi verisiyle ortak makale önerisi. Taban: Kemal hiç aramaz; Hasan bir dergide adını görür. |
  | sabanci | `sabanci.kemal` | `.kus` (`docentlik.kemal_kus`): yemekte soğuk: "Defterimi hâlâ saklıyorum." `.sicak` (≥2): "Seni patronuma ben önerdim." Taban: davetli listesinde adı var, gelmemiş. |
  | yok | `yok.kurul_karari` | `.kemal` (`docentlik.kemal_makale` ya da `sabanci.kemal_proje`): ek bütçe Kemal'in de projesine gider → çıkar çatışması seçeneği. Taban: yalnız Hasan'ın eski projesi. |
  | tubitak | `tubitak.kemal` | `.kus` (`docentlik.kemal_kus`): başvurusuna eski defterinin fotokopisini "önceki çalışma" diye eklemiştir. `.sicak` (≥2): küçük şirketinin Ar-Ge başvurusu. Taban: başvuru yok. |
- **Rektörlük kartları:**
  1. `tanidik-kemal-teknokent` — **koşul:** labArkadasi ≥2. Kanal `inbox`, kimden "İTÜ ARI Teknokent". Metin: "Ertan Malzeme Ltd. teknokentte yer talep etmektedir. Başvuru formunun 'referans' kısmına 'Fırını sabah yedide açan kişi' yazılmıştır." Seçenekler: "Uygun görülmüştür" (gelirSaniye +240, sevilirlik +2) / "Komisyon değerlendirsin" (saygınlık +2).
  2. `tanidik-kemal-defter` — **koşul:** `odtu.odev_ortakligi`, `newcastle.itiraf` ve `docentlik.gec_itiraf` yok. Kanal `inbox`, kimden "Kemal Ertan". Metin: "Emekli oldum, eşyaları topluyorum. Eski proje defterim çıktı. Sende kalsın; sen ondan benden çok yararlandın." Seçenekler: "Özür mektubu yazılsın" (saygınlık +1, sevilirlik +2) / "Teşekkür mektubu yazılsın" (saygınlık −2).
  3. `tanidik-kemal-firin` — **koşul:** `odtu.firin_paylasim`. Kanal `dm`, kimden "Metalurji 3. sınıf öğrencisi". Metin: "Hocam laboratuvar fırını sabah yedide açılsın mı? Stajdaki şefim Kemal Bey, ODTÜ'de bunu sizin yaptığınızı söyledi." Seçenekler: "Açılsın, ben de gelirim" (sevilirlik +5, post: ders/olumlu) / "Laboratuvar sorumlusuna yazın" (saygınlık +1).

### 2.4 `danisman` — Prof. Margaret Whitfield

- **Rol:** Newcastle'da doktora danışmanı, seramik malzemeler. Sonra ortaklık, Avrupa fonu, referans. Rektörlükte emeklidir, fahri profesör.
- **Tanışma:** `newcastle.whitfield` (omurga).
- **Kişilik:** Kibar, kesin, çayına süt koyar ve bunu tartışmaz. Bir cümlesi üç anlama gelir; en kibarı genelde eleştiridir ("Interesting."). Öğrencisini herkesle tanıştırmayı sever.
- **Görünüş:** Kısa beyaz saç, tüvit ceket, boynunda okuma gözlüğü zinciri.
- **Etiket:** + "Prof. Whitfield bunu beğendi" / − "Prof. Whitfield 'Interesting' dedi".
- **İlişki nasıl değişir:** Kendi konusunu önermek, sohbet etmek, son yemek, ortak makale için kalmak **+**; konferansta kendini öne çıkarıp onu anmamak (yalnız sunum yaparsa ve sonuç cümlesinde), veri temizliği (savunmada ortaya çıkarsa: kademe zayıf + bayrak) **−**.
- **Dönüşler:**
  | Bölüm | Sahne | Sıcak (≥2) | Nötr (≥0) | Soğuk |
  |---|---|---|---|---|
  | newcastle | `newcastle.veda_whitfield` | Eski fırın kadranını hediye eder, yazacağına söz verir. | Resmî teşekkür, el sıkışma. | Sekreter aracılığıyla bir veda notu. |
  | docentlik | `docentlik.hazirlik` (seçenek) | Dosyayı okur, üç not düşer. | Kısa cevap: "Looks fine." | Cevap gelmez (seçenek yine açık, sonuç değişir). |
  | sabanci | `sabanci.whitfield` | Ortak doktora programı önerisi. | E-posta: "Dear Hasan, how is Istanbul?" | Hiçbir şey; sahne tabanı kısa. |
  | tubitak | `tubitak.ab_fonu` | Newcastle'ın yürüttüğü bir Avrupa konsorsiyumu, TÜBİTAK ortaklığı. | Fon e-postası; ek dosya açılmaz. | Aynı (taban). |
- **Rektörlük kartları:**
  1. `tanidik-whitfield-ders` — **koşul:** danisman ≥2. Kanal `takvim`, kimden "Newcastle University". Metin: "Emeritus Prof. Whitfield, öğrencisi olduğunuz yılların anısına İTÜ'de bir konuşma yapmayı önermektedir. Konu: 'Çatlaklar ve sabır'." Seçenekler: "Konferans salonu ayrılsın" (saygınlık +4, sevilirlik +2) / "Çevrimiçi yapılsın" (saygınlık +1).
  2. `tanidik-whitfield-ogrenci` — **koşul:** danisman ≥1 ve `newcastle.ortak_makale`. Kanal `inbox`, kimden "Uluslararası İlişkiler Ofisi". Metin: "Prof. Whitfield bir doktora öğrencisini değişim için önermektedir. Mektupta 'Hasan'ı bana hatırlatıyor; çok soru soruyor' denilmektedir." Seçenekler: "Kabul edilsin" (saygınlık +3) / "Kontenjan dolu" (saygınlık −1).
  3. `tanidik-whitfield-veri` — **koşul:** `newcastle.veri_temizligi`. Kanal `inbox`, kimden "Newcastle University Library". Metin: "Eski tezler dijital arşive aktarılmaktadır. Tezinizin ham veri ekinde üç ölçümün eksik olduğu görülmüştür. Ekleme yapmak ister misiniz?" Seçenekler: "Ham veri eklensin" (saygınlık +2, sevilirlik −1) / "Arşiv olduğu gibi kalsın" (saygınlık −2).

### 2.5 `rakip` — Ferit Kalaycı

- **Rol:** Aynı kuşaktan, aynı alanda (seramik tokluğu) rakip akademisyen. Doçentlikte konferansta karşılaşırlar; Hasan'ın dosyasının **adsız sert hakemi** odur (sınavdan sonra ortaya çıkar); profesörlük kadrosunda yarışırlar. YÖK'te kurulda karşıya çıkar ya da şikâyet dosyası sunar. TÜBİTAK'ta proje başvurusu yapar. Rektörlükte başka bir üniversitenin rektörüdür.
- **Tanışma:** `docentlik.ferit` (omurga).
- **Kişilik:** Titiz, alıngan, dürüst; Hasan'ın aynası. Kötü biri değildir: hakem raporu serttir ama haklıdır. Övgüyü sevmez, ciddiye alınmayı sever.
- **Görünüş:** Hasan'la aynı yaşta, takım elbise hep bir beden büyük, çantası hep dolu.
- **Etiket:** + "Ferit Kalaycı seni ciddiye aldı" / − "Ferit Kalaycı bunu unutmayacak".
- **İlişki nasıl değişir:** Ortak ölçüm, raporu ciddiye almak, ilanı haber vermek, dosyadan çekilmek, uzlaşmak **+**; kürsüde sorgulamak, kadroda yarışmak, oylamaya zorlamak, şikâyeti rafa kaldırmak **−**.
- **Dönüşler:**
  | Bölüm | Sahne | Varyantlar (sırayla) |
  |---|---|---|
  | docentlik | `docentlik.hakem_ortaya` | Hakemin Ferit olduğu öğrenilir. `.sicak` (≥1): "Raporu ciddiye aldığınız için teşekkür ederim." Taban: "Rapor kişisel değildi." (soğuk, resmî). |
  | docentlik | `docentlik.profesorluk` | `.cekisme` (`docentlik.ferit_cekisme`): kadro herkesin önünde yarışa döner. `.ortak` (`docentlik.ferit_ortak`): Ferit başka üniversitedeki ilanı Hasan'dan önce görür, haber verir. Taban: düz yarış. |
  | yok | `yok.ferit` | `.sikayet` (`sabanci.kadro_ilani_daraltma`): Ferit'in eski ilana şikâyeti masaya gelir. `.dost` (≥2): kurulda müttefik. Taban: kurulda karşıya çıkar. |
  | tubitak | `tubitak.ferit` | `.dosya_rafa` (`yok.dosya_rafa`): "Bu kez dosyamı rafa kaldırmazsınız umarım." `.sicak` (≥2): ortak başvuru. Taban: düz başvuru; çıkar çatışması seçeneği. |
- **Rektörlük kartları:**
  1. `tanidik-ferit-ortak` — **koşul:** rakip ≥2. Kanal `inbox`, kimden "Rektör Prof. Dr. Ferit Kalaycı". Metin: "Üniversitelerimiz arasında ortak bir malzeme doktora programı önerilir. Not: bu kez hakem siz olun." Seçenekler: "Protokol hazırlansın" (saygınlık +5) / "Senatoya sunulsun" (saygınlık +2, gelirSaniye +60).
  2. `tanidik-ferit-siralama` — **koşul:** rakip ≤−1. Kanal `inbox`, kimden "Kurumsal İletişim". Metin: "Prof. Kalaycı'nın üniversitesi bir sıralamada bizi bir basamak geçmiştir. Prof. Kalaycı basın bültenini 'bilginize' notuyla tarafınıza da iletmiştir." Seçenekler: "Tebrik yazısı gönderilsin" (saygınlık +2, sevilirlik +1) / "Bizim bültenimiz de hazırlansın" (saygınlık +1, post: rektor/olumsuz).
  3. `tanidik-ferit-tez` — **koşul:** `docentlik.hakem` kademesi parlak. Kanal `inbox`, kimden "Prof. Ferit Kalaycı". Metin: "Doktora öğrencimin tez jürisinde bulunmanızı rica ederim. Raporunuzun sert olmasını özellikle isterim." Seçenekler: "Jüriye girilecektir" (saygınlık +4, sevilirlik −1) / "Takvim uygun değil" (saygınlık −1).

### 2.6 `mutevelli` — Tarık Demirsoy

- **Rol:** Sanayici, Demirsoy Seramik ve Refrakter A.Ş.'nin sahibi; Sabancı'da bağışçı ve mütevelli heyetinin yeni üyesi. YÖK'e vakıf üniversitesi kuruluş dosyası getirir. TÜBİTAK'ta proje başvurusu ve "gölge hat": iyiliklerinin karşılığını sırayla ister. Rektörlükte teknokent ve holding katmanında geri döner.
- **Tanışma:** `sabanci.bagisci_yemegi` (omurga).
- **Kişilik:** Güler yüzlü, cömert, hesabı kuvvetli. Her bağışın bir defteri vardır; defteri Hasan'ınkinden düzenlidir. Kötü değildir; sadece hiçbir şeyi bedava sanmaz.
- **Görünüş:** Altmışına yakın, ipek kravat, yakasında küçük bir seramik rozet.
- **Etiket:** + "Tarık Bey bunu deftere yazdı" / − "Tarık Bey'in gülümsemesi kısaldı".
- **İlişki nasıl değişir:** Bağış istemek, sohbet etmek, ortak proje, dosyada rehberlik, destek sırası **+**; bağışı bursa yönlendirmek (0), dosyayı sıraya koymak, sırayı panel puanına bağlamak **−**.
- **Dönüşler:**
  | Bölüm | Sahne | Varyantlar |
  |---|---|---|
  | sabanci | `sabanci.bagisci_yemegi` | `.newcastle` (`newcastle.sanayi_ortagi`): "Tyneside'la çalışmışsınız; biz de onlarla çalışıyoruz." Taban: tanışma. |
  | yok | `yok.demirsoy` | `.sicak` (≥2): vakıf üniversitesi dosyası için "hızlandırma" ricası. `.notr` (≥0): dosya normal gelir, Tarık Bey bir kart iliştirmiştir. Taban: dosya kartsız gelir; Devam. |
  | tubitak | `tubitak.destek_sirasi` | `.demirsoy` (`sabanci.bagis_laboratuvar` ve mutevelli ≥2): liste Demirsoy'un projesiyle başlar; "laboratuvarı hatırlarsınız". Taban: liste adsızdır, "yukarıdan" gelir. |
- **Rektörlük kartları:**
  1. `tanidik-demirsoy-bagis` — **koşul:** mutevelli ≥2. Kanal `inbox`, kimden "Demirsoy Seramik ve Refrakter A.Ş.". Metin: "İTÜ Metalurji'ye bir fırın laboratuvarı bağışlanması teklif edilir. Laboratuvara şirketimizin adının verilmesi rica olunur; tabela ölçüleri ektedir." Seçenekler: "Kabul, ad verilsin" (gelirSaniye +300, saygınlık −1) / "Kabul, ad verilmesin" (saygınlık +3, gelirSaniye +120) / "Teşekkür, ret" (saygınlık +1).
  2. `tanidik-demirsoy-arsa` — **koşul:** `tubitak.destek_sirasi`. Kanal `takvim`, kimden "Tarık Demirsoy". Metin: "Görüşme talebi. Konu: teknokentteki boş parsel. Not: 'Sıramızı hatırlarsınız.'" Seçenekler: "Görüşülecek" (gelirSaniye +400, sevilirlik −3, post: skandal/olumsuz) / "Parsel ihaleye çıksın" (saygınlık +3).
  3. `tanidik-demirsoy-kemal` — **koşul:** `sabanci.kemal_proje`. Kanal `inbox`, kimden "Demirsoy Ar-Ge". Metin: "Kemal Ertan'ın önerisiyle İTÜ ile ortak bir refrakter laboratuvarı kurulması teklif edilir. Kemal Bey ayrıca 'fırın sabah yedide açılır' şartını eklemiştir." Seçenekler: "Protokol imzalansın" (gelirSaniye +200, saygınlık +2) / "Hukuk incelesin" (saygınlık +1).

### 2.7 `burokrat` — Selahattin Güvenç (Selahattin Bey)

- **Rol:** Ankara'da kıdemli bürokrat (YÖK döneminde bakanlıkta daire başkanı; TÜBİTAK döneminde bakanlıkta üst düzey). "Ankara koridorları" akıl hocası: doğru kapıları, doğru saatleri, doğru çay bardağını bilir. Rektörlükte emeklidir.
- **Tanışma:** `yok.selahattin` (omurga).
- **Kişilik:** Sabırlı, ölçülü, her şeyi "ilgi (a)" ile başlatır. Kimseye hayır demez; hayır demeyi başkasına bırakır. Mizahı yalnız kendi aralarında.
- **Görünüş:** Gri takım, cebinde iki kalem (biri imza, biri paraf), bıyık.
- **Etiket:** + "Selahattin Bey bir kapıyı aralık bıraktı" / − "Selahattin Bey kapıyı nazikçe kapattı".
- **İlişki nasıl değişir:** Koridor turu, ona danışmak, listeyi sessizce geri vermek **+**; kendi taslağını ilk toplantıda sunmak, listeyi reddetmek ya da kurula götürmek, şeffaflık **−**.
- **Dönüşler:**
  | Bölüm | Sahne | Sıcak (≥2) | Nötr (≥0) | Soğuk |
  |---|---|---|---|---|
  | yok | `yok.tubitak_atamasi` | "Ben söylemedim, ama TÜBİTAK…" diye önceden haber verir. | Atama resmî yazıyla gelir. | Atamayı gazeteden öğrenir. |
  | tubitak | `tubitak.bakanlik_cayi` | Bakanla çay; rektörlük konusu açılır. | Bakanlık ofisinde resmî görüşme. | Toplantı ertelenir; Devam. |
- **Rektörlük kartları:**
  1. `tanidik-selahattin-yazi` — **koşul:** burokrat ≥2. Kanal `inbox`, kimden "Bakanlık". Metin: "İlgi (a): telefon görüşmemiz. İlgi (b): ilgi (a). Ek bütçe talebiniz, ilgi (a)'da konuşulduğu üzere değerlendirmeye alınmıştır." Seçenekler: "Teşekkür yazısı gönderilsin" (gelirSaniye +180, saygınlık +2) / "Resmî yoldan gelsin" (saygınlık +3).
  2. `tanidik-selahattin-liste` — **koşul:** `yok.torpil_listesi`. Kanal `inbox`, kimden "İmzasız". Metin: "Ekte bir liste vardır. Liste resmî değildir. Resmî olmadığı için iade adresi yoktur." Seçenekler: "Listeyi okumadan imha edin" (saygınlık +3) / "Listeyi dosyalayın" (gelirSaniye +200, sevilirlik −4, post: skandal/olumsuz).
  3. `tanidik-selahattin-ders` — **koşul:** burokrat ≥1. Kanal `inbox`, kimden "Selahattin Güvenç (E. Daire Başkanı)". Metin: "Emekli oldum. İTÜ'de seçmeli bir ders vermeyi düşünüyorum: 'Kapılar ve koridorlar: kamu yönetimine giriş'." Seçenekler: "Ders açılsın" (sevilirlik +2, saygınlık +2) / "Dekanlığa yönlendirilsin" (saygınlık +1).

### 2.8 `gencArastirmaci` — Dr. Defne Yalın

- **Rol:** TÜBİTAK hakem masasındaki bor katkılı seramik kaplama projesinin yürütücüsü (önizlemedeki proje özeti onundur). Kariyerinin başında. Rektörlükte İTÜ'de öğretim üyesi ya da TÜBİTAK'ta proje yöneticisi olarak geri döner.
- **Tanışma:** `tubitak.hakem_masasi` (omurga; önizleme sahnesi).
- **Kişilik:** Hızlı, iddialı, eleştiriye önce bozulur sonra deneyi otuz numuneyle tekrarlar. Hasan'ın gençliğinin hızlı sürümü.
- **Görünüş:** Otuzlarının başında, laboratuvar önlüğünün cebinde bir paket kraker, gözlük kafada.
- **Etiket:** + "Dr. Yalın bunu hatırlayacak" / − "Dr. Yalın başka kapılara bakıyor".
- **İlişki nasıl değişir:** Revizyon (+1), ret (−1), kabul (0); fotoğrafta öne almak, ona özetleri sormak, kalmasını önermek, yönetici yapmak **+**.
- **Dönüşler:** Yalnız TÜBİTAK içinde (`tubitak.ab_fonu`, `tubitak.defne`, `tubitak.hazirlik`) ve rektörlükte.
- **Rektörlük kartları:**
  1. `tanidik-defne-donus` — **koşul:** `tubitak.defne_gitti`. Kanal `inbox`, kimden "Metalurji ve Malzeme Mühendisliği Bölümü". Metin: "Yurt dışından dönen Dr. Defne Yalın öğretim üyeliğine başvurmuştur. Ön yazısında 'kapı açık bırakılmıştı' ifadesi geçmektedir." Seçenekler: "Kadro açılsın" (saygınlık +4, gelirSaniye +120) / "İlan dönemini beklesin" (saygınlık +1).
  2. `tanidik-defne-lab` — **koşul:** `tubitak.defne_kaldi` ve gencArastirmaci ≥2. Kanal `dm`, kimden "Defne Hoca'nın öğrencileri". Metin: "Hocam, Defne Hoca'nın laboratuvarı iki oda, biz on dört kişiyiz. Kraker stokumuz yeterli, oda yetmiyor." Seçenekler: "Boş derslik laboratuvara verilsin" (sevilirlik +6, gelirSaniye −30, post: ders/olumlu) / "Dekanlık baksın" (sevilirlik −2).
  3. `tanidik-defne-bor` — **koşul:** `tubitak.revizyon`. Kanal `takvim`, kimden "Dr. Defne Yalın". Metin: "Bor katkılı kaplamanın ilk üretim hattı açılıyor. Yüzde 300 değil, yüzde 140. Yine de açılışta sizi görmek isterim." Seçenekler: "Açılışa gidilecek" (saygınlık +3, sevilirlik +3) / "Tebrik çiçeği gönderilsin" (sevilirlik +1).

### 2.9 Tanıdık–bölüm matrisi (özet)

| | eskisehir | lise | odtu | newcastle | docentlik | sabanci | yok | tubitak |
|---|---|---|---|---|---|---|---|---|
| cocukluk | **tanışma** | mac, dershane | — | — | bayram | cevdet | torpil.emre | — |
| ogretmen | — | **tanışma**, veda | mektup, ingilizce | mektup | emekli | — | nevzat | — |
| labArkadasi | — | — | **tanışma**, gece, proje | mektup | kemal | kemal | kurul.kemal | kemal |
| danisman | — | — | — | **tanışma**, veda | hazırlık | whitfield | — | ab_fonu |
| rakip | — | — | — | — | **tanışma**, hakem, kadro | — | ferit | ferit |
| mutevelli | — | — | — | — | — | **tanışma** | demirsoy | destek_sirasi |
| burokrat | — | — | — | — | — | — | **tanışma**, atama | bakanlık çayı |
| gencArastirmaci | — | — | — | — | — | — | — | **tanışma**, ab_fonu, defne |

---

## 3. Bayrak sözlüğü

### 3.0 Kurallar

- Biçim: `<bolum>.<olay>`, küçük harf, alt çizgi. Bayrak geri alınmaz; "sonradan düzeldi" durumu ayrı bir bayrakla tutulur (`lise.cilt_iade` gibi).
- Bu listede olmayan, yalnız kendi bölümünde okunan bir bayrak gerekiyorsa yazar `<bolum>.yerel_<olay>` biçiminde kurabilir; başka bölüm onu okuyamaz.
- **Hazırlık bayrağı:** Her bölümde sınav öncesi disiplin seçeneği `<bolum>.hazirlik` kurar (4.3).
- Sınav sonuçları bayrak değildir; `kosul.kademe` ile okunur (1.11).
- "Okuyan" sütunundaki **R** rektörlük demektir (tanıdık kartı ya da Nurten Hanım cümlesi).

### 3.1 eskisehir

| Bayrak | Kuran (sahne, seçenek) | Okuyan | Ne değişir |
|---|---|---|---|
| `eskisehir.porsuk` | `eskisehir.mahalle` — Porsuk'a git | lise | `lise.cevdet_mac.sicak` ilk sayfası Porsuk'taki kurbağa avını anar. |
| `eskisehir.kutuphane_karti` | `eskisehir.mahalle` — Kütüphaneye git | lise, yok | `lise.dershane`: "Kütüphanede çalış" seçeneğinin sonucu Hayriye Hanım'ın arka odayı açmasıdır (sonuç cümlesi değişir). `yok.hazirlik` sayfa varyantı: Hasan arşiv odasında "Hayriye Hanım burada olsaydı" diye düşünür. |
| `eskisehir.torna_ustasi` | `eskisehir.mahalle` — Usta Rıza'nın tezgâhına git | lise, odtu, sabanci | `lise.tercih`: "Metalin soğumasını hatırla" seçeneği açılır. `odtu.isil_islem` öncesi sayfa: Usta Rıza'nın su kovası anılır. `sabanci.cevdet.sicak`: "Usta Rıza'yı ziyaret et" seçeneği açılır. |
| `eskisehir.ansiklopedi_iade` | `eskisehir.ansiklopedi` — İade et / Özetini yaz | lise | `lise.cevdet_mac` taban ve nötr varyantta Saadet Hanım'ın selamı gelir (sayfa cümlesi). |
| `eskisehir.ansiklopedi_iade_yok` | `eskisehir.ansiklopedi` — Bir hafta daha tut | lise, docentlik, R | `lise.cevdet_mac.ansiklopedi` varyantı; `lise.tercih`: "M cildini hatırla" seçeneği; `docentlik.bayram.ansiklopedi`; R: `tanidik-cevdet-burs`, Nurten cümlesi N3. |
| `eskisehir.ansiklopedi_ozet` | `eskisehir.ansiklopedi` — Özetini yaz, iade et | lise | `lise.fizik_dersi` sayfa varyantı: Nevzat Bey "Özet çıkarmayı kim öğretti?" diye sorar. |
| `eskisehir.karne_duzeltme` | `eskisehir.karne` — Kalemle 4'ü 9 yap (karanlık) | lise, newcastle | `lise.zarf` ilk sayfa varyantı: "Hasan kalemle neler yapılabileceğini bilir." `newcastle.veri` sayfa varyantı: aynı cümlenin yetişkin hali. `eskisehir.kapanis_golge`. |
| `eskisehir.karne_durust` | `eskisehir.karne` — Karneyi olduğu gibi göster | eskisehir | `eskisehir.piyango` görülür (babası planı yapar, bileti alır). |
| `eskisehir.ders_ortakligi` | `eskisehir.karne` — Cevdet'le çalışma sözü ver | lise | `lise.cevdet_mac` (bütün varyantlar) sayfa cümlesi: "Çalışma sözü hâlâ geçerli." ve "Cevdet'i de denemeye çağır" seçeneğinin sonucu sıcaklaşır. |
| `eskisehir.ikramiye` | `eskisehir.piyango` — her seçenek | lise | `lise.dershane`: dershane parası "çeyrek biletten" hazırdır; sayfa varyantı ve "Dershaneye yazıl" seçeneğinin sonucu. |
| `eskisehir.ikramiye_radyo` | `eskisehir.piyango` — Yeni radyo al | eskisehir | `eskisehir.radyo_bozuldu` varyantı: bozulan radyo yenisidir; ironi (yeni radyo da bozulur). |
| `eskisehir.luletasi` | `eskisehir.vedalasma.sicak` — Lületaşını defterin arasına koy | newcastle, R | `newcastle.luletasi.tas` varyantı görülür. R: Nurten cümlesi N5 (masada lületaşı). |
| `eskisehir.usta_radyo` | `eskisehir.radyo_bozuldu` — Usta Rıza'yı çağır | lise | `lise.dershane_cevdet` sayfa varyantı: Usta Rıza radyoyu sorar. |
| `eskisehir.hazirlik` | `eskisehir.radyo_bozuldu` — Parçaları deftere çiz | eskisehir | `eskisehir.radyo_sinav` ilk sayfa varyantı. |

### 3.2 lise

| Bayrak | Kuran | Okuyan | Ne değişir |
|---|---|---|---|
| `lise.mektup_sozu` | `lise.kitaplar` — Şartı sor; `lise.veda_ogretmen.sicak` | odtu, newcastle, R | `odtu.mektup_nevzat.sicak` koşulu; `newcastle.mektup_nevzat.sicak` koşulu; R: `tanidik-nevzat-okul`. |
| `lise.ogretmen_kitaplari` | `lise.kitaplar` — Şartı sor / Kitapları al | odtu | `odtu.ilk_lab` sayfa varyantı: "Kitaplardan birinin adı sınıfta okunur; Hasan onu çoktan okumuştur." |
| `lise.kitap_red` | `lise.kitaplar` — Kibarca reddet | odtu | `odtu.mektup_nevzat` taban sayfası ("Nevzat Bey'in kitapları rafta, mektubu da kalemde kaldı"). |
| `lise.hazirlik` | `lise.cevdet_mac` — Deneme çöz | lise | `lise.sinav_sabahi` varyantı. |
| `lise.mac_gitti` | `lise.cevdet_mac` — Maça git | lise, docentlik | `lise.sinav_sabahi` varyantı (sesi kısık). `docentlik.bayram.sicak`: Cevdet maçı anar. |
| `lise.cilt_iade` | `lise.cevdet_mac.ansiklopedi` — Cildi şimdi iade et | docentlik, R | `docentlik.bayram.ansiklopedi` görülmez; R: `tanidik-cevdet-burs` ve N3 görülmez. |
| `lise.dershane` | `lise.dershane` — Dershaneye yazıl | lise | `lise.dershane_yili` sayfa varyantı ("aynı dershane, aynı sıra"). |
| `lise.kutuphane` | `lise.dershane` — Kütüphanede kendin çalış | odtu | `odtu.giris` sayfa varyantı: ODTÜ kütüphanesi Hasan'a "tanıdık bir sessizlik" gibi gelir. |
| `lise.calisma_grubu` | `lise.dershane` — Çalışma grubu kur | odtu | `odtu.ilk_lab` sayfa varyantı: Kemal'le tanışmak kolaydır, "grup kurmayı bilir". |
| `lise.zarf_acildi` | `lise.zarf` — Zarfı aç (karanlık) | lise, yok, R | `lise.sinav`: zarftaki üç soru işaretli gelir (ikisi doğru çıkar, biri sahte). `lise.kapanis_golge`. `yok.mevzuat` öncesi sayfa: sınav güvenliği maddesi Hasan'a "tanıdık" gelir. R: Gölge cümlesi. |
| `lise.zarf_iade` | `lise.zarf` — Zarfı açmadan geri ver | yok | `yok.torpil`: liste geldiğinde ilk sayfa "Hasan zarfları açmadan geri vermeyi bilir" der. |
| `lise.zarf_ihbar` | `lise.zarf` — Zarfı Nevzat Bey'e götür | yok, R | `yok.torpil`: "Listeyi kurul gündemine al" seçeneğinin disiplin koşulu 5 yerine 3 olur (iki ayrı seçenek yazılır: biri `disiplin≥5`, biri `bayrak lise.zarf_ihbar` + `disiplin≥3`). R: `tanidik-nevzat-zarf`. |
| `lise.derece` | `lise.sonuc_parlak` — her seçenek | odtu, R | `odtu.para.burs` varyantı; Nurten cümlesi N6 (öncelikli değil). |
| `lise.erken_ankara` | `lise.sonuc_parlak` — Yazı Ankara'da geçir | odtu | `odtu.giris.erken` varyantı. |
| `lise.ikinci_sinav` | `lise.dershane_yili` — her seçenek | odtu, docentlik | `odtu.giris.dershane` varyantı ("bir yıl geç ama tam vaktinde"). `docentlik.ilk_ders` sayfa varyantı: Hasan zayıf öğrenciye sabırlıdır. |
| `lise.tezgah_hafta_sonu` | `lise.dershane_cevdet` — Tezgâhta çalış | odtu, sabanci | `odtu.isil_islem` öncesi sayfa: elleri tezgâhı bilir. `sabanci.cevdet` her varyantında Cevdet bunu anar. |
| `lise.hesap_cetveli` | `lise.veda_ogretmen.sicak` — Cetveli al | yok, R | `yok.nevzat`: "Cetveli hâlâ kullan" seçeneği. R: `tanidik-nevzat-mektup` son cümlesi. |
| `lise.tercih_metal` | `lise.tercih` / `lise.tercih.cilt` — Metalin soğumasını hatırla | odtu | `odtu.bolum_baskani` sayfa varyantı: Bölüm Başkanı "neden metalurji" sorusuna verilen cevabı beğenir. |
| `lise.tercih_cilt` | `lise.tercih.cilt` — M cildini hatırla | R | Nurten cümlesi N3'ün ikinci yarısı. |
| `lise.tercih_hoca` | `lise.tercih` — Nevzat Bey'in önerisine uy | odtu | `odtu.mektup_nevzat` tüm varyantlarda ilk cümle "Doğru seçim." |
| `lise.tercih_bos` | `lise.tercih` — Kimsenin seçmediğini seç | odtu | `odtu.giris` sayfa varyantı: sınıfta yalnız on iki kişi. |

### 3.3 odtu

| Bayrak | Kuran | Okuyan | Ne değişir |
|---|---|---|---|
| `odtu.tezgah_ortak` | `odtu.ilk_lab` — Tezgâhı Kemal'le paylaş | odtu | `odtu.donem_projesi` sayfa varyantı: Kemal'in defteri hep masadadır. |
| `odtu.bolum_projesi` | `odtu.bolum_baskani` — Projeye gir | odtu, newcastle | `odtu.ingilizce`: "Bölüm Başkanından mektup iste" açılır. `newcastle.whitfield` sayfa varyantı. |
| `odtu.kemal_onerildi` | `odtu.bolum_baskani` — Kemal'i öner | sabanci | `sabanci.kemal.sicak` sayfası: "Bir zamanlar sen beni önermiştin." |
| `odtu.vakif_bursu` | `odtu.para.burs`, `odtu.para.burs2` — her seçenek | sabanci | `sabanci.bagisci_yemegi` sayfa varyantı: Porsuk Eğitim Vakfı da masadadır; "Bağışı bursa yönlendir" seçeneğinin sonucu sıcaklaşır. |
| `odtu.kantin_isi` | `odtu.para` — Kantinde akşam işi | sabanci, R | `sabanci.kriz_zayif` sonuç cümlesi: "Kantin tarafını bilir." R: Nurten cümlesi N8. |
| `odtu.ozel_ders` | `odtu.para` — Özel ders ver | docentlik | `docentlik.ilk_ders` sayfa varyantı: anlatmayı paraya çevirmiştir; anlatmayı bilir. |
| `odtu.firin_paylasim` | `odtu.gece_mesaji` — Sabah yedide ben açarım | newcastle, docentlik, R | `newcastle.mektup_kemal.sicak` hatırlatma; `docentlik.kemal.ortak` sayfası; R: `tanidik-kemal-firin`. |
| `odtu.hocaya_sor` | `odtu.gece_mesaji` — Bilmiyorum, hocaya sor | docentlik | `docentlik.ilk_ders` sayfa varyantı: Gece yarısı bir öğrenci "fırın boş mu" diye arar; Hasan döngüyü tanır. |
| `odtu.odev_ortakligi` | `odtu.donem_projesi` — Kemal'in defterinden esinlen (karanlık) | newcastle, docentlik, sabanci, tubitak, R | `newcastle.mektup_kemal.odev`; `docentlik.kemal.odev`; `odtu.kapanis_golge`; zincir: `docentlik.kemal_kus` → `sabanci.kemal.kus` → `tubitak.kemal.kus`; R: `tanidik-kemal-defter`. |
| `odtu.ortak_proje` | `odtu.donem_projesi` — Kemal'e ortak proje öner | docentlik | `docentlik.kemal.ortak` koşulunun alternatifi (bkz. harita: iki ayrı `.ortak` varyantı). |
| `odtu.ilk_yayin` | `odtu.isil_parlak` — her seçenek | newcastle | `newcastle.whitfield` sayfa varyantı: Whitfield bildiriyi okumuştur. |
| `odtu.tek_isim` | `odtu.isil_parlak` — Bildiriyi tek isimle yaz | docentlik | `docentlik.kemal` taban sayfası: "Kemal o bildiriyi hâlâ hatırlar." |
| `odtu.ortak_bildiri` | `odtu.isil_parlak` — Kemal'i ikinci yazar yap | docentlik | `docentlik.kemal.ortak` koşulu. |
| `odtu.catlak_merak` | `odtu.isil_zayif` — Çatlağı mikroskopta incele | newcastle | `newcastle.giris` sayfa varyantı ("Hasan çatlakları kişisel algılamamaya karar verir" cümlesi burada kazanılır); `newcastle.whitfield`: "Kendi konunu öner" sonucu çatlaklardır. |
| `odtu.tekrar_deney` | `odtu.isil_zayif` — Deneyi tekrar iste | newcastle | `newcastle.atesleme` öncesi sayfa: "İkinci denemeyi sever." |
| `odtu.ingilizce_kursu` | `odtu.ingilizce` — Akşam İngilizce kursuna yazıl | newcastle | `newcastle.giris.ingilizce` varyantı; `newcastle.savunma`: (kurucuya) İngilizce terim sorularında süre +2 sn. |
| `odtu.baskan_mektubu` | `odtu.ingilizce` — Bölüm Başkanından mektup iste | newcastle | `newcastle.whitfield` sayfa varyantı: mektup "kısa ve ağır" bulunur; danisman +1 (seçenek değil, varyant sahnenin tek seçeneğinde). |
| `odtu.nevzat_referans` | `odtu.ingilizce` — Nevzat Bey'den mektup iste | newcastle | `newcastle.whitfield` sayfa varyantı: "Bir lise öğretmeninden referans? Interesting." |
| `odtu.hazirlik` | `odtu.hazirlik` — Söndürme eğrilerini çalış | odtu | `odtu.isil_islem` ilk sayfa varyantı. |

### 3.4 newcastle

| Bayrak | Kuran | Okuyan | Ne değişir |
|---|---|---|---|
| `newcastle.kendi_konusu` | `newcastle.whitfield` — Kendi konunu öner | docentlik | `docentlik.ferit` sayfa varyantı: Ferit'in konusu Hasan'ınkine çok yakındır. |
| `newcastle.verilen_konu` | `newcastle.whitfield` — Önerilen konuyu not al | docentlik | `docentlik.hakem` öncesi sayfa: hakem "konu özgün değil" der; ironi. |
| `newcastle.konferans_sunumu` | `newcastle.kol.konferans` — Sunumu sen yap | docentlik, tubitak | `docentlik.ferit` sayfa varyantı: "Birmingham'daki sunumunuzu dinlemiştim." `tubitak.ab_fonu.sicak` sayfası. |
| `newcastle.konferans_ag` | `newcastle.kol.konferans` — Salondakilerle tanış | sabanci | `sabanci.whitfield.ag` varyantı (danisman düşük olsa bile bir e-posta gelir). |
| `newcastle.pike_dostlugu` | `newcastle.kol` — Pike'la çay iç; ayrıca `newcastle.luletasi.tas`, `newcastle.savunma_zayif`, `newcastle.veda_whitfield.sicak` | newcastle, R | `newcastle.hazirlik` sayfası; `newcastle.kapanis_lovely`; R: Nurten N9 ("Çayınız hazır; sütlü"). |
| `newcastle.tek_basina` | `newcastle.kol` — Ölçümleri tek başına sürdür | newcastle | `newcastle.veri` ek sayfa (yalnızlık baskısı). |
| `newcastle.sanayi_ortagi` | `newcastle.sanayi` — Fonu kabul et | docentlik, sabanci | `docentlik.dosya.patent` varyantı; `sabanci.bagisci_yemegi.newcastle` varyantı. |
| `newcastle.bagimsiz` | `newcastle.sanayi` — Teşekkür et, reddet | docentlik | `docentlik.dosya` sayfa varyantı: "Bağımsız ama fonsuz." |
| `newcastle.sepiyolit` | `newcastle.luletasi.tas` — her seçenek | docentlik, R | `docentlik.ilk_ders` sayfa varyantı: Hasan derse lületaşıyla girer. R: N5'in ikinci cümlesi. |
| `newcastle.itiraf` | `newcastle.mektup_kemal.odev` — İtiraf et | docentlik, R | `docentlik.kemal.odev` görülmez; R: `tanidik-kemal-defter` görülmez. |
| `newcastle.gecistirdi` | `newcastle.mektup_kemal.odev` — Geçiştir | docentlik | `docentlik.kemal.odev` sayfa varyantı: "İkinci kez soruyor." |
| `newcastle.veri_temizligi` | `newcastle.veri` — Üç ölçümü grafikten çıkar (karanlık) | newcastle, docentlik, R | `newcastle.savunma`: jüri "aykırı değerleriniz nerede?" sorusunu sorar, üç cevabın üçü de zayıftır. `docentlik.hakem`: ek eşleşme "Ham veri eksik". `newcastle.kapanis_golge`. R: `tanidik-whitfield-veri`. |
| `newcastle.olcum_tekrar` | `newcastle.veri` — Ölçümleri tekrarla | docentlik | `docentlik.dosya` sayfası: "Tezdeki her nokta iki kez ölçülmüştü." |
| `newcastle.aykiri_bolum` | `newcastle.veri` — Üç noktayı ayrı tartış | newcastle, docentlik | `newcastle.savunma`: aykırı değer sorusunun en iyi cevabı vardır ve kolaydır. `docentlik.hakem_parlak` sayfası: hakem bu bölümü över. |
| `newcastle.pub_quiz` | `newcastle.hazirlik` — Pub quiz gecesine git | newcastle | `newcastle.savunma` öncesi sayfa varyantı; (kurucuya) ilk soru İngilizce bir deyim. |
| `newcastle.ortak_makale` | `newcastle.savunma_parlak` — Bir yaz daha kal | docentlik, R | `docentlik.dosya` sayfası; R: `tanidik-whitfield-ogrenci`. |
| `newcastle.major_duzeltme` | `newcastle.savunma_zayif` — her seçenek | docentlik | `docentlik.giris` sayfa varyantı: "Düzeltmeler bitti; yurda üç ay geç dönüldü." |
| `newcastle.whitfield_soz` | `newcastle.veda_whitfield.sicak` — Kadranı al | docentlik, tubitak | `docentlik.hazirlik` "Dosyayı Whitfield'e göster" sonucu sıcak; `tubitak.ab_fonu.sicak` koşulunun alternatifi. |
| `newcastle.hazirlik` | `newcastle.hazirlik` — Pike'la savunma provası yap | newcastle | `newcastle.savunma` ilk sayfa varyantı. |

### 3.5 docentlik

| Bayrak | Kuran | Okuyan | Ne değişir |
|---|---|---|---|
| `docentlik.ogrenci_adlari` | `docentlik.ilk_ders` — Öğrencilerin adını ezberle | sabanci, R | `sabanci.ilk_toplanti` sayfa varyantı: eski bir öğrencisi toplantıdadır. R: Nurten N10. |
| `docentlik.ferit_cekisme` | `docentlik.ferit` — Sonuçlarını kürsüde sorgula | docentlik, yok | `docentlik.profesorluk.cekisme`; `yok.ferit` taban sayfası daha sert. |
| `docentlik.ferit_ortak` | `docentlik.ferit` — Ortak ölçüm öner | docentlik, yok | `docentlik.profesorluk.ortak`; `yok.ferit` taban sayfası daha yumuşak. |
| `docentlik.ferit_not` | `docentlik.ferit` — Sessizce not al | docentlik | `docentlik.hakem` öncesi sayfa: Hasan Ferit'in itirazlarını önceden bilir. |
| `docentlik.kemal_makale` | `docentlik.kemal.ortak` — Kabul et | yok, R | `yok.kurul_karari.kemal`. R: `tanidik-kemal-teknokent` metnine "ortak makalemiz" ek cümlesi. |
| `docentlik.gec_itiraf` | `docentlik.kemal.odev` — Şimdi itiraf et | sabanci, R | `sabanci.kemal` `.kus` yerine nötr; R: `tanidik-kemal-defter` görülmez. |
| `docentlik.kemal_kus` | `docentlik.kemal.odev` — İnkâr et | sabanci, tubitak | `sabanci.kemal.kus`; `tubitak.kemal.kus`. |
| `docentlik.isim_eklemece` | `docentlik.isim` — Adını ekletmeyi kabul et (karanlık) | sabanci, yok | `sabanci.kadro.karsilik` varyantı (Prof. Tunalı karşılığını ister). `yok.torpil` sayfası: "Liste, bir yazar listesine benzer." `docentlik.kapanis_golge`. |
| `docentlik.isim_red` | `docentlik.isim` — Teşekkür et, reddet | sabanci | `sabanci.kadro` tabanında Prof. Tunalı yoktur. |
| `docentlik.katki_verdi` | `docentlik.isim` — Önce katkı ver, sonra eklen | sabanci | `sabanci.kadro` sayfası: Tunalı "ödeşmiş" sayar; karşılık istemez. |
| `docentlik.patent_geliri` | `docentlik.dosya.patent` — her seçenek | sabanci, tubitak | `sabanci.bagisci_yemegi` sayfası: Demirsoy patenti duymuştur. `tubitak.destek_sirasi` sayfası. |
| `docentlik.emre_dogdu` | `docentlik.bayram.sicak` — her seçenek | yok, R | `yok.torpil.emre` koşulu. R: Emre kartları. |
| `docentlik.cilt_iade` | `docentlik.bayram.ansiklopedi` — Cildi iade et | R | `tanidik-cevdet-burs` ve N3 görülmez. |
| `docentlik.nevzat_toren` | `docentlik.nevzat_emekli` — Törene git | yok | `yok.nevzat` sayfası: "Törende sen vardın." |
| `docentlik.kadro_yaris` | `docentlik.profesorluk` — Kadroya başvur, yarış | yok | `yok.ferit` taban: Ferit kadroyu unutmamıştır. |
| `docentlik.ferit_ilan` | `docentlik.profesorluk` — Başka ilanı Ferit'e haber ver | yok | `yok.ferit.dost` koşulunun alternatifi (rakip ≥1 ve bu bayrak). |
| `docentlik.hazirlik` | `docentlik.hazirlik` — Her eleştiriye cevap taslağı yaz | docentlik | `docentlik.hakem` ilk sayfa varyantı. |

### 3.6 sabanci

| Bayrak | Kuran | Okuyan | Ne değişir |
|---|---|---|---|
| `sabanci.ilk_soz` | `sabanci.ilk_toplanti` — İlk maddeyi sen aç | yok | `yok.selahattin` sayfası: "İlk toplantıda ilk söz" alışkanlığı; Selahattin Bey uyarır. |
| `sabanci.bagis_laboratuvar` | `sabanci.bagisci_yemegi` — Laboratuvar için bağış iste | yok, tubitak, R | `yok.demirsoy.sicak` sayfası; `tubitak.destek_sirasi.demirsoy` koşulu; `sabanci.kapanis_demirsoy`. |
| `sabanci.bagis_burs` | `sabanci.bagisci_yemegi` — Bağışı bursa yönlendir | R | Nurten N7. |
| `sabanci.kemal_proje` | `sabanci.kemal.sicak` — Ortak sanayi projesi kur | yok, R | `yok.kurul_karari.kemal`; R: `tanidik-demirsoy-kemal`. |
| `sabanci.kadro_ilani_daraltma` | `sabanci.kadro` — İlanı tek adaya göre daralt (karanlık) | yok, R | `yok.ferit.sikayet` (Ferit şikâyet eder). `sabanci.kapanis_golge`. R: Gölge. |
| `sabanci.acik_ilan` | `sabanci.kadro` — İlanı açık bırak | yok | `yok.ferit` taban: "Sabancı ilanlarınız örnek gösteriliyor" cümlesi. |
| `sabanci.juri_ilan` | `sabanci.kadro` — İlanı jüriye bırak | yok | Aynı; ayrıca `yok.mevzuat` sayfası: jüri usulü maddesi Hasan'ın önerisidir. |
| `sabanci.cevdet_atolye` | `sabanci.cevdet.sicak` — Atölyede iş öner | R | `tanidik-cevdet-saat` metninde "Tuzla'daki atölyede öğrendim" cümlesi. |
| `sabanci.yegen_telefon` | `sabanci.cevdet.notr` — Bir telefon et | yok | `yok.torpil.emre` sayfası: "Bir kez telefon edildi; ikincisi daha kolaydır." |
| `sabanci.yegen_yol` | `sabanci.cevdet.notr` — Başvuru yolunu anlat | yok | `yok.torpil.emre`: "Cevdet'e yolu anlat" seçeneğinin sonucu sıcak. |
| `sabanci.susmayi_ogrendi` | `sabanci.hazirlik` — Rektörün yanında sus, izle | yok, tubitak | `yok.ferit` taban: "Kurulda sus" seçeneği değil, sayfa: Hasan susmanın zamanını bilir. `tubitak.bakanlik_cayi` sayfası. |
| `sabanci.yonetim_kursu` | `sabanci.hazirlik` — Yönetim kursuna yazıl | yok | `yok.selahattin` sayfa varyantı: Excel tabloları. |
| `sabanci.kantin_oturumu` | `sabanci.kriz_zayif` — Öğrencilerle kantinde otur | R | Nurten N8 (aynı cümle; `odtu.kantin_isi` ile ortak). |
| `sabanci.newcastle_ortaklik` | `sabanci.whitfield.sicak` — Ortak programı imzala | tubitak | `tubitak.ab_fonu.sicak` koşulunun alternatifi. |
| `sabanci.ekibe_verdi` | `sabanci.kriz_parlak` — Övgüyü ekibe ver | yok | `yok.selahattin` sayfa varyantı: Selahattin Bey "övgüyü ekibine veren" biri olarak duymuştur; "Koridor turuna katıl" sonucu sıcaklaşır. |
| `sabanci.basin` | `sabanci.kriz_parlak` — Açıklamayı sen yap | tubitak | `tubitak.ilk_gun`: "İlk gün basın açıklaması yap" sonucu: basın onu tanır. |
| `sabanci.hemen_evet` | `sabanci.ankara_telefonu` — Hemen evet de | yok | `yok.giris` sayfa varyantı. |
| `sabanci.bir_gece` | `sabanci.ankara_telefonu` — Bir gece düşün | yok | `yok.giris` sayfa varyantı. |
| `sabanci.rektore_danisti` | `sabanci.ankara_telefonu` — Rektöre danış | yok | `yok.giris` sayfa varyantı. |
| `sabanci.hazirlik` | `sabanci.hazirlik` — Kriz senaryolarını yaz | sabanci | `sabanci.kriz` ilk sayfa varyantı. |

### 3.7 yok

| Bayrak | Kuran | Okuyan | Ne değişir |
|---|---|---|---|
| `yok.mevzuat_ustasi` | `yok.selahattin` — 2547'yi madde madde oku | tubitak, R | `tubitak.ilk_gun` sayfası; R: Nurten N11 ("Mevzuat klasörleriniz yerleştirildi"). |
| `yok.koridor` | `yok.selahattin` — Koridor turuna katıl | tubitak | `tubitak.bakanlik_cayi.notr` sayfası: "Doğru kapı." |
| `yok.cekildi` | `yok.ferit.sikayet` — Dosyadan çekil | tubitak | `tubitak.ferit` sayfası: Ferit çekilmeyi hatırlar. |
| `yok.dosya_rafa` | `yok.ferit.sikayet` — Dosyayı rafa kaldır (ek karanlık) | tubitak, R | `tubitak.ferit.dosya_rafa`; R: Gölge cümlesine katkı (vicdan). |
| `yok.ferit_ortak_onerge` | `yok.ferit.dost` — Ortak önerge ver | tubitak, R | `tubitak.ferit.sicak` sayfası; R: `tanidik-ferit-ortak` metni "ikinci ortak önergemiz". |
| `yok.uzlasma` | `yok.ferit` — Ferit'le kahve iç | tubitak | `tubitak.ferit` taban sayfası yumuşar. |
| `yok.oylama` | `yok.ferit` — Oylamaya zorla | tubitak | `tubitak.ferit` taban: "Bu kez oylama yok, panel var." |
| `yok.arsiv` | `yok.ferit` — Arşivden emsal çıkar | tubitak | `tubitak.ilk_gun`: "Bekleyen bütün dosyaları iste" sonucu: arşivci onu tanır. |
| `yok.demirsoy_sira` | `yok.demirsoy.sicak` — Dosyayı sıraya koy | tubitak | `tubitak.destek_sirasi.demirsoy` sayfası: "Bu kez sırayı biz belirledik." |
| `yok.demirsoy_rehber` | `yok.demirsoy.sicak` — Eksikleri bizzat söyle | tubitak | `tubitak.destek_sirasi.demirsoy` sayfası: "Eksiklerimizi siz söylemiştiniz; bu kez eksiğimiz yok." |
| `yok.torpil_listesi` | `yok.torpil` — Adı listeye yaz (karanlık) | tubitak, R | `tubitak.destek_sirasi` sayfası ("İkinci liste, birinciden kolaydır."). `yok.kapanis_golge`. R: `tanidik-selahattin-liste`, Gölge. |
| `yok.emre_torpil` | `yok.torpil.emre` — Emre'nin adını yaz (karanlık) | R | `tanidik-cevdet-borc`. Not: bu seçenek `yok.torpil_listesi`'ni de kurar. |
| `yok.liste_red` | `yok.torpil` — Listeyi kabul etme | tubitak | `tubitak.destek_sirasi` sayfası: "Bir kez hayır denmişti." |
| `yok.liste_gundem` | `yok.torpil` — Listeyi kurul gündemine al | tubitak, R | `tubitak.destek_sirasi`: "Listeyi kamuya aç" seçeneği hırs koşulu olmadan açılır. R: Nurten N12. |
| `yok.beyan` | `yok.kurul_karari.kemal` — Çıkar çatışmasını beyan et | tubitak | `tubitak.kemal` ve `tubitak.ferit`: "Dosyadan çekil" seçeneğinin sonucu "Alışkanlık." |
| `yok.kendi_maddesi` | `yok.hazirlik` — Taslağa kendi maddeni ekle | yok | `yok.mevzuat`: çelişkilerden biri Hasan'ın maddesidir. |
| `yok.yonetmelik_duzeltildi` | `yok.mevzuat_parlak` — her seçenek | tubitak, R | `tubitak.giris` sayfa varyantı; R: N12 alternatifi. |
| `yok.genelge` | `yok.mevzuat_zayif` — Açıklayıcı genelge yaz | tubitak | `tubitak.giris` sayfa varyantı: "81 yorumun 80'i genelgeyle birleşti." |
| `yok.selahattin_haberi` | `yok.tubitak_atamasi.sicak` — her seçenek | tubitak | `tubitak.bakanlik_cayi.sicak` sayfası. |
| `yok.hazirlik` | `yok.hazirlik` — Taslağı satır satır oku | yok | `yok.mevzuat` ilk sayfa varyantı. |

### 3.8 tubitak (yalnız rektörlük okur)

| Bayrak | Kuran | Okuyan (R) |
|---|---|---|
| `tubitak.butun_dosyalar` | `tubitak.ilk_gun` — Bekleyen bütün dosyaları iste | Nurten N2 (Merak) yerine N13 ("Rektörlüğün bütün dosyalarını masanıza koydum; istediğinizi duydum."). |
| `tubitak.basin` | `tubitak.ilk_gun` — İlk gün basın açıklaması yap | Nurten N4 (Hırs) ile aynı. |
| `tubitak.revizyon` / `tubitak.ret` / `tubitak.bor_kabul` | `tubitak.hakem_masasi` | `tanidik-defne-bor` (revizyon). |
| `tubitak.bakanlik_cayi` | `tubitak.bakanlik_cayi.sicak` — Rektörlük konusunu dinle | Nurten N14. |
| `tubitak.destek_sirasi` | `tubitak.destek_sirasi` — Destekleri listedeki sırayla dağıt (karanlık) | `tanidik-demirsoy-arsa`; Gölge. |
| `tubitak.panel_puani` / `tubitak.seffaflik` | `tubitak.destek_sirasi` | `tanidik-demirsoy-bagis` metni ("panel puanınızla" ek cümlesi). |
| `tubitak.ab_fonu`, `tubitak.fotograf_on`, `tubitak.defne_on` | `tubitak.ab_fonu.sicak` | `tanidik-defne-donus`/`-lab` metinlerinde fotoğraf anılır. |
| `tubitak.defne_kaldi` / `tubitak.defne_gitti` / `tubitak.defne_yonetici` | `tubitak.defne` | Defne kartları. |
| `tubitak.hata_aciklandi` | `tubitak.butce_zayif` — Hatayı kamuya açıkla | Nurten N15. |
| `tubitak.hazirlik` | `tubitak.hazirlik` | (bölüm içi) `tubitak.butce` ilk sayfası. |

---

## 4. İz ekonomisi

### 4.1 Hedef ve yapı

- İzler 0'dan başlar. **Bir seçenek bir ize en çok +1** verir (karanlık seçenek: hırs +1 ve vicdan −1).
- Her bölümde, her yolda **üç iz kapısı** (K1, K2, K3) vardır. K3 her zaman sınav öncesi **hazırlık kapısıdır**. Ayrıca her bölümde bir **karanlık kapı** vardır.
- Her bölümde iz kapılarında toplam **6 iz yuvası** bulunur: bölümün **iki ev izi** ikişer yuva, öteki iki iz birer yuva. Kalan seçenekler **tanıdık/bayrak seçenekleridir** (iz vermez, ilişki ya da hikâye verir).
- Böylece bir iz için **teorik en çok 12** (4 ev bölümü × 2 + 4 bölüm × 1). Odaklı oyuncu dallar ve kilitler yüzünden tipik olarak **9–10**'a varır. Hep iz seçen dengeli oyuncu bölüm başına 3, toplam ~24 puan dağıtır; tanıdık seçeneklerini de seçen tipik dengeli oyuncu **4–5 / iz**'de kalır.
- Karanlık kapı iz kapısı değildir: dürüst seçenekleri iz vermez, karanlık seçenek **hırs +1** verir. Bu yüzden hırs, karanlık yolu seçenler için ek olarak +8'e kadar çıkabilir. Bu bilinçli bir tasarımdır: kestirme hırsı besler, Gölge hayaletini doğurur.
- Sınav kademesi iz vermez. Kademe dallarındaki seçimler iz vermez (yalnız bayrak/tanıdık).

### 4.2 Ev izleri ve bölüm başına yuvalar

| Bölüm | Ev izleri (2'şer yuva) | Tek yuvalı izler | K1 | K2 | K3 (hazırlık) | Karanlık kapı |
|---|---|---|---|---|---|---|
| eskisehir | merak, çevre | disiplin, hırs | `eskisehir.mahalle`: çevre / merak / T | `eskisehir.ansiklopedi`: çevre / merak / T | `eskisehir.radyo_bozuldu`: disiplin / hırs / T | `eskisehir.karne` (karne düzeltmesi) |
| lise | disiplin, çevre | merak, hırs | `lise.fizik_dersi`: hırs / çevre / T | `lise.kitaplar`: disiplin / merak / T | `lise.cevdet_mac`: disiplin / çevre / T | `lise.zarf` (sızan soru kitapçığı) |
| odtu | merak, disiplin | çevre, hırs | `odtu.ilk_lab`: çevre / disiplin / merak | `odtu.bolum_baskani`: hırs / merak / T | `odtu.hazirlik`: disiplin / T | `odtu.donem_projesi` (ödev ortaklığı) |
| newcastle | merak, çevre | disiplin, hırs | `newcastle.whitfield`: merak / çevre / T | `newcastle.kol.konferans` ya da `newcastle.kol` (yalnız laboratuvar): hırs / çevre / merak | `newcastle.hazirlik`: disiplin / T / T | `newcastle.veri` (veri temizliği) |
| docentlik | hırs, disiplin | merak, çevre | `docentlik.ilk_ders`: merak / disiplin / T | `docentlik.ferit`: hırs / çevre / T | `docentlik.hazirlik`: disiplin / hırs / T | `docentlik.isim` (isim eklemece) |
| sabanci | çevre, hırs | disiplin, merak | `sabanci.ilk_toplanti`: çevre / hırs / T | `sabanci.bagisci_yemegi`: hırs / çevre / T | `sabanci.hazirlik`: disiplin / merak / T | `sabanci.kadro` (kadro ilanı) |
| yok | disiplin, hırs | çevre, merak | `yok.selahattin`: disiplin / çevre / hırs | `yok.ferit` (her varyant): merak / hırs / T | `yok.hazirlik`: disiplin / T / T | `yok.torpil` (torpil listesi) |
| tubitak | merak, hırs | disiplin, çevre | `tubitak.ilk_gun`: merak / hırs / T | `tubitak.defne`: merak / hırs / çevre | `tubitak.hazirlik`: disiplin / T | `tubitak.destek_sirasi` (destek dağıtımı) |

T = tanıdık/bayrak seçeneği (iz vermez). Seçeneklerin tam metni ve etkileri 5. bölümde.

### 4.3 Tipik yol ve birikim

| Bölüm sonu | Odaklı (tek iz) | Dengeli (her iz) | Gölge yolu (hırs, karanlıkları alan) |
|---|---|---|---|
| eskisehir | 2 | 0–1 | hırs 2, vicdan −1 |
| lise | 3–4 | 1 | hırs 3–4, vicdan −2 |
| odtu | 4–5 | 1–2 | hırs 5, vicdan −3 |
| newcastle | 5–6 | 2 | hırs 7, vicdan −4 |
| docentlik | 6–7 | 2–3 | hırs 9–10, vicdan −5 |
| sabanci | 7–8 | 3 | hırs 11–12, vicdan −6 |
| yok | 8–9 | 3–4 | hırs 13–14, vicdan −7/−8 |
| tubitak | **9–10** | **4–5** | hırs 15+, vicdan −8/−9 |

Yazarların koyduğu iz eşikleri bu tabloya uyar: bir seçeneği "odaklı oyuncuya ödül" olarak kilitlemek için **bölüm sırası n'de eşik ≈ n** (eskisehir 1, lise 2, …, tubitak 8) kullanılır; dengeli oyuncunun da açabileceği bir seçenek için **≈ n/2**.

**Kapanışlardaki iz eşikleri (sabit):**

| Bölüm | eskisehir | lise | odtu | newcastle | docentlik | sabanci | yok | tubitak |
|---|---|---|---|---|---|---|---|---|
| Ev izi kapanışı eşiği | 2 | 3 | 3 | 4 | 5 | 5 | 6 | 7 |

### 4.4 Sınav anları ve disiplin

**Disiplinin genel etkisi (kurucuya öneri, yazar için sabit kabul):** Her disiplin puanı, sınavın ana kolaylığını (süre ya da tolerans) **%6** artırır; en çok %60 (disiplin 10). Hazırlık bayrağı (`<bolum>.hazirlik`) ayrıca o sınavın **ilk sayfasını** değiştirir (yazar yazar) ve (öneri) o sınava bir kerelik **+%10** ekler. Oyuncu hazırlık yapmadığında bedeli hemen görür: hazırlık kapısındaki öteki seçenekler sınavı kolaylaştırmaz.

| Bölüm | Sınav `id` | `tur` | Önerilen parametre | Parlak / yeterli / zayıf | Disiplin neyi değiştirir | Hazırlık seçeneği (K3) | Karanlık etkisi |
|---|---|---|---|---|---|---|---|
| eskisehir | `eskisehir.radyo` | `hafiza` | Dizi 3 parçadan başlar, her turda +1, en çok 9. Parça gösterim süresi 0,8 sn. | 8–9 / 5–7 / ≤4 | Gösterim süresi uzar; disiplin ≥3 ise bir hata hakkı. | "Parçaları deftere çiz" | — |
| lise | `lise.sinav` | `cokluSecim` | 20 soru (matematik, fizik, Türkçe; gerçek cevaplı havuz), 90 sn. | ≥16 net / 10–15 / ≤9 | Süre. | "Deneme çöz" | `lise.zarf_acildi`: üç soru "tanıdık" işaretli gelir, işaretli cevap ikisinde doğru, birinde yanlıştır. |
| lise (zayıf kolu) | `lise.sinav2` | `cokluSecim` | Aynı, havuz farklı sorular. | aynı | Süre. | `lise.dershane_yili` seçenekleri (bkz. harita) | — |
| odtu | `odtu.isil_islem` | `sicaklik` | Östenitleme 850 °C, sonra doğru anda söndür. Tolerans ±40 °C, 45 sn, eğri giderek hızlanır. | ±15 ve zamanında / ±40 / dışında | Tolerans. | "Söndürme eğrilerini çalış" | — |
| newcastle | `newcastle.atesleme` (kısa) | `sicaklik` | Önizlemedeki gibi: hedef 1450 °C, tolerans ±120, 15 sn. | ±40 / ±120 / dışında | Tolerans. | — (hazırlık yok) | — |
| newcastle | `newcastle.savunma` | `savunma` | 8 jüri sorusu, 3 cevap, soru başına 10 sn; İngilizce terim içerir. | ≥7 doğru / 5–6 / ≤4 | Soru başına süre. | "Pike'la savunma provası yap" | `newcastle.veri_temizligi`: bir soru ("aykırı değerler?") üç zayıf cevapla gelir. `newcastle.aykiri_bolum`: aynı sorunun iyi cevabı vardır. |
| docentlik | `docentlik.hakem` | `eslestir` | 6 hakem eleştirisi ↔ 6 düzeltme önerisi, 60 sn. | 6/6 / 4–5 / ≤3 | Süre. | "Her eleştiriye cevap taslağı yaz" | `newcastle.veri_temizligi`: 7. eleştiri "Ham veri eksik"; tek uyan düzeltme "Ham veriyi ekle". Yanlış eşleşme sayılır. |
| sabanci | `sabanci.kriz` | `sirala` | 6 gündem maddesi, aciliyete göre sürükle-bırak, 45 sn. | 0–1 yer değişimi / 2–3 / ≥4 | Süre. | "Kriz senaryolarını yaz" | — |
| yok | `yok.mevzuat` | `mevzuat` | 12 maddelik taslak, 4 çelişki, 60 sn. | 4/4 ve ≤1 yanlış / ≥2 ve ≤2 yanlış / diğer | Süre; disiplin ≥5 ise ilk yanlış işaret cezasız. | "Taslağı satır satır oku" | `yok.kendi_maddesi` (karanlık değil): çelişkilerden biri Hasan'ın maddesi. |
| tubitak | `tubitak.butce` | `butce` | 6 proje, 100 birim bütçe; her projenin gizli kalitesi, özetlerde ipucu. | Verim ≥%85 / %60–84 / <%60 | İpucu: disiplin her 3 puanda bir özette bir ipucu daha açılır. | "Altı özeti iki kez oku" | `tubitak.destek_sirasi`: dağılımın %80'i listeye göre önceden doldurulmuş gelir, oyuncu yalnız %20'yi oynatır (kademe pratikte en çok "yeterli"). `tubitak.revizyon`: Defne'nin projesinin kalite ipucu açık. |

### 4.5 Karanlık seçimler (bölüm başına)

Hepsi: **vicdan −1, hırs +1, `etki.bilgi = $D`** (7. bölüm). Tohum: eski `HAYAT_KARARLARI.karanlik` kartları. Karanlık seçenek metni açıktır (1.3). Sonuç cümlesi düz yazılır.

| Bölüm | Sahne | Karanlık seçenek | Dürüst seçenekler (iz vermez) | Sonradan ne olur |
|---|---|---|---|---|
| eskisehir | `eskisehir.karne` | "Kalemle 4'ü 9 yap" | "Karneyi olduğu gibi göster" (→ piyango dalı) / "Cevdet'le çalışma sözü ver" (T:cocukluk+1) | Lisede zarf sahnesi ve Newcastle'da veri sahnesi bu anı yankılar. |
| lise | `lise.zarf` | "Zarfı aç" | "Zarfı açmadan geri ver" / "Zarfı Nevzat Bey'e götür" (koşul ogretmen ≥1; T:ogretmen+1) | Sınavda üç işaretli soru (biri sahte). YÖK'te sınav güvenliği maddesi. |
| odtu | `odtu.donem_projesi` | "Kemal'in defterinden esinlen" | "Projeyi baştan kendin yaz" / "Kemal'e ortak proje öner" (T:labArkadasi+1) | Kemal zinciri: Newcastle'da soru, doçentlikte defter, Sabancı'da soğukluk, TÜBİTAK'ta fotokopi, rektörlükte iade. |
| newcastle | `newcastle.veri` | "Üç ölçümü grafikten çıkar" | "Ölçümleri tekrarla" / "Üç noktayı ayrı tartış" (koşul merak ≥3) | Savunmada cevapsız soru; doçentlikte hakem; rektörlükte arşiv. |
| docentlik | `docentlik.isim` | "Adını makaleye ekletmeyi kabul et" | "Teşekkür et, reddet" / "Önce katkı ver, sonra eklen" (koşul merak ≥4) | Sabancı'da Prof. Tunalı karşılığını ister (kadro ilanı). |
| sabanci | `sabanci.kadro` | "İlanı tek adaya göre daralt" | "İlanı açık bırak" / "İlanı jüriye bırak" (koşul disiplin ≥4) | YÖK'te Ferit'in şikâyeti. |
| yok | `yok.torpil` | "Adı listeye yaz" (`.emre`'de "Emre'nin adını listeye yaz") | "Listeyi kabul etme" (T:burokrat−1) / "Listeyi kurul gündemine al" (koşul disiplin ≥5, ya da `lise.zarf_ihbar` + disiplin ≥3; T:burokrat−1) | TÜBİTAK'ta ikinci liste; rektörlükte imzasız zarf. |
| tubitak | `tubitak.destek_sirasi` | "Destekleri listedeki sırayla dağıt" | "Sırayı panel puanına bağla" (T:mutevelli−1) / "Listeyi kamuya aç" (koşul hırs ≥6 ya da `yok.liste_gundem`; T:burokrat−1) | Bütçe sınavı önceden doldurulmuş gelir; rektörlükte arsa görüşmesi. |

**Ek karanlık (yalnız bir yerde):** `yok.ferit.sikayet` — "Dosyayı rafa kaldır": vicdan −1, hırs +1, rakip −2, `etki.bilgi = $D/2`. Bu seçenek o sahnenin K2 hırs yuvasıdır (aynı sahnede ayrıca hırs veren seçenek yoktur).

**İtiraf (vicdan geri kazanımı):** Yalnız iki yerde vicdan +1 verilir: `newcastle.mektup_kemal.odev` — "İtiraf et" ve `docentlik.kemal.odev` — "Şimdi itiraf et". Başka yerde vicdan artmaz.

---

## 5. Bölüm haritaları

### 5.0 Gösterim

- **[D]** tek "Devam"lı sahne, **[S]** seçimli sahne, **[X]** sınav, **[K]** kapanış (`cikis: true`).
- **Kn** iz kapısı, **KK** karanlık kapı.
- Etki kısaltması: `+merak` (iz +1), `T:ogretmen+1` (tanıdık), `B:lise.derece` (bayrak), `V−1` (vicdan), `$S` / `$D` (Bilgi, bkz. 7).
- "→" sonraki sahne. Varyantlar dosyada **yazıldığı sırayla** denenir (1.11).
- Her harita: **giriş**, **beat'ler**, **sınav**, **tanıdık dönüşleri**, **ikinci hayat**, **kapanışlar**, **sayım**.
- Yazar beat'ler arasına yeni [D] sahneler ya da kendi bölümüne özgü varyantlar ekleyebilir; toplam yazılan 18–30, bir oyunda görülen 8–12 kalmalı.

---

### 5.1 eskisehir — "Eskişehir, 1970'ler"

Ana fikir: soru soran çocuk, defter, metal ile ilk karşılaşma. Ton: sıcak, mahalle ölçeğinde ironi. Kişiler: annesi, babası, Cevdet, Usta Rıza, Saadet Hanım, Hayriye Hanım.

**Giriş**
1. `eskisehir.giris` [D] — Defter açılır (bugünkü intro'nun genişletilmişi). → `eskisehir.mahalle`
   - `eskisehir.giris.tekrar` (hayatEnAz 2) [D] — Defterin ilk sayfası boştur, ama Hasan ne yazacağını biliyor gibidir. → `eskisehir.mahalle`

**Beat 1 — K1, Cevdet tanışma**
2. `eskisehir.mahalle` [S] kisi: cocukluk — Cevdet top peşinde Hasan'ın defterine çarpar; mahalleyi gösterir.
   - "Cevdet'le Porsuk'a kurbağa avına git" → `+cevre`, T:cocukluk+1, B:eskisehir.porsuk, $S → `eskisehir.porsuk`
   - "Kütüphaneye git, kart çıkar" → `+merak`, T:cocukluk+0, B:eskisehir.kutuphane_karti, $S → `eskisehir.kutuphane`
   - "Usta Rıza'nın tezgâhını izle" → T:cocukluk+1, B:eskisehir.torna_ustasi → `eskisehir.usta_tezgah`
3. `eskisehir.porsuk` [D] — Kurbağa yakalanmaz, bir soru yakalanır: su neden akar. → `eskisehir.ansiklopedi`
4. `eskisehir.kutuphane` [D] kisi: hayriye — Hayriye Hanım adını ezberler; gecikme cezası tablosu. → `eskisehir.ansiklopedi`
5. `eskisehir.usta_tezgah` [D] kisi: usta_riza — Kızgın metal suya girer, ses çıkarır, sertleşir. Hasan deftere "neden" yazar. → `eskisehir.ansiklopedi`

**Beat 2 — K2, ansiklopedi**
6. `eskisehir.ansiklopedi` [S] kisi: saadet — Tokgöz ailesinin taksitle alınmış ansiklopedisi; Hasan MA–ME cildini (içinde "Metal" maddesi) ödünç alır. Bir hafta geçer.
   - "Cildi zamanında iade et" → `+cevre`, T:cocukluk+1, B:eskisehir.ansiklopedi_iade, $S
   - "Bir hafta daha tut" → `+merak`, B:eskisehir.ansiklopedi_iade_yok, $S
   - "Özetini çıkar, cildi iade et" (koşul merak ≥1) → T:cocukluk+1, B:eskisehir.ansiklopedi_ozet, B:eskisehir.ansiklopedi_iade
   - Hepsi → `eskisehir.karne`

**Beat 3 — KK, karne**
7. `eskisehir.karne` [S] kisi: baba — Karne günü; matematikte 4.
   - "Kalemle 4'ü 9 yap" → V−1, `+hirs`, B:eskisehir.karne_duzeltme, $D → `eskisehir.radyo_bozuldu`
   - "Karneyi olduğu gibi göster" → B:eskisehir.karne_durust → `eskisehir.piyango`
   - "Cevdet'le çalışma sözü ver" → T:cocukluk+1, B:eskisehir.ders_ortakligi → `eskisehir.radyo_bozuldu`
8. `eskisehir.piyango` [S] kisi: baba — Babası planı deftere yazar, yolda bir çeyrek bilet alır; bilet gerçekten ikramiye çıkar (şans kartı tohumu).
   - "Yeni bir radyo alınsın de" → B:eskisehir.ikramiye, B:eskisehir.ikramiye_radyo
   - "Mahalleye lokum ısmarla" → B:eskisehir.ikramiye, T:cocukluk+1
   - "Parayı kumbaraya koy" → B:eskisehir.ikramiye
   - Hepsi → `eskisehir.radyo_bozuldu`

**Beat 4 — K3 hazırlık ve sınav**
9. `eskisehir.radyo_bozuldu` [S] — Akşam Eskişehirspor maçı var; radyo susar.
   - Varyant `eskisehir.radyo_bozuldu.yeni` (B:eskisehir.ikramiye_radyo) önce gelir: bozulan, yeni alınan radyodur. Seçenekler aynı.
   - "Sökmeden önce parçaları deftere çiz" → `+disiplin`, B:eskisehir.hazirlik, $S
   - "Hemen sök, bakarsın" → `+hirs`, $S
   - "Usta Rıza'yı çağır" → T:cocukluk+1, B:eskisehir.usta_radyo
   - Hepsi → `eskisehir.radyo_sinav`
10. `eskisehir.radyo_sinav` [X] `eskisehir.radyo` (hafiza) — İlk sayfa varyantı: B:eskisehir.hazirlik ise "Defterdeki çizim yanında." → parlak `eskisehir.radyo_parlak` / yeterli `eskisehir.radyo_yeterli` / zayıf `eskisehir.radyo_zayif`
11. `eskisehir.radyo_parlak` [D] ruh: gururlu — Radyo çalışır, bir vida artar, ses daha iyidir; babası vidayı deftere yapıştırır. → `eskisehir.vedalasma`
12. `eskisehir.radyo_yeterli` [D] — Radyo çalışır, hışırtıyla. Maçın ikinci yarısı yetişir. → `eskisehir.vedalasma`
13. `eskisehir.radyo_zayif` [S] ruh: yorgun — Radyo çalışmaz; tamirciye gidilir.
   - "Tamircinin ellerini izle" → B:eskisehir.yerel_tamirci
   - "Deftere 'neden çalışmadı' yaz" → (bayrak yok)
   - Hepsi → `eskisehir.tamirci`
14. `eskisehir.tamirci` [D] — Tamirci bir lambayı değiştirir, "Söken çocuk iyi sökmüş, takamamış" der. → `eskisehir.vedalasma`

**Tanıdık dönüşü — veda**
15. `eskisehir.vedalasma.sicak` (koşul cocukluk ≥2) [S] kisi: cocukluk — Yaz biter; Cevdet ona Odunpazarı'ndan bir lületaşı parçası verir: "Taş da malzemedir."
   - "Lületaşını defterin arasına koy" → B:eskisehir.luletasi
   - "Cevdet'e defterden bir sayfa ver" → T:cocukluk+1
   - Hepsi → `@kapanis`
16. `eskisehir.vedalasma` (taban) [D] — Cevdet sanayi meslek lisesine yazılmıştır; yollar ayrılır, mahalle aynı kalır. → `@kapanis`

**Kapanışlar** (`kapanis` sırası)
17. `eskisehir.kapanis_golge` — koşul B:eskisehir.karne_duzeltme. "Defterin son sayfasında bir 9 var. Hasan ona uzun süre bakar."
18. `eskisehir.kapanis_usta` — koşul B:eskisehir.torna_ustasi + kademe eskisehir.radyo ∈ [parlak]. Usta Rıza: "Bu çocuğun eli metale yatkın."
19. `eskisehir.kapanis_merak` — koşul merak ≥2. Bugünkü outro ("Defter doldu, yenisi alındı…").
20. `eskisehir.kapanis_cevre` — koşul çevre ≥2. Mahalle uğurlar; bakkal veresiye defterine "Hasan: soru" yazar.
21. `eskisehir.kapanis_zayif` — koşul kademe eskisehir.radyo ∈ [zayif]. "Radyo tamirden döndü. Hasan sökmeyi öğrenmişti; takmayı sonraya bıraktı."
22. `eskisehir.kapanis_varsayilan` — koşulsuz. Çocukluk biter; defter sayısı ikiye çıkar.

**Sayım:** yazılan 22; bir oyunda görülen 9–11 (giriş, mahalle, 1 dal, ansiklopedi, karne, [piyango], radyo_bozuldu, sınav, kademe, [tamirci], veda, kapanış).

---

### 5.2 lise — "Eskişehir, 1970'lerin sonu"

Ana fikir: merak bir programa, program bir sınav takvimine dönüşür. Nevzat Bey. Zarf. Sınavın gerçek bedeli: maç mı deneme mi.

**Giriş**
1. `lise.giris` [D] — Bugünkü intro'nun genişletilmişi. → `lise.fizik_dersi`

**Beat 1 — K1, Nevzat Bey tanışma**
2. `lise.fizik_dersi` [S] kisi: ogretmen — Tahtada bir soru: sarkaç neden yavaşlar. Sayfa varyantı: B:eskisehir.ansiklopedi_ozet ise Nevzat Bey "Özet çıkarmayı kim öğretti?" diye sorar.
   - "Parmak kaldır, yanlış da olsa cevapla" → `+hirs`, T:ogretmen+0, $S
   - "Teneffüste gidip sor" → `+cevre`, T:ogretmen+1, $S
   - "Sessizce deftere yaz" → T:ogretmen+0, B:lise.yerel_sessiz
   - Hepsi → `lise.kitaplar`

**Beat 2 — K2, kitaplar** (örnek sahne 1.9)
3. `lise.kitaplar` [S] kisi: ogretmen
   - "Şartı sor" → `+disiplin`, T:ogretmen+1, B:lise.mektup_sozu, B:lise.ogretmen_kitaplari, $S → `lise.kitaplar_sart`
   - "Kitapları al, teşekkür et" → `+merak`, B:lise.ogretmen_kitaplari, $S → `lise.cevdet_mac`
   - "Kibarca reddet" → T:ogretmen−1, B:lise.kitap_red → `lise.cevdet_mac`
4. `lise.kitaplar_sart` [D] — Şart: her ay bir problem çözüp getirmek. İlk problem kitabın 400. sayfasındadır. → `lise.cevdet_mac`

**Beat 3 — K3 hazırlık, Cevdet dönüşü**
5. `lise.cevdet_mac.ansiklopedi` (koşul B:eskisehir.ansiklopedi_iade_yok) [S] kisi: cocukluk — Cevdet maça çağırır: "Annem MA–ME'yi soruyor."
   - "Deneme çöz" → `+disiplin`, B:lise.hazirlik, $S
   - "Maça git" → `+cevre`, T:cocukluk+1, B:lise.mac_gitti, $S
   - "Cildi şimdi iade et" → T:cocukluk+1, B:lise.cilt_iade
6. `lise.cevdet_mac.sicak` (koşul cocukluk ≥2) [S] — Elinde iki bilet. Sayfa varyantı: B:eskisehir.porsuk ise Porsuk anılır.
   - "Deneme çöz" / "Maça git" (yukarıdaki gibi)
   - "Cevdet'i de denemeye çağır" → T:cocukluk+0, B:lise.yerel_cevdet_deneme
7. `lise.cevdet_mac` (taban) [S] — Mahalle kahvesinde maç; Cevdet el sallar. Sayfa varyantı: B:eskisehir.ansiklopedi_iade ise Saadet Hanım'ın selamı.
   - "Deneme çöz" / "Maça git" (yukarıdaki gibi)
   - "Cevdet'i de denemeye çağır" (koşul cocukluk ≥1) → T:cocukluk+0, B:lise.yerel_cevdet_deneme
   - Hepsi (5, 6, 7) → `lise.dershane`
8. `lise.dershane` [S] kisi: baba — Dershane parası. Sayfa varyantı: B:eskisehir.ikramiye ise "çeyrek biletten artan" para hazırdır.
   - "Dershaneye yazıl" → B:lise.dershane
   - "Kütüphanede kendin çalış" → B:lise.kutuphane (B:eskisehir.kutuphane_karti ise sonuç: Hayriye Hanım arka odayı açar)
   - "Bir çalışma grubu kur" → B:lise.calisma_grubu
   - Hepsi → `lise.zarf`

**Beat 4 — KK, zarf**
9. `lise.zarf` [S] kisi: tuncay — Sınavdan önceki gece Tuncay bir zarf getirir. Sayfa varyantı: B:eskisehir.karne_duzeltme.
   - "Zarfı aç" → V−1, `+hirs`, B:lise.zarf_acildi, $D
   - "Zarfı açmadan geri ver" → B:lise.zarf_iade
   - "Zarfı Nevzat Bey'e götür" (koşul ogretmen ≥1) → T:ogretmen+1, B:lise.zarf_ihbar
   - Hepsi → `lise.sinav_sabahi`

**Sınav**
10. `lise.sinav_sabahi` [D] — Sınav sabahı. Varyantlar (sırayla): `.tekrar` (hayatEnAz 2: ilk soru tanıdık gelir; hayalet işareti burada en anlamlıdır), `.hazir` (B:lise.hazirlik: eli titremez), `.mac` (B:lise.mac_gitti: sesi kısık), taban. → `lise.sinav`
11. `lise.sinav` [X] `lise.sinav` (cokluSecim) → parlak `lise.sonuc_parlak` / yeterli `lise.sonuc_yeterli` / zayıf `lise.dershane_yili`

**Kademe kolları**
12. `lise.sonuc_parlak` [S] ruh: gururlu — Adı gazetede, derece. Burs ve erken Ankara.
   - "Yazı Ankara'da geçir, hazırlığa başla" → B:lise.derece, B:lise.erken_ankara
   - "Yazı mahallede geçir" → B:lise.derece, T:cocukluk+1
   - Hepsi → `lise.tercih`
13. `lise.sonuc_yeterli` [D] — Puan yeter; tercih formu. → `lise.tercih`
14. `lise.dershane_yili` [S] ruh: yorgun — Bir yıl dershane. Sayfa varyantı: B:lise.dershane ("aynı dershane, aynı sıra").
   - "Aynı dershaneye dön" → B:lise.ikinci_sinav
   - "Bu kez evde, programla çalış" → B:lise.ikinci_sinav, B:lise.yerel_program
   - Hepsi → `lise.dershane_cevdet`
15. `lise.dershane_cevdet` [S] kisi: cocukluk — Varyantlar: `.sicak` (≥2: tezgâhta çay ve iş teklifi), taban (Hasan vitrinden bakar). Sayfa varyantı: B:eskisehir.usta_radyo.
   - "Hafta sonları tezgâhta çalış" → T:cocukluk+1, B:lise.tezgah_hafta_sonu
   - "Hafta sonu da ders çalış" → (bayrak yok)
   - Hepsi → `lise.dershane_mektup`
16. `lise.dershane_mektup` [D] kisi: ogretmen — Varyantlar: `.sicak` (≥2: çözümlü problem), `.notr` (≥0: "Bir yıl kısa sürer."), taban (mektup yok; Hasan posta kutusuna iki kez bakar). → `lise.sinav2`
17. `lise.sinav2` [X] `lise.sinav2` (cokluSecim) → parlak/yeterli `lise.tercih` / zayıf `lise.sinav2_zayif`
18. `lise.sinav2_zayif` [D] — Ek yerleştirme: Metalurji'de boş kontenjan. "Hasan kontenjanı değil, bölümü seçtiğini söyler. Kimse sormamıştır." → `lise.tercih`

**Tercih (omurga)**
19. `lise.tercih.cilt` (koşul B:eskisehir.ansiklopedi_iade_yok) [S] — Tercih formu, tek satır: ODTÜ Metalurji. Neden? Masada hâlâ MA–ME cildi durur.
   - "M cildini hatırla" → B:lise.tercih_cilt
   - "Metalin soğumasını hatırla" (koşul B:eskisehir.torna_ustasi) → B:lise.tercih_metal
   - "Kimsenin seçmediğini seç" → B:lise.tercih_bos
20. `lise.tercih` (taban) [S] — Aynı form.
   - "Metalin soğumasını hatırla" (koşul B:eskisehir.torna_ustasi) → B:lise.tercih_metal
   - "Nevzat Bey'in önerisine uy" (koşul ogretmen ≥2) → T:ogretmen+1, B:lise.tercih_hoca
   - "Kimsenin seçmediğini seç" → B:lise.tercih_bos
   - Hepsi (19, 20) → `lise.veda_ogretmen`

**Tanıdık dönüşü — veda**
21. `lise.veda_ogretmen.sicak` (≥2) [S] kisi: ogretmen — Hesap cetveli.
   - "Cetveli al, mektup sözü ver" → B:lise.hesap_cetveli, B:lise.mektup_sozu
   - "Cetveli al, teşekkür et" → B:lise.hesap_cetveli
   - Hepsi → `@kapanis`
22. `lise.veda_ogretmen.notr` (≥0) [D] — El sıkışma; "Doğru." → `@kapanis`
23. `lise.veda_ogretmen` (taban) [D] — Nevzat Bey listede adı bir an arar. → `@kapanis`

**Kapanışlar**
24. `lise.kapanis_golge` — B:lise.zarf_acildi. "Sonuçlar açıklandı. Zarftaki soruların ikisi çıkmıştı. Hasan üçüncüsünü hâlâ düşünüyor."
25. `lise.kapanis_derece` — kademe lise.sinav ∈ [parlak]. Gazetedeki küçük fotoğraf; annesi kesip bez torbaya koyar.
26. `lise.kapanis_dershane` — B:lise.ikinci_sinav. "Bir yıl geç. Hasan bunu bir gecikme değil, bir ölçüm tekrarı olarak kaydetti."
27. `lise.kapanis_disiplin` — disiplin ≥3. Program tablosunun son satırı işaretlenir.
28. `lise.kapanis_cevre` — çevre ≥3. Mahalle, otogarda uğurlar.
29. `lise.kapanis_varsayilan` — Bugünkü outro ("Sonuçlar açıklandı. Hasan, yazı tura atmadan bir bölüm seçti: Metalurji.").

**Sayım:** yazılan 29 (varyantlar dahil); görülen 9–10 (yeterli/parlak yol), 13–14 (zayıf yol, dershane kolu).

---

### 5.3 odtu — "Ankara, ODTÜ, 1980'ler"

Ana fikir: laboratuvar, fırın, sabır; Kemal; ilk bildiri; ödev ortaklığı; Newcastle'a başvuru.

**Giriş**
1. `odtu.giris` [D] — Varyantlar: `.erken` (B:lise.erken_ankara: kampüsü biliyor), `.dershane` (B:lise.ikinci_sinav: "bir yıl geç ama tam vaktinde"), taban (bugünkü intro). Sayfa varyantları: B:lise.kutuphane, B:lise.tercih_bos. → `odtu.ilk_lab`

**Beat 1 — K1, Kemal tanışma**
2. `odtu.ilk_lab` [S] kisi: labArkadasi — İlk laboratuvar; tek fırın, iki tezgâh, kırk öğrenci. Sayfa varyantları: B:lise.ogretmen_kitaplari, B:lise.calisma_grubu.
   - "Tezgâhı Kemal'le paylaş" → `+cevre`, T:labArkadasi+1, B:odtu.tezgah_ortak, $S
   - "Kendi defterini tut, her şeyi yaz" → `+disiplin`, T:labArkadasi+0, $S
   - "Teknisyene fırını sor" → `+merak`, T:labArkadasi+0, $S
   - Hepsi → `odtu.mektup_nevzat`

**Tanıdık dönüşü — Nevzat Bey**
3. `odtu.mektup_nevzat.sicak` (koşul ogretmen ≥2 ve B:lise.mektup_sozu) [S] kisi: ogretmen — Mektupta bir bulmaca. Sayfa varyantı: B:lise.tercih_hoca ("Doğru seçim.").
   - "Bulmacayı çöz, cevabı yolla" → T:ogretmen+1, B:odtu.yerel_bulmaca
   - "Kısa bir teşekkür yaz" → T:ogretmen+0
4. `odtu.mektup_nevzat.notr` (≥0) [D] — Kartpostal: Eskişehir'den bir tren fotoğrafı. 
5. `odtu.mektup_nevzat` (taban) [D] — Posta kutusu boş. "Ankara'da posta kutuları genelde boştur." Sayfa varyantı: B:lise.kitap_red.
   - Hepsi → `odtu.bolum_baskani`

**Beat 2 — K2, Bölüm Başkanı**
6. `odtu.bolum_baskani` [S] kisi: bolum_baskani — Bir proje için öğrenci aranır. Sayfa varyantı: B:lise.tercih_metal.
   - "Projeye gir, akşamları kal" → `+hirs`, B:odtu.bolum_projesi, $S
   - "Teşekkür et, ders kitabına dön" → `+merak`, $S
   - "Kemal'i öner" (koşul labArkadasi ≥1) → T:labArkadasi+1, B:odtu.kemal_onerildi
   - Hepsi → `odtu.para`

**Para**
7. `odtu.para.burs` (koşul kademe lise.sinav ∈ [parlak]) [S] — Porsuk Eğitim Vakfı, adı hiç duyulmamış, dört yıllık burs bağlar.
   - "Vakfa teşekkür mektubu yaz" → B:odtu.vakif_bursu
   - "Bursla kitap al" → B:odtu.vakif_bursu
8. `odtu.para.burs2` (koşul kademe lise.sinav2 ∈ [parlak]) [S] — Aynı vakıf, "geç gelen başarıya" bursu. Seçenekler aynı.
9. `odtu.para` (taban) [S] — Burs yok; yurt parası.
   - "Kantinde akşam işi bul" → B:odtu.kantin_isi
   - "Lise öğrencilerine özel ders ver" → B:odtu.ozel_ders
   - Hepsi → `odtu.gece_mesaji`

**Önizleme — gece mesajı** (`ani: 'odtu-dm'`)
10. `odtu.gece_mesaji` [S] kisi: labArkadasi — Önizlemedeki metin: "Hasan, yarın metalurji labında fırın boş mu?…" Seçenek metinleri önizlemedeki gibi:
   - "Sabah yedide ben açarım, numuneyi getir." → T:labArkadasi+1, B:odtu.firin_paylasim
   - "Fırın defterine bak, boş saat yaz." → (bayrak yok)
   - "Bilmiyorum, hocaya sor." → T:labArkadasi−1, B:odtu.hocaya_sor
   - Sonuç cümleleri önizlemedeki `cevap` metinleri. Hepsi → `odtu.donem_projesi`

**Beat 3 — KK, dönem projesi**
11. `odtu.donem_projesi` [S] — Dönem projesi teslimine iki gün. Sayfa varyantı: B:odtu.tezgah_ortak (Kemal'in defteri masada).
   - "Kemal'in defterinden esinlen" → V−1, `+hirs`, B:odtu.odev_ortakligi, $D
   - "Projeyi baştan kendin yaz" → (bayrak yok)
   - "Kemal'e ortak proje öner" → T:labArkadasi+1, B:odtu.ortak_proje
   - Hepsi → `odtu.hazirlik`

**Beat 4 — K3 hazırlık ve sınav**
12. `odtu.hazirlik` [S] — Isıl işlem deneyi yarın; not bunun üstünden verilecek.
   - "Söndürme eğrilerini sabaha kadar çalış" → `+disiplin`, B:odtu.hazirlik, $S
   - "Kemal'le prova yap" → T:labArkadasi+1
   - Hepsi → `odtu.isil_islem`
13. `odtu.isil_islem` [X] `odtu.isil_islem` (sicaklik) — İlk sayfa varyantları: B:odtu.hazirlik, B:eskisehir.torna_ustasi (su kovası), B:lise.tezgah_hafta_sonu. → parlak `odtu.isil_parlak` / yeterli `odtu.isil_yeterli` / zayıf `odtu.isil_zayif`
14. `odtu.isil_parlak` [S] ruh: gururlu — Sertlik ölçümü kusursuz; Bölüm Başkanı bir bildiri önerir.
   - "Bildiriyi tek isimle yaz" → T:labArkadasi−1, B:odtu.ilk_yayin, B:odtu.tek_isim
   - "Kemal'i ikinci yazar yap" → T:labArkadasi+1, B:odtu.ilk_yayin, B:odtu.ortak_bildiri
   - Hepsi → `odtu.ingilizce`
15. `odtu.isil_yeterli` [D] — Numune makul; rapor daktiloyla, iki kopya. → `odtu.ingilizce`
16. `odtu.isil_zayif` [S] ruh: yorgun — Numune çatlar.
   - "Çatlağı mikroskopta incele" → B:odtu.catlak_merak
   - "Deneyi tekrar talep et" → B:odtu.tekrar_deney
   - Hepsi → `odtu.ingilizce`

**Beat 5 — Newcastle'a başvuru**
17. `odtu.ingilizce` [S] — Mezuniyet yaklaşır; Newcastle'dan bir ilan.
   - "Akşam İngilizce kursuna yazıl" → B:odtu.ingilizce_kursu
   - "Bölüm Başkanından mektup iste" (koşul B:odtu.bolum_projesi) → B:odtu.baskan_mektubu
   - "Nevzat Bey'den mektup iste" (koşul ogretmen ≥2) → T:ogretmen+1, B:odtu.nevzat_referans
   - Hepsi → `@kapanis`

**İkinci hayat**
18. `odtu.gece_mesaji.tekrar` (hayatEnAz 2) — `odtu.gece_mesaji`'nın varyantı, **en başta**: aynı mesaj, ilk sayfada "Hasan bu mesajı bekliyor gibidir." Seçenekler ve `ani` aynı.

**Kapanışlar**
19. `odtu.kapanis_golge` — B:odtu.odev_ortakligi. "Not ortalaması yüksek. Kemal'in defteri hâlâ Hasan'ın çekmecesinde."
20. `odtu.kapanis_bildiri` — B:odtu.ortak_bildiri. "İlk bildiri iki isimle basıldı. Kemal kopyasını yurt odasının duvarına astı."
21. `odtu.kapanis_catlak` — B:odtu.catlak_merak. "Çatlak bir numune, bir doktora konusundan daha ilham verici çıktı."
22. `odtu.kapanis_merak` — merak ≥3. Laboratuvar defterinin son sayfası: "Devam." ve bir soru işareti.
23. `odtu.kapanis_disiplin` — disiplin ≥3. Fırın defteri: her saat dolu, hepsi Hasan'ın el yazısıyla.
24. `odtu.kapanis_varsayilan` — Bugünkü outro.

**Sayım:** yazılan 24 (varyantlar dahil); görülen 10–11.

---

### 5.4 newcastle — "Newcastle, 1980'lerin sonu"

Ana fikir: yağmur, çay, seramik, Whitfield, Pike; danışmanla ilişkiye göre iki kol; veri temizliği; savunma.

**Giriş**
1. `newcastle.giris` [D] — Varyantlar: `.ingilizce` (B:odtu.ingilizce_kursu), taban ("Hasan 'pardon' kelimesinin üç anlamını ilk haftada öğrenir"). Sayfa varyantı: B:odtu.catlak_merak (bugünkü "çatlakları kişisel algılamama" cümlesi). → `newcastle.whitfield`

**Beat 1 — K1, Whitfield tanışma**
2. `newcastle.whitfield` [S] kisi: danisman — Sayfa varyantları: B:odtu.ilk_yayin, B:odtu.baskan_mektubu, B:odtu.nevzat_referans, B:odtu.bolum_projesi (en çok iki varyant cümlesi birden).
   - "Kendi konunu öner" → `+merak`, T:danisman+1, B:newcastle.kendi_konusu, $S
   - "Çayı kabul et, sohbeti uzat" → `+cevre`, T:danisman+1, $S
   - "Önerilen konuyu not al" → T:danisman+0, B:newcastle.verilen_konu
   - Hepsi → `newcastle.atesleme_giris`

**Önizleme — ilk ateşleme** (`ani: 'newcastle-firin'`)
3. `newcastle.atesleme_giris` [D] kisi: pike — Önizlemedeki giriş metni. Varyantlar: `.tekrar` (hayatEnAz 2: Pike: "You've done this before, haven't you?"), `.tamir` (kademe eskisehir.radyo ∈ [parlak]: Pike termokupl tamirini Hasan'a bırakır), taban. Sayfa varyantı: B:odtu.tekrar_deney. → `newcastle.atesleme`
4. `newcastle.atesleme` [X] `newcastle.atesleme` (sicaklik, kısa) → parlak `newcastle.lovely` / yeterli, zayıf `newcastle.atesleme_catlak`
5. `newcastle.lovely` [D] ruh: gururlu — "Lovely." Hasan bunu bir şerefiye olarak kaydeder. → `newcastle.luletasi`
6. `newcastle.atesleme_catlak` [D] — Numune çatlar; Pike çay uzatır. → `newcastle.luletasi`

**Eskişehir yankısı**
7. `newcastle.luletasi.tas` (koşul B:eskisehir.luletasi) [S] — Hasan lületaşı parçasını X-ışını kırınımına sokar: sepiyolit.
   - "Deftere 'Eskişehir: sepiyolit' yaz" → B:newcastle.sepiyolit
   - "Pike'a göster" → B:newcastle.sepiyolit, B:newcastle.pike_dostlugu
8. `newcastle.luletasi` (taban) [D] — Tek sayfalık yağmur sahnesi: "Newcastle'da hava kapalıdır; bu bir haber değildir." → (hepsi) `newcastle.mektup_kemal`

**Tanıdık dönüşleri — mektuplar**
8. `newcastle.mektup_kemal.odev` (B:odtu.odev_ortakligi ve labArkadasi ≥0) [S] kisi: labArkadasi — "Proje defterim sende kalmış olabilir mi?"
   - "İtiraf et" → **vicdan +1**, T:labArkadasi+1, B:newcastle.itiraf
   - "Geçiştir" → T:labArkadasi−1, B:newcastle.gecistirdi
9. `newcastle.mektup_kemal.sicak` (≥2) [D] — Karabük'ten espirili mektup; B:odtu.firin_paylasim ise "fırın hâlâ sabah yedide açılıyor".
10. `newcastle.mektup_kemal` (taban) [D] — Mektup yok; bir fatura. → (hepsi) `newcastle.mektup_nevzat`
11. `newcastle.mektup_nevzat.sicak` (ogretmen ≥2 ve B:lise.mektup_sozu) [S] kisi: ogretmen — "Seramik nedir, bir paragrafta anlat."
   - "Paragrafı yaz, gönder" → T:ogretmen+1
   - "Tezini yolla" → T:ogretmen+0, B:newcastle.yerel_tez_yollandi
12. `newcastle.mektup_nevzat.notr` (≥0) [D] — Bayram kartı.
13. `newcastle.mektup_nevzat` (taban) [D] — Hiçbir şey. Hasan fark eder. (Bu taban, "cevapsız mektup" kuralı gereği ogretmen −1 **vermez**; ilişki zaten soğuktur.) → (hepsi) `newcastle.kol`

**Beat 2 — K2, iki kol**
14. `newcastle.kol.konferans` (koşul danisman ≥1) [S] kisi: danisman — Birmingham'da bir seramik konferansı.
   - "Sunumu sen yap" → `+hirs`, T:danisman+0, B:newcastle.konferans_sunumu, $S
   - "Salondakilerle tanış" → `+cevre`, B:newcastle.konferans_ag, $S
   - "Soruları not al" → `+merak`, $S
   - Hepsi → `newcastle.sanayi`
15. `newcastle.sanayi` [S] — Tyneside Refractories Ltd. tezi fonlamak ister. Çek sterlin.
   - "Fonu kabul et" → B:newcastle.sanayi_ortagi
   - "Teşekkür et, reddet" → B:newcastle.bagimsiz
   - Hepsi → `newcastle.veri`
16. `newcastle.kol` (taban: danisman ≤0) [S] — Bodrum laboratuvarında yalnız; veri az, kış uzun. (Kimlik `newcastle.kol`; konferans varyantı yukarıda.)
   - "Pike'la çay iç, fırını öğren" → `+cevre`, B:newcastle.pike_dostlugu, $S
   - "Literatürü baştan tara" → `+merak`, $S
   - "Ölçümleri tek başına sürdür" → `+hirs`, B:newcastle.tek_basina, $S
   - Hepsi → `newcastle.veri`

**Beat 3 — KK, veri**
17. `newcastle.veri` [S] — Üç ölçüm eğriye uymaz. Sayfa varyantları: B:eskisehir.karne_duzeltme, B:newcastle.tek_basina (ek baskı sayfası).
   - "Üç ölçümü grafikten çıkar" → V−1, `+hirs`, B:newcastle.veri_temizligi, $D
   - "Ölçümleri tekrarla" → B:newcastle.olcum_tekrar
   - "Üç noktayı tezde ayrı tartış" (koşul merak ≥3) → B:newcastle.aykiri_bolum
   - Hepsi → `newcastle.hazirlik`

**Beat 4 — K3 hazırlık ve savunma**
18. `newcastle.hazirlik` [S] — Savunmaya bir hafta. Sayfa varyantı: B:newcastle.pike_dostlugu.
   - "Pike'la savunma provası yap" → `+disiplin`, B:newcastle.hazirlik, $S
   - "Whitfield'le son akşam yemeğine git" → T:danisman+1
   - "Pub quiz gecesine git" → B:newcastle.pub_quiz
   - Hepsi → `newcastle.savunma`
19. `newcastle.savunma` [X] `newcastle.savunma` (savunma) — İlk sayfa varyantları: B:newcastle.hazirlik, B:newcastle.pub_quiz. → parlak `newcastle.savunma_parlak` / yeterli `newcastle.savunma_yeterli` / zayıf `newcastle.savunma_zayif`
20. `newcastle.savunma_parlak` [S] ruh: gururlu — Jüri ikna olur; Whitfield bir yaz daha kalmayı önerir.
   - "Bir yaz daha kal, makaleyi bitir" → T:danisman+1, B:newcastle.ortak_makale
   - "Teşekkür et, yurda dön" → (bayrak yok)
   - Hepsi → `newcastle.veda_whitfield`
21. `newcastle.savunma_yeterli` [D] — "Minor corrections." Hasan bunu bir iltifat olarak çevirir. → `newcastle.veda_whitfield`
22. `newcastle.savunma_zayif` [S] ruh: yorgun — "Major corrections." Üç ay daha bodrum katı. B:newcastle.veri_temizligi ise jürinin sorusu sayfada geçer ve T:danisman−1 seçeneklere eklenir.
   - "Düzeltmeleri gece gündüz yap" → B:newcastle.major_duzeltme
   - "Pike'tan yardım iste" → B:newcastle.major_duzeltme, B:newcastle.pike_dostlugu
   - Hepsi → `newcastle.veda_whitfield`

**Tanıdık dönüşü — veda**
23. `newcastle.veda_whitfield.sicak` (≥2) [S] kisi: danisman — Eski fırın kadranı.
   - "Kadranı al, yazacağına söz ver" → B:newcastle.whitfield_soz
   - "Kadranı Pike'a bırak" → B:newcastle.pike_dostlugu
   - Hepsi → `@kapanis`
24. `newcastle.veda_whitfield.notr` (≥0) [D] — Resmî teşekkür. → `@kapanis`
25. `newcastle.veda_whitfield` (taban) [D] — Sekreterden bir not. → `@kapanis`

**Kapanışlar**
26. `newcastle.kapanis_golge` — B:newcastle.veri_temizligi. "Tez temiz göründü. Hasan ham veri dosyasını kimsenin açmadığı bir klasöre koydu."
27. `newcastle.kapanis_lovely` — kademe newcastle.savunma ∈ [parlak] ve B:newcastle.pike_dostlugu. Pike: "Lovely." ikinci kez.
28. `newcastle.kapanis_zayif` — kademe newcastle.savunma ∈ [zayif]. "Unvan üç ay geç geldi. Geldi."
29. `newcastle.kapanis_merak` — merak ≥4. Bir seramik numunesi, çatlaksız, rafa konur; yanında soru işaretli bir etiket.
30. `newcastle.kapanis_cevre` — çevre ≥4. Pub'da veda; quiz takımı Hasan'ın adını takım adına ekler.
31. `newcastle.kapanis_varsayilan` — Bugünkü outro ("Tez savunuldu. Jüri ikna oldu, fırın da. Unvan artık Doktor.").

**Sayım:** yazılan 31; görülen 11–12.

---

### 5.5 docentlik — "Yurda dönüş, 1990'lar"

Ana fikir: ders, proje, yayın aynı anda; Ferit; hakem raporu; isim eklemece; profesörlük kadrosu. Kurum adı verilmez.

**Giriş**
1. `docentlik.giris` [D] — Varyant: `.gec` (B:newcastle.major_duzeltme: "üç ay geç dönüldü"), taban (bugünkü intro). → `docentlik.ilk_ders`

**Beat 1 — K1, ilk ders**
2. `docentlik.ilk_ders` [S] ruh: saskin — Kırk öğrenci, tepegöz, bir tebeşir. Sayfa varyantları: B:lise.ikinci_sinav, B:odtu.ozel_ders, B:odtu.hocaya_sor, B:newcastle.sepiyolit (derse lületaşıyla girer).
   - "Dersi tahtada türet" → `+merak`, $S
   - "Ders planını dakika dakika yaz" → `+disiplin`, $S
   - "Öğrencilerin adlarını ezberle" → B:docentlik.ogrenci_adlari
   - Hepsi → `docentlik.ferit`

**Beat 2 — K2, Ferit tanışma**
3. `docentlik.ferit` [S] kisi: rakip — Bir konferansta Ferit, Hasan'ınkine çok yakın tokluk sonuçları sunar. Sayfa varyantları: B:newcastle.konferans_sunumu ("Birmingham'daki sunumunuzu dinlemiştim"), B:newcastle.kendi_konusu.
   - "Sonuçlarını kürsüde sorgula" → `+hirs`, T:rakip−1, B:docentlik.ferit_cekisme, $S
   - "Ortak ölçüm öner" → `+cevre`, T:rakip+1, B:docentlik.ferit_ortak, $S
   - "Sessizce not al" → T:rakip+0, B:docentlik.ferit_not
   - Hepsi → `docentlik.kemal`

**Tanıdık dönüşü — Kemal**
4. `docentlik.kemal.odev` (B:odtu.odev_ortakligi; bayrakYok newcastle.itiraf) [S] kisi: labArkadasi — "Eski bir defter buldum." Sayfa varyantı: B:newcastle.gecistirdi ("ikinci kez soruyor").
   - "Şimdi itiraf et" → **vicdan +1**, T:labArkadasi+1, B:docentlik.gec_itiraf
   - "İnkâr et" → T:labArkadasi−2, B:docentlik.kemal_kus
5. `docentlik.kemal.ortak` (labArkadasi ≥2 ve B:odtu.ortak_bildiri) [S] — Sanayi verisiyle ortak makale.
   - "Kabul et" → T:labArkadasi+1, B:docentlik.kemal_makale
   - "Zamanım yok de" → T:labArkadasi−1
6. `docentlik.kemal.ortak2` (labArkadasi ≥2 ve B:odtu.ortak_proje) — 5 ile aynı metin ve seçenekler (iki yol aynı yere çıkar). Sayfa varyantı: B:odtu.firin_paylasim.
7. `docentlik.kemal` (taban) [D] — Kemal aramaz; Hasan bir dergide adını görür. Sayfa varyantı: B:odtu.tek_isim. → (hepsi) `docentlik.isim`

**Beat 3 — KK, isim eklemece**
8. `docentlik.isim` [S] kisi: sezai — Prof. Sezai Tunalı, bir makaleye "adınızı da ekleyelim" der.
   - "Adını makaleye ekletmeyi kabul et" → V−1, `+hirs`, B:docentlik.isim_eklemece, $D
   - "Teşekkür et, reddet" → B:docentlik.isim_red
   - "Önce katkı ver, sonra eklen" (koşul merak ≥4) → B:docentlik.katki_verdi
   - Hepsi → `docentlik.dosya`
9. `docentlik.dosya` [D] — Doçentlik dosyası kalınlaşır. Varyant: `.patent` [S] (B:newcastle.sanayi_ortagi): Tyneside eski patenti lisanslar.
   - "Geliri laboratuvara yatır" → B:docentlik.patent_geliri
   - "Bir masaüstü bilgisayar al" → B:docentlik.patent_geliri, B:docentlik.yerel_bilgisayar
   - Taban sayfa varyantları: B:newcastle.bagimsiz, B:newcastle.olcum_tekrar, B:newcastle.ortak_makale. → `docentlik.hazirlik`

**Beat 4 — K3 hazırlık ve hakem raporu**
10. `docentlik.hazirlik` [S] — Hakem raporu geldi: altı eleştiri, imzasız.
   - "Her eleştiriye cevap taslağı yaz" → `+disiplin`, B:docentlik.hazirlik, $S
   - "Dosyayı olduğu gibi gönder" → `+hirs`, $S
   - "Dosyayı Whitfield'e göster" → T:danisman+1 (sonuç cümlesi danisman ≥2 ya da B:newcastle.whitfield_soz ise sıcak, ≥0 ise "Looks fine.", değilse "Cevap gelmedi.")
   - Hepsi → `docentlik.hakem`
11. `docentlik.hakem` [X] `docentlik.hakem` (eslestir) — İlk sayfa varyantları: B:docentlik.hazirlik, B:docentlik.ferit_not, B:newcastle.verilen_konu. → parlak `docentlik.hakem_parlak` / yeterli `docentlik.hakem_yeterli` / zayıf `docentlik.hakem_zayif`
12. `docentlik.hakem_parlak` [D] ruh: gururlu — Doçentlik ilk seferde. Sayfa varyantı: B:newcastle.aykiri_bolum (hakem bu bölümü över). → `docentlik.hakem_ortaya`
13. `docentlik.hakem_yeterli` [D] — Düzeltmeyle geçer. → `docentlik.hakem_ortaya`
14. `docentlik.hakem_zayif` [S] ruh: yorgun — Dosya bir dönem geri döner.
   - "Eleştirileri tek tek uygula" → B:docentlik.yerel_tek_tek
   - "Hakemi bulmaya çalış" → B:docentlik.yerel_hakem_avi
   - Hepsi → `docentlik.ikinci_dosya`
15. `docentlik.ikinci_dosya` [D] — Bir dönem sonra dosya geçer; dosya yarım santim kalınlaşmıştır. → `docentlik.hakem_ortaya`
16. `docentlik.hakem_ortaya.sicak` (rakip ≥1) [S] kisi: rakip — Hakemin Ferit olduğu öğrenilir: "Raporu ciddiye aldığınız için teşekkür ederim."
   - "Teşekkürüne teşekkür et" → T:rakip+1
   - "Bir dahaki raporu sen yazarım de" → T:rakip+0, B:docentlik.yerel_takas
17. `docentlik.hakem_ortaya` (taban) [D] kisi: rakip — "Rapor kişisel değildi." → (hepsi) `docentlik.bayram`

**Tanıdık dönüşleri — Eskişehir ve Nevzat Bey**
18. `docentlik.bayram.ansiklopedi` (B:eskisehir.ansiklopedi_iade_yok; bayrakYok lise.cilt_iade) [S] kisi: saadet — Saadet Hanım cildi ister.
   - "Cildi iade et" → T:cocukluk+1, B:docentlik.cilt_iade
   - "Bulamadım de" → T:cocukluk−1
19. `docentlik.bayram.sicak` (cocukluk ≥2) [S] kisi: cocukluk — Kucağında bebek: "Adını Emre koyduk. O da soru soruyor." Sayfa varyantı: B:lise.mac_gitti.
   - "Emre'ye bir defter hediye et" → B:docentlik.emre_dogdu, T:cocukluk+1
   - "Cevdet'e tebrik et" → B:docentlik.emre_dogdu
20. `docentlik.bayram` (taban) [D] — Dükkân kapalı, tabelada telefon numarası. → (hepsi) `docentlik.nevzat_emekli`
21. `docentlik.nevzat_emekli.sicak` (ogretmen ≥2) [S] kisi: ogretmen — Emeklilik töreni daveti.
   - "Emeklilik törenine git" → T:ogretmen+1, B:docentlik.nevzat_toren
   - "Çiçek gönder" → T:ogretmen+0
22. `docentlik.nevzat_emekli` (taban) [D] — Bir öğretmenler odası fotoğrafı gazetede; Hasan bir yüzü tanır. → (hepsi) `docentlik.profesorluk`

**Beat 5 — profesörlük kadrosu**
23. `docentlik.profesorluk.cekisme` (B:docentlik.ferit_cekisme) [S] kisi: rakip — Kadro herkesin önünde yarışa döner.
24. `docentlik.profesorluk.ortak` (B:docentlik.ferit_ortak) [S] — Ferit başka bir ilanı önce görür, haber verir. Seçenekler: "Teşekkür et, kendi kadrona başvur" → T:rakip+1 / "Ferit'e de bir ilan bul" → T:rakip+1, B:docentlik.ferit_ilan.
25. `docentlik.profesorluk` (taban) [S] — Düz yarış.
   - (23 ve 25 için) "Kadroya başvur, yarış" → T:rakip−1, B:docentlik.kadro_yaris / "Ferit'e başka üniversitedeki ilanı haber ver" → T:rakip+1, B:docentlik.ferit_ilan
   - Hepsi → `@kapanis`

**İkinci hayat**
26. `docentlik.ilk_ders.tekrar` (hayatEnAz 2) — `docentlik.ilk_ders`'in ilk varyantı: bir öğrenci "Hocam bu soruyu daha önce sordunuz mu?" der. Seçenekler aynı.

**Kapanışlar**
27. `docentlik.kapanis_golge` — B:docentlik.isim_eklemece. "Yayın listesi bir satır uzadı. Satırın karşılığı, ileride istenecek."
28. `docentlik.kapanis_ferit_dost` — rakip ≥2. Ferit kapıdaki tabelayı ilk tebrik edendir.
29. `docentlik.kapanis_ferit` — B:docentlik.kadro_yaris. "Kadro Hasan'a çıktı. Ferit tebrik etti; tebrik resmî yazı biçimindeydi."
30. `docentlik.kapanis_hirs` — hırs ≥5. Tabela değişir; Hasan yenisini kendisi ölçer.
31. `docentlik.kapanis_disiplin` — disiplin ≥5. Dosya arşive girer; dizin sayfası kusursuzdur.
32. `docentlik.kapanis_varsayilan` — Bugünkü outro ("Profesörlük kadrosu onaylandı…").

**Sayım:** yazılan 32; görülen 11–12.

---

### 5.6 sabanci — "İstanbul, Tuzla, 2000'ler"

Ana fikir: laboratuvar yerine toplantı odası; bağışçı; kadro ilanı; kriz toplantısı; Ankara'dan telefon.

**Giriş**
1. `sabanci.giris` [D] — Bugünkü intro'nun genişletilmişi. → `sabanci.ilk_toplanti`

**Beat 1 — K1, ilk toplantı**
2. `sabanci.ilk_toplanti` [S] kisi: rektor — Cam toplantı odası, on iki kişi, bir gündem. Sayfa varyantı: B:docentlik.ogrenci_adlari (eski bir öğrencisi masada).
   - "Herkese adıyla söz ver" → `+cevre`, $S
   - "İlk maddeyi sen aç" → `+hirs`, B:sabanci.ilk_soz, $S
   - "Gündemi bir gün önce dağıt" → B:sabanci.yerel_gundem
   - Hepsi → `sabanci.bagisci_yemegi`

**Beat 2 — K2, Demirsoy tanışma**
3. `sabanci.bagisci_yemegi` [S] kisi: mutevelli — Varyant: `.newcastle` (B:newcastle.sanayi_ortagi) ilk sayfası. Sayfa varyantları: B:odtu.vakif_bursu (Porsuk Eğitim Vakfı masada), B:docentlik.patent_geliri.
   - "Laboratuvar için bağış iste" → `+hirs`, T:mutevelli+1, B:sabanci.bagis_laboratuvar, $S
   - "Sohbet et, kartını al" → `+cevre`, T:mutevelli+1, $S
   - "Bağışı bursa yönlendir" → T:mutevelli+0, B:sabanci.bagis_burs
   - Hepsi → `sabanci.kemal`

**Tanıdık dönüşü — Kemal**
4. `sabanci.kemal.kus` (B:docentlik.kemal_kus) [D] kisi: labArkadasi — Yemekte Demirsoy'un Ar-Ge müdürü olarak; soğuk: "Defterimi hâlâ saklıyorum."
5. `sabanci.kemal.sicak` (labArkadasi ≥2) [S] — "Seni patronuma ben önerdim." Sayfa varyantı: B:odtu.kemal_onerildi.
   - "Ortak sanayi projesi kur" → T:labArkadasi+1, T:mutevelli+1, B:sabanci.kemal_proje
   - "Önce üniversiteye danış" → T:labArkadasi+0
6. `sabanci.kemal` (taban) [D] — Davetli listesinde ODTÜ'den bir isim; gelmemiş. Not: B:docentlik.gec_itiraf ise `.kus` görülmez, labArkadasi'ya göre sıcak/taban. → (hepsi) `sabanci.kadro`

**Beat 3 — KK, kadro ilanı**
7. `sabanci.kadro.karsilik` (B:docentlik.isim_eklemece) [S] kisi: sezai — Prof. Tunalı'nın bir öğrencisi başvuracaktır; ilanın "biraz" daraltılması rica edilir.
8. `sabanci.kadro` (taban) [S] — İlanın şartları bir adaya göre konuşulur. Sayfa varyantları: B:docentlik.katki_verdi, B:docentlik.isim_red.
   - (7 ve 8) "İlanı tek adaya göre daralt" → V−1, `+hirs`, B:sabanci.kadro_ilani_daraltma, $D
   - "İlanı açık bırak" → B:sabanci.acik_ilan
   - "İlanı jüriye bırak" (koşul disiplin ≥4) → B:sabanci.juri_ilan
   - Hepsi → `sabanci.cevdet`

**Tanıdık dönüşü — Cevdet**
9. `sabanci.cevdet.sicak` (cocukluk ≥2) [S] kisi: cocukluk — Tezgâh kapanıyor; bir şey istemez, çay içerler. Sayfa varyantı: B:lise.tezgah_hafta_sonu.
   - "Kampüs atölyesinde iş öner" → T:cocukluk+1, B:sabanci.cevdet_atolye
   - "Usta Rıza'yı ziyaret et" (koşul B:eskisehir.torna_ustasi) → T:cocukluk+1
10. `sabanci.cevdet.notr` (cocukluk ≥0) [S] — Yeğenine iş sorar.
   - "Başvuru yolunu anlat" → B:sabanci.yegen_yol
   - "Bir telefon et" → T:cocukluk+1, B:sabanci.yegen_telefon
11. `sabanci.cevdet` (taban) [D] — Gazetede "Tokgöz Torna: kapanış indirimi". → (hepsi) `sabanci.whitfield`

**Tanıdık dönüşü — Whitfield**
12. `sabanci.whitfield.sicak` (danisman ≥2) [S] kisi: danisman — Ortak doktora programı önerisi.
   - "Ortak programı imzala" → B:sabanci.newcastle_ortaklik
   - "Senatoya götür" → B:sabanci.newcastle_ortaklik, B:sabanci.yerel_senato
13. `sabanci.whitfield.ag` (B:newcastle.konferans_ag) ve `sabanci.whitfield.notr` (danisman ≥0) [D] — Aynı metin, bu sırayla: "Dear Hasan, how is Istanbul?" (`.ag`'da ek cümle: Birmingham'daki salondan biri de selam söyler.)
14. `sabanci.whitfield` (taban) [D] — Kampüste bir İngiliz misafir; Hasan çayını sütlü ister, kimse anlamaz. → (hepsi) `sabanci.hazirlik`

**Beat 4 — K3 hazırlık ve kriz**
15. `sabanci.hazirlik` [S] — Yarın sabah kriz toplantısı; konu henüz belli değil, bu yüzden kriz.
   - "Kriz senaryolarını önceden yaz" → `+disiplin`, B:sabanci.hazirlik, $S
   - "Akşam yönetim kursuna git" → `+merak`, B:sabanci.yonetim_kursu, $S
   - "Rektörün yanında otur, sus, izle" → B:sabanci.susmayi_ogrendi
   - Hepsi → `sabanci.kriz`
16. `sabanci.kriz` [X] `sabanci.kriz` (sirala) — Gündem: yurtta su kesintisi, laboratuvarda yangın alarmı, basında bir haber, senatoda bir tartışma, mezuniyet çadırı, kantinde tost zammı. İlk sayfa varyantı: B:sabanci.hazirlik. → parlak `sabanci.kriz_parlak` / yeterli `sabanci.kriz_yeterli` / zayıf `sabanci.kriz_zayif`
17. `sabanci.kriz_parlak` [S] ruh: gururlu — Kriz çözülür; Rektör "iyi sustunuz" der.
   - "Övgüyü ekibe ver" → B:sabanci.ekibe_verdi
   - "Basına açıklamayı sen yap" → B:sabanci.basin
   - Hepsi → `sabanci.ankara_telefonu`
18. `sabanci.kriz_yeterli` [D] — Kriz çözülür; tost zammı ertesi haftaya kalır. → `sabanci.ankara_telefonu`
19. `sabanci.kriz_zayif` [S] ruh: yorgun — Yangın alarmı tatbikatmış; tost zammı gerçekmiş. Öğrenciler kantinde oturma eylemi yapar. Sonuç cümlesi: B:odtu.kantin_isi ise "Kantin tarafını bilir."
   - "Öğrencilerle kantinde otur" → B:sabanci.kantin_oturumu
   - "Yazılı açıklama yap" → (bayrak yok)
   - Hepsi → `sabanci.ankara_telefonu`

**Beat 5 — Ankara'dan telefon**
20. `sabanci.ankara_telefonu` [S] — Konuşma kısa, anlamı uzun.
   - "Hemen evet de" → B:sabanci.hemen_evet
   - "Bir gece düşün" → B:sabanci.bir_gece
   - "Önce Rektöre danış" → B:sabanci.rektore_danisti
   - Hepsi → `@kapanis`

**İkinci hayat**
21. `sabanci.giris.tekrar` (hayatEnAz 2) — `sabanci.giris`'in varyantı: kampüsteki deniz manzarası "yine" güzeldir; Hasan "yine" kelimesine takılır.

**Kapanışlar**
22. `sabanci.kapanis_golge` — B:sabanci.kadro_ilani_daraltma. "İlan tek başvuruyla sonuçlandı. Verimlilik raporunda bu bir başarı olarak geçti."
23. `sabanci.kapanis_demirsoy` — B:sabanci.bagis_laboratuvar ve mutevelli ≥2. Laboratuvarın kapısına bir tabela; Tarık Bey ölçüleri bizzat onaylar.
24. `sabanci.kapanis_kriz` — kademe sabanci.kriz ∈ [parlak]. "Gündem maddeleri de bazen çatlıyor. Hasan bu konuda tecrübeli."
25. `sabanci.kapanis_cevre` — çevre ≥5. Veda yemeğinde masa iki kez uzatılır.
26. `sabanci.kapanis_hirs` — hırs ≥5. Ankara'ya giden dosya, Hasan'dan önce oraya varır.
27. `sabanci.kapanis_varsayilan` — Bugünkü outro ("Görev süresi doldu. Ankara'dan bir telefon geldi…").

**Sayım:** yazılan 27; görülen 11–12.

---

### 5.7 yok — "Ankara, Yükseköğretim Kurulu, 2010'ların başı"

Ana fikir: bir sistemi yönetmek; mevzuat; koridorlar; Ferit karşıda ya da yanda; liste.

**Giriş**
1. `yok.giris` [D] — Varyantlar: `.hemen` (B:sabanci.hemen_evet), `.gece` (B:sabanci.bir_gece), `.danisti` (B:sabanci.rektore_danisti), taban (bugünkü intro). → `yok.selahattin`

**Beat 1 — K1, Selahattin tanışma**
2. `yok.selahattin` [S] kisi: burokrat — "Ankara'da kapılar kapalı değildir, Hocam; aralıktır." Sayfa varyantları: B:sabanci.ilk_soz (uyarı), B:sabanci.yonetim_kursu (Excel), B:sabanci.ekibe_verdi (sıcak başlangıç).
   - "2547'yi madde madde oku" → `+disiplin`, T:burokrat+0, B:yok.mevzuat_ustasi, $S
   - "Koridor turuna katıl" → `+cevre`, T:burokrat+1, B:yok.koridor, $S
   - "İlk toplantıda kendi taslağını sun" → `+hirs`, T:burokrat−1, $S
   - Hepsi → `yok.ferit`

**Beat 2 — K2, Ferit**
3. `yok.ferit.sikayet` (B:sabanci.kadro_ilani_daraltma) [S] kisi: rakip — Ferit'in eski bir kadro ilanına şikâyeti masaya gelir. İlan Hasan'ın imzasını taşır.
   - "Dosyadan çekil, kurula bırak" → T:rakip+1, B:yok.cekildi
   - "Arşivden eski ilanı çıkar" → `+merak`, B:yok.arsiv, $S
   - "Dosyayı rafa kaldır" → V−1, `+hirs`, T:rakip−2, B:yok.dosya_rafa, $D/2
4. `yok.ferit.dost` (rakip ≥2; ya da ayrı varyant `yok.ferit.ilan`: rakip ≥1 ve B:docentlik.ferit_ilan) [S] — Ferit kurulda müttefik.
   - "Arşivden emsal çıkar" → `+merak`, B:yok.arsiv, $S
   - "Önergeyi tek başına ver" → `+hirs`, T:rakip−1, $S
   - "Ferit'le ortak önerge ver" → T:rakip+1, B:yok.ferit_ortak_onerge
5. `yok.ferit` (taban) [S] — Ferit, Hasan'ın yönetmelik taslağına kurulda karşı çıkar. Sayfa varyantları: B:docentlik.ferit_cekisme (sert), B:docentlik.ferit_ortak (yumuşak), B:docentlik.kadro_yaris, B:sabanci.acik_ilan / B:sabanci.juri_ilan ("ilanlarınız örnek gösteriliyor"), B:sabanci.susmayi_ogrendi.
   - "Arşivden emsal çıkar" → `+merak`, B:yok.arsiv, $S
   - "Oylamaya zorla" → `+hirs`, T:rakip−1, B:yok.oylama, $S
   - "Ferit'le kahve iç, uzlaş" → T:rakip+1, B:yok.uzlasma
   - Hepsi → `yok.demirsoy`

**Tanıdık dönüşü — Demirsoy**
6. `yok.demirsoy.sicak` (mutevelli ≥2) [S] kisi: mutevelli — Vakıf üniversitesi kuruluş dosyası; "hızlandırma" ricası. Sayfa varyantı: B:sabanci.bagis_laboratuvar.
   - "Dosyayı sıraya koy" → T:mutevelli−1, B:yok.demirsoy_sira
   - "Eksikleri bizzat söyle" → T:mutevelli+1, B:yok.demirsoy_rehber
7. `yok.demirsoy.notr` (≥0) [D] — Dosya normal gelir; iliştirilmiş bir kartvizit.
8. `yok.demirsoy` (taban) [D] — Dosya kartsız; sırasını bekler. → (hepsi) `yok.torpil`

**Beat 3 — KK, liste**
9. `yok.torpil.emre` (cocukluk ≥1 ve B:docentlik.emre_dogdu) [S] kisi: cocukluk — Cevdet telefon eder: Emre için yatay geçiş; aynı hafta masaya bir "liste" gelir. Sayfa varyantları: B:sabanci.yegen_telefon, B:lise.zarf_iade.
   - "Emre'nin adını listeye yaz" → V−1, `+hirs`, T:cocukluk+1, B:yok.torpil_listesi, B:yok.emre_torpil, $D
   - "Cevdet'e başvuru yolunu anlat" → T:cocukluk+0 (B:sabanci.yegen_yol ise sonuç sıcak), B:yok.liste_red
   - "Listeyi kurul gündemine al" (koşul disiplin ≥5; ikinci seçenek: B:lise.zarf_ihbar + disiplin ≥3) → T:burokrat−1, B:yok.liste_gundem
10. `yok.torpil` (taban) [S] — Bir masada bir liste; liste hiç resmî olmaz. Sayfa varyantları: B:lise.zarf_iade, B:docentlik.isim_eklemece.
   - "Adı listeye yaz" → V−1, `+hirs`, B:yok.torpil_listesi, $D
   - "Listeyi kabul etme" → T:burokrat−1, B:yok.liste_red
   - "Listeyi kurul gündemine al" (koşullar yukarıdaki gibi) → T:burokrat−1, B:yok.liste_gundem
   - Hepsi → `yok.kurul_karari`

**Sans — kurul kararı**
11. `yok.kurul_karari.kemal` (B:docentlik.kemal_makale ya da B:sabanci.kemal_proje — iki ayrı varyant `.kemal` ve `.kemal2`) [S] — Beklenmedik bir kurul kararı eski projeye ek bütçe getirir; projede Kemal'in şirketi de var.
   - "Çıkar çatışmasını beyan et" → B:yok.beyan, T:labArkadasi+0
   - "Kabul et, sessiz kal" → (bayrak yok)
12. `yok.kurul_karari` (taban) [D] — Ek bütçe; Hasan bütçeyi iki kez sayar. → (hepsi) `yok.hazirlik`

**Beat 4 — K3 hazırlık ve mevzuat**
13. `yok.hazirlik` [S] — Taslak yönetmelik, 12 madde. Sayfa varyantı: B:eskisehir.kutuphane_karti.
   - "Taslağı satır satır oku" → `+disiplin`, B:yok.hazirlik, $S
   - "Selahattin Bey'e taslağı sor" → T:burokrat+1
   - "Taslağa kendi maddeni ekle" → B:yok.kendi_maddesi
   - Hepsi → `yok.mevzuat`
14. `yok.mevzuat` [X] `yok.mevzuat` (mevzuat) — İlk sayfa varyantları: B:yok.hazirlik, B:lise.zarf_acildi (sınav güvenliği maddesi tanıdık gelir), B:sabanci.juri_ilan. → parlak `yok.mevzuat_parlak` / yeterli `yok.mevzuat_yeterli` / zayıf `yok.mevzuat_zayif`
15. `yok.mevzuat_parlak` [S] ruh: gururlu
   - "Düzeltmeyi kendi adınla sun" → B:yok.yonetmelik_duzeltildi, B:yok.yerel_isimli
   - "Komisyon adına sun" → B:yok.yonetmelik_duzeltildi
   - Hepsi → `yok.nevzat`
16. `yok.mevzuat_yeterli` [D] — Bir çelişki Resmî Gazete'ye kadar gider; düzeltme ilanı yayımlanır. → `yok.nevzat`
17. `yok.mevzuat_zayif` [S] ruh: yorgun — Yönetmelik çelişkiyle yayımlanır; seksen bir üniversiteden seksen bir yorum.
   - "Açıklayıcı genelge yaz" → B:yok.genelge
   - "Kendi yorumunu basına anlat" → (bayrak yok)
   - Hepsi → `yok.nevzat`

**Tanıdık dönüşü — Nevzat Bey**
18. `yok.nevzat.sicak` (ogretmen ≥2) [S] kisi: ogretmen — "Yönetmeliğini okudum. Fizik daha kolaydı." Sayfa varyantı: B:docentlik.nevzat_toren.
   - "Cetveli hâlâ kullandığını yaz" (koşul B:lise.hesap_cetveli) → T:ogretmen+1
   - "Yönetmeliği bir paragrafta anlat" → T:ogretmen+1
19. `yok.nevzat` (taban) [D] — Kurul salonunda bir öğretmen grubunu karşılar; biri hesap cetveliyle not alır. → (hepsi) `yok.tubitak_atamasi`

**Beat 5 — TÜBİTAK ataması**
20. `yok.tubitak_atamasi.sicak` (burokrat ≥2) [S] kisi: burokrat — "Ben söylemedim, ama TÜBİTAK…"
   - "Teşekkür et, soru sorma" → B:yok.selahattin_haberi
   - "Kim söyledi diye sor" → B:yok.selahattin_haberi, T:burokrat+0
21. `yok.tubitak_atamasi.notr` (≥0) [D] — Atama resmî yazıyla gelir: "İlgi (a)…"
22. `yok.tubitak_atamasi` (taban) [D] — Atamayı gazeteden öğrenir. → (hepsi) `@kapanis`

**İkinci hayat**
23. `yok.selahattin.tekrar` (hayatEnAz 2) — `yok.selahattin`'in **ilk** varyantı: Selahattin Bey "Sizi bir yerden tanıyor muyum Hocam?" der. Seçenekler aynı.

**Kapanışlar**
24. `yok.kapanis_golge` — B:yok.torpil_listesi. "Liste hiç resmî olmadı. Bu yüzden hiç kapanmadı."
25. `yok.kapanis_mevzuat` — kademe yok.mevzuat ∈ [parlak]. "Mevzuatın satır araları seramiğin mikro yapısından karmaşıktı. Hasan iki alanda da sabırlıydı."
26. `yok.kapanis_selahattin` — burokrat ≥2. Selahattin Bey veda çayını kendi bardağıyla ısmarlar.
27. `yok.kapanis_ferit` — rakip ≥2. Ferit kurul salonunun kapısını tutar.
28. `yok.kapanis_disiplin` — disiplin ≥6. Klasörler alfabetik; Ankara bunu bir devrim olarak not eder.
29. `yok.kapanis_hirs` — hırs ≥6. Kurul kararlarının yarısında Hasan'ın paraf kalemi.
30. `yok.kapanis_varsayilan` — Bugünkü outro ("Yeni bir atama: TÜBİTAK…").

**Sayım:** yazılan 30; görülen 11–12.

---

### 5.8 tubitak — "Ankara, TÜBİTAK, 2010'ların sonu"

Ana fikir: bilimin bütçesi; hakem masası; Defne; eski tanıdıkların başvuruları; destek sırası; bütçe sınavı; Resmî Gazete'de İTÜ. Bu bölümün bayraklarını yalnız rektörlük okur.

**Giriş**
1. `tubitak.giris` [D] — Varyantlar: `.duzeltildi` (B:yok.yonetmelik_duzeltildi), `.genelge` (B:yok.genelge), taban (bugünkü intro). → `tubitak.ilk_gun`

**Beat 1 — K1, ilk gün**
2. `tubitak.ilk_gun` [S] — Masada yüzlerce dosya. Sayfa varyantları: B:yok.mevzuat_ustasi, B:yok.arsiv, B:sabanci.basin.
   - "Bekleyen bütün dosyaları iste" → `+merak`, B:tubitak.butun_dosyalar, $S
   - "İlk gün basın açıklaması yap" → `+hirs`, B:tubitak.basin, $S
   - "Birim başkanlarıyla tek tek görüş" → B:tubitak.yerel_birimler
   - Hepsi → `tubitak.hakem_masasi`

**Önizleme — hakem masası, Defne tanışma** (`ani: 'tubitak-makale'`)
3. `tubitak.hakem_masasi` [S] kisi: gencArastirmaci — Önizlemedeki proje özeti; yürütücüsü Dr. Defne Yalın. Seçenek metinleri önizlemedeki gibi:
   - "Revizyon: deney tekrarlansın, numune artırılsın." → T:gencArastirmaci+1, B:tubitak.revizyon
   - "Ret: iddia fazla büyük." → T:gencArastirmaci−1, B:tubitak.ret
   - "Kabul: bor bizim madenimiz." → T:gencArastirmaci+0, B:tubitak.bor_kabul
   - Sonuç cümleleri önizlemedeki `cevap` metinleri. Hepsi → `tubitak.bakanlik_cayi`

**Tanıdık dönüşü — Selahattin Bey**
4. `tubitak.bakanlik_cayi.sicak` (burokrat ≥2) [S] kisi: burokrat — Bakanla çay. Sayfa varyantları: B:yok.selahattin_haberi, B:sabanci.susmayi_ogrendi.
   - "Çayı iç, rektörlük konusunu dinle" → B:tubitak.bakanlik_cayi
   - "Çayı iç, yalnız bütçeyi konuş" → B:tubitak.yerel_butce_cayi
5. `tubitak.bakanlik_cayi.notr` (≥0) [D] — Bakanlık ofisinde resmî görüşme. Sayfa varyantı: B:yok.koridor ("Doğru kapı").
6. `tubitak.bakanlik_cayi` (taban) [D] — Toplantı ertelenir; erteleme yazısı iki sayfadır. → (hepsi) `tubitak.ab_fonu`

**Tanıdık dönüşü — Whitfield**
7. `tubitak.ab_fonu.sicak` (danisman ≥2; ayrı varyantlar `.soz` B:newcastle.whitfield_soz ve `.ortaklik` B:sabanci.newcastle_ortaklik aynı metinle önce yazılır) [S] kisi: danisman — Newcastle'ın yürüttüğü Avrupa konsorsiyumu onaylanır. Sayfa varyantı: B:newcastle.konferans_sunumu.
   - "Fotoğrafta öne geç" → B:tubitak.ab_fonu, B:tubitak.fotograf_on
   - "Fotoğrafta Defne'yi öne al" → T:gencArastirmaci+1, B:tubitak.ab_fonu, B:tubitak.defne_on
8. `tubitak.ab_fonu` (taban) [D] — Avrupa'dan bir fon e-postası; ek dosya açılmaz. → (hepsi) `tubitak.kemal`

**Tanıdık dönüşleri — eski tanıdıkların başvuruları**
9. `tubitak.kemal.kus` (B:docentlik.kemal_kus) [S] kisi: labArkadasi — Başvurunun ekinde eski bir proje defterinin fotokopisi: "önceki çalışma".
   - "Dosyadan çekil" → T:labArkadasi+1 (B:yok.beyan ise sonuç "Alışkanlık.")
   - "Dosyayı panele bırak" → T:labArkadasi+0
10. `tubitak.kemal.sicak` (labArkadasi ≥2) [S] — Küçük şirketin Ar-Ge başvurusu.
   - "Dosyadan çekil" → T:labArkadasi+0, B:tubitak.yerel_kemal_cekildi
   - "Kemal'e başvuru yolunu anlat" → T:labArkadasi+1
11. `tubitak.kemal` (taban) [D] — Başvurular arasında tanıdık bir soyadı yok. → (hepsi) `tubitak.ferit`
12. `tubitak.ferit.dosya_rafa` (B:yok.dosya_rafa) [S] kisi: rakip — "Bu kez dosyamı rafa kaldırmazsınız umarım."
13. `tubitak.ferit.sicak` (rakip ≥2) [S] — Ortak başvuru önerisi. Sayfa varyantı: B:yok.ferit_ortak_onerge.
14. `tubitak.ferit` (taban) [S] — Ferit'in projesi panel listesinde. Sayfa varyantları: B:yok.cekildi, B:yok.uzlasma, B:yok.oylama.
   - (12–14) "Dosyadan çekil" → T:rakip+1, B:tubitak.yerel_ferit_cekildi / "Dosyayı kendin değerlendir" → T:rakip+0 (12'de T:rakip−1)
   - Hepsi → `tubitak.destek_sirasi`

**Beat 2 — KK, destek sırası**
15. `tubitak.destek_sirasi.demirsoy` (B:sabanci.bagis_laboratuvar ve mutevelli ≥2) [S] kisi: mutevelli — Liste Demirsoy'un projesiyle başlar: "Laboratuvarı hatırlarsınız." Sayfa varyantları: B:yok.demirsoy_sira, B:yok.demirsoy_rehber, B:docentlik.patent_geliri.
16. `tubitak.destek_sirasi` (taban) [S] — Destekler, kime gideceği önceden belli bir sırayla gelir. Sayfa varyantları: B:yok.torpil_listesi, B:yok.liste_red.
   - (15, 16) "Destekleri listedeki sırayla dağıt" → V−1, `+hirs`, T:mutevelli+1, B:tubitak.destek_sirasi, $D
   - "Sırayı panel puanına bağla" → T:mutevelli−1, B:tubitak.panel_puani
   - "Listeyi kamuya aç" (koşul hırs ≥6; ikinci seçenek: B:yok.liste_gundem) → T:burokrat−1, B:tubitak.seffaflik
   - Hepsi → `tubitak.defne`

**Beat 3 — K2, Defne**
17. `tubitak.defne.sicak` (gencArastirmaci ≥1) [S] kisi: gencArastirmaci — Defne yurt dışından iş teklifi almıştır; Hasan'a danışır. Sayfa varyantı: B:tubitak.revizyon (otuz numune).
18. `tubitak.defne` (taban) [S] — Teklifi Hasan'a bir başkası söyler; Defne danışmamıştır.
   - (17, 18) "Git, kapıyı açık bırak de" → `+merak`, B:tubitak.defne_gitti, $S
   - "Seni proje yöneticisi yapayım de" → `+hirs`, T:gencArastirmaci+1, B:tubitak.defne_yonetici, $S
   - "Kal, burada laboratuvar kur de" → `+cevre`, T:gencArastirmaci+1, B:tubitak.defne_kaldi, $S
   - Hepsi → `tubitak.hazirlik`

**Beat 4 — K3 hazırlık ve bütçe**
19. `tubitak.hazirlik` [S] — Altı proje, bir bütçe, bir öğleden sonra.
   - "Altı özeti iki kez oku" → `+disiplin`, B:tubitak.hazirlik, $S
   - "Defne'ye özetleri sor" → T:gencArastirmaci+1
   - Hepsi → `tubitak.butce`
20. `tubitak.butce` [X] `tubitak.butce` (butce) — İlk sayfa varyantları: B:tubitak.hazirlik, B:tubitak.destek_sirasi (tablo önceden doldurulmuş). → parlak `tubitak.butce_parlak` / yeterli `tubitak.butce_yeterli` / zayıf `tubitak.butce_zayif`
21. `tubitak.butce_parlak` [D] ruh: gururlu — Desteklenen bir proje uluslararası ödül alır; fotoğrafta proje ekibi öndedir. → `tubitak.atama`
22. `tubitak.butce_yeterli` [D] — Projelerin çoğu iyi gider; biri yalnız iyi gider. → `tubitak.atama`
23. `tubitak.butce_zayif` [S] ruh: yorgun — Desteklenen bir proje kamuoyu önünde başarısız olur.
   - "Hatayı kamuya açıkla" → B:tubitak.hata_aciklandi
   - "Sessiz kal" → (bayrak yok)
   - Hepsi → `tubitak.atama`

**Beat 5 — atama**
24. `tubitak.atama` [D] — "İki dönem tamamlandı. Resmî Gazete'de bir satır: İstanbul Teknik Üniversitesi Rektörlüğü." → `@kapanis`

**İkinci hayat**
25. `tubitak.hakem_masasi.tekrar` (hayatEnAz 2) — `tubitak.hakem_masasi`'nin ilk varyantı: "Hasan bu özeti daha önce okumuş gibidir. Üç numune, yüzde 300." Seçenekler ve `ani` aynı.

**Kapanışlar** (prologun son kapanışı; rektörlüğe köprü)
26. `tubitak.kapanis_golge` — vicdanEnCok −4. "Ayazağa'da bir makam odası bekliyor. Masada imzasız bir zarf var; kimse koymadı, herkes gördü."
27. `tubitak.kapanis_parlak` — kademe tubitak.butce ∈ [parlak]. Ödül fotoğrafı Hasan'ın odasına değil, laboratuvara asılır.
28. `tubitak.kapanis_defne` — gencArastirmaci ≥2. Defne'nin mesajı: "Ayazağa'da görüşürüz Hocam."
29. `tubitak.kapanis_merak` — merak ≥7. Son gün Hasan bütün dosyaları okumuştur; arşivci bunu tutanakla tespit eder.
30. `tubitak.kapanis_hirs` — hırs ≥7. Basın bülteni atamadan önce hazırdır.
31. `tubitak.kapanis_cevre` — çevre ≥7. Veda töreninde salon değil koridor dolar.
32. `tubitak.kapanis_varsayilan` — Bugünkü outro (iki cümle: Resmî Gazete ve Ayazağa).

**Sayım:** yazılan 32; görülen 12.

---

## 6. Hayalet ve Nurten Hanım bağlantıları

### 6.1 Hayalet tipi (tasarım 7.2)

Hayat bittiğinde (rektörlükten sonraki sıfırlamada) hayaletin tipi prolog izlerinden belirlenir:

1. `hayat.vicdan ≤ −4` (yani −3'ün altı) → **Gölge** (`golge`).
2. Yoksa en yüksek iz: merak → **Hoca** (`hoca`), çevre → **Rehber** (`rehber`), hırs → **Talihli** (`talihli`), disiplin → **Öncü** (`oncu`).
3. Eşitlikte sıra: merak, çevre, hırs, disiplin.

Gölge'ye varmak için en az dört karanlık seçim gerekir (bkz. 4.3; itiraf ±1 oynatır).

**Prologdaki hayalet işareti (tasarım 5.5):** Görülen bir seçimde, bir hayaletin o hayatta seçtiği seçenek soluk bir işaretle gösterilir. Metin kalıbı, tipe göre fiil:

| Tip | Kalıp |
|---|---|
| Hoca | "Hoca hayaletin burada '…' demişti." |
| Rehber | "Rehber hayaletin burada '…' önermişti." |
| Talihli | "Talihli hayaletin burada '…' seçmişti." |
| Öncü | "Öncü hayaletin burada '…' yazmıştı." |
| Gölge | "Gölge hayaletin burada '…' fısıldamıştı." |

'…' seçeneğin metnidir (kısaltılmadan; 60 karakter sınırı bu yüzden önemli). Yazar bir şey yazmaz; yalnız seçenek metinlerinin bağlamdan bağımsız anlaşılır olmasına dikkat eder.

### 6.2 Nurten Hanım'ın giriş cümlesi (tasarım 7.6)

Rektörlüğün giriş sahnesinde (`RECTOR_CHAPTER.intro`) ikinci sayfanın **son cümlesi** ("Üçü de dolmaya meyilli.") yaşanan yola göre değişir. Sayfanın başı aynı kalır: `Özel Kalem Müdürü Nurten Hanım kapıyı çalar: "Hoş geldiniz efendim. Gelen kutunuz, telefonunuz ve takviminiz hazır. <DEĞİŞEN CÜMLE>"`

Seçim sırası: ilk uyan.

| No | Koşul | Değişen cümle |
|---|---|---|
| N1 | vicdan ≤ −4 | "Gelen kutunuzda imzasız bir zarf var; açmadım. Siz de açmayın derim." |
| N3 | `eskisehir.ansiklopedi_iade_yok`, `lise.cilt_iade` ve `docentlik.cilt_iade` yok | "Bir de kargo geldi: bir ansiklopedi takımı, MA–ME cildi hariç. Notta 'takımı tamamlayın' yazıyor." (`lise.tercih_cilt` varsa ek: "Hangi cildin eksik olduğunu sizin bileceğiniz söylendi.") |
| N12 | `yok.liste_gundem` ya da `yok.yonetmelik_duzeltildi` | "Mevzuat birimimiz size bir teşekkür yazısı hazırlamış; yazıda tek bir çelişki yok, gurur duyuyorlar." |
| N13 | `tubitak.butun_dosyalar` ve en yüksek iz merak | "Rektörlüğün bütün bekleyen dosyalarını masanıza koydum; istediğinizi duydum. Masa da duydu." |
| N14 | `tubitak.bakanlik_cayi` | "Bakanlıktan aradılar, çayınızı nasıl içtiğinizi sordular. Ben de bilmiyorum dedim; doğruydu." |
| N15 | `tubitak.hata_aciklandi` | "Basın biriminiz, hata kabul eden ilk açıklamanızı çerçeveletmiş. Yerini siz seçecekmişsiniz." |
| N8 | `odtu.kantin_isi` ya da `sabanci.kantin_oturumu` | "Kantin işletmecisi bir tost bırakmış; zam talebinden önce olduğunu özellikle belirtti." |
| N9 | `newcastle.pike_dostlugu` | "Çayınız hazır; sütlü. Neden sütlü istediğinizi sormayacağım." |
| N5 | `eskisehir.luletasi` | "Masanıza bir lületaşı parçası koydum; eşyalarınızın arasından çıktı." (`newcastle.sepiyolit` varsa ek: "Etiketinde 'sepiyolit' yazıyor; ne demek olduğunu sizden öğreneceğim.") |
| N10 | `docentlik.ogrenci_adlari` | "Kapıda eski öğrencileriniz var. Hepsi adlarını sizin hatırlayacağınızdan emin." |
| N11 | `yok.mevzuat_ustasi` | "Mevzuat klasörleriniz yerleştirildi; 2547'yi en üste koydum, bildiğinizi biliyorum." |
| N7 | `sabanci.bagis_burs` | "Burs komisyonu ilk toplantısını sizinle yapmak istiyor; gündemde yalnız bir madde var: daha çok burs." |
| N2 | en yüksek iz merak | "Kütüphane size bir okuma salonu anahtarı göndermiş; gece de geçerliymiş." |
| N4c | en yüksek iz çevre | "Kapıda sizi tebrike gelen bir kuyruk var. Bir kısmını ben tanıyorum, büyük kısmını siz." |
| N4 | en yüksek iz hırs (ya da `tubitak.basin`) | "Basın bülteniniz hazır efendim. Henüz bir şey yapmadınız ama bülten hazır." |
| N4d | en yüksek iz disiplin | "Takviminizi on beş dakikalık dilimlere böldüm; eski bir alışkanlığınız olduğunu duydum." |
| N6 | `lise.derece` | "Odanızda eski bir gazete kupürü buldum; bez torbanın içindeydi." |
| N0 | (varsayılan) | "Üçü de dolmaya meyilli." |

Kural: N2/N4c/N4/N4d "en yüksek iz" eşitlik sırası 6.1 ile aynıdır. En az dört varyant zorunluluğu (tasarım 7.6) N1, N2, N4c, N4, N4d ve N0 ile zaten sağlanır; bayrak varyantları renk katar.

---

## 7. Bilgi ödülleri

### 7.1 Hedef

Bir bölümde **"yeterli" yolun** toplam Bilgisi, eski bölüm hedefine (`goal`) eşittir (G). **Parlak yol ≈ 1,5 G**, **zayıf yol ≈ 0,6 G**. Karanlık seçim ayrıca **+0,2 G** getirir (eski karanlık kartın Bilgi bonusunun karşılığı).

### 7.2 Dağılım (formül)

| Kaynak | Kim verir | Değer |
|---|---|---|
| Sahne kilometre taşı (bu oyunda görülen her sahne, kapanış hariç) | Motor | 0,04 G (10 sahnelik yol ≈ 0,40 G) |
| İz kapısı seçeneği (`$S`): K1, K2, K3'teki **iz veren** seçenekler | Yazar (`etki.bilgi`) | 0,05 G (yol başına ~3 → 0,15 G) |
| Ana sınav | Motor (kademeye göre) | parlak 0,80 G · yeterli 0,30 G · zayıf 0 |
| Bölüm sonu (kapanış) | Motor (ana sınavın kademesine göre) | parlak/yeterli 0,15 G · zayıf 0,05 G |
| Karanlık seçenek (`$D`) | Yazar (`etki.bilgi`) | 0,20 G (YÖK'teki ek karanlık: 0,10 G) |

Kontrol: yeterli 0,40 + 0,15 + 0,30 + 0,15 = **1,00 G**; parlak 0,40 + 0,15 + 0,80 + 0,15 = **1,50 G**; zayıf 0,40 + 0,15 + 0 + 0,05 = **0,60 G**.

Yazar kuralı: tanıdık/bayrak seçenekleri ve kademe dalı seçenekleri **Bilgi vermez**. Bir yolda iz kapısı üçtür; böylece `$S` yol başına 3 kez alınır. (Bir iz kapısında T seçeneğini seçen oyuncu o `$S`'yi kaybeder: bu küçük bir bedeldir ve bilinçlidir.)

**Özel durumlar:**
- **Lise ikinci sınavı** (`lise.sinav2`): ödülü birinci sınavın yerine geçer ama **en çok "yeterli" öder** (parlak → 0,30 G, yeterli → 0,15 G, zayıf → 0). Kapanış ödülü `lise.sinav2` kademesine göre (zayıfsa 0,05 G). Dershane kolu sahneleri kilometre taşı öder; zayıf→yeterli yolu ≈ 1,0 G, zayıf→zayıf yolu ≈ 0,7 G.
- **Newcastle ilk ateşleme** (`newcastle.atesleme`): küçük sınavdır; parlak 0,05 G, yeterli 0,02 G, zayıf 0. Ana sınav `newcastle.savunma`'dır.
- Kapanış ödülünü belirleyen "ana sınav": eskisehir.radyo, lise.sinav (ya da sinav2), odtu.isil_islem, newcastle.savunma, docentlik.hakem, sabanci.kriz, yok.mevzuat, tubitak.butce.

### 7.3 Bölüm başına sayılar

| Bölüm | G (yeterli) | Sahne taşı (0,04 G) | `$S` (0,05 G) | `$D` (0,2 G) | Sınav P / Y / Z | Kapanış (P,Y / Z) | Parlak yol | Zayıf yol |
|---|---|---|---|---|---|---|---|---|
| eskisehir | 120 | 5 | 6 | 24 | 96 / 36 / 0 | 18 / 6 | 180 | 72 |
| lise | 3.000 | 120 | 150 | 600 | 2.400 / 900 / 0 | 450 / 150 | 4.500 | 1.800 |
| odtu | 80.000 | 3.200 | 4.000 | 16.000 | 64.000 / 24.000 / 0 | 12.000 / 4.000 | 120.000 | 48.000 |
| newcastle | 2e6 | 8e4 | 1e5 | 4e5 | 1,6e6 / 6e5 / 0 | 3e5 / 1e5 | 3e6 | 1,2e6 |
| docentlik | 5e7 | 2e6 | 2,5e6 | 1e7 | 4e7 / 1,5e7 / 0 | 7,5e6 / 2,5e6 | 7,5e7 | 3e7 |
| sabanci | 1,2e9 | 4,8e7 | 6e7 | 2,4e8 | 9,6e8 / 3,6e8 / 0 | 1,8e8 / 6e7 | 1,8e9 | 7,2e8 |
| yok | 3e10 | 1,2e9 | 1,5e9 | 6e9 | 2,4e10 / 9e9 / 0 | 4,5e9 / 1,5e9 | 4,5e10 | 1,8e10 |
| tubitak | 8e11 | 3,2e10 | 4e10 | 1,6e11 | 6,4e11 / 2,4e11 / 0 | 1,2e11 / 4e10 | 1,2e12 | 4,8e11 |

(Eskişehir'de sahne taşı 4,8 → 5'e yuvarlanmıştır.) Yazarlar `$S` ve `$D` değerlerini bu tablodan alır (`BILGI_ODUL[bolum].iz` ve `.karanlik`).

### 7.4 Motorda uygulanışı

7.2 motorda `BILGI_ODUL` (`src/data/hikaye/bilgiOdul.ts`) ve `src/engine/hikayeOdul.ts` ile uygulanır:
- **Sahne taşı:** kapanış dışında girilen her sahnede (giriş `hikayeBaslat`'ta; sonra `secimYap`, `devam`, `sinavBitir` ile girilen sahne). Bir sahne bir yolda bir kez girildiği için taş bir kez ödenir.
- **Sınav:** `sinavBitir`'de kademeye göre; yalnız `anaSinav` ve tablodaki `ekSinav`lar (lise.sinav2: parlak 0,30 G / yeterli 0,15 G / zayıf 0; newcastle.atesleme: 0,05 / 0,02 / 0 G). Başka sınav ödül almaz.
- **Kapanış:** kapanış sahnesine girilince, ana sınavın kademesine göre (`tekrarSinav` kayıtlıysa onunki: lise.sinav2); kayıt yoksa "yeterli" sayılır.
- Ödemeler `etki.bilgi` ile aynı yoldan geçer (Bilgi, `bolumBilgi`, kazanç sayaçları). Prologu geçmek aynı yolu oynamakla aynı Bilgiyi verir.
- **Hazırlık:** `<bolum>.hazirlik` bayrağı varsa bölümün ana sınavı ana kolaylığına (süre, gösterim ya da tolerans) disiplin çarpanının üstüne bir kerelik **+0,10** alır (`kolaylikCarpani`, `HAZIRLIK_EK`).

Not: Bu Bilgi, prologda **elde tutulan** Bilgidir (ıslak imza seti 1e12 için para). Rektörlüğün Bilgi/sn ve tık tabanı ayrıca **kariyer birikiminden** gelir (tasarım 7.5) ve bu defterin konusu değildir.

---

## 8. Yazar kontrol listesi

Bölüm teslim edilmeden önce:

- [ ] Bütün sahne kimlikleri bu defterdeki iskeletle aynı; ek sahneler `<bolum>.<kisa_ad>` biçiminde.
- [ ] Her sayfa ≤ 320 karakter, 2–4 cümle; ilk cümle tek başına anlaşılır.
- [ ] Her seçenek ≤ 60 karakter, emir kipinde bir eylem; "Hasan" geçmiyor.
- [ ] Her seçeneğin `sonuc` cümlesi var, ≤ 140 karakter, geçmiş zaman.
- [ ] Üç iz kapısı ve bir karanlık kapı her yolda görülüyor; iz yuvaları 4.2'deki tabloyla aynı.
- [ ] `$S` yalnız iz veren seçeneklerde, `$D` yalnız karanlık seçenekte.
- [ ] Tanışma sahnesi omurgada; her seçeneği `tanidik` etkisi taşıyor.
- [ ] Bir tanıdığın ilişkisi bölüm içinde en çok ±2 değişiyor (tanışma bölümünde yeni tanıdık +3'e kadar çıkabilir).
- [ ] 3. bölümde bu bölüm için listelenen her bayrak, haritadaki sahnede kuruluyor.
- [ ] Başka bölümlerin bayrakları yalnız okunuyor; okunan her bayrak 3. bölümde var.
- [ ] Her varyant grubunda koşulsuz bir taban var; varyantlar en dar koşuldan en genişe sıralı.
- [ ] En az bir `hayatEnAz: 2` varyantı var.
- [ ] Kapanış listesinin son elemanı koşulsuz `<bolum>.kapanis_varsayilan`; en az 3 varyant daha var.
- [ ] Yazılan sahne 18–30, bir oyunda görülen 8–12.
- [ ] Gerçek kişi adı yok; Hasan'ın gerçek ailesi yok; "kurgudur" tipi ibare yok; emoji yok.
- [ ] Önizlemeden gelen sahne(ler) `ani` anahtarını ve seçenek metinlerini koruyor.
