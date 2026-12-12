import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { buy, canBuy, currentChapter, isChapterComplete, isRector, isUnlocked, rates, upgradeCost } from '../engine/game';
import { formatNumber } from '../engine/format';
import { queue } from '../engine/rektor';
import type { GameState } from '../engine/state';
import { Chibi, Mood } from './Chibi';

export type DeskObject = 'inbox' | 'telefon' | 'takvim';

interface Props {
  state: GameState;
  mood: Mood;
  onClick: () => void;
  onBuy: (next: GameState) => void;
  onFinishChapter: () => void;
  onOpen: (obj: DeskObject) => void;
}

const STAT_LABEL = { sevilirlik: 'Sevilirlik', sayginlik: 'Saygınlık' } as const;

/** Ana ekran: Hasan'ın masası, tıklama eylemi, bölüm ilerlemesi, masa nesneleri ve yükseltmeler. */
export function Masa({ state, mood, onClick, onBuy, onFinishChapter, onOpen }: Props) {
  const chapter = currentChapter(state);
  const { perClick } = rates(state);
  const rector = isRector(state);

  return (
    <section class="masa">
      <Chibi stage={chapter.stage} size={200} mood={mood} />

      {rector && (
        <div class="masa-nesneleri">
          <button onClick={() => onOpen('inbox')}>
            📥 Gelen kutusu <Rozet n={queue(state, 'inbox').length} />
          </button>
          <button onClick={() => onOpen('telefon')}>
            📱 Telefon <Rozet n={queue(state, 'dm').length} />
          </button>
          <button onClick={() => onOpen('takvim')}>
            📅 Takvim <Rozet n={queue(state, 'takvim').length} />
          </button>
        </div>
      )}

      <button class="ana-eylem" onClick={onClick}>
        {chapter.clickLabel} (+{formatNumber(perClick)})
      </button>

      {!chapter.endless && (
        <>
          <div class="hedef" aria-label="Bölüm ilerlemesi">
            <div class="hedef-dolgu" style={{ width: `${Math.min(1, state.chapterEarned.div(chapter.goal).toNumber()) * 100}%` }} />
            <span>
              {formatNumber(state.chapterEarned.min(chapter.goal))} / {formatNumber(new Decimal(chapter.goal))}
            </span>
          </div>
          {isChapterComplete(state) && (
            <button class="bitir" onClick={onFinishChapter}>
              Bölümü bitir
            </button>
          )}
        </>
      )}

      <ul class="yukseltmeler">
        {chapter.upgrades.map((u) => {
          const owned = state.owned[u.id] ?? 0;
          const unlocked = isUnlocked(state, u);
          return (
            <li class={unlocked ? '' : 'kilitli'}>
              <div>
                <strong>{u.name}</strong> <small>x{owned}</small>
                <div class="aciklama">
                  {u.desc} ({u.kind === 'click' ? `+${formatNumber(new Decimal(u.amount))} tıklama` : `+${formatNumber(new Decimal(u.amount))}/sn`})
                </div>
                {!unlocked && u.requires && (
                  <div class="kilit">🔒 {STAT_LABEL[u.requires.stat]} en az {u.requires.min}</div>
                )}
              </div>
              <button disabled={!canBuy(state, u)} onClick={() => onBuy(buy(state, u))}>
                {formatNumber(upgradeCost(u, owned))}
              </button>
            </li>
          );
        })}
      </ul>

      {!rector && (
        <ol class="yol" aria-label="Prolog bölümleri">
          {CHAPTERS.map((c, i) => (
            <li class={i < state.chapter ? 'bitti' : i === state.chapter ? 'simdi' : ''}>{c.title}</li>
          ))}
        </ol>
      )}
    </section>
  );
}

function Rozet({ n }: { n: number }) {
  return n > 0 ? <span class="rozet">{n}</span> : null;
}
