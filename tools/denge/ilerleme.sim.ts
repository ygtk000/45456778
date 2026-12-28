/**
 * İlerleme simülasyonu: üç ziyaret düzeni × birkaç tohum, gerçek motorla.
 * Çalıştır: npm run denge  (GUN ve TOHUM ortam değişkenleriyle ayarlanır)
 * Çıktı: tools/denge/cikti/ilerleme.jsonl (her koşu bir satır)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { it, vi } from 'vitest';
import { CHAPTERS } from '../../src/data/prolog';
import { ISLETMELER, MAHALLELER } from '../../src/data/isletme';
import { ARKETIPLER, oynat } from './oyuncu';

/*
 * Duyarlılık denemeleri için ayar değerleri ortam değişkeniyle geçersiz kılınabilir; kaynak dosyalar değişmez.
 * Örnek: MP_BILGI_ESIK=13 VAKIF_ESIK=300 npm run denge
 */
vi.mock('../../src/data/miras', async (asil) => {
  const m = await asil<typeof import('../../src/data/miras')>();
  return { ...m, MP_BILGI_ESIK: Number(process.env.MP_BILGI_ESIK ?? m.MP_BILGI_ESIK), MP_TL_ESIK: Number(process.env.MP_TL_ESIK ?? m.MP_TL_ESIK) };
});
vi.mock('../../src/data/vakif', async (asil) => {
  const m = await asil<typeof import('../../src/data/vakif')>();
  return { ...m, VAKIF_ESIK: Number(process.env.VAKIF_ESIK ?? m.VAKIF_ESIK) };
});
vi.mock('../../src/data/holding', async (asil) => {
  const m = await asil<typeof import('../../src/data/holding')>();
  return { ...m, HOLDING_ESIK: Number(process.env.HOLDING_ESIK ?? m.HOLDING_ESIK) };
});
/** KIRA_ORANI: saniyelik kira oranı, "1/600" ya da sayı. GETIRI: mahalle getirileri, virgülle (Ayazağa'dan Kadıköy'e). */
vi.mock('../../src/data/isletme', async (asil) => {
  const m = await asil<typeof import('../../src/data/isletme')>();
  const k = process.env.KIRA_ORANI;
  const oran = k ? (k.includes('/') ? Number(k.split('/')[0]) / Number(k.split('/')[1]) : Number(k)) : m.KIRA_ORANI;
  return { ...m, KIRA_ORANI: oran };
});
if (process.env.GETIRI) process.env.GETIRI.split(',').map(Number).forEach((g, i) => (MAHALLELER[i].getiri = g));
/** HEDEF_CARPAN: prolog bölüm hedefleri çarpanı ("2:3" biçiminde: 2. bölümden itibaren ×3). */
if (process.env.HEDEF_CARPAN) {
  const [bas, k] = process.env.HEDEF_CARPAN.split(':').map(Number);
  CHAPTERS.forEach((c, i) => {
    if (i >= bas) c.goal *= k;
  });
}
if (process.env.KANTIN_BEDEL) ISLETMELER.find((i) => i.id === 'kantin')!.bedel = Number(process.env.KANTIN_BEDEL);

/** YURT_BEDEL: özel yurdun satın alma bedeli (TL). */
if (process.env.YURT_BEDEL) ISLETMELER.find((i) => i.id === 'yurt')!.bedel = Number(process.env.YURT_BEDEL);

const GUN = Number(process.env.GUN ?? 30);
const TOHUM = Number(process.env.TOHUM ?? 3);

it('ilerleme', () => {
  const commit = (() => {
    try {
      return execSync('git rev-parse --short HEAD').toString().trim();
    } catch {
      return '?';
    }
  })();
  const satirlar: string[] = [];
  const ayar = Object.fromEntries(['MP_BILGI_ESIK', 'MP_TL_ESIK', 'VAKIF_ESIK', 'HOLDING_ESIK', 'HEDEF_CARPAN', 'KANTIN_BEDEL', 'YURT_BEDEL', 'ZIRVE_ORANI', 'HEMEN', 'REKTOR_BEKLE', 'KIRA_ORANI', 'GETIRI', 'YONET'].filter((k) => process.env[k]).map((k) => [k, process.env[k]]));
  for (const a of ARKETIPLER) {
    for (let tohum = 1; tohum <= TOHUM; tohum++) {
      const bas = Date.now();
      const r = oynat(a, tohum, GUN);
      satirlar.push(JSON.stringify({ commit, ayar, ...r }));
      console.log(a.ad, tohum, `${((Date.now() - bas) / 1000).toFixed(1)} sn`, JSON.stringify(r.son));
    }
  }
  mkdirSync('tools/denge/cikti', { recursive: true });
  writeFileSync(`tools/denge/cikti/${process.env.ETIKET ?? 'ilerleme'}.jsonl`, satirlar.join('\n') + '\n');
});
