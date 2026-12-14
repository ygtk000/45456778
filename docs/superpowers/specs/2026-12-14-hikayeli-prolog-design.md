# Hikâyeli prolog: çocukluktan rektörlüğe — tasarım

Tarih: 2026-12-14. Oyun: Idle Mandal Tycoon (repo kökü). Dil: Türkçe.

## 1. Niyet

Bugünkü prolog sekiz bölümün her birinde aynı döngü: "Merak et / Soru çöz / Deney yap…" düğmesine bas, üç yükseltme al, Bilgi hedefini doldur. Hikâye bölüm başında ve sonunda birer iki cümle. Kullanıcıya göre bu kısım basit ve sıkıcı.

İstenen: tıklayarak gelişme yoğunluğu yerine **hikâye yoğunluğu**. Hikâye, oyuncunun kararlarına ve **gerçek başarısına** (sınav anlarındaki performans) göre değişmeli. Sonuçlar gerçekten bir şeyi değiştirmeli: hangi sahnenin geleceğini, Hasan'ın nasıl biri olduğunu, rektörlüğe nasıl başladığını.

## 2. Kullanıcının verdiği kararlar

| Konu | Karar |
|---|---|
| Prologun özü | **Sahne zinciri + sınav anları.** Her bölüm, seçimli sahnelerden oluşan bir zincir. Bölümde en az bir beceri anı var; oyuncunun başarısı hikâyeyi dallandırır. Tıklama ve yükseltmeler prologdan kalkar ya da çok küçülür. |
| Sonraki hayatlar | **Her hayat farklı bir hayat.** Prolog her yeni hayatta yeniden oynanır. Dallanma geniş, görülmüş sahneler kısalır. **İkinci hayattan itibaren prologu geçme seçeneği** var. |
| Tempo | **Tek oturumda biter.** Bekleme yok; hikâye okuma hızında ilerler. İlk hayatta prolog yaklaşık 1–2 saat. İdle ritmi rektörlükte başlar. |
| Biyografiden sapma | **Duraklar sabit, yol değişir.** Hasan her hayatta Eskişehir → lise → ODTÜ Metalurji → Newcastle (seramik doktorası) → doçentlik/profesörlük → Sabancı rektör yardımcılığı → YÖK → TÜBİTAK → İTÜ rektörlüğü yolunu izler. Bu durakların arasında nasıl yaşadığı değişir. |
| Kurulum | **Kendi sahne grafiğimiz** (aşağıda, Yaklaşımlar). |

Değişmeyen proje kuralları:
- Oyunun hiçbir yerinde "kurgudur" tipi bir ibare olmaz. Tasarımda hukuki çekince yapılmaz. Gerçek ad kullanılır. Çocukluk ve anılar kurgusal yazılır; gerçek duraklar resmi özgeçmişe dayanır (TASARIM.md).
- Ton: resmi dil + ironi (bugünkü metinler gibi).
- Karanlık seçimler (kopya, intihal, veri temizliği, sızan soru) bugünkü hayat kararı kartlarında olduğu gibi Hasan için yazılabilir. Hasan dışındaki tekrar eden kişiler **kurgusal**, gerçek kişi adı taşımaz; unvanla ya da uydurma adla anılırlar ("danışman profesör", "Dr. Whitfield"). Gerçek kurumlar (ODTÜ, Newcastle, Sabancı, YÖK, TÜBİTAK, İTÜ) adıyla geçer. (Benim kararım.)
- Görsel tarz: sıcak TFT-chibi masa sahnesi, keskin modern arayüz kabuğu, düz web formu yok, emoji yok.
- Kullanıcı kısmayı sevmez: istediği şey tam derinlikte gelmeli.

## 3. Hedefler, hedef olmayanlar, başarısızlık sayılacaklar

**Hedefler**
- İlk hayatta prolog 1–2 saatlik, okunacak ve karar verilecek bir hikâye. Bölüm başına 6–12 dakika.
- Her bölümde en az 3 anlamlı seçim ve en az bir sınav anı.
- Kararların ve sınav sonuçlarının görünür sonucu olmalı: aynı bölümde sonraki sahneler, sonraki bölümlerde geri dönen kişiler ve olaylar, rektörlüğe başlangıç.
- İkinci hayatta farklı seçimler yapan oyuncu, en az %40 oranında görmediği sahne görmeli.
- Görülmüş sahneler hızlı geçilebilmeli. İkinci hayattan itibaren prolog tamamen geçilebilmeli.

**Hedef olmayanlar**
- Biyografinin dışına çıkan alternatif kariyerler (sanayi, siyaset…).
- Prologun başarısızlıkla bitmesi, bölümü yeniden deneme zorunluluğu. Kötü sonuç da hikâyedir; yol uzar ve değişir ama devam eder.
- Rektörlük, işletmeler ve sonraki katmanların oynanışını değiştirmek. Prologdan çıkan değerler (Bilgi temeli, statlar, vicdan, tanıdıklar) dışında bu iş rektörlüğe dokunmaz.
- Seslendirme ve müzik.

**Başarısızlık sayılacaklar (teknik olarak çalışsa bile)**
- Seçimlerin kozmetik kalması: hangi seçeneği seçersen seç aynı sahneye düşmek, ya da sadece bir sayının değişmesi.
- Uzun metin duvarları. Bir sahne telefonda bir ekranı geçmemeli.
- Sınav anlarının rastgele olması. Sonuç oyuncunun yaptığına bağlı olmalı.
- İkinci hayatta aynı 1–2 saati yeniden okumaya zorlamak.
- Rektörlük ekonomisinin bozulması: rektörlüğe varışta Bilgi üretimi bugünküyle aynı mertebede kalmalı (bkz. 7.5).

## 4. Yaklaşımlar

| | Yaklaşım | Artısı | Eksisi |
|---|---|---|---|
| **1 (seçildi)** | **Kendi sahne grafiğimiz.** Sahneler TypeScript veri dosyalarında (bölüm başına bir dosya); saf bir motor modülü sıradaki sahneyi seçer. Sınav anları mevcut minigame altyapısıyla yapılır. | Oyunun geri kalanıyla aynı kalıp (veri dosyası + saf motor + test). Kayıt, eski kayıt taşıma, test ve denge botu aynı motoru kullanır. Yeni bağımlılık yok. Dallanma test edilebilir ve ölçülebilir. | Yazarlık için özel bir araç yok; metin TS nesnelerinde. |
| 2 | Ink betik dili (inkjs). | Dallı hikâye için yapılmış, yazara rahat. | Ayrı derleme adımı ve yeni bağımlılık. Oyun durumuyla (izler, statlar, kayıt) her bağlantı bir köprü. Testte ve botta kullanmak zor. |
| 3 | Şablondan üretilen olaylar (kampüs akışındaki gibi). | Ucuz hacim. | Kalite düşük, tekrar eder. Hikâye yoğunluğu isteğine ters. |

Kullanıcı 1'i seçti.

## 5. Oyuncunun deneyimi

### 5.1 Bir bölümün akışı
1. **Bölüm kapısı.** Bölüm adı, yıl ve yer kartı ("Eskişehir, 1960'lar"). Arkada o evrenin katmanlı masa sahnesi (bugünkü `src/assets/katman/<evre>/`).
2. **Sahne zinciri.** Sahne bir ya da birkaç kısa sayfa metinden oluşur. Bir sayfa telefonda bir ekranı geçmez (yaklaşık 2–4 cümle). Ekrana dokunmak sonraki sayfaya geçirir. Sahnenin sonunda 2–3 seçenek ya da tek bir "Devam" vardır.
3. **Seçimin hemen görünen sonucu.** Kısa bir sonuç cümlesi. Bir iz değiştiyse küçük bir etiket çıkar ("Merak +", "Çevre: Fizik öğretmeni seni hatırlayacak").
4. **Sınav anı.** Bölümün bir ya da iki yerinde, hikâyenin içinden açılan 30–90 saniyelik beceri oyunu. Sonuç üç kademe: **parlak / yeterli / zayıf**. Sonraki sahneler bu kademeye göre değişir.
5. **Bölüm sonu.** Bölümün kapanış sahnesi, yaşanan yola göre değişir. Ardından "Hayat defteri" özeti: bu bölümde verilen kararlar, sınav sonucu, tanışılan kişiler, kazanılan Bilgi. Sonra sonraki bölümün kapısı.

### 5.2 Ekran
Sahnenin üst kısmı bugünkü gibi evrenin masa sahnesi; Hasan'ın ifadesi sahnenin ruh hâline göre değişir (bugünkü ruh hâli katmanları). Alt yarıda metin kartı: konuşan kişinin adı ve portresi (varsa), metin, seçenek düğmeleri. Bugünkü bölüm hedefi çubuğunun yerinde **bölüm ilerleme çubuğu** var: zincirde kaç sahne geçildi. Aynı eğik çizgili altın stil.

```
┌──────────────────────────────┐
│  [evre masa sahnesi, Hasan]   │
│                               │
├──────────────────────────────┤
│ FİZİK ÖĞRETMENİ               │
│ "Bu kitapları sana veriyorum. │
│  Ama bir şartım var."         │
│                               │
│ [ Şartı sor            ]      │
│ [ Kitapları al, teşekkür et ] │
│ [ Kibarca reddet       ]      │
├──────────────────────────────┤
│ /////////////  Sahne 4 / 9    │
└──────────────────────────────┘
```

Seçenek düğmeleri mevcut keskin modern düğme stilinde. Düz web formu yok, emoji yok.

### 5.3 Tıklama ne olacak
Prologda Bilgi ekonomisi, ana eylem düğmesi ve prolog yükseltmeleri **kalkar**. Ekrana dokunmak metni ilerletir. Bilgi sayacı ekranda kalır ve hikâyeyle artar: sahne kilometre taşları, seçimlerin ödülleri, sınav sonuçları. Mevcut "arka plana dokunmak da Bilgi dokunuşu sayılır" davranışı prolog için geçerli olmaz; rektörlükte aynen kalır.

### 5.4 Hızlı geçiş ve prologu geçme
- **Görülmüş sahne** (bu sahne kimliği daha önceki bir hayatta görülmüş): metin tek dokunuşla toptan atlanabilir ("Hatırlıyorsun" etiketiyle kısa özet gösterilir). Seçimler yine oyuncuya sorulur.
- **Görülmemiş sahne:** "Yeni" etiketi. Atlanamaz, sayfa sayfa okunur (dokunarak hızlı geçilebilir).
- **Prologu geç** (önceki bir prolog yolu kayıtlıysa): Prologun başında ve her bölüm kapısında "Bu hayatı geçen hayatın yolundan yaşa" seçeneği. Seçilirse kalan bölümler, önceki hayatta kaydedilen yola (seçimler ve sınav kademeleri) göre kendiliğinden yaşanır. O yolun iz, bayrak, tanıdık ve Bilgi sonuçları aynen uygulanır. Hiçbir sahne "görüldü" sayılmaz, yeni dal ya da koleksiyon kazanılmaz. Geçen hayatın yolu kayıtlı değilse (eski kayıt, ilk hayat) seçenek görünmez. Geçme seçeneğini kullanıcı istedi. "Önceki hayatın yolunu tekrarlar" yorumu benim önerimdi; kullanıcı itiraz etmedi.

Ayrıntılar (benim kararlarım):
- **Hangi yol:** En son *tamamlanan* prologun yolu (rektörlüğe varılan son hayat; geçilerek yaşanmış olsa da). Bu kayıt hayat, vakıf, holding ve yol sıfırlamalarından etkilenmez; görülmüş sahneler gibi kalıcı alanda durur. Vakıf kurmak `miras.hayat`ı 1'e indirse de geçme seçeneği kaybolmaz: koşul hayat sayısı değil, kayıtlı bir yolun varlığıdır.
- **Yarıdan geçme ve uyuşmazlık:** Oyuncu bir bölüm kapısında geçmeye başlarsa kayıtlı yol o bölümden itibaren uygulanır. İzler, bayraklar ve tanıdıklar bu hayatta farklı olduğu için kayıtlı bir seçenek kilitli ya da sahnesi erişilemez olabilir. Kural: motor her zamanki gibi sıradaki sahneyi seçer; kayıtlı yolda o sahne için bir seçim varsa ve açıksa onu seçer, yoksa açık seçeneklerin ilkini seçer. Sınav anında kayıtlı kademe kullanılır, kayıt yoksa "yeterli". Test buna göre yazılır: baştan geçilen prolog kayıtlı yolu aynen üretir; yarıdan geçilende bu kural uygulanır.

### 5.5 Hayaletlerin prologdaki rolü (öneri)
Önceki hayatlar hayalet olarak oyunda var. Prologda görevi değişir: bir seçimde, o hayaletin hayatında hangi seçeneğin seçildiği soluk bir işaretle gösterilir ("Hoca hayaletin burada Şartı sor demişti"). Böylece "bu sefer başka türlü yaşa" bilgisi oyunun kendi dünyasında verilir. Bugünkü "rektörlük: prologda ders çalışır" görev yazısı buna göre değişir.

## 6. Hikâye modeli

### 6.1 Kişilik izleri
Seçimler ve sınav sonuçları gizli izler biriktirir (oyuncu değerleri bölüm sonu özetinde kaba olarak görür: "Meraklı, çevresi geniş"):

| İz | Ne anlatır | Neye yarar |
|---|---|---|
| **Merak** | Okumak, sormak, denemek | Bilim yolu sahneleri; rektörlükte Bilgi temeli |
| **Disiplin** | Çalışmak, plan, sabır | Sınav anlarını kolaylaştırır (süre, tolerans); rektörlükte tık gücü |
| **Çevre** | İnsanlarla bağ, ilişki, nezaket | Tanıdık sahneleri; rektörlükte başlangıç sevilirliği |
| **Hırs** | Risk almak, öne çıkmak, kestirme | Yönetim yolu sahneleri; rektörlükte başlangıç saygınlığı |
| **Vicdan** | Mevcut `hayat.vicdan` | Karanlık seçimler düşürür. Rektörlük, Üç Yol finali ve meydan okumalarla bugünkü bağlantısı korunur |

İzler bölüm geçtikçe birikir ve hayat boyunca kalır (yeni hayatta sıfırlanır).

**Gerçek sonuç kuralı:** Disiplin sınav anlarının zorluğunu gerçekten değiştirir. Lisede "arkadaşlarla maça git" yerine "deneme çöz" seçen oyuncunun sınav anında daha çok süresi olur. Bu yüzden seçimler kozmetik kalmaz: bugünkü kararın bedeli birkaç sahne sonra hissedilir.

### 6.2 Bayraklar ve tanıdıklar
- **Bayrak:** tek bir olayın kaydı ("ansiklopediyi iade etmedi", "dershaneye gitti", "danışmanla kavga etti"). Sonraki bölümlerde koşul olarak kullanılır.
- **Tanıdık:** prologda tanışılan, geri dönen kişiler. Her birinin bir ilişki değeri var (−2…+3). Bölümler arası süreklilik bunlarla kurulur. Taslak kadro (yazar artırabilir):
  - Çocukluk arkadaşı (Eskişehir; yıllar sonra iş isteyen ya da yardım eden kişi)
  - Fizik öğretmeni (lise; mektup yazar, ODTÜ'de referans olur)
  - Laboratuvar arkadaşı (ODTÜ; ortak makale ya da intihal hikâyesi)
  - Danışman profesör (Newcastle)
  - Rakip akademisyen (doçentlik jürisi; YÖK'te yeniden karşıya çıkar)
  - Mütevelli üyesi / sanayici (Sabancı; TÜBİTAK projelerinde geri döner, gölge hatla bağlanabilir)
  - Bakanlık bürokratı (YÖK)
  - Genç araştırmacı (TÜBİTAK; rektörlükte öğrenci/akademisyen olarak geri döner)
- **Rektörlükte geri dönüş:** İlişki değeri ve bayraklara göre, rektörlüğün gelen kutusuna ve DM kanalına tanıdık kartları düşer. Örnek: lisede ansiklopediyi iade etmemiş Hasan'a, rektörlükte komşunun oğlu bir burs başvurusu yazar. Tanıdık başına 1–3 kart; kartlar mevcut rektörlük karar kartı biçiminde (rektor.ts olayları).

### 6.3 Sınav anları
Her bölümde en az bir, dönemine özgü beceri oyunu. Süre 30–90 sn. Sonuç: parlak / yeterli / zayıf. Disiplin izi her oyunda süreyi ya da toleransı artırır. Taslak (yazar ve kurucu ayrıntıyı belirler):

| Bölüm | Sınav anı | Oyun | Kademeyi ne belirler |
|---|---|---|---|
| Eskişehir | Radyoyu sök, geri tak | Gösterilen parça sırasını hatırlayıp tekrar et (hafıza dizisi, giderek uzar) | Doğru tekrar edilen dizi uzunluğu |
| Lise | Üniversite sınavı | Zamanlı çoktan seçmeli: basit matematik, fizik, Türkçe soruları (gerçek cevaplı, soru havuzundan) | Net sayısı |
| ODTÜ | Isıl işlem deneyi | Sıcaklık eğrisini izle, doğru anda söndür (mevcut "sıcaklık" önizleme türünün genişletilmişi) | Hedef sıcaklığa yakınlık, zamanlama |
| Newcastle | Tez savunması | Jüri soruları gelir; her soruya üç cevaptan en iyisini süre dolmadan seç (İngilizce terim içerir) | Doğru cevap sayısı ve hız |
| Doçentlik | Hakem raporu | Hakem eleştirileri ile düzeltme önerilerini eşleştir | Doğru eşleşme |
| Sabancı | Kriz toplantısı | Gündem maddelerini aciliyete göre sırala (sürükle-bırak), süre sınırlı | Doğru sıraya yakınlık |
| YÖK | Mevzuat incelemesi | Taslak yönetmelikte çelişen maddeleri işaretle | Bulunan/yanlış işaret |
| TÜBİTAK | Proje değerlendirme | Sınırlı bütçeyi 6 projeye dağıt; her projenin gizli bir gerçek kalitesi var, ipuçları özetlerde | Dağıtılan bütçenin kaliteye göre verimi |

Bugünkü üç "prolog önizlemesi" (ODTÜ DM, Newcastle fırını, TÜBİTAK makalesi; `src/data/onizleme.ts`) sahne zincirine sahne olarak katılır, ayrı bir tetik olarak kalmaz. Anılar'a yazılma davranışı korunur.

### 6.4 Dallanma yapısı
- **Omurga:** Her bölümün sabit giriş ve çıkış sahneleri (biyografik duraklar).
- **Dallar:** Bölüm içinde seçime, ize, bayrağa, tanıdık ilişkisine ve sınav kademesine göre ayrılan, sonra omurgaya geri dönen kollar. Örnekler:
  - Lise sınavı zayıf → "bir yıl dershane" kolu (3–4 sahne), sonra ikinci sınav anı. Parlak → burs ve ODTÜ'ye erken taşınma kolu.
  - Newcastle: danışmanla ilişki yüksek → konferans ve sanayi ortağı kolu; düşük → laboratuvarda tek başına, veri sıkıntısı, "veri temizliği" (vicdan) seçimi.
- **Kapanış çeşitlemesi:** Her bölümün kapanış sahnesi izlere göre en az 3 varyant.
- **Hacim hedefi:** Bölüm başına bir oyunda 8–12 sahne görülür; bölümde toplam 18–30 sahne yazılır. Prolog toplamı yaklaşık 150–220 sahne. Bugünkü `HAYAT_KARARLARI` (bölüm başına dört kart, `src/data/miras.ts`) sahne tohumu olarak kullanılır: eğitim, mentor, şans ve karanlık temaları dallara dönüşür.

### 6.5 Sahne verisinin şekli
Bölüm başına bir dosya, örneğin `src/data/hikaye/<bolum>.ts`. Bir sahnenin taşıdıkları:
- kimlik (tüm hayatlarda sabit; "görüldü" kaydı ve koleksiyon bunu kullanır)
- konuşan kişi (isteğe bağlı) ve Hasan'ın ruh hâli
- sayfalar (metin listesi)
- giriş koşulu (izler, bayraklar, tanıdık ilişkisi, sınav kademesi, hayat sayısı)
- seçenekler: metin, koşul (kilitliyse gri ve neden kilitli), etkiler (iz, bayrak, tanıdık, Bilgi, vicdan), sonuç cümlesi, sonraki sahne
- ya da sınav anı: oyun türü ve parametreleri, kademeye göre sonraki sahne

Kesin tip tanımları kurucuya bırakılır. Şartlar: her sahne, motor tarafından seçilebilir olmalı; her bölümün her izlenebilir yolu çıkış sahnesine varmalı; bunlar testle doğrulanır.

## 7. Oyunun geri kalanıyla bağlantılar

### 7.1 Hayat kararı kartları
Bugünkü dört kart (ikinci hayattan itibaren her bölüm sonunda) **kalkar**. Temaları sahne dallarına taşınır. Kartların etkileri (TL, saygınlık, sevilirlik, vicdan) seçeneklerin etkilerine dağıtılır.

### 7.2 Hayalet tipi
Bugün hayalet tipi en çok seçilen kart türünden geliyor (`hayaletTipi`). Yenisi izlerden:
- Vicdan bu hayatta −3'ün altına indiyse: **Gölge**.
- Yoksa en yüksek iz: Merak → **Hoca**, Çevre → **Rehber**, Hırs → **Talihli**, Disiplin → **Öncü**.
Eşitlikte sıra: Merak, Çevre, Hırs, Disiplin. (Öneri; kurucu eşikleri dengeleyebilir.)

### 7.3 Miras ağacı
- **Kestirme yol** ("Prolog hedefleri −%8"): anlamını yitirir. Yeni anlamı: "Prolog sonunda rektörlüğe +%X Bilgi temeli" ya da "sınav anlarında süre +%X". Kurucunun seçimine bırakılır; seviye ve bedel aynı kalır, mevcut seviyeler korunur.
- **Kalem gücü** (tık gücü): rektörlükte geçerli, değişmez.
- `PROLOG_KISALMA` ve `PROLOG_TABAN` (her hayatta hedeflerin kısalması) kalkar; yerine 5.4'teki hızlı geçiş gelir.

### 7.4 Kayıt ve eski kayıtlar
- Yeni durum alanları: izler, bayraklar, tanıdıklar, şu anki bölüm ve sahne, bu hayatın yolu (seçimler ve kademeler), önceki hayatın yolu, görülmüş sahne kimlikleri (bütün hayatlar boyunca; mevcut `seenScenes` ya da yeni bir alan).
- Kayıt sürümü bir artar.
- **Prolog ortasındaki eski kayıt:** Oyuncu, bulunduğu bölümün ilk sahnesinden başlar; izler nötr. O bölüme kadar seçtiği hayat kartları varsa izlere çevrilir (eğitim → merak, mentor → çevre, şans → hırs, karanlık → vicdan −1, zaten uygulanmış).
- **Prolog ortasındaki eski kaydın yükseltmeleri ve Bilgisi:** Prolog yükseltmeleri silinir (prolog bölümlerinin `owned` girdileri sıfırlanır), eldeki Bilgi kalır. Tamamlanmış bölümler için kariyer birikimine (7.5) "ortalama yol" değerleri yazılır. Böylece rektörlük ekonomisi iki kez sayılmaz, oyuncu da kazandığı Bilgiyi kaybetmez. (Benim kararım.)
- **Rektörlükteki ya da daha ilerideki eski kayıt:** Hiçbir şey değişmez. Sahip olunan prolog yükseltmeleri o hayat bitene kadar üretmeye devam eder (bkz. 7.5). Bir sonraki hayat yeni prologla başlar.

### 7.5 Rektörlüğün Bilgi temeli (önemli)
Bugün prologda alınan yükseltmeler rektörlükte de Bilgi üretmeye devam ediyor (`rates()` bütün bölüm yükseltmelerini toplar). Yani prolog, rektörlüğün başlangıç Bilgi/sn'sini ve tık gücünü kuruyor. Ayrıca prolog sonunda eldeki Bilgi, ilk rektörlük yükseltmelerinin parasıdır (ıslak imza seti 1e12).

Yeni prologda yükseltme yok. Yerine bir **kariyer birikimi** gelir: prolog biterken izler, sınav kademeleri ve bölüm ödülleri bir Bilgi/sn tabanına, bir tık gücü tabanına ve bir başlangıç Bilgisine çevrilir. Şart:
- Ortalama bir yol (tüm sınavlar "yeterli", izler dengeli), bugünkü denge botunun rektörlüğe vardığı andaki Bilgi/sn, tık gücü ve eldeki Bilgi ile aynı mertebede olmalı.
- En iyi yol bunun en çok ~2 katı, en zayıf yol en az ~0,5 katı olmalı. Fark hissedilmeli ama rektörlük ekonomisini kırmamalı.
- Ölçüm: denge aracı (`tools/denge/`) önce mevcut kodda prolog sonu değerlerini kaydeder; yeni değerler bunlara göre ayarlanır.

Hayat Bilgisinin Miras Puanına katkısı: MP Bilgi eşiği 14 (1e14) olduğu için prolog tek başına MP getirmez; bu korunmalı.

### 7.6 Rektörlüğe başlangıç
Prolog sonunda bugünkü başlangıç statlarının üstüne:
- Sevilirlik: Çevre izinden en çok +10
- Saygınlık: Hırs izinden en çok +10
- Vicdan: prologda biriken değer (bugün de böyle)
- Tanıdık kartları rektörlük olay havuzuna eklenir (6.2)
- Rektörlüğün giriş sahnesi (Nurten Hanım) yaşanan yola göre bir cümle değişir.

### 7.7 Koleksiyon
Yeni bir koleksiyon başlığı: **Hayat defteri.** Bölüm başına görülmüş sahne yüzdesi, görülmüş kapanış varyantları, tanınan kişiler. Koleksiyon yüzdesine eklenir. Mevcut "dönüm" sahneleri (`donum:`) yeni kapanış sahneleriyle eşlenir ya da yerine geçer.

### 7.8 Meydan okumalar
Prolog seçimlerinin vicdana etkisi bugünkü gibi sayılır. Etkin bir meydan okumayı bozacak seçeneğin (örneğin Temiz el sürerken vicdanı 0'ın altına indirecek seçenek) üstünde uyarı etiketi olur ("Temiz el bozulur"). Seçenek kilitlenmez; oyuncu bilerek seçebilir. (Benim kararım.)

### 7.9 Dönem puanları
Prolog hikâyesi dönem temalarına girmez. Ancak "Mesai Haftası" kararları sayar: prolog seçimleri karar sayacına **sayılmaz** (yoksa okuma hızı puan olur).

## 8. Denge ve doğrulama
- Denge botu (`tools/denge/oyuncu.ts`) prologu hikâye olarak oynamalı: seçim politikası (rastgele / iz odaklı) ve arketipe göre sınav kademesi dağılımı. Rahat: çoğunlukla yeterli. Ortalama: yeterli + bazen parlak. Tutkulu: çoğunlukla parlak.
- Ölçülecekler: prolog süresi (okuma hızı varsayımıyla), rektörlüğe varıştaki Bilgi/sn ve Bilgi (7.5'teki band), ilk vakıf ve ilk holding günü (bugünkü: ilk vakıf 2–4 hafta, ilk holding 3–4 ay; bozulmamalı).
- Testler: her bölümde her yol çıkışa varır; her sahne en az bir yoldan erişilebilir; koşulsuz kilitlenen seçenek yok; geçme seçeneği önceki yolu aynen uygular; eski kayıt taşıma.
- Ekran görüntüsüyle (Playwright, mevcut `shot2.cjs` benzeri) her bölümden bir sahne, bir sınav anı ve bir bölüm sonu özeti kontrol edilir.

## 9. Görseller
- Masa sahneleri: mevcut sekiz evre katmanı kullanılır.
- Tanıdık portreleri: 8 yeni karakter portresi gerekir. Gemini (Nano Banana) promptları `GORSEL-PROMPTLARI.md` dosyasına eklenir; kullanıcı çizdirir. Portre gelene kadar adın baş harfiyle stilize bir yer tutucu çerçeve gösterilir.
- Sınav anları arayüzü CSS ile çizilir (mevcut minigame panellerinin dilinde).

## 10. Kurucuya bırakılanlar
- Sahne tiplerinin kesin TypeScript tanımı, dosya bölünmesi, motor API'si.
- Sınav anlarının ayrıntılı kuralları ve zorluk eğrisi (6.3'teki kademeleri sağlayacak biçimde).
- Bütün sahne metinleri. Ton, uzunluk ve kurallar 2. ve 5.1'de. Gerçek duraklar TASARIM.md'deki kaynaklara uyar.
- İz eşikleri, kariyer birikiminin formülü (7.5'teki banda uyacak biçimde), Kestirme yol'un yeni anlamı.
- Hayalet işaretinin (5.5) görünümü.
- Uygulama sırası. Öneri: önce motor + bir bölüm (Eskişehir) uçtan uca, sonra kalan yedi bölüm.

**Yayın (benim kararım):** Eski tıklamalı prolog ile yeni prolog karışık çalışmaz. Bütün iş geliştirme dalında yapılır; sekiz bölümün tamamı, kayıt taşıma ve denge ölçümü bitince tek seferde `main`'e (yayına) gider. Karışık mod kodu yazılmaz.
