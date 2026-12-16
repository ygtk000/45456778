/**
 * Bölüm id'si -> bölümün hikâye sahneleri.
 * İçeriği yazılmamış bölümler iki sahnelik bir yer tutucudur (giriş: bölümün `intro` metni, çıkış: `outro`).
 */
import { CHAPTERS } from '../prolog';
import type { BolumHikaye } from './tipler';
import { ESKISEHIR } from './eskisehir';
import { LISE } from './lise';
import { ODTU } from './odtu';
import { TUBITAK } from './tubitak';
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
  tubitak: TUBITAK,
};

export const BOLUM_SAHNELERI: Record<string, BolumHikaye> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, YAZILAN[c.id] ?? yerTutucu(c.id, c.intro, c.outro)]),
);

/**
 * İçeriği yazılmış (yer tutucu olmayan) bölümler. Doğrulayıcı bu bölümlere boyut ve sayı kurallarını da uygular;
 * her içerik görevi bölümünü buraya ekler.
 */
export const ICERIK_HAZIR: string[] = ['eskisehir', 'lise', 'odtu', 'tubitak'];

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
  // TÜBİTAK: YÖK, Sabancı, Doçentlik ve Newcastle bayrakları ile tanıdık ilişkileri. Her sahnenin varyant kopyaları
  // öncelik zinciriyle birbirini dışladığı için kopyalar ayrı tohumlara dağıtıldı (girişte arşiv > mevzuat > düzeltildi >
  // genelge; Demirsoy listesinde sıra > rehber > patent; Ferit'te dosya_rafa > sıcak > taban).
  tubitak: [
    { hayat: 2 },
    { bayrak: ['yok.arsiv', 'sabanci.basin', 'yok.selahattin_haberi', 'sabanci.susmayi_ogrendi'], tanidik: { burokrat: 2 } },
    {
      bayrak: ['newcastle.konferans_sunumu', 'docentlik.kemal_kus', 'yok.beyan', 'yok.dosya_rafa', 'sabanci.bagis_laboratuvar'],
      tanidik: { danisman: 2 },
    },
    {
      bayrak: [
        'yok.mevzuat_ustasi', 'yok.koridor', 'newcastle.whitfield_soz', 'newcastle.konferans_sunumu', 'docentlik.kemal_kus',
        'yok.ferit_ortak_onerge', 'sabanci.bagis_laboratuvar', 'yok.demirsoy_sira',
      ],
      tanidik: { burokrat: 1, rakip: 2, mutevelli: 2 },
    },
    {
      bayrak: [
        'yok.yonetmelik_duzeltildi', 'sabanci.newcastle_ortaklik', 'newcastle.konferans_sunumu', 'yok.beyan',
        'sabanci.bagis_laboratuvar', 'yok.demirsoy_rehber',
      ],
      tanidik: { burokrat: -1, labArkadasi: 2, rakip: 2, mutevelli: 2 },
    },
    { bayrak: ['yok.genelge', 'sabanci.newcastle_ortaklik', 'yok.cekildi', 'yok.uzlasma'] },
    {
      bayrak: ['sabanci.bagis_laboratuvar', 'docentlik.patent_geliri', 'yok.liste_gundem'],
      tanidik: { labArkadasi: 2, mutevelli: 2 },
    },
    { bayrak: ['newcastle.whitfield_soz'] },
    { bayrak: ['yok.oylama', 'yok.beyan', 'sabanci.bagis_laboratuvar', 'yok.torpil_listesi'], tanidik: { mutevelli: 1, burokrat: 2 } },
    { bayrak: ['yok.liste_red', 'yok.dosya_rafa', 'sabanci.bagis_laboratuvar'] },
    { bayrak: ['yok.torpil_listesi'] },
    { bayrak: ['yok.liste_red'] },
    // Çevre kapanışı (eşik 7; bölüm en çok 1 çevre verir) ve Demirsoy'un yalın listesi, Whitfield sıcak, Ferit sıcak.
    { iz: { cevre: 6 }, bayrak: ['sabanci.bagis_laboratuvar'], tanidik: { danisman: 2, rakip: 2, mutevelli: 2 } },
  ],
};
