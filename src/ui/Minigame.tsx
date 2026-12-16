/**
 * Minigame'ler: evrak ve imza yarışı (rektörlük), kantin servis hızı (kantin), bağış kampanyası
 * yönetimi (vakıf), yönetim kurulu pazarlığı (holding), fırın nöbeti (seramik) ve parsel ihalesi (arsa).
 * Oyun 30 saniye sürer; her doğru hamle seri bonusuyla puan verir, ödül oyun sonunda ödenir.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { efekt, useMuzik } from '../ses';
import { useSayacSesi } from './sesYardim';
import { EVRAK_SAHTE, EVRAK_TEMIZ, FIRIN_NOBET, MAHALLELER, MINIGAMES, MinigameDef, PARSEL_IHALE } from '../data/isletme';
import { piyasa } from '../engine/zaman';
import { seramikUrun } from '../engine/seramik';
import { BAGISCILAR, PROJELER } from '../data/vakif';
import { PAZARLIK, TEMSILCILER } from '../data/holding';
import { GECE, GECE_FISILTI, HAKEM_KONULAR, HAKEM_KUSURLU, HAKEM_TEMIZ, ZIRVE_ANLASMALAR, ZIRVE_REKTORLERI } from '../data/yol';
import { geceRiskCarpani, pencereCarpani, puanDegeri, seriPuani } from '../engine/minigame';
import { tarif } from '../engine/kantin';
import type { GameState } from '../engine/state';
import { formatNumber } from '../engine/format';
import Decimal from 'break_infinity.js';

interface Props {
  id: MinigameDef['id'];
  state: GameState;
  onBitir: (puan: number) => void;
}

const rastgele = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

/** Oyunun ortak çerçevesi: süre, puan, seri; bitince sonuç kartı. */
export function Minigame({ id, state, onBitir }: Props) {
  const def = MINIGAMES.find((m) => m.id === id)!;
  const [kalan, setKalan] = useState(def.sure);
  const [puan, setPuan] = useState(0);
  const [seri, setSeri] = useState(0);
  const [dogru, setDogru] = useState(0);
  const [yanlis, setYanlis] = useState(0);
  const [geri, setGeri] = useState<{ n: number; ok: boolean } | null>(null);
  const bitti = kalan <= 0;
  // Puan değeri oyun başında sabitlenir: oyun sürerken gelir değişse de ödül tutarlı kalır.
  const deger = useRef(puanDegeri(state, id, Date.now()) * pencereCarpani(state, id));
  useMuzik(bitti ? null : 'minigame');
  useSayacSesi(kalan, !bitti);
  useEffect(() => {
    if (bitti) efekt(puan > 0 ? 'fanfar' : 'yanlis');
  }, [bitti]);

  useEffect(() => {
    if (bitti) return;
    const t = window.setInterval(() => setKalan((k) => Math.max(0, +(k - 0.1).toFixed(1))), 100);
    return () => window.clearInterval(t);
  }, [bitti]);

  const hamle = (ok: boolean, deger?: number) => {
    if (bitti) return;
    if (ok) {
      const s = seri + 1;
      // Seri uzadıkça doğru sesi hafifçe tırmanır.
      efekt('dogru', 1 + Math.min(s - 1, 10) * 0.03);
      setSeri(s);
      setPuan((p) => p + (deger ?? seriPuani(s)));
      setDogru((n) => n + 1);
    } else {
      efekt('yanlis');
      setSeri(0);
      setYanlis((n) => n + 1);
    }
    setGeri({ n: (geri?.n ?? 0) + 1, ok });
  };
  /** Sürekli puan (fırın nöbeti): seri ve geri bildirim yok. */
  const ekle = (d: number) => {
    if (!bitti) setPuan((p) => Math.min(FIRIN_NOBET.puanTavan, p + d));
  };
  const erkenBitir = () => setKalan(0);

  const birim = id === 'bagis' ? 'Fon' : id === 'gece' ? 'kara TL' : id === 'pazarlik' || def.mekan !== 'rektorluk' ? 'TL' : 'Bilgi';
  const odul = puan * deger.current;

  return (
    <div class="modal oyun-ekran" role="dialog" aria-modal="true" aria-label={def.ad}>
      <div class={`oyun-kart oyun-${id}`}>
        <h2 class="serit serit-buyuk">{def.ad}</h2>
        <div class="oyun-ust">
          <div class="oyun-sure" aria-label="Kalan süre">
            <div style={{ width: `${(kalan / def.sure) * 100}%` }} />
            <span>{Math.ceil(kalan)} sn</span>
          </div>
          <div class="oyun-puan">
            <strong>{puan.toFixed(1).replace('.', ',')}</strong>
            <small>{seri > 1 ? `Seri ×${seriPuani(seri).toFixed(1).replace('.', ',')}` : 'puan'}</small>
          </div>
        </div>
        {bitti ? (
          <div class="oyun-sonuc">
            <p>
              {id === 'firin'
                ? `İbre sürenin %${Math.round((puan / FIRIN_NOBET.puanTavan) * 100)} kadarında bantta kaldı. Fırın bir saat bundan payını alır.`
                : `${dogru} doğru, ${yanlis} yanlış.`}
            </p>
            {id === 'parsel' && puan >= PARSEL_IHALE.puanSayginlik && (
              <p class="oyun-ek">Saygınlık +{Math.min(PARSEL_IHALE.sayginlikTavan, Math.floor(puan / PARSEL_IHALE.puanSayginlik))}</p>
            )}
            <p class="oyun-odul">
              +{id === 'bagis' ? odul.toFixed(2).replace('.', ',') : formatNumber(new Decimal(odul))} {birim}
            </p>
            <button class="altin-dugme" onClick={() => onBitir(puan)}>
              Al
            </button>
          </div>
        ) : id === 'evrak' ? (
          <Evrak onHamle={hamle} />
        ) : id === 'bagis' ? (
          <Bagis onHamle={hamle} />
        ) : id === 'pazarlik' ? (
          <Pazarlik onHamle={hamle} />
        ) : id === 'zirve' ? (
          <Zirve onHamle={hamle} />
        ) : id === 'hakem' ? (
          <Hakem onHamle={hamle} />
        ) : id === 'firin' ? (
          <Firin state={state} sure={def.sure} onPuan={ekle} />
        ) : id === 'parsel' ? (
          <ParselIhale sure={def.sure} onHamle={hamle} onBitti={erkenBitir} />
        ) : id === 'gece' ? (
          <Gece onHamle={hamle} risk={geceRiskCarpani(state)} />
        ) : (
          <Servis state={state} onHamle={hamle} seri={seri} />
        )}
        {geri && !bitti && <div key={geri.n} class={`oyun-geri ${geri.ok ? 'iyi' : 'kotu'}`}>{geri.ok ? '✓' : '✗'}</div>}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Evrak */

interface Belge {
  n: number;
  konu: string;
  satirlar: string[];
  sahte: boolean;
}

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

function yeniBelge(n: number): Belge {
  const satirlar = [
    `Tarih: ${1 + Math.floor(Math.random() * 28)} ${rastgele(AYLAR)}`,
    `Tutar: ${(Math.floor(Math.random() * 90) + 5) * 1000} TL`,
    'İmza: Prof. Dr. Hasan Mandal',
  ];
  const sahte = Math.random() < 0.4;
  if (sahte) satirlar[Math.floor(Math.random() * satirlar.length)] = rastgele(EVRAK_SAHTE);
  return { n, konu: rastgele(EVRAK_TEMIZ), satirlar, sahte };
}

function Evrak({ onHamle }: { onHamle: (ok: boolean) => void }) {
  const [b, setB] = useState(() => yeniBelge(0));
  const karar = (imzala: boolean) => {
    onHamle(imzala !== b.sahte);
    setB(yeniBelge(b.n + 1));
  };
  return (
    <div class="evrak-alan">
      <article key={b.n} class="belge">
        <header>T.C. İSTANBUL TEKNİK ÜNİVERSİTESİ · REKTÖRLÜK</header>
        <h3>{b.konu}</h3>
        {b.satirlar.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </article>
      <div class="oyun-dugmeler">
        <button class="oyun-dugme reddet" onClick={() => karar(false)}>
          Reddet
        </button>
        <button class="oyun-dugme imzala" onClick={() => karar(true)}>
          İmzala
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Servis */

const ISIMLER = ['Ayşe', 'Mert', 'Zeynep', 'Can', 'Elif', 'Burak', 'Deniz', 'Ece', 'Emre', 'Selin', 'Kaan', 'Ada'];
const SABIR = 4.5;

function Servis({ state, onHamle, seri }: { state: GameState; onHamle: (ok: boolean) => void; seri: number }) {
  const menu = state.isletme.kantin.menu.map(tarif).filter((t) => !!t);
  const yeni = (n: number) => ({ n, isim: rastgele(ISIMLER), siparis: rastgele(menu)!.id });
  const [m, setM] = useState(() => yeni(0));
  // Seri uzadıkça öğrenciler sabırsızlanır.
  const sabir = Math.max(1.8, SABIR - seri * 0.15);
  const [kalan, setKalan] = useState(sabir);
  const ref = useRef(m.n);
  ref.current = m.n;

  useEffect(() => {
    setKalan(sabir);
    const t = window.setInterval(() => {
      setKalan((k) => {
        const n = k - 0.1;
        if (n <= 0) {
          onHamle(false);
          setM(yeni(ref.current + 1));
          return sabir;
        }
        return n;
      });
    }, 100);
    return () => window.clearInterval(t);
  }, [m.n]);

  const sec = (id: string) => {
    onHamle(id === m.siparis);
    setM(yeni(m.n + 1));
  };

  return (
    <div class="servis-alan">
      <div key={m.n} class="musteri">
        <span class="musteri-ad">{m.isim}</span>
        <div class="musteri-balon">{tarif(m.siparis)?.ad} lütfen!</div>
        <div class="sabir">
          <div style={{ width: `${Math.max(0, kalan / sabir) * 100}%` }} />
        </div>
      </div>
      <div class="menu-dugmeler">
        {menu.map((t) => (
          <button key={t!.id} class="oyun-dugme menu-secim" onClick={() => sec(t!.id)}>
            {t!.ad}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Bağış kampanyası */

function Bagis({ onHamle }: { onHamle: (ok: boolean) => void }) {
  const [n, setN] = useState(0);
  const [b, setB] = useState(() => rastgele(BAGISCILAR));
  const sec = (proje: string) => {
    onHamle(proje === b.proje);
    let y = rastgele(BAGISCILAR);
    while (y === b) y = rastgele(BAGISCILAR);
    setB(y);
    setN((x) => x + 1);
  };
  return (
    <div class="bagis-alan">
      <article key={n} class="bagisci">
        <span class="bagisci-ad">{b.ad}</span>
        <p>{b.metin}</p>
      </article>
      <div class="menu-dugmeler">
        {PROJELER.map((p) => (
          <button key={p.id} class="oyun-dugme menu-secim" onClick={() => sec(p.id)}>
            {p.ad}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Kurul pazarlığı */

function Pazarlik({ onHamle }: { onHamle: (ok: boolean, deger?: number) => void }) {
  const yeni = (n: number) => ({ n, kisi: rastgele(TEMSILCILER), teklif: PAZARLIK.acilis, sabir: PAZARLIK.sabir });
  const [m, setM] = useState(() => yeni(0));
  const [kalkti, setKalkti] = useState(false);
  const arada = (a: number[]) => a[0] + Math.random() * (a[1] - a[0]);
  const bastir = () => {
    if (kalkti) return;
    const sabir = m.sabir - arada(PAZARLIK.kayip);
    if (sabir <= 0) {
      onHamle(false);
      setKalkti(true);
      window.setTimeout(() => {
        setKalkti(false);
        setM(yeni(m.n + 1));
      }, 700);
      return;
    }
    setM({ ...m, teklif: m.teklif + arada(PAZARLIK.artis), sabir });
  };
  const anlas = () => {
    if (kalkti) return;
    onHamle(true, m.teklif);
    setM(yeni(m.n + 1));
  };
  return (
    <div class="pazarlik-alan">
      <article key={m.n} class={`temsilci ${kalkti ? 'kalkti' : ''}`}>
        <span class="bagisci-ad">{m.kisi.ad}</span>
        <p>{kalkti ? 'Masadan kalktı. "Bu şartlarla olmaz."' : m.kisi.metin}</p>
        <div class="teklif">
          <small>Teklif</small>
          <strong>×{m.teklif.toFixed(2).replace('.', ',')}</strong>
        </div>
        <div class="sabir">
          <div style={{ width: `${Math.max(0, m.sabir / PAZARLIK.sabir) * 100}%` }} />
        </div>
        <small class="sabir-yazi">Sabrı</small>
      </article>
      <div class="oyun-dugmeler">
        <button class="oyun-dugme reddet" onClick={bastir}>
          Bastır
        </button>
        <button class="oyun-dugme imzala" onClick={anlas}>
          Anlaş
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Rektörler zirvesi */

function Zirve({ onHamle }: { onHamle: (ok: boolean) => void }) {
  const [n, setN] = useState(0);
  const [r, setR] = useState(() => rastgele(ZIRVE_REKTORLERI));
  const sec = (a: string) => {
    onHamle(a === r.anlasma);
    let y = rastgele(ZIRVE_REKTORLERI);
    while (y === r) y = rastgele(ZIRVE_REKTORLERI);
    setR(y);
    setN((x) => x + 1);
  };
  return (
    <div class="bagis-alan zirve-alan">
      <article key={n} class="bagisci zirve-rektor">
        <span class="bagisci-ad">{r.ad}</span>
        <p>{r.metin}</p>
      </article>
      <div class="menu-dugmeler">
        {ZIRVE_ANLASMALAR.map((a) => (
          <button key={a.id} class="oyun-dugme menu-secim" onClick={() => sec(a.id)}>
            {a.ad}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Hakem masası */

interface Makale {
  n: number;
  konu: string;
  satirlar: string[];
  kusurlu: boolean;
}

function yeniMakale(n: number): Makale {
  const havuz = [...HAKEM_TEMIZ].sort(() => Math.random() - 0.5);
  const satirlar = havuz.slice(0, 3);
  const kusurlu = Math.random() < 0.45;
  if (kusurlu) satirlar[Math.floor(Math.random() * satirlar.length)] = rastgele(HAKEM_KUSURLU);
  return { n, konu: rastgele(HAKEM_KONULAR), satirlar, kusurlu };
}

function Hakem({ onHamle }: { onHamle: (ok: boolean) => void }) {
  const [m, setM] = useState(() => yeniMakale(0));
  const karar = (kabul: boolean) => {
    onHamle(kabul !== m.kusurlu);
    setM(yeniMakale(m.n + 1));
  };
  return (
    <div class="evrak-alan">
      <article key={m.n} class="belge makale">
        <header>BİLİM DEVLETİ · HAKEM DEĞERLENDİRMESİ</header>
        <h3>{m.konu}</h3>
        {m.satirlar.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </article>
      <div class="oyun-dugmeler">
        <button class="oyun-dugme reddet" onClick={() => karar(false)}>
          Ret
        </button>
        <button class="oyun-dugme imzala" onClick={() => karar(true)}>
          Kabul
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Gece vardiyası */

function Gece({ onHamle, risk: riskCarpani }: { onHamle: (ok: boolean, deger?: number) => void; risk: number }) {
  const yeni = (n: number) => ({ n, kasa: 0, toplam: 0, risk: 0, fisilti: rastgele(GECE_FISILTI) });
  const [m, setM] = useState(() => yeni(0));
  const [yakalandi, setYakalandi] = useState(false);
  const arada = (a: number[]) => a[0] + Math.random() * (a[1] - a[0]);
  const tasi = () => {
    if (yakalandi) return;
    const risk = m.risk + arada(GECE.risk) * riskCarpani;
    if (risk >= GECE.esik) {
      onHamle(false);
      setYakalandi(true);
      window.setTimeout(() => {
        setYakalandi(false);
        setM(yeni(m.n + 1));
      }, 700);
      return;
    }
    setM({ ...m, kasa: m.kasa + 1, toplam: m.toplam + arada(GECE.kasa), risk, fisilti: rastgele(GECE_FISILTI) });
  };
  const kapat = () => {
    if (yakalandi || m.kasa === 0) return;
    onHamle(true, m.toplam);
    setM(yeni(m.n + 1));
  };
  return (
    <div class="pazarlik-alan gece-alan">
      <article key={m.n} class={`temsilci gece-kart ${yakalandi ? 'kalkti' : ''}`}>
        <span class="bagisci-ad">Bodrum kat, kasa dairesi</span>
        <p>{yakalandi ? 'Bekçi feneri yüzüne tuttu. Bu parti gitti.' : m.kasa ? m.fisilti : 'Koridor sessiz. İlk kasayı taşı.'}</p>
        <div class="teklif">
          <small>Taşınan</small>
          <strong>
            {m.kasa} kasa · ×{m.toplam.toFixed(1).replace('.', ',')}
          </strong>
        </div>
        <div class="sabir gece-risk">
          <div style={{ width: `${Math.min(1, m.risk / GECE.esik) * 100}%` }} />
        </div>
        <small class="sabir-yazi">Göze batma</small>
      </article>
      <div class="oyun-dugmeler">
        <button class="oyun-dugme reddet" onClick={tasi}>
          Taşı
        </button>
        <button class="oyun-dugme imzala" disabled={m.kasa === 0} onClick={kapat}>
          Kapat
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Fırın nöbeti */

/** Basılı tut: ısıt. Bırak: soğusun. İbre ideal bantta kaldıkça puan birikir. */
function Firin({ state, sure, onPuan }: { state: GameState; sure: number; onPuan: (d: number) => void }) {
  const urun = seramikUrun(state.isletme.seramik.urun);
  const FIRIN_ALT = urun.ideal - 400;
  const FIRIN_UST = urun.ideal + 400;
  const [t, setT] = useState(urun.ideal - 180);
  const [bant, setBant] = useState(urun.ideal);
  const [icerde, setIcerde] = useState(false);
  const basili = useRef(false);
  const fiz = useRef({ t: urun.ideal - 180, v: 0, faz: Math.random() * 6 });
  useEffect(() => {
    const adim = 0.05;
    const id = window.setInterval(() => {
      const f = fiz.current;
      f.v += (basili.current ? 520 : -460) * adim;
      f.v *= 0.9;
      f.t = Math.max(FIRIN_ALT, Math.min(FIRIN_UST, f.t + f.v * adim));
      f.faz += adim * 0.55;
      const merkez = urun.ideal + Math.sin(f.faz) * 70 + Math.sin(f.faz * 2.3) * 25;
      const ic = Math.abs(f.t - merkez) <= FIRIN_NOBET.bant / 2;
      if (ic) onPuan((FIRIN_NOBET.puanTavan * adim) / sure);
      setT(f.t);
      setBant(merkez);
      setIcerde(ic);
    }, 50);
    return () => window.clearInterval(id);
  }, []);
  const yuzde = (x: number) => ((x - FIRIN_ALT) / (FIRIN_UST - FIRIN_ALT)) * 100;
  const bas = (v: boolean) => (e: Event) => {
    e.preventDefault();
    basili.current = v;
  };
  return (
    <div class="firin-alan">
      <p class="firin-urun">
        {urun.ad}: ideal {urun.ideal} °C
      </p>
      <div class={`firin-gosterge ${icerde ? 'icerde' : ''}`} aria-label="Fırın sıcaklığı">
        <div class="firin-bant" style={{ bottom: `${yuzde(bant - FIRIN_NOBET.bant / 2)}%`, height: `${yuzde(FIRIN_ALT + FIRIN_NOBET.bant)}%` }} />
        <div class="firin-ibre" style={{ bottom: `${yuzde(t)}%` }}>
          <span>{Math.round(t)} °C</span>
        </div>
      </div>
      <button
        class="oyun-dugme imzala firin-dugme"
        onPointerDown={bas(true)}
        onPointerUp={bas(false)}
        onPointerLeave={bas(false)}
        onPointerCancel={bas(false)}
        onContextMenu={(e) => e.preventDefault()}
      >
        Basılı tut: körükle
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------- Parsel ihalesi */

interface Dosya {
  n: number;
  semt: string;
  metrekare: number;
  endeks: number;
  istenen: number;
  kelepir: boolean;
}

function yeniDosya(n: number): Dosya {
  const m = rastgele(MAHALLELER);
  const endeks = Math.round((m.deger / 100) * piyasa(m, Date.now()));
  const metrekare = 80 + Math.round(Math.random() * 40) * 10;
  const kelepir = Math.random() < 0.5;
  const sapma = kelepir ? 0.62 + Math.random() * 0.28 : 1.15 + Math.random() * 0.4;
  return { n, semt: m.ad, metrekare, endeks, istenen: Math.round(endeks * metrekare * sapma), kelepir };
}

const tl = (x: number) => formatNumber(new Decimal(x));

/** Dosyalar kayarak gelir: kelepire onay, şişirilmişe pas. Süresi geçen dosya kaçmış sayılır. */
function ParselIhale({ sure, onHamle, onBitti }: { sure: number; onHamle: (ok: boolean) => void; onBitti: () => void }) {
  const omur = sure / PARSEL_IHALE.dosya;
  const [d, setD] = useState(() => yeniDosya(0));
  const [kalan, setKalan] = useState(omur);
  const sonraki = (ok: boolean) => {
    onHamle(ok);
    if (d.n + 1 >= PARSEL_IHALE.dosya) {
      onBitti();
      return;
    }
    setD(yeniDosya(d.n + 1));
    setKalan(omur);
  };
  useEffect(() => {
    const id = window.setInterval(() => setKalan((k) => k - 0.1), 100);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (kalan <= 0) sonraki(false);
  }, [kalan <= 0]);
  return (
    <div class="parsel-alan">
      <p class="parsel-sayac">
        Dosya {d.n + 1} / {PARSEL_IHALE.dosya}
      </p>
      <article key={d.n} class="parsel-dosya">
        <header>
          <strong>{d.semt}</strong>
          <small>{d.metrekare} m²</small>
        </header>
        <dl>
          <div>
            <dt>Piyasa endeksi</dt>
            <dd>{tl(d.endeks)} TL/m²</dd>
          </div>
          <div class="istenen">
            <dt>İstenen</dt>
            <dd>{tl(d.istenen / d.metrekare)} TL/m²</dd>
          </div>
          <div>
            <dt>Toplam</dt>
            <dd>{tl(d.istenen)} TL</dd>
          </div>
        </dl>
        <div class="parsel-omur">
          <div style={{ width: `${Math.max(0, kalan / omur) * 100}%` }} />
        </div>
      </article>
      <div class="oyun-dugmeler">
        <button class="oyun-dugme reddet" onClick={() => sonraki(!d.kelepir)}>
          Pas
        </button>
        <button class="oyun-dugme imzala" onClick={() => sonraki(d.kelepir)}>
          Onayla
        </button>
      </div>
    </div>
  );
}
