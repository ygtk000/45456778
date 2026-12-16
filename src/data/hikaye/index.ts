/**
 * Bölüm id'si -> bölümün hikâye sahneleri.
 * İçeriği yazılmamış bölümler iki sahnelik bir yer tutucudur (giriş: bölümün `intro` metni, çıkış: `outro`).
 */
import { CHAPTERS } from '../prolog';
import type { BolumHikaye } from './tipler';
import { ESKISEHIR } from './eskisehir';
import { LISE } from './lise';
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
  lise: LISE,
};

export const BOLUM_SAHNELERI: Record<string, BolumHikaye> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, YAZILAN[c.id] ?? yerTutucu(c.id, c.intro, c.outro)]),
);

/**
 * İçeriği yazılmış (yer tutucu olmayan) bölümler. Doğrulayıcı bu bölümlere boyut ve sayı kurallarını da uygular;
 * her içerik görevi bölümünü buraya ekler.
 */
export const ICERIK_HAZIR: string[] = ['eskisehir', 'lise'];

/**
 * Bölüm başına ek doğrulama başlangıçları: önceki bölümlerden gelen bayrak, tanıdık, kademe, iz ya da
 * hayat sırası gerektiren seçenek/sahneler bunlarla erişilebilir sayılır. İçerik görevleri doldurur.
 */
export const BOLUM_TOHUMLARI: Record<string, Tohum[]> = {
  // İkinci hayat: girişteki `hayatEnAz: 2` seçeneği.
  eskisehir: [{ hayat: 2 }],
  lise: [
    // İkinci hayat: girişteki `hayatEnAz: 2` seçeneği.
    { hayat: 2 },
    // Eskişehir'den: ansiklopedi iade edilmedi (cevdet_mac "Cildi şimdi iade et", tercih "M cildini hatırla").
    { bayrak: ['eskisehir.ansiklopedi_iade_yok'], tanidik: { cocukluk: 1 } },
    // Eskişehir'den: Cevdet'le sıcak ilişki, çalışma sözü, ikramiye (kumbara), kütüphane kartı.
    { tanidik: { cocukluk: 2 }, bayrak: ['eskisehir.ders_ortakligi', 'eskisehir.ikramiye', 'eskisehir.kutuphane_karti'] },
    // Eskişehir'den: torna ustası, radyo (ayrı tohum; hepsi tek tohumda durum sayısı yürüyüş sınırını aşar).
    { bayrak: ['eskisehir.torna_ustasi', 'eskisehir.usta_radyo'] },
    // Eskişehir'den: Cevdet'le nötr ilişki ("Cevdet'i de denemeye çağır").
    { tanidik: { cocukluk: 1 } },
    // Eskişehir izleri: disiplin ve çevre kapanışları (eşik 3; lise tek başına en çok 2 verir).
    { iz: { disiplin: 1 } },
    { iz: { cevre: 1 } },
  ],
};
