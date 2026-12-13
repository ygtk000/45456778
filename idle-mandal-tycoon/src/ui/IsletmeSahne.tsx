/**
 * İşletme mekânının ana ekranı (ana tarz): Hasan kendi tezgâhının arkasında, ekranın çoğunu kaplar.
 * Gemini görselleri gelene kadar rektör chibisi, işletmeye özgü CSS duvarı ve tezgâhıyla durur.
 * Tezgâhın ve duvarın üstündeki eşyalar canlıdır: kuyruk, menü tahtası, kira kasası, mevsim
 * levhası, tarlalar; dokununca ilgili paneli açar. Hasan'a ve tezgâha dokunmak ana eylemdir.
 */
import Decimal from 'break_infinity.js';
import { useEffect, useRef, useState } from 'preact/hooks';
import { IsletmeId, MEVSIM_ADI, URUNLER, kantinDalgasi } from '../data/isletme';
import { kasaKapasitesi } from '../engine/arsa';
import { buyumeSuresi, ekin, siloDolu, siloKapasitesi } from '../engine/ciftlik';
import { formatDuration, formatNumber } from '../engine/format';
import { argeVar } from '../engine/isletme';
import { kuyrukKapasitesi, tarif } from '../engine/kantin';
import type { GameState } from '../engine/state';
import { mevsim, mevsimKalan, saatDakika } from '../engine/zaman';
import type { PanelAdi } from './Kumanda';
import { tl } from './Isletme';

const KATMANLAR = import.meta.glob('../assets/katman/8/hasan-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const hasan = (ad: string) => KATMANLAR[`../assets/katman/8/hasan-${ad}.webp`];

interface Fx {
  id: number;
  x: number;
  y: number;
  text: string;
}

interface Props {
  state: GameState;
  mekan: IsletmeId;
  now: number;
  /** Ana düğmeden gelen eylem sayacı ve son eylemin yazısı (ör. "+12 TL"). */
  pulse: number;
  gainText: string;
  /** Hasan'ın ruh hâli (rektörlükteki pozlarla aynı). */
  mood: string;
  onEylem: () => void;
  onOpen: (p: PanelAdi) => void;
}

let fxId = 1;

export function IsletmeSahne({ state, mekan, now, pulse, gainText, mood, onEylem, onOpen }: Props) {
  const [fx, setFx] = useState<Fx[]>([]);
  const [eylem, setEylem] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const govde = useRef<HTMLDivElement | null>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const oynat = (x: number, y: number, text: string) => {
    const f = { id: fxId++, x, y, text };
    setFx((l) => [...l, f].slice(-12));
    window.setTimeout(() => setFx((l) => l.filter((e) => e.id !== f.id)), 950);
    setEylem(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setEylem(false), 420);
    const el = govde.current;
    if (el) {
      el.classList.remove('sahne-bas');
      void el.offsetWidth;
      el.classList.add('sahne-bas');
    }
  };

  // Ana düğmeden gelen eylem: yazı tezgâhın üstünde yükselir.
  const ilk = useRef(pulse);
  useEffect(() => {
    if (pulse !== ilk.current) oynat(50, 52, gainText);
  }, [pulse]);

  // Dokunuş ana eylemi çağırır; yükselen yazıyı pulse efekti oynatır.
  const dokun = () => onEylem();

  return (
    <div class={`sahne is-sahne is-${mekan}`}>
      <div class="is-duvar" aria-hidden="true" />
      <Duvar state={state} mekan={mekan} now={now} onOpen={onOpen} />
      <div class="is-govde" ref={govde}>
        <img class={`is-hasan ${eylem ? 'is-hasan-eylem' : ''}`} src={(eylem ? hasan('eylem') : hasan(mood)) ?? hasan('mutlu')} alt="" draggable={false} />
        <button class="sicak-nokta is-hasan-dokun" aria-label="Hasan" onClick={dokun} />
      </div>
      <div class="is-tezgah">
        <button class="is-tezgah-ust" aria-label="Tezgâh" onClick={dokun} />
        <div class="is-tezgah-on" aria-hidden="true" />
        <Tezgah state={state} mekan={mekan} now={now} onOpen={onOpen} />
      </div>
      {fx.map((f) => (
        <span key={f.id} class="fx-sayi" style={{ left: `${f.x}%`, top: `${f.y}%` }}>
          {f.text}
        </span>
      ))}
    </div>
  );
}

/** Duvardaki canlı levhalar. */
function Duvar({ state, mekan, now, onOpen }: { state: GameState; mekan: IsletmeId; now: number; onOpen: (p: PanelAdi) => void }) {
  if (mekan === 'kantin') {
    const [s, d] = saatDakika(now);
    const dalga = kantinDalgasi(s, d);
    return (
      <>
        <button class="levha menu-tahtasi" onClick={() => onOpen('menu')} aria-label="Menü tahtası">
          <strong>MENÜ</strong>
          {state.isletme.kantin.menu.map((id) => {
            const t = tarif(id);
            return t ? (
              <span key={id}>
                {t.ad} <b>{t.fiyat}₺</b>
              </span>
            ) : null;
          })}
        </button>
        <div class={`levha dalga-levha ${dalga.carpan >= 2 ? 'yogun' : ''}`}>
          <small>{String(s).padStart(2, '0')}:{String(d).padStart(2, '0')}</small>
          {dalga.ad}
          <b>×{String(dalga.carpan).replace('.', ',')}</b>
        </div>
      </>
    );
  }
  if (mekan === 'arsa') {
    return (
      <button class="levha harita-levha" onClick={() => onOpen('harita')} aria-label="Şehir haritası">
        <strong>İSTANBUL</strong>
        <span class="harita-cizim" aria-hidden="true">
          {state.isletme.arsa.parseller.map((p, i) => (
            <i key={i} class={p.bina ? (p.insaatBitis !== undefined ? 'insaat' : 'bina') : 'arsa'} />
          ))}
        </span>
        <small>{state.isletme.arsa.parseller.length} parsel</small>
      </button>
    );
  }
  const mv = mevsim(now);
  return (
    <div class={`levha mevsim-levha mevsim-${mv}`}>
      <strong>{MEVSIM_ADI[mv]}</strong>
      <small>{formatDuration(mevsimKalan(now) / 1000)} kaldı</small>
    </div>
  );
}

/** Tezgâhın üstündeki canlı eşyalar. */
function Tezgah({ state, mekan, now, onOpen }: { state: GameState; mekan: IsletmeId; now: number; onOpen: (p: PanelAdi) => void }) {
  if (mekan === 'kantin') {
    const k = state.isletme.kantin;
    const n = Math.floor(k.kuyruk);
    const kap = kuyrukKapasitesi(k);
    return (
      <button class="tezgah-esya kuyruk" onClick={() => onOpen('mutfak')} aria-label="Kuyruk">
        <span class="kuyruk-insanlar" aria-hidden="true">
          {Array.from({ length: Math.min(10, n) }, (_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </span>
        <span class="tezgah-etiket">
          Kuyruk {n}/{Math.floor(kap)}
        </span>
      </button>
    );
  }
  if (mekan === 'arsa') {
    const a = state.isletme.arsa;
    const eT = argeVar(state, 'e-tahsilat');
    const kap = kasaKapasitesi(state, now);
    const oran = eT ? 1 : kap > 0 ? Math.min(1, a.kasa / kap) : 0;
    return (
      <div class="tezgah-esya kasa">
        <span class="kasa-kutu" aria-hidden="true">
          <i style={{ height: `${oran * 100}%` }} />
        </span>
        <span class="tezgah-etiket">{eT ? 'E-tahsilat' : `Kasa ${tl(a.kasa)}${oran >= 1 ? ' · DOLU' : ''}`}</span>
      </div>
    );
  }
  const c = state.isletme.ciftlik;
  return (
    <>
      <button class="tezgah-esya tarlalar" onClick={() => onOpen('tarla')} aria-label="Tarlalar">
        <span class="tarla-seridi" aria-hidden="true">
          {c.tarlalar.map((t, i) => {
            const e = t.ekin && ekin(t.ekin);
            const oran = e && t.hazir !== undefined ? 1 - Math.max(0, t.hazir - now) / buyumeSuresi(state, e) : 0;
            return <i key={i} class={e ? (oran >= 1 ? 'olgun' : 'buyuyor') : 'bos'} style={{ '--o': Math.min(1, oran) }} title={e ? URUNLER[e.id].ad : 'Boş'} />;
          })}
        </span>
        <span class="tezgah-etiket">Tarlalar</span>
      </button>
      <button class="tezgah-esya silo-esya" onClick={() => onOpen('silo')} aria-label="Silo">
        <span class="kasa-kutu" aria-hidden="true">
          <i style={{ height: `${Math.min(1, siloDolu(state) / siloKapasitesi(state)) * 100}%` }} />
        </span>
        <span class="tezgah-etiket">Silo {formatNumber(new Decimal(siloDolu(state)))}</span>
      </button>
    </>
  );
}
