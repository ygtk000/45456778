import { describe, expect, it } from 'vitest';
import { BIRLESMELER, KURUL_KARTLARI, YONETIM } from '../data/holding';
import { AGILLAR, ARGE, EKINLER, ISLETMELER, ISTASYONLAR, MAHALLELER, MINIGAMES, TARIFLER } from '../data/isletme';
import { ARGE2, HATLAR, HIZMETLER, SEKTORLER } from '../data/isletme2';
import { ETKINLIKLER } from '../data/kampus';
import { DONUM_ESYALARI, ROZETLER, SONLAR } from '../data/koleksiyon';
import { AGAC } from '../data/miras';
import { CHAPTERS } from '../data/prolog';
import { RECTOR_CHAPTER } from '../data/rektor';
import { KAMPANYALAR, MUTEVELLI } from '../data/vakif';
import { YOLLAR, YOL_AGAC, YOL_PROJELERI } from '../data/yol';
import { YERINE } from './Resim';

/** Dosya yolu -> içerik (data adresi). */
const ICERIK = import.meta.glob<string>('../assets/yukseltme/*.webp', { eager: true, import: 'default', query: '?inline' });
const TABLOLAR: Record<string, { id: string }[]> = {
  gelisim: [...CHAPTERS.flatMap((c) => c.upgrades), ...RECTOR_CHAPTER.upgrades],
  istasyon: ISTASYONLAR, tarif: TARIFLER, arge: [...ARGE, ...ARGE2], hizmet: HIZMETLER, mahalle: MAHALLELER, agil: AGILLAR,
  urun: EKINLER, sektor: SEKTORLER, hat: HATLAR, isletme: ISLETMELER,
  miras: AGAC, kampanya: KAMPANYALAR, mutevelli: MUTEVELLI, yonetim: YONETIM, birlesme: BIRLESMELER, yol: YOL_AGAC,
  tesis: ['sube', 'blok', 'tarla', 'firin', 'hat', 'muhendis', 'bagis'].map((id) => ({ id })),
  oyun: MINIGAMES, kurul: KURUL_KARTLARI, son: SONLAR, rozet: ROZETLER,
  esya: [...ETKINLIKLER.map((e) => e.id), ...Object.keys(DONUM_ESYALARI), ...YOLLAR.flatMap((y) => YOL_PROJELERI[y.id].map((_, i) => `${y.id}-${i + 1}`))].map((id) => ({ id })),
};
const beklenen = Object.entries(TABLOLAR).flatMap(([t, l]) => l.map((x) => `${t}-${x.id}`));
const dosyalar = Object.keys(ICERIK).map((d) => d.split('/').pop()!.replace('.webp', ''));

describe('kart resimleri', () => {
  it('her kartın resmi var, sahipsiz resim yok', () => {
    expect([...dosyalar].sort()).toEqual([...beklenen].sort());
  });
  it('hiçbir resim iki kartta kullanılmaz', () => {
    expect(new Set(Object.values(ICERIK)).size).toBe(beklenen.length);
  });
  it('yedek resimler var olan dosyaları gösterir', () => {
    for (const d of Object.values(YERINE)) expect(dosyalar).toContain(d);
  });
});
