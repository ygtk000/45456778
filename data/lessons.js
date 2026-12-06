/* =====================================================================
   📚 data/lessons.js — UYGULAMANIN "DERS KİTABI"
   ---------------------------------------------------------------------
   Bu dosya nedir?
   Burası uygulamanın içerik deposu. Ekranda okuduğun bütün dersler,
   benzetmeler, sorular ve tekrar kartları burada yazılı duruyor.

   Bir benzetmeyle: app.js bir öğretmense, bu dosya onun elindeki
   ders kitabıdır. Öğretmen (app.js) kitabı açar, sayfayı okur ve
   tahtaya (ekrana) yazar. Kitap kendi başına hiçbir şey yapmaz;
   sadece bilgiyi düzenli bir şekilde saklar.

   Burada tam olarak ne oluyor?
   - "window.LESSONS_DATA" adında büyük bir bilgi kutusu oluşturuyoruz.
     (window = tarayıcının herkesin görebildiği ortak masası. Bu kutuyu
     oraya koyuyoruz ki app.js de gelip alabilsin.)
   - İçinde iki ana bölüm var:
       1) modules  → V1'in 6 dersi (her biri 5 adımlık bir yolculuk)
       2) roadmap  → Henüz kilitli olan gelecek fazlar (Faz 2–5)
   - Yeni bir ders eklemek istersen, "modules" listesine aynı kalıpta
     yeni bir parça eklemen yeterli. app.js onu otomatik gösterir.

   Bir dersin kalıbı (şablonu) şöyle:
     id          → Dersin kimlik numarası (ör. "m1"). Hafızada bu adla tutulur.
     analogy     → 1. adım: Günlük hayat benzetmesi
     concept     → 2. adım: Asıl kavram + "teknik dünyada karşılığı" + "neden bilmelisin"
     example     → 3. adım: Gerçek hayattan örnek + Terim Kutusu
     quiz        → 4. adım: 3 soruluk mini kontrol (her şıkkın açıklaması var)
     recap       → 5. adım: Kendi cümlelerinle özet için ipucu
     reviewCards → Aralıklı tekrar motoruna düşecek "kritik kavram" kartları
   ===================================================================== */

window.LESSONS_DATA = {
  version: 1,

  /* -------------------------------------------------------------------
     V1 MÜFREDATI — 6 TEMEL MODÜL
     ------------------------------------------------------------------- */
  modules: [
    /* ===============================================================
       MODÜL 1 — BİLGİSAYAR NASIL DÜŞÜNÜR?
       =============================================================== */
    {
      id: "m1",
      number: 1,
      icon: "🧠",
      title: "Bilgisayar Nasıl Düşünür?",
      tagline: "Donanım, yazılım, işletim sistemi, 0 ve 1'ler, dosyalar ve klasörler.",
      minutes: 12,

      analogy: {
        title: "Bir piyano, bir nota defteri ve bir orkestra şefi",
        body: [
          `Bir piyano düşün. Tuşlarına dokunabilirsin, ağırdır, kapağını açıp içindeki telleri görebilirsin. Ama piyano tek başına <strong>hiçbir şarkı çalmaz</strong>. Bir şarkının çalması için birinin ona <strong>notaları</strong>, yani "hangi tuşa, hangi sırayla, ne kadar süre basılacağını" söylemesi gerekir.`,
          `İşte bilgisayar da tam böyledir. Elle dokunabildiğin kısmı (kasa, ekran, klavye) <strong>piyanodur</strong>. Onu bir şeyler yapmaya ikna eden talimatlar ise <strong>nota defteridir</strong>.`,
          `Peki bir konserde onlarca müzisyen aynı anda çalıyorsa, kim "şimdi sen, sonra sen" der? <strong>Orkestra şefi</strong>. Bilgisayarda da aynı anda müzik dinleyip, internette gezinip, fotoğraf düzenleyebilmeni sağlayan bir şef vardır.`,
          `Son olarak: Piyanonun içindeki her tel ya titreşir ya titreşmez. Ortası yoktur. Bilgisayarın en derin seviyesinde de her şey böyle iki durumludur: <strong>açık ya da kapalı</strong>, tıpkı bir ışık anahtarı gibi.`
        ]
      },

      concept: {
        title: "Donanım, yazılım ve aradaki şef",
        body: [
          `<strong>Donanım</strong> (İngilizcesi <em>hardware</em>): Bilgisayarın elle dokunabildiğin fiziksel parçalarıdır. Ekran, klavye, fare, kasanın içindeki çipler… Hepsi donanımdır.`,
          `Donanımın en önemli üç parçasını bir mutfak gibi düşünebilirsin:`,
          `<ul>
            <li><strong>İşlemci (CPU)</strong> = <em>Aşçı</em>. Bütün işi o yapar; hesaplar, karar verir. Saniyede milyarlarca küçük iş yapabilir.</li>
            <li><strong>RAM (Bellek)</strong> = <em>Tezgâh</em>. Aşçının o an üzerinde çalıştığı malzemeler burada durur. Hızlıdır ama bilgisayar kapanınca tezgâh temizlenir.</li>
            <li><strong>Depolama (Disk / SSD)</strong> = <em>Kiler</em>. Her şeyin kalıcı olarak saklandığı yer. Bilgisayarı kapatsan da fotoğrafların burada kalır.</li>
          </ul>`,
          `<strong>Yazılım</strong> (<em>software</em>): Donanıma ne yapacağını söyleyen talimatlar bütünüdür. Dokunamazsın ama etkisini görürsün. WhatsApp, oyunlar, şu an kullandığın bu uygulama… hepsi yazılımdır.`,
          `<strong>İşletim Sistemi</strong> (<em>Operating System</em>, kısaca OS): Orkestra şefi olan özel yazılımdır. Windows, macOS, Android, iOS birer işletim sistemidir. Hangi uygulamanın ne zaman işlemciyi kullanacağına, hangi dosyanın nerede duracağına o karar verir.`,
          `<strong>0 ve 1'ler (Bit ve Byte):</strong> Bilgisayarın içindeki milyarlarca minicik elektronik anahtar ya "elektrik var" (1) ya "elektrik yok" (0) durumundadır. Bu tek bir açık/kapalı bilgisine <strong>bit</strong> denir. 8 bit yan yana gelince <strong>1 byte</strong> olur. Örneğin büyük "A" harfi bilgisayarda <code>01000001</code> olarak saklanır. Bir fotoğraf, bir şarkı, bir yazı… hepsi sonunda devasa 0–1 dizileridir.`,
          `<strong>Dosya ve Klasör Hiyerarşisi:</strong> Kilerdeki (diskteki) bilgiler rastgele durmaz. <em>Klasörler</em> çekmeceler gibidir, <em>dosyalar</em> da çekmecelerin içindeki kâğıtlar. Çekmecelerin içinde başka çekmeceler olabilir. Bir dosyanın tam yerini anlatan tarife <strong>dosya yolu</strong> denir: <code>Belgeler/Okul/odev.pdf</code> gibi.`
        ],
        bridge: `Teknik dünyada "bilgisayar" dediğimiz şey aslında donanım + işletim sistemi + uygulamalar üçlüsüdür. Bir yazılımcı kod yazdığında, aslında işletim sistemi aracılığıyla donanıma talimat göndermiş olur.`,
        why: `Bunu bilmen gerekiyor çünkü ileride öğreneceğin her şey (internet, kod, veri) bu temelin üstüne kurulur. "Bu bir donanım sorunu mu, yazılım sorunu mu?" sorusunu sorabilmek, bir sorunu çözmenin yarısıdır.`
      },

      example: {
        title: "Telefonunla bir fotoğraf çektiğinde ne olur?",
        body: [
          `<ol>
            <li>Parmağınla deklanşöre dokunursun. Ekran ve kamera <strong>donanımdır</strong>.</li>
            <li>Kamera <strong>uygulaması</strong> (yazılım) bu dokunuşu fark eder ve "fotoğraf çek" talimatı verir.</li>
            <li><strong>İşletim sistemi</strong> (Android veya iOS) kameranın kullanılmasına izin verir, işlemciye iş sırasını ayarlar.</li>
            <li><strong>İşlemci</strong> kameradan gelen ışık bilgisini milyonlarca 0 ve 1'e çevirir. Bu sırada veriler <strong>RAM</strong>'de (tezgâhta) bekler.</li>
            <li>Sonuç bir <strong>dosya</strong> olarak (ör. <code>IMG_2041.jpg</code>) depolamaya, <code>DCIM/Camera</code> <strong>klasörüne</strong> kaydedilir.</li>
          </ol>`,
          `Gördüğün gibi tek bir "çıt" sesinin arkasında donanım, yazılım, işletim sistemi, bitler ve klasörler birlikte çalışıyor.`
        ],
        terms: [
          { term: "Donanım (Hardware)", def: "Bilgisayarın dokunabildiğin fiziksel parçaları: ekran, klavye, işlemci, disk." },
          { term: "Yazılım (Software)", def: "Donanıma ne yapacağını söyleyen, dokunamadığın talimatlar: uygulamalar, oyunlar." },
          { term: "İşletim Sistemi (OS)", def: "Donanım ile uygulamalar arasındaki yönetici yazılım: Windows, macOS, Android, iOS." },
          { term: "İşlemci (CPU)", def: "Bilgisayarın 'aşçısı'. Bütün hesaplamaları ve kararları yapan çip." },
          { term: "RAM (Bellek)", def: "O an kullanılan bilgilerin durduğu hızlı ama geçici 'tezgâh'. Cihaz kapanınca silinir." },
          { term: "Bit / Byte", def: "Bit: tek bir 0 ya da 1. Byte: 8 bitlik paket. 1 harf ≈ 1 byte." },
          { term: "Dosya Yolu", def: "Bir dosyanın hangi klasörlerin içinde durduğunu anlatan adres: Belgeler/Okul/odev.pdf" }
        ]
      },

      quiz: [
        {
          q: "Aşağıdakilerden hangisi bir DONANIM örneğidir?",
          options: [
            { text: "WhatsApp uygulaması", correct: false, explain: "WhatsApp'a dokunamazsın; o bir talimatlar bütünü, yani yazılımdır. Ekranda görünmesi onu donanım yapmaz." },
            { text: "Klavye", correct: true, explain: "Doğru! Klavye elle dokunabildiğin fiziksel bir parçadır. Donanımın en basit tanımı budur: dokunabiliyorsan donanımdır." },
            { text: "Windows", correct: false, explain: "Windows bir işletim sistemidir, yani çok özel bir yazılımdır. Bilgisayarın içinde 'çalışır' ama fiziksel bir parça değildir." },
            { text: "Bir fotoğraf dosyası", correct: false, explain: "Fotoğraf dosyası diskte saklanan 0 ve 1'lerden oluşan bir veridir. Diskin kendisi donanımdır ama içindeki dosya değildir." }
          ]
        },
        {
          q: "İşletim sisteminin (Android, Windows vb.) temel görevi nedir?",
          options: [
            { text: "Sadece internete bağlanmayı sağlamak", correct: false, explain: "İnternet bağlantısı işletim sisteminin yaptığı işlerden sadece biri. Asıl görevi çok daha geniş: bütün düzeni yönetmek." },
            { text: "Donanım ile uygulamalar arasında yönetici ve aracı olmak", correct: true, explain: "Aynen öyle! Orkestra şefi gibi; hangi uygulamanın işlemciyi, belleği, kamerayı ne zaman kullanacağına o karar verir." },
            { text: "Bilgisayarı fiziksel olarak soğutmak", correct: false, explain: "Soğutma işini fan gibi donanım parçaları yapar. İşletim sistemi fanı yönetebilir ama asıl görevi soğutmak değildir." }
          ]
        },
        {
          q: "1 byte kaç bitten oluşur?",
          options: [
            { text: "2 bit", correct: false, explain: "Bitin iki durumu (0 veya 1) vardır ama byte iki bit değildir. Bu ikisini karıştırmak çok yaygındır." },
            { text: "8 bit", correct: true, explain: "Doğru! 8 tane 0/1 yan yana gelince 1 byte olur. Örneğin 'A' harfi = 01000001 (tam 8 hane)." },
            { text: "1000 bit", correct: false, explain: "1000 sayısı 'kilo' kelimesinden aklına gelmiş olabilir (kilobyte ≈ 1000 byte). Ama tek bir byte sadece 8 bittir." }
          ]
        }
      ],

      recap: {
        prompt: "Donanım ile yazılım arasındaki farkı ve işletim sisteminin rolünü kendi cümlelerinle 1–2 cümlede anlat.",
        placeholder: "Örn: Donanım dokunabildiğim piyano, yazılım ise onu çaldıran notalar. İşletim sistemi de…"
      },

      reviewCards: [
        { id: "m1c1", q: "Donanım ile yazılım arasındaki fark nedir?", a: "Donanım dokunabildiğin fiziksel parçalardır (piyano). Yazılım ise donanıma ne yapacağını söyleyen talimatlardır (notalar)." },
        { id: "m1c2", q: "İşletim sistemi ne işe yarar? Bir benzetmeyle anlat.", a: "Orkestra şefi gibidir: donanım ile uygulamalar arasında aracıdır, kaynakları (işlemci, bellek, dosyalar) yönetir. Örn: Windows, Android." },
        { id: "m1c3", q: "Bit ve byte nedir?", a: "Bit, tek bir açık/kapalı (1/0) bilgisidir. 8 bit yan yana gelince 1 byte olur. Bir harf yaklaşık 1 byte yer kaplar." },
        { id: "m1c4", q: "CPU, RAM ve Disk'i mutfak benzetmesiyle eşleştir.", a: "CPU = aşçı (işi yapan), RAM = tezgâh (o an kullanılan, geçici), Disk = kiler (kalıcı depo)." }
      ]
    },

    /* ===============================================================
       MODÜL 2 — İNTERNET VE WEB NASIL ÇALIŞIR?
       =============================================================== */
    {
      id: "m2",
      number: 2,
      icon: "🌍",
      title: "İnternet ve Web Nasıl Çalışır?",
      tagline: "İstemci–sunucu, IP adresi, DNS ve tarayıcının perde arkası.",
      minutes: 14,

      analogy: {
        title: "Bir restoran, bir adres ve bir telefon rehberi",
        body: [
          `Akşam yemeği için bir restorana gittiğini düşün. Sen <strong>müşterisin</strong>: masaya oturur, menüden seçip <strong>sipariş verirsin</strong>. Mutfak ise siparişini alır, hazırlar ve sana bir <strong>tabak</strong> olarak geri gönderir.`,
          `Sen mutfağa girip yemeği kendin yapmazsın; sadece istersin. Mutfak da senin evine gelmez; sadece hazırlar ve gönderir. İkiniz arasında net bir iş bölümü vardır.`,
          `Peki o restorana nasıl ulaştın? Önce restoranın <strong>adını</strong> biliyordun ("Lezzet Durağı"). Ama taksiciye ad yetmez; ona <strong>açık adres</strong> lazım. Adresi bulmak için de bir <strong>rehbere</strong> (ya da harita uygulamasına) bakarsın: "Lezzet Durağı → Çiçek Sokak No: 12".`,
          `İnternette bir siteye girdiğin her an, saniyenin çok küçük bir kısmında tam olarak bu sahne yaşanıyor.`
        ]
      },

      concept: {
        title: "İstemci, sunucu, IP ve DNS",
        body: [
          `<strong>İnternet</strong>: Dünyadaki milyarlarca bilgisayarı birbirine bağlayan devasa bir <em>yol ağıdır</em>. Kablolar, deniz altı fiberleri, Wi-Fi ve mobil şebekelerden oluşur.`,
          `<strong>Web</strong> (World Wide Web): Bu yolların üzerindeki <em>dükkânlar ve vitrinlerdir</em>, yani web siteleri. Yani internet ≠ web. E-posta, online oyunlar, WhatsApp mesajları da interneti kullanır ama "web sitesi" değildir.`,
          `<strong>İstemci</strong> (<em>client</em>) = Müşteri. Bir şey <em>isteyen</em> taraftır. Telefonundaki tarayıcı (Chrome, Safari) bir istemcidir.`,
          `<strong>Sunucu</strong> (<em>server</em>) = Mutfak. İstekleri bekleyen, hazırlayan ve <em>yanıt</em> gönderen bilgisayardır. Genellikle bir veri merkezinde 7/24 açık durur.`,
          `<strong>IP Adresi</strong> = Açık adres. İnternete bağlı her cihazın bir numarası vardır, ör. <code>142.250.187.110</code>. Bilgisayarlar birbirini bu numaralarla bulur.`,
          `<strong>DNS</strong> (Domain Name System / Alan Adı Sistemi) = Telefon rehberi. İnsanlar <code>google.com</code> gibi isimleri hatırlar; bilgisayarlar ise IP numaralarını. DNS, ismi numaraya çeviren rehberdir.`,
          `<strong>Tarayıcının perde arkasında yaptıkları</strong> (sen sadece adresi yazıp Enter'a basarsın):`,
          `<ol>
            <li><strong>Adresi okur:</strong> <code>https://ornek.com/menu</code></li>
            <li><strong>DNS'e sorar:</strong> "ornek.com'un IP adresi ne?" → <code>93.184.216.34</code></li>
            <li><strong>Sunucuya bağlanır</strong> ve (https ise) güvenli, şifreli bir hat kurar.</li>
            <li><strong>İstek gönderir:</strong> "Bana /menu sayfasını verir misin?"</li>
            <li><strong>Yanıtı alır:</strong> Sunucu HTML, CSS, JavaScript dosyalarını ve resimleri yollar.</li>
            <li><strong>Sayfayı çizer:</strong> Gelen dosyaları okuyup ekranda gördüğün sayfayı oluşturur.</li>
          </ol>`
        ],
        bridge: `Teknik dünyada bu konuşmanın dili <strong>HTTP</strong>'dir (müşteri ile mutfağın ortak sipariş dili). Sonuna "S" eklenmiş hâli <strong>HTTPS</strong> ise konuşmanın şifreli yapıldığını, yani aradaki kimsenin siparişini okuyamayacağını gösterir. Adres çubuğundaki kilit simgesi bunu anlatır.`,
        why: `Bunu bilmen gerekiyor çünkü yazacağın her web uygulaması bu istemci–sunucu dansının bir parçası olacak. "Site açılmıyor" dediğinde sorunun rehberde mi (DNS), yolda mı (internet) yoksa mutfakta mı (sunucu) olduğunu ayırt edebilmek seni gerçek bir problem çözücü yapar.`
      },

      example: {
        title: "Telefonundan hava durumuna baktığında",
        body: [
          `Tarayıcına <code>havadurumu.com</code> yazdın ve Enter'a bastın:`,
          `<ol>
            <li>Telefonun (istemci) önce DNS rehberine sordu: "havadurumu.com nerede?" Rehber bir IP numarası verdi.</li>
            <li>Telefon o numaradaki sunucuya HTTPS ile güvenli bir istek yolladı: "İstanbul için bugünün sayfası lütfen."</li>
            <li>Sunucu (mutfak) güncel verileri topladı, sayfayı hazırladı ve yanıt olarak gönderdi.</li>
            <li>Tarayıcın gelen HTML, CSS ve JavaScript'i okuyup ekrana "☀️ 24°C" yazdı.</li>
          </ol>`,
          `Bütün bu yolculuk genellikle <strong>yarım saniyeden kısa</strong> sürer. Bu arada veri, belki de denizin altındaki kablolardan geçerek başka bir ülkeye gidip geri geldi!`,
          `<strong>Şu an kullandığın uygulama da aynı yoldan geldi:</strong> İlk açtığında tarayıcın GitHub'ın sunucusundan bu dosyaları istedi. Fark şu: bu uygulama dosyaları bir kez aldıktan sonra cihazına kaydediyor, bu yüzden internet olmasa da açılabiliyor (bunu Modül 6'da göreceğiz).`
        ],
        terms: [
          { term: "İnternet", def: "Dünyadaki bilgisayarları birbirine bağlayan devasa ağ (yol sistemi)." },
          { term: "Web", def: "İnternet üzerinde çalışan web siteleri ve sayfalar bütünü (yoldaki dükkânlar)." },
          { term: "İstemci (Client)", def: "Bir şey isteyen taraf. Örn: tarayıcın, telefonundaki uygulama." },
          { term: "Sunucu (Server)", def: "İstekleri karşılayıp yanıt gönderen, sürekli açık duran bilgisayar." },
          { term: "IP Adresi", def: "İnternetteki her cihazın numaralı adresi. Örn: 93.184.216.34" },
          { term: "DNS", def: "Alan adlarını (google.com) IP numaralarına çeviren 'telefon rehberi'." },
          { term: "URL", def: "Bir sayfanın tam adresi: https://ornek.com/menu" },
          { term: "HTTP / HTTPS", def: "Tarayıcı ile sunucunun konuştuğu dil. HTTPS = şifreli (kilitli) hâli." }
        ]
      },

      quiz: [
        {
          q: "DNS'in görevi nedir?",
          options: [
            { text: "Web sitelerini tasarlamak", correct: false, explain: "Tasarım HTML ve CSS ile yapılır. DNS'in sayfanın nasıl göründüğüyle hiçbir ilgisi yoktur." },
            { text: "Alan adlarını (ör. google.com) IP adreslerine çevirmek", correct: true, explain: "Tam olarak bu! DNS bir telefon rehberi gibi: sen ismi bilirsin, rehber sana numarayı (IP adresini) verir." },
            { text: "İnternet hızını artırmak", correct: false, explain: "DNS hızlı çalışırsa siteler biraz daha çabuk açılabilir ama görevi hız artırmak değil, isim → numara çevirisi yapmaktır." }
          ]
        },
        {
          q: "Telefonundaki tarayıcı (Chrome / Safari) bu ilişkide hangi roldedir?",
          options: [
            { text: "Sunucu", correct: false, explain: "Sunucu, istekleri karşılayıp yanıt veren 'mutfak'tır. Tarayıcın ise sayfa isteyen taraftır, yani tam tersi." },
            { text: "İstemci", correct: true, explain: "Doğru! Tarayıcın restorandaki müşteri gibidir: sipariş (istek) verir, tabağı (yanıtı) alır." },
            { text: "DNS", correct: false, explain: "DNS bir rehber hizmetidir; tarayıcı DNS'e soru sorar ama kendisi DNS değildir." }
          ]
        },
        {
          q: "İnternet ile Web arasındaki ilişki için hangisi doğrudur?",
          options: [
            { text: "İkisi tamamen aynı şeydir", correct: false, explain: "Günlük dilde öyle kullanılsa da aynı değiller. WhatsApp mesajı interneti kullanır ama bir web sitesi değildir." },
            { text: "Web, internet üzerinde çalışan hizmetlerden biridir", correct: true, explain: "Evet! İnternet yollar ağıdır; web ise bu yollardaki dükkânlardır (siteler). E-posta, oyunlar da aynı yolları kullanan başka hizmetlerdir." },
            { text: "İnternet, web'in bir parçasıdır", correct: false, explain: "Tam tersi: Önce yollar (internet) vardır, dükkânlar (web) onun üzerinde kurulur." }
          ]
        }
      ],

      recap: {
        prompt: "Bir web sitesine girdiğinde arka planda neler olduğunu restoran ve rehber benzetmesiyle kendi cümlelerinle anlat.",
        placeholder: "Örn: Tarayıcım müşteri gibi önce rehbere (DNS) adresi sorar, sonra mutfağa (sunucu)…"
      },

      reviewCards: [
        { id: "m2c1", q: "İstemci ve sunucu nedir? Restoran benzetmesiyle anlat.", a: "İstemci isteyen taraftır (müşteri / tarayıcı). Sunucu isteği hazırlayıp yanıt veren taraftır (mutfak / veri merkezindeki bilgisayar)." },
        { id: "m2c2", q: "DNS ne işe yarar?", a: "Telefon rehberi gibi: google.com gibi akılda kalan isimleri, bilgisayarların kullandığı IP numaralarına çevirir." },
        { id: "m2c3", q: "Adres çubuğuna bir site yazıp Enter'a basınca kabaca hangi adımlar olur?", a: "1) DNS'e IP sorulur 2) Sunucuya bağlanılır 3) İstek gönderilir 4) HTML/CSS/JS yanıtı gelir 5) Tarayıcı sayfayı çizer." },
        { id: "m2c4", q: "HTTP ile HTTPS arasındaki fark nedir?", a: "İkisi de tarayıcı–sunucu konuşma dilidir. HTTPS şifrelidir: aradakiler konuşmayı okuyamaz. Kilit simgesi bunu gösterir." }
      ]
    },

    /* ===============================================================
       MODÜL 3 — KODLAMA VE PROGRAMLAMA MANTIĞI
       =============================================================== */
    {
      id: "m3",
      number: 3,
      icon: "🍳",
      title: "Kodlama ve Programlama Mantığı",
      tagline: "Algoritma = tarif, değişken = etiketli kutu, koşul = yol ayrımı, döngü = tekrar.",
      minutes: 15,

      analogy: {
        title: "Menemen tarifi yazmak",
        body: [
          `Hiç mutfağa girmemiş bir arkadaşına menemen tarifi yazdığını düşün. "Biraz yağ koy, sonra domatesleri pişir" dersen arkadaşın takılır: <em>Ne kadar yağ? Hangi tencere? Domatesler doğranacak mı?</em>`,
          `İyi bir tarif şöyledir:`,
          `<ol>
            <li>Tavaya <strong>2 yemek kaşığı</strong> zeytinyağı koy.</li>
            <li>Ocağı orta ateşte yak.</li>
            <li>Biberleri doğra ve tavaya ekle.</li>
            <li><strong>Eğer</strong> domatesler suluysa 5 dakika fazla pişir, <strong>değilse</strong> direkt devam et.</li>
            <li><strong>3 yumurtayı</strong> tek tek kır ve tavaya ekle.</li>
            <li>Yumurtalar pişene <strong>kadar</strong> karıştır.</li>
          </ol>`,
          `Fark ettin mi? Bu tarifte <strong>sıralı adımlar</strong>, <strong>ölçüler</strong> (2 kaşık, 3 yumurta), <strong>kararlar</strong> (eğer suluysa…) ve <strong>tekrarlar</strong> (tek tek kır, pişene kadar karıştır) var. Programlamanın dört temel taşı tam olarak bunlardır.`
        ]
      },

      concept: {
        title: "Algoritma, değişken, koşul ve döngü",
        body: [
          `<strong>Programlama</strong>: Bilgisayara ne yapacağını, onun anlayacağı bir dilde, adım adım yazmaktır. Önemli bir gerçek: <em>Bilgisayar asla tahmin etmez</em>. Hiç mutfağa girmemiş o arkadaştan bile daha "saf"tır; sadece yazılanı harfiyen yapar.`,
          `<strong>1. Algoritma = Tarif.</strong> Bir problemi çözmek için izlenen, sırası belli adımlar listesidir. Daha bilgisayara tek satır yazmadan önce kâğıt üzerinde bile kurulabilir.`,
          `<strong>2. Değişken = Etiketli kutu.</strong> Bir bilgiyi saklamak için açtığın, üzerine isim yazdığın kutudur. İçindeki değer zamanla değişebilir, bu yüzden "değişken" denir.`,
          `<pre><code>let yumurtaSayisi = 3;      // "yumurtaSayisi" etiketli kutuya 3 koy
let kullaniciAdi = "Ayşe";  // yazı da saklanabilir</code></pre>`,
          `<strong>3. Koşul = Yol ayrımı.</strong> "Eğer şu doğruysa bunu yap, değilse şunu yap." Programın karar vermesini sağlar.`,
          `<pre><code>if (domatesSulu) {
  pisir(5);       // eğer suluysa: 5 dk daha pişir
} else {
  devamEt();      // değilse: devam et
}</code></pre>`,
          `<strong>4. Döngü = Tekrar.</strong> Aynı işi defalarca yazmak yerine "şu kadar kez yap" ya da "şu olana kadar yap" demektir.`,
          `<pre><code>for (let i = 1; i &lt;= yumurtaSayisi; i++) {
  yumurtaKir(i);  // 1., 2., 3. yumurtayı kır
}</code></pre>`,
          `Ayrıca sık kullanılan adımları paketleyip bir isim verebilirsin; buna <strong>fonksiyon</strong> denir. "Yumurta kır" bir fonksiyondur: her seferinde nasıl kırılacağını baştan anlatmazsın, sadece adını söylersin.`
        ],
        bridge: `Teknik dünyada hangi programlama dilini öğrenirsen öğren (JavaScript, Python, Java…), hepsinde bu dört yapı vardır. Diller sadece "yazım şekli" bakımından farklıdır, tıpkı aynı tarifin Türkçe veya İngilizce yazılabilmesi gibi.`,
        why: `Bunu bilmen gerekiyor çünkü kod yazmanın asıl zor kısmı "yazmak" değil, <strong>düşünmektir</strong>. Bir problemi küçük, net adımlara bölebiliyorsan, hangi dili öğrendiğin çok az fark eder. Bir hata (bug) gördüğünde de "Hangi adım yanlış? Hangi kutuda yanlış değer var?" diye sorarak onu bulursun.`
      },

      example: {
        title: "Bu uygulamanın kendisinden gerçek bir örnek",
        body: [
          `Şu an kullandığın uygulamanın <code>app.js</code> dosyasında, ilerleme çubuğunu hesaplayan kısım aslında tam bu dört yapıyı kullanıyor. Basitleştirilmiş hâli:`,
          `<pre><code>let tamamlanan = 0;                 // değişken: sayaç kutusu

for (const modul of moduller) {      // döngü: 6 modülü tek tek gez
  if (modul.durum === "bitti") {     // koşul: bitti mi?
    tamamlanan = tamamlanan + 1;     // evetse sayacı 1 artır
  }
}

let yuzde = (tamamlanan / 6) * 100; // sonuç: yüzde kaç bitti?</code></pre>`,
          `Bu kodu Türkçe okuyalım: "Bir sayaç kutusu aç, içine 0 koy. Modülleri tek tek gez. Eğer bir modül bitmişse sayacı bir artır. Sonunda biten sayısını 6'ya bölüp 100 ile çarp." İşte bu bir <strong>algoritmadır</strong>!`,
          `Ana Ekrandaki yeşil çubuğun dolduğunu gördüğünde, arkada tam olarak bu tarif çalışıyor.`
        ],
        terms: [
          { term: "Algoritma", def: "Bir problemi çözmek için izlenen, sırası belli adımlar (tarif)." },
          { term: "Program / Kod", def: "Algoritmanın bilgisayarın anlayacağı bir dilde yazılmış hâli." },
          { term: "Değişken", def: "İçine bilgi koyduğun, üzerinde ismi yazan kutu. Örn: let yas = 25;" },
          { term: "Koşul (if / else)", def: "'Eğer… ise… değilse…' kararları. Programın yol ayrımları." },
          { term: "Döngü (for / while)", def: "Bir işi belirli sayıda ya da bir şart sağlanana kadar tekrarlamak." },
          { term: "Fonksiyon", def: "Bir işi paketleyip isim verdiğin, istediğin zaman çağırdığın mini tarif." },
          { term: "Hata (Bug)", def: "Programın beklenenden farklı davranmasına yol açan yanlış adım." }
        ]
      },

      quiz: [
        {
          q: "Programlamada 'değişken' en iyi hangi benzetmeyle anlatılır?",
          options: [
            { text: "Bir yol ayrımı", correct: false, explain: "Yol ayrımı 'koşul'u (if/else) anlatır: programın karar verdiği yerler. Değişken ise bilgi saklamakla ilgilidir." },
            { text: "Üzerinde ismi yazan, içine bilgi koyduğun bir kutu", correct: true, explain: "Harika! 'yumurtaSayisi' etiketli kutuya 3 koyarsın; daha sonra içeriği değiştirebilirsin. Bu yüzden adı 'değişken'." },
            { text: "Sürekli dönen bir çark", correct: false, explain: "Dönen/tekrarlayan bir şey 'döngü'yü çağrıştırır. Değişken tekrar etmez, sadece bir değeri saklar." }
          ]
        },
        {
          q: "'Eğer kullanıcı giriş yaptıysa profilini göster, yapmadıysa giriş ekranını göster.' Bu hangi yapıya örnektir?",
          options: [
            { text: "Döngü", correct: false, explain: "Burada hiçbir şey tekrarlanmıyor. Sadece iki seçenekten biri seçiliyor; bu bir karar anıdır." },
            { text: "Değişken", correct: false, explain: "'Giriş yaptı mı?' bilgisi bir değişkende saklanabilir, ama cümlenin anlattığı şey bir karar vermektir." },
            { text: "Koşul (if / else)", correct: true, explain: "Doğru! 'Eğer… ise… değilse…' kalıbı koşulun ta kendisidir. Program bir yol ayrımında hangi yola gideceğine karar veriyor." }
          ]
        },
        {
          q: "100 öğrencinin her birine aynı tebrik mesajını göndermek istiyorsun. En akıllıca yol hangisi?",
          options: [
            { text: "Mesaj gönderme kodunu 100 kez alt alta yazmak", correct: false, explain: "Çalışır ama çok yorucu ve hataya açıktır. 101. öğrenci gelince tekrar kopyalaman gerekir. Bilgisayara tekrarı yaptırmanın daha iyi yolu var." },
            { text: "Bir döngü kullanarak listedeki her öğrenci için mesajı tekrarlamak", correct: true, explain: "Kesinlikle! Döngü 'listedeki her öğrenci için şunu yap' demenin yoludur. 100 de olsa 10.000 de olsa aynı birkaç satır yeter." },
            { text: "Bunun için bir koşul yazmak", correct: false, explain: "Koşul karar vermek içindir. Burada karar değil, aynı işin tekrarı gerekiyor. (Döngünün içinde koşul kullanılabilir ama asıl araç döngüdür.)" }
          ]
        }
      ],

      recap: {
        prompt: "Algoritma, değişken, koşul ve döngüyü menemen tarifi üzerinden kendi cümlelerinle özetle.",
        placeholder: "Örn: Algoritma tarifin kendisi. Değişken '3 yumurta' gibi ölçüleri sakladığım kutu…"
      },

      reviewCards: [
        { id: "m3c1", q: "Algoritma nedir?", a: "Bir problemi çözmek için izlenen, sırası belli adımlar listesidir. Bir yemek tarifi gibi." },
        { id: "m3c2", q: "Değişken nedir? Örnek ver.", a: "İçinde bilgi sakladığın, adı olan kutudur. Örn: let yumurtaSayisi = 3; İçeriği sonradan değişebilir." },
        { id: "m3c3", q: "Koşul ve döngü arasındaki fark nedir?", a: "Koşul karar verir (eğer… değilse…). Döngü bir işi tekrarlar (şu kadar kez / şu olana kadar)." },
        { id: "m3c4", q: "Neden 'bilgisayar asla tahmin etmez' deriz?", a: "Çünkü bilgisayar sadece yazılanı harfiyen yapar. Eksik veya belirsiz bir adım varsa doğruyu kendi kendine bulamaz; bu yüzden talimatlar çok net olmalı." }
      ]
    },

    /* ===============================================================
       MODÜL 4 — WEB'İN ÜÇ TEMEL TAŞI
       =============================================================== */
    {
      id: "m4",
      number: 4,
      icon: "🏠",
      title: "Web'in Üç Temel Taşı",
      tagline: "HTML = iskelet, CSS = boya ve dekorasyon, JavaScript = elektrik.",
      minutes: 15,

      analogy: {
        title: "Bir ev inşa etmek",
        body: [
          `Sıfırdan bir ev yaptırdığını düşün. Üç büyük aşama vardır:`,
          `<ol>
            <li><strong>İskelet ve duvarlar:</strong> Önce kolonlar dikilir, duvarlar örülür. Hangi oda nerede, kapı nerede, pencere nerede belli olur. Henüz çok çirkindir ama ev artık "var"dır.</li>
            <li><strong>Boya ve dekorasyon:</strong> Duvarlar boyanır, fayanslar döşenir, perdeler takılır. Ev aynı ev ama artık güzel ve yaşanabilir görünür.</li>
            <li><strong>Elektrik ve tesisat:</strong> Kablolar çekilir. Artık düğmeye basınca ışık yanar, zile basınca ses çıkar, kombi ısıtır. Ev artık sana <em>tepki veriyor</em>.</li>
          </ol>`,
          `Her web sayfası da tam olarak bu üç katmandan oluşur. Ve her katmanın kendine ait bir "dili" vardır.`
        ]
      },

      concept: {
        title: "HTML, CSS ve JavaScript",
        body: [
          `<strong>HTML</strong> (HyperText Markup Language) = <em>İskelet ve duvarlar</em>. Sayfada <strong>ne olduğunu</strong> söyler: "Burada bir başlık var, burada bir paragraf, burada bir buton." Etiketlerle (<code>&lt;</code> ve <code>&gt;</code> arasındaki kelimelerle) yazılır.`,
          `<pre><code>&lt;h1&gt;Hoş geldin!&lt;/h1&gt;
&lt;p&gt;Bugün yeni bir şey öğreniyoruz.&lt;/p&gt;
&lt;button&gt;Başla&lt;/button&gt;</code></pre>`,
          `<strong>CSS</strong> (Cascading Style Sheets) = <em>Boya ve dekorasyon</em>. Sayfadaki şeylerin <strong>nasıl göründüğünü</strong> söyler: renk, boyut, yazı tipi, boşluklar, yerleşim.`,
          `<pre><code>button {
  background: #10B981;   /* zümrüt yeşili zemin */
  color: white;          /* beyaz yazı */
  border-radius: 12px;   /* yuvarlak köşeler */
}</code></pre>`,
          `<strong>JavaScript</strong> (kısaca JS) = <em>Elektrik ve hareketli sistemler</em>. Sayfanın <strong>ne yapacağını</strong> söyler: tıklayınca bir şey olsun, bir hesap yapılsın, bilgi kaydedilsin.`,
          `<pre><code>button.addEventListener("click", () =&gt; {
  alert("Harika, başladın!");
});</code></pre>`,
          `Bu üçü ayrı dosyalarda durur ama birlikte çalışır. HTML dosyası, "boyam şu dosyada, elektriğim de şu dosyada" diyerek diğer ikisini çağırır.`
        ],
        bridge: `Teknik dünyada bu ayrıma "sorumlulukların ayrılması" denir: yapı (HTML), görünüm (CSS) ve davranış (JS) birbirine karışmasın ki biri değişince diğerleri bozulmasın. Duvarı boyamak için elektrik tesisatını sökmen gerekmez!`,
        why: `Bunu bilmen gerekiyor çünkü internette gördüğün <strong>her web sayfası</strong>, en sonunda tarayıcına bu üç dil olarak ulaşır. Bir sitede "bu neden böyle görünüyor?" diye merak ettiğinde CSS'e, "bu butona basınca neden bir şey olmuyor?" dediğinde JavaScript'e bakacağını bileceksin.`
      },

      example: {
        title: "Şu an kullandığın bu uygulama",
        body: [
          `Bu öğrenme uygulaması da tam olarak bu üç taştan yapıldı. Hatta dosya isimleri bile aynı:`,
          `<ul>
            <li><code>index.html</code> → İskelet: üst bar, alt menü, içerik alanı gibi bölgelerin yerini belirler.</li>
            <li><code>style.css</code> → Dekorasyon: zümrüt yeşili vurgu rengi, kartların yuvarlak köşeleri, koyu/açık tema.</li>
            <li><code>app.js</code> → Elektrik: "İleri" butonuna basınca sonraki karta geçmek, quiz cevabını kontrol etmek, ilerlemeni kaydetmek.</li>
          </ul>`,
          `<strong>Mini deney:</strong> Sağ üstteki tema düğmesine bas. Gördüğün şey üçünün birlikte çalışmasıdır: <em>JavaScript</em> (elektrik) tıklamayı fark eder, sayfaya "artık koyu tema" etiketini koyar; <em>CSS</em> (boya) bu etiketi görünce renkleri değiştirir; <em>HTML</em> (iskelet) ise hiç değişmez.`,
          `Bunu kendi gözünle görmek için <strong>Perde Arkası</strong> sekmesindeki "Röntgen gözlüğü"nü açabilirsin: ekrandaki parçaların hangi dosyadan geldiği yazacak.`
        ],
        terms: [
          { term: "HTML", def: "Sayfanın iskeleti. İçerikte ne olduğunu (başlık, paragraf, buton) söyler." },
          { term: "Etiket (Tag)", def: "HTML'in yapı taşı: <p>...</p> gibi açılıp kapanan işaretler." },
          { term: "CSS", def: "Sayfanın görünümü: renk, boyut, yazı tipi, yerleşim." },
          { term: "JavaScript (JS)", def: "Sayfanın davranışı: tıklama, hesaplama, veri kaydetme gibi hareketli işler." },
          { term: "Tarayıcı Motoru", def: "Chrome, Safari gibi tarayıcıların bu üç dili okuyup ekrana çizen iç parçası." },
          { term: "Olay (Event)", def: "Kullanıcının yaptığı bir hareket: tıklama, yazı yazma, kaydırma. JS bunları dinler." }
        ]
      },

      quiz: [
        {
          q: "Bir butonun rengini maviden yeşile çevirmek istiyorsun. Hangi dili kullanırsın?",
          options: [
            { text: "HTML", correct: false, explain: "HTML butonun orada OLDUĞUNU söyler, rengini değil. Duvarı örmekle boyamak farklı işlerdir." },
            { text: "CSS", correct: true, explain: "Doğru! Renk, boyut, yazı tipi gibi görünümle ilgili her şey CSS'in (boya ve dekorasyon) işidir." },
            { text: "JavaScript", correct: false, explain: "JS ile de renk değiştirilebilir, ama bu genelde 'tıklayınca değişsin' gibi davranış gerektiğinde yapılır. Sabit bir renk için doğru araç CSS'tir." }
          ]
        },
        {
          q: "Ev benzetmesinde JavaScript neye karşılık gelir?",
          options: [
            { text: "Kolonlar ve duvarlar", correct: false, explain: "Kolonlar ve duvarlar evin yapısını belirler; bu HTML'in görevidir." },
            { text: "Boya ve perdeler", correct: false, explain: "Boya ve perdeler görünümü güzelleştirir; bu CSS'in görevidir." },
            { text: "Elektrik tesisatı ve hareketli sistemler", correct: true, explain: "Aynen! Düğmeye basınca ışığın yanması gibi, JS de sayfanın tepki vermesini ve 'bir şeyler yapmasını' sağlar." }
          ]
        },
        {
          q: "Bir sayfada sadece HTML olsaydı, CSS ve JavaScript hiç olmasaydı ne olurdu?",
          options: [
            { text: "Sayfa hiç açılmazdı", correct: false, explain: "Açılırdı! HTML tek başına yeterlidir; tarayıcı içeriği gösterir. İskeleti olan bir ev, boyasız da olsa ayaktadır." },
            { text: "İçerik görünürdü ama sade/çirkin olurdu ve tıklamalara akıllı tepkiler vermezdi", correct: true, explain: "Doğru! Başlıklar, yazılar, butonlar görünür; ama özel renkler ve tasarım olmaz (CSS yok), butonlar da özel bir şey yapmaz (JS yok)." },
            { text: "Sayfa güzel görünürdü ama hiçbir yazı olmazdı", correct: false, explain: "Tam tersi: yazılar (içerik) HTML'den gelir, güzellik ise CSS'ten. Sadece HTML varsa yazılar olur, güzellik olmaz." }
          ]
        }
      ],

      recap: {
        prompt: "HTML, CSS ve JavaScript'in görevlerini ev inşaatı benzetmesiyle kendi cümlelerinle anlat.",
        placeholder: "Örn: HTML evin duvarları gibi neyin nerede olduğunu söyler. CSS…"
      },

      reviewCards: [
        { id: "m4c1", q: "HTML, CSS ve JS'nin görevlerini tek cümleyle söyle.", a: "HTML = ne var (iskelet), CSS = nasıl görünüyor (boya), JS = ne yapıyor (elektrik / davranış)." },
        { id: "m4c2", q: "Bir yazının rengini değiştirmek hangi dilin işidir?", a: "CSS. Görünümle ilgili her şey (renk, boyut, yazı tipi, boşluk) CSS'in görevidir." },
        { id: "m4c3", q: "'Butona basınca bir mesaj çıksın' isteği hangi dille yapılır?", a: "JavaScript. Kullanıcının hareketlerine (olaylara) tepki vermek JS'nin işidir." },
        { id: "m4c4", q: "Bu uygulamada iskelet, dekorasyon ve elektrik hangi dosyalardadır?", a: "İskelet: index.html, dekorasyon: style.css, elektrik: app.js. (İçerik ise data/lessons.js'te.)" }
      ]
    },

    /* ===============================================================
       MODÜL 5 — VERİ VE DEPOLAMA
       =============================================================== */
    {
      id: "m5",
      number: 5,
      icon: "🗂️",
      title: "Veri ve Depolama",
      tagline: "JSON bilgi kartları, veritabanı mantığı ve tarayıcı hafızası (localStorage).",
      minutes: 13,

      analogy: {
        title: "Kütüphane kartları, arşiv odası ve emanet dolabı",
        body: [
          `Eski kütüphanelerde her kitabın bir <strong>katalog kartı</strong> olurdu. Kartın üzerinde hep aynı başlıklar yazardı: <em>Kitap Adı:</em>, <em>Yazar:</em>, <em>Yıl:</em>, <em>Raf:</em>. Herkes aynı düzeni kullandığı için, hangi kartı alsan neyin nerede yazdığını hemen bulurdun.`,
          `Bu kartların binlercesi, büyük bir <strong>arşiv odasında</strong>, harf sırasına göre çekmecelerde dururdu. Görevli, "1990'dan sonra basılmış bütün Sait Faik kitapları" dediğinde hızlıca bulup getirebilirdi.`,
          `Bir de alışveriş merkezlerindeki <strong>emanet dolaplarını</strong> düşün. Küçük bir dolaba eşyanı koyarsın, anahtarı sende kalır. Aynı yere geri gelince eşyan oradadır. Ama başka bir AVM'ye gidersen o dolabı orada bulamazsın.`,
          `Bu üç sahne; verinin nasıl <strong>yazıldığını</strong> (kart), büyük miktarda nasıl <strong>saklandığını</strong> (arşiv) ve senin cihazında nasıl <strong>tutulduğunu</strong> (emanet dolabı) anlatıyor.`
        ]
      },

      concept: {
        title: "JSON, veritabanı ve localStorage",
        body: [
          `<strong>Veri</strong>: Bilgisayarın sakladığı ve işlediği her türlü bilgi. Adın, bir fotoğraf, bir ders notu, kaç modül bitirdiğin… hepsi veridir.`,
          `<strong>JSON</strong> (JavaScript Object Notation) = <em>Düzenli bilgi kartı</em>. Veriyi hem insanların hem bilgisayarların kolayca okuyabileceği bir düzende yazmanın yoludur. Kuralı basittir: <code>"başlık": değer</code> çiftleri, süslü parantezler içinde.`,
          `<pre><code>{
  "kitapAdi": "Semaver",
  "yazar": "Sait Faik Abasıyanık",
  "yil": 1936,
  "oduncte": false,
  "etiketler": ["öykü", "klasik"]
}</code></pre>`,
          `Gördüğün gibi değerler yazı (tırnak içinde), sayı, doğru/yanlış (<code>true</code>/<code>false</code>) ya da liste (<code>[ ]</code>) olabilir. Bir kartın içine başka kartlar da koyabilirsin.`,
          `<strong>Veritabanı</strong> (Database) = <em>Arşiv odası</em>. Milyonlarca kaydı düzenli şekilde saklayan, hızlıca arayıp bulmaya, eklemeye, güncellemeye ve silmeye yarayan özel bir sistemdir. Instagram'daki bütün kullanıcılar ve gönderiler, bankandaki hesap hareketlerin, sunuculardaki büyük veritabanlarında durur.`,
          `<strong>localStorage</strong> (Yerel Depolama) = <em>Emanet dolabı</em>. Tarayıcının her web sitesine verdiği küçük, kişisel bir saklama alanıdır. Özellikleri:`,
          `<ul>
            <li>Veri <strong>senin cihazında</strong> durur, bir sunucuya gitmez.</li>
            <li>Sayfayı kapatsan, telefonu yeniden başlatsan bile <strong>kalır</strong>.</li>
            <li>Sadece <strong>yazı (metin)</strong> saklar. Bu yüzden veriyi önce JSON metnine çevirip öyle koyarız.</li>
            <li>Her site sadece <strong>kendi dolabını</strong> açabilir. Başka bir tarayıcıda veya cihazda o dolap yoktur.</li>
            <li>Tarayıcı verilerini temizlersen dolap da <strong>boşalır</strong>.</li>
          </ul>`
        ],
        bridge: `Teknik dünyada uygulamalar genellikle ikisini birlikte kullanır: kalıcı ve paylaşılan bilgiler sunucudaki veritabanında, hızlı erişilmesi gereken kişisel tercihler ise cihazdaki depolamada tutulur. İkisi arasında taşınan verinin "ortak dili" de çoğunlukla JSON'dur.`,
        why: `Bunu bilmen gerekiyor çünkü her uygulamanın kalbinde veri vardır. "Bu bilgi nerede saklanıyor? Kim görebiliyor? Silinirse ne olur?" sorularını sorabilmek hem iyi bir yazılımcı hem de bilinçli bir internet kullanıcısı olmanın temelidir.`
      },

      example: {
        title: "Senin ilerlemen şu an nasıl saklanıyor?",
        body: [
          `Bu uygulama hiçbir sunucuya bilgi göndermiyor. Bir dersi bitirdiğinde ya da not yazdığında, <code>app.js</code> şunu yapıyor:`,
          `<ol>
            <li>İlerlemeni bir JavaScript nesnesinde (bilgi kartında) tutar.</li>
            <li><code>JSON.stringify(...)</code> ile bu kartı düz bir metne çevirir.</li>
            <li><code>localStorage.setItem("sifirdan-pwa-v1", metin)</code> ile emanet dolabına koyar.</li>
            <li>Uygulamayı yeniden açtığında <code>localStorage.getItem(...)</code> ile metni alır, <code>JSON.parse(...)</code> ile tekrar karta çevirir.</li>
          </ol>`,
          `Kayıtlı veri kabaca şöyle görünüyor:`,
          `<pre><code>{
  "modules": {
    "m1": { "status": "done", "understanding": "clear",
            "note": "Donanım piyano, yazılım nota..." }
  },
  "review": { "m2c1": { "box": 1, "due": "2026-12-07" } }
}</code></pre>`,
          `<strong>Kendi gözünle gör:</strong> Perde Arkası sekmesindeki "Canlı Hafıza Röntgeni" kutusu, tam şu an tarayıcının dolabında ne olduğunu gerçek zamanlı olarak gösterir. Bu dersi bitirip oraya bak; kendi notunu JSON hâlinde göreceksin!`
        ],
        terms: [
          { term: "Veri (Data)", def: "Bilgisayarın sakladığı ve işlediği her türlü bilgi." },
          { term: "JSON", def: "Veriyi \"başlık\": değer çiftleriyle yazmanın düzenli, evrensel yolu." },
          { term: "Nesne (Object)", def: "Süslü parantez { } içinde, birbiriyle ilgili bilgileri bir arada tutan kart." },
          { term: "Dizi (Array)", def: "Köşeli parantez [ ] içindeki sıralı liste: [\"öykü\", \"klasik\"]" },
          { term: "Veritabanı (Database)", def: "Çok büyük miktarda veriyi düzenli saklayıp hızlı arayan sistem (arşiv odası)." },
          { term: "localStorage", def: "Tarayıcının her siteye verdiği, cihazında kalan küçük metin deposu (emanet dolabı)." }
        ]
      },

      quiz: [
        {
          q: "Aşağıdakilerden hangisi geçerli bir JSON bilgi kartıdır?",
          options: [
            { text: "{ \"ad\": \"Ayşe\", \"yas\": 28 }", correct: true, explain: "Doğru! Süslü parantez, tırnak içinde başlıklar, iki nokta ve virgülle ayrılmış değerler: JSON'un kurallarına tam uyuyor." },
            { text: "ad = Ayşe ; yas = 28", correct: false, explain: "Bu düzenli görünse de JSON değil. JSON'da süslü parantez { }, tırnaklı başlıklar ve iki nokta (:) kullanılır." },
            { text: "<ad>Ayşe</ad><yas>28</yas>", correct: false, explain: "Bu etiketli yazım HTML'e (veya XML denen başka bir formata) benziyor. JSON etiket kullanmaz, \"başlık\": değer çiftleri kullanır." }
          ]
        },
        {
          q: "localStorage'a kaydedilen bilgi nerede durur?",
          options: [
            { text: "Şirketin uzaktaki sunucusunda", correct: false, explain: "Sunucudaki saklama veritabanının işidir. localStorage ise tamamen senin cihazındaki tarayıcının içindedir." },
            { text: "Kullanıcının kendi cihazındaki tarayıcıda", correct: true, explain: "Evet! Emanet dolabı benzetmesi gibi: bu tarayıcı ve bu site için cihazında durur. Başka cihazdan erişilemez." },
            { text: "Bilgisayarın RAM'inde, kapatınca silinir", correct: false, explain: "RAM geçicidir ama localStorage kalıcıdır: tarayıcıyı kapatıp açsan da veri durur. Sadece sen temizlersen silinir." }
          ]
        },
        {
          q: "Instagram gibi milyonlarca kullanıcısı olan bir uygulama, herkesin gönderilerini nerede saklar?",
          options: [
            { text: "Her kullanıcının localStorage'ında", correct: false, explain: "localStorage küçüktür ve sadece o cihazda durur. Başkalarının gönderilerini görebilmen için verinin ortak bir yerde olması gerekir." },
            { text: "Sunucudaki büyük veritabanlarında", correct: true, explain: "Doğru! Milyonlarca kaydı herkesin erişebileceği şekilde düzenli tutmak veritabanlarının (arşiv odası) işidir." },
            { text: "Bir JSON dosyasının içinde, tek parça hâlinde", correct: false, explain: "JSON bir yazım biçimidir, depo değil. Veriler JSON formatında taşınabilir ama milyonlarcası tek bir dosyada tutulmaz; bunun için veritabanı gerekir." }
          ]
        }
      ],

      recap: {
        prompt: "JSON, veritabanı ve localStorage arasındaki farkı kendi cümlelerinle anlat.",
        placeholder: "Örn: JSON verinin yazım şekli, kütüphane kartı gibi. Veritabanı…"
      },

      reviewCards: [
        { id: "m5c1", q: "JSON nedir? Basit bir örnek ver.", a: "Veriyi \"başlık\": değer çiftleriyle yazmanın düzenli yolu. Örn: { \"ad\": \"Ayşe\", \"yas\": 28 }" },
        { id: "m5c2", q: "Veritabanı ile localStorage arasındaki fark nedir?", a: "Veritabanı sunucuda, çok büyük ve paylaşılan veriler için (arşiv odası). localStorage cihazında, küçük ve kişisel veriler için (emanet dolabı)." },
        { id: "m5c3", q: "localStorage neden veriyi JSON metnine çevirerek saklar?", a: "Çünkü localStorage sadece düz metin saklayabilir. JSON.stringify ile nesne metne çevrilir, JSON.parse ile geri karta dönüştürülür." },
        { id: "m5c4", q: "localStorage'daki veri ne zaman kaybolur?", a: "Tarayıcı verilerini (site verilerini) temizlediğinde. Sayfayı kapatmak veya cihazı yeniden başlatmak onu silmez." }
      ]
    },

    /* ===============================================================
       MODÜL 6 — MODERN YAZILIM DÜNYASI
       =============================================================== */
    {
      id: "m6",
      number: 6,
      icon: "🚀",
      title: "Modern Yazılım Dünyası",
      tagline: "Şu an kullandığın sistem: Git, GitHub, Repo, API ve PWA.",
      minutes: 16,

      analogy: {
        title: "Oyun kayıtları, ortak bir atölye, bir garson ve cebe giren dükkân",
        body: [
          `<strong>Video oyunlarındaki kayıt noktalarını</strong> düşün. Zor bir bölümden önce oyunu kaydedersin. Bir şey ters giderse o kayda geri dönersin. Hatta "Kayıt 3: Ejderhadan önce" gibi isimler verirsin.`,
          `Şimdi de <strong>bulutta bir ortak atölye</strong> hayal et: Dünyanın her yerinden insanlar aynı projenin kopyasını alıp üzerinde çalışabiliyor, bitirdiklerini atölyeye geri gönderiyor ve herkes kimin ne değiştirdiğini görebiliyor.`,
          `Bir restoranda <strong>garson</strong> neden vardır? Çünkü sen mutfağa girip aşçıyla konuşmazsın. Garsona menüdeki bir şeyi söylersin, o mutfağa iletir ve sonucu sana getirir. Mutfağın içini bilmene gerek yoktur.`,
          `Son olarak: Bir mahalle dükkânını o kadar sevdin ki <strong>cebine sığdırabildiğini</strong> hayal et. Kapı her zaman açık, internete bile ihtiyacı yok. İşte bu son benzetme, şu an elinde tuttuğun uygulamanın ta kendisi.`
        ]
      },

      concept: {
        title: "Git, GitHub, Repo, API ve PWA",
        body: [
          `<strong>Git</strong> = <em>Zaman makinesi / kayıt noktaları</em>. Dosyalarındaki her değişikliği kaydeden bir programdır. Her kayıt noktasına <strong>commit</strong> denir ve bir açıklaması olur ("Modül 3 eklendi"). İstediğin zaman eski bir kayda dönebilir, neyin ne zaman değiştiğini görebilirsin.`,
          `<strong>Repo</strong> (Repository / Depo) = <em>Proje klasörü</em>. Bir projenin bütün dosyalarını ve Git'in tuttuğu bütün geçmişi içeren klasördür. Bu uygulamanın tüm dosyaları da bir repoda duruyor.`,
          `<strong>GitHub</strong> = <em>Buluttaki ortak çalışma atölyesi</em>. Repoları internette saklayan, paylaşmayı ve birlikte çalışmayı sağlayan bir web sitesidir. Git bir araçtır (zaman makinesi), GitHub ise o aracı kullananların buluştuğu yerdir.`,
          `<ul>
            <li><code>git add</code> → "Bu değişiklikleri bir sonraki kayda dahil et." (Kargo kutusuna koymak)</li>
            <li><code>git commit</code> → "Kayıt noktası oluştur." (Kutuyu kapatıp üzerine etiket yazmak)</li>
            <li><code>git push</code> → "Kayıtlarımı GitHub'a gönder." (Kutuyu kargoya vermek)</li>
          </ul>`,
          `<strong>API</strong> (Application Programming Interface) = <em>Garson</em>. İki programın birbiriyle konuşmasını sağlayan, kuralları belli bir "menü"dür. Hava durumu uygulaman, meteorolojinin API'sine "İstanbul için tahmin" der; API mutfağa gider ve sonucu (genelde JSON olarak) getirir. Uygulamanın, mutfağın içini bilmesine gerek kalmaz.`,
          `<strong>PWA</strong> (Progressive Web App / İlerici Web Uygulaması) = <em>Cebe giren dükkân</em>. Normal bir web sitesi gibi yapılır ama telefona ya da bilgisayara <strong>uygulama gibi kurulabilir</strong>: ana ekranda ikonu olur, tam ekran açılır ve <strong>internetsiz de çalışabilir</strong>. Bunu üç parça sağlar:`,
          `<ul>
            <li><code>manifest.json</code> → Kimlik kartı: uygulamanın adı, ikonu, renkleri.</li>
            <li><code>sw.js</code> (Service Worker) → Sadık bir depo görevlisi: dosyaları cihazına saklar, internet yokken onları verir.</li>
            <li><strong>HTTPS</strong> → Güvenli bağlantı (GitHub Pages bunu otomatik sağlar).</li>
          </ul>`
        ],
        bridge: `Teknik dünyada neredeyse bütün yazılım ekipleri böyle çalışır: kod Git ile kaydedilir, GitHub gibi bir platformda paylaşılır, uygulamalar birbirleriyle API'ler üzerinden konuşur ve web teknolojileriyle yapılmış uygulamalar PWA olarak cihazlara kurulabilir.`,
        why: `Bunu bilmen gerekiyor çünkü bunlar soyut kavramlar değil: <strong>Bu uygulama tam olarak böyle yapıldı ve sana böyle ulaştı.</strong> Bir GitHub reposunda yazıldı, Git ile kaydedildi, GitHub Pages ile yayınlandı ve sen onu PWA olarak kullanıyorsun. Artık kendi projeni de aynı yoldan yayınlayabilirsin.`
      },

      example: {
        title: "Bu uygulamanın sana ulaşma hikâyesi",
        body: [
          `<ol>
            <li><strong>Repo:</strong> Bütün dosyalar (<code>index.html</code>, <code>style.css</code>, <code>app.js</code>…) GitHub'daki bir repoda, yani proje klasöründe duruyor.</li>
            <li><strong>Git commit:</strong> Her değişiklik "Modül 6 içeriği eklendi" gibi bir açıklamayla kayıt noktası olarak saklandı.</li>
            <li><strong>Git push:</strong> Kayıtlar bilgisayardan GitHub'a (buluttaki atölyeye) gönderildi.</li>
            <li><strong>GitHub Pages:</strong> GitHub, repodaki bu dosyaları ücretsiz olarak bir web adresinde yayınladı (ör. <code>kullaniciadi.github.io/repo-adi</code>).</li>
            <li><strong>PWA kurulumu:</strong> Tarayıcın <code>manifest.json</code>'u okuyup "Bu uygulamayı yükle" seçeneği sundu.</li>
            <li><strong>Service Worker:</strong> <code>sw.js</code> dosyaları cihazına kaydetti. Artık uçak modunda bile bu dersi okuyabilirsin.</li>
          </ol>`,
          `<strong>Dene:</strong> Perde Arkası sekmesindeki "PWA Durum Kontrolü"ne bak. Service Worker'ın aktif olup olmadığını ve kaç dosyanın cihazına kaydedildiğini canlı olarak göreceksin.`
        ],
        terms: [
          { term: "Git", def: "Dosyalardaki değişiklikleri kayıt noktalarıyla saklayan 'zaman makinesi' programı." },
          { term: "Commit", def: "Git'te açıklamalı bir kayıt noktası. 'Bu anı kaydet.'" },
          { term: "Push", def: "Bilgisayardaki kayıtları GitHub'daki uzak repoya göndermek." },
          { term: "Repo (Repository)", def: "Bir projenin tüm dosyalarını ve geçmişini içeren klasör." },
          { term: "GitHub", def: "Repoları bulutta saklayan, paylaşmayı ve birlikte çalışmayı sağlayan site." },
          { term: "GitHub Pages", def: "GitHub'ın, repodaki web dosyalarını ücretsiz yayınlama hizmeti." },
          { term: "API", def: "İki programın konuşma kuralları: garson gibi, isteği iletir, sonucu getirir." },
          { term: "PWA", def: "Cihaza kurulabilen, internetsiz çalışabilen web uygulaması." },
          { term: "Service Worker", def: "Arka planda çalışıp dosyaları önbelleğe alan, çevrimdışı çalışmayı sağlayan betik." }
        ]
      },

      quiz: [
        {
          q: "Git ile GitHub arasındaki fark nedir?",
          options: [
            { text: "İkisi aynı şeyin farklı isimleridir", correct: false, explain: "Çok yaygın bir karışıklık! Git bilgisayarında çalışan bir araçtır, GitHub ise internette bir hizmettir. Git'i GitHub olmadan da kullanabilirsin." },
            { text: "Git değişiklikleri kaydeden araçtır; GitHub bu kayıtları bulutta saklayıp paylaşmayı sağlayan sitedir", correct: true, explain: "Mükemmel! Git = zaman makinesi (araç), GitHub = buluttaki ortak atölye (buluşma yeri)." },
            { text: "GitHub bir programlama dilidir, Git ise onun eklentisidir", correct: false, explain: "Hiçbiri programlama dili değil. Git bir sürüm kontrol aracı, GitHub ise bir web platformu." }
          ]
        },
        {
          q: "Bir hava durumu uygulaması, meteorolojinin verilerini 'garson' aracılığıyla alıyor. Bu garson nedir?",
          options: [
            { text: "API", correct: true, explain: "Doğru! API, iki program arasında kuralları belli bir iletişim kanalıdır: isteği iletir, sonucu (çoğunlukla JSON) getirir." },
            { text: "Repo", correct: false, explain: "Repo bir projenin dosyalarını tutan klasördür; programlar arasında mesaj taşımaz." },
            { text: "Service Worker", correct: false, explain: "Service Worker kendi uygulamanın dosyalarını cihazında saklar; başka bir sistemden veri istemek için kullanılan 'menü' API'dir." }
          ]
        },
        {
          q: "Bir PWA'nın internet yokken de açılabilmesini asıl hangi parça sağlar?",
          options: [
            { text: "manifest.json", correct: false, explain: "manifest.json uygulamanın kimlik kartıdır (ad, ikon, renk). Kurulabilmeyi sağlar ama dosyaları saklamaz." },
            { text: "Service Worker (sw.js)", correct: true, explain: "Aynen öyle! Service Worker dosyaları cihazındaki önbelleğe kaydeder ve internet yokken sayfayı oradan getirir." },
            { text: "GitHub", correct: false, explain: "GitHub dosyaları yayınlar ama internet yokken GitHub'a zaten ulaşamazsın. Çevrimdışı çalışma cihazdaki Service Worker'ın işidir." }
          ]
        }
      ],

      recap: {
        prompt: "Bu uygulamanın GitHub'daki bir repodan senin cihazına nasıl ulaştığını kendi cümlelerinle anlat.",
        placeholder: "Örn: Dosyalar bir repoda duruyor, Git ile kaydedilip GitHub'a gönderildi…"
      },

      reviewCards: [
        { id: "m6c1", q: "Git ile GitHub arasındaki fark nedir?", a: "Git, değişiklikleri kayıt noktalarıyla (commit) saklayan araçtır. GitHub, bu repoları bulutta saklayıp paylaşmayı sağlayan sitedir." },
        { id: "m6c2", q: "git add, git commit ve git push ne yapar?", a: "add: değişiklikleri kutuya koy. commit: kutuyu kapatıp etiketle (kayıt noktası). push: kutuyu GitHub'a gönder." },
        { id: "m6c3", q: "API nedir? Benzetmeyle anlat.", a: "Restorandaki garson gibi: iki program arasında isteği iletir ve sonucu getirir. İçerideki mutfağı bilmen gerekmez." },
        { id: "m6c4", q: "PWA'yı mümkün kılan üç parça nedir?", a: "manifest.json (kimlik kartı), Service Worker / sw.js (çevrimdışı depo görevlisi) ve HTTPS (güvenli bağlantı)." }
      ]
    }
  ],

  /* -------------------------------------------------------------------
     V1 SONRASI YOL HARİTASI — Kilitli önizleme kartları
     Yeni bir faz hazır olduğunda, "locked: false" yapıp yukarıdaki
     "modules" listesine dersleri eklemek yeterli olacak.
     ------------------------------------------------------------------- */
  roadmap: [
    {
      id: "faz2",
      phase: 2,
      icon: "🛰️",
      title: "Verinin Yolculuğu, HTTP İstekleri ve API Derinliği",
      description: "Bir tıklamanın sunucuya gidip JSON olarak geri dönmesini adım adım izleyeceğiz.",
      topics: ["HTTP metotları (GET, POST…)", "Durum kodları (200, 404, 500)", "Gerçek bir API'den veri çekmek (fetch)", "JSON yanıtlarını okumak"],
      locked: true
    },
    {
      id: "faz3",
      phase: 3,
      icon: "🏗️",
      title: "Uygulama Mimarisi, Git Dalları (Branch) ve Hata Ayıklama (Debug)",
      description: "Bir uygulamayı parçalara bölmeyi, Git'te paralel evrenler açmayı ve hataları dedektif gibi bulmayı öğreneceğiz.",
      topics: ["Dosyaları ve sorumlulukları düzenlemek", "Branch ve merge mantığı", "Tarayıcı geliştirici araçları", "console.log ile iz sürmek"],
      locked: true
    },
    {
      id: "faz4",
      phase: 4,
      icon: "🛡️",
      title: "Güvenlik Temelleri, Performans ve Yayınlama Akışı",
      description: "Uygulamanı güvenli, hızlı ve düzenli şekilde dünyaya açmanın yollarını keşfedeceğiz.",
      topics: ["Şifreler, HTTPS ve kişisel veri", "Sayfa hızını ölçmek", "Önbellek stratejileri", "Otomatik yayınlama (CI/CD) mantığı"],
      locked: true
    },
    {
      id: "faz5",
      phase: 5,
      icon: "🧪",
      title: "Mini Kod Kum Havuzu (Sandbox) ile Kendi Mantığını Kurma",
      description: "Uygulamanın içinde güvenli bir oyun alanında kendi küçük kodlarını yazıp anında sonucunu göreceksin.",
      topics: ["Tarayıcıda canlı kod denemek", "Küçük algoritma meydan okumaları", "Kendi mini sayfanı oluşturmak", "Hatalardan öğrenmek"],
      locked: true
    }
  ]
};
