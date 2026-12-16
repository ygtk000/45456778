/**
 * Yurda dönüş, 1990'lar: ders, proje, yayın aynı anda; Ferit; hakem raporu; isim eklemece; profesörlük kadrosu.
 * Kurumun adı verilmez (defter 1.7). Harita: hikâye defteri 5.5; bayraklar 3.5 (okunanlar 3.1–3.4); iz kapıları 4.2;
 * sınav 4.4; Bilgi 7.3.
 *
 * Yapı (her yol 12 sahne, giriş ve kapanış dahil):
 *   giris (Nevzat Bey'in emeklilik daveti burada) -> ilk_ders (K1) -> ferit (K2, Ferit tanışma) -> kemal (Kemal dönüşü)
 *   -> isim (KK) -> dosya -> hazirlik (K3) -> hakem (eşleştirme) -> hakem_parlak | hakem_yeterli | hakem_zayif
 *   (her birinde hakemin Ferit olduğu ortaya çıkar) -> bayram (Cevdet dönüşü) -> profesorluk -> kapanış (ilk uyan).
 *
 * Defterdeki iskelet bir yolda 15 sahne ediyordu (doğrulayıcının sınırı 12). Karar R13 kalıbıyla (ODTÜ ve Newcastle
 * gibi) şöyle yazıldı:
 * - `nevzat_emekli` (yalnız ogretmen ≥2'de görülür; §2.2) ayrı adım değil, girişte ogretmen ≥2 ile açılan iki
 *   seçenektir (tören / çiçek). Girişin öteki koşullu yuvası `giris.gec` (B:newcastle.major_duzeltme) ve ikinci
 *   hayat seçeneğidir (`ilk_ders.tekrar` anı); bunlar ogretmen ≤1 iken açılır (en çok üç seçenek).
 * - `kemal.odev` / `.ortak` / `.ortak2` / taban tek sahnedir: sayfa Kemal'in dergideki adını anlatır, hal birbirini
 *   dışlayan koşullu seçeneklerdir. Doğrulayıcı koşulsuz bir seçenek istediği için "Dergiyi kapat" herkese açıktır.
 * - `dosya.patent` ayrı sahne değil, `dosya`da newcastle.sanayi_ortagi ile açılan iki seçenektir; taban sayfa
 *   varyantları (ortak makale, ölçüm tekrarı, bağımsızlık) tek bir koşullu seçenek yuvasının sonuç cümleleridir.
 *   Bilinen sapma: doğrulayıcının istediği koşulsuz "dizin" seçeneği yüzünden sanayi ortağı olan oyuncu patenti
 *   atlayabilir (docentlik.patent_geliri hiç kurulmaz); defterde patent anı zorunluydu.
 * - `hakem_ortaya` (.sicak / taban) üç kademe sahnesindeki seçeneklerdir; veda kademeye değil ilişkiye bağlıdır
 *   (rakip ≥1 ise teşekkür ve takas açılır). `ikinci_dosya` zayıf kademe sahnesinin ikinci sayfasıdır; defterin
 *   zayıf koldaki iki yerel seçeneği ("tek tek uygula", "hakemi bul") yerine ortaya çıkış seçenekleri gelir.
 * - `bayram.ansiklopedi` / `.sicak` / nötr / taban ve `profesorluk.cekisme` / `.ortak` / taban: tek sahne, koşullu
 *   seçenekler. Sahne içi sayfa varyantları (ilk_ders, ferit, kemal, hazirlik, sınavın ilk sayfası, hakem_parlak)
 *   aynı seçeneğin birbirini dışlayan kopyalarıyla sonuç cümlesine taşındı.
 *
 * Kaybolan sayfa varyantları (bilinen sapmalar):
 * - hazırlık: ferit_not ve newcastle.verilen_konu birlikteyse yalnız ferit_not sonucu görülür; ikisi de yalnız
 *   "taslak" seçilirse görülür (sayfa değil, sonuç cümlesi).
 * - hakem_parlak: newcastle.aykiri_bolum övgüsü yalnız rakip ≥1 iken teşekkür seçeneğinin sonucunda görülür.
 * - giriş: `gec` (newcastle.major_duzeltme) ve ikinci hayat anı yalnız ogretmen ≤1 iken açılır; Nevzat'ı sıcak
 *   bırakan oyuncu giriş yuvalarını törene/çiçeğe verir (Kosul'da hayatEnCok olmadığından kopya yazılamadı).
 * - Kemal: koşulsuz "Dergiyi kapat" Kemal'in itiraf/inkâr ya da makale anını atlatabilir; sonucu bu yüzden
 *   iki durumda da doğru olan bir ertelemedir.
 *
 * Sınav kademesi bölüme özeldir (`docentlikHakemKademe`, R23): bütün eleştiriler eşleşirse parlak, en az dördü
 * yeterli, üç ve altı zayıf (6'da 6 / 7'de 7 parlak; 4–5 / 4–6 yeterli).
 *
 * Sınav: `newcastle.veri_temizligi` varsa hakem raporuna yedinci eleştiri ("Ham veri eksik") eklenir
 * (`docentlikHakemUyarla`, src/engine/sinavAni.ts).
 *
 * Bilgi (defter 7.4): sahne taşı, sınav ve kapanış ödülünü motor öder (`BILGI_ODUL.docentlik`).
 * Seçeneklerde yalnız iz kapısı ($S) ve karanlık seçenek ($D) Bilgi taşır.
 */
import { BILGI_ODUL } from './bilgiOdul';
import type { BolumHikaye, Etki, Kosul, Secenek } from './tipler';

const S = BILGI_ODUL.docentlik.iz;
const D = BILGI_ODUL.docentlik.karanlik;

const KAPANIS = 'docentlik.kapanis_golge';

/** İki koşulu birleştirir (diziler eklenir, tanıdık sınırları birleşir). */
function ve(a: Kosul, b: Kosul): Kosul {
  const k: Kosul = { ...a, ...b };
  const dizi = (x?: string[], y?: string[]) => (x || y ? [...(x ?? []), ...(y ?? [])] : undefined);
  const bayrak = dizi(a.bayrak, b.bayrak);
  const bayrakYok = dizi(a.bayrakYok, b.bayrakYok);
  if (bayrak) k.bayrak = bayrak;
  if (bayrakYok) k.bayrakYok = bayrakYok;
  if (a.tanidik || b.tanidik) k.tanidik = { ...a.tanidik, ...b.tanidik };
  if (a.tanidikEnCok || b.tanidikEnCok) k.tanidikEnCok = { ...a.tanidikEnCok, ...b.tanidikEnCok };
  return k;
}

/** Bir seçeneğin birbirini dışlayan kopyaları: aynı metin ve etki, koşula göre değişen sonuç cümlesi. */
function kopyalar(
  id: string, metin: string, etki: Etki | undefined, sonraki: string, varyant: { ek: string; kosul: Kosul; sonuc: string }[],
): Secenek[] {
  return varyant.map((v) => ({ id: v.ek ? `${id}_${v.ek}` : id, metin, kosul: v.kosul, etki, sonuc: v.sonuc, sonraki }));
}

/* ------------------------------------------------------------ Kemal'in halleri (defter 5.5, 4–7) */

/** Ödev ortaklığı sorusu: defter alındı, Newcastle'da itiraf edilmedi. */
const ODEV: Kosul = { bayrak: ['odtu.odev_ortakligi'], bayrakYok: ['newcastle.itiraf'] };
/** ODEV değil: iki kopya (defter hiç alınmadı / Newcastle'da itiraf edildi). */
const ODEV_DEGIL: Kosul[] = [{ bayrakYok: ['odtu.odev_ortakligi'] }, { bayrak: ['newcastle.itiraf'] }];
const KEMAL_SICAK: Kosul = { tanidik: { labArkadasi: 2 } };

/** Ortak makale hali: (sonuç eki, koşul). `.ortak` (ortak bildiri) önce, `.ortak2` (ortak proje) sonra. */
const ORTAK: { ek: string; tur: 'bildiri' | 'proje' | 'firin'; kosul: Kosul }[] = [
  { ek: 'bildiri', tur: 'bildiri', kosul: ve(KEMAL_SICAK, ve({ bayrak: ['odtu.ortak_bildiri'] }, ODEV_DEGIL[0])) },
  { ek: 'bildiri_itiraf', tur: 'bildiri', kosul: ve(KEMAL_SICAK, ve({ bayrak: ['odtu.ortak_bildiri'] }, ODEV_DEGIL[1])) },
  { ek: 'proje', tur: 'proje', kosul: ve(KEMAL_SICAK, { bayrak: ['odtu.ortak_proje'], bayrakYok: ['odtu.ortak_bildiri', 'odtu.firin_paylasim'] }) },
  { ek: 'firin', tur: 'firin', kosul: ve(KEMAL_SICAK, { bayrak: ['odtu.ortak_proje', 'odtu.firin_paylasim'], bayrakYok: ['odtu.ortak_bildiri'] }) },
];
const KABUL_SONUC = {
  bildiri: 'Fabrikanın fırın verisi ve ilk bildirinin iki ismi yeniden yan yana geldi. Ortak makale aynı hafta yazılmaya başlandı.',
  proje: 'Dönem projesindeki gibi iki defter yan yana açıldı: biri düzenli, biri doğru. Bu kez veri sanayidendi.',
  firin: 'Kemal: "Fırın hâlâ sabah yedide açılıyor, bu kez fabrikada." Veri geldi, ortak makale başladı.',
};

const kemalSecenekleri: Secenek[] = [
  ...kopyalar('itiraf', "Defteri soran Kemal'e şimdi itiraf et", { vicdan: 1, tanidik: { labArkadasi: 1 }, bayrak: ['docentlik.gec_itiraf'] }, 'docentlik.isim', [
    {
      ek: '', kosul: ve(ODEV, { bayrakYok: ['newcastle.gecistirdi'] }),
      sonuc: 'Kemal: "Eski bir defter buldum, üç grafiği eksik." Hasan itiraf etti. Kemal uzun sustu, sonra güldü.',
    },
    {
      ek: 'iki', kosul: ve(ODEV, { bayrak: ['newcastle.gecistirdi'] }),
      sonuc: 'Kemal defteri ikinci kez soruyordu. Bu kez Hasan geçiştirmedi, itiraf etti. Kemal uzun sustu, sonra güldü.',
    },
  ]),
  ...kopyalar('inkar', 'Kemal defteri sorunca inkâr et', { tanidik: { labArkadasi: -2 }, bayrak: ['docentlik.kemal_kus'] }, 'docentlik.isim', [
    {
      ek: '', kosul: ve(ODEV, { bayrakYok: ['newcastle.gecistirdi'] }),
      sonuc: 'Kemal: "Eski bir defter buldum." Hasan bilmediğini söyledi. Kemal teşekkür etti, telefonu yavaşça kapattı.',
    },
    {
      ek: 'iki', kosul: ve(ODEV, { bayrak: ['newcastle.gecistirdi'] }),
      sonuc: 'Kemal ikinci kez soruyordu. Hasan ikinci kez bilmediğini söyledi. Kemal bir daha sormadı.',
    },
  ]),
  ...kopyalar('kabul', "Kemal'in ortak makale önerisini kabul et", { tanidik: { labArkadasi: 1 }, bayrak: ['docentlik.kemal_makale'] }, 'docentlik.isim',
    ORTAK.map((o) => ({ ek: o.ek, kosul: o.kosul, sonuc: KABUL_SONUC[o.tur] }))),
  ...kopyalar('zaman', "Kemal'e zamanım yok de", { tanidik: { labArkadasi: -1 } }, 'docentlik.isim',
    ORTAK.map((o) => ({
      ek: o.ek, kosul: o.kosul,
      sonuc: 'Kemal anladı, ya da anlamış gibi yaptı. Fabrikanın fırın verisi başka bir makaleye gitti.',
    }))),
  // Taban sayfa varyantı (B:odtu.tek_isim): Kemal aramaz; makalesindeki atıf o bildiriyi hatırlar.
  ...kopyalar('atif', "Kemal'in makalesini baştan sona oku", undefined, 'docentlik.isim',
    ODEV_DEGIL.map((k, i) => ({
      ek: i ? 'itiraf' : '', kosul: ve({ bayrak: ['odtu.tek_isim'], tanidikEnCok: { labArkadasi: 1 } }, k),
      sonuc: "Bir dipnot ODTÜ'deki ilk bildiriye atıf yapıyordu; atıfta tek isim vardı. Kemal o bildiriyi hâlâ hatırlıyordu.",
    }))),
  {
    id: 'kapat',
    metin: 'Dergiyi kapat, dosyana dön',
    sonuc: "Dergi rafa, Kemal'in adı hafızaya kaldırıldı. Kemal'le konuşulacak ne varsa başka bir akşama kaldı.",
    sonraki: 'docentlik.isim',
  },
];

/* ------------------------------------------------------------ Hakemin ortaya çıkışı (defter 5.5, 16–17) */

const FERIT_ILIK: Kosul = { tanidik: { rakip: 1 } };

/** Üç kademe sahnesinde aynı veda: ilişkiye göre (rakip ≥1 sıcak hal), koşulsuz taban. */
function ortayaSecenekleri(tesekkur: { ek: string; kosul: Kosul; sonuc: string }[]): Secenek[] {
  return [
    ...kopyalar('tesekkur', "Ferit'e raporu için teşekkür et", { tanidik: { rakip: 1 } }, 'docentlik.bayram', tesekkur),
    {
      id: 'takas',
      metin: 'Bir dahaki raporu sen yazarım de',
      kosul: FERIT_ILIK,
      etki: { tanidik: { rakip: 0 }, bayrak: ['docentlik.yerel_takas'] },
      sonuc: 'Ferit ilk kez gülümsedi: "Sert yazın." Takas, yazılı olmayan bir protokol olarak kayda geçti.',
      sonraki: 'docentlik.bayram',
    },
    {
      id: 'kaldir',
      metin: 'Raporu dosyaya kaldır',
      sonuc: 'Ferit: "Rapor kişisel değildi." Hasan raporu dosyaya kaldırdı; dosyada en uzun o kaldı.',
      sonraki: 'docentlik.bayram',
    },
  ];
}
const TESEKKUR_SONUC = 'Hasan rapor için teşekkür etti. Ferit: "Raporu ciddiye aldığınız için asıl ben teşekkür ederim." Koridor bir an törene döndü.';
const ORTAYA_SAYFA = 'Jüri dağılırken koridorda Ferit Kalaycı yaklaşır; çantası her zamanki gibi doludur. İmzasız raporu onun yazdığı, ilk cümlesinden anlaşılır.';

/* ------------------------------------------------------------ Bayram: Cevdet'in halleri (defter 5.5, 18–20) */

/** `bayram.ansiklopedi`: cilt Eskişehir'de iade edilmedi, lisede de edilmedi. */
const ANSIKLOPEDI: Kosul = { bayrak: ['eskisehir.ansiklopedi_iade_yok'], bayrakYok: ['lise.cilt_iade'] };
/** ANSIKLOPEDI değil: iki kopya. */
const ANSIKLOPEDI_DEGIL: Kosul[] = [{ bayrakYok: ['eskisehir.ansiklopedi_iade_yok'] }, { bayrak: ['lise.cilt_iade'] }];

/** Sıcak hal (cocukluk ≥2), maç sayfa varyantıyla: ANSIKLOPEDI değil × lise.mac_gitti var/yok. */
function sicakKopya(id: string, metin: string, etki: Etki, sonuc: string, sonucMac: string): Secenek[] {
  return ANSIKLOPEDI_DEGIL.flatMap((k, i) => [
    { ek: `${i}`, kosul: ve(ve({ tanidik: { cocukluk: 2 } }, k), { bayrakYok: ['lise.mac_gitti'] }), sonuc },
    { ek: `${i}_mac`, kosul: ve(ve({ tanidik: { cocukluk: 2 } }, k), { bayrak: ['lise.mac_gitti'] }), sonuc: sonucMac },
  ]).map((v) => ({ id: `${id}_${v.ek}`, metin, kosul: v.kosul, etki, sonuc: v.sonuc, sonraki: 'docentlik.profesorluk' }));
}

export const DOCENTLIK: BolumHikaye = {
  bolum: 'docentlik',
  giris: 'docentlik.giris',
  kapanis: [
    'docentlik.kapanis_golge',
    'docentlik.kapanis_ferit_dost',
    'docentlik.kapanis_ferit',
    'docentlik.kapanis_hirs',
    'docentlik.kapanis_disiplin',
    'docentlik.kapanis_varsayilan',
  ],
  sahneler: [
    /* ------------------------------------------------------------ Giriş (Nevzat Bey'in emekliliği burada) */
    {
      id: 'docentlik.giris',
      sayfalar: [
        'Yurda dönüş. Ders, proje, yayın: üçü birden ve aynı anda.',
        'Fakülte Hasan\'a bir oda verir. Odada bir masa, bir dolap ve bir faks numarası vardır; masada posta birikmiştir: bir ders programı, bir faks, birkaç zarf.',
        'Doçentlik dosyası daha ilk günden açılır. Dosyanın ağırlığı, akademik ağırlığın ilk somut göstergesi kabul edilir.',
      ],
      secenekler: [
        {
          id: 'kapi',
          metin: 'Kapıya adını yazdır',
          sonuc: 'Tabelaya "Dr. Hasan Mandal" yazıldı. Hasan harflerin aralığını ölçtü; aralık eşitti.',
          sonraki: 'docentlik.ilk_ders',
        },
        {
          id: 'gec',
          metin: 'Geç gelen diplomayı duvara as',
          kosul: { bayrak: ['newcastle.major_duzeltme'], tanidikEnCok: { ogretmen: 1 } },
          sonuc: 'Düzeltmeler bitmiş, yurda üç ay geç dönülmüştü. Diploma duvara asıldı; üç ay çerçeveye sığmadı.',
          sonraki: 'docentlik.ilk_ders',
        },
        {
          id: 'tekrar',
          metin: 'Ders notunun başına bir soru yaz',
          kosul: { hayatEnAz: 2, tanidikEnCok: { ogretmen: 1 } },
          sonuc: 'Hasan notun başına bir soru yazdı ve kalemi bıraktı. Soruyu daha önce bir yerde sormuş gibiydi; nerede, çıkaramadı.',
          sonraki: 'docentlik.ilk_ders',
        },
        {
          id: 'toren',
          metin: "Nevzat Bey'in emeklilik törenine git",
          kosul: { tanidik: { ogretmen: 2 } },
          etki: { tanidik: { ogretmen: 1 }, bayrak: ['docentlik.nevzat_toren'] },
          sonuc: 'Zarflardan biri, el yazısıyla yazılmış bir emeklilik davetiydi. Hasan arka sırada oturdu; Nevzat Bey onu buldu: "Doğru."',
          sonraki: 'docentlik.ilk_ders',
        },
        {
          id: 'cicek',
          metin: 'Emeklilik törenine çiçek gönder',
          kosul: { tanidik: { ogretmen: 2 } },
          etki: { tanidik: { ogretmen: 0 } },
          sonuc: "Zarflardan biri Nevzat Bey'in emeklilik davetiydi. Çiçek gitti, kart gitti; Hasan masada kaldı.",
          sonraki: 'docentlik.ilk_ders',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 1: ilk ders (K1) */
    {
      id: 'docentlik.ilk_ders',
      ruh: 'saskin',
      sayfalar: [
        'Fakültede ilk ders. Kırk öğrenci, bir tepegöz, bir tebeşir vardır; tepegözün ampulü yedektir, yedeğin yedeği yoktur.',
        'Konu seramiklerde kırılma tokluğudur. Ön sıra not alır, arka sıra hocayı tartar. Saat dokuzu iki geçmektedir.',
      ],
      secenekler: [
        ...kopyalar('turet', 'Dersi tahtada türet', { iz: { merak: 1 }, bilgi: S }, 'docentlik.ferit', [
          {
            ek: 'tas', kosul: { bayrak: ['newcastle.sepiyolit'] },
            sonuc: 'Hasan kürsüye bir lületaşı parçası koydu: "Sepiyolit." Türetme Eskişehir\'den başladı; kırk kişi izledi.',
          },
          {
            ek: 'ozel', kosul: { bayrak: ['odtu.ozel_ders'], bayrakYok: ['newcastle.sepiyolit'] },
            sonuc: 'Özel derslerden kalma bir alışkanlıkla anlatım adım adım bölündü. Tahta doldu; kırk defter de.',
          },
          {
            ek: '', kosul: { bayrakYok: ['newcastle.sepiyolit', 'odtu.ozel_ders'] },
            sonuc: 'Formül tahtada sıfırdan türetildi. Tebeşir bitti, soru bitmedi; son on dakika sorulara kaldı.',
          },
        ]),
        {
          id: 'plan',
          metin: 'Ders planını dakika dakika yaz',
          etki: { iz: { disiplin: 1 }, bilgi: S },
          sonuc: 'Plan on beş dakikalık dilimlere bölündü. Ders planlandığı dakikada bitti; zil iki dakika geç çaldı.',
          sonraki: 'docentlik.ferit',
        },
        ...kopyalar('adlar', 'Öğrencilerin adlarını ezberle', { bayrak: ['docentlik.ogrenci_adlari'] }, 'docentlik.ferit', [
          {
            ek: 'sabir', kosul: { bayrak: ['lise.ikinci_sinav'] },
            sonuc: 'İlk ezberlenen ad, arka sıradaki çekingen öğrencininkiydi. Hasan bir yıl geç gelmenin ne demek olduğunu biliyordu.',
          },
          {
            ek: 'gece', kosul: { bayrak: ['odtu.hocaya_sor'], bayrakYok: ['lise.ikinci_sinav'] },
            sonuc: 'Adlar ezberlendi. Gece yarısı biri arayıp "Hocam, fırın boş mu?" diye sordu; Hasan döngüyü tanıdı.',
          },
          {
            ek: '', kosul: { bayrakYok: ['lise.ikinci_sinav', 'odtu.hocaya_sor'] },
            sonuc: 'Kırk adın kırkı da ikinci haftada ezberlendi. Öğrenciler buna şaşırdı; yoklama listesi şaşırmadı.',
          },
        ]),
      ],
    },

    /* ------------------------------------------------------------ Beat 2: Ferit tanışma (K2) */
    {
      id: 'docentlik.ferit',
      kisi: 'rakip',
      ruh: 'saskin',
      sayfalar: [
        "Ankara'da bir malzeme kongresi düzenlenir. Salon yarı doludur, tepegöz sıcaktır; kürsüde Hasan'la aynı yaşta, takım elbisesi bir beden büyük bir konuşmacı vardır.",
        'Ferit Kalaycı seramik tokluğu üzerine sonuçlar sunar. Sonuçlar Hasan\'ınkilere çok yakındır; grafiklerden biri neredeyse aynıdır.',
      ],
      secenekler: [
        ...kopyalar('sorgula', 'Sonuçlarını kürsüde sorgula', { iz: { hirs: 1 }, tanidik: { rakip: -1 }, bayrak: ['docentlik.ferit_cekisme'], bilgi: S }, 'docentlik.kemal', [
          {
            ek: 'birmingham', kosul: { bayrak: ['newcastle.konferans_sunumu'] },
            sonuc: 'Ferit: "Birmingham\'daki sunumunuzu dinlemiştim." Hasan yine de üç soru sordu. Salon sustu, Ferit de.',
          },
          {
            ek: '', kosul: { bayrakYok: ['newcastle.konferans_sunumu'] },
            sonuc: 'Hasan üç soru sordu, üçü de yerindeydi. Ferit cevap verdi; cevapların altında bir alınganlık okundu.',
          },
        ]),
        ...kopyalar('ortak', 'Ortak ölçüm öner', { iz: { cevre: 1 }, tanidik: { rakip: 1 }, bayrak: ['docentlik.ferit_ortak'], bilgi: S }, 'docentlik.kemal', [
          {
            ek: 'konu', kosul: { bayrak: ['newcastle.kendi_konusu'] },
            sonuc: "Konular Newcastle'dan beri o kadar yakındı ki karşılaştırma kaçınılmazdı. Ferit takvimini açtı, Hasan defterini.",
          },
          {
            ek: '', kosul: { bayrakYok: ['newcastle.kendi_konusu'] },
            sonuc: 'Kahve molasında iki numune takası konuşuldu. Ferit önce şüphelendi, sonra takvimini açtı.',
          },
        ]),
        {
          id: 'not',
          metin: 'Sessizce not al',
          etki: { tanidik: { rakip: 0 }, bayrak: ['docentlik.ferit_not'] },
          sonuc: 'Hasan dört itirazı deftere yazdı ve sustu. Ferit bunu fark etmedi; defter etti.',
          sonraki: 'docentlik.kemal',
        },
      ],
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: Kemal */
    {
      id: 'docentlik.kemal',
      kisi: 'labArkadasi',
      sayfalar: [
        "Bölüme Karabük'ten bir sanayi dergisi gelir. İçindekiler sayfasında tanıdık bir ad vardır: Kemal Ertan, bir çelik fabrikasının fırın verisi.",
        "Koridordaki tek telefon akşamları bazen Karabük'ten çalar, bazen hiç çalmaz. Kemal'in defteri ODTÜ'deki gibi dağınık, sayıları yine doğrudur.",
      ],
      secenekler: kemalSecenekleri,
    },

    /* ------------------------------------------------------------ Beat 3: isim eklemece (KK) */
    {
      id: 'docentlik.isim',
      kisi: 'sezai',
      sayfalar: [
        "Prof. Sezai Tunalı kıdemli bir profesördür; nazik konuşur ve hiçbir şeyi unutmaz. Koridorda Hasan'ı durdurur, elinde bir makale taslağı vardır.",
        '"Doçentlik dosyanız ince kalmasın. Bu makaleye adınızı da ekleyelim; katkıyı sonra konuşuruz." Taslakta Hasan\'ın yazdığı tek bir cümle yoktur.',
      ],
      secenekler: [
        {
          id: 'ekle',
          metin: 'Adını makaleye ekletmeyi kabul et',
          etki: { iz: { hirs: 1 }, vicdan: -1, bayrak: ['docentlik.isim_eklemece'], bilgi: D },
          sonuc: 'Yayın listesi bir satır uzadı. Kimse fark etmedi. Hasan fark etti.',
          sonraki: 'docentlik.dosya',
        },
        {
          id: 'red',
          metin: 'Teşekkür et, reddet',
          etki: { bayrak: ['docentlik.isim_red'] },
          sonuc: 'Prof. Tunalı taslağı kibarca geri aldı. "Siz bilirsiniz," dedi.',
          sonraki: 'docentlik.dosya',
        },
        {
          id: 'katki',
          metin: 'Önce katkı ver, sonra eklen',
          kosul: { iz: { merak: 4 } },
          etki: { bayrak: ['docentlik.katki_verdi'] },
          sonuc: 'Hasan bir ölçüm seti ve bir paragraf ekledi. Adı makaleye emekle girdi; Prof. Tunalı bunu ödeşme saydı.',
          sonraki: 'docentlik.dosya',
        },
      ],
    },

    /* ------------------------------------------------------------ Dosya (patent varyantı seçeneklerde) */
    {
      id: 'docentlik.dosya',
      sayfalar: [
        'Doçentlik dosyası kalınlaşır. Yayınlar, dersler ve projeler ayrı ayrı klasörlenir; klasörler de bir dizine bağlanır.',
        'Posta kuyruğunda Newcastle damgalı bir zarf bekler, faks makinesi de bir şey basmaktadır. Dosyanın son sayfası henüz boştur.',
      ],
      secenekler: [
        {
          id: 'dizin',
          metin: 'Dosyanın dizin sayfasını yaz',
          sonuc: 'Dizin üç sayfa tuttu. Hasan her başlığın karşısına sayfa numarasını iki kez kontrol ederek yazdı.',
          sonraki: 'docentlik.hazirlik',
        },
        {
          id: 'patent_lab',
          metin: 'Patent gelirini laboratuvara yatır',
          kosul: { bayrak: ['newcastle.sanayi_ortagi'] },
          etki: { bayrak: ['docentlik.patent_geliri'] },
          sonuc: 'Tyneside eski fırın astarı patentini lisansladı. Gelir laboratuvara bir termokupl ve iki numune tutucu oldu.',
          sonraki: 'docentlik.hazirlik',
        },
        {
          id: 'patent_pc',
          metin: 'Patent geliriyle masaüstü bilgisayar al',
          kosul: { bayrak: ['newcastle.sanayi_ortagi'] },
          etki: { bayrak: ['docentlik.patent_geliri', 'docentlik.yerel_bilgisayar'] },
          sonuc: 'Tyneside patenti lisansladı. Bölüme ilk masaüstü bilgisayar geldi; disketleri Hasan etiketledi.',
          sonraki: 'docentlik.hazirlik',
        },
        ...kopyalar('newcastle', 'Newcastle yıllarını dosyaya ekle', undefined, 'docentlik.hazirlik', [
          {
            ek: 'makale', kosul: { bayrak: ['newcastle.ortak_makale'], bayrakYok: ['newcastle.sanayi_ortagi'] },
            sonuc: "Whitfield'le yazılan ortak makalenin ayrı basımı dosyanın en ağır sayfası oldu.",
          },
          {
            ek: 'olcum', kosul: { bayrak: ['newcastle.olcum_tekrar'], bayrakYok: ['newcastle.sanayi_ortagi', 'newcastle.ortak_makale'] },
            sonuc: 'Tezdeki her nokta iki kez ölçülmüştü. Dosyaya da iki kez kontrol edilerek girdi.',
          },
          {
            ek: 'bagimsiz', kosul: { bayrak: ['newcastle.bagimsiz'], bayrakYok: ['newcastle.ortak_makale', 'newcastle.olcum_tekrar'] },
            sonuc: 'Tez bağımsız ama fonsuzdu. Dosyaya bağımsız kısmı girdi; fonsuz kısmı Hasan\'da kaldı.',
          },
        ]),
      ],
    },

    /* ------------------------------------------------------------ Beat 4: hazırlık (K3) ve hakem raporu */
    {
      id: 'docentlik.hazirlik',
      sayfalar: [
        'Hakem raporu faksla gelir: madde madde eleştiriler, imzasız. Faks kâğıdı kıvrılır; eleştiriler kıvrılmaz.',
        'Dosya jüriye gitmeden önce her eleştiriye bir düzeltme bulunmalıdır. Masada tepegöz asetatları, bir kalem ve bir hafta vardır.',
      ],
      secenekler: [
        ...kopyalar('taslak', 'Her eleştiriye cevap taslağı yaz', { iz: { disiplin: 1 }, bayrak: ['docentlik.hazirlik'], bilgi: S }, 'docentlik.hakem', [
          {
            ek: 'not', kosul: { bayrak: ['docentlik.ferit_not'] },
            sonuc: 'Eleştirilerin üçü, kongrede sessizce not alınan itirazlardı. Taslaklar hızlı yazıldı; defter işe yaradı.',
          },
          {
            ek: 'konu', kosul: { bayrak: ['newcastle.verilen_konu'], bayrakYok: ['docentlik.ferit_not'] },
            sonuc: 'İlk eleştiri "konu özgün değil" diyordu; konu Newcastle\'da önerilen konuydu. Taslak buna da yazıldı.',
          },
          {
            ek: '', kosul: { bayrakYok: ['docentlik.ferit_not', 'newcastle.verilen_konu'] },
            sonuc: 'Her eleştiriye bir taslak yazıldı. Hasan her birinin altına bir sayfa numarası koydu.',
          },
        ]),
        {
          id: 'gonder',
          metin: 'Dosyayı olduğu gibi gönder',
          etki: { iz: { hirs: 1 }, bilgi: S },
          sonuc: 'Dosya olduğu gibi postaya verildi. Hasan, eleştirilerin çoğunun bir yanlış anlamadan doğduğuna karar vermişti.',
          sonraki: 'docentlik.hakem',
        },
        ...kopyalar('whitfield', "Dosyayı Whitfield'e göster", { tanidik: { danisman: 1 } }, 'docentlik.hakem', [
          {
            ek: 'sicak', kosul: { tanidik: { danisman: 2 } },
            sonuc: 'Whitfield dosyayı okudu, kenarına üç not düştü. Notlardan biri bir soruydu; Hasan en çok onu sevdi.',
          },
          {
            ek: 'soz', kosul: { bayrak: ['newcastle.whitfield_soz'], tanidikEnCok: { danisman: 1 } },
            sonuc: 'Whitfield yazacağına söz vermişti; dosya üç notla döndü. Notlardan biri bir soruydu; Hasan en çok onu sevdi.',
          },
          {
            ek: '', kosul: { tanidik: { danisman: 0 }, tanidikEnCok: { danisman: 1 }, bayrakYok: ['newcastle.whitfield_soz'] },
            sonuc: 'Newcastle\'dan tek satırlık bir cevap geldi: "Looks fine." Hasan bunu bir onay olarak dosyaya ekledi.',
          },
          {
            ek: 'sessiz', kosul: { tanidikEnCok: { danisman: -1 }, bayrakYok: ['newcastle.whitfield_soz'] },
            sonuc: "Dosya Newcastle'a gitti. Cevap gelmedi; posta kutusu da bir şey söylemedi.",
          },
        ]),
      ],
    },
    {
      id: 'docentlik.hakem',
      sayfalar: [
        'Doçentlik jürisi dosyayı ve düzeltmeleri bekler. Her eleştirinin karşısına doğru düzeltme konmalıdır; yanlış eşleşme o eleştiriyi yakar.',
        'Bir haftalık iş, jürinin önünde bir dakikaya iner. Taslak yazmış el, eşleşmeleri biraz daha rahat bulur.',
      ],
      sinav: {
        id: 'docentlik.hakem',
        tur: 'eslestir',
        parametre: { adet: 6, sure: 60 },
        sonraki: { parlak: 'docentlik.hakem_parlak', yeterli: 'docentlik.hakem_yeterli', zayif: 'docentlik.hakem_zayif' },
      },
    },
    {
      id: 'docentlik.hakem_parlak',
      kisi: 'rakip',
      ruh: 'gururlu',
      sayfalar: [
        'Doçentlik ilk seferde onaylanır. Jüri raporu iki satırdır; ikinci satır bir tebrik cümlesidir.',
        ORTAYA_SAYFA,
      ],
      secenekler: ortayaSecenekleri([
        {
          ek: 'aykiri', kosul: ve(FERIT_ILIK, { bayrak: ['newcastle.aykiri_bolum'] }),
          sonuc: 'Hasan rapor için teşekkür etti. Ferit: "Aykırı değerler bölümünüz raporumdaki tek övgüydü." Koridor bir an törene döndü.',
        },
        { ek: '', kosul: ve(FERIT_ILIK, { bayrakYok: ['newcastle.aykiri_bolum'] }), sonuc: TESEKKUR_SONUC },
      ]),
    },
    {
      id: 'docentlik.hakem_yeterli',
      kisi: 'rakip',
      sayfalar: [
        'Doçentlik dosyası düzeltmeyle geçer. Jüri yanlış cevaplanan eleştirileri yeniden ister; cevaplar bir hafta içinde postaya verilir.',
        ORTAYA_SAYFA,
      ],
      secenekler: ortayaSecenekleri([{ ek: '', kosul: FERIT_ILIK, sonuc: TESEKKUR_SONUC }]),
    },
    {
      id: 'docentlik.hakem_zayif',
      kisi: 'rakip',
      ruh: 'yorgun',
      sayfalar: [
        'Dosya bir dönem geri döner. Eleştirilerin en az yarısı cevapsız kalmıştır; jüri bunu üç satırda söyler.',
        'Bir dönem boyunca eleştiriler tek tek uygulanır. İkinci dosya geçer; birincisinden yarım santim kalındır.',
        ORTAYA_SAYFA,
      ],
      secenekler: ortayaSecenekleri([{ ek: '', kosul: FERIT_ILIK, sonuc: TESEKKUR_SONUC }]),
    },

    /* ------------------------------------------------------------ Tanıdık dönüşü: bayramda Eskişehir */
    {
      id: 'docentlik.bayram',
      kisi: 'cocukluk',
      sayfalar: [
        'Bayramda Eskişehir. Porsuk aynı yerden akar; sanayi sitesinde tezgâhların çoğu kapalıdır, birkaçı bayramı tanımaz.',
        "Hasan, Tokgöz Torna'nın önünde durur. Tabelada yeni bir telefon numarası, camda Usta Rıza'nın eski bir fotoğrafı vardır.",
      ],
      secenekler: [
        {
          id: 'cilt',
          metin: "MA–ME cildini Saadet Hanım'a iade et",
          kosul: ANSIKLOPEDI,
          etki: { tanidik: { cocukluk: 1 }, bayrak: ['docentlik.cilt_iade'] },
          sonuc: 'Saadet Hanım kapıda cildi sordu. Hasan ertesi gün getirdi; cilt raftaki boşluğa oturdu, takım tamamlandı.',
          sonraki: 'docentlik.profesorluk',
        },
        {
          id: 'bulamadim',
          metin: 'Cildi bulamadığını söyle',
          kosul: ANSIKLOPEDI,
          etki: { tanidik: { cocukluk: -1 } },
          sonuc: 'Saadet Hanım bir şey demedi. Raftaki MA–ME boşluğu da bir şey demedi.',
          sonraki: 'docentlik.profesorluk',
        },
        ...sicakKopya(
          'defter', "Cevdet'in bebeğine bir defter hediye et", { tanidik: { cocukluk: 1 }, bayrak: ['docentlik.emre_dogdu'] },
          'Cevdet kucağında bir bebekle çıktı: "Adını Emre koyduk. O da soru soruyor." Defter Emre\'nin ilk eşyası oldu.',
          'Cevdet bebeği gösterdi: "Emre. Maça ben götürürüm, soruları sen cevaplarsın." Defter Emre\'nin ilk eşyası oldu.',
        ),
        ...sicakKopya(
          'tebrik', "Cevdet'i oğlu için tebrik et", { bayrak: ['docentlik.emre_dogdu'] },
          'Cevdet: "Adını Emre koyduk. O da soru soruyor." Tebrik iki çay ve bir lokumla kayda geçti.',
          'Cevdet o maçı hâlâ anlatıyordu. Sonra bebeği gösterdi: "Emre. O da soru soruyor." Tebrik iki çayla kayda geçti.',
        ),
        ...ANSIKLOPEDI_DEGIL.map((k, i): Secenek => ({
          id: `cay_${i}`,
          metin: "Cevdet'le bir çay iç",
          kosul: ve({ tanidik: { cocukluk: 0 }, tanidikEnCok: { cocukluk: 1 } }, k),
          sonuc: 'Cevdet dükkânı açtı, iki çay koydu. Sohbet kısa sürdü; çay uzun.',
          sonraki: 'docentlik.profesorluk',
        })),
        {
          id: 'numara',
          metin: 'Tabeladaki numarayı not al, yürü',
          sonuc: 'Numara deftere girdi. Arama bayramdan sonraya kaldı; bayramdan sonra da kaldı.',
          sonraki: 'docentlik.profesorluk',
        },
      ],
    },

    /* ------------------------------------------------------------ Beat 5: profesörlük kadrosu */
    {
      id: 'docentlik.profesorluk',
      kisi: 'rakip',
      sayfalar: [
        'Bölümde bir profesörlük kadrosu ilan edilir. İlan metni tek kişiliktir; koridorda adı geçen adaylar iki kişidir.',
        'İkinci ad Ferit Kalaycı\'dır. Çantası her zamankinden doludur; başka üniversitelerin ilan sayfaları da o çantadadır.',
      ],
      secenekler: [
        ...kopyalar('yaris', 'Kadroya başvur, yarış', { tanidik: { rakip: -1 }, bayrak: ['docentlik.kadro_yaris'] }, KAPANIS, [
          {
            ek: 'cekisme', kosul: { bayrak: ['docentlik.ferit_cekisme'] },
            sonuc: 'Kadro bölüm kurulunda herkesin önünde yarışa döndü. Ferit kongredeki o soruları unutmamıştı.',
          },
          {
            ek: '', kosul: { bayrakYok: ['docentlik.ferit_cekisme', 'docentlik.ferit_ortak'] },
            sonuc: 'İki başvuru dosyası aynı gün teslim edildi. Jüri iki dosyayı tarttı; dosyalar birbirini tartmadı.',
          },
        ]),
        {
          id: 'kendi',
          metin: 'Teşekkür et, kendi kadrona başvur',
          kosul: { bayrak: ['docentlik.ferit_ortak'] },
          etki: { tanidik: { rakip: 1 } },
          sonuc: 'Ferit başka bir üniversitedeki ilanı Hasan\'dan önce görmüş, haber vermişti. Teşekkür edildi; iki kadro, iki dosya.',
          sonraki: KAPANIS,
        },
        {
          id: 'ilan',
          metin: "Ferit'e başka üniversitedeki ilanı haber ver",
          etki: { tanidik: { rakip: 1 }, bayrak: ['docentlik.ferit_ilan'] },
          sonuc: 'İlan sayfası Ferit\'in çantasına girdi. Kadro yarışı başlamadan bitti; koridor biraz sessizleşti.',
          sonraki: KAPANIS,
        },
      ],
    },

    /* ------------------------------------------------------------ Kapanışlar (ilk uyan) */
    {
      id: 'docentlik.kapanis_golge',
      kosul: { bayrak: ['docentlik.isim_eklemece'] },
      kisi: 'sezai',
      ruh: 'yorgun',
      sayfalar: [
        'Profesörlük kadrosu onaylanır. Yayın listesi uzundur; satırlarından biri, Hasan\'ın tek cümlesini yazmadığı bir makaledir.',
        'O satır listede yerinde durdu. Karşılığı, ileride istenecekti.',
      ],
      cikis: true,
    },
    {
      id: 'docentlik.kapanis_ferit_dost',
      kosul: { tanidik: { rakip: 2 } },
      kisi: 'rakip',
      ruh: 'mutlu',
      sayfalar: [
        'Profesörlük kadrosu onaylanır. Kapıdaki isim tabelası bir kez daha değişir; vida delikleri eskisiyle tutmaz.',
        'Tabelayı ilk tebrik eden Ferit Kalaycı oldu. Tebrik kısaydı ve ciddiydi; Ferit\'in dilinde bu dostluktu.',
      ],
      cikis: true,
    },
    {
      id: 'docentlik.kapanis_ferit',
      kosul: { bayrak: ['docentlik.kadro_yaris'] },
      kisi: 'rakip',
      sayfalar: [
        'Jüri iki dosyayı tartmayı bitirir. Bölüm sekreteri sonucu faksla iki ayrı adrese gönderir.',
        'Kadro Hasan\'a çıktı. Ferit tebrik etti; tebrik resmî yazı biçimindeydi.',
      ],
      cikis: true,
    },
    {
      id: 'docentlik.kapanis_hirs',
      kosul: { iz: { hirs: 5 } },
      ruh: 'gururlu',
      sayfalar: [
        'Profesörlük kadrosu onaylanır. Kapıya yeni bir isim tabelası gelir; harfleri eskisinden biraz büyüktür.',
        'Tabela değişti. Hasan yenisini kendisi ölçtü ve eski tabelayı çekmeceye, ölçüleriyle birlikte kaldırdı.',
      ],
      cikis: true,
    },
    {
      id: 'docentlik.kapanis_disiplin',
      kosul: { iz: { disiplin: 5 } },
      ruh: 'gururlu',
      sayfalar: [
        'Profesörlük kadrosu onaylanır. Doçentlik dosyası artık gerekmez; fakülte arşivine gönderilir.',
        'Dosya arşive girdi. Arşiv memuru dizin sayfasına baktı ve kusursuz buldu; kusursuzluk da arşive girdi.',
      ],
      cikis: true,
    },
    {
      id: 'docentlik.kapanis_varsayilan',
      sayfalar: [
        'Ders, proje, yayın: üçü yine aynı anda sürer. Dosya kapanır, yenisi açılır.',
        'Profesörlük kadrosu onaylandı. Kapıdaki isim tabelası bir kez daha değiştirildi.',
      ],
      cikis: true,
    },
  ],
};
