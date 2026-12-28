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
  // Holding şirketleri: ilk holdingden açılışa süre ve hayat sırası (medyan; açılmadıysa sayılmaz).
  const yaz2 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-');
  for (const id of ['yurt', 'seramik', 'teknokent', 'uzay']) {
    const ilkAc = rs.map((r) => r.olaylar.find((o) => o.ad === `sirketAc:${id}`)).filter(Boolean);
    const hepsi = rs.flatMap((r) => r.olaylar.filter((o) => o.ad === `sirketAc:${id}`));
    if (!ilkAc.length) continue;
    // İlk holdingden sonra tamamlanan hayatların kaçında açıldı.
    const hayat = rs.reduce((t, r) => { const h = r.olaylar.find((o) => o.ad === 'holding'); return t + (h ? r.olaylar.filter((o) => ['yeniHayat', 'vakif', 'holding'].includes(o.ad) && o.gercek > h.gercek).length : 0); }, 0);
    const geri = hepsi.map((o) => o.ek.netBedel / o.ek.gelir / 3600);
    console.log(`  ${id.padEnd(10)} ilk açılış: holdingden`, ilkAc.map((o) => `${yaz2(o.ek.holdingSaat)}s (${o.ek.holdingHayat}. hayat)`).join(' / '),
      `| hayat içinde medyan ${yaz2(med(hepsi.map((o) => o.ek.hayatSaat)))}s`, `| açılan/biten hayat ${hepsi.length}/${hayat}`,
      `| net bedel medyan ${(med(hepsi.map((o) => o.ek.netBedel)) / 1e6).toFixed(0)} M, geri ödeme ${yaz2(med(geri))}s`,
      `| gelir/önceki ${yaz2(med(hepsi.map((o) => o.ek.gelir / Math.max(1, o.ek.oncekiGelir))))}×`);
  }
  console.log('  son: hayat', med(rs.map((r) => r.son.hayat)), 'MP', med(rs.map((r) => r.son.mpToplam)), 'vakıf', med(rs.map((r) => r.son.vakif)), 'VP', med(rs.map((r) => r.son.vpToplam)), 'holding', med(rs.map((r) => r.son.holding)));
}
