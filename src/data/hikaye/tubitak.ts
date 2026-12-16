/**
 * Ankara, TÜBİTAK, 2010'ların sonu: bilimin bütçesi; hakem masası; Defne; eski tanıdıkların başvuruları;
 * destek sırası; bütçe sınavı; Resmî Gazete'de İTÜ. Prologun son bölümü: kapanış rektörlüğe köprüdür.
 * Harita: hikâye defteri 5.8; bayraklar 3.8 (okunanlar 3.4–3.7); iz kapıları 4.2; sınav 4.4; Bilgi 7.3.
 * Bu bölümün bayraklarını yalnız rektörlük okur (tanıdık kartları, Nurten Hanım'ın cümlesi).
 *
 * Yapı (her yol 12 sahne, giriş ve kapanış dahil):
 *   giris (K1, ilk gün) -> hakem_masasi (önizleme, `ani: 'tubitak-makale'`, Defne tanışma) -> bakanlik_cayi
 *   (Selahattin Bey) -> ab_fonu (Whitfield) -> kemal -> ferit -> destek_sirasi (KK) -> defne (K2)
 *   -> hazirlik (K3) -> butce (bütçe sınavı) -> butce_parlak | butce_yeterli | butce_zayif -> kapanış (ilk uyan).
 *
 * Defterin iskeleti her yolda 14 sahne tutar (giriş, ilk gün, ..., kademe sahnesi, atama, kapanış); doğrulayıcının
 * üst sınırı 12'dir. İki birleştirme yapıldı:
 * - `tubitak.ilk_gun` girişle birleşti: defterde girişin ve ilk günün sayfaları aynı anı anlatır ("masada yüzlerce
 *   dosya"). Giriş sahnesi K1 kapısıdır; girişin `.duzeltildi` / `.genelge` ve ilk günün sayfa varyantları,
 *   seçeneklerin birbirini dışlayan kopyalarının sonuç cümlelerine taşındı.
 * - `tubitak.atama` kademe sahnelerine katıldı: her kademe sahnesinin son sayfası (zayıfta sonuç cümlesi) Resmî
 *   Gazete satırıdır.
 * Girişte üç iz/tanıdık seçeneğinin yanına ikinci hayat seçeneği sığmaz (en çok üç seçenek); motorda hayat sırasının
 * üst sınırı da olmadığından `hakem_masasi.tekrar` ayrı sahneye yönlendirilemez. İkinci hayat anı ("bu özeti daha önce
 * okumuş gibi") bu yüzden hazırlık sahnesinde, `hayatEnAz: 2` taşıyan bir seçenektir.
 *
 * Motorda varyant grubu yoktur ve her seçimli sahnede koşulsuz bir seçenek bulunmalıdır (karar R13); tanıdık
 * dönüşlerinin sıcak / nötr / soğuk halleri ve bayrak varyantları, aynı sahnede birbirini dışlayan koşullu seçenek
 * kümeleridir (ODTÜ ve Newcastle'daki kalıp). Sayfalar her halde doğru kalan nötr anlatımdır.
 *
 * Bilgi (defter 7.4): sahne taşı, sınav ve kapanış ödülünü motor öder (`BILGI_ODUL.tubitak`).
 * Seçeneklerde yalnız iz kapısı ($S) ve karanlık seçenek ($D) Bilgi taşır.
 */
import { BILGI_ODUL } from './bilgiOdul';
import type { BolumHikaye, Etki, Kosul, Secenek } from './tipler';

const S = BILGI_ODUL.tubitak.iz;
const D = BILGI_ODUL.tubitak.karanlik;

const KAPANIS = 'tubitak.kapanis_golge';

/** Aynı seçeneğin varyant kopyaları: her kopya kendi koşulu ve sonuç cümlesiyle; kopyalar birbirini dışlar. */
function kopyalar(
  id: string, metin: string, etki: Etki | undefined, sonraki: string, varyant: { ek: string; kosul: Kosul; sonuc: string; metin?: string }[],
): Secenek[] {
  return varyant.map((v) => ({
    id: v.ek ? `${id}_${v.ek}` : id, metin: v.metin ?? metin, kosul: v.kosul, etki, sonuc: v.sonuc, sonraki,
  }));
}

/* ---------------------------------------------------------------- Giriş (K1) */

/**
 * Bekleyen dosyalar: girişin ve ilk günün sayfa varyantları önceliğe göre
 * (arşiv > mevzuat ustası > yönetmelik düzeltildi > genelge > taban).
 */
const YOK_IZLERI = ['yok.arsiv', 'yok.mevzuat_ustasi', 'yok.yonetmelik_duzeltildi', 'yok.genelge'];
const DOSYA_VARYANT = [
  {
    ek: 'arsiv', kosul: { bayrak: ['yok.arsiv'] },
    sonuc: "Dosyaları arşivci getirdi. YÖK'teki emsal aramasını duymuştu; makbuzu kesmeden önce Hasan'a selam verdi.",
  },
  {
    ek: 'mevzuat', kosul: { bayrak: ['yok.mevzuat_ustasi'], bayrakYok: YOK_IZLERI.slice(0, 1) },
    sonuc: "İlk dosya bir mevzuat klasörüydü. Hasan 2547'yi madde madde bildiği için klasörü en alta koydu, öbürlerini açtı.",
  },
  {
    ek: 'duzeltildi', kosul: { bayrak: ['yok.yonetmelik_duzeltildi'], bayrakYok: YOK_IZLERI.slice(0, 2) },
    sonuc: "Dosyaların arasında YÖK yönetmeliğinin düzeltilmiş hali vardı. Bir birim başkanı üstüne \"Sizin eseriniz\" yazmıştı.",
  },
  {
    ek: 'genelge', kosul: { bayrak: ['yok.genelge'], bayrakYok: YOK_IZLERI.slice(0, 3) },
    sonuc: "Dosyaların arasında YÖK genelgesi de vardı. Kenarına biri not düşmüştü: 81 yorumun 80'i genelgeyle birleşti.",
  },
  {
    ek: '', kosul: { bayrakYok: YOK_IZLERI },
    sonuc: 'Dosyalar iki el arabasıyla geldi. Arşivci makbuz kesti; makbuz da dosyalandı.',
  },
];

/* ---------------------------------------------------------------- Whitfield: Avrupa fonu */

/** Sıcak hal üç kapıdan açılır: danisman ≥2, ya da `newcastle.whitfield_soz`, ya da `sabanci.newcastle_ortaklik`. */
const AB_SICAK: { ek: string; kosul: Kosul }[] = [
  { ek: 'sicak', kosul: { tanidik: { danisman: 2 } } },
  { ek: 'soz', kosul: { bayrak: ['newcastle.whitfield_soz'], tanidikEnCok: { danisman: 1 } } },
  { ek: 'ortaklik', kosul: { bayrak: ['sabanci.newcastle_ortaklik'], bayrakYok: ['newcastle.whitfield_soz'], tanidikEnCok: { danisman: 1 } } },
];
const AB_NOTR: Kosul = { tanidikEnCok: { danisman: 1 }, bayrakYok: ['newcastle.whitfield_soz', 'sabanci.newcastle_ortaklik'] };

const birlestir = (a: Kosul, b: Kosul): Kosul => ({
  ...a, ...b,
  bayrak: [...(a.bayrak ?? []), ...(b.bayrak ?? [])],
  bayrakYok: [...(a.bayrakYok ?? []), ...(b.bayrakYok ?? [])],
});

const abSecenekleri: Secenek[] = AB_SICAK.flatMap(({ ek, kosul }) => [
  {
    id: `one_gec_${ek}_sunum`, metin: 'Fotoğrafta öne geç', kosul: birlestir(kosul, { bayrak: ['newcastle.konferans_sunumu'] }),
    etki: { bayrak: ['tubitak.ab_fonu', 'tubitak.fotograf_on'] },
    sonuc: "Prof. Whitfield, Birmingham'daki sunumu salona anlattı. Fotoğrafta Hasan ortadaydı; Defne kadrajın kenarında kaldı.",
    sonraki: 'tubitak.kemal',
  },
  {
    id: `one_gec_${ek}`, metin: 'Fotoğrafta öne geç', kosul: birlestir(kosul, { bayrakYok: ['newcastle.konferans_sunumu'] }),
    etki: { bayrak: ['tubitak.ab_fonu', 'tubitak.fotograf_on'] },
    sonuc: 'Fotoğrafta Hasan ortadaydı, Prof. Whitfield yanında. Fotoğrafçı herkesi sığdırdı; Defne kadrajın kenarında kaldı.',
    sonraki: 'tubitak.kemal',
  },
  {
    id: `defne_on_${ek}`, metin: "Fotoğrafta Defne'yi öne al", kosul,
    etki: { tanidik: { gencArastirmaci: 1 }, bayrak: ['tubitak.ab_fonu', 'tubitak.defne_on'] },
    sonuc: 'Defne fotoğrafın ortasına geçti, krakeri cebinden çıkarmayı unuttu. Prof. Whitfield bir şey demedi; gülümsedi.',
    sonraki: 'tubitak.kemal',
  },
]);

/* ---------------------------------------------------------------- Kemal */

const KEMAL_KUS: Kosul = { bayrak: ['docentlik.kemal_kus'] };
const KEMAL_SICAK: Kosul = { tanidik: { labArkadasi: 2 }, bayrakYok: ['docentlik.kemal_kus'] };
/** Çekilme sonucu: `yok.beyan` varsa "Alışkanlık." */
const beyanli = (k: Kosul, sonuc: string, beyan: string) => [
  { ek: 'beyan', kosul: birlestir(k, { bayrak: ['yok.beyan'] }), sonuc: beyan },
  { ek: '', kosul: birlestir(k, { bayrakYok: ['yok.beyan'] }), sonuc },
];

/* ---------------------------------------------------------------- Ferit */

const FERIT_RAFA: Kosul = { bayrak: ['yok.dosya_rafa'] };
const FERIT_SICAK: Kosul = { tanidik: { rakip: 2 }, bayrakYok: ['yok.dosya_rafa'] };
const FERIT_TABAN: Kosul = { tanidikEnCok: { rakip: 1 }, bayrakYok: ['yok.dosya_rafa'] };

/* ---------------------------------------------------------------- Destek sırası */

/** Demirsoy varyantı: `sabanci.bagis_laboratuvar` ve mutevelli ≥2. Öteki iki kopya bunun tümleyenidir. */
const DEMIRSOY: Kosul = { bayrak: ['sabanci.bagis_laboratuvar'], tanidik: { mutevelli: 2 } };
const DEMIRSOY_DEGIL: Kosul[] = [
  { bayrakYok: ['sabanci.bagis_laboratuvar'] },
  { bayrak: ['sabanci.bagis_laboratuvar'], tanidikEnCok: { mutevelli: 1 } },
];
const SIRA_ETKI: Etki = {
  iz: { hirs: 1 }, vicdan: -1, tanidik: { mutevelli: 1 }, bayrak: ['tubitak.destek_sirasi'], bilgi: D,
};

const siraSecenekleri: Secenek[] = [
  ...kopyalar('sira_demirsoy', "Destekleri Tarık Bey'in listesindeki sırayla dağıt", SIRA_ETKI, 'tubitak.defne', [
    {
      ek: 'sira', kosul: birlestir(DEMIRSOY, { bayrak: ['yok.demirsoy_sira'] }),
      sonuc: 'Liste "Bu kez sırayı biz belirledik" notuyla gelmişti. Destekler o sırayla dağıtıldı. Kimse fark etmedi. Hasan fark etti.',
    },
    {
      ek: 'rehber', kosul: birlestir(DEMIRSOY, { bayrak: ['yok.demirsoy_rehber'], bayrakYok: ['yok.demirsoy_sira'] }),
      sonuc: 'Notta "Eksiklerimizi siz söylemiştiniz; bu kez eksiğimiz yok" yazıyordu. Destekler listeyle dağıtıldı. Hasan fark etti.',
    },
    {
      ek: 'patent', kosul: birlestir(DEMIRSOY, { bayrak: ['docentlik.patent_geliri'], bayrakYok: ['yok.demirsoy_sira', 'yok.demirsoy_rehber'] }),
      sonuc: 'Tarık Bey patentinizi de anmıştı: "Sanayiyi bilirsiniz." Destekler listeyle dağıtıldı. Kimse fark etmedi. Hasan fark etti.',
    },
    {
      ek: '', kosul: birlestir(DEMIRSOY, { bayrakYok: ['yok.demirsoy_sira', 'yok.demirsoy_rehber', 'docentlik.patent_geliri'] }),
      sonuc: 'Liste "Laboratuvarı hatırlarsınız" notuyla gelmişti. Destekler o sırayla dağıtıldı. Kimse fark etmedi. Hasan fark etti.',
    },
  ]),
  ...DEMIRSOY_DEGIL.flatMap((k, i) =>
    kopyalar(`sira${i ? '_b' : ''}`, 'Destekleri listedeki sırayla dağıt', SIRA_ETKI, 'tubitak.defne', [
      {
        ek: 'torpil', kosul: birlestir(k, { bayrak: ['yok.torpil_listesi'] }),
        sonuc: 'İkinci liste birinciden kolaydı. Destekler listedeki sırayla dağıtıldı. Kimse fark etmedi. Hasan fark etti.',
      },
      {
        ek: 'red', kosul: birlestir(k, { bayrak: ['yok.liste_red'], bayrakYok: ['yok.torpil_listesi'] }),
        sonuc: 'Bir kez hayır denmişti; ikincisi daha zordu, ama denmedi. Destekler listeyle dağıtıldı. Hasan fark etti.',
      },
      {
        ek: '', kosul: birlestir(k, { bayrakYok: ['yok.torpil_listesi', 'yok.liste_red'] }),
        sonuc: 'Liste "yukarıdan" gelmişti; destekler o sırayla dağıtıldı. Kimse fark etmedi. Hasan fark etti.',
      },
    ]),
  ),
];

/* ---------------------------------------------------------------- Defne (K2) */

const DEFNE_SICAK_REV: Kosul = { tanidik: { gencArastirmaci: 1 }, bayrak: ['tubitak.revizyon'] };
const DEFNE_SICAK: Kosul = { tanidik: { gencArastirmaci: 1 }, bayrakYok: ['tubitak.revizyon'] };
const DEFNE_TABAN: Kosul = { tanidikEnCok: { gencArastirmaci: 0 } };

/* ---------------------------------------------------------------- Hazırlık (K3) */

const OKU_ETKI: Etki = { iz: { disiplin: 1 }, bayrak: ['tubitak.hazirlik'], bilgi: S };

export const TUBITAK: BolumHikaye = {
  bolum: 'tubitak',
  giris: 'tubitak.giris',
  kapanis: [
    'tubitak.kapanis_golge',
    'tubitak.kapanis_parlak',
    'tubitak.kapanis_defne',
    'tubitak.kapanis_merak',
    'tubitak.kapanis_hirs',
    'tubitak.kapanis_cevre',
    'tubitak.kapanis_varsayilan',
  ],
  sahneler: [
    /* ------------------------------------------------------------ Giriş ve ilk gün (K1) */
    {
      id: 'tubitak.giris',
      sayfalar: [
        'TÜBİTAK. Bilimin bütçesi, bütçenin bilimi. Masada yüzlerce proje dosyası vardır.',
        'Her dosyanın sahibi kendi projesinin en önemlisi olduğuna inanır. Hasan hepsini okumaya niyetlidir; hangisinden başlayacağı ise ilk günün kararıdır.',
        'Başkanlık odası ilk sabah sessizdir. Arşiv dosyaları beklemektedir, birim başkanları koridordadır, basın birimi telefonun başındadır.',
      ],
      secenekler: [
        ...kopyalar('dosyalar', 'Bekleyen bütün dosyaları iste', { iz: { merak: 1 }, bayrak: ['tubitak.butun_dosyalar'], bilgi: S }, 'tubitak.hakem_masasi', DOSYA_VARYANT),
        ...kopyalar('basin', 'İlk gün basın açıklaması yap', { iz: { hirs: 1 }, bayrak: ['tubitak.basin'], bilgi: S }, 'tubitak.hakem_masasi', [
          {
            ek: 'tanidik', kosul: { bayrak: ['sabanci.basin'] },
            sonuc: "Gazeteciler onu Tuzla'daki kriz açıklamasından tanıdı. İlk soru yeni başkana değil, eski açıklamaya geldi.",
          },
          {
            ek: '', kosul: { bayrakYok: ['sabanci.basin'] },
            sonuc: 'Açıklama öğlen yapıldı. Gazeteciler not aldı; Hasan da onların sorularını not aldı.',
          },
        ]),
        {
          id: 'birimler',
          metin: 'Birim başkanlarıyla tek tek görüş',
          etki: { bayrak: ['tubitak.yerel_birimler'] },
          sonuc: 'On iki görüşme yapıldı, on iki çay içildi. Her birim başkanı kendi biriminin en önemlisi olduğuna inanıyordu.',
          sonraki: 'tubitak.hakem_masasi',
        },
      ],
    },

    /* ------------------------------------------------------------ Önizleme: hakem masası (Defne tanışma) */
    {
      id: 'tubitak.hakem_masasi',
      kisi: 'gencArastirmaci',
      ruh: 'saskin',
      ani: 'tubitak-makale',
      sayfalar: [
        'TÜBİTAK, değerlendirme odası. Masada bir proje özeti vardır; yürütücüsü Dr. Defne Yalın adında genç bir araştırmacıdır.',
        '"Yeni bir bor katkılı seramik kaplama, ısıl şoka karşı yüzde 300 daha dayanıklıdır. Sonuç, üç numune üzerinde yapılan tek bir deneye dayanmaktadır."',
        'Dr. Yalın kapının önünde bekler; gözlüğü başında, önlüğünün cebinde bir paket kraker vardır. Panel, kararı hakemden ister.',
      ],
      secenekler: [
        {
          id: 'revizyon',
          metin: 'Revizyon: deney tekrarlansın, numune artırılsın.',
          etki: { tanidik: { gencArastirmaci: 1 }, bayrak: ['tubitak.revizyon'] },
          sonuc: 'Yazar deneyi otuz numuneyle tekrarladı. Sonuç yüzde 300 değil, yüzde 140 çıktı. Yine de çok iyi.',
          sonraki: 'tubitak.bakanlik_cayi',
        },
        {
          id: 'ret',
          metin: 'Ret: iddia fazla büyük.',
          etki: { tanidik: { gencArastirmaci: -1 }, bayrak: ['tubitak.ret'] },
          sonuc: 'Proje reddedildi. İki yıl sonra başka bir ülkede yayımlandı. Hasan biraz düşündü.',
          sonraki: 'tubitak.bakanlik_cayi',
        },
        {
          id: 'kabul',
          metin: 'Kabul: bor bizim madenimiz.',
          etki: { tanidik: { gencArastirmaci: 0 }, bayrak: ['tubitak.bor_kabul'] },
          sonuc: 'Proje kabul edildi. Üçüncü numune sonradan çatladı. Komisyon bir sonraki toplantıda sessizdi.',
          sonraki: 'tubitak.bakanlik_cayi',
        },
      ],
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Selahattin Bey */
    {
      id: 'tubitak.bakanlik_cayi',
      kisi: 'burokrat',
      sayfalar: [
        "Bakanlıktan bir yazı gelir. İlgi (a): TÜBİTAK bütçesi. İlgi (b): görüşme talebi. Yazının altında Selahattin Bey'in parafı vardır.",
        "Ankara'da bir görüşmenin nasıl geçeceği, davetin hangi kapıdan geldiğine bağlıdır. Bazı davetler çay bardağıyla gelir, bazıları sayı ve tarihle.",
      ],
      secenekler: [
        ...kopyalar('dinle', 'Çayı iç, rektörlük konusunu dinle', { bayrak: ['tubitak.bakanlik_cayi'] }, 'tubitak.ab_fonu', [
          {
            ek: 'haber', kosul: { tanidik: { burokrat: 2 }, bayrak: ['yok.selahattin_haberi'] },
            sonuc: "Bakan İstanbul'da boşalacak bir rektörlükten söz etti. Selahattin Bey bunu önceden söylemişti; Hasan şaşırmış gibi yaptı.",
          },
          {
            ek: '', kosul: { tanidik: { burokrat: 2 }, bayrakYok: ['yok.selahattin_haberi'] },
            sonuc: "Bakan çayını karıştırdı: \"İstanbul'da bir rektörlük boşalacak.\" Selahattin Bey pencereye baktı, bilmiyormuş gibi.",
          },
        ]),
        ...kopyalar('butce', 'Çayı iç, yalnız bütçeyi konuş', { bayrak: ['tubitak.yerel_butce_cayi'] }, 'tubitak.ab_fonu', [
          {
            ek: 'sus', kosul: { tanidik: { burokrat: 2 }, bayrak: ['sabanci.susmayi_ogrendi'] },
            sonuc: 'Bakan başka bir konu açmak istedi. Hasan susmanın zamanını bilirdi; bütçe satır satır konuşuldu, çay iki kez tazelendi.',
          },
          {
            ek: '', kosul: { tanidik: { burokrat: 2 }, bayrakYok: ['sabanci.susmayi_ogrendi'] },
            sonuc: 'Bütçe satır satır konuşuldu. Bakan bir ara İstanbul dedi; Hasan bir sonraki satıra geçti.',
          },
        ]),
        ...kopyalar('resmi', 'Bakanlıktaki resmî görüşmeye git', undefined, 'tubitak.ab_fonu', [
          {
            ek: 'koridor', kosul: { tanidik: { burokrat: 0 }, tanidikEnCok: { burokrat: 1 }, bayrak: ['yok.koridor'] },
            sonuc: 'Hasan koridoru YÖK yıllarından biliyordu; doğru kapı ilk denemede açıldı. Görüşme kırk dakika, resmî ve kısaydı.',
          },
          {
            ek: '', kosul: { tanidik: { burokrat: 0 }, tanidikEnCok: { burokrat: 1 }, bayrakYok: ['yok.koridor'] },
            sonuc: 'Görüşme bakanlık ofisinde, tutanaklı yapıldı. Çay geldi; kimse içmedi, herkes not aldı.',
          },
        ]),
        {
          id: 'randevu',
          metin: 'Bakanlığı ara, yeni randevu iste',
          kosul: { tanidikEnCok: { burokrat: -1 } },
          sonuc: 'Santral not aldı. Randevu bir sonraki aya yazıldı; mürekkeple değil, kurşunkalemle.',
          sonraki: 'tubitak.ab_fonu',
        },
        {
          id: 'dosyala',
          metin: 'Yazıyı dosyala, panellere dön',
          sonuc: 'Yazı dosyalandı. Görüşme ikinci bir yazıyla ertelendi; erteleme yazısı iki sayfaydı.',
          sonraki: 'tubitak.ab_fonu',
        },
      ],
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Prof. Whitfield */
    {
      id: 'tubitak.ab_fonu',
      kisi: 'danisman',
      sayfalar: [
        "Avrupa'dan bir e-posta gelir: Newcastle'ın yürüttüğü bir araştırma konsorsiyumu TÜBİTAK'ı ortak olarak önerir. İmzada Prof. Margaret Whitfield yazar.",
        "Konsorsiyumun Türkiye ayağında genç bir yürütücü de vardır: Dr. Defne Yalın. E-postanın ekinde bir dosya ve bir imza töreni için fotoğraf talebi durur.",
      ],
      secenekler: [
        ...abSecenekleri,
        {
          id: 'cevap',
          metin: 'Kibar bir cevap yaz, eki oku',
          kosul: AB_NOTR,
          sonuc: 'Cevap "Dear Margaret" diye başladı. Gelen cevap "Dear Hasan, how is Ankara?" diye. Konsorsiyum bir sonraki çağrıya kaldı.',
          sonraki: 'tubitak.kemal',
        },
        {
          id: 'dosyala',
          metin: 'E-postayı dosyala, eki sonra aç',
          sonuc: 'E-posta dosyalandı; ek sonra da açılmadı. Avrupa beklemeyi bilir, ama sonsuza kadar değil.',
          sonraki: 'tubitak.kemal',
        },
      ],
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Kemal */
    {
      id: 'tubitak.kemal',
      kisi: 'labArkadasi',
      sayfalar: [
        'Sanayi Ar-Ge çağrısının başvuruları masaya gelir. Hasan listede soyadlarına bakar; eski bir alışkanlıktır, çoğu zaman bir şey çıkmaz.',
        "Çıktığında dosya ağırlaşır. Başkan bir dosyayı değerlendirirse adı, değerlendirmezse çekimserliği tutanağa geçer.",
      ],
      secenekler: [
        ...kopyalar('kus_cekil', 'Eski defterin fotokopisini gör, dosyadan çekil', { tanidik: { labArkadasi: 1 } }, 'tubitak.ferit',
          beyanli(
            KEMAL_KUS,
            'Ertan Malzeme\'nin ekinde eski bir proje defterinin fotokopisi vardı: "önceki çalışma". Hasan dosyadan çekildi.',
            'Ekte eski bir proje defterinin fotokopisi vardı: "önceki çalışma". Hasan dosyadan çekildi. Alışkanlık.',
          )),
        ...kopyalar('sicak_cekil', "Kemal'in şirketinin dosyasından çekil", { tanidik: { labArkadasi: 0 }, bayrak: ['tubitak.yerel_kemal_cekildi'] }, 'tubitak.ferit',
          beyanli(
            KEMAL_SICAK,
            'Ertan Malzeme Ltd. dosyası panele başkansız gitti. Kemal telefonda güldü: "Sen hep böyleydin."',
            'Ertan Malzeme Ltd. dosyası panele başkansız gitti. Kemal telefonda güldü. Hasan omuz silkti: Alışkanlık.',
          )),
        {
          id: 'yol',
          metin: "Kemal'e başvuru yolunu anlat",
          kosul: KEMAL_SICAK,
          etki: { tanidik: { labArkadasi: 1 } },
          sonuc: 'Hasan çağrı metnini Kemal\'e satır satır anlattı, kendi puanını vermeden. Kemal kalemi kulağından indirip not aldı.',
          sonraki: 'tubitak.ferit',
        },
        {
          id: 'tara',
          metin: 'Soyadlarını bir kez daha tara',
          kosul: { tanidikEnCok: { labArkadasi: 1 }, bayrakYok: ['docentlik.kemal_kus'] },
          sonuc: "Listede tanıdık bir soyadı yoktu. Kemal'in şirketi bu çağrıya başvurmamıştı; belki bir sonrakine.",
          sonraki: 'tubitak.ferit',
        },
        {
          id: 'panel',
          metin: 'Bütün dosyaları panele bırak',
          etki: { tanidik: { labArkadasi: 0 } },
          sonuc: 'Dosyalar panele olduğu gibi gitti. Tanıdık bir ad varsa da panel onu bir başvuru numarası olarak okudu.',
          sonraki: 'tubitak.ferit',
        },
      ],
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Ferit Kalaycı */
    {
      id: 'tubitak.ferit',
      kisi: 'rakip',
      sayfalar: [
        "Malzeme paneli listesinde Prof. Ferit Kalaycı'nın projesi vardır: seramik tokluğu, her zamanki gibi titiz, bütçesi her zamanki gibi bir beden büyük.",
        'Kurala göre eski bir rakibin dosyasını değerlendirmek yasak değildir. Kurala göre pek çok şey yasak değildir.',
      ],
      secenekler: [
        ...kopyalar('rafa_cekil', 'Bu kez dosyadan çekil', { tanidik: { rakip: 1 }, bayrak: ['tubitak.yerel_ferit_cekildi'] }, 'tubitak.destek_sirasi',
          beyanli(
            FERIT_RAFA,
            'Ferit\'in ön yazısı "Bu kez dosyamı rafa kaldırmazsınız umarım" diyordu. Hasan dosyadan çekildi; raf boş kaldı.',
            'Ferit "Bu kez dosyamı rafa kaldırmazsınız umarım" diye yazmıştı. Hasan dosyadan çekildi. Alışkanlık.',
          )),
        {
          id: 'rafa_degerlendir',
          metin: 'Bu dosyayı da kendin değerlendir',
          kosul: FERIT_RAFA,
          etki: { tanidik: { rakip: -1 } },
          sonuc: 'Ferit "Bu kez rafa kaldırmazsınız umarım" diye yazmıştı. Dosya kaldırılmadı; Ferit puanı okurken rafı düşündü.',
          sonraki: 'tubitak.destek_sirasi',
        },
        ...kopyalar('sicak_cekil', 'Dosyadan çekil, ortaklığı sonraya bırak', { tanidik: { rakip: 1 }, bayrak: ['tubitak.yerel_ferit_cekildi'] }, 'tubitak.destek_sirasi', [
          {
            ek: 'onerge', kosul: birlestir(FERIT_SICAK, { bayrak: ['yok.ferit_ortak_onerge'] }),
            sonuc: 'Ferit, YÖK\'teki ortak önergeden sonra ortak bir başvuru önermişti. Hasan dosyadan çekildi; ortaklık sonraki çağrıya kaldı.',
          },
          ...beyanli(
            birlestir(FERIT_SICAK, { bayrakYok: ['yok.ferit_ortak_onerge'] }),
            'Ferit ortak bir başvuru önermişti. Hasan önce dosyadan çekildi; ortaklık sonraki çağrıya kaldı. Ferit bunu ciddiye aldı.',
            'Ferit ortak bir başvuru önermişti. Hasan dosyadan çekildi, ortaklığı sonraya bıraktı. Alışkanlık.',
          ).map((v) => ({ ...v, ek: v.ek || 'duz' })),
        ]),
        {
          id: 'sicak_degerlendir',
          metin: 'Ortak başvuru önerisini kendin değerlendir',
          kosul: FERIT_SICAK,
          etki: { tanidik: { rakip: 0 } },
          sonuc: 'Hasan öneriyi titizlikle okudu ve üç soru yazdı. Ferit üçünü de cevapladı; ciddiye alınmaktan memnundu.',
          sonraki: 'tubitak.destek_sirasi',
        },
        ...kopyalar('cekil', 'Dosyadan çekil', { tanidik: { rakip: 1 }, bayrak: ['tubitak.yerel_ferit_cekildi'] }, 'tubitak.destek_sirasi', [
          {
            ek: 'yine', kosul: birlestir(FERIT_TABAN, { bayrak: ['yok.cekildi'] }),
            sonuc: "Ferit, YÖK'te de dosyadan çekildiğinizi hatırlattı. Hasan yine çekildi; Ferit bu kez teşekkür etti.",
          },
          ...beyanli(
            birlestir(FERIT_TABAN, { bayrakYok: ['yok.cekildi'] }),
            'Hasan dosyadan çekildi. Ferit tutanağı okudu ve bir şey demedi; diyecek bir şey bırakılmamıştı.',
            'Hasan dosyadan çekildi. Tutanağa bir satır düşüldü; Ferit satırı okudu. Alışkanlık.',
          ).map((v) => ({ ...v, ek: v.ek || 'duz' })),
        ]),
        ...kopyalar('degerlendir', 'Dosyayı kendin değerlendir', { tanidik: { rakip: 0 } }, 'tubitak.destek_sirasi', [
          {
            ek: 'uzlasma', kosul: birlestir(FERIT_TABAN, { bayrak: ['yok.uzlasma'] }),
            sonuc: "YÖK'teki kahve hâlâ hatırlanıyordu. Hasan dosyayı sert ama adil okudu; Ferit raporu kahvesiz kabul etti.",
          },
          {
            ek: 'oylama', kosul: birlestir(FERIT_TABAN, { bayrak: ['yok.oylama'], bayrakYok: ['yok.uzlasma'] }),
            sonuc: 'Ferit itiraz dilekçesinin başına yazmıştı: "Bu kez oylama yok, panel var." Hasan dosyayı panel usulüyle okudu.',
          },
          {
            ek: '', kosul: birlestir(FERIT_TABAN, { bayrakYok: ['yok.uzlasma', 'yok.oylama'] }),
            sonuc: 'Hasan dosyayı iki gün okudu. Rapor sert ama doğruydu; Ferit kendi raporlarını hatırladı.',
          },
        ]),
        {
          id: 'sira',
          metin: 'Dosyayı panelin sırasına koy',
          sonuc: "Ferit'in dosyası sıradaki yerini aldı. Ferit sırayı ciddiye aldı; Hasan'ı da.",
          sonraki: 'tubitak.destek_sirasi',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 2: destek sırası (KK) */
    {
      id: 'tubitak.destek_sirasi',
      sayfalar: [
        'Destek dönemi açılır. Başkanın masasına, panel kararlarından önce bir liste gelir: hangi projenin hangi sırayla destekleneceği yazılıdır.',
        'Listede imza yoktur; listenin kendisi imza gibidir. Panel puanları henüz gelmemiştir; gelince listeyle aynı sırada olup olmayacakları belli değildir.',
      ],
      secenekler: [
        ...siraSecenekleri,
        {
          id: 'panel',
          metin: 'Sırayı panel puanına bağla',
          etki: { tanidik: { mutevelli: -1 }, bayrak: ['tubitak.panel_puani'] },
          sonuc: 'Liste çekmeceye girdi, puanlar tabloya. Listede ilk sırada olanların bazıları tabloda da ilk sıradaydı; bazıları değildi.',
          sonraki: 'tubitak.defne',
        },
        {
          id: 'kamu',
          metin: 'Listeyi kamuya aç',
          kosul: { iz: { hirs: 6 }, bayrakYok: ['yok.liste_gundem'] },
          etki: { tanidik: { burokrat: -1 }, bayrak: ['tubitak.seffaflik'] },
          sonuc: 'Liste kurumun sayfasında yayımlandı. Bakanlıktan bir telefon geldi; Selahattin Bey çok nazikti, kapı da öyle kapandı.',
          sonraki: 'tubitak.defne',
        },
        {
          id: 'kamu_gundem',
          metin: 'Listeyi kamuya aç',
          kosul: { bayrak: ['yok.liste_gundem'] },
          etki: { tanidik: { burokrat: -1 }, bayrak: ['tubitak.seffaflik'] },
          sonuc: "YÖK'te bir liste kurul gündemine alınmıştı; bu liste de kamuya açıldı. Selahattin Bey kapıyı nazikçe kapattı.",
          sonraki: 'tubitak.defne',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 3: Defne (K2) */
    {
      id: 'tubitak.defne',
      kisi: 'gencArastirmaci',
      sayfalar: [
        "Dr. Defne Yalın'a yurt dışından bir iş teklifi gelir: büyük bir laboratuvar, büyük bir bütçe, küçük bir oda. Haber Başkanlığa da ulaşır.",
        'Haber bazen kapıdan, bir kraker paketiyle gelir; bazen koridordan, başkasının ağzından. Defne henüz karar vermemiştir.',
      ],
      secenekler: [
        {
          id: 'git',
          metin: 'Git, kapıyı açık bırak de',
          etki: { iz: { merak: 1 }, bayrak: ['tubitak.defne_gitti'], bilgi: S },
          sonuc: 'Defne gitmeye karar verdi. Hasan bir kâğıda "kapı açık" yazıp imzaladı; kâğıt valizin ön cebine girdi.',
          sonraki: 'tubitak.hazirlik',
        },
        ...kopyalar('yonetici', 'Seni proje yöneticisi yapayım de', { iz: { hirs: 1 }, tanidik: { gencArastirmaci: 1 }, bayrak: ['tubitak.defne_yonetici'], bilgi: S }, 'tubitak.hazirlik', [
          {
            ek: 'rev', kosul: DEFNE_SICAK_REV,
            sonuc: 'Otuz numuneyi tek tek ölçen birine proje yönetmek kolay geldi. Defne kaldı; yönetici odasına ilk gün kraker taşıdı.',
          },
          {
            ek: '', kosul: DEFNE_SICAK,
            sonuc: 'Defne teklifi önce Hasan\'a danışmıştı; cevap bir unvan oldu. Kaldı, yönetici odasına ilk gün kraker taşıdı.',
          },
          {
            ek: 'taban', kosul: DEFNE_TABAN,
            sonuc: 'Teklifi Hasan\'a bir başkası söylemişti. Hasan Defne\'yi aradı ve bir unvan önerdi; Defne düşündü, kaldı.',
          },
        ]),
        ...kopyalar('kal', 'Kal, burada laboratuvar kur de', { iz: { cevre: 1 }, tanidik: { gencArastirmaci: 1 }, bayrak: ['tubitak.defne_kaldi'], bilgi: S }, 'tubitak.hazirlik', [
          {
            ek: 'rev', kosul: DEFNE_SICAK_REV,
            sonuc: 'Otuz numunelik dolap küçük bir odaya sığmazdı. Defne kaldı; iki odalık laboratuvarın ilk rafına numuneler dizildi.',
          },
          {
            ek: '', kosul: DEFNE_SICAK,
            sonuc: 'Defne önce Hasan\'a danışmıştı; cevap bir anahtar oldu. Kaldı, iki odalık bir laboratuvar kurdu.',
          },
          {
            ek: 'taban', kosul: DEFNE_TABAN,
            sonuc: 'Teklifi Hasan\'a bir başkası söylemişti. Hasan Defne\'yi aradı, bir laboratuvar anahtarı önerdi; Defne kaldı.',
          },
        ]),
      ],
    },

    /* ------------------------------------------------------------ Beat 4: hazırlık (K3) ve bütçe sınavı */
    {
      id: 'tubitak.hazirlik',
      sayfalar: [
        'Destek kararından önce son panel toplanır: altı proje, bir bütçe, bir öğleden sonra. Özetler kısadır; kalite satır aralarındadır.',
        'Bütçe tablosu ekranda bekler. Özetleri iki kez okuyan, ipucunu bir kez daha görür; okumayan, tabloyu ilk satırdan doldurur.',
      ],
      secenekler: [
        ...kopyalar('oku', 'Altı özeti iki kez oku', OKU_ETKI, 'tubitak.butce', [
          {
            ek: 'liste', kosul: { bayrak: ['tubitak.destek_sirasi'] },
            sonuc: 'Özetler iki kez okundu. Tablonun büyük kısmı listeden önceden dolmuştu; okunan özetler kalan iki satır içindi.',
          },
          {
            ek: '', kosul: { bayrakYok: ['tubitak.destek_sirasi'] },
            sonuc: 'Altı özet iki kez okundu, her birinin kenarına bir soru yazıldı. İkinci okumada iki ipucu daha çıktı.',
          },
        ]),
        {
          id: 'defne',
          metin: "Defne'ye özetleri sor",
          etki: { tanidik: { gencArastirmaci: 1 } },
          sonuc: 'Defne özetleri bir gecede okudu, nerede olursa olsun sabaha cevap yazdı. Notlardan biri krakerliydi.',
          sonraki: 'tubitak.butce',
        },
        {
          id: 'tekrar',
          metin: 'Özetlerdeki tanıdık cümleyi ara',
          kosul: { hayatEnAz: 2 },
          sonuc: 'Hasan bu özetleri daha önce okumuş gibiydi. Üç numune, yüzde 300; bu kez hiçbir özette yoktu.',
          sonraki: 'tubitak.butce',
        },
      ],
    },
    {
      id: 'tubitak.butce',
      sayfalar: [
        'Panel salonu. Altı proje özeti ekrandadır, bütçe tablosu yanındadır; on birim dağıtılacaktır. Bir projeye en çok dört birim verilir.',
        'Her proje kendini en önemlisi sayar. Kalite özette yazmaz; ipuçlarında durur. Özetleri iki kez okuyan göz, daha çok ipucu görür.',
      ],
      sinav: {
        id: 'tubitak.butce',
        tur: 'butce',
        parametre: { set: 'p1' },
        sonraki: { parlak: 'tubitak.butce_parlak', yeterli: 'tubitak.butce_yeterli', zayif: 'tubitak.butce_zayif' },
      },
    },
    {
      id: 'tubitak.butce_parlak',
      ruh: 'gururlu',
      sayfalar: [
        'Desteklenen projelerden biri uluslararası bir ödül alır. Tören fotoğrafında proje ekibi öndedir; Başkan arka sıradadır, yarısı kadrajın dışında.',
        "İki dönem tamamlanır. Resmî Gazete'de bir satır belirir: İstanbul Teknik Üniversitesi Rektörlüğü.",
      ],
      sonraki: KAPANIS,
    },
    {
      id: 'tubitak.butce_yeterli',
      sayfalar: [
        'Desteklenen projelerin çoğu iyi gider; biri yalnızca iyi gider. Raporlar zamanında gelir, biri bir gün gecikmeyle ve özür dilekçesiyle.',
        "İki dönem tamamlanır. Resmî Gazete'de bir satır belirir: İstanbul Teknik Üniversitesi Rektörlüğü.",
      ],
      sonraki: KAPANIS,
    },
    {
      id: 'tubitak.butce_zayif',
      ruh: 'yorgun',
      sayfalar: [
        'Desteklenen bir proje kamuoyu önünde başarısız olur: tanıtım günü numune çatlar, kameralar çatlağı yakından çeker.',
        "Basın birimi iki taslak hazırlar: biri hatayı anlatır, biri anlatmaz. İki dönem bitmek üzeredir; Resmî Gazete'nin yeni sayısı yoldadır.",
      ],
      secenekler: [
        {
          id: 'acikla',
          metin: 'Hatayı kamuya açıkla',
          etki: { bayrak: ['tubitak.hata_aciklandi'] },
          sonuc: "Açıklama yapıldı: \"Desteği biz verdik, hatayı da biz üstleniyoruz.\" Ertesi hafta Resmî Gazete'de İTÜ Rektörlüğü yazıyordu.",
          sonraki: KAPANIS,
        },
        {
          id: 'sessiz',
          metin: 'Sessiz kal',
          sonuc: "Taslak dosyaya girdi. Ertesi hafta Resmî Gazete'de bir satır vardı: İTÜ Rektörlüğü. Çatlaktan söz eden yoktu.",
          sonraki: KAPANIS,
        },
      ],
    },

    /* ------------------------------------------------------------ Kapanışlar (ilk uyan; rektörlüğe köprü) */
    {
      id: 'tubitak.kapanis_golge',
      kosul: { vicdanEnCok: -4 },
      ruh: 'yorgun',
      sayfalar: [
        "Ankara'daki son gün dosyalar teslim edilir. Ayazağa'da bir makam odası beklemektedir.",
        'Masada imzasız bir zarf vardı; kimse koymadı, herkes gördü.',
      ],
      cikis: true,
    },
    {
      id: 'tubitak.kapanis_parlak',
      kosul: { kademe: { sinav: 'tubitak.butce', kademe: ['parlak'] } },
      ruh: 'gururlu',
      sayfalar: [
        'Ödül fotoğrafı çerçevelenir. Kurum onu Başkanın odasına asmak ister; Hasan çerçeveyi koltuğunun altına alıp koridora çıkar.',
        'Fotoğraf laboratuvarın duvarına asıldı. Hasan ertesi gün Ayazağa yoluna çıktı; çivi yerinde kaldı.',
      ],
      cikis: true,
    },
    {
      id: 'tubitak.kapanis_defne',
      kosul: { tanidik: { gencArastirmaci: 2 } },
      kisi: 'gencArastirmaci',
      ruh: 'mutlu',
      sayfalar: [
        'Son gün telefona kısa bir mesaj düşer. Gönderen Dr. Defne Yalın\'dır; mesajın sonunda bir kraker resmi vardır.',
        '"Ayazağa\'da görüşürüz Hocam." Hasan mesajı defterine, tarihiyle birlikte yazdı.',
      ],
      cikis: true,
    },
    {
      id: 'tubitak.kapanis_merak',
      kosul: { iz: { merak: 7 } },
      ruh: 'mutlu',
      sayfalar: [
        'Son gün masada tek dosya kalmaz. Hasan, masaya gelen bütün dosyaları okumuştur; kenarlarında soru işaretleri vardır.',
        'Arşivci bunu bir tutanakla tespit etti: "Okunmamış dosya yoktur." Tutanak da okundu.',
      ],
      cikis: true,
    },
    {
      id: 'tubitak.kapanis_hirs',
      kosul: { iz: { hirs: 7 } },
      ruh: 'gururlu',
      sayfalar: [
        'Resmî Gazete daha basılmadan basın birimi telefonu açar. Bülten taslağı hazırdır; başlık iki satırdır, fotoğraf seçilmiştir.',
        'Basın bülteni atamadan önce hazırdı. Gazete çıktığında yalnız tarihi değiştirildi.',
      ],
      cikis: true,
    },
    {
      id: 'tubitak.kapanis_cevre',
      kosul: { iz: { cevre: 7 } },
      ruh: 'mutlu',
      sayfalar: [
        'Veda töreni küçük salona konur. Davetli listesi kısadır; gelenlerin listesi uzar.',
        'Salon değil koridor doldu. Hasan herkesin elini sıktı; sıra Ayazağa kapısına kadar uzandı.',
      ],
      cikis: true,
    },
    {
      id: 'tubitak.kapanis_varsayilan',
      sayfalar: [
        "Ankara'daki son gün dosyalar teslim edilir. Masa ilk günkü gibi kalabalık, oda ilk günkü gibi sessizdir.",
        "Ayazağa'da bir makam odası, bir masa ve hiç bitmeyen bir gelen kutusu hazırlandı.",
      ],
      cikis: true,
    },
  ],
};
