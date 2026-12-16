import type { ComponentChildren } from 'preact';
import { formatNumber } from '../engine/format';
import type { GameState } from '../engine/state';
import { type Adim, type BedelFn, type Birim, topluOnizle, topluUygula, TOPLU_TAVAN } from '../engine/toplu';
import { MIKTARLAR, useAlimMiktari, useBasiliTut } from './alim';
import { Ikon } from './Ikon';
import { ses } from '../ses';

/** ×1 · ×10 · ×100 · Maks seçici. Bütün yükseltme listelerinde ortak, seçim hatırlanır. */
export function AlimSecici() {
  const [m, setM] = useAlimMiktari();
  return (
    <div class="alim-secici" role="radiogroup" aria-label="Alım miktarı">
      <span class="alim-etiket">Alım</span>
      {MIKTARLAR.map((x) => (
        <button key={String(x)} role="radio" aria-checked={m === x} class={m === x ? 'secili' : ''} onClick={() => setM(x)}>
          {x === 'maks' ? 'Maks' : `×${x}`}
        </button>
      ))}
    </div>
  );
}

/**
 * Seviye/adet artıran düğme: seçili miktar kadar alır, basılı tutulunca tekrar eder.
 * Düğme seçili miktarın toplam bedelini, altında kaç birime denk geldiğini gösterir.
 */
export function TopluDugme({
  state,
  onSet,
  adim,
  bedel,
  birim,
  onek,
}: {
  state: GameState;
  onSet: (s: GameState) => void;
  adim: Adim;
  bedel: BedelFn;
  birim: Birim;
  /** Bedelden önce yazılan kısa söz ("Sv+", "Kat"). */
  onek?: string;
}) {
  const [m] = useAlimMiktari();
  const o = topluOnizle(state, adim, bedel, birim, m);
  const ok = o.yeter;
  const basili = useBasiliTut(() => {
    const hedef = m === 'maks' ? TOPLU_TAVAN : m;
    const r = topluUygula(state, adim, hedef);
    // ×N tam alınamıyorsa hiç almaz; Maks paranın yettiği kadar alır.
    if (r.adet > 0 && (m === 'maks' || r.adet >= Math.min(hedef, o.adet))) {
      // Basılı tutunca alımlar art arda gelir: kombo perdesi tırmanır.
      ses.tik(r.adet > 1 ? 'topluAlim' : 'alim');
      onSet(r.state);
    }
  }, ok);
  const deger = formatNumber(o.bedel);
  return (
    <button class={`fiyat toplu ${m !== 1 ? 'coklu' : ''}`} disabled={!ok} data-ses {...basili}>
      <Ikon ad={birim === 'tl' ? 'tl' : 'bilgi'} boyut={16} />
      <span class="toplu-bedel">
        {onek ? `${onek} ` : ''}
        {deger}
        {birim === 'tl' ? ' TL' : ''}
      </span>
      {m !== 1 && <span class="toplu-adet">×{o.adet}</span>}
    </button>
  );
}

/** Basılı tutunca tekrar eden sade düğme (tek birimlik ağaç düğümleri için). */
export function TekrarDugme({
  etkin,
  onAl,
  children,
  class: sinif = 'fiyat',
}: {
  etkin: boolean;
  onAl: () => void;
  children: ComponentChildren;
  class?: string;
}) {
  const basili = useBasiliTut(() => {
    ses.tik('alim');
    onAl();
  }, etkin);
  return (
    <button class={sinif} disabled={!etkin} data-ses {...basili}>
      {children}
    </button>
  );
}
