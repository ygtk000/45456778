/**
 * Bölüm id'si -> bölümün hikâye sahneleri.
 * İçeriği yazılmamış bölümler iki sahnelik bir yer tutucudur (giriş: bölümün `intro` metni, çıkış: `outro`).
 */
import { CHAPTERS } from '../prolog';
import type { BolumHikaye } from './tipler';
import { ESKISEHIR } from './eskisehir';
import { LISE } from './lise';
import { ODTU } from './odtu';
import { NEWCASTLE } from './newcastle';
import { SABANCI } from './sabanci';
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
  odtu: ODTU,
  newcastle: NEWCASTLE,
  sabanci: SABANCI,
};

export const BOLUM_SAHNELERI: Record<string, BolumHikaye> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, YAZILAN[c.id] ?? yerTutucu(c.id, c.intro, c.outro)]),
);

/**
 * İçeriği yazılmış (yer tutucu olmayan) bölümler. Doğrulayıcı bu bölümlere boyut ve sayı kurallarını da uygular;
 * her içerik görevi bölümünü buraya ekler.
 */
export const ICERIK_HAZIR: string[] = ['eskisehir', 'lise', 'odtu', 'newcastle', 'sabanci'];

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
  // Sabancı: ikinci hayat; Newcastle / Doçentlik / ODTÜ bayraklarının sayfa varyantları ve yönlendirmeleri
  // (Kemal .kus / .sicak, karşılık, katkı, ret); Cevdet ve Whitfield'in ilişki hâlleri; jüri seçeneği için
  // disiplin; çevre kapanışı için önceki çevre. Tohumlar küçük tutuldu (durum sınırı).
  sabanci: [
    { hayat: 2 },
    // İlk toplantı: eski öğrenci; yemek: patent ve vakıf sayfa varyantları, Kemal'in üç hâli (iki sahnede).
    { bayrak: ['docentlik.ogrenci_adlari', 'docentlik.patent_geliri', 'odtu.vakif_bursu'] },
    { bayrak: ['docentlik.ogrenci_adlari', 'docentlik.patent_geliri', 'odtu.vakif_bursu', 'docentlik.kemal_kus'] },
    { tanidik: { labArkadasi: 2 }, bayrak: ['docentlik.patent_geliri', 'odtu.vakif_bursu', 'odtu.kemal_onerildi'] },
    { tanidik: { labArkadasi: 2 } },
    { bayrak: ['docentlik.kemal_kus'] },
    { bayrak: ['newcastle.sanayi_ortagi', 'docentlik.ogrenci_adlari'] },
    { bayrak: ['newcastle.sanayi_ortagi', 'docentlik.patent_geliri', 'odtu.vakif_bursu'] },
    { bayrak: ['newcastle.sanayi_ortagi', 'docentlik.kemal_kus'] },
    { bayrak: ['newcastle.sanayi_ortagi', 'docentlik.patent_geliri', 'odtu.vakif_bursu', 'docentlik.kemal_kus'] },
    { tanidik: { labArkadasi: 2 }, bayrak: ['newcastle.sanayi_ortagi'] },
    { tanidik: { labArkadasi: 2 }, bayrak: ['newcastle.sanayi_ortagi', 'docentlik.patent_geliri', 'odtu.vakif_bursu'] },
    // Kadro: karşılık, katkı, ret; jüri seçeneği disiplin 4 ister.
    { bayrak: ['docentlik.isim_eklemece'], iz: { disiplin: 4 } },
    { bayrak: ['docentlik.katki_verdi'], iz: { disiplin: 4 } },
    { bayrak: ['docentlik.isim_red'], iz: { disiplin: 4 } },
    // Cevdet: sıcak (Usta Rıza, tezgâh), nötr (tezgâh), soğuk.
    { tanidik: { cocukluk: 2 }, bayrak: ['eskisehir.torna_ustasi'] },
    { tanidik: { cocukluk: 2 }, bayrak: ['eskisehir.torna_ustasi', 'lise.tezgah_hafta_sonu'] },
    { tanidik: { cocukluk: 1 }, bayrak: ['lise.tezgah_hafta_sonu'] },
    { tanidik: { cocukluk: -1 } },
    { tanidik: { cocukluk: -1 }, bayrak: ['lise.tezgah_hafta_sonu'] },
    // Whitfield: sıcak, Birmingham salonu (ilişki düşükken), soğuk.
    { tanidik: { danisman: 2 } },
    { tanidik: { danisman: -1 }, bayrak: ['newcastle.konferans_ag'] },
    { tanidik: { danisman: -1 } },
    // Kriz zayıf: kantin tarafı; çevre kapanışı (eşik 5) önceki çevreyle.
    { bayrak: ['odtu.kantin_isi'] },
    { iz: { cevre: 3 } },
  ],
};
