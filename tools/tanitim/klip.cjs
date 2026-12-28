// Gerçek oyundan kare kare görüntü alır: [YUK=yükseklik] [SN=saniye] node klip.cjs <adres> <çıktı klasörü> [ad…]
// Saat sahtedir; her karede oyun 1/30 sn ilerler, CSS animasyonları da elle sarılır. Böylece takılma olmaz.
const { chromium } = require('playwright'); const fs = require('fs');
const [, , URL, CIKTI, ...SEC] = process.argv; const TEMEL = fs.readFileSync(__dirname + '/kayit.json', 'utf8');
const BAS = new Date('2026-05-14T10:20:00+03:00').getTime(); const KARE = 1000 / 30;
const tik = (p, s, o) => p.locator(s).first().dispatchEvent('click', undefined, { timeout: 1500, ...o }).catch(() => console.log('YOK', s));
const oyun = (id) => async (p, k) => { await tik(p, '.kumanda button:has-text("Oyunlar")'); await k.ilerle(600); await p.locator('.kart', { has: p.locator(`img[data-ad="oyun-${id}"]`) }).locator('.oyna').dispatchEvent('click'); await k.ilerle(500); };
const K = {
  imza: { sn: 3.2, g: (g) => { g.bilgi = '1240'; }, kare: async (p, i) => { if (i % 4 === 1) { const b = p.locator('.ana-eylem').first(); const r = await b.boundingBox(); if (r) await p.mouse.click(r.x + r.width * (.35 + .3 * ((i * 7 % 10) / 10)), r.y + r.height * .5); } } },
  gelisim: { sn: 2.8, bas: async (p, k) => { await tik(p, '.kumanda button:has-text("Gelişim")'); await k.ilerle(700); }, kare: async (p, i) => { if (i % 8 === 6) { const b = p.locator('.panel .kart .fiyat:not([disabled])'); const n = await b.count(); if (n) await b.nth((i / 8 | 0) % Math.min(n, 3)).dispatchEvent('click'); } } },
  kantin: { sn: 2.4, g: (g) => { g.mekan = 'kantin'; } },
  uzay: { sn: 2.4, g: (g) => { g.mekan = 'uzay'; } },
  evrak: { sn: 4.6, bas: oyun('evrak'), kare: async (p, i) => { if (i % 22 === 18) { const t = await p.locator('.belge').innerText().catch(() => ''); await tik(p, /ters|Hasan Mandal$/.test(t) && /ters/.test(t) ? '.oyun-dugme.reddet' : '.oyun-dugme.imzala'); } } },
  servis: { sn: 4.6, bas: oyun('servis'), kare: async (p, i) => { if (i % 20 === 15) { const t = await p.locator('.musteri-balon').innerText().catch(() => ''); for (const b of await p.locator('.oyun-dugme').all()) if (t.toLocaleLowerCase('tr').includes((await b.innerText()).toLocaleLowerCase('tr'))) { await b.dispatchEvent('click'); break; } } } },
  firin: { sn: 4.6, bas: oyun('firin'), kare: async (p) => { const [a, b] = await p.evaluate(() => { const i = document.querySelector('.firin-ibre')?.getBoundingClientRect(), h = document.querySelector('.firin-bant')?.getBoundingClientRect(); return i && h ? [i.top, h.top + h.height * .5] : [0, 0]; }); await p.locator('.firin-dugme').dispatchEvent(a > b ? 'pointerdown' : 'pointerup').catch(() => {}); } },
  zirve: { sn: 4.6, g: (g) => { g.yol.secili = 'uluslararasi'; }, bas: oyun('zirve'), kare: async (p, i) => { if (i % 26 !== 20) return; const m = await p.locator('.oyun-kart').innerText(); const ad = /Lyon|Aachen|Lizbon/.test(m) ? 'Çift diploma' : /Osaka|Lagos|Seul/.test(m) ? 'Ortak laboratuvar' : /Valencia|Milano|Beyrut/.test(m) ? 'Yaz okulu' : 'Öğrenci değişimi'; await p.locator(`.oyun-dugme:has-text("${ad}")`).dispatchEvent('click').catch(() => {}); } },
  parsel: { sn: 4.6, bas: oyun('parsel'), kare: async (p, i) => { if (i % 24 === 18) { const ucuz = await p.evaluate(() => { const y = document.querySelector('.parsel-dosya')?.textContent || ''; const say = (r) => { const [, a = '0', k] = y.match(r) || []; return parseFloat(a.replace(/\./g, '').replace(',', '.')) * ({ B: 1e3, M: 1e6, Mr: 1e9 }[k] || 1); }; return say(/İstenen\s*([\d.,]+)\s*(Mr|M|B)?/) < say(/endeksi\s*([\d.,]+)\s*(Mr|M|B)?/); }); await tik(p, ucuz ? '.oyun-dugme.imzala' : '.oyun-dugme.reddet'); } } },
  gece: { sn: 4, mod: 'koyu', g: (g) => { g.yol.secili = 'golge'; }, bas: oyun('gece'), kare: async (p, i) => { if (i % 22 === 16) await tik(p, '.oyun-dugme.reddet'); } },
  baskin: { sn: 2.4, mod: 'koyu', g: (g) => { g.golge.sonBaskin = { at: BAS + 60000, elKonan: 4.2e9, inceleme: 'kantin' }; }, acik: true },
  arsa: { sn: 2, g: (g) => { g.mekan = 'arsa'; } },
  ciftlik: { sn: 2, g: (g) => { g.mekan = 'ciftlik'; } },
  golge: { sn: 2.4, mod: 'koyu', bas: async (p, k) => { await tik(p, '.kumanda button:has-text("Daha")'); await k.ilerle(400); await tik(p, '.raf-cekmece button:has-text("Tüccar")'); await k.ilerle(700); } },
  miras: { sn: 2.4, bas: async (p, k) => { await tik(p, '.kumanda button:has-text("Miras")'); await k.ilerle(700); } },
};
(async () => {
  const b = await chromium.launch(); const q = Object.keys(K).filter((x) => !SEC.length || SEC.includes(x));
  const cek = async (ad) => {
    const is = K[ad]; const s = JSON.parse(TEMEL), g = s.state ?? s, n = BAS; if ('lastSeen' in s) s.lastSeen = n; g.lastSeen = n;
    g.chapter = 8; g.mekan = 'rektorluk'; g.isletme.acik = Object.fromEntries(['kantin', 'arsa', 'ciftlik', 'yurt', 'seramik', 'teknokent', 'uzay'].map((k) => [k, n])); g.tl = '1.845e13'; g.bilgi = '7.6e17';
    g.miras.puan = 500; g.miras.hayat = 2; g.miras.golgeAcik = true; g.vakif.sayi = 1; g.vakif.puan = 20; g.holding.sayi = 1; g.holding.hisse = 20; g.yol.sayi = 1; g.yol.secili = 'bilim'; g.yol.acik = { uluslararasi: true, bilim: true, golge: true }; g.yol.nisan = 20;
    g.golge.tanisma = n; g.golge.tanisildi = true; g.seenScenes['donum:iki-kahve'] = true; for (const x of ['malzeme', 'hazirlik', 'pisirme', 'servis']) g.isletme.kantin.istasyon[x] = 25; g.isletme.kantin.kuyruk = 14; g.isletme.kantin.menu = ['cay', 'simit', 'tost', 'corba']; g.stats = { sevilirlik: 82, sayginlik: 74 }; is.g?.(g);
    const c = await b.newContext({ viewport: { width: 390, height: +process.env.YUK || 844 }, deviceScaleFactor: 2, serviceWorkers: 'block', timezoneId: 'Europe/Istanbul' }); const p = await c.newPage(); p.on('pageerror', (e) => console.log(ad, e.message));
    await p.clock.install({ time: BAS });
    await p.addInitScript(([t, m]) => { localStorage.setItem('idle-mandal-tycoon/save', t); localStorage.setItem('idle-mandal-tycoon/gorunum', m); localStorage.setItem('idle-mandal-tycoon/meta', JSON.stringify({ oneri: true })); }, [JSON.stringify(s), is.mod || 'acik']);
    const sar = (ms) => p.evaluate((ms) => { for (const a of document.getAnimations()) { if (a.playState === 'finished') continue; a.pause(); const son = a.effect.getComputedTiming().endTime; const t = +(a.currentTime ?? 0) + (a.__g ? ms : 0); a.__g = 1; if (t >= son) a.finish(); else a.currentTime = t; } }, ms);
    const k = { ilerle: async (ms) => { for (let i = 0; i < ms; i += 100) { await p.clock.runFor(100); await sar(100); } } };
    const temizle = async () => { for (let i = 0, bos = 0; i < 60 && bos < 3; i++) {
      if (is.acik && await p.locator('.baskin').count()) break;
      const x = p.locator('.modal:not(.oyun-ekran):not(.baskin-modal) button').last(); const y = p.locator('.bildirim button').last();
      const h = await x.count() ? x : await y.count() ? y : null;
      if (h) { bos = 0; await h.dispatchEvent('click').catch(() => {}); await k.ilerle(300); } else { bos++; await k.ilerle(700); await p.waitForTimeout(60); }
    } };
    await p.goto(URL); await p.waitForTimeout(900); await p.clock.pauseAt(BAS + 60000); await k.ilerle(1500); await temizle();
    await is.bas?.(p, k); await p.waitForTimeout(500); if (await p.locator('.modal:not(.oyun-ekran):not(.baskin-modal)').count()) await temizle();
    await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    await p.addStyleTag({ content: '.bildirim, .bildirimler { visibility: hidden !important }' });
    const dir = `${CIKTI}/${ad}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i < (+process.env.SN || is.sn) * 30; i++) { await is.kare?.(p, i); await p.clock.runFor(Math.round(KARE * (i + 1)) - Math.round(KARE * i)); await sar(KARE); await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
    await c.close(); console.log(ad, 'tamam');
  };
  await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const x = q.shift(); await cek(x).catch((e) => console.log(x, e.message.slice(0, 200))); } })); await b.close();
})();
