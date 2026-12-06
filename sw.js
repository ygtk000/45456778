/* =====================================================================
   📦 sw.js — SERVICE WORKER (UYGULAMANIN DEPO GÖREVLİSİ)
   ---------------------------------------------------------------------
   Bu dosya nedir?
   Service Worker, tarayıcının arka planında sessizce çalışan küçük bir
   yardımcıdır. Bir dükkânın arka deposundaki görevli gibi düşün:
     - İlk gelişinde, uygulamanın bütün dosyalarını alıp cihazındaki
       depoya (önbelleğe / "cache") dizer.
     - Sonraki her açılışta tarayıcı bir dosya istediğinde, görevli önce
       depoya bakar. Dosya oradaysa anında verir; internete gerek kalmaz.
     - Böylece uygulama uçak modunda bile açılır.

   Burada tam olarak ne oluyor? Görevlinin hayatı 3 olaydan oluşur:
     1) install  (kurulum)   → Dosyaları depoya diz.
     2) activate (göreve başlama) → Eski sürümlerin depolarını temizle.
     3) fetch    (istek geldi) → İstenen dosyayı depodan ya da internetten ver.

   ÖNEMLİ: Uygulamanın dosyalarını değiştirdiğinde aşağıdaki CACHE_VERSION
   değerini de değiştir (ör. v1 → v2). Böylece görevli yeni dosyaları
   depoya koyar ve eskileri atar.
   ===================================================================== */

const CACHE_VERSION = "v1";
const CACHE_NAME = `sifirdan-yazilim-${CACHE_VERSION}`;

// Depoya dizilecek dosyaların listesi ("uygulama kabuğu").
// Adreslerin başındaki "./" = "bu dosyanın bulunduğu klasör" demektir.
// Bu sayede uygulama GitHub Pages'te bir alt klasörde de sorunsuz çalışır.
const APP_SHELL = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./data/lessons.js",
  "./manifest.json",
  "./assets/icon.svg",
  "./assets/icon-maskable.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-maskable-512.png"
];


/* ---------------------------------------------------------------------
   1) INSTALL — Kurulum: Dosyaları depoya diz.
   "skipWaiting": Eski görevlinin işini bitirmesini bekleme, hemen göreve hazırlan.
   --------------------------------------------------------------------- */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});


/* ---------------------------------------------------------------------
   2) ACTIVATE — Göreve başlama: Eski sürümlere ait depoları temizle.
   "clients.claim": Açık olan sayfaların kontrolünü hemen devral.
   --------------------------------------------------------------------- */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names
          .filter((name) => name.startsWith("sifirdan-yazilim-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});


/* ---------------------------------------------------------------------
   3) FETCH — Bir dosya istendiğinde ne yapılacak?
   İki farklı strateji kullanıyoruz:

   a) Sayfanın kendisi (index.html) istendiğinde → "Önce internet":
      İnternet varsa en güncel sayfayı al (ve depoyu güncelle).
      İnternet yoksa depodaki kopyayı ver.

   b) Diğer dosyalar (CSS, JS, ikon) → "Önce depo, arkadan tazele":
      Depoda varsa hemen onu ver (çok hızlı!). Bu sırada arka planda
      internetten yenisini çekip depoyu güncelle. Bir sonraki açılışta
      güncel hâli gelir. (Buna "stale-while-revalidate" denir.)
   --------------------------------------------------------------------- */
self.addEventListener("fetch", (event) => {
  const request = event.request;

  // Sadece "okuma" isteklerini (GET) ve kendi sitemizin dosyalarını yönetiyoruz.
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // a) Sayfa gezinmesi: Önce internet, olmazsa depo.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html").then((r) => r || caches.match("./")))
    );
    return;
  }

  // b) Diğer dosyalar: Önce depo, arkadan tazele.
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(request).then((cached) => {
        const fromNetwork = fetch(request)
          .then((response) => {
            if (response && response.ok) cache.put(request, response.clone());
            return response;
          })
          .catch(() => cached); // İnternet yoksa depodakiyle yetin

        return cached || fromNetwork;
      })
    )
  );
});
