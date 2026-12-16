/**
 * Bölüm id'si -> bölümün hikâye sahneleri.
 * İçeriği yazılmamış bölümler iki sahnelik bir yer tutucudur (giriş: bölümün `intro` metni, çıkış: `outro`).
 */
import { CHAPTERS } from '../prolog';
import type { BolumHikaye } from './tipler';
import { ESKISEHIR } from './eskisehir';
import { LISE } from './lise';
import { ODTU } from './odtu';
import { YOK } from './yok';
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
  yok: YOK,
};

export const BOLUM_SAHNELERI: Record<string, BolumHikaye> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, YAZILAN[c.id] ?? yerTutucu(c.id, c.intro, c.outro)]),
);

/**
 * İçeriği yazılmış (yer tutucu olmayan) bölümler. Doğrulayıcı bu bölümlere boyut ve sayı kurallarını da uygular;
 * her içerik görevi bölümünü buraya ekler.
 */
export const ICERIK_HAZIR: string[] = ['eskisehir', 'lise', 'odtu', 'yok'];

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
  // YÖK: giriş (Sabancı'daki telefon), Ferit'in dört hali (şikâyet, dost, ilan, taban ve sayfa varyantları),
  // Tarık Bey'in üç ilişki hali, Emre (Cevdet ve yeğen bayrakları), Kemal'in iki rotası, liste gündemi (zarf ihbarı
  // ve disiplin), Nevzat Bey (≥2, cetvel, tören) ve disiplin kapanışı. Tohumlar durum sınırı için bölündü.
  yok: [
    { hayat: 2 },
    {
      bayrak: [
        'sabanci.hemen_evet', 'sabanci.ilk_soz', 'sabanci.kadro_ilani_daraltma', 'sabanci.bagis_laboratuvar',
        'docentlik.isim_eklemece', 'docentlik.kemal_makale', 'eskisehir.kutuphane_karti', 'lise.hesap_cetveli',
        'docentlik.nevzat_toren',
      ],
      tanidik: { mutevelli: 2, ogretmen: 2, cocukluk: 1 },
    },
    {
      bayrak: [
        'sabanci.bir_gece', 'sabanci.yonetim_kursu', 'sabanci.ekibe_verdi', 'docentlik.emre_dogdu', 'sabanci.yegen_yol',
        'sabanci.kemal_proje', 'lise.zarf_acildi',
      ],
      tanidik: { rakip: 2, cocukluk: 1, mutevelli: 1, ogretmen: 2 },
    },
    {
      bayrak: [
        'sabanci.rektore_danisti', 'docentlik.ferit_ilan', 'docentlik.emre_dogdu', 'sabanci.yegen_telefon', 'lise.zarf_ihbar',
        'sabanci.juri_ilan',
      ],
      tanidik: { rakip: 1, cocukluk: 2, mutevelli: -1 },
      iz: { disiplin: 2 },
    },
    {
      bayrak: ['docentlik.ferit_cekisme', 'sabanci.acik_ilan', 'docentlik.emre_dogdu', 'lise.zarf_iade'],
      tanidik: { cocukluk: 1 },
    },
    { bayrak: ['docentlik.kadro_yaris', 'docentlik.ferit_ortak', 'lise.zarf_iade'] },
    { bayrak: ['sabanci.juri_ilan', 'docentlik.ferit_ilan'] },
    { bayrak: ['sabanci.susmayi_ogrendi'] },
    { iz: { disiplin: 4 } },
  ],
};
