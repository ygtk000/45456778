// Özet: node tools/denge/ozet.cjs tools/denge/cikti/ilerleme.jsonl
const fs = require('fs');
const dosya = process.argv[2] ?? 'tools/denge/cikti/ilerleme.jsonl';
const satir = fs.readFileSync(dosya, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const ort = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const med = (a) => { if (!a.length) return NaN; const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
const f = (x) => (Number.isFinite(x) ? (x >= 48 ? (x / 24).toFixed(1) + 'g' : x.toFixed(1) + 's') : '-');
const gruplar = {};
for (const r of satir) (gruplar[r.arketip] ??= []).push(r);
for (const [ad, rs] of Object.entries(gruplar)) {
  const ilk = (olay) => rs.map((r) => r.olaylar.find((o) => o.ad === olay)?.gercek).filter((x) => x !== undefined);
  const ilkEtkin = (olay) => rs.map((r) => r.olaylar.find((o) => o.ad === olay)?.etkin).filter((x) => x !== undefined);
  const yh = rs.map((r) => r.olaylar.filter((o) => o.ad === 'yeniHayat'));
  const araliklar = rs.flatMap((r) => { const t = [0, ...r.olaylar.filter((o) => ['yeniHayat', 'vakif', 'holding'].includes(o.ad)).map((o) => o.gercek)]; return t.slice(1).map((x, i) => x - t[i]); });
  const rektorSaat = yh.flat().map((o) => o.ek.rektorSaat);
  console.log(`\n== ${ad} (${rs.length} koşu, ${rs[0].son.gun} gün) ayar=${JSON.stringify(rs[0].ayar ?? {})}`);
  console.log('  ilk rektörlük      ', f(med(ilk('rektor'))), `(etkin ${med(ilkEtkin('rektor'))} dk)`);
  console.log('  ilk kantin         ', f(med(ilk('ac:kantin:h1'))));
  console.log('  ilk yeni hayat     ', f(med(ilk('yeniHayat'))), ' MP', med(yh.map((y) => y[0]?.ek.mp).filter(Boolean)));
  console.log('  hayat süresi medyan', f(med(araliklar)), ' rektörlükte geçen medyan', f(med(rektorSaat)));
  console.log('  vakıf açık (ilk)   ', f(med(ilk('vakifAcik:v0'))), '  ilk vakıf', f(med(ilk('vakif'))));
  console.log('  holding açık (ilk) ', f(med(ilk('holdingAcik:k0'))), '  ilk holding', f(med(ilk('holding'))));
  console.log('  son: hayat', med(rs.map((r) => r.son.hayat)), 'MP', med(rs.map((r) => r.son.mpToplam)), 'vakıf', med(rs.map((r) => r.son.vakif)), 'VP', med(rs.map((r) => r.son.vpToplam)), 'holding', med(rs.map((r) => r.son.holding)));
}
