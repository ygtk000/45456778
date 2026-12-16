/**
 * İstanbul, Tuzla, 2000'ler: laboratuvar yerine toplantı odası; bağışçı; kadro ilanı; kriz toplantısı;
 * Ankara'dan telefon. Harita: hikâye defteri 5.6; bayraklar 3.6 (okunanlar 3.1–3.5); iz kapıları 4.2;
 * sınav 4.4; Bilgi 7.3.
 *
 * Yapı (her yol 12 sahne, giriş ve kapanış dahil; doğrulayıcının üst sınırı):
 *   giris -> ilk_toplanti (K1) -> bagisci_yemegi | bagisci_yemegi.newcastle (K2, Demirsoy tanışma)
 *   -> kemal | kemal.kus | kemal.sicak -> kadro (KK) -> cevdet -> whitfield -> hazirlik (K3)
 *   -> kriz (sıralama) -> kriz_parlak | kriz_yeterli | kriz_zayif -> ankara_telefonu -> kapanış (ilk uyan).
 *
 * Varyantlar (karar R13; motorda varyant grubu yoktur, her seçimli sahnede koşulsuz bir seçenek bulunur):
 * - `bagisci_yemegi.newcastle` ve `kemal.kus` / `kemal.sicak` ayrı sahnedir. Önceki sahnenin iz seçenekleri
 *   (ve Kemal için burs seçeneği) duruma göre birbirini dışlayan kopyalarla bunlara gider; koşulsuz seçenek
 *   ("Gündemi bir gün önce dağıt", "Sohbet et, kartını al") tabana gider. Taban sahneler her durumda doğru
 *   kalacak biçimde yazıldı (Tarık Bey Tyneside'ı anmaz; Kemal'in sandalyesi boş kalır).
 * - `kadro.karsilik`, `cevdet.sicak` / `.notr` ve `whitfield.sicak` / `.ag` / `.notr` ayrı sahne olamaz:
 *   bunlar bir önceki konumdaki sahnelerin hepsinden ve her seçenekten zorunlu açılmalıydı (karşılık bir
 *   karanlık seçimin sonucu, dönüşler ilişki değerinin sonucudur); koşulsuz seçenek bunu bozar ve ek yönlendirme
 *   sahnesi yolu 13'e çıkarır. Bu yüzden tek sahnedir: sayfalar bütün hâllerde doğrudur, hâller birbirini
 *   dışlayan koşullu seçeneklerdir (ODTÜ `mektup_nevzat` ve lise `cevdet_mac` örneği).
 * - Sahne içi sayfa varyantları (ilk_toplanti, bagisci_yemegi, kemal.sicak, kadro, cevdet, kriz_zayif)
 *   aynı seçeneğin birbirini dışlayan kopyalarıyla sonuç cümlesine taşındı. Sınavın ilk sayfası varyantı
 *   (`sabanci.hazirlik`) hazırlık seçeneğinin sonucunda ve sınav sayfasının ikinci cümlesindedir.
 * - `giris.tekrar` girişte `hayatEnAz: 2` seçeneğidir (karar R17).
 *
 * Sınav: `sabanci.kriz` (sirala), defterdeki altı gündem maddesiyle `SABANCI_GUNDEMLERI` g4 seti.
 * Bilgi (defter 7.4): sahne taşı, sınav ve kapanış ödülünü motor öder (`BILGI_ODUL.sabanci`).
 * Seçeneklerde yalnız iz kapısı ($S) ve karanlık seçenek ($D) Bilgi taşır.
 */
import { BILGI_ODUL } from './bilgiOdul';
import type { BolumHikaye, Kosul, Secenek } from './tipler';

const S = BILGI_ODUL.sabanci.iz;
const D = BILGI_ODUL.sabanci.karanlik;

const KAPANIS = 'sabanci.kapanis_golge';
const KUS = 'docentlik.kemal_kus';
const TEZGAH = 'lise.tezgah_hafta_sonu';
const AG = 'newcastle.konferans_ag';

/** İki koşulu birleştirir: bayrak listeleri eklenir, iz/tanıdık eşikleri birleşir. */
function birlestir(a: Kosul | undefined, b: Kosul): Kosul {
  const k: Kosul = { ...a, ...b };
  const liste = (x?: string[], y?: string[]) => (x || y ? [...(x ?? []), ...(y ?? [])] : undefined);
  k.bayrak = liste(a?.bayrak, b.bayrak);
  k.bayrakYok = liste(a?.bayrakYok, b.bayrakYok);
  if (a?.tanidik || b.tanidik) k.tanidik = { ...a?.tanidik, ...b.tanidik };
  if (a?.tanidikEnCok || b.tanidikEnCok) k.tanidikEnCok = { ...a?.tanidikEnCok, ...b.tanidikEnCok };
  if (a?.iz || b.iz) k.iz = { ...a?.iz, ...b.iz };
  if (!k.bayrak) delete k.bayrak;
  if (!k.bayrakYok) delete k.bayrakYok;
  return k;
}

type Taslak = Omit<Secenek, 'sonraki'>;

/** İlk toplantıdan yemeğe: `newcastle.sanayi_ortagi` varsa Tyneside'ı anan varyanta. */
function yemegeGit(x: Taslak): Secenek[] {
  return [
    { ...x, kosul: birlestir(x.kosul, { bayrakYok: ['newcastle.sanayi_ortagi'] }), sonraki: 'sabanci.bagisci_yemegi' },
    {
      ...x, id: `${x.id}_nc`, kosul: birlestir(x.kosul, { bayrak: ['newcastle.sanayi_ortagi'] }),
      sonraki: 'sabanci.bagisci_yemegi.newcastle',
    },
  ];
}

/** Yemekten Kemal'e: `.kus` (docentlik.kemal_kus) > `.sicak` (labArkadasi ≥2) > taban. Kopyalar birbirini dışlar. */
function kemaleGit(x: Taslak): Secenek[] {
  return [
    {
      ...x, kosul: birlestir(x.kosul, { bayrakYok: [KUS], tanidikEnCok: { labArkadasi: 1 } }), sonraki: 'sabanci.kemal',
    },
    { ...x, id: `${x.id}_kus`, kosul: birlestir(x.kosul, { bayrak: [KUS] }), sonraki: 'sabanci.kemal.kus' },
    {
      ...x, id: `${x.id}_sicak`, kosul: birlestir(x.kosul, { bayrakYok: [KUS], tanidik: { labArkadasi: 2 } }),
      sonraki: 'sabanci.kemal.sicak',
    },
  ];
}

/** K1: toplantı. Çevre seçeneği `docentlik.ogrenci_adlari` sayfa varyantını sonuca taşır. */
const toplantiSecenekleri: Secenek[] = [
  ...yemegeGit({
    id: 'ad',
    metin: 'Herkese adıyla söz ver',
    kosul: { bayrakYok: ['docentlik.ogrenci_adlari'] },
    etki: { iz: { cevre: 1 }, bilgi: S },
    sonuc: 'On iki kişinin on ikisi de adıyla söz aldı. Toplantı uzadı; tutanak ilk kez herkesi andı.',
  }),
  ...yemegeGit({
    id: 'ad_ogrenci',
    metin: 'Herkese adıyla söz ver',
    kosul: { bayrak: ['docentlik.ogrenci_adlari'] },
    etki: { iz: { cevre: 1 }, bilgi: S },
    sonuc: 'Masadakilerden biri doçentlik yıllarından bir öğrenciydi. Hasan adını ilk denemede söyledi; öğrenci kızardı.',
  }),
  ...yemegeGit({
    id: 'ilk',
    metin: 'İlk maddeyi sen aç',
    etki: { iz: { hirs: 1 }, bayrak: ['sabanci.ilk_soz'], bilgi: S },
    sonuc: 'Hasan ilk maddeyi açtı, kapanış saatini de söyledi. Rektör saatine baktı; toplantı o saatte bitti.',
  }),
  {
    id: 'gundem',
    metin: 'Gündemi bir gün önce dağıt',
    etki: { bayrak: ['sabanci.yerel_gundem'] },
    sonuc: 'Sonraki toplantının gündemi bir gün önce e-postayla gitti. Herkes okuyarak geldi; kampüste bir ilk.',
    sonraki: 'sabanci.bagisci_yemegi',
  },
];

/**
 * K2: Demirsoy tanışma (her seçenek `mutevelli` etkisi taşır). Bağış seçeneği `docentlik.patent_geliri`,
 * burs seçeneği `odtu.vakif_bursu` sayfa varyantını sonuca taşır. Sohbet koşulsuzdur ve Kemal'in tabanına gider.
 */
const yemekSecenekleri: Secenek[] = [
  ...kemaleGit({
    id: 'bagis',
    metin: 'Laboratuvar için bağış iste',
    kosul: { bayrakYok: ['docentlik.patent_geliri'] },
    etki: { iz: { hirs: 1 }, tanidik: { mutevelli: 1 }, bayrak: ['sabanci.bagis_laboratuvar'], bilgi: S },
    sonuc: 'Tarık Bey defterini açtı, bir rakam yazdı, altını çizdi. "Laboratuvar olur," dedi. "Defteri de olur."',
  }),
  ...kemaleGit({
    id: 'bagis_patent',
    metin: 'Laboratuvar için bağış iste',
    kosul: { bayrak: ['docentlik.patent_geliri'] },
    etki: { iz: { hirs: 1 }, tanidik: { mutevelli: 1 }, bayrak: ['sabanci.bagis_laboratuvar'], bilgi: S },
    sonuc: 'Tarık Bey patenti duymuştu: "Patentli hoca bağışı boşa harcamaz." Defterine bir rakam yazdı, altını çizdi.',
  }),
  {
    id: 'sohbet',
    metin: 'Sohbet et, kartını al',
    etki: { iz: { cevre: 1 }, tanidik: { mutevelli: 1 }, bilgi: S },
    sonuc: 'Sohbet refrakter tuğladan Boğaz akıntısına uzandı. Tarık Bey kartını verdi; arkasına cep numarasını yazmıştı.',
    sonraki: 'sabanci.kemal',
  },
  ...kemaleGit({
    id: 'burs',
    metin: 'Bağışı bursa yönlendir',
    kosul: { bayrakYok: ['odtu.vakif_bursu'] },
    etki: { tanidik: { mutevelli: 0 }, bayrak: ['sabanci.bagis_burs'] },
    sonuc: 'Tarık Bey defterine "burs" yazdı. Bir rakamı bir satırdan öbürüne taşımak, onun defterinde de mümkündü.',
  }),
  ...kemaleGit({
    id: 'burs_vakif',
    metin: 'Bağışı bursa yönlendir',
    kosul: { bayrak: ['odtu.vakif_bursu'] },
    etki: { tanidik: { mutevelli: 0 }, bayrak: ['sabanci.bagis_burs'] },
    sonuc: 'Porsuk Eğitim Vakfı da masadaydı; temsilcisi eski bursiyerini tanıdı. Tarık Bey defterine "burs" yazdı, altını çizdi.',
  }),
];

/** Kemal'in sıcak dönüşü: proje seçeneği `odtu.kemal_onerildi` sayfa varyantını sonuca taşır. */
const kemalSicakSecenekleri: Secenek[] = [
  {
    id: 'proje',
    metin: 'Ortak sanayi projesi kur',
    kosul: { bayrakYok: ['odtu.kemal_onerildi'] },
    etki: { tanidik: { labArkadasi: 1, mutevelli: 1 }, bayrak: ['sabanci.kemal_proje'] },
    sonuc: 'Proje bir peçetenin arkasında başladı: Demirsoy fırını, Sabancı laboratuvarı, iki defter. Tarık Bey peçeteyi sakladı.',
    sonraki: 'sabanci.kadro',
  },
  {
    id: 'proje_oneri',
    metin: 'Ortak sanayi projesi kur',
    kosul: { bayrak: ['odtu.kemal_onerildi'] },
    etki: { tanidik: { labArkadasi: 1, mutevelli: 1 }, bayrak: ['sabanci.kemal_proje'] },
    sonuc: '"Bir zamanlar sen beni önermiştin," dedi Kemal. Proje bir peçetenin arkasında başladı; Tarık Bey peçeteyi sakladı.',
    sonraki: 'sabanci.kadro',
  },
  {
    id: 'danis',
    metin: 'Önce üniversiteye danış',
    etki: { tanidik: { labArkadasi: 0 } },
    sonuc: 'Hasan önce üniversiteye danışacağını söyledi. Kemal güldü: "Sen fırını da önce deftere sorardın."',
    sonraki: 'sabanci.kadro',
  },
];

/**
 * KK: kadro ilanı. `kadro.karsilik` (docentlik.isim_eklemece) ve tabanın sayfa varyantları
 * (`docentlik.katki_verdi`, `docentlik.isim_red`) sonuç kopyalarındadır. Sayfa yalnız "bir aday" der; isim eklemece
 * yolunda karanlık ve jüri seçeneklerinin metni Prof. Tunalı'yı seçimden önce adlandırır. Koşulsuz "İlanı açık bırak"
 * her hâlde aynı kalır (karşılık kopyası dördüncü açık seçenek ya da koşulsuz seçeneksiz sahne demekti).
 */
const kadroSecenekleri: Secenek[] = [
  {
    id: 'daralt',
    metin: 'İlanı tek adaya göre daralt',
    kosul: { bayrakYok: ['docentlik.isim_eklemece'] },
    etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['sabanci.kadro_ilani_daraltma'], bilgi: D },
    sonuc: 'İlan tek bir özgeçmişin ölçüsünde yeniden yazıldı. Kimse fark etmedi. Hasan fark etti.',
    sonraki: 'sabanci.cevdet',
  },
  {
    id: 'daralt_karsilik',
    metin: "Tunalı'nın ricasını yerine getir, daralt",
    kosul: { bayrak: ['docentlik.isim_eklemece'] },
    etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['sabanci.kadro_ilani_daraltma'], bilgi: D },
    sonuc: 'Aday Prof. Tunalı\'nın öğrencisiydi; makaledeki ad karşılığını istemişti. İlan daraltıldı, borç kapandı. Hasan kapanmadı.',
    sonraki: 'sabanci.cevdet',
  },
  {
    id: 'acik',
    metin: 'İlanı açık bırak',
    etki: { bayrak: ['sabanci.acik_ilan'] },
    sonuc: 'İlan olduğu gibi çıktı; şartlar kimseyi tarif etmiyordu. Rica edenler "Anlıyorum" dedi, sonra daha az aradı.',
    sonraki: 'sabanci.cevdet',
  },
  {
    id: 'juri_karsilik',
    metin: "Tunalı'ya rağmen ilanı jüriye bırak",
    kosul: { iz: { disiplin: 4 }, bayrak: ['docentlik.isim_eklemece'] },
    etki: { bayrak: ['sabanci.juri_ilan'] },
    sonuc: 'Hasan ilanı jüriye bıraktı. Prof. Tunalı telefonda uzun sustu. Makaledeki ad yerindeydi, borç da.',
    sonraki: 'sabanci.cevdet',
  },
  {
    id: 'juri_katki',
    metin: 'İlanı jüriye bırak',
    kosul: { iz: { disiplin: 4 }, bayrak: ['docentlik.katki_verdi'], bayrakYok: ['docentlik.isim_eklemece'] },
    etki: { bayrak: ['sabanci.juri_ilan'] },
    sonuc: 'İlan jüriye bırakıldı. Prof. Tunalı\'nın öğrencisi de başvurdu; Tunalı aramadı. Hesapları ödeşmişti.',
    sonraki: 'sabanci.cevdet',
  },
  {
    id: 'juri',
    metin: 'İlanı jüriye bırak',
    kosul: { iz: { disiplin: 4 }, bayrakYok: ['docentlik.isim_eklemece', 'docentlik.katki_verdi'] },
    etki: { bayrak: ['sabanci.juri_ilan'] },
    sonuc: 'İlan jüriye bırakıldı; jüri usulü üç sayfa tuttu. Aday da öbür başvurular gibi sıraya girdi.',
    sonraki: 'sabanci.cevdet',
  },
];

/**
 * Cevdet dönüşü (tek sahne): sıcak (≥2) iş önerisi ve Usta Rıza, nötr (0–1) yeğen ricası, soğuk (≤−1)
 * yalnız ilan. Cevdet'in konuştuğu her seçenek `lise.tezgah_hafta_sonu` varsa tezgâhı anar.
 */
function cevdetKopya(x: Taslak, tezgahSonuc: string): Secenek[] {
  return [
    { ...x, kosul: birlestir(x.kosul, { bayrakYok: [TEZGAH] }), sonraki: 'sabanci.whitfield' },
    { ...x, id: `${x.id}_tezgah`, kosul: birlestir(x.kosul, { bayrak: [TEZGAH] }), sonuc: tezgahSonuc, sonraki: 'sabanci.whitfield' },
  ];
}

const cevdetSecenekleri: Secenek[] = [
  ...cevdetKopya(
    {
      id: 'atolye',
      metin: "Cevdet'i ara, kampüs atölyesinde iş öner",
      kosul: { tanidik: { cocukluk: 2 } },
      etki: { tanidik: { cocukluk: 1 }, bayrak: ['sabanci.cevdet_atolye'] },
      sonuc: 'Cevdet "Ben bir şey istemedim ki," dedi. Tuzla\'daki kampüs atölyesine yine de bir usta lazımdı.',
    },
    'Cevdet tezgâhtaki hafta sonlarını andı: "Sen ölçerdin, ben göz kararı tuttururdum." Atölyeye ustayı Hasan önerdi.',
  ),
  ...cevdetKopya(
    {
      id: 'usta',
      metin: "Usta Rıza'yı ziyaret et",
      kosul: { tanidik: { cocukluk: 2 }, bayrak: ['eskisehir.torna_ustasi'] },
      etki: { tanidik: { cocukluk: 1 } },
      sonuc: 'Usta Rıza eski su kovasını gösterdi; kova hâlâ oradaydı. Çay içildi, tezgâh son kez çalıştırıldı.',
    },
    'Usta Rıza, hafta sonları tezgâhı süpüren genci hatırladı. Kovanın yanında çay içildi; tezgâh son kez çalıştı.',
  ),
  ...cevdetKopya(
    {
      id: 'yol',
      metin: "Cevdet'i ara, yeğeni için başvuru yolunu anlat",
      kosul: { tanidik: { cocukluk: 0 }, tanidikEnCok: { cocukluk: 1 } },
      etki: { bayrak: ['sabanci.yegen_yol'] },
      sonuc: 'Cevdet yeğenine iş sordu. Hasan başvuru yolunu tarih tarih anlattı; Cevdet hepsini bir fatura arkasına yazdı.',
    },
    'Cevdet "Sen de tezgâhta çalışmıştın," dedi, yeğenini sordu. Hasan başvuru yolunu anlattı; fatura arkasına yazıldı.',
  ),
  ...cevdetKopya(
    {
      id: 'telefon',
      metin: "Cevdet'i ara, yeğeni için bir telefon et",
      kosul: { tanidik: { cocukluk: 0 }, tanidikEnCok: { cocukluk: 1 } },
      etki: { tanidik: { cocukluk: 1 }, bayrak: ['sabanci.yegen_telefon'] },
      sonuc: 'Cevdet yeğenine iş sordu. Hasan bir telefon etti; yeğen ertesi hafta başladı. Telefon kısa sürdü.',
    },
    'Cevdet tezgâhtaki hafta sonlarını andı, yeğenini sordu. Hasan bir telefon etti; yeğen ertesi hafta başladı.',
  ),
  {
    id: 'numara',
    metin: 'İlandaki numarayı ara',
    kosul: { tanidikEnCok: { cocukluk: -1 }, bayrakYok: [TEZGAH] },
    etki: { tanidik: { cocukluk: 0 } },
    sonuc: "Telefonu bir çırak açtı. Cevdet Bey'in dükkânda olmadığını söyledi; not almayı da unuttu.",
    sonraki: 'sabanci.whitfield',
  },
  {
    id: 'numara_tezgah',
    metin: 'İlandaki numarayı ara',
    kosul: { tanidikEnCok: { cocukluk: -1 }, bayrak: [TEZGAH] },
    etki: { tanidik: { cocukluk: 0 } },
    sonuc: 'Telefonu bir çırak açtı. Cevdet Bey yoktu; "hafta sonları tezgâhta çalışan okumuş abi"yi yalnız ondan duymuştu.',
    sonraki: 'sabanci.whitfield',
  },
  {
    id: 'kes',
    metin: 'İlanı kes, defterin arasına koy',
    sonuc: 'İlan defterin arasına, eski fişlerin yanına girdi. Tezgâhın sesi kâğıttan bile duyuldu; defter Eskişehir\'i orada saklardı.',
    sonraki: 'sabanci.whitfield',
  },
];

/**
 * Whitfield dönüşü (tek sahne): sıcak (≥2) ortak program, `.ag` (newcastle.konferans_ag) Birmingham selamı,
 * nötr (0–1) kısa e-posta, soğuk (≤−1) cevapsız e-posta. Koşulsuz seçenek bütün hâllerde doğrudur.
 */
const whitfieldSecenekleri: Secenek[] = [
  {
    id: 'imza',
    metin: 'Ortak programı imzala',
    kosul: { tanidik: { danisman: 2 } },
    etki: { bayrak: ['sabanci.newcastle_ortaklik'] },
    sonuc: 'Prof. Whitfield ortak bir doktora programı öneriyordu. İmza ertesi sabah atıldı; çay sütlüydü.',
    sonraki: 'sabanci.hazirlik',
  },
  {
    id: 'senato',
    metin: 'Senatoya götür',
    kosul: { tanidik: { danisman: 2 } },
    etki: { bayrak: ['sabanci.newcastle_ortaklik', 'sabanci.yerel_senato'] },
    sonuc: 'Whitfield\'in önerisi senato gündemine girdi, üç toplantı sonra kabulle çıktı. Whitfield "Splendid," diye yazdı.',
    sonraki: 'sabanci.hazirlik',
  },
  {
    id: 'ag',
    metin: 'Birmingham salonundan gelen selamı yanıtla',
    kosul: { bayrak: [AG], tanidikEnCok: { danisman: 1 } },
    sonuc: '"Dear Hasan, how is Istanbul?" Altta bir not vardı: Birmingham\'daki salondan biri de selam söylüyordu.',
    sonraki: 'sabanci.hazirlik',
  },
  {
    id: 'cevap',
    metin: 'Kısa e-postaya uzun bir cevap yaz',
    kosul: { tanidik: { danisman: 0 }, tanidikEnCok: { danisman: 1 }, bayrakYok: [AG] },
    sonuc: '"Dear Hasan, how is Istanbul?" E-posta tek satırdı; Hasan\'ın cevabı iki sayfa tuttu.',
    sonraki: 'sabanci.hazirlik',
  },
  {
    id: 'yaz',
    metin: 'Eski danışmanına bir e-posta yaz',
    kosul: { tanidikEnCok: { danisman: -1 }, bayrakYok: [AG] },
    sonuc: 'E-posta gitti, cevap gelmedi. Gelen kutusu Newcastle konusunda ketumdu.',
    sonraki: 'sabanci.hazirlik',
  },
  {
    id: 'cay',
    metin: 'Heyete çayın sütlüsünü anlat',
    sonuc: 'Hasan sütün çaydan sonra konduğunu anlattı. Heyet başını salladı; garson yine anlamadı.',
    sonraki: 'sabanci.hazirlik',
  },
];

export const SABANCI: BolumHikaye = {
  bolum: 'sabanci',
  giris: 'sabanci.giris',
  kapanis: [
    'sabanci.kapanis_golge',
    'sabanci.kapanis_demirsoy',
    'sabanci.kapanis_kriz',
    'sabanci.kapanis_cevre',
    'sabanci.kapanis_hirs',
    'sabanci.kapanis_varsayilan',
  ],
  sahneler: [
    /* ------------------------------------------------------------ Giriş */
    {
      id: 'sabanci.giris',
      sayfalar: [
        'İstanbul, Tuzla. Kampüs yenidir; camların üstünde hâlâ fabrika etiketleri vardır ve deniz her pencereden görünür.',
        'İlk yöneticilik görevi: rektör yardımcılığı. Laboratuvar yerine toplantı odası, deney yerine gündem maddesi. Defter aynı defterdir; yalnız başlıklar değişir.',
        'Odada bir masa, bir bilgisayar ve henüz boş bir gelen kutusu vardır. Cep telefonu ilk gün üç kez çalar; üçü de yanlış numaradır.',
      ],
      secenekler: [
        {
          id: 'gundem',
          metin: 'Defterde yeni bir sayfa aç',
          sonuc: 'Defterin yeni sayfasına tek kelime yazıldı: "Gündem." Altı, deney sayfalarından daha hızlı doldu.',
          sonraki: 'sabanci.ilk_toplanti',
        },
        {
          id: 'tekrar',
          metin: 'Denize bir kez daha bak',
          kosul: { hayatEnAz: 2 },
          sonuc: 'Deniz yine güzeldi. Hasan "yine" kelimesine takıldı; nedenini deftere yazamadı.',
          sonraki: 'sabanci.ilk_toplanti',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 1: ilk toplantı (K1) */
    {
      id: 'sabanci.ilk_toplanti',
      kisi: 'rektor',
      sayfalar: [
        'Cam toplantı odasında on iki sandalye, on iki su bardağı ve tek bir gündem vardır. Kurucu Rektör başköşededir; konuşmadan önce bardağını hizalar.',
        '"Toplantıyı siz yönetin," der ve arkasına yaslanır. Masadakilerin yarısı Hasan\'ı tanımaz; öbür yarısı tanıdığını belli etmez. Projeksiyon ısınmaktadır.',
      ],
      secenekler: toplantiSecenekleri,
    },

    /* ------------------------------------------------------------ Beat 2: bağışçı yemeği (K2, Demirsoy tanışma) */
    {
      id: 'sabanci.bagisci_yemegi',
      kisi: 'mutevelli',
      ruh: 'saskin',
      sayfalar: [
        'Bağışçı yemeği Boğaz\'a bakan bir salondadır. Masalarda isim kartları, kartlarda unvanlar; Hasan\'ın kartındaki unvan, adından uzundur.',
        'Yan sandalyede ipek kravatlı, yakasında küçük bir seramik rozet taşıyan biri oturur. Demirsoy Seramik ve Refrakter\'in sahibidir. "Her bağışın bir defteri vardır," der; defteri cebindedir.',
      ],
      secenekler: yemekSecenekleri,
    },
    {
      id: 'sabanci.bagisci_yemegi.newcastle',
      kisi: 'mutevelli',
      ruh: 'saskin',
      sayfalar: [
        'Bağışçı yemeği Boğaz\'a bakan bir salondadır. Yan sandalyedeki adamın yakasında küçük bir seramik rozet vardır; kartında "Demirsoy Seramik ve Refrakter" yazar.',
        '"Tyneside\'la çalışmışsınız; biz de onlarla çalışıyoruz." Refrakter dünyasının küçük olduğunu söyler. "Her bağışın bir defteri vardır," diye ekler; defteri cebindedir.',
      ],
      secenekler: yemekSecenekleri,
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Kemal */
    {
      id: 'sabanci.kemal.kus',
      kisi: 'labArkadasi',
      ruh: 'yorgun',
      sayfalar: [
        'Tatlıdan önce Tarık Bey Ar-Ge müdürünü tanıştırmak ister: Kemal Ertan. Bıyıkları kırlaşmıştır; kalem hâlâ kulağındadır.',
        'Kemal elini uzatır ama sıkmaz, yalnız değdirir. "Defterimi hâlâ saklıyorum," der ve tabağına döner. Tatlı gelir; konuşma gelmez.',
      ],
      sonraki: 'sabanci.kadro',
    },
    {
      id: 'sabanci.kemal.sicak',
      kisi: 'labArkadasi',
      ruh: 'mutlu',
      sayfalar: [
        'Tarık Bey Ar-Ge müdürünü tanıştırmak üzereyken müdür kendini tanıtır: "Tanışıyoruz." Kemal Ertan\'dır; bıyıkları kırlaşmış, kalem hâlâ kulağında.',
        '"Seni patronuma ben önerdim. Bağış lazımsa doğru adam, dedim." Tarık Bey ikisine bakar ve hesap yapan biri gibi gülümser.',
      ],
      secenekler: kemalSicakSecenekleri,
    },
    {
      id: 'sabanci.kemal',
      kisi: 'labArkadasi',
      sayfalar: [
        'Yemekten sonra davetli listesi masaya bırakılır. Demirsoy\'un satırındaki bir isim Hasan\'ın gözüne takılır: "Kemal Ertan, Ar-Ge Müdürü."',
        'İsmin karşısındaki sandalye bütün akşam boş kalır. Garson tabağı iki kez getirir, iki kez geri götürür. Listede ODTÜ yazmaz; Hasan yine de tanır.',
      ],
      sonraki: 'sabanci.kadro',
    },

    /* ------------------------------------------------------------ Beat 3: kadro ilanı (KK) */
    {
      id: 'sabanci.kadro',
      sayfalar: [
        'Fakülteye bir öğretim üyesi kadrosu açılacaktır. İlan taslağı Hasan\'ın masasına gelir; şartlar, daha yazılmadan, bir adaya göre konuşulmaktadır.',
        'Adayı herkes tanır, kimse adını yazmaz. Taslağın şartlar satırı boştur; oraya yazılacak her kelime, başvuracak kişi sayısını değiştirir.',
      ],
      secenekler: kadroSecenekleri,
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Cevdet */
    {
      id: 'sabanci.cevdet',
      kisi: 'cocukluk',
      sayfalar: [
        'Bir sabah gazetenin ilan sayfasında küçük bir kutu durur: "Tokgöz Torna: kapanış indirimi." Adres Eskişehir, sanayi sitesidir.',
        'Hasan ilanı iki kez okur. Usta Rıza\'nın tezgâhı, Cevdet\'in iş tulumu, metalin suda soğuyuşu; hepsi tek satıra sığmıştır. Telefon masanın üstündedir.',
      ],
      secenekler: cevdetSecenekleri,
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Whitfield */
    {
      id: 'sabanci.whitfield',
      kisi: 'danisman',
      sayfalar: [
        'Kampüse İngiltere\'den bir üniversite heyeti gelir; ortak program olasılıklarını konuşmak ister. Öğle yemeğinde Hasan çayını sütlü ister; kimse anlamaz, garson iki kez sorar.',
        'Heyet Newcastle\'ı sorar. Hasan\'ın İngilizcesi hâlâ biraz Tyne kıyısındadır. Akşam gelen kutusu açılır; Newcastle uzantılı adresler yıllar içinde ya çoğalmış ya kaybolmuştur.',
      ],
      secenekler: whitfieldSecenekleri,
    },

    /* ------------------------------------------------------------ Beat 4: hazırlık (K3) ve kriz */
    {
      id: 'sabanci.hazirlik',
      sayfalar: [
        'Akşamüstü Rektörlükten not gelir: yarın sabah sekizde kriz toplantısı. Konu henüz belli değildir; kriz de zaten buradan anlaşılır.',
        'Kampüste yurtlar, laboratuvarlar, bir kantin ve bir senato vardır; hepsi kriz çıkarabilir. Akşam uzundur.',
      ],
      secenekler: [
        {
          id: 'senaryo',
          metin: 'Kriz senaryolarını önceden yaz',
          etki: { iz: { disiplin: 1 }, bayrak: ['sabanci.hazirlik'], bilgi: S },
          sonuc: 'Altı senaryo yazıldı, her birinin altına ilk üç adım. Yangın en üstteydi; tost en altta.',
          sonraki: 'sabanci.kriz',
        },
        {
          id: 'kurs',
          metin: 'Akşam yönetim kursuna git',
          etki: { iz: { merak: 1 }, bayrak: ['sabanci.yonetim_kursu'], bilgi: S },
          sonuc: 'Kursta kriz yönetimi bir Excel tablosuyla anlatıldı. Hasan tabloya bir sütun ekledi: "Ölçüm."',
          sonraki: 'sabanci.kriz',
        },
        {
          id: 'sus',
          metin: 'Rektörün yanında otur, sus, izle',
          etki: { bayrak: ['sabanci.susmayi_ogrendi'] },
          sonuc: 'Akşam toplantısında Rektör iki saat konuşmadı; Hasan da. İkisi de epey şey öğrendi.',
          sonraki: 'sabanci.kriz',
        },
      ],
    },
    {
      id: 'sabanci.kriz',
      sayfalar: [
        'Sabah sekiz, cam toplantı odası. Masada altı gündem maddesi vardır ve her biri ilk sırada konuşulmak ister.',
        'Hangisinin önce konuşulacağına Hasan karar verecektir. Gece senaryo yazanın elinde hazır bir sıra vardır; yazmayanın elinde yalnız kahve.',
      ],
      sinav: {
        id: 'sabanci.kriz',
        tur: 'sirala',
        parametre: { set: 'g4', sure: 45 },
        sonraki: { parlak: 'sabanci.kriz_parlak', yeterli: 'sabanci.kriz_yeterli', zayif: 'sabanci.kriz_zayif' },
      },
    },
    {
      id: 'sabanci.kriz_parlak',
      kisi: 'rektor',
      ruh: 'gururlu',
      sayfalar: [
        'Toplantı bir saatte biter. Alarm tatbikat çıkar, su akşamdan önce gelir, haber düzeltilir, tost zammı masaya bile gelmeden ertelenir.',
        'Toplantı sonunda Rektör tek cümle kurar: "İyi sustunuz." Ertesi gün gazeteler arar; bir açıklama beklenmektedir.',
      ],
      secenekler: [
        {
          id: 'ekip',
          metin: 'Övgüyü ekibe ver',
          etki: { bayrak: ['sabanci.ekibe_verdi'] },
          sonuc: 'Hasan övgüyü ekibe verdi; her biri adıyla anıldı. Rektör bunu da tutanağa geçirtti.',
          sonraki: 'sabanci.ankara_telefonu',
        },
        {
          id: 'basin',
          metin: 'Basına açıklamayı sen yap',
          etki: { bayrak: ['sabanci.basin'] },
          sonuc: 'Açıklamayı Hasan yaptı. Ertesi gün gazetede küçük bir fotoğraf çıktı; altındaki unvan yine adından uzundu.',
          sonraki: 'sabanci.ankara_telefonu',
        },
      ],
    },
    {
      id: 'sabanci.kriz_yeterli',
      sayfalar: [
        'Kriz çözülür. Alarm tatbikat çıkar, su akşam gelir, haber ertesi gün düzeltilir; mezuniyet çadırı yine tartışmalıdır.',
        'Tost zammı ertesi haftaya kalır. Tutanak düzgündür; okuyan kimse heyecanlanmaz.',
      ],
      sonraki: 'sabanci.ankara_telefonu',
    },
    {
      id: 'sabanci.kriz_zayif',
      ruh: 'yorgun',
      sayfalar: [
        'Sıra tutmaz; bazı maddeler geç konuşulur, bazıları hiç. Sonradan anlaşılır: yangın alarmı tatbikatmış; tost zammı gerçekmiş.',
        'Öğle arasında öğrenciler kantinde oturma eylemi başlatır. Masalarda kitap yerine tost tabakları vardır; tabaklar boştur.',
      ],
      secenekler: [
        {
          id: 'kantin',
          metin: 'Öğrencilerle kantinde otur',
          kosul: { bayrakYok: ['odtu.kantin_isi'] },
          etki: { bayrak: ['sabanci.kantin_oturumu'] },
          sonuc: 'Hasan bir tost aldı, eski fiyatından ödemeye çalıştı. Kasiyer kabul etmedi; öğrenciler alkışladı.',
          sonraki: 'sabanci.ankara_telefonu',
        },
        {
          id: 'kantin_is',
          metin: 'Öğrencilerle kantinde otur',
          kosul: { bayrak: ['odtu.kantin_isi'] },
          etki: { bayrak: ['sabanci.kantin_oturumu'] },
          sonuc: 'Hasan tost makinesinin ısınma eğrisini anlattı. Kantin tarafını biliyordu; eylem tadımla bitti.',
          sonraki: 'sabanci.ankara_telefonu',
        },
        {
          id: 'yazili',
          metin: 'Yazılı açıklama yap',
          sonuc: 'Açıklama üç paragraf tuttu ve zammı "değerlendirmeye aldı". Kantin okudu, tostu pişirmeye devam etti.',
          sonraki: 'sabanci.ankara_telefonu',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 5: Ankara'dan telefon */
    {
      id: 'sabanci.ankara_telefonu',
      sayfalar: [
        'Görev süresinin son aylarında masadaki telefon çalar. Arayan Ankara\'dır; kim olduğu söylenmez, söylenmesine gerek de yoktur.',
        'Konuşma kısa, anlamı uzundur: Yükseköğretim Kurulu\'nda bir görev. Hasan ahizeyi kulağından biraz uzaklaştırır; sanki teklife uzaktan bakmak ister.',
      ],
      secenekler: [
        {
          id: 'evet',
          metin: 'Hemen evet de',
          etki: { bayrak: ['sabanci.hemen_evet'] },
          sonuc: 'Hasan "Evet," dedi. Hat bir saniye sustu; Ankara bu kadar hızlı bir evete alışık değildi.',
          sonraki: KAPANIS,
        },
        {
          id: 'gece',
          metin: 'Bir gece düşün',
          etki: { bayrak: ['sabanci.bir_gece'] },
          sonuc: 'Hasan bir gece istedi. Defterde iki sütun açıldı; sabaha ikisi de doldu, cevap yine de evetti.',
          sonraki: KAPANIS,
        },
        {
          id: 'rektor',
          metin: 'Önce Rektöre danış',
          etki: { bayrak: ['sabanci.rektore_danisti'] },
          sonuc: 'Rektör dinledi, uzun sustu, sonra "Gidin," dedi. Bu, onun en uzun cümlelerinden biriydi.',
          sonraki: KAPANIS,
        },
      ],
    },

    /* ------------------------------------------------------------ Kapanışlar (ilk uyan) */
    {
      id: 'sabanci.kapanis_golge',
      kosul: { bayrak: ['sabanci.kadro_ilani_daraltma'] },
      ruh: 'yorgun',
      sayfalar: [
        'Görev süresi biter. Dosyalar kutulara girer; kadro ilanının dosyası en incesidir, içinde tek bir başvuru vardır.',
        'İlan tek başvuruyla sonuçlandı. Verimlilik raporunda bu bir başarı olarak geçti.',
      ],
      cikis: true,
    },
    {
      id: 'sabanci.kapanis_demirsoy',
      kosul: { bayrak: ['sabanci.bagis_laboratuvar'], tanidik: { mutevelli: 2 } },
      kisi: 'mutevelli',
      ruh: 'gururlu',
      sayfalar: [
        'Yeni laboratuvarın kapısına pirinç bir tabela asılır. Tarık Bey ölçüleri bizzat onaylar; harflerin yüksekliğini bile.',
        'Kurdele Kemal\'le birlikte kesildi. Tarık Bey o günü deftere yazdı; defteri Hasan\'ınkinden düzenliydi.',
      ],
      cikis: true,
    },
    {
      id: 'sabanci.kapanis_kriz',
      kosul: { kademe: { sinav: 'sabanci.kriz', kademe: ['parlak'] } },
      ruh: 'gururlu',
      sayfalar: [
        'Görev süresi biter. Gündem maddeleri de bazen çatlıyor; Hasan bu konuda tecrübelidir.',
        'Kriz toplantısının tutanağı fakültelerde örnek diye dolaştı. Kimse sıradan şikâyet etmedi; tost bile.',
      ],
      cikis: true,
    },
    {
      id: 'sabanci.kapanis_cevre',
      kosul: { iz: { cevre: 5 } },
      ruh: 'mutlu',
      sayfalar: [
        'Tuzla\'da veda yemeği verilir. Davetli listesi iki kez uzar; garsonlar masayı iki kez uzatır, üçüncüsüne de hazırdır.',
        'Hasan herkesi adıyla uğurladı. Ankara\'ya bir defter dolusu telefon numarası gitti.',
      ],
      cikis: true,
    },
    {
      id: 'sabanci.kapanis_hirs',
      kosul: { iz: { hirs: 5 } },
      sayfalar: [
        'Atama yazısı daha imzalanmadan dosya hazırlanır: özgeçmiş, projeler, bağış tutanakları, gazete kupürleri.',
        'Ankara\'ya giden dosya, Hasan\'dan önce oraya vardı. Dosya da sahibi gibi erken kalkmıştı.',
      ],
      cikis: true,
    },
    {
      id: 'sabanci.kapanis_varsayilan',
      sayfalar: [
        'Tuzla\'da son gün. Cam toplantı odası boşaltılır; gündem klasörleri kutulara, kutular arşive gider. Deniz yerinde kalır.',
        'Görev süresi doldu. Ankara\'dan gelen telefonun anlamı, bavulun ağırlığında belli oldu.',
      ],
      cikis: true,
    },
  ],
};
