// node cek.cjs <adres> <çıktı> <yatay|dikey> kare <sn,sn…>   → tek kareler
// node cek.cjs <adres> <çıktı> <yatay|dikey> film <kare hızı> → sessiz video (4 parça, sonra birleştirilir)
const { chromium } = require('playwright'); const { spawn, execFileSync } = require('child_process'); const fs = require('fs');
const [, , URL, CIKTI, BICIM, IS, ARG] = process.argv; const D = BICIM === 'dikey'; const [W, H] = D ? [1080, 1920] : [1920, 1080];
(async () => {
  fs.mkdirSync(CIKTI, { recursive: true });
  const b = await chromium.launch(); const ac = async () => { const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', (e) => console.log('HATA', e.message)); await p.goto(`${URL}?d=${+D}&p=${process.env.TELEFON || ''}`); await p.evaluate(() => window.hazir); const h = await p.evaluate(() => window.hata); if (h) console.log('EKSİK', h); return p; };
  if (IS === 'kare') { const q = ARG.split(',').map(Number); await Promise.all([0, 1, 2].map(async () => { const p = await ac(); while (q.length) { const t = q.shift(); await p.evaluate((t) => window.git(t), t); await p.screenshot({ path: `${CIKTI}/${BICIM}-${t.toFixed(2).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 88 }); } })); await b.close(); return; }
  const fps = +ARG; const p0 = await ac(); const N = Math.round(await p0.evaluate(() => window.sure) * fps); fs.writeFileSync(`${CIKTI}/zaman.json`, JSON.stringify(await p0.evaluate(() => ({ dokunus: window.dokunus, ...window.olay })))); await p0.close(); const P = 4; let say = 0; const t0 = Date.now();
  await Promise.all([...Array(P).keys()].map(async (i) => {
    const p = await ac(); const a = Math.round(N * i / P), z = Math.round(N * (i + 1) / P);
    const f = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-threads', '1', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', `${CIKTI}/${BICIM}-${i}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let n = a; n < z; n++) { await p.evaluate((t) => window.git(t), n / fps); const g = await p.screenshot({ type: 'jpeg', quality: 95 }); if (!f.stdin.write(g)) await new Promise((r) => f.stdin.once('drain', r)); if (++say % 300 === 0) console.log(BICIM, say, '/', N, Math.round((Date.now() - t0) / 1000) + ' sn'); }
    f.stdin.end(); await new Promise((r) => f.on('close', r)); await p.close();
  })); await b.close();
  fs.writeFileSync(`${CIKTI}/${BICIM}.txt`, [...Array(P).keys()].map((i) => `file '${BICIM}-${i}.mp4'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${CIKTI}/${BICIM}.txt`, '-c', 'copy', `${CIKTI}/${BICIM}-sessiz.mp4`]); console.log(BICIM, 'bitti', N, 'kare');
})();
