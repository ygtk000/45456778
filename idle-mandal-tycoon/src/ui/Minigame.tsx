/**
 * İki minigame: evrak ve imza yarışı (rektörlük), kantin servis hızı (kantin).
 * Oyun 30 saniye sürer; her doğru hamle seri bonusuyla puan verir, ödül oyun sonunda ödenir.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { EVRAK_SAHTE, EVRAK_TEMIZ, MINIGAMES, MinigameDef } from '../data/isletme';
import { puanDegeri, seriPuani } from '../engine/minigame';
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
  const deger = useRef(puanDegeri(state, id, Date.now()));

  useEffect(() => {
    if (bitti) return;
    const t = window.setInterval(() => setKalan((k) => Math.max(0, +(k - 0.1).toFixed(1))), 100);
    return () => window.clearInterval(t);
  }, [bitti]);

  const hamle = (ok: boolean) => {
    if (bitti) return;
    if (ok) {
      const s = seri + 1;
      setSeri(s);
      setPuan((p) => p + seriPuani(s));
      setDogru((n) => n + 1);
    } else {
      setSeri(0);
      setYanlis((n) => n + 1);
    }
    setGeri({ n: (geri?.n ?? 0) + 1, ok });
  };

  const birim = def.mekan === 'rektorluk' ? 'Bilgi' : 'TL';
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
              {dogru} doğru, {yanlis} yanlış.
            </p>
            <p class="oyun-odul">
              +{formatNumber(new Decimal(odul))} {birim}
            </p>
            <button class="altin-dugme" onClick={() => onBitir(puan)}>
              Al
            </button>
          </div>
        ) : id === 'evrak' ? (
          <Evrak onHamle={hamle} />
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
