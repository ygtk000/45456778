import Decimal from 'break_infinity.js';
import { useState } from 'preact/hooks';
import { buy, canBuy, currentChapter, isUnlocked, upgradeCost } from '../engine/game';
import { formatNumber } from '../engine/format';
import type { GameState } from '../engine/state';
import { Ikon } from './Ikon';

const STAT_LABEL = { sevilirlik: 'Sevilirlik', sayginlik: 'Saygınlık' } as const;

/** Bölümün yükseltmeleri, dükkân kartları olarak. */
export function Gelisim({ state, onBuy }: { state: GameState; onBuy: (next: GameState) => void }) {
  const chapter = currentChapter(state);
  // Satın alınan kart kısa bir an parlar.
  const [flash, setFlash] = useState<{ id: string; n: number } | null>(null);
  return (
    <ul class="kartlar">
      {chapter.upgrades.map((u) => {
        const owned = state.owned[u.id] ?? 0;
        const unlocked = isUnlocked(state, u);
        const ok = canBuy(state, u);
        const lit = flash?.id === u.id;
        return (
          <li key={lit ? `${u.id}-${flash!.n}` : u.id} class={`kart ${unlocked ? '' : 'kilitli'} ${lit ? 'parla' : ''}`}>
            <div class="kart-ust">
              <strong>{u.name}</strong>
              {owned > 0 && <span class="kart-adet">x{owned}</span>}
            </div>
            <p class="kart-aciklama">{u.desc}</p>
            <div class={`kart-etki etki-${u.kind}`}>
              +{formatNumber(new Decimal(u.amount))} {u.kind === 'click' ? 'her dokunuşta' : 'saniyede'}
            </div>
            {!unlocked && u.requires ? (
              <div class="kart-kilit">
                <Ikon ad="kilit" boyut={16} /> {STAT_LABEL[u.requires.stat]} en az {u.requires.min}
              </div>
            ) : (
              <button
                class="fiyat"
                disabled={!ok}
                onClick={() => {
                  onBuy(buy(state, u));
                  setFlash({ id: u.id, n: (flash?.n ?? 0) + 1 });
                }}
              >
                <Ikon ad="bilgi" boyut={16} /> {formatNumber(upgradeCost(u, owned))}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
