/**
 * Bölüm id'si -> bölümün hikâye sahneleri.
 * İçeriği yazılmamış bölümler iki sahnelik bir yer tutucudur (giriş: bölümün `intro` metni, çıkış: `outro`).
 */
import { CHAPTERS } from '../prolog';
import type { BolumHikaye } from './tipler';
import { ESKISEHIR } from './eskisehir';
import { ODTU } from './odtu';
import type { Tohum } from '../../engine/hikayeDogrula';

function yerTutucu(bolum: string, intro: string[], outro: string[]): BolumHikaye {
  const giris = `${bolum}.giris`;
  const cikis = `${bolum}.cikis`;
  return {
    bolum,
    giris,
    kapanis: [cikis],
    sahneler: [
      { id: giris, sayfalar: [intro.join(' ')], sonraki: cikis },
      { id: cikis, sayfalar: outro, cikis: true },
    ],
  };
}

/** Yazılmış bölümler; yazılmayanlar yer tutucu kalır. */
const YAZILAN: Record<string, BolumHikaye> = {
  eskisehir: ESKISEHIR,
  odtu: ODTU,
};

export const BOLUM_SAHNELERI: Record<string, BolumHikaye> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, YAZILAN[c.id] ?? yerTutucu(c.id, c.intro, c.outro)]),
);

/**
 * İçeriği yazılmış (yer tutucu olmayan) bölümler. Doğrulayıcı bu bölümlere boyut ve sayı kurallarını da uygular;
 * her içerik görevi bölümünü buraya ekler.
 */
export const ICERIK_HAZIR: string[] = ['eskisehir', 'odtu'];

/**
 * Bölüm başına ek doğrulama başlangıçları: önceki bölümlerden gelen bayrak, tanıdık, kademe, iz ya da
 * hayat sırası gerektiren seçenek/sahneler bunlarla erişilebilir sayılır. İçerik görevleri doldurur.
 */
export const BOLUM_TOHUMLARI: Record<string, Tohum[]> = {
  // İkinci hayat: girişteki `hayatEnAz: 2` seçeneği.
  eskisehir: [{ hayat: 2 }],
  // ODTÜ: lise kademeleri (burs / kantin; ikinci hayat kopyaları için hayat 2 ile), girişin varyant yuvası,
  // Nevzat Bey'in dört ilişki hali, sahne içi sayfa varyantları ve disiplin kapanışı için lise disiplini.
  odtu: [
    { hayat: 2 },
    { hayat: 2, kademe: { 'lise.sinav': 'parlak' }, bayrak: ['lise.erken_ankara'] },
    { hayat: 2, kademe: { 'lise.sinav': 'zayif', 'lise.sinav2': 'parlak' }, bayrak: ['lise.ikinci_sinav', 'lise.tezgah_hafta_sonu'] },
    { hayat: 2, kademe: { 'lise.sinav': 'zayif', 'lise.sinav2': 'zayif' }, bayrak: ['lise.ikinci_sinav'] },
    {
      hayat: 2,
      kademe: { 'lise.sinav': 'yeterli' },
      bayrak: ['lise.kutuphane', 'lise.calisma_grubu', 'lise.ogretmen_kitaplari', 'lise.tercih_metal'],
    },
    { bayrak: ['lise.tercih_bos'] },
    { tanidik: { ogretmen: 3 }, bayrak: ['lise.mektup_sozu', 'lise.tercih_hoca'] },
    { tanidik: { ogretmen: 2 }, bayrak: ['lise.mektup_sozu'] },
    { tanidik: { ogretmen: 3 }, bayrak: ['lise.tercih_hoca'] },
    { tanidik: { ogretmen: 1 }, bayrak: ['lise.tercih_hoca'] },
    { tanidik: { ogretmen: 2 } },
    { tanidik: { ogretmen: -1 }, bayrak: ['lise.kitap_red'] },
    { tanidik: { ogretmen: -1 } },
    { bayrak: ['eskisehir.torna_ustasi'] },
    { iz: { disiplin: 1 } },
  ],
};
