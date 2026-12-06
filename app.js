/* =====================================================================
   ⚡ app.js — UYGULAMANIN BEYNİ VE ELEKTRİK TESİSATI
   ---------------------------------------------------------------------
   Bu dosya nedir?
   index.html evin duvarlarıysa, style.css boyasıysa, burası evin
   elektriğidir. Bir düğmeye bastığında ışığın yanmasını sağlayan şey.
   Uygulamada "bir şey olan" her an (sekme değiştirme, ileri butonu,
   quiz cevabı, not kaydetme, tema değiştirme) burada yönetilir.

   Burada tam olarak ne oluyor? (Dosyanın bölümleri)
     1) HAZIRLIK      → Ders kitabını (lessons.js) alır, sabitleri tanımlar.
     2) HAFIZA        → İlerlemeni tarayıcının hafızasına (localStorage)
                         yazar ve oradan okur.
     3) TEMA          → Açık / Koyu tema seçimini uygular ve hatırlar.
     4) TEKRAR MOTORU → "Aralıklı tekrar" algoritması: hangi kartı ne
                         zaman tekrar göreceğine karar verir.
     5) YÖNLENDİRİCİ  → Adres çubuğundaki "#/..." kısmına bakıp hangi
                         ekranın çizileceğine karar verir.
     6) EKRANLAR      → Ana Ekran, Dersler, Ders içi akış, Tekrar ve
                         Perde Arkası ekranlarını HTML olarak hazırlar.
     7) OLAYLAR       → Tıklamaları ve yazı yazmayı dinler, ilgili işi yapar.
     8) PWA           → Service Worker'ı kaydeder, kurulum düğmesini yönetir.
     9) BAŞLAT        → Her şeyi çalıştırır.

   Neden her şey "(() => { ... })();" içinde?
   Bu kalıp, dosyadaki değişkenleri kendi odasına kapatır. Böylece başka
   bir dosyadaki aynı isimli kutularla karışmazlar. Odanın kapısını
   kapatıp içeride çalışmak gibi düşünebilirsin.
   ===================================================================== */

(() => {
  "use strict"; // "Katı mod": Küçük yazım hatalarında sessiz kalmak yerine uyarı verir.

  /* ===================================================================
     1) HAZIRLIK
     =================================================================== */

  // Ders kitabını (data/lessons.js) masadan alıyoruz.
  const DATA = window.LESSONS_DATA;
  const MODULES = DATA.modules;
  const ROADMAP = DATA.roadmap;

  // Hafızadaki "emanet dolabımızın" adı. Bütün ilerleme bu isimle saklanır.
  const STORAGE_KEY = "sifirdan-pwa-v1";

  // Bir dersin 5 adımı. "key" lessons.js'teki bölüm adıyla eşleşir.
  const STEPS = [
    { key: "analogy", short: "Benzetme", title: "Günlük Hayat Benzetmesi" },
    { key: "concept", short: "Kavram",   title: "Asıl Kavram Nedir?" },
    { key: "example", short: "Örnek",    title: "Gerçek Hayattan Örnek & Terimler" },
    { key: "quiz",    short: "Kontrol",  title: "Mini Kavram Kontrolü" },
    { key: "recap",   short: "Özet",     title: "Kendi Cümlelerinle Özet & Anlama Durumu" }
  ];

  // Anlama seviyeleri ve her birinin tekrar motoruna etkisi.
  const UNDERSTANDING = {
    clear:  { label: "Tam Oturdu",    emoji: "✅", hint: "Konuyu rahatça anlatabilirim. Tekrar listesine eklenmez." },
    fuzzy:  { label: "Biraz Bulandı", emoji: "🌫️", hint: "Genel olarak anladım ama bazı yerler net değil. Kritik kartlar tekrar listene düşer." },
    repeat: { label: "Tekrar Et",     emoji: "🔁", hint: "Henüz oturmadı. Kritik kartlar en yüksek öncelikle bugünün tekrarına eklenir." }
  };

  // Aralıklı tekrar "kutuları": Kart hangi kutudaysa kaç gün sonra
  // tekrar karşına çıkacağını söyler. (Kutu 1 = her gün, Kutu 5 = 15 gün sonra)
  const BOX_INTERVAL_DAYS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 15 };
  const MAX_BOX = 5;

  // Sık kullandığımız ekran parçalarını bir kez bulup kutulara koyuyoruz.
  const $view = document.getElementById("view");
  const $themeToggle = document.getElementById("themeToggle");
  const $reviewBadge = document.getElementById("reviewBadge");
  const $toast = document.getElementById("toast");

  // Geçici (hafızaya yazılmayan) durumlar: sadece bu oturum boyunca geçerli.
  const session = {
    reviewQueue: null,        // Tekrar oturumundaki kart sırası
    reviewFlipped: false,     // Kart çevrildi mi?
    reviewRequeued: new Set(),// "Hâlâ Karışık" denip sona atılan kartlar
    reviewDoneCount: 0,       // Bu oturumda tekrar edilen kart sayısı
    justCompleted: null,      // Az önce bitirilen modül (kutlama göstermek için)
    installPrompt: null,      // Tarayıcının "uygulamayı yükle" teklifi
    lastSavedAt: null         // Hafızaya en son ne zaman yazıldı
  };


  /* ===================================================================
     2) HAFIZA (localStorage)
     -------------------------------------------------------------------
     Modül 5'teki "emanet dolabı" tam olarak burada kullanılıyor.
     - loadState(): Dolabı açar, içindeki metni JSON.parse ile bilgi
       kartına çevirir. Dolap boşsa sıfırdan bir kart hazırlar.
     - save(): Kartı JSON.stringify ile metne çevirip dolaba koyar.
     =================================================================== */

  function defaultState() {
    return {
      version: 1,
      theme: null,          // null = cihazın temasını takip et
      lastLesson: null,     // Kaldığın son ders
      modules: {},          // Her modülün ilerlemesi: { m1: {...}, m2: {...} }
      review: {},           // Tekrar destesindeki kartlar: { m1c1: {...} }
      stats: { reviewsDone: 0, mastered: 0 }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      // Eksik parça varsa varsayılanla tamamla (eski sürümlerle uyum için).
      return {
        ...base,
        ...parsed,
        modules: parsed.modules || {},
        review: parsed.review || {},
        stats: { ...base.stats, ...(parsed.stats || {}) }
      };
    } catch (err) {
      // Hafıza bozuksa veya erişilemiyorsa uygulama yine de çalışsın.
      return defaultState();
    }
  }

  let state = loadState();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      session.lastSavedAt = new Date();
    } catch (err) {
      toast("Hafızaya yazılamadı. Gizli sekmede olabilirsin.");
    }
    updateReviewBadge();
    refreshLiveMemory(); // Perde Arkası açıksa canlı kutuyu güncelle
  }

  // Bir modülün ilerlemesini OKUR (yoksa boş bir kart döndürür ama hafızaya yazmaz).
  function getModuleState(id) {
    return state.modules[id] || { status: "new", step: 0, quiz: {}, note: "", understanding: null };
  }

  // Bir modülün ilerlemesine YAZMAK için: yoksa oluşturur, varsa onu verir.
  function ensureModuleState(id) {
    if (!state.modules[id]) {
      state.modules[id] = { status: "new", step: 0, quiz: {}, note: "", understanding: null };
    }
    return state.modules[id];
  }

  function findModule(id) {
    return MODULES.find((m) => m.id === id);
  }


  /* ===================================================================
     3) TEMA (Açık / Koyu)
     -------------------------------------------------------------------
     - Kullanıcı hiç seçmediyse: cihazın temasını takip ederiz.
     - Seçtiyse: <html data-theme="dark"> gibi bir etiket koyarız;
       style.css bu etiketi görünce renk değişkenlerini değiştirir.
     =================================================================== */

  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function effectiveTheme() {
    return state.theme || (systemDark.matches ? "dark" : "light");
  }

  function applyTheme() {
    const root = document.documentElement;
    if (state.theme) root.setAttribute("data-theme", state.theme);
    else root.removeAttribute("data-theme");

    const current = effectiveTheme();
    // Düğme, tıklayınca GEÇECEĞİN temayı gösterir.
    const target = current === "dark" ? "light" : "dark";
    $themeToggle.querySelector(".chip-icon").textContent = target === "dark" ? "🌙" : "☀️";
    $themeToggle.querySelector(".chip-label").textContent = target === "dark" ? "Koyu" : "Açık";
    $themeToggle.setAttribute("aria-label", target === "dark" ? "Koyu temaya geç" : "Açık temaya geç");

    // Telefonun üst çubuk rengini de temaya uydur.
    const barColor = current === "dark" ? "#0F1419" : "#F6F7F9";
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      if (state.theme) m.setAttribute("content", barColor);
      else m.setAttribute("content", m.media.includes("dark") ? "#0F1419" : "#F6F7F9");
    });
  }

  function toggleTheme() {
    state.theme = effectiveTheme() === "dark" ? "light" : "dark";
    applyTheme();
    save();
    toast(state.theme === "dark" ? "🌙 Koyu tema açıldı" : "☀️ Açık tema açıldı");
  }

  function resetThemeToSystem() {
    state.theme = null;
    applyTheme();
    save();
    toast("Tema artık cihazının ayarını takip ediyor");
  }


  /* ===================================================================
     4) ARALIKLI TEKRAR (SPACED REPETITION) MOTORU
     -------------------------------------------------------------------
     Fikir: Bir şeyi unutmak üzereyken tekrar edersen, beyin onu daha
     kalıcı saklar. Bu yüzden kartları "kutulara" koyuyoruz:
       - Yeni / zor kart      → Kutu 1 (yarın tekrar gör)
       - Hatırladığın her kart bir üst kutuya çıkar ve aralık uzar
         (1 → 2 → 4 → 7 → 15 gün).
       - "Hâlâ Karışık" dersen kart Kutu 1'e geri döner.
       - Kutu 5'teyken bir kez daha hatırlarsan kart "ustalaşıldı" sayılır
         ve desteden çıkar.
     Bu yönteme "Leitner Kutuları" denir.
     =================================================================== */

  // Bugünün tarihini "2026-12-06" biçiminde, cihazın saatine göre verir.
  function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  // Bir modül işaretlendiğinde kritik kartlarını desteye ekler / çıkarır.
  function scheduleModuleCards(moduleId, level) {
    const mod = findModule(moduleId);
    let added = 0;
    mod.reviewCards.forEach((card) => {
      if (level === "clear") {
        // "Tam Oturdu": Bu modülün kartlarına artık gerek yok.
        delete state.review[card.id];
        return;
      }
      const startBox = level === "repeat" ? 1 : 2; // "Tekrar Et" daha öncelikli
      const existing = state.review[card.id];
      state.review[card.id] = {
        moduleId,
        box: existing ? Math.min(existing.box, startBox) : startBox,
        due: todayStr(),                 // Hemen bugünün tekrarına düşsün
        added: existing ? existing.added : todayStr(),
        seen: existing ? existing.seen : 0
      };
      added++;
    });
    return added;
  }

  // Tarihi gelmiş kartlar, öncelik sırasına göre:
  // önce daha eski tarihliler, sonra daha düşük kutudakiler (= daha zor olanlar).
  function dueCards() {
    const today = todayStr();
    return Object.entries(state.review)
      .filter(([, c]) => c.due <= today)
      .sort(([, a], [, b]) => (a.due === b.due ? a.box - b.box : a.due < b.due ? -1 : 1))
      .map(([id]) => id);
  }

  function allDeckCards() {
    return Object.entries(state.review)
      .sort(([, a], [, b]) => a.box - b.box)
      .map(([id]) => id);
  }

  // Kartın içeriğini (soru/cevap) ders kitabından bulur.
  function cardContent(cardId) {
    for (const mod of MODULES) {
      const card = mod.reviewCards.find((c) => c.id === cardId);
      if (card) return { ...card, module: mod };
    }
    return null;
  }

  // Kullanıcı kartı değerlendirdiğinde kartın kutusunu ve tarihini günceller.
  function gradeCard(cardId, remembered) {
    const c = state.review[cardId];
    if (!c) return "missing";
    c.seen = (c.seen || 0) + 1;
    c.last = todayStr();
    state.stats.reviewsDone++;

    if (remembered) {
      if (c.box >= MAX_BOX) {
        delete state.review[cardId];
        state.stats.mastered++;
        return "mastered";
      }
      c.box += 1;
      c.due = todayStr(BOX_INTERVAL_DAYS[c.box]);
      return "promoted";
    }
    c.box = 1;
    c.due = todayStr(); // Bugün tekrar görülecek kadar önemli
    return "reset";
  }

  function updateReviewBadge() {
    const n = dueCards().length;
    $reviewBadge.hidden = n === 0;
    $reviewBadge.textContent = n > 9 ? "9+" : String(n);
  }

  function formatDue(due) {
    const today = todayStr();
    if (due <= today) return "bugün";
    if (due === todayStr(1)) return "yarın";
    const diff = Math.round((new Date(due) - new Date(today)) / 86400000);
    return `${diff} gün sonra`;
  }


  /* ===================================================================
     5) YÖNLENDİRİCİ (ROUTER)
     -------------------------------------------------------------------
     Adres çubuğunun sonundaki "#/lessons" gibi kısım, hangi ekranda
     olduğumuzu söyler. Bu kısım değişince ("hashchange" olayı) uygun
     ekranı çizeriz. Böylece tarayıcının "geri" tuşu da çalışır.
     =================================================================== */

  function parseRoute() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    return { name: parts[0] || "home", arg: parts[1] || null };
  }

  function render() {
    const route = parseRoute();
    const screens = {
      home: renderHome,
      lessons: renderLessons,
      lesson: () => renderLesson(route.arg),
      review: renderReview,
      xray: renderXray
    };
    const draw = screens[route.name] || renderHome;
    $view.innerHTML = draw();

    // Alt menüde aktif sekmeyi işaretle.
    const activeTab = route.name === "lesson" ? "lessons" : (screens[route.name] ? route.name : "home");
    document.querySelectorAll(".nav-item").forEach((a) => {
      if (a.dataset.tab === activeTab) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    // Ekran çizildikten sonra yapılacak ek işler (canlı kutular vb.)
    if (route.name === "xray") afterXrayRender();
    updateReviewBadge();
  }

  function navigate() {
    render();
    window.scrollTo({ top: 0 });
    $view.focus({ preventScroll: true }); // Ekran okuyucular için odağı içeriğe taşı
  }


  /* ===================================================================
     6) EKRANLAR
     -------------------------------------------------------------------
     Her "renderX" fonksiyonu bir ekranın HTML'ini metin olarak hazırlar.
     `...${değişken}...` şeklindeki yazımla (template literal) bilgileri
     metnin içine yerleştiriyoruz. Sonra bu metin <main> kutusuna konur.
     =================================================================== */

  // ---------- Küçük yardımcılar ----------

  // Kullanıcının yazdığı metni güvenli hâle getirir. Biri notuna
  // "<script>" yazsa bile kod olarak çalışmaz, düz yazı olarak görünür.
  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Ders kitabındaki paragrafları HTML'e çevirir. "<" ile başlayan
  // parçalar zaten HTML'dir (liste, kod), diğerleri paragraf olur.
  function renderBlocks(blocks) {
    return blocks.map((b) => (b.trim().startsWith("<") ? b : `<p>${b}</p>`)).join("");
  }

  function moduleProgress(id) {
    const ms = getModuleState(id);
    if (ms.status === "done") return 1;
    if (ms.status === "new") return 0;
    return Math.min(ms.step / STEPS.length, 0.95);
  }

  function statusPill(id) {
    const ms = getModuleState(id);
    if (ms.status === "done") {
      const u = UNDERSTANDING[ms.understanding];
      const cls = ms.understanding === "clear" ? "pill--done" : ms.understanding === "fuzzy" ? "pill--warn" : "pill--danger";
      return `<span class="pill pill--done">✓ Tamamlandı</span>${u ? ` <span class="pill ${cls}">${u.emoji} ${u.label}</span>` : ""}`;
    }
    if (ms.status === "in-progress") {
      return `<span class="pill pill--active">Devam ediyor · Adım ${ms.step + 1}/${STEPS.length}</span>`;
    }
    return `<span class="pill">Başlanmadı</span>`;
  }

  function overallProgress() {
    const sum = MODULES.reduce((acc, m) => acc + moduleProgress(m.id), 0);
    const done = MODULES.filter((m) => getModuleState(m.id).status === "done").length;
    return { percent: Math.round((sum / MODULES.length) * 100), done };
  }

  // "Kaldığın yerden devam et" için hangi modülün açılacağını bulur.
  function continueTarget() {
    const last = state.lastLesson && findModule(state.lastLesson);
    if (last && getModuleState(last.id).status !== "done") return last;
    return MODULES.find((m) => getModuleState(m.id).status !== "done") || null;
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 6) return "İyi geceler";
    if (h < 12) return "Günaydın";
    if (h < 18) return "İyi günler";
    return "İyi akşamlar";
  }

  function moduleCard(m) {
    const ms = getModuleState(m.id);
    const pct = Math.round(moduleProgress(m.id) * 100);
    return `
      <a class="module-card ${ms.status === "done" ? "is-done" : ""}" href="#/lesson/${m.id}"
         data-xray="app.js → moduleCard() · içerik: lessons.js">
        <div class="module-icon" aria-hidden="true">${m.icon}</div>
        <div>
          <div class="eyebrow">Modül ${m.number} · ~${m.minutes} dk</div>
          <h3>${m.title}</h3>
          <p>${m.tagline}</p>
          <div class="module-meta">${statusPill(m.id)}</div>
          <div class="mini-progress" aria-hidden="true"><span style="width:${pct}%"></span></div>
        </div>
      </a>`;
  }

  function roadmapSection() {
    return `
      <section class="section" aria-labelledby="roadmapTitle">
        <div class="section-head"><h2 id="roadmapTitle">V1 Sonrası Yol Haritası</h2></div>
        <p class="section-sub">Yakında eklenecek fazlar. Şimdilik kilitli; V1'i bitirdiğinde seni bekliyor olacaklar.</p>
        <div class="roadmap-list" data-xray="lessons.js → roadmap listesi">
          ${ROADMAP.map((r) => `
            <article class="roadmap-card" aria-label="Faz ${r.phase} (kilitli)">
              <header>
                <span class="eyebrow" style="margin:0">Faz ${r.phase}</span>
                <span class="pill pill--lock">🔒 Yakında</span>
              </header>
              <h3>${r.icon} ${r.title}</h3>
              <p>${r.description}</p>
              <ul>${r.topics.map((t) => `<li>${t}</li>`).join("")}</ul>
            </article>`).join("")}
        </div>
      </section>`;
  }

  // ---------- ANA EKRAN ----------
  function renderHome() {
    const { percent, done } = overallProgress();
    const due = dueCards().length;
    const deck = Object.keys(state.review).length;
    const notes = MODULES.filter((m) => getModuleState(m.id).note.trim()).length;
    const target = continueTarget();

    let continueBlock;
    if (target) {
      const ms = getModuleState(target.id);
      const started = ms.status === "in-progress";
      continueBlock = `
        <a class="btn btn--primary btn--block" href="#/lesson/${target.id}" data-xray="app.js → continueTarget()">
          ${started ? "▶ Kaldığın yerden devam et" : "▶ Öğrenmeye başla"}
        </a>
        <p class="small muted" style="margin:8px 0 0;text-align:center">
          Modül ${target.number}: ${target.title}${started ? ` · Adım ${ms.step + 1}/${STEPS.length}` : ""}
        </p>`;
    } else {
      continueBlock = `
        <p style="margin:0 0 10px"><strong>🎉 Tebrikler! V1'in 6 modülünü de tamamladın.</strong> Şimdi en iyi yatırım, tekrar kartlarını düzenli çalışmak.</p>
        <a class="btn btn--primary btn--block" href="#/review">Tekrar sekmesine git</a>`;
    }

    const installCard = session.installPrompt ? `
      <div class="card card--flat">
        <h3>📲 Bu uygulamayı cihazına kur</h3>
        <p class="small muted">Ana ekranında bir ikon olur, tam ekran açılır ve internetsiz de çalışır. (Buna PWA denir; Modül 6'da anlatılıyor.)</p>
        <button class="btn btn--primary btn--sm" type="button" data-action="install">Uygulamayı Yükle</button>
      </div>` : "";

    return `
      <section class="hero section">
        <div class="eyebrow">${greeting()} 👋</div>
        <h1>Sıfırdan yazılım dünyasına hoş geldin</h1>
        <p>Hiçbir şey bilmediğini varsayarak başlıyoruz. Her konu önce günlük hayattan bir benzetmeyle, sonra adım adım anlatılıyor.</p>

        <div class="card" data-xray="app.js → overallProgress()">
          <div class="section-head" style="margin-bottom:8px">
            <h3 style="margin:0">Genel İlerleme</h3>
            <strong style="color:var(--accent-strong)">%${percent}</strong>
          </div>
          <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-label="Genel ilerleme">
            <span style="width:${percent}%"></span>
          </div>
          <div class="progress-meta"><span>${done} / ${MODULES.length} modül tamamlandı</span><span>V1</span></div>
          <div class="stat-grid">
            <div class="stat"><b>${done}</b><span>Biten modül</span></div>
            <div class="stat"><b>${deck}</b><span>Tekrar kartı</span></div>
            <div class="stat"><b>${notes}</b><span>Yazdığın not</span></div>
          </div>
          <div style="margin-top:16px">${continueBlock}</div>
        </div>
      </section>

      <section class="section" aria-labelledby="todayTitle">
        <a class="card card--accent review-teaser" href="#/review" style="text-decoration:none;color:inherit"
           data-xray="app.js → dueCards() · aralıklı tekrar motoru">
          <div class="big-num ${due === 0 ? "is-zero" : ""}">${due}</div>
          <div>
            <h3 id="todayTitle">Bugünün Tekrarı</h3>
            <p>${due > 0
              ? `${due} kart seni bekliyor. Kısa bir tekrar, öğrendiğini kalıcı yapar. →`
              : deck > 0
                ? "Bugünlük tekrar yok, harika! Kartların zamanı gelince burada görünecek."
                : "Henüz kart yok. Bir modülü “Biraz Bulandı” ya da “Tekrar Et” diye işaretlersen kritik kartlar buraya düşer."}</p>
          </div>
        </a>
      </section>

      ${installCard}

      <section class="section" aria-labelledby="modsTitle">
        <div class="section-head">
          <h2 id="modsTitle">V1 Modülleri</h2>
          <a href="#/lessons" class="small">Tümü →</a>
        </div>
        <div class="module-list">${MODULES.map(moduleCard).join("")}</div>
      </section>

      ${roadmapSection()}
    `;
  }

  // ---------- DERSLER ----------
  function renderLessons() {
    const { done } = overallProgress();
    return `
      <section class="section">
        <div class="eyebrow">V1 Müfredatı</div>
        <h1>Dersler</h1>
        <p class="muted">${done} / ${MODULES.length} modül tamamlandı. Her modül 5 kısa adımdan oluşur:
          <strong>Benzetme → Kavram → Örnek → Kontrol → Özet</strong>. İstediğin sırayla gidebilirsin ama baştan başlamanı öneririz.</p>
        <div class="module-list">${MODULES.map(moduleCard).join("")}</div>
      </section>

      <section class="section">
        <div class="card card--flat">
          <h3>🏷️ Anlama etiketleri ne demek?</h3>
          ${Object.values(UNDERSTANDING).map((u) => `<p class="small" style="margin:0 0 6px"><strong>${u.emoji} ${u.label}:</strong> ${u.hint}</p>`).join("")}
        </div>
      </section>`;
  }

  // ---------- DERS İÇİ AKIŞ ----------
  function renderLesson(id) {
    const mod = findModule(id);
    if (!mod) {
      return `<div class="card empty"><div class="big">🤔</div><p>Bu ders bulunamadı.</p><a class="btn btn--ghost" href="#/lessons">Derslere dön</a></div>`;
    }

    // Derse ilk girişte durumunu "devam ediyor" yap ve "son ders" olarak hatırla.
    const ms = ensureModuleState(id);
    let changed = false;
    if (ms.status === "new") { ms.status = "in-progress"; changed = true; }
    if (state.lastLesson !== id) { state.lastLesson = id; changed = true; }
    if (changed) save();

    const step = Math.max(0, Math.min(ms.step, STEPS.length - 1));
    const stepInfo = STEPS[step];

    const stepper = `
      <ol class="stepper" aria-label="Ders adımları">
        ${STEPS.map((s, i) => `
          <li class="${i < step ? "is-done" : ""} ${i === step ? "is-current" : ""}">
            <button type="button" data-action="go-step" data-step="${i}" ${i === step ? 'aria-current="step"' : ""}
                    aria-label="Adım ${i + 1}: ${s.title}">
              <span class="bar"></span><span class="label">${i + 1}. ${s.short}</span>
            </button>
          </li>`).join("")}
      </ol>`;

    let body = "";
    switch (stepInfo.key) {
      case "analogy": body = stepAnalogy(mod); break;
      case "concept": body = stepConcept(mod); break;
      case "example": body = stepExample(mod); break;
      case "quiz":    body = stepQuiz(mod); break;
      case "recap":   body = stepRecap(mod); break;
    }

    // İleri / Geri düğmeleri. Quiz adımında 3 soru cevaplanmadan ileri gidilmez.
    const quizIncomplete = stepInfo.key === "quiz" && Object.keys(ms.quiz).length < mod.quiz.length;
    const isLast = step === STEPS.length - 1;
    const nav = `
      <div class="step-nav" data-xray="app.js → İleri/Geri (data-action)">
        <button class="btn btn--ghost" type="button" data-action="prev" ${step === 0 ? "disabled" : ""}>← Geri</button>
        ${isLast
          ? `<a class="btn btn--ghost" href="#/lessons">Derslere dön</a>`
          : `<button class="btn btn--primary" type="button" data-action="next" ${quizIncomplete ? "disabled" : ""}>
               ${quizIncomplete ? "Önce soruları cevapla" : "İleri →"}
             </button>`}
      </div>`;

    return `
      <div class="lesson-head">
        <a class="back" href="#/lessons">← Dersler</a>
        <div class="eyebrow">Modül ${mod.number} · ${mod.icon}</div>
        <h1>${mod.title}</h1>
        ${stepper}
      </div>
      <article class="card step-card" data-xray="lessons.js → ${mod.id}.${stepInfo.key} · app.js çizer">
        <div class="step-kicker">
          <span class="step-num">${step + 1}</span>
          <span class="eyebrow">${stepInfo.title}</span>
        </div>
        ${body}
      </article>
      ${nav}`;
  }

  function stepAnalogy(mod) {
    return `
      <h2>${mod.analogy.title}</h2>
      ${renderBlocks(mod.analogy.body)}
      <div class="callout"><b>Sıradaki adım</b><p>Bu benzetmeyi aklında tut. Bir sonraki adımda her parçanın teknik dünyadaki adını öğreneceğiz.</p></div>`;
  }

  function stepConcept(mod) {
    return `
      <h2>${mod.concept.title}</h2>
      ${renderBlocks(mod.concept.body)}
      <div class="callout"><b>🔧 Bu teknik dünyada neye karşılık geliyor?</b><p>${mod.concept.bridge}</p></div>
      <div class="callout"><b>💡 Bunu bilmen gerekiyor çünkü…</b><p>${mod.concept.why}</p></div>`;
  }

  function stepExample(mod) {
    return `
      <h2>${mod.example.title}</h2>
      ${renderBlocks(mod.example.body)}
      <section class="term-box" aria-label="Terim Kutusu" data-xray="lessons.js → example.terms">
        <h3><span aria-hidden="true">📖</span> Terim Kutusu</h3>
        <dl>
          ${mod.example.terms.map((t) => `<div class="term"><dt>${t.term}</dt><dd>${t.def}</dd></div>`).join("")}
        </dl>
      </section>`;
  }

  function stepQuiz(mod) {
    const ms = getModuleState(mod.id);
    const letters = ["A", "B", "C", "D"];
    let correctCount = 0;

    const questions = mod.quiz.map((q, qi) => {
      const chosen = ms.quiz[qi];
      const answered = chosen !== undefined;
      const correctIndex = q.options.findIndex((o) => o.correct);
      if (answered && q.options[chosen] && q.options[chosen].correct) correctCount++;

      const options = q.options.map((o, oi) => {
        let cls = "";
        if (answered) {
          if (oi === chosen) cls = o.correct ? "is-correct" : "is-wrong";
          else if (oi === correctIndex) cls = "is-correct";
          else cls = "is-dim";
        }
        return `
          <button type="button" class="option ${cls}" data-action="answer" data-q="${qi}" data-o="${oi}" ${answered ? "disabled" : ""}>
            <span class="letter">${letters[oi]}</span><span>${o.text}</span>
          </button>`;
      }).join("");

      let feedback = "";
      if (answered) {
        const picked = q.options[chosen];
        if (picked.correct) {
          feedback = `
            <div class="feedback feedback--ok" role="status">
              <p class="title">🎯 Doğru!</p>
              <p>${picked.explain}</p>
            </div>`;
        } else {
          const right = q.options[correctIndex];
          feedback = `
            <div class="feedback feedback--no" role="status">
              <p class="title">Neredeyse! Neden bu şık değil?</p>
              <p>${picked.explain}</p>
              <p><strong>Doğru mantık:</strong> “${right.text}” — ${right.explain}</p>
              <button type="button" class="btn btn--ghost btn--sm" data-action="retry" data-q="${qi}">↺ Bu soruyu tekrar dene</button>
            </div>`;
        }
      }

      return `
        <div class="quiz-q">
          <h3><span class="qn">${qi + 1}/${mod.quiz.length}</span> ${q.q}</h3>
          <div class="options" role="group" aria-label="Soru ${qi + 1} seçenekleri">${options}</div>
          ${feedback}
        </div>`;
    }).join("");

    const answeredCount = Object.keys(ms.quiz).length;
    const score = answeredCount === mod.quiz.length ? `
      <div class="quiz-score card card--flat" style="margin-bottom:0">
        <span><strong>${correctCount} / ${mod.quiz.length}</strong> doğru.
          ${correctCount === mod.quiz.length ? "Harika gidiyorsun!" : "Yanlışlar öğrenmenin en değerli kısmıdır; açıklamaları okuman yeterli."}</span>
      </div>` : "";

    return `
      <h2>Anladım mı? Hemen kontrol edelim</h2>
      <p class="muted">Bu bir sınav değil. Yanlış cevap verirsen neden yanlış olduğunu ve doğru mantığı hemen göreceksin.</p>
      ${questions}
      ${score}`;
  }

  function stepRecap(mod) {
    const ms = getModuleState(mod.id);
    const correct = Object.entries(ms.quiz).filter(([qi, oi]) => mod.quiz[qi] && mod.quiz[qi].options[oi] && mod.quiz[qi].options[oi].correct).length;
    const isDone = ms.status === "done";

    const celebration = session.justCompleted === mod.id ? celebrationCard(mod) : "";

    const choices = Object.entries(UNDERSTANDING).map(([key, u]) => `
      <input type="radio" name="understanding" id="u-${key}" value="${key}" data-action="understand" ${ms.understanding === key ? "checked" : ""}>
      <label for="u-${key}">
        <span class="emoji" aria-hidden="true">${u.emoji}</span>
        <span class="txt"><b>${u.label}</b><small>${u.hint}</small></span>
      </label>`).join("");

    return `
      ${celebration}
      <h2>Kendi cümlelerinle özetle</h2>
      <p>${mod.recap.prompt}</p>
      <p class="small muted">Neden? Bir bilgiyi kendi kelimelerinle anlatmaya çalışmak (<em>aktif hatırlama</em>), onu sadece okumaktan çok daha kalıcı yapar. Yazdığın not, Tekrar sekmesindeki <strong>“Senin Ders Notların”</strong> bölümünde saklanır.</p>
      <label for="noteInput" class="visually-hidden">Özet notun</label>
      <textarea id="noteInput" data-module="${mod.id}" maxlength="600" placeholder="${escapeHTML(mod.recap.placeholder)}"
                data-xray="app.js → not kutusu · localStorage'a kaydedilir">${escapeHTML(ms.note)}</textarea>
      <div class="save-state" id="saveState">${ms.note ? "✓ Kaydedildi" : "Yazdıkça otomatik kaydedilir."}</div>

      <h3 style="margin-top:20px">Bu modül ne kadar oturdu?</h3>
      <p class="small muted">Quiz sonucun: ${correct}/${mod.quiz.length} doğru. Dürüst olmak burada sana kazandırır: seçimine göre tekrar planın oluşur.</p>
      <div class="understanding" role="radiogroup" aria-label="Anlama seviyesi">${choices}</div>

      <button class="btn btn--primary btn--block" type="button" data-action="complete" style="margin-top:16px" ${ms.understanding ? "" : "disabled"}>
        ${isDone ? "Seçimimi güncelle" : "Modülü tamamla ✓"}
      </button>
      ${ms.understanding ? "" : `<p class="small muted" style="text-align:center;margin-top:6px">Tamamlamak için yukarıdan bir anlama seviyesi seç.</p>`}`;
  }

  function celebrationCard(mod) {
    const ms = getModuleState(mod.id);
    const next = MODULES.find((m) => m.number === mod.number + 1);
    const cardsAdded = ms.understanding !== "clear";
    return `
      <div class="card card--accent celebrate" role="status">
        <div class="big" aria-hidden="true">🎉</div>
        <h2>Modül ${mod.number} tamamlandı!</h2>
        <p>${cardsAdded
          ? `Bu modülün ${mod.reviewCards.length} kritik kavram kartı <strong>Bugünün Tekrarı</strong>'na eklendi. Kısa tekrarlarla oturacak.`
          : "Süper! Bu modül oturmuş görünüyor, tekrar listesine kart eklemedik."}</p>
        <div class="btn-row">
          ${next ? `<a class="btn btn--primary" href="#/lesson/${next.id}">Sonraki: Modül ${next.number} →</a>` : `<a class="btn btn--primary" href="#/home">Ana Ekrana dön</a>`}
          ${cardsAdded ? `<a class="btn btn--ghost" href="#/review">Tekrara git</a>` : ""}
        </div>
      </div>`;
  }

  // ---------- TEKRAR ----------
  function renderReview() {
    const due = dueCards();
    const deckIds = Object.keys(state.review);

    // Oturum kuyruğu yoksa bugünün kartlarıyla başlat.
    if (!session.reviewQueue) {
      session.reviewQueue = due.slice();
      session.reviewFlipped = false;
      session.reviewRequeued = new Set();
      session.reviewDoneCount = 0;
    }
    // Kuyrukta artık desteden çıkmış kart varsa temizle.
    session.reviewQueue = session.reviewQueue.filter((id) => state.review[id]);

    let practice;
    const currentId = session.reviewQueue[0];
    if (currentId) {
      const card = cardContent(currentId);
      const meta = state.review[currentId];
      const dots = Array.from({ length: MAX_BOX }, (_, i) => `<i class="${i < meta.box ? "on" : ""}"></i>`).join("");
      practice = `
        <div class="section-head">
          <span class="small muted">Kalan: <strong>${session.reviewQueue.length}</strong> kart</span>
          <span class="small muted" title="Kutu seviyesi: ne kadar yüksekse o kadar iyi biliyorsun">Seviye <span class="box-dots">${dots}</span></span>
        </div>
        <div class="flash-wrap">
          <div class="flashcard ${session.reviewFlipped ? "is-flipped" : ""}" id="flashcard" data-xray="app.js → gradeCard() · Leitner kutuları">
            <div class="flash-face flash-face--front" ${session.reviewFlipped ? 'aria-hidden="true"' : ""}>
              <span class="eyebrow">${card.module.icon} Modül ${card.module.number} · Soru</span>
              <p><strong>${card.q}</strong></p>
            </div>
            <div class="flash-face flash-face--back" ${session.reviewFlipped ? "" : 'aria-hidden="true"'}>
              <span class="eyebrow">Cevap</span>
              <p>${card.a}</p>
            </div>
          </div>
        </div>
        ${session.reviewFlipped
          ? `<p class="small muted" style="text-align:center">Kendi cevabınla karşılaştır. Dürüst ol, bu senin için.</p>
             <div class="btn-row">
               <button class="btn btn--ghost" type="button" data-action="grade" data-ok="0">🌫️ Hâlâ Karışık</button>
               <button class="btn btn--primary" type="button" data-action="grade" data-ok="1">✅ Hatırladım</button>
             </div>`
          : `<p class="small muted" style="text-align:center">Önce cevabı kafanda (ya da sesli) söyle, sonra kartı çevir.</p>
             <button class="btn btn--primary btn--block" type="button" data-action="flip">👀 Cevabı Gör</button>`}`;
    } else if (deckIds.length === 0) {
      practice = `
        <div class="card empty">
          <div class="big">🗃️</div>
          <p><strong>Tekrar desten şu an boş.</strong></p>
          <p class="small">Bir modülün sonunda <strong>“Biraz Bulandı”</strong> ya da <strong>“Tekrar Et”</strong> seçersen, o modülün kritik kavram kartları buraya otomatik düşer.</p>
          <a class="btn btn--ghost btn--sm" href="#/lessons">Derslere git</a>
        </div>`;
    } else {
      practice = `
        <div class="card empty">
          <div class="big">🌱</div>
          <p><strong>${session.reviewDoneCount > 0 ? `Bugünlük tamam! ${session.reviewDoneCount} kart tekrar ettin.` : "Bugün tarihi gelen kart yok."}</strong></p>
          <p class="small">Kartlar, hatırladıkça daha seyrek karşına çıkar. Yine de çalışmak istersen bütün desteyi erkenden tekrar edebilirsin.</p>
          <button class="btn btn--ghost btn--sm" type="button" data-action="study-all">Tüm desteyi şimdi çalış (${deckIds.length})</button>
        </div>`;
    }

    // Yaklaşan kartlar listesi (öncelik sırasıyla)
    const upcoming = allDeckCards().map((id) => {
      const c = cardContent(id);
      const r = state.review[id];
      if (!c) return "";
      return `<li><span>${c.module.icon} ${c.q}</span><span class="pill ${r.due <= todayStr() ? "pill--active" : ""}">${formatDue(r.due)} · K${r.box}</span></li>`;
    }).join("");

    // Kullanıcının yazdığı notlar
    const notes = MODULES.filter((m) => getModuleState(m.id).note.trim()).map((m) => {
      const ms = getModuleState(m.id);
      const u = UNDERSTANDING[ms.understanding];
      return `
        <li>
          <header>
            <strong>${m.icon} Modül ${m.number}: ${m.title}</strong>
            ${u ? `<span class="pill">${u.emoji} ${u.label}</span>` : ""}
          </header>
          <blockquote>${escapeHTML(ms.note)}</blockquote>
          <a href="#/lesson/${m.id}" data-action="open-recap" data-module="${m.id}">Notu düzenle →</a>
        </li>`;
    }).join("");

    return `
      <section class="section">
        <div class="eyebrow">Aralıklı Tekrar</div>
        <h1>Tekrar</h1>
        <p class="muted">Kartı çevir, kendini test et. “Hatırladım” dedikçe kart daha seyrek gelir (1 → 2 → 4 → 7 → 15 gün). “Hâlâ Karışık” dersen en başa döner.</p>
        ${practice}
      </section>

      <section class="section" aria-labelledby="deckTitle">
        <div class="section-head"><h2 id="deckTitle">Tekrar Destesi</h2><span class="small muted">${deckIds.length} kart · ${state.stats.mastered} ustalaşıldı</span></div>
        ${upcoming ? `<ul class="queue-list">${upcoming}</ul>` : `<p class="small muted">Destede kart yok.</p>`}
      </section>

      <section class="section" aria-labelledby="notesTitle">
        <div class="section-head"><h2 id="notesTitle">Senin Ders Notların</h2></div>
        ${notes
          ? `<ul class="note-list" data-xray="localStorage → modules.*.note">${notes}</ul>`
          : `<div class="card card--flat empty"><p class="small" style="margin:0">Henüz not yazmadın. Her modülün 5. adımında kendi cümlelerinle kısa bir özet yazabilirsin; burada listelenecek.</p></div>`}
      </section>`;
  }

  // ---------- PERDE ARKASI (X-RAY) ----------
  const FILE_MAP = [
    { name: "index.html", icon: "🏠", role: "İskelet", desc: "Tarayıcının ilk okuduğu dosya. Üst bar, içerik alanı ve alt menünün yerini belirler.", talks: "→ style.css, manifest.json, lessons.js, app.js'i çağırır" },
    { name: "style.css", icon: "🎨", role: "Boya & Dekorasyon", desc: "Renkler, yazı tipleri, kartlar, koyu/açık tema ve mobil yerleşim.", talks: "← index.html tarafından yüklenir" },
    { name: "data/lessons.js", icon: "📚", role: "Ders Kitabı", desc: "6 modülün bütün içeriği, quiz soruları, tekrar kartları ve yol haritası.", talks: "→ app.js okur (window.LESSONS_DATA)" },
    { name: "app.js", icon: "⚡", role: "Beyin & Elektrik", desc: "Ekranları çizer, tıklamaları dinler, ilerlemeni kaydeder, tekrar motorunu çalıştırır.", talks: "↔ lessons.js, localStorage, sw.js" },
    { name: "manifest.json", icon: "🪪", role: "Kimlik Kartı", desc: "Uygulamanın adı, ikonu, renkleri ve tam ekran açılma ayarı. Kurulabilmeyi sağlar.", talks: "← tarayıcı okur, ana ekrana ikon koyar" },
    { name: "sw.js", icon: "📦", role: "Depo Görevlisi", desc: "Service Worker. Dosyaları cihazına kaydeder; internet yokken onları verir.", talks: "← app.js kaydeder · ↔ Cache Storage" }
  ];

  function renderXray() {
    const glassesOn = document.body.classList.contains("xray-on");
    return `
      <section class="section">
        <div class="eyebrow">🩻 X-Ray Modu</div>
        <h1>Perde Arkası</h1>
        <p class="muted">Şu an kullandığın uygulama da derslerde anlattığımız parçalarla yapıldı. Burada onun içini, gerçek zamanlı olarak görebilirsin.</p>

        <div class="card switch-row">
          <div>
            <h3 style="margin:0 0 2px">👓 Röntgen gözlüğü</h3>
            <p class="small muted" style="margin:0">Açınca ekrandaki parçaların üzerinde hangi dosyadan geldikleri yazar. Diğer sekmelerde de açık kalır.</p>
          </div>
          <label class="switch">
            <input type="checkbox" data-action="glasses" ${glassesOn ? "checked" : ""} aria-label="Röntgen gözlüğünü aç/kapat">
            <span class="track"></span>
          </label>
        </div>
      </section>

      <section class="section" aria-labelledby="mapTitle">
        <div class="section-head"><h2 id="mapTitle">1. Dosya Haritası</h2></div>
        <p class="section-sub">Bu repodaki her dosyanın görevi ve kiminle konuştuğu:</p>
        <div class="file-map">
          ${FILE_MAP.map((f) => `
            <div class="file-card">
              <div class="fname"><span aria-hidden="true">${f.icon}</span>${f.name}</div>
              <div class="role">${f.role}</div>
              <p>${f.desc}</p>
              <div class="talks">${f.talks}</div>
            </div>`).join("")}
        </div>
        <div class="card card--flat" style="margin-top:12px">
          <h3>Bir açılışın hikâyesi</h3>
<pre class="flow" aria-label="Dosyaların birbirleriyle ilişkisini gösteren akış"><code>Tarayıcı adresi açar
 └─ index.html  (iskelet)
     ├─ style.css        → görünüm
     ├─ manifest.json    → kimlik kartı (PWA)
     ├─ data/lessons.js  → içerik
     └─ app.js           → davranış
          ├─ okur  : window.LESSONS_DATA
          ├─ yazar : localStorage["${STORAGE_KEY}"]
          └─ kaydeder: sw.js → Cache Storage
                          (internetsiz açılış)</code></pre>
        </div>
      </section>

      <section class="section" aria-labelledby="memTitle">
        <div class="section-head"><h2 id="memTitle">2. Canlı Hafıza Röntgeni</h2></div>
        <p class="section-sub">Tarayıcının <code>localStorage</code> hafızasında, <code>${STORAGE_KEY}</code> adıyla tam şu an duran gerçek veri. Bir ders işaretle, not yaz ya da temayı değiştir; bu kutu anında güncellenir.</p>
        <div class="json-meta">
          <span><span class="live-dot" aria-hidden="true"></span>Canlı · <span id="memSize">0</span> byte</span>
          <span id="memTime">—</span>
        </div>
        <pre class="json-box" id="memBox" aria-live="off" data-xray="JSON.stringify(state) → localStorage"><code></code></pre>
        <div class="card card--flat small">
          <p style="margin:0 0 6px"><strong>Nasıl okunur?</strong></p>
          <ul style="margin:0">
            <li><code>modules</code> → Her modülün durumu: <code>status</code> (new / in-progress / done), <code>step</code> (kaçıncı adımdasın, 0'dan başlar), <code>quiz</code> (hangi şıkkı seçtin), <code>note</code> (özetin), <code>understanding</code> (clear / fuzzy / repeat).</li>
            <li><code>review</code> → Tekrar destesi: <code>box</code> (Leitner kutusu 1–5), <code>due</code> (bir sonraki tekrar tarihi).</li>
            <li><code>theme</code> → Tema seçimin (<code>null</code> = cihazı takip et).</li>
          </ul>
        </div>
      </section>

      <section class="section" aria-labelledby="pwaTitle">
        <div class="section-head">
          <h2 id="pwaTitle">3. PWA Durum Kontrolü</h2>
          <button class="btn btn--ghost btn--sm" type="button" data-action="pwa-refresh">↻ Yenile</button>
        </div>
        <p class="section-sub">Service Worker (depo görevlisi) çalışıyor mu? Uygulama internetsiz açılmaya hazır mı?</p>
        <div class="card" id="pwaVerdict"><p class="muted" style="margin:0">Kontrol ediliyor…</p></div>
        <ul class="status-list" id="pwaStatus"></ul>
      </section>

      <section class="section" aria-labelledby="setTitle">
        <div class="section-head"><h2 id="setTitle">Ayarlar</h2></div>
        <div class="card">
          <p class="small" style="margin:0 0 10px">Tema şu an: <strong>${state.theme ? (state.theme === "dark" ? "Koyu (senin seçimin)" : "Açık (senin seçimin)") : "Cihazın ayarını takip ediyor"}</strong></p>
          <div class="btn-row">
            <button class="btn btn--ghost btn--sm" type="button" data-action="theme-system" ${state.theme ? "" : "disabled"}>Cihaz temasına dön</button>
            <button class="btn btn--danger btn--sm" type="button" data-action="reset">Tüm ilerlemeyi sıfırla</button>
          </div>
        </div>
      </section>`;
  }

  // JSON metnini renklendirir: anahtarlar, yazılar, sayılar, doğru/yanlış.
  function highlightJSON(json) {
    const safe = json.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return safe.replace(
      /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = "n";
        if (match.startsWith('"')) cls = match.trimEnd().endsWith(":") ? "k" : "s";
        else if (/true|false|null/.test(match)) cls = "b";
        return `<span class="${cls}">${match}</span>`;
      }
    );
  }

  // Canlı hafıza kutusunu, localStorage'daki GERÇEK metinden doldurur.
  function refreshLiveMemory(flash = true) {
    const box = document.getElementById("memBox");
    if (!box) return; // Perde Arkası ekranında değilsek bir şey yapma
    let raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { raw = null; }
    const pretty = raw ? JSON.stringify(JSON.parse(raw), null, 2) : "// Hafıza henüz boş. Bir derse girince burası dolmaya başlar.";
    box.querySelector("code").innerHTML = raw ? highlightJSON(pretty) : escapeHTML(pretty);
    document.getElementById("memSize").textContent = raw ? new Blob([raw]).size : 0;
    const t = session.lastSavedAt;
    document.getElementById("memTime").textContent = t ? `Son yazma: ${t.toLocaleTimeString("tr-TR")}` : "Bu oturumda henüz yazılmadı";
    if (flash) {
      box.classList.add("flash");
      setTimeout(() => box.classList.remove("flash"), 400);
    }
  }

  // PWA durumunu tek tek kontrol edip sade bir dille listeler.
  async function refreshPwaStatus() {
    const list = document.getElementById("pwaStatus");
    const verdict = document.getElementById("pwaVerdict");
    if (!list) return;

    const rows = [];
    const add = (ok, title, text) => rows.push({ ok, title, text });

    const supported = "serviceWorker" in navigator;
    const secure = window.isSecureContext;
    add(secure, "Güvenli bağlantı (HTTPS)", secure
      ? "Sayfa güvenli bir bağlantıyla açıldı. PWA özellikleri kullanılabilir."
      : "Sayfa güvenli olmayan bir bağlantıyla açıldı. Service Worker sadece HTTPS (ya da localhost) üzerinde çalışır.");

    let registration = null;
    if (supported) {
      try { registration = await navigator.serviceWorker.getRegistration(); } catch (e) { registration = null; }
    }
    add(supported, "Tarayıcı desteği", supported
      ? "Tarayıcın Service Worker'ı destekliyor."
      : location.protocol === "file:"
        ? "Dosya doğrudan bilgisayardan (file://) açılmış. Service Worker için uygulamayı GitHub Pages gibi bir adresten aç."
        : "Bu tarayıcı Service Worker'ı desteklemiyor.");

    const active = !!(registration && registration.active);
    add(active, "Service Worker (depo görevlisi)", active
      ? `Kayıtlı ve aktif. Durumu: “${registration.active.state === "activated" ? "çalışıyor" : registration.active.state}”.`
      : registration
        ? "Kayıtlı ama henüz kurulum aşamasında. Birkaç saniye sonra tekrar kontrol et."
        : "Henüz kayıtlı değil.");

    const controlling = supported && !!navigator.serviceWorker.controller;
    add(controlling, "Bu sayfayı kontrol ediyor mu?", controlling
      ? "Evet. Bu sayfanın dosya istekleri artık depo görevlisinden geçiyor."
      : "Henüz değil. İlk ziyarette normaldir; sayfayı bir kez yenileyince devreye girer.");

    let cachedCount = 0;
    if ("caches" in window) {
      try {
        const keys = await caches.keys();
        for (const k of keys) {
          const c = await caches.open(k);
          cachedCount += (await c.keys()).length;
        }
      } catch (e) { cachedCount = 0; }
    }
    add(cachedCount > 0, "Cihazına kaydedilen dosyalar", cachedCount > 0
      ? `${cachedCount} dosya önbellekte (Cache Storage) saklanıyor.`
      : "Önbellekte henüz dosya yok.");

    const online = navigator.onLine;
    add(true, "İnternet bağlantısı", online
      ? "Şu an çevrimiçisin. (Deneme: uçak moduna geçip sayfayı yenile!)"
      : "Şu an çevrimdışısın ama uygulama açıldı. İşte PWA'nın gücü!");

    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    add(standalone, "Kurulu uygulama olarak mı açık?", standalone
      ? "Evet! Ana ekrandan, kendi penceresinde açılmış bir uygulama olarak çalışıyorsun."
      : "Şu an tarayıcı içinde açık. Kurmak için Ana Ekrandaki düğmeyi ya da tarayıcı menüsündeki “Ana ekrana ekle / Yükle” seçeneğini kullan.");

    list.innerHTML = rows.map((r) => `
      <li><span class="ico" aria-hidden="true">${r.ok ? "✅" : "⏳"}</span>
        <div><b>${r.title}</b><span>${r.text}</span></div></li>`).join("");

    const ready = active && cachedCount > 0;
    verdict.innerHTML = ready
      ? `<p style="margin:0"><strong>✅ Çevrimdışı çalışmaya hazır.</strong> İnternet kesilse bile bu uygulama açılır ve ilerlemen kaybolmaz.</p>`
      : `<p style="margin:0"><strong>⏳ Henüz çevrimdışı hazır değil.</strong> ${supported && secure ? "Depo görevlisi dosyaları kaydediyor olabilir; birkaç saniye sonra “Yenile”ye bas." : "Uygulamayı GitHub Pages gibi bir HTTPS adresinden açtığında hazır hâle gelecek."}</p>`;
  }

  function afterXrayRender() {
    refreshLiveMemory(false);
    refreshPwaStatus();
  }


  /* ===================================================================
     7) OLAYLAR (Tıklamalar ve yazma)
     -------------------------------------------------------------------
     Her butona ayrı ayrı "dinleyici" takmak yerine, <main> kutusuna
     TEK bir dinleyici takıyoruz. Bir şeye tıklandığında, o şeyin
     "data-action" etiketine bakıp ne yapılacağına karar veriyoruz.
     (Apartmanda her daireye ayrı kapıcı yerine tek bir danışma masası.)
     =================================================================== */

  function currentLessonId() {
    const r = parseRoute();
    return r.name === "lesson" ? r.arg : null;
  }

  function setStep(n) {
    const id = currentLessonId();
    if (!id) return;
    const ms = ensureModuleState(id);
    ms.step = Math.max(0, Math.min(n, STEPS.length - 1));
    if (ms.step !== STEPS.length - 1 && session.justCompleted === id) session.justCompleted = null;
    save();
    render();
    // Adım kartının başına kaydır.
    const head = document.querySelector(".lesson-head");
    if (head) head.scrollIntoView({ block: "start" });
    window.scrollTo({ top: 0 });
  }

  $view.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el || !$view.contains(el)) return;
    const action = el.dataset.action;
    const lessonId = currentLessonId();

    switch (action) {
      case "next": {
        const ms = getModuleState(lessonId);
        setStep(ms.step + 1);
        break;
      }
      case "prev": {
        const ms = getModuleState(lessonId);
        setStep(ms.step - 1);
        break;
      }
      case "go-step":
        setStep(Number(el.dataset.step));
        break;

      case "answer": {
        const ms = ensureModuleState(lessonId);
        const qi = el.dataset.q;
        ms.quiz[qi] = Number(el.dataset.o);
        save();
        const y = window.scrollY;
        render();
        window.scrollTo({ top: y }); // Kaydırma konumunu koru
        break;
      }
      case "retry": {
        const ms = ensureModuleState(lessonId);
        delete ms.quiz[el.dataset.q];
        save();
        const y = window.scrollY;
        render();
        window.scrollTo({ top: y });
        break;
      }

      case "complete": {
        const ms = ensureModuleState(lessonId);
        if (!ms.understanding) return;
        const wasDone = ms.status === "done";
        ms.status = "done";
        ms.completedAt = ms.completedAt || todayStr();
        const added = scheduleModuleCards(lessonId, ms.understanding);
        session.justCompleted = lessonId;
        session.reviewQueue = null; // Tekrar kuyruğunu yeni kartlarla tazele
        save();
        render();
        window.scrollTo({ top: 0 });
        if (ms.understanding === "clear") toast(wasDone ? "Seçimin güncellendi ✓" : "Modül tamamlandı ✓");
        else toast(`${added} kart Bugünün Tekrarı'na eklendi`);
        break;
      }

      case "open-recap": {
        // Notu düzenlemek için doğrudan dersin 5. adımını aç.
        const id = el.dataset.module;
        ensureModuleState(id).step = STEPS.length - 1;
        save();
        break; // Bağlantının kendisi #/lesson/... adresine gider
      }

      case "flip":
        session.reviewFlipped = true;
        render();
        break;

      case "grade": {
        const id = session.reviewQueue[0];
        if (!id) return;
        const remembered = el.dataset.ok === "1";
        const result = gradeCard(id, remembered);
        session.reviewQueue.shift();
        // "Hâlâ Karışık" denen kart, bu oturumda bir kez daha sona eklenir.
        if (!remembered && !session.reviewRequeued.has(id)) {
          session.reviewRequeued.add(id);
          session.reviewQueue.push(id);
        }
        session.reviewDoneCount++;
        session.reviewFlipped = false;
        save();
        render();
        if (result === "mastered") toast("🏆 Bu kartta ustalaştın! Desteden çıkarıldı.");
        else if (result === "promoted") toast(`Süper! Bir sonraki tekrar: ${formatDue(state.review[id].due)}`);
        else toast("Sorun değil, kart yakında tekrar gelecek.");
        break;
      }
      case "study-all":
        session.reviewQueue = allDeckCards();
        session.reviewFlipped = false;
        session.reviewRequeued = new Set();
        render();
        break;

      case "install":
        promptInstall();
        break;

      case "pwa-refresh":
        refreshPwaStatus();
        toast("Durum yenilendi");
        break;

      case "theme-system":
        resetThemeToSystem();
        render();
        break;

      case "reset":
        if (window.confirm("Bütün ilerlemen, notların ve tekrar kartların silinecek. Emin misin?")) {
          const theme = state.theme;
          state = defaultState();
          state.theme = theme;
          session.reviewQueue = null;
          session.justCompleted = null;
          save();
          render();
          toast("İlerleme sıfırlandı. Temiz bir sayfa!");
        }
        break;
    }
  });

  // Seçim kutuları (anlama seviyesi, röntgen gözlüğü) için "change" olayı.
  $view.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.action === "understand") {
      const ms = ensureModuleState(currentLessonId());
      ms.understanding = el.value;
      save();
      // Sadece "tamamla" düğmesini etkinleştir; bütün ekranı yeniden çizmeye gerek yok.
      const btn = $view.querySelector('[data-action="complete"]');
      if (btn) {
        btn.disabled = false;
        const hint = btn.nextElementSibling;
        if (hint && hint.tagName === "P") hint.remove();
      }
    }
    if (el.dataset.action === "glasses") {
      document.body.classList.toggle("xray-on", el.checked);
      toast(el.checked ? "👓 Röntgen gözlüğü takıldı. Diğer sekmelere de bak!" : "Röntgen gözlüğü çıkarıldı");
    }
  });

  // Not kutusu: Yazdıkça, yazmayı bıraktıktan kısa süre sonra kaydeder.
  // (Her harfte kaydetmek yerine 400 ms bekleriz; buna "debounce" denir.)
  let noteTimer = null;
  $view.addEventListener("input", (e) => {
    const el = e.target;
    if (el.id !== "noteInput") return;
    const status = document.getElementById("saveState");
    if (status) status.textContent = "Yazıyor…";
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      ensureModuleState(el.dataset.module).note = el.value;
      save();
      if (status) status.textContent = "✓ Kaydedildi (localStorage)";
    }, 400);
  });

  $themeToggle.addEventListener("click", toggleTheme);
  systemDark.addEventListener("change", () => { if (!state.theme) applyTheme(); });
  window.addEventListener("hashchange", navigate);

  // Başka bir sekmede aynı uygulama açıksa ve hafıza değiştiyse burada da güncelle.
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return;
    state = loadState();
    applyTheme();
    render();
  });

  window.addEventListener("online", () => { toast("🌐 Tekrar çevrimiçisin"); refreshPwaStatus(); });
  window.addEventListener("offline", () => { toast("📴 Çevrimdışısın, ama uygulama çalışmaya devam ediyor"); refreshPwaStatus(); });

  // Küçük bildirim baloncuğu
  let toastTimer = null;
  function toast(message) {
    $toast.textContent = message;
    $toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $toast.hidden = true; }, 2600);
  }


  /* ===================================================================
     8) PWA: SERVICE WORKER KAYDI VE KURULUM
     -------------------------------------------------------------------
     - Service Worker'ı (sw.js) tarayıcıya tanıtıyoruz. Bundan sonra
       tarayıcı, dosyaları ondan istemeye başlar.
     - "beforeinstallprompt": Chrome gibi tarayıcılar, uygulama
       kurulabilir olduğunda bu olayı gönderir. Biz onu saklayıp
       kendi "Uygulamayı Yükle" düğmemizle kullanıcıya sunuyoruz.
     =================================================================== */

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
    const hadController = !!navigator.serviceWorker.controller;

    navigator.serviceWorker.register("./sw.js")
      .then(() => { if (parseRoute().name === "xray") refreshPwaStatus(); })
      .catch(() => { /* Kayıt başarısız olsa bile uygulama normal çalışır. */ });

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (parseRoute().name === "xray") refreshPwaStatus();
      if (hadController) toast("✨ Uygulamanın yeni sürümü hazır. Görmek için sayfayı yenile.");
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();           // Tarayıcının kendi küçük çubuğunu gösterme
    session.installPrompt = e;    // Teklifi sakla, düğmeyle kullanacağız
    if (parseRoute().name === "home") render();
  });

  async function promptInstall() {
    const p = session.installPrompt;
    if (!p) return;
    p.prompt();
    try {
      const choice = await p.userChoice;
      if (choice.outcome === "accepted") toast("🎉 Kuruluyor! Ana ekranına bak.");
    } finally {
      session.installPrompt = null;
      if (parseRoute().name === "home") render();
    }
  }

  window.addEventListener("appinstalled", () => {
    session.installPrompt = null;
    toast("📲 Uygulama cihazına kuruldu!");
  });


  /* ===================================================================
     9) BAŞLAT
     =================================================================== */
  applyTheme();
  render();
  registerServiceWorker();
})();
