import { it } from 'vitest';
import { writeFileSync } from 'fs';
import { YOK } from './yok';
import { butunYollar, tohumdanDurum, baslangicProfilleri, type Tohum } from '../../engine/hikayeDogrula';
import { makeRng } from '../../engine/rng';

type P = Tohum;
const D: P[][] = [
  [{}, { hayat: 2 }],
  [{}, { bayrak: ['sabanci.hemen_evet'] }, { bayrak: ['sabanci.bir_gece'] }, { bayrak: ['sabanci.rektore_danisti'] }],
  [{ bayrak: ['sabanci.ekibe_verdi', 'sabanci.ilk_soz'] }, { bayrak: ['sabanci.yonetim_kursu'] }, {}],
  [{ bayrak: ['sabanci.kadro_ilani_daraltma'] }, { tanidik: { rakip: 2 } }, { bayrak: ['docentlik.ferit_ilan'], tanidik: { rakip: 1 } }, {}, { bayrak: ['docentlik.ferit_ilan'] }, { tanidik: { rakip: 2 }, bayrak: ['docentlik.ferit_ilan'] }],
  [{}, { bayrak: ['docentlik.ferit_cekisme'] }, { bayrak: ['docentlik.kadro_yaris'] }],
  [{}, { bayrak: ['docentlik.ferit_ortak'] }, { bayrak: ['sabanci.acik_ilan'] }, { bayrak: ['sabanci.juri_ilan'] }, { bayrak: ['sabanci.susmayi_ogrendi'] }],
  [{ tanidik: { mutevelli: 2 } }, { tanidik: { mutevelli: 1 } }, { tanidik: { mutevelli: -1 } }, {}],
  [{}, { bayrak: ['sabanci.bagis_laboratuvar'] }],
  [{}, { tanidik: { cocukluk: 1 } }, { tanidik: { cocukluk: 1 }, bayrak: ['docentlik.emre_dogdu'] }, { tanidik: { cocukluk: 2 }, bayrak: ['docentlik.emre_dogdu'] }],
  [{}, { bayrak: ['sabanci.yegen_yol'] }, { bayrak: ['sabanci.yegen_telefon'] }],
  [{}, { bayrak: ['lise.zarf_iade'] }, { bayrak: ['docentlik.isim_eklemece'] }, { bayrak: ['lise.zarf_ihbar'], iz: { disiplin: 2 } }, { iz: { disiplin: 4 } }, { bayrak: ['lise.zarf_acildi'] }],
  [{}, { bayrak: ['docentlik.kemal_makale'] }, { bayrak: ['sabanci.kemal_proje'] }],
  [{}, { bayrak: ['eskisehir.kutuphane_karti'] }, { bayrak: ['sabanci.juri_ilan'] }],
  [{}, { tanidik: { ogretmen: 2 } }, { tanidik: { ogretmen: 2 }, bayrak: ['lise.hesap_cetveli'] }, { tanidik: { ogretmen: 2 }, bayrak: ['docentlik.nevzat_toren'] }],
];
function birles(ps: P[]): P {
  const t: P = {};
  for (const p of ps) {
    if (p.hayat) t.hayat = p.hayat;
    if (p.bayrak) t.bayrak = [...new Set([...(t.bayrak ?? []), ...p.bayrak])];
    if (p.tanidik) t.tanidik = { ...t.tanidik, ...p.tanidik };
    if (p.iz) t.iz = { ...t.iz, ...p.iz };
  }
  return t;
}
it('tohum', () => {
  const hepsi = new Set<string>();
  for (const s of YOK.sahneler) for (const x of s.secenekler ?? []) hepsi.add(`${s.id}/${x.id}`);
  const taban = new Set<string>();
  for (const p of baslangicProfilleri()) butunYollar(YOK, p).acilan.forEach((x) => taban.add(x));
  let en: P[] | null = null;
  for (let r = 1; r <= 12; r++) {
    const rng = makeRng(r * 97);
    const aday: { t: P; a: Set<string> }[] = [];
    for (let i = 0; i < 1500; i++) {
      const t = birles(D.map((d) => d[rng.int(0, d.length - 1)]));
      aday.push({ t, a: butunYollar(YOK, tohumdanDurum(t)).acilan });
    }
    // greedy set cover
    const acik = new Set(taban);
    const sec: { t: P; a: Set<string> }[] = [];
    while (acik.size < hepsi.size) {
      let iyi = null; let n = 0;
      for (const c of aday) { const k = [...c.a].filter((x) => !acik.has(x)).length; if (k > n) { n = k; iyi = c; } }
      if (!iyi) break;
      sec.push(iyi); iyi.a.forEach((x) => acik.add(x));
    }
    if (acik.size < hepsi.size) continue;
    if (!en || sec.length < en.length) en = sec.map((x) => x.t);
  }
  writeFileSync('/tmp/claude-0/s/045198974283/scratchpad/t14/tohum.json', JSON.stringify(en));
}, 600000);
