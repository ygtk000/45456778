import { describe, expect, it } from 'vitest';
import { BIRLESMELER, YONETIM } from '../holding';
import { AGILLAR, ARGE, EKINLER, ISLETMELER, ISTASYONLAR, MAHALLELER, TARIFLER } from '../isletme';
import { ARGE2, HATLAR, HIZMETLER, SEKTORLER } from '../isletme2';
import { AGAC } from '../miras';
import { CHAPTERS } from '../prolog';
import { RECTOR_CHAPTER } from '../rektor';
import { KAMPANYALAR, MUTEVELLI } from '../vakif';
import { YOL_AGAC } from '../yol';
import { RESIMLER } from '.';

const TABLOLAR: Record<string, { id: string }[]> = {
  gelisim: [...CHAPTERS.flatMap((c) => c.upgrades), ...RECTOR_CHAPTER.upgrades],
  istasyon: ISTASYONLAR, tarif: TARIFLER, arge: [...ARGE, ...ARGE2], hizmet: HIZMETLER, mahalle: MAHALLELER, agil: AGILLAR,
  urun: [...EKINLER, { id: 'yumurta' }, { id: 'sut' }], sektor: SEKTORLER, hat: HATLAR, isletme: ISLETMELER,
  miras: AGAC, kampanya: KAMPANYALAR, mutevelli: MUTEVELLI, yonetim: YONETIM, birlesme: BIRLESMELER, yol: YOL_AGAC,
  tesis: ['sube', 'blok', 'tarla', 'firin', 'hat', 'muhendis', 'bagis'].map((id) => ({ id })),
};
const beklenen = Object.entries(TABLOLAR).flatMap(([t, l]) => l.map((x) => `${t}-${x.id}`));

describe('yükseltme resimleri', () => {
  it('her yükseltmenin resmi var, sahipsiz resim yok', () => {
    expect(Object.keys(RESIMLER).sort()).toEqual([...beklenen].sort());
  });
  it('hiçbir resim iki kez kullanılmaz', () => {
    expect(new Set(Object.values(RESIMLER)).size).toBe(beklenen.length);
  });
  it('çizimler bozuk sayı içermez', () => {
    for (const [ad, c] of Object.entries(RESIMLER)) expect(c, ad).not.toMatch(/NaN|undefined|null/);
  });
});
