import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { buy, canBuy, currentChapter, isChapterComplete, rates, upgradeCost } from '../engine/game';
import { formatNumber } from '../engine/format';
import { GameState } from '../engine/state';
import { Chibi } from './Chibi';

interface Props {
  state: GameState;
  onClick: () => void;
  onBuy: (next: GameState) => void;
  onFinishChapter: () => void;
}

/** Ana ekran: Hasan'ın masası, tıklama eylemi, bölüm ilerlemesi ve yükseltmeler. */
export function Masa({ state, onClick, onBuy, onFinishChapter }: Props) {
  const chapter = currentChapter(state);
  const { perClick } = rates(state);

  if (!chapter.ready) {
    return (
      <section class="masa">
        <Chibi stage={chapter.stage} size={200} />
        <h2>{chapter.title}</h2>
        <p>Bu bölüm sonraki aşamada oynanabilir olacak.</p>
        <ol class="yol">
          {CHAPTERS.map((c, i) => (
            <li class={i < state.chapter ? 'bitti' : i === state.chapter ? 'simdi' : ''}>{c.title}</li>
          ))}
        </ol>
      </section>
    );
  }

  const progress = Math.min(1, state.chapterEarned.div(chapter.goal).toNumber());
  const complete = isChapterComplete(state);

  return (
    <section class="masa">
      <Chibi stage={chapter.stage} size={200} />
      <button class="ana-eylem" onClick={onClick}>
        {chapter.clickLabel} (+{formatNumber(perClick)})
      </button>

      <div class="hedef" aria-label="Bölüm ilerlemesi">
        <div class="hedef-dolgu" style={{ width: `${progress * 100}%` }} />
        <span>
          {formatNumber(state.chapterEarned.min(chapter.goal))} / {formatNumber(new Decimal(chapter.goal))}
        </span>
      </div>
      {complete && (
        <button class="bitir" onClick={onFinishChapter}>
          Bölümü bitir
        </button>
      )}

      <ul class="yukseltmeler">
        {chapter.upgrades.map((u) => {
          const owned = state.owned[u.id] ?? 0;
          const cost = upgradeCost(u, owned);
          return (
            <li>
              <div>
                <strong>{u.name}</strong> <small>x{owned}</small>
                <div class="aciklama">
                  {u.desc} ({u.kind === 'click' ? `+${u.amount} tıklama` : `+${u.amount}/sn`})
                </div>
              </div>
              <button disabled={!canBuy(state, u)} onClick={() => onBuy(buy(state, u))}>
                {formatNumber(cost)}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
