/**
 * İşletme mekânının ana ekranı (ana tarz): Hasan kendi tezgâhının arkasında, ekranın çoğunu kaplar.
 * Gemini görselleri gelene kadar rektör chibisi, işletmeye özgü CSS duvarı ve tezgâhıyla durur.
 * Tezgâhın ve duvarın üstündeki eşyalar canlıdır: kuyruk, menü tahtası, kira kasası, mevsim
 * levhası, tarlalar; dokununca ilgili paneli açar. Hasan'a ve tezgâha dokunmak ana eylemdir.
 */
import Decimal from 'break_infinity.js';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { ISLETME_ODALARI } from '../data/sahneler';
import { UST_PAY, katman, odaYerlesim } from './Sahne';
import { IsletmeId, MEVSIM_ADI, URUNLER, kantinDalgasi } from '../data/isletme';
import { kasaKapasitesi } from '../engine/arsa';
import { buyumeSuresi, ekin, siloDolu, siloKapasitesi } from '../engine/ciftlik';
import { formatDuration, formatNumber } from '../engine/format';
import { argeVar } from '../engine/isletme';
import { kuyrukSiniri, tarif } from '../engine/kantin';
import type { GameState } from '../engine/state';
import { mevsim, mevsimKalan, saatDakika } from '../engine/zaman';
import type { PanelAdi } from './Kumanda';
import { saatYaz as saatYazi, tl } from './Isletme';
import { HATLAR, HAVA_ADI, PARCA_DEPO, YURT_DONEM_ADI } from '../data/isletme2';
import { donemCarpani, doluluk } from '../engine/yurt';
import { kalite, seramikUrun } from '../engine/seramik';
import { telifSaniye, yerSayisi } from '../engine/teknokent';
import { aktifUydu, firlatmaEngeli, pencere } from '../engine/uzay';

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

  // Oda görseli varsa (Gemini): prolog odaları gibi, Hasan tezgâhın arkasında.
  const oda = katman(mekan, 'oda') && katman(mekan, 'hasan') ? ISLETME_ODALARI[mekan] : undefined;
  const cerceve = useRef<HTMLDivElement | null>(null);
  const [yer, setYer] = useState<ReturnType<typeof odaYerlesim> | null>(null);
  const [balon, setBalon] = useState<{ id: number; text: string } | null>(null);
  const satir = useRef<Record<string, number>>({});
  const balonTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(balonTimer.current), []);
  useLayoutEffect(() => {
    const el = cerceve.current;
    if (!el || !oda) return;
    const olc = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setYer(odaYerlesim(r.width, r.height, oda));
    };
    olc();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(olc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [oda]);

  if (oda) {
    const px = (x: number, y: number, w: number, h: number) =>
      yer ? { left: `${yer.odaLeft + (x / 100) * yer.odaW}px`, top: `${yer.odaTop + (y / 100) * yer.odaH}px`, width: `${(w / 100) * yer.odaW}px`, height: `${(h / 100) * yer.odaH}px` } : {};
    const soyle = (id: string, lines: string[]) => {
      if (!lines.length) return;
      const i = satir.current[id] ?? 0;
      satir.current[id] = (i + 1) % lines.length;
      window.clearTimeout(balonTimer.current);
      setBalon({ id: fxId++, text: lines[i] });
      balonTimer.current = window.setTimeout(() => setBalon(null), 2600);
    };
    return (
      <div class={`sahne sahne-odali sahne-prolog is-oda is-${mekan}`} ref={cerceve}>
        {yer && (
          <div class="sahne-govde">
            <img class="oda-resim" src={katman(mekan, 'oda')} alt="" draggable={false} style={{ left: `${yer.odaLeft}px`, top: `${yer.odaTop}px`, width: `${yer.odaW}px`, height: `${yer.odaH}px` }} />
            <div class="oda-hasan" ref={govde} style={{ left: `${yer.hasanLeft}px`, top: `${yer.hasanTop}px`, width: `${yer.boy}px`, height: `${yer.boy}px`, clipPath: `inset(0 0 ${(1 - oda.kes) * 100}% 0)` }}>
              <div class="oda-hasan-ic sahne-gir">
                <img src={katman(mekan, 'hasan')} alt="" draggable={false} />
              </div>
            </div>
            <button
              class="sicak-nokta sicak-tikla"
              aria-label="Hasan"
              style={{ left: `${yer.hasanLeft + yer.boy * 0.25}px`, top: `${yer.hasanTop + yer.boy * oda.bas}px`, width: `${yer.boy * 0.5}px`, height: `${yer.boy * (oda.kes - oda.bas)}px` }}
              onClick={dokun}
            />
            <button class="sicak-nokta sicak-tikla" aria-label="Tezgâh" style={px(4, oda.masa * 100, 92, (oda.masaOn - oda.masa) * 100 + 12)} onClick={dokun} />
            {oda.nesneler.map((n) => (
              <button
                key={n.id}
                class="sicak-nokta oda-nesne"
                aria-label={n.label}
                title={n.label}
                style={px(n.x, n.y, n.w, n.h)}
                onClick={() => (n.panel ? onOpen(n.panel as PanelAdi) : soyle(n.id, n.lines))}
              />
            ))}
            <div class="is-bilgi" style={{ top: `${yer.odaTop + oda.masaOn * yer.odaH + 10}px` }}>
              <Duvar state={state} mekan={mekan} now={now} onOpen={onOpen} oda />
              <Tezgah state={state} mekan={mekan} now={now} onOpen={onOpen} />
            </div>
            {balon && (
              <div key={balon.id} class="balon" role="status" style={{ top: `${Math.max(UST_PAY + 30, yer.hasanTop + yer.boy * (oda.bas + 0.1))}px`, left: `${Math.min(yer.w * 0.6, yer.hasanLeft + yer.boy * 0.66)}px` }}>
                {balon.text}
              </div>
            )}
            {fx.map((f) => (
              <span key={f.id} class="fx-sayi" style={{ left: '50%', top: `${yer.masaY - 30}px` }}>
                {f.text}
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }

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
function Duvar({ state, mekan, now, onOpen, oda }: { state: GameState; mekan: IsletmeId; now: number; onOpen: (p: PanelAdi) => void; oda?: boolean }) {
  // Oda görselinde menü tahtası ve harita resmin kendisinde; yalnızca saat ve mevsim levhası kalır.
  if (oda && mekan === 'arsa') return null;
  if (mekan === 'yurt') {
    const y = state.isletme.yurt;
    const ay = new Date(now).getMonth();
    return (
      <>
        <div class={`levha donem-levha ${donemCarpani(now, state) >= 1.1 ? 'yogun' : ''}`}>
          <small>Akademik takvim</small>
          {YURT_DONEM_ADI(ay)}
          <b>×{String(donemCarpani(now, state)).replace('.', ',')}</b>
        </div>
{!oda && (
        <button class={`levha memnuniyet-levha ${y.memnuniyet < 40 ? 'kotu' : y.memnuniyet > 80 ? 'iyi' : ''}`} onClick={() => onOpen('yurt-hizmet')} aria-label="Memnuniyet">
          <strong>ŞİKÂYET KUTUSU</strong>
          <span class="memnuniyet-yuz" aria-hidden="true">{y.memnuniyet < 40 ? '☹' : y.memnuniyet > 80 ? '☺' : '•‿•'}</span>
          <small>Memnuniyet {Math.round(y.memnuniyet)}</small>
        </button>
        )}
      </>
    );
  }
  if (mekan === 'seramik') {
    const sr = state.isletme.seramik;
    const q = kalite(state);
    return (
      <button class={`levha isi-levha ${q >= 0.9 ? 'iyi' : q < 0.5 ? 'kotu' : ''}`} onClick={() => onOpen('firin')} aria-label="Fırın sıcaklığı">
        <small>{seramikUrun(sr.urun).ad}</small>
        <strong>{sr.sicaklik} °C</strong>
        <b>Kalite %{Math.round(q * 100)}</b>
      </button>
    );
  }
  if (mekan === 'teknokent') {
    // Oda görselinde demo day ekranı duvarda; levha gereksiz.
    if (oda) return null;
    const t = state.isletme.teknokent;
    return (
      <button class="levha pitch-levha" onClick={() => onOpen('girisim')} aria-label="Girişimler">
        <strong>DEMO DAY</strong>
        <span class="pitch-grafik" aria-hidden="true">
          <i /> <i /> <i /> <i />
        </span>
        <small>
          {t.girisimler.length}/{yerSayisi(state)} girişim · {t.patentler.length} patent
        </small>
      </button>
    );
  }
  if (mekan === 'uzay') {
    const p = pencere(now);
    return (
      <button class={`levha pencere-mini ${p.acik ? 'acik' : ''} hava-${p.hava}`} onClick={() => onOpen('firlatma')} aria-label="Fırlatma penceresi">
        <small>Fırlatma penceresi</small>
        <strong>{p.acik ? `AÇIK ${formatDuration((p.son - now) / 1000)}` : saatYazi(p.bas)}</strong>
        <b>{HAVA_ADI[p.hava]}</b>
      </button>
    );
  }
  if (mekan === 'kantin') {
    const [s, d] = saatDakika(now);
    const dalga = kantinDalgasi(s, d);
    if (oda) {
      return (
        <div class={`levha dalga-levha ${dalga.carpan >= 2 ? 'yogun' : ''}`}>
          <small>{String(s).padStart(2, '0')}:{String(d).padStart(2, '0')}</small>
          {dalga.ad}
          <b>×{String(dalga.carpan).replace('.', ',')}</b>
        </div>
      );
    }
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
  if (mekan === 'yurt') {
    const y = state.isletme.yurt;
    const dol = doluluk(state, now);
    return (
      <button class="tezgah-esya yurt-maket" onClick={() => onOpen('yurt-oda')} aria-label="Yurt binaları">
        <span class="maket" aria-hidden="true">
          {y.bloklar.map((kat, b) => (
            <span key={b} class="maket-blok">
              {Array.from({ length: kat }, (_, k) => (
                <i key={k} class={(k + 0.5) / kat <= dol ? 'isik' : ''} />
              ))}
            </span>
          ))}
        </span>
        <span class="tezgah-etiket">
          Doluluk %{Math.round(dol * 100)} · {tl(y.fiyat)}/ay
        </span>
      </button>
    );
  }
  if (mekan === 'seramik') {
    const sr = state.isletme.seramik;
    const q = kalite(state);
    return (
      <>
        <button class="tezgah-esya firinlar" onClick={() => onOpen('firin')} aria-label="Fırınlar">
          <span class="firin-sirasi" aria-hidden="true" style={{ '--isi': Math.max(0, (sr.sicaklik - 800) / 900) }}>
            {Array.from({ length: sr.firin }, (_, i) => (
              <i key={i} class="yanik" />
            ))}
          </span>
          <span class="tezgah-etiket">
            {sr.firin} fırın · %{Math.round(q * 100)}
          </span>
        </button>
        <button class="tezgah-esya siparis-esya" onClick={() => onOpen('siparis')} aria-label="Siparişler">
          <span class="siparis-kagit" aria-hidden="true">
            {sr.aktif.map((a) => (
              <i key={a.uid} style={{ '--o': Math.min(1, a.teslim / a.adet) }} />
            ))}
          </span>
          <span class="tezgah-etiket">Sipariş {sr.aktif.length}{sr.teklifler.length ? ` · ${sr.teklifler.length} teklif` : ''}</span>
        </button>
      </>
    );
  }
  if (mekan === 'teknokent') {
    const t = state.isletme.teknokent;
    return (
      <button class="tezgah-esya girisim-masalari" onClick={() => onOpen('girisim')} aria-label="Girişimler">
        <span class="girisim-cipleri" aria-hidden="true">
          {t.girisimler.map((g) => (
            <i key={g.uid} class={g.bitis === 0 ? 'bekliyor' : ''} style={{ '--o': g.bitis === 0 ? 1 : Math.min(1, 1 - Math.max(0, g.bitis - now) / g.sure) }} />
          ))}
          {Array.from({ length: Math.max(0, yerSayisi(state) - t.girisimler.length) }, (_, i) => (
            <i key={`b${i}`} class="bos" />
          ))}
        </span>
        <span class="tezgah-etiket">Telif {tl(telifSaniye(state))}/sn</span>
      </button>
    );
  }
  if (mekan === 'uzay') {
    const u = state.isletme.uzay;
    const hazir = !firlatmaEngeli(state, now);
    return (
      <>
        <button class="tezgah-esya parcalar" onClick={() => onOpen('hat')} aria-label="Parçalar">
          <span class="parca-cubuklar" aria-hidden="true">
            {HATLAR.map((h) => (
              <i key={h.id} style={{ '--o': Math.min(1, u.parca[h.id] / PARCA_DEPO) }} class={u.parca[h.id] >= 1 ? 'tamam' : ''} />
            ))}
          </span>
          <span class="tezgah-etiket">Parçalar</span>
        </button>
        <button class={`tezgah-esya roket-esya ${hazir ? 'hazir' : ''}`} onClick={() => onOpen('firlatma')} aria-label="Fırlatma rampası">
          <span class="roket-cizim" aria-hidden="true" />
          <span class="tezgah-etiket">{hazir ? 'HAZIR' : `${aktifUydu(state, now)} uydu`}</span>
        </button>
      </>
    );
  }
  if (mekan === 'kantin') {
    const k = state.isletme.kantin;
    const n = Math.floor(k.kuyruk);
    const kap = kuyrukSiniri(state);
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
