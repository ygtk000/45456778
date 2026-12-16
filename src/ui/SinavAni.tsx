/**
 * Sınav anı: hikâyenin içinden açılan tam ekran beceri oyunu. Giriş → oyun → sonuç kademesi.
 * Parametre sözleşmesi `src/data/hikaye/sinavParametre.ts`; hazırlık ve kademe `src/engine/sinavAni.ts`.
 * Disiplin izi süreyi (sıcaklıkta toleransı, hafızada gösterim süresini) uzatır.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SINAV_ADI } from '../data/hikaye/sinavParametre';
import type { Kademe, SinavParametreleri, SinavTur } from '../data/hikaye/tipler';
import { useGirisKilidi } from './girisKilidi';
import { efekt, useMuzik } from '../ses';
import { useSayacSesi } from './sesYardim';
import { kolaylikCarpani } from '../engine/sinav';
import {
  BUTCE_BIRIM, BUTCE_PROJE_TAVAN, butceHazirla, butceKademe, celiskiMi, cokluSecimHazirla, cokluSecimKademe, eslestirHazirla,
  eslestirKademe, docentlikHakemKademe, docentlikHakemUyarla, firinSicakligi, hafizaHazirla, hafizaKademe, mevzuatHazirla, savunmaHazirla, savunmaKademe, savunmaUyarla, sicaklikMetni,
  sicaklikHazirla, sicaklikKademe, siralaHazirla, siralaKademe, tohumu, tubitakButceUyarla, yokMevzuatKademe, yokMevzuatUyarla,
} from '../engine/sinavAni';
import { KADEME_ADI } from './hikayeYardim';

/** Tür ile parametre birbirine bağlı: `parametre` tipi `tur`a göre belirlenir. */
export type SinavSecimi = { [T in SinavTur]: { tur: T; parametre: SinavParametreleri[T] } }[SinavTur];

type Props = SinavSecimi & {
  disiplin: number;
  /** Bölümün hazırlık bayrağı bu sınavda işliyor mu (ana sınava bir kerelik ek kolaylık). */
  hazirlik?: boolean;
  /** Oyuncunun hikâye bayrakları: bazı sınavlar önceki seçimlere göre uyarlanır (ör. Newcastle savunması, doçentlik hakem raporu, TÜBİTAK bütçe paneli). */
  bayrak?: readonly string[];
  /** Sınavın hikâyedeki id'si (ör. `docentlik.hakem`): bölüme özel uyarlama ve kademe buna bağlıdır. */
  sinavId?: string;
  /** Sızan soru kitapçığı açıldı mı (`sizanSoruVar`): üç soru "tanıdık" işaretli gelir. */
  sizan?: boolean;
  /** YÖK: Hasan taslağa kendi maddesini ekledi mi (`yokKendiMaddesiVar`): çelişkilerden biri onun maddesidir. */
  kendiMaddesi?: boolean;
  /** Sonuç hesaplandığı anda bir kez çağrılır: kademe hemen kaydedilir (yeniden yüklemeyle sınav tekrarlanamaz). */
  onSonuc: (k: Kademe) => void;
  /** Sonuç ekranında "Devam"a basılınca bir kez çağrılır: panel kapanır. */
  onBitir: (k: Kademe) => void;
};

/** Bir panelin sonucu: kademe ve oyuncuya gösterilecek kısa döküm. */
type Sonuc = { kademe: Kademe; dokum: string };
/** `gecikme` ms sonra sonuç ekranı açılır (ör. yanlış parçayı göstermek için); kademe beklemeden kaydedilir. */
type Bitir = (s: Sonuc, gecikme?: number) => void;

const NASIL: Record<SinavTur, string> = {
  hafiza: 'Parçalar sırayla yanar. Aynı sırayla dokun. Her doğru turda dizi bir parça uzar.',
  cokluSecim: 'Süre bitmeden soruları çöz. Yanlış dörtte bir doğruyu götürür; emin değilsen boş bırak.',
  sicaklik: 'Fırın ısınır. Sıcaklık hedef bandına girdiğinde su ver. Her parça ayrı puanlanır.',
  savunma: 'Jüri soruyor. Her soruda en iyi cevabı süresi dolmadan seç; geç cevap yarım sayılır.',
  eslestir: 'Bir hakem eleştirisi seç, sonra ona karşılık gelen düzeltmeyi. Yanlış eşleşme o eleştiriyi yakar.',
  sirala: 'Gündem maddelerine en acilden başlayarak sırayla dokun. Dokunduğun madde sıraya girer.',
  mevzuat: 'Birbirini çelen iki maddeyi sırayla işaretle. Yanlış çift yarım doğru götürür.',
  butce: 'On birim bütçeyi altı projeye dağıt. Açık ipuçlarını oku; disiplin daha çok ipucu açar. Bir projeye en çok dört birim verilir.',
};

export function SinavAni(props: Props) {
  const { tur, disiplin, onSonuc, onBitir } = props;
  const hazirlik = props.hazirlik ?? false;
  const [evre, setEvre] = useState<'giris' | 'oyun' | 'sonuc'>('giris');
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  // Tohum: parametrede yoksa açılışta bir kez seçilir (aynı sınavda sabit kalır).
  const [yedek] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const tohum = tohumu(props.parametre, yedek);
  const carpan = kolaylikCarpani(disiplin, hazirlik);
  // Sonuç ve kapanış birer kez: çift çağrı ikinci kez kaydetmez.
  const sonuclandi = useRef(false);
  const kapandi = useRef(false);
  const bitir: Bitir = (s, gecikme = 0) => {
    if (sonuclandi.current) return;
    sonuclandi.current = true;
    onSonuc(s.kademe);
    const goster = () => {
      setSonuc(s);
      setEvre('sonuc');
    };
    if (gecikme > 0) window.setTimeout(goster, gecikme);
    else goster();
  };
  const kapat = (k: Kademe) => {
    if (kapandi.current) return;
    kapandi.current = true;
    onBitir(k);
  };
  const koru = useGirisKilidi(evre);
  useMuzik('sinav');
  // Sonuç ekranı açılınca kademenin sesi: parlak → seviye arpeji, yeterli → doğru, zayıf → yumuşak yanlış.
  useEffect(() => {
    if (evre === 'sonuc' && sonuc) efekt(sonuc.kademe === 'parlak' ? 'seviye' : sonuc.kademe === 'zayif' ? 'yanlis' : 'dogru');
  }, [evre]);
  // Diyalog açılınca ve her evrede odak panelin içine taşınır.
  const kok = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = kok.current;
    if (!el) return;
    const ilk = el.querySelector<HTMLElement>('.sinav-giris button, .sinav-sonuc button, .sinav-govde button:not(:disabled)');
    (ilk ?? el).focus({ preventScroll: true });
  }, [evre]);
  const ortak = { tohum, disiplin, hazirlik, bitir };
  // Fırın hedefi kendi başlığını, anlatımını ve düğmesini getirebilir (ör. Newcastle'da "Fırını kapat").
  const metin = props.tur === 'sicaklik' ? sicaklikMetni(props.parametre) : {};
  const baslik = metin.baslik ?? SINAV_ADI[tur];

  return (
    <div class={`sinav-ani sinav-${tur}`} role="dialog" aria-modal="true" aria-label={baslik} ref={kok} tabIndex={-1}>
      <div class="sinav-cerceve">
        <header class="sinav-ust">
          <small>Sınav anı</small>
          <h2>{baslik}</h2>
        </header>
        {evre === 'giris' && (
          <div class="sinav-giris">
            <p class="sinav-nasil">{metin.nasil ?? NASIL[tur]}</p>
            {carpan > 1 && (
              <p class="sinav-disiplin">
                <b>{hazirlik ? (disiplin > 0 ? 'Disiplin ve hazırlık' : 'Hazırlık') : 'Disiplin'}</b>
                {tur === 'sicaklik' ? 'Tolerans' : tur === 'hafiza' ? 'Gösterim süresi' : 'Süre'} ×{carpan.toFixed(2).replace('.', ',')}
              </p>
            )}
            <button class="altin-dugme sinav-basla" onClick={koru(() => setEvre('oyun'))}>
              Başla
            </button>
          </div>
        )}
        {evre === 'oyun' && (
          <div class="sinav-govde">
            {props.tur === 'hafiza' && <Hafiza p={props.parametre} {...ortak} />}
            {props.tur === 'cokluSecim' && <CokluSecim p={props.parametre} {...ortak} sizan={props.sizan ?? false} />}
            {props.tur === 'savunma' && <Savunma p={props.parametre} {...ortak} bayrak={props.bayrak ?? []} />}
            {props.tur === 'sicaklik' && <Sicaklik p={props.parametre} {...ortak} />}
            {props.tur === 'eslestir' && <Eslestir p={props.parametre} {...ortak} bayrak={props.bayrak ?? []} sinavId={props.sinavId} />}
            {props.tur === 'sirala' && <Sirala p={props.parametre} {...ortak} />}
            {props.tur === 'mevzuat' && <Mevzuat p={props.parametre} {...ortak} kendiMaddesi={props.kendiMaddesi ?? false} />}
            {props.tur === 'butce' && <Butce p={props.parametre} {...ortak} bayrak={props.bayrak ?? []} />}
          </div>
        )}
        {evre === 'sonuc' && sonuc && (
          <div class={`sinav-sonuc kademe-${sonuc.kademe}`}>
            <small>Sonuç</small>
            <strong>{KADEME_ADI[sonuc.kademe]}</strong>
            <p>{sonuc.dokum}</p>
            <button class="altin-dugme" onClick={koru(() => kapat(sonuc.kademe))}>
              Devam
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Ortak parçalar */

/** Geri sayım (sn); `aktif` iken 100 ms'de bir azalır, sıfırda `onBitti` bir kez çağrılır. */
function useGeriSayim(toplam: number, onBitti: () => void, aktif = true): number {
  const [kalan, setKalan] = useState(toplam);
  const bitti = useRef(onBitti);
  bitti.current = onBitti;
  useEffect(() => {
    if (!aktif) return;
    const bas = Date.now() - (toplam - kalan) * 1000;
    const id = window.setInterval(() => {
      const k = Math.max(0, toplam - (Date.now() - bas) / 1000);
      setKalan(k);
      if (k <= 0) {
        window.clearInterval(id);
        bitti.current();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [aktif, toplam]);
  return kalan;
}

function SureCubugu({ kalan, toplam, etiket }: { kalan: number; toplam: number; etiket?: string }) {
  const oran = toplam > 0 ? kalan / toplam : 0;
  useSayacSesi(kalan);
  return (
    <div class={`sinav-sure ${oran < 0.25 ? 'az' : ''}`} role="timer" aria-label="Kalan süre">
      <div style={{ width: `${oran * 100}%` }} />
      <span>{etiket ?? `${Math.ceil(kalan)} sn`}</span>
    </div>
  );
}

function Alt({ children }: { children: ComponentChildren }) {
  return <div class="sinav-alt">{children}</div>;
}

const HARF = ['A', 'B', 'C', 'D', 'E'];

interface PanelProps<T extends SinavTur> {
  p: SinavParametreleri[T];
  tohum: number;
  disiplin: number;
  hazirlik: boolean;
  bitir: Bitir;
}

/* ---------------------------------------------------------------- Hafıza */

function Hafiza({ p, tohum, disiplin, hazirlik, bitir }: PanelProps<'hafiza'>) {
  const h = useMemo(() => hafizaHazirla(p, tohum, disiplin, hazirlik), [tohum]);
  const [n, setN] = useState(h.baslangic);
  const [goster, setGoster] = useState<number | null>(0);
  const [girilen, setGirilen] = useState<string[]>([]);
  const [hata, setHata] = useState<string | null>(null);

  // Gösterim: dizinin ilk n parçası sırayla yanar.
  useEffect(() => {
    if (goster === null) return;
    const id = window.setTimeout(() => setGoster(goster + 1 >= n ? null : goster + 1), h.gosterimMs);
    return () => window.clearTimeout(id);
  }, [goster, n]);

  const dokun = (x: string) => {
    // Gösterimde, yanlıştan sonra ve tur arası beklemede dokunuş yok sayılır.
    if (goster !== null || hata || girilen.length >= n) return;
    const i = girilen.length;
    if (x !== h.dizi[i]) {
      efekt('yanlis');
      setHata(x);
      const dogru = n > h.baslangic ? n - 1 : 0;
      bitir({ kademe: hafizaKademe(dogru, h.hedef), dokum: dogru ? `${dogru} parçalık diziyi eksiksiz geri taktın (hedef ${h.hedef}).` : 'İlk dizide bir parça yanlış yere girdi. Radyo cızırdadı.' }, 700);
      return;
    }
    const yeni = [...girilen, x];
    // Her doğru parça bir öncekinden biraz tiz: dizi ilerledikçe tırmanır.
    efekt(yeni.length === n ? 'dogru' : 'secim', 1 + i * 0.05);
    setGirilen(yeni);
    if (yeni.length === n) {
      if (n >= h.hedef) {
        bitir({ kademe: hafizaKademe(n, h.hedef), dokum: `${n} parçanın hepsi yerinde. Radyo ilk seferde çaldı.` });
        return;
      }
      window.setTimeout(() => {
        setN(n + 1);
        setGirilen([]);
        setGoster(0);
      }, 450);
    }
  };

  const yanan = goster !== null ? h.dizi[goster] : null;
  return (
    <>
      <div class="hafiza-tezgah">
        <small>{goster !== null ? 'Dikkatle bak' : hata ? 'Yanlış parça' : 'Sırayla geri tak'}</small>
        <strong key={`${n}-${goster}`}>{yanan ?? (hata ? hata : `${girilen.length} / ${n}`)}</strong>
        <div class="hafiza-dizi" aria-hidden="true">
          {Array.from({ length: n }, (_, i) => (
            <i class={i < girilen.length ? 'dolu' : goster !== null && i <= goster ? 'yanik' : ''} />
          ))}
        </div>
      </div>
      <div class="hafiza-parcalar">
        {h.parcalar.map((x) => (
          <button
            key={x}
            class={`sinav-secenek ${yanan === x ? 'yanik' : ''} ${hata === x ? 'yanlis' : ''}`}
            disabled={goster !== null}
            onClick={() => dokun(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <Alt>
        <span class="sinav-not">Tur {n - h.baslangic + 1} · dizi {n} / {h.hedef}</span>
      </Alt>
    </>
  );
}

/* ---------------------------------------------------------------- Çoktan seçmeli */

function CokluSecim({ p, tohum, disiplin, hazirlik, bitir, sizan }: PanelProps<'cokluSecim'> & { sizan: boolean }) {
  const h = useMemo(() => cokluSecimHazirla(p, tohum, disiplin, hazirlik, sizan), [tohum]);
  const [i, setI] = useState(0);
  const [dy, setDy] = useState({ dogru: 0, yanlis: 0 });
  const bitti = useRef(false);
  const son = (d: { dogru: number; yanlis: number }) => {
    if (bitti.current) return;
    bitti.current = true;
    const bos = h.sorular.length - d.dogru - d.yanlis;
    const net = d.dogru - d.yanlis / 4;
    bitir({
      kademe: cokluSecimKademe(d.dogru, d.yanlis, h.sorular.length),
      dokum: `${d.dogru} doğru, ${d.yanlis} yanlış, ${bos} boş. Net ${net.toLocaleString('tr-TR')}.`,
    });
  };
  const kalan = useGeriSayim(h.sure, () => son(dy));
  const s = h.sorular[i];
  const cevap = (k: number | null) => {
    // Gerçek sınav gibi: doğru/yanlış belli edilmez, yalnız nötr onay sesi.
    if (k !== null) efekt('secim');
    const d = k === null ? dy : k === s.dogruIndeks ? { ...dy, dogru: dy.dogru + 1 } : { ...dy, yanlis: dy.yanlis + 1 };
    setDy(d);
    if (i + 1 >= h.sorular.length) son(d);
    else setI(i + 1);
  };
  return (
    <>
      <SureCubugu kalan={kalan} toplam={h.sure} />
      <div class="sinav-soru" key={s.id}>
        <small>
          Soru {i + 1} / {h.sorular.length}
          {s.ders && ` · ${s.ders === 'turkce' ? 'Türkçe' : s.ders === 'fizik' ? 'Fizik' : 'Matematik'}`}
          {s.isaret !== undefined && <span class="sinav-tanidik"> · Tanıdık</span>}
        </small>
        <p>{s.soru}</p>
      </div>
      <div class="sinav-siklar">
        {s.siklar.map((k, j) => (
          <button key={`${s.id}-${j}`} class={`sinav-secenek sik ${s.isaret === j ? 'isaretli' : ''}`} onClick={() => cevap(j)}>
            <b>{HARF[j]}</b>
            <span>{k.metin}</span>
            {s.isaret === j && <i class="sinav-isaret" aria-label="Zarftaki cevap">zarftaki</i>}
          </button>
        ))}
      </div>
      <Alt>
        <button class="ikincil-dugme" onClick={() => cevap(null)}>
          Boş bırak
        </button>
      </Alt>
    </>
  );
}

/* ---------------------------------------------------------------- Savunma */

function Savunma({ p, tohum, disiplin, hazirlik, bitir, bayrak }: PanelProps<'savunma'> & { bayrak: readonly string[] }) {
  const h = useMemo(() => savunmaUyarla(savunmaHazirla(p, tohum, disiplin, hazirlik), bayrak, tohum), [tohum]);
  const [i, setI] = useState(0);
  const [cevaplar, setCevaplar] = useState<{ dogru: boolean; sure: number }[]>([]);
  const [t0, setT0] = useState(() => Date.now());
  const [simdi, setSimdi] = useState(() => Date.now());
  const kilit = useRef(false);
  const s = h.sorular[i];
  const gecen = (simdi - t0) / 1000;

  const cevapla = (c: { dogru: boolean; sure: number }) => {
    if (kilit.current) return;
    efekt('secim');
    const l = [...cevaplar, c];
    setCevaplar(l);
    if (i + 1 >= h.sorular.length) {
      kilit.current = true;
      const zamaninda = l.filter((x) => x.dogru && x.sure <= h.sinir).length;
      const gec = l.filter((x) => x.dogru && x.sure > h.sinir).length;
      bitir({ kademe: savunmaKademe(l, h.sinir), dokum: `${zamaninda} soruyu zamanında, ${gec} soruyu geç bildin; ${l.length - zamaninda - gec} cevap jüriyi ikna etmedi.` });
      return;
    }
    setI(i + 1);
    setT0(Date.now());
    setSimdi(Date.now());
  };

  useEffect(() => {
    const id = window.setInterval(() => setSimdi(Date.now()), 100);
    return () => window.clearInterval(id);
  }, []);
  // Sınırın iki katında jüri bir sonraki soruya geçer.
  useEffect(() => {
    if (gecen >= h.sinir * 2) cevapla({ dogru: false, sure: gecen });
  }, [gecen >= h.sinir * 2]);

  const gec = gecen > h.sinir;
  return (
    <>
      <SureCubugu kalan={gec ? h.sinir * 2 - gecen : h.sinir - gecen} toplam={h.sinir} etiket={gec ? 'Süre aşıldı · yarım puan' : `${Math.ceil(h.sinir - gecen)} sn`} />
      <div class="sinav-soru juri" key={s.id}>
        <small>
          Jüri sorusu {i + 1} / {h.sorular.length}
        </small>
        <p>{s.soru}</p>
      </div>
      <div class="sinav-siklar">
        {s.siklar.map((k, j) => (
          <button key={`${s.id}-${j}`} class="sinav-secenek sik" onClick={() => cevapla({ dogru: j === s.dogruIndeks, sure: (Date.now() - t0) / 1000 })}>
            <b>{HARF[j]}</b>
            <span>{k.metin}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- Sıcaklık */

function Sicaklik({ p, tohum, disiplin, hazirlik, bitir }: PanelProps<'sicaklik'>) {
  const h = useMemo(() => sicaklikHazirla(p, tohum, disiplin, hazirlik), [tohum]);
  const [i, setI] = useState(0);
  const [olculen, setOlculen] = useState<number[]>([]);
  const [bas, setBas] = useState<number | null>(null);
  const [t, setT] = useState(0);
  const tur = h.turlar[i];
  const bitmis = olculen.length > i;
  const sicak = bitmis ? olculen[i] : firinSicakligi(tur, h.sure, t);

  useEffect(() => {
    if (bas === null || bitmis) return;
    const id = window.setInterval(() => {
      const x = (Date.now() - bas) / 1000;
      setT(x);
      if (x >= h.sure) setOlculen((l) => (l.length > i ? l : [...l, firinSicakligi(tur, h.sure, h.sure)]));
    }, 40);
    return () => window.clearInterval(id);
  }, [bas, bitmis, i]);

  const suVer = () => {
    if (bas === null || bitmis) return;
    // Su verme: kızgın çeliğin cızırtısı.
    efekt('woosh', 1.7);
    setOlculen([...olculen, Math.round(firinSicakligi(tur, h.sure, (Date.now() - bas) / 1000))]);
  };
  const sonraki = () => {
    if (i + 1 >= h.turlar.length) {
      const sapma = olculen.map((o, j) => `${o > h.turlar[j].hedef ? '+' : '−'}${Math.abs(Math.round(o - h.turlar[j].hedef))}`).join(', ');
      bitir({ kademe: sicaklikKademe(h.turlar, olculen), dokum: `Hedeften sapmalar: ${sapma} °C.` });
      return;
    }
    setI(i + 1);
    setBas(null);
    setT(0);
  };

  // Gösterge: hedefin %55'inden %115'ine.
  const alt = tur.hedef * 0.55;
  const ust = tur.hedef * 1.15;
  const yuzde = (x: number) => Math.max(0, Math.min(100, ((x - alt) / (ust - alt)) * 100));
  const sapma = Math.abs(sicak - tur.hedef);
  const durum = !bitmis ? '' : sapma <= tur.etkinTolerans ? 'tam' : sapma <= 2 * tur.etkinTolerans ? 'yakin' : 'uzak';
  return (
    <>
      <div class="firin-hedef">
        <small>
          Parça {i + 1} / {h.turlar.length} · {tur.celik}
        </small>
        <strong>{tur.islem}</strong>
        <span>
          Hedef {tur.hedef} °C · ±{String(tur.etkinTolerans).replace('.', ',')}
        </span>
      </div>
      <div class={`firin ${bas !== null && !bitmis ? 'yaniyor' : ''} ${durum}`}>
        <div class="firin-okuma">
          <strong>{Math.round(sicak)}</strong>
          <small>°C</small>
        </div>
        <div class="firin-olcek">
          <div class="firin-bant" style={{ left: `${yuzde(tur.hedef - tur.etkinTolerans)}%`, width: `${yuzde(tur.hedef + tur.etkinTolerans) - yuzde(tur.hedef - tur.etkinTolerans)}%` }} />
          <div class="firin-dolgu" style={{ width: `${yuzde(sicak)}%` }} />
          <div class="firin-imlec" style={{ left: `${yuzde(sicak)}%` }} />
        </div>
        <p class="firin-not">{bitmis ? (durum === 'tam' ? 'Tam bandında.' : durum === 'yakin' ? 'Banda yakın.' : 'Banttan uzak.') : tur.not}</p>
      </div>
      <Alt>
        {bas === null ? (
          <button class="altin-dugme" onClick={() => setBas(Date.now())}>
            Fırını yak
          </button>
        ) : !bitmis ? (
          <button class="altin-dugme su-ver" onClick={suVer}>
            {tur.eylem ?? 'Su ver'}
          </button>
        ) : (
          <button class="altin-dugme" onClick={sonraki}>
            {i + 1 >= h.turlar.length ? 'Raporu yaz' : 'Sonraki parça'}
          </button>
        )}
      </Alt>
    </>
  );
}

/* ---------------------------------------------------------------- Eşleştirme */

function Eslestir({ p, tohum, disiplin, hazirlik, bitir, bayrak, sinavId }: PanelProps<'eslestir'> & { bayrak: readonly string[]; sinavId?: string }) {
  const docentlik = sinavId === 'docentlik.hakem';
  const h = useMemo(() => {
    const temel = eslestirHazirla(p, tohum, disiplin, hazirlik);
    return docentlik ? docentlikHakemUyarla(temel, bayrak, tohum) : temel;
  }, [tohum]);
  const [secili, setSecili] = useState<string | null>(null);
  /** Eleştiri id -> doğru mu. */
  const [sonuc, setSonuc] = useState<Record<string, boolean>>({});
  const bitti = useRef(false);
  const son = (r: Record<string, boolean>, gecikme = 0) => {
    if (bitti.current) return;
    bitti.current = true;
    const dogru = Object.values(r).filter(Boolean).length;
    bitir({ kademe: (docentlik ? docentlikHakemKademe : eslestirKademe)(dogru, h.ciftler.length), dokum: `${h.ciftler.length} eleştiriden ${dogru} tanesine doğru düzeltmeyle cevap verdin.` }, gecikme);
  };
  const kalan = useGeriSayim(h.sure, () => son(sonuc));
  const eslesen = new Set(Object.entries(sonuc).filter(([, v]) => v).map(([k]) => k));
  const duzeltmeSec = (id: string) => {
    if (!secili) return;
    const r = { ...sonuc, [secili]: secili === id };
    efekt(secili === id ? 'dogru' : 'yanlis');
    setSonuc(r);
    setSecili(null);
    if (Object.keys(r).length >= h.ciftler.length) son(r, 400);
  };
  return (
    <>
      <SureCubugu kalan={kalan} toplam={h.sure} />
      <div class="eslestir-sutun">
        <small class="sinav-baslik">Hakem eleştirileri</small>
        {h.ciftler.map((c, j) => (
          <button
            key={c.id}
            class={`sinav-secenek elestiri ${secili === c.id ? 'secili' : ''} ${c.id in sonuc ? (sonuc[c.id] ? 'dogru' : 'yanlis') : ''}`}
            disabled={c.id in sonuc}
            onClick={() => setSecili(c.id)}
          >
            <b>{j + 1}</b>
            <span>{c.elestiri}</span>
          </button>
        ))}
      </div>
      <div class="eslestir-sutun">
        <small class="sinav-baslik">{secili ? 'Düzeltmeyi seç' : 'Düzeltmeler'}</small>
        {h.duzeltmeler.map((c) => (
          <button key={c.id} class={`sinav-secenek duzeltme ${eslesen.has(c.id) ? 'dogru' : ''}`} disabled={!secili || eslesen.has(c.id)} onClick={() => duzeltmeSec(c.id)}>
            {eslesen.has(c.id) && <b>{h.ciftler.findIndex((x) => x.id === c.id) + 1}</b>}
            <span>{c.duzeltme}</span>
          </button>
        ))}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- Sıralama */

function Sirala({ p, tohum, disiplin, hazirlik, bitir }: PanelProps<'sirala'>) {
  const h = useMemo(() => siralaHazirla(p, tohum, disiplin, hazirlik), [tohum]);
  const [sira, setSira] = useState<string[]>([]);
  const bitti = useRef(false);
  const son = (l: string[]) => {
    if (bitti.current) return;
    bitti.current = true;
    const tam = [...l, ...h.gosterim.map((m) => m.id).filter((id) => !l.includes(id))];
    const ilk = h.set.maddeler[0];
    bitir({
      kademe: siralaKademe(h.set, tam),
      dokum: tam[0] === ilk.id ? 'En acil işi ilk sıraya koydun; gerisi masada konuşuldu.' : `İlk sırada "${ilk.metin.split(';')[0]}" olmalıydı.`,
    });
  };
  const kalan = useGeriSayim(h.sure, () => son(sira));
  const ac = (id: string) => setSira(sira.includes(id) ? sira.filter((x) => x !== id) : [...sira, id]);
  return (
    <>
      <SureCubugu kalan={kalan} toplam={h.sure} />
      <p class="sinav-baslik-buyuk">{h.set.baslik}</p>
      <div class="sirala-liste">
        {h.gosterim.map((m) => {
          const k = sira.indexOf(m.id);
          return (
            <button key={m.id} class={`sinav-secenek gundem ${k >= 0 ? 'secili' : ''}`} onClick={() => ac(m.id)}>
              <b>{k >= 0 ? k + 1 : ''}</b>
              <span>{m.metin}</span>
            </button>
          );
        })}
      </div>
      <Alt>
        <button class="ikincil-dugme" disabled={!sira.length} onClick={() => setSira([])}>
          Sıfırla
        </button>
        <button class="altin-dugme" disabled={sira.length < h.gosterim.length} onClick={() => son(sira)}>
          Toplantıyı aç
        </button>
      </Alt>
    </>
  );
}

/* ---------------------------------------------------------------- Mevzuat */

function Mevzuat({ p, tohum, disiplin, hazirlik, bitir, kendiMaddesi }: PanelProps<'mevzuat'> & { kendiMaddesi: boolean }) {
  const h = useMemo(() => mevzuatHazirla(p, tohum, disiplin, hazirlik), [tohum]);
  const t = h.taslak;
  // YÖK uyarlaması: disiplin ≥5 ise ilk yanlış işaret cezasız; kendi maddesi işaretli gelir.
  const u = useMemo(() => yokMevzuatUyarla(t, tohum, disiplin, kendiMaddesi), [tohum]);
  const [secili, setSecili] = useState<number | null>(null);
  const [ciftler, setCiftler] = useState<[number, number][]>([]);
  const [yanlis, setYanlis] = useState<[number, number] | null>(null);
  const bitti = useRef(false);
  const bulunan = ciftler.filter(([a, b]) => celiskiMi(t, a, b));
  const kilitli = new Set(bulunan.flat());
  const son = (l: [number, number][], gecikme = 0) => {
    if (bitti.current) return;
    bitti.current = true;
    const d = l.filter(([a, b]) => celiskiMi(t, a, b)).length;
    const cezasiz = Math.min(u.cezasiz, l.length - d);
    const not = cezasiz ? ' İlki disiplin sayesinde cezasız.' : '';
    bitir({ kademe: yokMevzuatKademe(t, l, u), dokum: `${t.celiskiler.length} çelişkiden ${d} tanesini buldun; ${l.length - d} yanlış işaret.${not}` }, gecikme);
  };
  const kalan = useGeriSayim(h.sure, () => son(ciftler));
  const dokun = (no: number) => {
    if (kilitli.has(no)) return;
    if (secili === null) return setSecili(no);
    if (secili === no) return setSecili(null);
    const c: [number, number] = [Math.min(secili, no), Math.max(secili, no)];
    const l = [...ciftler, c];
    setCiftler(l);
    setSecili(null);
    efekt(celiskiMi(t, c[0], c[1]) ? 'dogru' : 'yanlis');
    if (!celiskiMi(t, c[0], c[1])) {
      setYanlis(c);
      window.setTimeout(() => setYanlis(null), 700);
    } else if (l.filter(([a, b]) => celiskiMi(t, a, b)).length >= t.celiskiler.length) son(l, 400);
  };
  const ciftNo = (no: number) => bulunan.findIndex(([a, b]) => a === no || b === no);
  return (
    <>
      <SureCubugu kalan={kalan} toplam={h.sure} />
      <p class="sinav-baslik-buyuk">{t.baslik}</p>
      <div class="mevzuat-liste">
        {t.maddeler.map((m) => {
          const k = ciftNo(m.no);
          return (
            <button
              key={m.no}
              class={`sinav-secenek madde ${secili === m.no ? 'secili' : ''} ${k >= 0 ? `dogru cift-${k}` : ''} ${yanlis?.includes(m.no) ? 'yanlis' : ''}`}
              onClick={() => dokun(m.no)}
            >
              <b>Md. {m.no}</b>
              <span>
                {m.metin}
                {u.kendiMaddesi === m.no && <em class="madde-kendi">Senin maddendir</em>}
              </span>
            </button>
          );
        })}
      </div>
      <Alt>
        <span class="sinav-not">
          Çelişki {bulunan.length} / {t.celiskiler.length} · yanlış {ciftler.length - bulunan.length}
        </span>
        <button class="altin-dugme" onClick={() => son(ciftler)}>
          Teslim et
        </button>
      </Alt>
    </>
  );
}

/* ---------------------------------------------------------------- Bütçe */

function Butce({ p, tohum, disiplin, hazirlik, bitir, bayrak }: PanelProps<'butce'> & { bayrak: readonly string[] }) {
  const h = useMemo(() => tubitakButceUyarla(butceHazirla(p, tohum, disiplin, hazirlik), bayrak, disiplin, hazirlik, tohum), [tohum]);
  const [dagitim, setDagitim] = useState<number[]>(() => [...h.kilitli]);
  const bitti = useRef(false);
  const kilitToplam = h.kilitli.reduce((a, b) => a + b, 0);
  const kalanBirim = BUTCE_BIRIM - dagitim.reduce((a, b) => a + b, 0);
  const acikSayi = h.acik.filter(Boolean).length;
  const son = (d: number[]) => {
    if (bitti.current) return;
    bitti.current = true;
    const en = [...h.projeler].sort((a, b) => b.kalite - a.kalite)[0];
    const pay = d[h.projeler.indexOf(en)];
    const liste = kilitToplam ? ` Dağılımın ${kilitToplam} birimi listeden geldi.` : '';
    bitir({ kademe: butceKademe(h.projeler, d), dokum: `Panelin en güçlü dosyası "${en.baslik}" idi; ona %${pay * 10} verdin.${liste}` });
  };
  const kalan = useGeriSayim(h.sure, () => son(dagitim));
  const degis = (j: number, f: number) => {
    const v = dagitim[j] + f;
    if (v < h.kilitli[j] || v > BUTCE_PROJE_TAVAN || (f > 0 && kalanBirim <= 0)) return;
    setDagitim(dagitim.map((x, k) => (k === j ? v : x)));
  };
  return (
    <>
      <SureCubugu kalan={kalan} toplam={h.sure} />
      <p class="sinav-baslik-buyuk">
        {h.set.baslik} <span class="butce-kalan">Kalan {kalanBirim} / {BUTCE_BIRIM}</span>
      </p>
      <p class="butce-bilgi">
        Açık ipucu {acikSayi} / {h.projeler.length}
        {kilitToplam > 0 && ` · Listeden ${kilitToplam} birim`}
      </p>
      <div class="butce-liste">
        {h.projeler.map((pr, j) => (
          <article key={pr.id} class={`butce-proje ${dagitim[j] ? 'secili' : ''}`}>
            <div class="butce-metin">
              <strong>{pr.baslik}</strong>
              {h.acik[j] ? <p>{pr.ipucu}</p> : <p class="butce-ozet">{pr.ozet}</p>}
              {h.kilitli[j] > 0 && <small class="butce-liste-not">Listeden {h.kilitli[j]} birim</small>}
            </div>
            <div class="butce-ayar">
              <button class="mini-dugme" aria-label="Azalt" disabled={dagitim[j] <= h.kilitli[j]} onClick={() => degis(j, -1)}>
                −
              </button>
              <span class="butce-pay">
                {Array.from({ length: BUTCE_PROJE_TAVAN }, (_, k) => (
                  <i class={k < h.kilitli[j] ? 'dolu kilitli' : k < dagitim[j] ? 'dolu' : ''} />
                ))}
              </span>
              <button class="mini-dugme" aria-label="Artır" disabled={kalanBirim <= 0 || dagitim[j] >= BUTCE_PROJE_TAVAN} onClick={() => degis(j, 1)}>
                +
              </button>
            </div>
          </article>
        ))}
      </div>
      <Alt>
        <button class="altin-dugme" disabled={kalanBirim === BUTCE_BIRIM - kilitToplam} onClick={() => son(dagitim)}>
          Kararı imzala
        </button>
      </Alt>
    </>
  );
}
