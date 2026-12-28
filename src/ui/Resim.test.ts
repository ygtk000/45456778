import { describe, expect, it } from 'vitest';
import { BIRLESMELER, YONETIM } from '../data/holding';
import { AGILLAR, ARGE, EKINLER, ISLETMELER, ISTASYONLAR, MAHALLELER, TARIFLER } from '../data/isletme';
import { ARGE2, HATLAR, HIZMETLER, SEKTORLER } from '../data/isletme2';
import { AGAC } from '../data/miras';
import { CHAPTERS } from '../data/prolog';
import { RECTOR_CHAPTER } from '../data/rektor';
import { KAMPANYALAR, MUTEVELLI } from '../data/vakif';
import { YOL_AGAC } from '../data/yol';
import { YERINE } from './Resim';

/** Dosya yolu -> içerik (data adresi). */
const ICERIK = import.meta.glob<string>('../assets/yukseltme/*.webp', { eager: true, import: 'default', query: '?inline' });
const TABLOLAR: Record<string, { id: string }[]> = {
  gelisim: [...CHAPTERS.flatMap((c) => c.upgrades), ...RECTOR_CHAPTER.upgrades],
  istasyon: ISTASYONLAR, tarif: TARIFLER, arge: [...ARGE, ...ARGE2], hizmet: HIZMETLER, mahalle: MAHALLELER, agil: AGILLAR,
  urun: EKINLER, sektor: SEKTORLER, hat: HATLAR, isletme: ISLETMELER,
  miras: AGAC, kampanya: KAMPANYALAR, mutevelli: MUTEVELLI, yonetim: YONETIM, birlesme: BIRLESMELER, yol: YOL_AGAC,
  tesis: ['sube', 'blok', 'tarla', 'firin', 'hat', 'muhendis', 'bagis'].map((id) => ({ id })),
};
const beklenen = Object.entries(TABLOLAR).flatMap(([t, l]) => l.map((x) => `${t}-${x.id}`));
const dosyalar = Object.keys(ICERIK).map((d) => d.split('/').pop()!.replace('.webp', ''));

describe('yükseltme resimleri', () => {
  it('her yükseltmenin resmi var, sahipsiz resim yok', () => {
    expect([...dosyalar].sort()).toEqual([...beklenen].sort());
  });
  it('hiçbir resim iki yükseltmede kullanılmaz', () => {
    expect(new Set(Object.values(ICERIK)).size).toBe(beklenen.length);
  });
  it('yedek resimler var olan dosyaları gösterir', () => {
    for (const d of Object.values(YERINE)) expect(dosyalar).toContain(d);
  });
});
