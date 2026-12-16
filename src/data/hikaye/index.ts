/**
 * Bölüm id'si -> bölümün hikâye sahneleri.
 * İçeriği yazılmamış bölümler iki sahnelik bir yer tutucudur (giriş: bölümün `intro` metni, çıkış: `outro`).
 */
import { CHAPTERS } from '../prolog';
import type { BolumHikaye } from './tipler';
import { ESKISEHIR } from './eskisehir';
import { NEWCASTLE } from './newcastle';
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
  newcastle: NEWCASTLE,
};

export const BOLUM_SAHNELERI: Record<string, BolumHikaye> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, YAZILAN[c.id] ?? yerTutucu(c.id, c.intro, c.outro)]),
);

/**
 * İçeriği yazılmış (yer tutucu olmayan) bölümler. Doğrulayıcı bu bölümlere boyut ve sayı kurallarını da uygular;
 * her içerik görevi bölümünü buraya ekler.
 */
export const ICERIK_HAZIR: string[] = ['eskisehir', 'newcastle'];

/**
 * Bölüm başına ek doğrulama başlangıçları: önceki bölümlerden gelen bayrak, tanıdık, kademe, iz ya da
 * hayat sırası gerektiren seçenek/sahneler bunlarla erişilebilir sayılır. İçerik görevleri doldurur.
 */
export const BOLUM_TOHUMLARI: Record<string, Tohum[]> = {
  // İkinci hayat: girişteki `hayatEnAz: 2` seçeneği.
  eskisehir: [{ hayat: 2 }],
  newcastle: [
    // İkinci hayat: girişteki `hayatEnAz: 2` seçeneği.
    { hayat: 2 },
    // ODTÜ: İngilizce kapısının üç seçeneği (giriş ve Whitfield varyantları), çatlak merakı ve ilk yayın.
    { bayrak: ['odtu.ingilizce_kursu'] },
    { bayrak: ['odtu.bolum_projesi', 'odtu.baskan_mektubu'] },
    { bayrak: ['odtu.bolum_projesi', 'odtu.baskan_mektubu', 'odtu.catlak_merak', 'odtu.ilk_yayin'] },
    { bayrak: ['odtu.nevzat_referans'] },
    { bayrak: ['odtu.nevzat_referans', 'odtu.catlak_merak', 'odtu.ilk_yayin'] },
    { bayrak: ['odtu.catlak_merak', 'odtu.ilk_yayin'] },
    // Eskişehir: lületaşı (sepiyolit) ve karne düzeltmesi (veri sahnesindeki yankı).
    { bayrak: ['eskisehir.luletasi'] },
    { bayrak: ['eskisehir.karne_duzeltme'] },
    // Kemal: ödev ortaklığı sorusu (ilişki nötr ya da sıcak) ve sıcak mektup.
    { bayrak: ['odtu.odev_ortakligi'] },
    { bayrak: ['odtu.odev_ortakligi'], tanidik: { labArkadasi: 2 } },
    { tanidik: { labArkadasi: 2 } },
    { bayrak: ['odtu.firin_paylasim'], tanidik: { labArkadasi: 2 } },
    // Nevzat Bey: sıcak mektup (mektup sözüyle), sözsüz sıcak (bayram kartı), soğuk (posta yok).
    { tanidik: { ogretmen: 2 }, bayrak: ['lise.mektup_sozu'] },
    { tanidik: { ogretmen: 2 } },
    { tanidik: { ogretmen: -1 } },
    // Önceki bölümlerden gelen Çevre: çevre kapanışı (eşik 4).
    { iz: { cevre: 3 } },
  ],
};
