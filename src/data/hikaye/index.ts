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
import { DOCENTLIK } from './docentlik';
import { SABANCI } from './sabanci';
import { TUBITAK } from './tubitak';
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
  newcastle: NEWCASTLE,
  docentlik: DOCENTLIK,
  sabanci: SABANCI,
  tubitak: TUBITAK,
  yok: YOK,
};

export const BOLUM_SAHNELERI: Record<string, BolumHikaye> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, YAZILAN[c.id] ?? yerTutucu(c.id, c.intro, c.outro)]),
);

/**
 * İçeriği yazılmış (yer tutucu olmayan) bölümler. Doğrulayıcı bu bölümlere boyut ve sayı kurallarını da uygular;
 * her içerik görevi bölümünü buraya ekler.
 */
export const ICERIK_HAZIR: string[] = ['eskisehir', 'lise', 'odtu', 'newcastle', 'docentlik', 'sabanci', 'yok', 'tubitak'];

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
  // Doçentlik: önceki bölümlerden okunan her koşul için bir tohum (defter 3.1–3.4); ayrıntı docentlik.ts başlığında.
  docentlik: [
    // İkinci hayat: girişteki `hayatEnAz: 2` seçeneği (ilk dersin tekrar anı).
    { hayat: 2 },
    // Giriş: Newcastle'da majör düzeltme ("üç ay geç"); Nevzat Bey'in emeklilik daveti (ogretmen ≥2).
    { bayrak: ['newcastle.major_duzeltme'] },
    { tanidik: { ogretmen: 2 } },
    // İlk ders ve Ferit sayfa varyantları (iki tohumda: öncelik sıraları ayrı ayrı gezilsin).
    { bayrak: ['newcastle.sepiyolit', 'odtu.hocaya_sor', 'newcastle.konferans_sunumu'] },
    { bayrak: ['odtu.ozel_ders', 'lise.ikinci_sinav', 'newcastle.kendi_konusu'] },
    // Kemal: ödev sorusu (ilk kez / ikinci kez), ortak makale (bildiri, itiraf sonrası bildiri, proje, proje + fırın), tek isim.
    { bayrak: ['odtu.odev_ortakligi'] },
    { bayrak: ['odtu.odev_ortakligi', 'newcastle.gecistirdi'] },
    { bayrak: ['odtu.odev_ortakligi', 'odtu.ortak_bildiri', 'newcastle.itiraf'], tanidik: { labArkadasi: 2 } },
    { bayrak: ['odtu.ortak_bildiri'], tanidik: { labArkadasi: 2 } },
    { bayrak: ['odtu.ortak_proje'], tanidik: { labArkadasi: 2 } },
    { bayrak: ['odtu.ortak_proje', 'odtu.firin_paylasim'], tanidik: { labArkadasi: 2 } },
    { bayrak: ['odtu.tek_isim'] },
    { bayrak: ['odtu.tek_isim', 'odtu.odev_ortakligi', 'newcastle.itiraf'] },
    // Dosya: patent (sanayi ortağı) ve Newcastle yıllarının üç sayfa varyantı; hazırlıkta verilen konu; parlakta aykırı bölüm.
    { bayrak: ['newcastle.sanayi_ortagi', 'newcastle.ortak_makale'] },
    { bayrak: ['newcastle.ortak_makale', 'newcastle.olcum_tekrar', 'newcastle.aykiri_bolum'] },
    { bayrak: ['newcastle.olcum_tekrar', 'newcastle.verilen_konu'] },
    { bayrak: ['newcastle.bagimsiz'] },
    // Hazırlık: Whitfield'in dört hali (sıcak, söz, "Looks fine" tabanda 0, soğuk).
    { tanidik: { danisman: 2 } },
    { bayrak: ['newcastle.whitfield_soz'], tanidik: { danisman: 1 } },
    { tanidik: { danisman: -1 } },
    // Bayram: ansiklopedi (Saadet Hanım), lisede iade edilmiş cilt, Cevdet sıcak (maçla / maçsız), nötr, soğuk.
    { bayrak: ['eskisehir.ansiklopedi_iade_yok'], tanidik: { cocukluk: 2 } },
    { bayrak: ['eskisehir.ansiklopedi_iade_yok', 'lise.cilt_iade'], tanidik: { cocukluk: 2 } },
    { bayrak: ['eskisehir.ansiklopedi_iade_yok', 'lise.cilt_iade', 'lise.mac_gitti'], tanidik: { cocukluk: 2 } },
    { bayrak: ['eskisehir.ansiklopedi_iade_yok', 'lise.cilt_iade'] },
    { bayrak: ['lise.mac_gitti'], tanidik: { cocukluk: 2 } },
    { tanidik: { cocukluk: 2 } },
    { tanidik: { cocukluk: -1 } },
    // Önceki bölümlerden gelen Disiplin: disiplin kapanışı (eşik 5; bölüm en çok 2 verir).
    { iz: { disiplin: 3 } },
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
    // Seçenek kopyaları (sayfa varyantı × sonraki sahne varyantı) birbirini dışlar; her kopyanın kendi koşulu ve
    // girdiği sahnenin giriş koşulu birleştirilerek üretilmiş tohumlar (uyumlu olanlar tek tohumda).
    {
      bayrak: [
        'sabanci.ekibe_verdi', 'sabanci.kadro_ilani_daraltma', 'sabanci.yonetim_kursu', 'lise.zarf_iade',
        'docentlik.kemal_makale',
      ],
      tanidik: { mutevelli: 0, cocukluk: 1 }, iz: { disiplin: 5 }, hayat: 2,
    },
    {
      bayrak: [
        'sabanci.ekibe_verdi', 'docentlik.ferit_ilan', 'sabanci.ilk_soz', 'docentlik.ferit_cekisme',
        'docentlik.ferit_ortak', 'sabanci.bagis_laboratuvar', 'docentlik.emre_dogdu', 'sabanci.yegen_yol',
        'docentlik.kemal_makale',
      ],
      tanidik: { rakip: 1, mutevelli: 2, cocukluk: 1 }, iz: { disiplin: 5 }, hayat: 2,
    },
    {
      bayrak: [
        'sabanci.ekibe_verdi', 'sabanci.ilk_soz', 'docentlik.kadro_yaris', 'sabanci.acik_ilan', 'sabanci.bagis_laboratuvar',
        'lise.zarf_iade', 'sabanci.kemal_proje',
      ],
      tanidik: { rakip: 1, mutevelli: 2, cocukluk: 0 }, iz: { disiplin: 5 }, hayat: 2,
    },
    {
      bayrak: [
        'sabanci.ekibe_verdi', 'docentlik.ferit_ilan', 'sabanci.ilk_soz', 'sabanci.juri_ilan', 'docentlik.emre_dogdu',
        'sabanci.yegen_yol', 'docentlik.isim_eklemece',
      ],
      tanidik: { rakip: 0, mutevelli: 2, cocukluk: 1 }, iz: { disiplin: 5 }, hayat: 2,
    },
    {
      bayrak: [
        'sabanci.ilk_soz', 'sabanci.susmayi_ogrendi', 'docentlik.isim_eklemece', 'sabanci.kemal_proje', 'lise.zarf_ihbar',
      ],
      tanidik: { rakip: 2, mutevelli: 2, cocukluk: 0 }, iz: { disiplin: 3 }, hayat: 2,
    },
    {
      bayrak: [
        'sabanci.yonetim_kursu', 'docentlik.ferit_ilan', 'lise.zarf_ihbar', 'docentlik.kemal_makale',
      ],
      tanidik: { rakip: 1, cocukluk: 1, mutevelli: 2 }, iz: { disiplin: 3 }, hayat: 2,
    },
    { bayrak: ['sabanci.yonetim_kursu'], tanidik: { rakip: 1, mutevelli: -1, cocukluk: 0 }, hayat: 2 },
    { bayrak: ['sabanci.yonetim_kursu', 'docentlik.ferit_ilan'], tanidik: { rakip: 0, cocukluk: 1, mutevelli: -1 }, hayat: 2 },
    {
      bayrak: [
        'sabanci.kadro_ilani_daraltma', 'sabanci.yegen_telefon', 'docentlik.kemal_makale', 'docentlik.emre_dogdu',
        'lise.zarf_ihbar',
      ],
      tanidik: { cocukluk: 1 }, iz: { disiplin: 3 }, hayat: 2,
    },
    {
      bayrak: [
        'sabanci.ekibe_verdi', 'sabanci.yegen_telefon', 'sabanci.kemal_proje', 'docentlik.emre_dogdu',
      ],
      tanidik: { rakip: 2, cocukluk: 1 }, iz: { disiplin: 5 }, hayat: 2,
    },
    {
      bayrak: [
        'sabanci.ilk_soz', 'sabanci.kadro_ilani_daraltma', 'lise.zarf_iade', 'docentlik.kemal_makale',
        'docentlik.emre_dogdu',
      ],
      tanidik: { cocukluk: 1 }, hayat: 2,
    },
    {
      bayrak: [
        'sabanci.yonetim_kursu', 'lise.zarf_iade', 'sabanci.kemal_proje', 'docentlik.emre_dogdu', 'lise.zarf_ihbar',
      ],
      tanidik: { rakip: 2, cocukluk: 1 }, iz: { disiplin: 3 }, hayat: 2,
    },
    { bayrak: ['docentlik.ferit_ilan', 'docentlik.kemal_makale', 'docentlik.emre_dogdu'], tanidik: { rakip: 1, cocukluk: 1 }, hayat: 2 },
    { bayrak: ['docentlik.ferit_ilan', 'sabanci.kemal_proje', 'docentlik.emre_dogdu'], tanidik: { rakip: 0, cocukluk: 1 }, hayat: 2 },
    { bayrak: ['docentlik.emre_dogdu'], tanidik: { cocukluk: 1 } },
  ],
};
