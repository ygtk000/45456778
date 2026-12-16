/**
 * Ankara, Yükseköğretim Kurulu, 2010'ların başı: bir sistemi yönetmek; mevzuat; koridorlar; Ferit karşıda ya da
 * yanda; liste. Harita: hikâye defteri 5.7; bayraklar 3.7 (okunanlar 3.1–3.6); iz kapıları 4.2; sınav 4.4; Bilgi 7.3.
 *
 * Yapı (her yol 12 sahne, giriş ve kapanış dahil):
 *   giris -> selahattin | selahattin.tekrar (K1, Selahattin Bey tanışma)
 *   -> ferit.sikayet | ferit.dost | ferit (K2) -> demirsoy.sicak | demirsoy (Tarık Bey dönüşü)
 *   -> torpil.emre | torpil (KK) -> kurul_karari.kemal | kurul_karari -> hazirlik (K3) -> mevzuat (sınav)
 *   -> mevzuat_parlak | mevzuat_yeterli | mevzuat_zayif -> nevzat.sicak | nevzat
 *   -> tubitak_atamasi.sicak | tubitak_atamasi.notr | tubitak_atamasi -> kapanış (ilk uyan).
 *
 * Varyantlar (karar R13; motorda varyant grubu yoktur):
 * - Ayrı sahne olan varyantlar, bir önceki sahnedeki seçeneklerin birbirini dışlayan kopyalarıyla açılır
 *   (`yonlu`): her seçenek, taşınan duruma uyan tek varyanta gider. Her seçimli sahnede bir seçenek koşulsuz
 *   olmak zorunda olduğu için o seçenek her zaman grubun en nötr sahnesine gider; bu seçeneğin kendisi o sahneyi
 *   gerekçelendirecek biçimde seçildi (ör. Selahattin Bey'le "2547'yi madde madde oku" -> Ferit taslağa karşı
 *   çıkar; karanlık seçenekler hep açıktır ve tabana gider; Nevzat Bey'in mektubunu masaya koyan, atamayı
 *   resmî yazıyla öğrenir).
 * - `ferit.ilan` ayrı sahne değildir: `ferit.dost`a ikinci bir rota (rakip 1 ve `docentlik.ferit_ilan`) ile
 *   girilir; ilan, ortak önergenin sonuç cümlesinde anılır. `kurul_karari.kemal2` de aynı biçimde
 *   `kurul_karari.kemal`e ikinci rotadır (`sabanci.kemal_proje`).
 * - `demirsoy.notr` ile `demirsoy` (taban) tek sahnedir: dosya her halde kurula gelir; kartvizit (nötr) ya da
 *   kartsız kapak (soğuk) birbirini dışlayan seçeneklerdir. Seçimli olması `torpil.emre`ye yönlendirme içindir.
 * - `nevzat.sicak` isteğe bağlıdır (lise `veda_ogretmen.sicak` gibi): kademe sahnelerinde Nevzat Bey'le
 *   ilişki ≥2 ise "Nevzat Bey'e postala / zarfı aç" seçeneği açılır. `mevzuat_yeterli` ve `nevzat` (taban) bu
 *   yönlendirme için seçimlidir (defter 1.11: kademe dalında yönlendirme seçeneği).
 * - Sahne içi sayfa varyantları (selahattin, ferit, demirsoy.sicak, torpil, hazırlık ve sınavın ilk sayfası),
 *   aynı seçeneğin birbirini dışlayan kopyalarıyla sonuç cümlesine taşındı (`haller`).
 * - `selahattin.tekrar` (ikinci hayat) ayrı sahnedir; girişteki `hayatEnAz: 2` seçeneği açar.
 *
 * Bilgi (defter 7.4): sahne taşı, sınav ve kapanış ödülünü motor öder (`BILGI_ODUL.yok`).
 * Seçeneklerde yalnız iz kapısı ($S), karanlık seçenek ($D) ve `ferit.sikayet`'teki ek karanlık ($D/2) Bilgi taşır.
 */
import { BILGI_ODUL } from './bilgiOdul';
import type { BolumHikaye, Kosul, Secenek } from './tipler';

const S = BILGI_ODUL.yok.iz;
const D = BILGI_ODUL.yok.karanlik;

const KAPANIS = 'yok.kapanis_golge';

/* Önceki bölümlerden okunan bayraklar (defter 3.1–3.6). */
const DARALT = 'sabanci.kadro_ilani_daraltma';
const ILAN = 'docentlik.ferit_ilan';
const EMRE = 'docentlik.emre_dogdu';
const MAKALE = 'docentlik.kemal_makale';
const PROJE = 'sabanci.kemal_proje';

/* ---------------------------------------------------------------- Seçenek kopyaları */

/** İki koşulu birleştirir (diziler eklenir, kayıtlar birleşir; aynı anahtar iki yanda kullanılmaz). */
function birlestir(a: Kosul = {}, b: Kosul = {}): Kosul | undefined {
  const k: Kosul = { ...a, ...b };
  const dizi = (x?: string[], y?: string[]) => (x || y ? [...(x ?? []), ...(y ?? [])] : undefined);
  for (const alan of ['bayrak', 'bayrakYok'] as const) {
    const d = dizi(a[alan], b[alan]);
    if (d) k[alan] = d;
  }
  for (const alan of ['iz', 'izEnCok', 'tanidik', 'tanidikEnCok'] as const) {
    if (a[alan] || b[alan]) k[alan] = { ...a[alan], ...b[alan] } as never;
  }
  return Object.keys(k).length ? k : undefined;
}

type Taslak = Omit<Secenek, 'sonraki'>;
/** Sonuç cümlesi varyantı: birbirini dışlayan koşullarla yazılır. */
interface Hal {
  ek: string;
  kosul: Kosul;
  sonuc: string;
}
/** Sonraki sahnenin varyantı: birbirini dışlayan koşullarla yazılır. */
interface Rota {
  ek: string;
  kosul: Kosul;
  hedef: string;
}

/** Seçeneği sonuç varyantlarına böler. */
function haller(t: Taslak, h: Hal[]): Taslak[] {
  return h.map((x) => ({ ...t, id: `${t.id}_${x.ek}`, kosul: birlestir(t.kosul, x.kosul), sonuc: x.sonuc }));
}

/** Seçeneği sonraki sahnenin varyantlarına göre kopyalar. */
function yonlu(t: Taslak | Taslak[], r: Rota[]): Secenek[] {
  return (Array.isArray(t) ? t : [t]).flatMap((x) =>
    r.map((y) => ({ ...x, id: `${x.id}_${y.ek}`, kosul: birlestir(x.kosul, y.kosul), sonraki: y.hedef })),
  );
}

/* ---------------------------------------------------------------- Rotalar */

/** Ferit: şikâyet (Sabancı'daki daraltılmış ilan) > dost (rakip ≥2, ya da 1 ve ilan haberi) > taban. */
const FERIT: Rota[] = [
  { ek: 'sk', kosul: { bayrak: [DARALT] }, hedef: 'yok.ferit.sikayet' },
  { ek: 'dt', kosul: { bayrakYok: [DARALT], tanidik: { rakip: 2 } }, hedef: 'yok.ferit.dost' },
  { ek: 'il', kosul: { bayrakYok: [DARALT], bayrak: [ILAN], tanidik: { rakip: 1 }, tanidikEnCok: { rakip: 1 } }, hedef: 'yok.ferit.dost' },
  { ek: 'tb', kosul: { bayrakYok: [DARALT, ILAN], tanidikEnCok: { rakip: 1 } }, hedef: 'yok.ferit' },
  { ek: 'tb0', kosul: { bayrakYok: [DARALT], bayrak: [ILAN], tanidikEnCok: { rakip: 0 } }, hedef: 'yok.ferit' },
];

/** Tarık Bey: sıcak (≥2) > dosya (nötr ve soğuk tek sahnede). */
const DEMIRSOY: Rota[] = [
  { ek: 'sc', kosul: { tanidik: { mutevelli: 2 } }, hedef: 'yok.demirsoy.sicak' },
  { ek: 'tb', kosul: { tanidikEnCok: { mutevelli: 1 } }, hedef: 'yok.demirsoy' },
];

/** Liste: Emre (Cevdet ≥1 ve Emre doğmuş) > taban. */
const TORPIL: Rota[] = [
  { ek: 'em', kosul: { bayrak: [EMRE], tanidik: { cocukluk: 1 } }, hedef: 'yok.torpil.emre' },
  { ek: 'tb', kosul: { tanidikEnCok: { cocukluk: 0 } }, hedef: 'yok.torpil' },
  { ek: 'tb1', kosul: { bayrakYok: [EMRE], tanidik: { cocukluk: 1 } }, hedef: 'yok.torpil' },
];

/** Kurul kararı: Kemal'in şirketi (doçentlikteki ortak makale ya da Sabancı'daki ortak proje) > taban. */
const KURUL: Rota[] = [
  { ek: 'km', kosul: { bayrak: [MAKALE] }, hedef: 'yok.kurul_karari.kemal' },
  { ek: 'kp', kosul: { bayrakYok: [MAKALE], bayrak: [PROJE] }, hedef: 'yok.kurul_karari.kemal' },
  { ek: 'tb', kosul: { bayrakYok: [MAKALE, PROJE] }, hedef: 'yok.kurul_karari' },
];

/** TÜBİTAK ataması: Selahattin Bey sıcak (≥2) > nötr (≥0) > soğuk. */
const ATAMA: Rota[] = [
  { ek: 'sc', kosul: { tanidik: { burokrat: 2 } }, hedef: 'yok.tubitak_atamasi.sicak' },
  { ek: 'nt', kosul: { tanidik: { burokrat: 0 }, tanidikEnCok: { burokrat: 1 } }, hedef: 'yok.tubitak_atamasi.notr' },
  { ek: 'sg', kosul: { tanidikEnCok: { burokrat: -1 } }, hedef: 'yok.tubitak_atamasi' },
];

/* ---------------------------------------------------------------- Ortak seçenekler */

/** Selahattin Bey'le tanışma (K1): olağan ve ikinci hayat sahnesinde aynı seçenekler. */
const selahattinSecenekleri: Secenek[] = [
  {
    id: 'mevzuat',
    metin: "2547'yi madde madde oku",
    etki: { iz: { disiplin: 1 }, tanidik: { burokrat: 0 }, bayrak: ['yok.mevzuat_ustasi'], bilgi: S },
    sonuc: 'Kanun bir gecede okundu, kenarları notla doldu. Selahattin Bey ertesi sabah klasöre baktı: "Maşallah."',
    sonraki: 'yok.ferit',
  },
  ...yonlu(
    haller(
      { id: 'koridor', metin: 'Koridor turuna katıl', etki: { iz: { cevre: 1 }, tanidik: { burokrat: 1 }, bayrak: ['yok.koridor'], bilgi: S } },
      [
        {
          ek: 'ekip',
          kosul: { bayrak: ['sabanci.ekibe_verdi'] },
          sonuc: 'Selahattin Bey, övgüyü ekibine veren birini duymuştu. Tur uzadı; her kapıda bir çay, her çayda bir ad öğrenildi.',
        },
        {
          ek: 'duz',
          kosul: { bayrakYok: ['sabanci.ekibe_verdi'] },
          sonuc: 'Selahattin Bey dört kat, on iki kapı gezdirdi. Hasan hangi kapının aralık, hangisinin kapalı olduğunu not etti.',
        },
      ],
    ),
    FERIT,
  ),
  ...yonlu(
    haller(
      { id: 'taslak', metin: 'İlk toplantıda kendi taslağını sun', etki: { iz: { hirs: 1 }, tanidik: { burokrat: -1 }, bilgi: S } },
      [
        {
          ek: 'soz',
          kosul: { bayrak: ['sabanci.ilk_soz'] },
          sonuc: 'Selahattin Bey "Ankara\'da ilk toplantıda ilk söz unutulmaz" diye uyarmıştı. Taslak sunuldu; söz de unutulmadı.',
        },
        {
          ek: 'kurs',
          kosul: { bayrak: ['sabanci.yonetim_kursu'], bayrakYok: ['sabanci.ilk_soz'] },
          sonuc: 'Taslak, yönetim kursundan kalma renkli tablolarla sunuldu. Selahattin Bey tablolara baktı, sonra Hasan\'a; kısa baktı.',
        },
        {
          ek: 'duz',
          kosul: { bayrakYok: ['sabanci.ilk_soz', 'sabanci.yonetim_kursu'] },
          sonuc: 'Taslak ilk toplantıda sunuldu. Salon dinledi; Selahattin Bey kalemlerinden birini cebine geri koydu.',
        },
      ],
    ),
    FERIT,
  ),
];

/** Liste kurul gündemine: disiplin ≥5, ya da lisede zarfı Nevzat Bey'e götürmüşse disiplin ≥3 (defter 3.2). */
function gundemSecenekleri(): Secenek[] {
  const t: Taslak = {
    id: 'gundem',
    metin: 'Listeyi kurul gündemine al',
    etki: { tanidik: { burokrat: -1 }, bayrak: ['yok.liste_gundem'] },
    sonuc: 'Liste kurulda okundu. Resmî olmayan bir şey ilk kez tutanağa girdi; Selahattin Bey kalemini cebine koydu.',
  };
  return yonlu(
    [
      { ...t, id: 'gundem5', kosul: { iz: { disiplin: 5 } } },
      { ...t, id: 'gundem3', kosul: { bayrak: ['lise.zarf_ihbar'], iz: { disiplin: 3 }, izEnCok: { disiplin: 4 } } },
    ],
    KURUL,
  );
}

const ogretmenSicak: Kosul = { tanidik: { ogretmen: 2 } };

export const YOK: BolumHikaye = {
  bolum: 'yok',
  giris: 'yok.giris',
  kapanis: [
    'yok.kapanis_golge',
    'yok.kapanis_mevzuat',
    'yok.kapanis_selahattin',
    'yok.kapanis_ferit',
    'yok.kapanis_disiplin',
    'yok.kapanis_hirs',
    'yok.kapanis_varsayilan',
  ],
  sahneler: [
    /* ------------------------------------------------------------ Giriş */
    {
      id: 'yok.giris',
      sayfalar: [
        'Ankara, Yükseköğretim Kurulu. Hasan artık bir üniversiteyi değil, bir sistemi yönetir; sistemin yüzlerce programı, binlerce dosyası ve bir kurul salonu vardır.',
        'Odaya mevzuat klasörleri taşınır. Klasörlerin sırtında yıl değil, kanun numarası yazar; en kalını 2547\'dir. Kapıdaki görevli ilk gün "Başkanım" der.',
      ],
      secenekler: [
        {
          id: 'klasor',
          metin: 'Klasörlerin ilkini aç',
          sonuc: 'İlk klasör 2547 sayılı Kanun\'du. Hasan ilk sayfanın kenarına küçük bir soru işareti koydu; alışkanlık.',
          sonraki: 'yok.selahattin',
        },
        {
          id: 'hemen',
          metin: 'Bavulu açmadan masaya otur',
          kosul: { bayrak: ['sabanci.hemen_evet'] },
          sonuc: 'Telefona hemen evet denmişti; bavul hâlâ bekliyordu. Hasan masaya oturdu, bavul kapının yanında kaldı.',
          sonraki: 'yok.selahattin',
        },
        {
          id: 'gece',
          metin: 'Bir gece düşündüğün kararı deftere yaz',
          kosul: { bayrak: ['sabanci.bir_gece'], bayrakYok: ['sabanci.hemen_evet'] },
          sonuc: 'Bir gece düşünülmüş, sabah evet denmişti. Defterin ilk sayfasına tarih ve tek bir kelime yazıldı: Evet.',
          sonraki: 'yok.selahattin',
        },
        {
          id: 'danisti',
          metin: 'Rektörün tavsiyesini masaya iliştir',
          kosul: { bayrak: ['sabanci.rektore_danisti'], bayrakYok: ['sabanci.hemen_evet', 'sabanci.bir_gece'] },
          sonuc: 'Kurucu Rektör\'ün tek cümlelik tavsiyesi bir kâğıda yazılıp masanın köşesine iliştirildi. Kâğıt Ankara\'yı sevdi.',
          sonraki: 'yok.selahattin',
        },
        {
          id: 'tekrar',
          metin: 'Koridorda tanıdık bir bıyık ara',
          kosul: { hayatEnAz: 2 },
          sonuc: 'Hasan koridora bir kez baktı, birini arar gibi. Gri takımlı biri tam o sırada köşeyi dönüyordu.',
          sonraki: 'yok.selahattin.tekrar',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 1: Selahattin Bey (K1, tanışma) */
    {
      id: 'yok.selahattin',
      kisi: 'burokrat',
      ruh: 'saskin',
      sayfalar: [
        'Kurul binasının koridorunda gri takımlı, bıyıklı bir adam Hasan\'ı bekler. Cebinde iki kalem vardır: biri imza, biri paraf için.',
        '"Selahattin Güvenç. Bakanlıkta daire başkanıyım; aynı dosyaları okuyacağız." Koridorun kapılarına bakar. "Ankara\'da kapılar kapalı değildir, Hocam; aralıktır."',
      ],
      secenekler: selahattinSecenekleri,
    },
    {
      id: 'yok.selahattin.tekrar',
      kisi: 'burokrat',
      ruh: 'saskin',
      sayfalar: [
        'Kurul binasının koridorunda gri takımlı, bıyıklı bir adam Hasan\'ı bekler. Cebinde iki kalem vardır: biri imza, biri paraf için.',
        '"Selahattin Güvenç, bakanlıktan. Sizi bir yerden tanıyor muyum Hocam?" Cevap beklemez, kapılara bakar. "Ankara\'da kapılar kapalı değildir; aralıktır."',
      ],
      secenekler: selahattinSecenekleri,
    },

    /* ------------------------------------------------------------ Beat 2: Ferit (K2) */
    {
      id: 'yok.ferit.sikayet',
      kisi: 'rakip',
      ruh: 'saskin',
      sayfalar: [
        'Kurulun gündemine bir şikâyet dosyası girer. Şikâyet eden Prof. Ferit Kalaycı\'dır; konu, yıllar önce Sabancı\'da açılmış bir kadro ilanıdır.',
        'İlanın şartları tek bir adayın özgeçmişine fazla iyi uyar. İlanın altındaki imza Hasan\'ındır. Ferit karşı sırada oturur; çantası her zamanki gibi doludur.',
      ],
      secenekler: [
        {
          id: 'rafa',
          metin: 'Dosyayı rafa kaldır',
          etki: { iz: { hirs: 1 }, vicdan: -1, tanidik: { rakip: -2 }, bayrak: ['yok.dosya_rafa'], bilgi: D / 2 },
          sonuc: 'Dosya rafa kaldırıldı; raf ses çıkarmadı. Ferit kurul çıkışında Hasan\'a uzun uzun baktı.',
          sonraki: 'yok.demirsoy',
        },
        ...yonlu(
          {
            id: 'cekil',
            metin: 'Dosyadan çekil, kurula bırak',
            etki: { tanidik: { rakip: 1 }, bayrak: ['yok.cekildi'] },
            sonuc: 'Hasan oylamadan çekildi; dosya kurula kaldı. Ferit tutanağa baktı ve yalnızca "Ciddiye aldınız" dedi.',
          },
          DEMIRSOY,
        ),
        ...yonlu(
          {
            id: 'arsiv',
            metin: 'Arşivden eski ilanı çıkar',
            etki: { iz: { merak: 1 }, bayrak: ['yok.arsiv'], bilgi: S },
            sonuc: 'Arşivci ilanı üç klasör derinden çıkardı. Hasan kendi imzasını ilk kez bir dosyanın öbür tarafından okudu.',
          },
          DEMIRSOY,
        ),
      ],
    },
    {
      id: 'yok.ferit.dost',
      kisi: 'rakip',
      ruh: 'mutlu',
      sayfalar: [
        'Kurul toplantısında Ferit Kalaycı, Hasan\'ın yanındaki sandalyeye oturur. Takım elbisesi yine bir beden büyüktür; çantası yine doludur.',
        'Gündemde doçentlik jürileri için bir değişiklik önergesi vardır. Ferit fısıldar: "Bu konuda aynı şeyi düşünüyoruz. Bu kez karşı taraf başkaları."',
      ],
      secenekler: [
        {
          id: 'tek',
          metin: 'Önergeyi tek başına ver',
          etki: { iz: { hirs: 1 }, tanidik: { rakip: -1 }, bilgi: S },
          sonuc: 'Önerge tek imzayla verildi ve kabul edildi. Ferit tebrik etti; tebrik bir cümleydi.',
          sonraki: 'yok.demirsoy',
        },
        ...yonlu(
          {
            id: 'arsiv',
            metin: 'Arşivden emsal çıkar',
            etki: { iz: { merak: 1 }, bayrak: ['yok.arsiv'], bilgi: S },
            sonuc: 'Arşivden yirmi yıllık üç emsal çıktı. Ferit emsalleri sırayla okudu, her birinin altını aynı kalemle çizdi.',
          },
          DEMIRSOY,
        ),
        ...yonlu(
          haller(
            { id: 'ortak', metin: "Ferit'le ortak önerge ver", etki: { tanidik: { rakip: 1 }, bayrak: ['yok.ferit_ortak_onerge'] } },
            [
              {
                ek: 'ilan',
                kosul: { bayrak: [ILAN] },
                sonuc: 'Önerge iki imzayla verildi. Ferit: "Bir zamanlar bana bir ilanı haber vermiştin. Bu, ödeşmek sayılmaz."',
              },
              {
                ek: 'duz',
                kosul: { bayrakYok: [ILAN] },
                sonuc: 'Önerge iki imzayla verildi. Ferit imzasını Hasan\'ınkinin hemen yanına, aynı boyda attı.',
              },
            ],
          ),
          DEMIRSOY,
        ),
      ],
    },
    {
      id: 'yok.ferit',
      kisi: 'rakip',
      sayfalar: [
        'Hasan\'ın yönetmelik taslağı kurul gündemine gelir. Ferit Kalaycı söz ister ve taslağı ikinci maddeden başlayarak tek tek tartışmaya açar.',
        'Sert konuşur ama haklı olduğu yerler vardır; Ferit\'in itirazları hep böyledir. Salon önce iki tarafa bakar, sonra saate.',
      ],
      secenekler: [
        {
          id: 'arsiv',
          metin: 'Arşivden emsal çıkar',
          etki: { iz: { merak: 1 }, bayrak: ['yok.arsiv'], bilgi: S },
          sonuc: 'Arşivden yirmi yıllık üç emsal çıktı. Ferit emsalleri okudu ve itirazlarından birini geri çekti; yalnız birini.',
          sonraki: 'yok.demirsoy',
        },
        ...yonlu(
          haller(
            { id: 'oylama', metin: 'Oylamaya zorla', etki: { iz: { hirs: 1 }, tanidik: { rakip: -1 }, bayrak: ['yok.oylama'], bilgi: S } },
            [
              {
                ek: 'sert',
                kosul: { bayrak: ['docentlik.ferit_cekisme'] },
                sonuc: 'Oylama yapıldı, taslak geçti. Ferit kürsüdeki eski tartışmayı hatırladı; bu kez sesini yükseltmedi, not aldı.',
              },
              {
                ek: 'kadro',
                kosul: { bayrak: ['docentlik.kadro_yaris'], bayrakYok: ['docentlik.ferit_cekisme'] },
                sonuc: 'Oylama yapıldı, taslak geçti. Ferit kalkarken eski kadro yarışını andı: "Siz hep oylamayla kazanırsınız."',
              },
              {
                ek: 'duz',
                kosul: { bayrakYok: ['docentlik.ferit_cekisme', 'docentlik.kadro_yaris'] },
                sonuc: 'Oylama yapıldı, taslak geçti. Ferit oyunu tutanağa gerekçesiyle yazdırdı; gerekçe iki sayfaydı.',
              },
            ],
          ),
          DEMIRSOY,
        ),
        ...yonlu(
          haller(
            { id: 'kahve', metin: "Ferit'le kahve iç, uzlaş", etki: { tanidik: { rakip: 1 }, bayrak: ['yok.uzlasma'] } },
            [
              {
                ek: 'ortak',
                kosul: { bayrak: ['docentlik.ferit_ortak'] },
                sonuc: 'Kahvede eski ortak ölçüm anıldı. Ferit itirazlarının üçünü bıraktı, birini taslağa kendi eliyle yazdı.',
              },
              {
                ek: 'acik',
                kosul: { bayrak: ['sabanci.acik_ilan'], bayrakYok: ['docentlik.ferit_ortak'] },
                sonuc: 'Ferit kahvede "Sabancı ilanlarınız örnek gösteriliyor" dedi; övgü sevmezdi, bu bir tespitti. Uzlaşma bir saat sürdü.',
              },
              {
                ek: 'juri',
                kosul: { bayrak: ['sabanci.juri_ilan'], bayrakYok: ['docentlik.ferit_ortak', 'sabanci.acik_ilan'] },
                sonuc: 'Ferit kahvede "Sabancı ilanlarınız örnek gösteriliyor" dedi; övgü sevmezdi, bu bir tespitti. Uzlaşma bir saat sürdü.',
              },
              {
                ek: 'sus',
                kosul: {
                  bayrak: ['sabanci.susmayi_ogrendi'],
                  bayrakYok: ['docentlik.ferit_ortak', 'sabanci.acik_ilan', 'sabanci.juri_ilan'],
                },
                sonuc: 'Hasan kahvede çoğunlukla sustu; susmanın zamanını Tuzla\'da öğrenmişti. Ferit konuştu, sonra uzlaştı.',
              },
              {
                ek: 'duz',
                kosul: {
                  bayrakYok: ['docentlik.ferit_ortak', 'sabanci.acik_ilan', 'sabanci.juri_ilan', 'sabanci.susmayi_ogrendi'],
                },
                sonuc: 'Kahve iki kez tazelendi. Ferit iki itirazını bıraktı, Hasan bir maddesini. Tutanağa "uzlaşıldı" yazıldı.',
              },
            ],
          ),
          DEMIRSOY,
        ),
      ],
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Tarık Bey */
    {
      id: 'yok.demirsoy.sicak',
      kisi: 'mutevelli',
      ruh: 'saskin',
      sayfalar: [
        'Tarık Demirsoy Ankara\'ya bir vakıf üniversitesinin kuruluş dosyasıyla gelir. Kravatı ipek, yakasındaki seramik rozet yerindedir; dosya kalın ve düzenlidir.',
        '"Hocam, dosya eksiksiz. Yalnız sıra biraz uzunmuş; hızlandırılabilir mi diye sormaya geldim." Gülümser. Tarık Bey\'in her ricasının bir defteri vardır.',
      ],
      secenekler: [
        {
          id: 'sira',
          metin: 'Dosyayı sıraya koy',
          etki: { tanidik: { mutevelli: -1 }, bayrak: ['yok.demirsoy_sira'] },
          sonuc: 'Dosya sıradaki yerini aldı. Tarık Bey gülümsemeye devam etti; gülümseme biraz kısaldı.',
          sonraki: 'yok.torpil',
        },
        ...yonlu(
          haller(
            { id: 'rehber', metin: 'Eksikleri bizzat söyle', etki: { tanidik: { mutevelli: 1 }, bayrak: ['yok.demirsoy_rehber'] } },
            [
              {
                ek: 'lab',
                kosul: { bayrak: ['sabanci.bagis_laboratuvar'] },
                sonuc: 'Hasan eksikleri tek tek saydı. Tarık Bey not aldı: "Tuzla\'daki laboratuvar gibi; her şey ölçüsünde olsun."',
              },
              {
                ek: 'duz',
                kosul: { bayrakYok: ['sabanci.bagis_laboratuvar'] },
                sonuc: 'Hasan dosyanın üç eksiğini tek tek gösterdi. Tarık Bey hepsini deftere yazdı; defteri Hasan\'ınkinden düzenliydi.',
              },
            ],
          ),
          TORPIL,
        ),
      ],
    },
    {
      id: 'yok.demirsoy',
      sayfalar: [
        'Vakıf üniversitesi kuruluş dosyaları kurula sırayla gelir. Bu haftaki dosyalardan biri, Demirsoy Seramik ve Refrakter A.Ş.\'nin kurduğu vakfa aittir.',
        'Dosya kalındır ve sırasını bekler. Ankara\'da sıra, en uzun koridordur.',
      ],
      secenekler: [
        {
          id: 'incele',
          metin: 'Dosyayı sırası gelince incele',
          sonuc: 'Sırası geldi, dosya incelendi. Eksikler yazıyla bildirildi; Ankara\'da her şey yazıyla bildirilir.',
          sonraki: 'yok.torpil',
        },
        ...yonlu(
          {
            id: 'kart',
            metin: 'İliştirilmiş kartviziti oku',
            kosul: { tanidik: { mutevelli: 0 }, tanidikEnCok: { mutevelli: 1 } },
            sonuc: 'Kartvizitte tek satır vardı: "Saygılarımla, T. D." Kart dosyanın içinde kaldı; dosya sırasını bekledi.',
          },
          TORPIL,
        ),
        ...yonlu(
          {
            id: 'kapak',
            metin: 'Dosyanın kapağına bir daha bak',
            kosul: { tanidikEnCok: { mutevelli: -1 } },
            sonuc: 'Kapakta kartvizit yoktu. Tarık Bey bu kez hiçbir şey iliştirmemişti; dosya kendi sırasıyla geldi.',
          },
          TORPIL,
        ),
      ],
    },

    /* ------------------------------------------------------------ Beat 3: liste (KK) */
    {
      id: 'yok.torpil.emre',
      kisi: 'cocukluk',
      ruh: 'saskin',
      sayfalar: [
        'Akşam Eskişehir\'den telefon gelir. Arayan Cevdet\'tir; oğlu Emre başka bir şehirde metalurji okumaktadır ve yatay geçiş istemektedir.',
        'Cevdet utanarak konuşur; bir şey istemeye alışık değildir. Aynı hafta masaya bir liste bırakılır: yatay geçiş bekleyen adlar. Liste hiç resmî olmaz; altta bir satır boştur.',
      ],
      secenekler: [
        {
          id: 'yaz',
          metin: "Emre'nin adını listeye yaz",
          etki: {
            iz: { hirs: 1 }, vicdan: -1, tanidik: { cocukluk: 1 }, bayrak: ['yok.torpil_listesi', 'yok.emre_torpil'], bilgi: D,
          },
          sonuc: "Emre'nin adı boş satıra el yazısıyla eklendi. Cevdet telefonda teşekkür etti. Kimse fark etmedi. Hasan fark etti.",
          sonraki: 'yok.kurul_karari',
        },
        ...yonlu(
          haller(
            { id: 'yol', metin: "Cevdet'e başvuru yolunu anlat", etki: { tanidik: { cocukluk: 0 }, bayrak: ['yok.liste_red'] } },
            [
              {
                ek: 'yegen',
                kosul: { bayrak: ['sabanci.yegen_yol'] },
                sonuc: 'Yol, yıllar önce yeğene anlatıldığı gibi anlatıldı. Cevdet bu kez sözünü kesmedi: "Sen hep böyleydin."',
              },
              {
                ek: 'tel',
                kosul: { bayrak: ['sabanci.yegen_telefon'], bayrakYok: ['sabanci.yegen_yol'] },
                sonuc: 'Bir kez telefon edilmişti; ikincisi daha kolay olurdu. Hasan bu kez yolu anlattı, liste masada kaldı.',
              },
              {
                ek: 'zarf',
                kosul: { bayrak: ['lise.zarf_iade'], bayrakYok: ['sabanci.yegen_yol', 'sabanci.yegen_telefon'] },
                sonuc: 'Hasan zarfları açmadan geri vermeyi liseden bilirdi. Listeyi geri verdi, Cevdet\'e yolu anlattı.',
              },
              {
                ek: 'duz',
                kosul: { bayrakYok: ['sabanci.yegen_yol', 'sabanci.yegen_telefon', 'lise.zarf_iade'] },
                sonuc: 'Başvuru takvimi ve gereken belgeler tek tek sayıldı. Cevdet hepsini yazdı, sonunda sessizce "Tamam" dedi.',
              },
            ],
          ),
          KURUL,
        ),
        ...gundemSecenekleri(),
      ],
    },
    {
      id: 'yok.torpil',
      sayfalar: [
        'Bir sabah Hasan\'ın masasında bir liste bulunur. Liste, yatay geçiş bekleyen öğrencilerin adlarıdır; her adın yanında küçük bir not vardır.',
        'Kimin bıraktığı belli değildir. Liste hiç resmî olmaz, bu yüzden hiç kapanmaz. En altta boş bir satır daha vardır.',
      ],
      secenekler: [
        {
          id: 'yaz',
          metin: 'Adı listeye yaz',
          etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['yok.torpil_listesi'], bilgi: D },
          sonuc: 'Boş satıra bir ad yazıldı. Liste ertesi gün masadan kalktı. Kimse fark etmedi. Hasan fark etti.',
          sonraki: 'yok.kurul_karari',
        },
        ...yonlu(
          haller(
            { id: 'red', metin: 'Listeyi kabul etme', etki: { tanidik: { burokrat: -1 }, bayrak: ['yok.liste_red'] } },
            [
              {
                ek: 'zarf',
                kosul: { bayrak: ['lise.zarf_iade'] },
                sonuc: 'Liste açılmadan geri gönderildi. Hasan zarfları açmadan geri vermeyi bilirdi; Tuncay\'dan beri.',
              },
              {
                ek: 'isim',
                kosul: { bayrak: ['docentlik.isim_eklemece'], bayrakYok: ['lise.zarf_iade'] },
                sonuc: 'Liste bir yazar listesine benziyordu. Hasan bu kez hiçbir ad eklemedi; listeyi geldiği yere yolladı.',
              },
              {
                ek: 'duz',
                kosul: { bayrakYok: ['lise.zarf_iade', 'docentlik.isim_eklemece'] },
                sonuc: 'Liste geldiği masaya geri gönderildi. Selahattin Bey bunu duyunca bir kapıyı nazikçe kapattı.',
              },
            ],
          ),
          KURUL,
        ),
        ...gundemSecenekleri(),
      ],
    },

    /* ------------------------------------------------------------ Şans: kurul kararı */
    {
      id: 'yok.kurul_karari.kemal',
      kisi: 'labArkadasi',
      ruh: 'saskin',
      sayfalar: [
        'Beklenmedik bir kurul kararı, Hasan\'ın yıllar önce yürüttüğü bir malzeme projesine ek bütçe getirir. Karar oybirliğiyle alınmıştır.',
        'Ekteki ortaklar listesinde tanıdık bir ad vardır: Kemal Ertan\'ın küçük malzeme şirketi. Kemal telefonda yalnızca "Hayırlı olsun" der; kulağında, belli ki, yine bir kalem vardır.',
      ],
      secenekler: [
        {
          id: 'beyan',
          metin: 'Çıkar çatışmasını beyan et',
          etki: { tanidik: { labArkadasi: 0 }, bayrak: ['yok.beyan'] },
          sonuc: 'Beyan tutanağa geçti, Hasan karar oturumundan çekildi. Kemal "Sen hep böylesin" dedi; övgü müydü, belli değildi.',
          sonraki: 'yok.hazirlik',
        },
        {
          id: 'sessiz',
          metin: 'Kabul et, sessiz kal',
          sonuc: 'Ek bütçe sessizce onaylandı. Kimse sormadı; sorulmaması da tutanağa geçmedi.',
          sonraki: 'yok.hazirlik',
        },
      ],
    },
    {
      id: 'yok.kurul_karari',
      sayfalar: [
        'Beklenmedik bir kurul kararı, Hasan\'ın yıllar önce yürüttüğü bir malzeme projesine ek bütçe getirir. Karar oybirliğiyle alınmıştır; Hasan oylamada yoktur.',
        'Ek bütçe, eski projenin fırınlarına yeni ısıtıcı demektir. Hasan bütçeyi iki kez sayar; ikinci sayım birinciyle aynı çıkar, bu da kayda geçer.',
      ],
      sonraki: 'yok.hazirlik',
    },

    /* ------------------------------------------------------------ Beat 4: hazırlık (K3) ve sınav */
    {
      id: 'yok.hazirlik',
      sayfalar: [
        'Kurul önümüzdeki hafta yeni bir yönetmeliği görüşecektir. Taslak masadadır; maddelerin bazıları birbirine fazla benzer, bazıları hiç benzemez.',
        'Bir maddenin dediğini başka bir madde geri alırsa, yönetmelik Resmî Gazete\'de çelişkiyle yayımlanır. Akşam uzundur; klasörler sabırlıdır.',
      ],
      secenekler: [
        ...haller(
          { id: 'satir', metin: 'Taslağı satır satır oku', etki: { iz: { disiplin: 1 }, bayrak: ['yok.hazirlik'], bilgi: S } },
          [
            {
              ek: 'zarf',
              kosul: { bayrak: ['lise.zarf_acildi'] },
              sonuc: 'Taslak sabaha kadar okundu. Ekteki sınav güvenliği maddesi Hasan\'a tanıdık geldi; nedenini kimseye söylemedi.',
            },
            {
              ek: 'kutuphane',
              kosul: { bayrak: ['eskisehir.kutuphane_karti'], bayrakYok: ['lise.zarf_acildi'] },
              sonuc: 'Taslak arşiv odasında sabaha kadar okundu. Hasan bir an "Hayriye Hanım burada olsaydı" diye düşündü; raflar düzelirdi.',
            },
            {
              ek: 'juri',
              kosul: { bayrak: ['sabanci.juri_ilan'], bayrakYok: ['lise.zarf_acildi', 'eskisehir.kutuphane_karti'] },
              sonuc: 'Taslak satır satır okundu. Jüri usulü maddesi tanıdıktı: onu yıllar önce Tuzla\'da Hasan önermişti.',
            },
            {
              ek: 'duz',
              kosul: { bayrakYok: ['lise.zarf_acildi', 'eskisehir.kutuphane_karti', 'sabanci.juri_ilan'] },
              sonuc: 'Taslak sabaha kadar okundu. Her maddenin yanına bir kurşun kalem işareti kondu; bazılarına iki.',
            },
          ],
        ).map((x): Secenek => ({ ...x, sonraki: 'yok.mevzuat' })),
        {
          id: 'sor',
          metin: "Selahattin Bey'e taslağı sor",
          etki: { tanidik: { burokrat: 1 } },
          sonuc: 'Selahattin Bey taslağı "ilgi (a)" ile başlayan tek bir cümleyle anlattı. Cümle uzundu; Hasan sonunu sabırla bekledi.',
          sonraki: 'yok.mevzuat',
        },
        {
          id: 'kendi',
          metin: 'Taslağa kendi maddeni ekle',
          etki: { bayrak: ['yok.kendi_maddesi'] },
          sonuc: 'Taslağa Hasan\'ın yazdığı bir madde eklendi. Madde iyiydi; öteki maddelerle ne kadar iyi geçineceği henüz bilinmiyordu.',
          sonraki: 'yok.mevzuat',
        },
      ],
    },
    {
      id: 'yok.mevzuat',
      sayfalar: [
        'Kurul salonu dolar. Taslak her üyenin önünde açıktır; Hasan\'ın önündeki kopya da.',
        'Çelişen maddeler yönetmelik yayımlanmadan bulunmalı ve düzeltilmelidir. Satır satır okuyan göz çelişkiyi daha çabuk görür; disiplinli göz ilk yanlış işaretini dert etmez.',
      ],
      sinav: {
        id: 'yok.mevzuat',
        tur: 'mevzuat',
        parametre: { sure: 60 },
        sonraki: { parlak: 'yok.mevzuat_parlak', yeterli: 'yok.mevzuat_yeterli', zayif: 'yok.mevzuat_zayif' },
      },
    },
    {
      id: 'yok.mevzuat_parlak',
      ruh: 'gururlu',
      sayfalar: [
        'Dört çelişkinin dördü de kurul salonunda bulunur. Yönetmelik düzeltilmiş haliyle Resmî Gazete\'ye gider; tek bir düzeltme ilanına gerek kalmaz.',
        'Salonda kısa bir sessizlik olur; Ankara\'da bu bir alkıştır. Düzeltmenin kimin adıyla sunulacağı sorulur.',
      ],
      secenekler: [
        {
          id: 'kendi',
          metin: 'Düzeltmeyi kendi adınla sun',
          etki: { bayrak: ['yok.yonetmelik_duzeltildi', 'yok.yerel_isimli'] },
          sonuc: 'Düzeltme Hasan\'ın adıyla sunuldu. Tutanakta adı ilk kez bir yönetmeliğin yanında geçti; yönetmelik itiraz etmedi.',
          sonraki: 'yok.nevzat',
        },
        {
          id: 'komisyon',
          metin: 'Komisyon adına sun',
          etki: { bayrak: ['yok.yonetmelik_duzeltildi'] },
          sonuc: 'Düzeltme komisyon adına sunuldu. Komisyon üyeleri bunu duydu; Ankara\'da duyulan şey unutulmaz.',
          sonraki: 'yok.nevzat',
        },
        {
          id: 'posta',
          metin: "Düzeltilmiş metni Nevzat Bey'e postala",
          kosul: ogretmenSicak,
          etki: { bayrak: ['yok.yonetmelik_duzeltildi'] },
          sonuc: 'Resmî Gazete\'nin o sayısı zarfa kondu, adres Eskişehir\'di. Zarfın üstüne tek satır yazıldı: "Fizik değil, ama denendi."',
          sonraki: 'yok.nevzat.sicak',
        },
      ],
    },
    {
      id: 'yok.mevzuat_yeterli',
      sayfalar: [
        'Taslak kurulda düzeltilir, ama tam değil. Bir çelişki Resmî Gazete\'ye kadar gider; ertesi hafta bir düzeltme ilanı yayımlanır.',
        'Düzeltme ilanı kısa ve resmîdir. Hasan ilanı makasla keser; kâğıt incedir, hata kalın.',
      ],
      secenekler: [
        {
          id: 'defter',
          metin: 'Düzeltme ilanını deftere yapıştır',
          sonuc: 'İlan defterin son sayfasına yapıştırıldı. Defter hatayı unutmadı; zaten bunun için tutuluyordu.',
          sonraki: 'yok.nevzat',
        },
        {
          id: 'posta',
          metin: "Düzeltme ilanını Nevzat Bey'e postala",
          kosul: ogretmenSicak,
          sonuc: 'İlan zarfa kondu, adres Eskişehir\'di. Bir öğretmene hatayı göndermek, Hasan\'ın bildiği en dürüst rapordu.',
          sonraki: 'yok.nevzat.sicak',
        },
      ],
    },
    {
      id: 'yok.mevzuat_zayif',
      ruh: 'yorgun',
      sayfalar: [
        'Yönetmelik çelişkiyle yayımlanır. Bir hafta içinde üniversitelerden yorumlar gelmeye başlar.',
        'Seksen bir üniversiteden seksen bir yorum gelir ve hiçbiri ötekine benzemez. Hasan masadaki yığına bakar; yığın, kayıtlara göre, ona bakmaz.',
      ],
      secenekler: [
        {
          id: 'genelge',
          metin: 'Açıklayıcı genelge yaz',
          etki: { bayrak: ['yok.genelge'] },
          sonuc: 'Genelge üç sayfa tuttu. Yorumların çoğu genelgeyle birleşti; biri birleşmedi ve onu bir fizikçi yazmıştı.',
          sonraki: 'yok.nevzat',
        },
        {
          id: 'basin',
          metin: 'Kendi yorumunu basına anlat',
          sonuc: 'Hasan yorumunu bir gazeteciye anlattı. Ertesi gün seksen ikinci yorum gazetede çıktı.',
          sonraki: 'yok.nevzat',
        },
        {
          id: 'zarf',
          metin: "Eskişehir'den gelen zarfı aç",
          kosul: ogretmenSicak,
          sonuc: 'Zarfta Nevzat Bey\'in el yazısı vardı. İlk satırda Hasan, yönetmeliğin Eskişehir\'de de okunduğunu anladı.',
          sonraki: 'yok.nevzat.sicak',
        },
      ],
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Nevzat Bey */
    {
      id: 'yok.nevzat.sicak',
      kisi: 'ogretmen',
      ruh: 'mutlu',
      sayfalar: [
        'Eskişehir\'den el yazısıyla bir mektup gelir. Zarfın üstünde yalnız "N. D." yazar; yazı, gözlük ipliği kadar incedir.',
        '"Yönetmeliğini okudum. Fizik daha kolaydı." Mektubun altında bir soru vardır: bir yönetmelik, bir sarkaç gibi tek paragrafta anlatılabilir mi?',
      ],
      secenekler: [
        {
          id: 'masa',
          metin: 'Mektubu masanın camının altına koy',
          sonuc: 'Mektup masanın camının altına kondu. Mevzuat klasörlerinin arasında el yazısı taşıyan tek kâğıt oydu.',
          sonraki: 'yok.tubitak_atamasi.notr',
        },
        ...yonlu(
          {
            id: 'cetvel',
            metin: 'Cetveli hâlâ kullandığını yaz',
            kosul: { bayrak: ['lise.hesap_cetveli'] },
            etki: { tanidik: { ogretmen: 1 } },
            sonuc: 'Cevaba cetvelin bir fotoğrafı eklendi. Sürgüsü hâlâ biraz sıkıydı; Hasan bunu da yazdı.',
          },
          ATAMA,
        ),
        ...yonlu(
          haller(
            { id: 'paragraf', metin: 'Yönetmeliği bir paragrafta anlat', etki: { tanidik: { ogretmen: 1 } } },
            [
              {
                ek: 'toren',
                kosul: { bayrak: ['docentlik.nevzat_toren'] },
                sonuc: 'Yönetmelik bir paragrafa sığdırıldı. Nevzat Bey\'in mektubu "Törende sen vardın" diye bitiyordu; cevap öyle başladı.',
              },
              {
                ek: 'duz',
                kosul: { bayrakYok: ['docentlik.nevzat_toren'] },
                sonuc: 'Yönetmelik bir paragrafa sığdırıldı; sarkaç benzetmesi üçüncü taslakta oturdu. Cevap tek kelimeydi: "Doğru."',
              },
            ],
          ),
          ATAMA,
        ),
      ],
    },
    {
      id: 'yok.nevzat',
      sayfalar: [
        'Kurul salonunda bir öğretmen grubu ağırlanır; dört bir yandan gelmiş fizik öğretmenleridir. Hasan onları kapıda karşılar.',
        'Gruptan yaşlıca biri konuşmaları hesap cetveliyle not alır. Cetvel eskidir; sürgüsü, belli ki, biraz sıkıdır.',
      ],
      secenekler: [
        {
          id: 'gezdir',
          metin: 'Gruba kurul salonunu gezdir',
          sonuc: 'Salon gezildi, koltuklar gösterildi. Öğretmenlerden biri "Bizim sınıf daha kalabalık" dedi; haklıydı.',
          sonraki: 'yok.tubitak_atamasi.notr',
        },
        ...yonlu(
          {
            id: 'konus',
            metin: 'Cetvelli öğretmenle konuş',
            sonuc: 'Öğretmen cetvelini otuz yıldır bırakmadığını söyledi. Hasan bir an Eskişehir\'deki bir sınıfı düşündü.',
          },
          ATAMA,
        ),
      ],
    },

    /* ------------------------------------------------------------ Beat 5: TÜBİTAK ataması */
    {
      id: 'yok.tubitak_atamasi.sicak',
      kisi: 'burokrat',
      ruh: 'saskin',
      sayfalar: [
        'Bir akşam Selahattin Bey, Hasan\'ın odasına iki bardak çayla gelir. Kapıyı arkasından aralık bırakır; kapatmaz.',
        '"Ben söylemedim, ama TÜBİTAK…" Cümlenin gerisini getirmez. Çayını karıştırır; kaşık bardağa iki kez vurur, bu da bir cevaptır.',
      ],
      secenekler: [
        {
          id: 'tesekkur',
          metin: 'Teşekkür et, soru sorma',
          etki: { bayrak: ['yok.selahattin_haberi'] },
          sonuc: 'Hasan teşekkür etti, soru sormadı. Selahattin Bey bunu beğendi; Ankara\'da en iyi soru, sorulmayandır.',
          sonraki: KAPANIS,
        },
        {
          id: 'sor',
          metin: 'Kim söyledi diye sor',
          etki: { tanidik: { burokrat: 0 }, bayrak: ['yok.selahattin_haberi'] },
          sonuc: 'Selahattin Bey güldü: "İlgi (a): kimse." Çay bitti; atama bir hafta sonra resmî yazıyla geldi.',
          sonraki: KAPANIS,
        },
      ],
    },
    {
      id: 'yok.tubitak_atamasi.notr',
      sayfalar: [
        'Masaya resmî bir yazı gelir: "İlgi (a): …" Yazının sonunda Hasan\'ın adı ve yeni bir görev vardır: TÜBİTAK Başkanlığı.',
        'Yazı iki sayfadır, haber tek satır. Hasan yazıyı iki kez okur, sonra klasöre kaldırır; klasörler bunu sever.',
      ],
      sonraki: KAPANIS,
    },
    {
      id: 'yok.tubitak_atamasi',
      ruh: 'yorgun',
      sayfalar: [
        'Hasan TÜBİTAK başkanlığına atandığını sabah gazetesinden öğrenir. Haber üçüncü sayfadadır, fotoğraf eskidir.',
        'Resmî yazı öğleden sonra gelir. Selahattin Bey koridorda selam verir ama durmaz; kapısı nazikçe kapalıdır.',
      ],
      sonraki: KAPANIS,
    },

    /* ------------------------------------------------------------ Kapanışlar (ilk uyan) */
    {
      id: 'yok.kapanis_golge',
      kosul: { bayrak: ['yok.torpil_listesi'] },
      ruh: 'yorgun',
      sayfalar: [
        'Ankara\'da görev biter, klasörler kutulanır. Kutulardan biri, içinde ne olduğu yazılmadan kapatılır.',
        'Liste hiç resmî olmadı. Bu yüzden hiç kapanmadı.',
      ],
      cikis: true,
    },
    {
      id: 'yok.kapanis_mevzuat',
      kosul: { kademe: { sinav: 'yok.mevzuat', kademe: ['parlak'] } },
      ruh: 'gururlu',
      sayfalar: [
        'Görev süresi dolar. Hasan\'ın düzelttiği yönetmelik Resmî Gazete\'de hâlâ tek bir düzeltme ilanı olmadan durur.',
        'Mevzuatın satır araları seramiğin mikro yapısından karmaşıktı. Hasan iki alanda da sabırlıydı.',
      ],
      cikis: true,
    },
    {
      id: 'yok.kapanis_selahattin',
      kosul: { tanidik: { burokrat: 2 } },
      kisi: 'burokrat',
      ruh: 'mutlu',
      sayfalar: [
        'Veda günü Selahattin Bey, Hasan\'ı bakanlıktaki odasına çağırır. Masada iki çay vardır; biri kendi bardağındadır, ince belli ve yaldızlı.',
        'Selahattin Bey veda çayını kendi bardağıyla ısmarladı. Ankara\'da bundan büyük bir tören yoktu.',
      ],
      cikis: true,
    },
    {
      id: 'yok.kapanis_ferit',
      kosul: { tanidik: { rakip: 2 } },
      kisi: 'rakip',
      ruh: 'mutlu',
      sayfalar: [
        'Son kurul toplantısında Hasan salondan en son çıkar. Kapıda Ferit Kalaycı beklemektedir; çantası yine doludur.',
        'Ferit kurul salonunun kapısını Hasan için tuttu. Tek kelime söylemedi; söylemesine gerek yoktu.',
      ],
      cikis: true,
    },
    {
      id: 'yok.kapanis_disiplin',
      kosul: { iz: { disiplin: 6 } },
      ruh: 'gururlu',
      sayfalar: [
        'Görev süresi dolar. Odadaki mevzuat klasörlerinin her birinin sırtında bir dizin, her dizinde bir kurşun kalem işareti vardır.',
        'Klasörler alfabetik dizildi. Ankara bunu bir devrim olarak not etti.',
      ],
      cikis: true,
    },
    {
      id: 'yok.kapanis_hirs',
      kosul: { iz: { hirs: 6 } },
      ruh: 'gururlu',
      sayfalar: [
        'Görev süresi dolar. Kurul kararları arşivinde, kararların kenarında aynı mürekkep tekrar tekrar görünür.',
        'Kurul kararlarının yarısında Hasan\'ın paraf kalemi vardı. Kalem emekli olmadı; Hasan\'la birlikte gitti.',
      ],
      cikis: true,
    },
    {
      id: 'yok.kapanis_varsayilan',
      sayfalar: [
        'Ankara\'da görev biter. Kurul salonunun ışıkları her akşamki gibi söner; mevzuat klasörleri yerinde kalır.',
        'Yeni bir atama: TÜBİTAK. Kurum değişti, toplantı sayısı değişmedi.',
      ],
      cikis: true,
    },
  ],
};
