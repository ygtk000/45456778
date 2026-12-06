# 🌱 Sıfırdan Yazılım — Adım Adım Öğren

Bilgisayar ve yazılım dünyası hakkında **hiçbir şey bilmeyen** biri için hazırlanmış, telefona ve bilgisayara **uygulama gibi kurulabilen** ve **internetsiz de çalışan** bir öğrenme uygulaması.

Her konu önce **günlük hayattan bir benzetmeyle** (piyano, restoran, menemen tarifi, ev inşaatı…) anlatılır, sonra adım adım teknik karşılığına geçilir.

---

## 📖 Önce birkaç kelime (hiç duymadıysan)

| Kelime | Günlük dilde anlamı |
|---|---|
| **GitHub** | Proje dosyalarını internette saklayan ve paylaşan bir site. "Buluttaki ortak atölye" gibi. |
| **Repo** (repository) | Bir projenin bütün dosyalarını içeren klasör. Şu an okuduğun yazı da bir reponun içinde. |
| **Git** | Dosyalardaki her değişikliği "kayıt noktası" olarak saklayan program. Bir oyundaki kayıt noktaları gibi. |
| **PWA** | Telefonuna/bilgisayarına uygulama gibi kurulabilen, internet olmadan da açılabilen web sitesi. |
| **GitHub Pages** | GitHub'ın, repodaki web dosyalarını ücretsiz olarak bir internet adresinde yayınlama hizmeti. |

---

## 🎒 Uygulamada neler var?

- **6 temel modül (V1):**
  1. Bilgisayar Nasıl Düşünür?
  2. İnternet ve Web Nasıl Çalışır?
  3. Kodlama ve Programlama Mantığı
  4. Web'in Üç Temel Taşı (HTML, CSS, JavaScript)
  5. Veri ve Depolama (JSON, veritabanı, localStorage)
  6. Modern Yazılım Dünyası (Git, GitHub, Repo, API, PWA)
- **Her ders 5 adım:** Benzetme → Asıl Kavram → Örnek & Terim Kutusu → Mini Kontrol (açıklamalı quiz) → Kendi Cümlelerinle Özet & Anlama Durumu
- **Aralıklı tekrar:** "Biraz Bulandı" veya "Tekrar Et" dediğin modüllerin kritik kartları **Bugünün Tekrarı**'na düşer. "Hatırladım" dedikçe daha seyrek gelir (1 → 2 → 4 → 7 → 15 gün).
- **Senin notların:** Her modülün sonunda yazdığın özetler Tekrar sekmesinde listelenir.
- **Perde Arkası (X-Ray):** Uygulamanın kendi dosyalarını, hafızasında tuttuğu gerçek veriyi (canlı JSON) ve çevrimdışı çalışmaya hazır olup olmadığını gösterir. "Röntgen gözlüğü" ile ekrandaki parçaların hangi dosyadan geldiğini görebilirsin.
- **Açık / Koyu tema:** Cihazının temasına otomatik uyar; üstteki düğmeyle değiştirebilirsin.
- **Yol haritası:** Faz 2–5 kilitli önizleme olarak Ana Ekranda.

> 🔒 Gizlilik: Uygulama hiçbir sunucuya bilgi göndermez. İlerlemen ve notların sadece **senin cihazındaki tarayıcıda** (localStorage) saklanır.

---

## 🗂️ Hangi dosya ne işe yarıyor?

Bir ev benzetmesiyle:

```
45456778/
├── index.html        🏠 İskelet      — Sayfanın bölümleri: üst bar, içerik alanı, alt menü
├── style.css         🎨 Boya         — Renkler, yazı tipleri, koyu/açık tema, mobil tasarım
├── app.js            ⚡ Elektrik     — Ekranları çizer, tıklamaları dinler, ilerlemeyi kaydeder,
│                                       tekrar motorunu ve X-Ray ekranını çalıştırır
├── data/
│   └── lessons.js    📚 Ders kitabı  — 6 modülün tüm içeriği, sorular, tekrar kartları, yol haritası
├── manifest.json     🪪 Kimlik kartı — Uygulamanın adı, ikonu, renkleri (kurulabilmeyi sağlar)
├── sw.js             📦 Depo görevlisi — Service Worker: dosyaları cihaza kaydeder, internetsiz açar
├── assets/
│   ├── icon.svg               Ana ikon (her boyutta net)
│   ├── icon-maskable.svg      Telefonların kırpabileceği ikon sürümü
│   └── icon-192/512.png ...   Eski cihazlar ve iPhone için PNG ikonlar
└── README.md         📄 Şu an okuduğun rehber
```

Her kod dosyasının en başında ve önemli bölümlerinin üzerinde, **sade Türkçe açıklamalar** var. Dosyaları açıp okumaktan çekinme; uygulamanın kendisi de bir ders kitabı.

> 💡 `manifest.json` içinde `"_aciklama_1"` gibi alanlar göreceksin. JSON formatı yorum satırına izin vermediği için açıklamaları bu şekilde yazdık; tarayıcılar bu alanları görmezden gelir.

**Kurulum gerekmez:** `npm install`, derleme aracı ya da ek paket yok. Saf HTML, CSS ve JavaScript.

---

## 🚀 GitHub Pages ile canlıya alma (yaklaşık 2 dakika)

1. GitHub'da bu reponun sayfasını aç.
2. Üstteki menüden **⚙️ Settings** (Ayarlar) sekmesine tıkla.
3. Soldaki menüden **Pages**'e tıkla.
4. **Build and deployment → Source** kısmında **Deploy from a branch** seçili olsun.
5. **Branch** kısmında, dosyaların bulunduğu dalı (genellikle `main`) ve klasör olarak **`/ (root)`** seç, **Save**'e bas.
6. 1–2 dakika bekle ve sayfayı yenile. Üstte şöyle bir adres görünecek:
   `https://KULLANICI-ADIN.github.io/REPO-ADI/`
7. Bu adresi aç. Uygulaman yayında! 🎉

> ℹ️ **Dal (branch) nedir?** Projenin paralel bir kopyası. Değişiklikler başka bir dalda (ör. `claude/...`) duruyorsa, önce GitHub'da bir **Pull Request** açıp `main`'e birleştirmen (merge) ya da Pages ayarında o dalı seçmen gerekir.

> ⚠️ **Not:** Repo **gizli (private)** ise, ücretsiz hesaplarda GitHub Pages çalışmayabilir. Bu durumda repoyu **Settings → General → Danger Zone → Change visibility** ile herkese açık yapman gerekir.

---

## 📲 Telefonuna / bilgisayarına uygulama olarak kurma

### Android (Chrome)
1. Uygulamanın adresini Chrome'da aç.
2. Ana Ekranda **"Uygulamayı Yükle"** düğmesi çıkarsa ona bas. Çıkmazsa sağ üstteki **⋮** menüsünden **"Uygulamayı yükle"** ya da **"Ana ekrana ekle"**yi seç.

### iPhone / iPad (Safari)
1. Adresi **Safari**'de aç (iPhone'da kurulum sadece Safari'den yapılır).
2. Alttaki **Paylaş** düğmesine (yukarı ok olan kare) bas.
3. **"Ana Ekrana Ekle"**yi seç ve **Ekle**'ye dokun.

### Bilgisayar (Chrome / Edge)
1. Adresi aç.
2. Adres çubuğunun sağındaki **kurulum simgesine** (⊕ veya ekranlı ok) tıkla, ya da menüden **"Yükle…"**yi seç.

Kurduktan sonra uygulama kendi penceresinde açılır. Uçak modunda bile çalıştığını görmek için **Perde Arkası → PWA Durum Kontrolü**'ne bak.

---

## 💾 Değişiklik yapıp GitHub'a gönderme (Git'in 3 temel komutu)

Bilgisayarında repoyu kopyaladıysan ve bir dosyayı değiştirdiysen:

```bash
git add .
git commit -m "Modül 3'e yeni bir örnek ekledim"
git push
```

| Komut | Ne yapar? | Benzetme |
|---|---|---|
| `git add .` | Değişen bütün dosyaları bir sonraki kayda dahil eder. (`.` = "bu klasördeki her şey") | Eşyaları kargo kutusuna koymak |
| `git commit -m "..."` | Açıklamalı bir kayıt noktası oluşturur. | Kutuyu kapatıp üstüne etiket yazmak |
| `git push` | Kayıtlarını GitHub'daki repoya gönderir. | Kutuyu kargoya vermek |

> 🔁 **Önemli:** Dosyaları değiştirdikten sonra `sw.js` içindeki `CACHE_VERSION` değerini artır (ör. `"v1"` → `"v2"`). Böylece kullanıcıların cihazındaki eski kopya yenilenir.

---

## 🧪 Kendi bilgisayarında denemek (isteğe bağlı)

`index.html` dosyasına çift tıklayarak açarsan uygulama çalışır, ama **Service Worker (internetsiz çalışma)** devreye girmez; çünkü bu özellik güvenlik nedeniyle sadece bir web adresi üzerinden çalışır. Tam deneyim için bilgisayarında Python yüklüyse, proje klasöründe şunu çalıştır:

```bash
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresini aç.

---

## 🛣️ Yol haritası

- **Faz 2:** Verinin Yolculuğu, HTTP İstekleri ve API Derinliği
- **Faz 3:** Uygulama Mimarisi, Git Dalları (Branch) ve Hata Ayıklama (Debug)
- **Faz 4:** Güvenlik Temelleri, Performans ve Yayınlama Akışı
- **Faz 5:** Mini Kod Kum Havuzu (Sandbox) ile Kendi Mantığını Kurma

Yeni bir modül eklemek için `data/lessons.js` içindeki `modules` listesine aynı kalıpta yeni bir bölüm eklemen yeterli; uygulama onu otomatik gösterir.
