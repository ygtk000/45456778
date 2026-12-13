import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { buy, canBuy, currentChapter, isChapterComplete, isRector, isUnlocked, rates, upgradeCost } from '../engine/game';
import { formatNumber } from '../engine/format';
import { queue } from '../engine/rektor';
import type { GameState } from '../engine/state';
import { useState } from 'preact/hooks';
import type { Mood } from './Chibi';
import { Sahne, sceneActions } from './Sahne';

export type DeskObject = 'inbox' | 'telefon' | 'takvim';

interface Props {
  state: GameState;
  mood: Mood;
  onClick: () => void;
  onBuy: (next: GameState) => void;
  onFinishChapter: () => void;
  onOpen: (obj: DeskObject) => void;
  /** Ana düğmeye her basışta artar; sahne efekti oynatır. */
  pulse: number;
  /** Sahnede Hasan'a/evraka dokunuş. */
  onSceneClick: () => void;
}

const STAT_LABEL = { sevilirlik: 'Sevilirlik', sayginlik: 'Saygınlık' } as const;

/** Ana ekran: Hasan'ın masası, tıklama eylemi, bölüm ilerlemesi, masa nesneleri ve yükseltmeler. */
export function Masa({ state, mood, onClick, onBuy, onFinishChapter, onOpen, pulse, onSceneClick }: Props) {
  const chapter = currentChapter(state);
  const { perClick } = rates(state);
  const rector = isRector(state);
  const inScene = sceneActions(chapter.stage);
  const counts = rector
    ? { inbox: queue(state, 'inbox').length, telefon: queue(state, 'dm').length, takvim: queue(state, 'takvim').length }
    : {};
  // Satın alınan yükseltmenin satırı kısa bir an parlar.
  const [flash, setFlash] = useState<{ id: string; n: number } | null>(null);

  return (
    <section class="masa">
      <Sahne
        key={chapter.stage}
        stage={chapter.stage}
        mood={mood}
        gainText={`+${formatNumber(perClick)}`}
        badges={counts}
        pulse={pulse}
        onTikla={onSceneClick}
        onOpen={onOpen}
      />

      {rector && (
        <div class="masa-nesneleri">
          {!inScene.has('inbox') && (
            <button onClick={() => onOpen('inbox')}>
              📥 Gelen kutusu <Rozet n={counts.inbox ?? 0} />
            </button>
          )}
          {!inScene.has('telefon') && (
            <button onClick={() => onOpen('telefon')}>
              📱 Telefon <Rozet n={counts.telefon ?? 0} />
            </button>
          )}
          {!inScene.has('takvim') && (
            <button onClick={() => onOpen('takvim')}>
              📅 Takvim <Rozet n={counts.takvim ?? 0} />
            </button>
          )}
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
            <li key={flash?.id === u.id ? `${u.id}-${flash.n}` : u.id} class={`${unlocked ? '' : 'kilitli'} ${flash?.id === u.id ? 'parla' : ''}`}>
              <div>
                <strong>{u.name}</strong> <small>x{owned}</small>
                <div class="aciklama">
                  {u.desc} ({u.kind === 'click' ? `+${formatNumber(new Decimal(u.amount))} tıklama` : `+${formatNumber(new Decimal(u.amount))}/sn`})
                </div>
                {!unlocked && u.requires && (
                  <div class="kilit">🔒 {STAT_LABEL[u.requires.stat]} en az {u.requires.min}</div>
                )}
              </div>
              <button
                disabled={!canBuy(state, u)}
                onClick={() => {
                  onBuy(buy(state, u));
                  setFlash({ id: u.id, n: (flash?.n ?? 0) + 1 });
                }}
              >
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
  return n > 0 ? (
    <span key={n} class="rozet">
      {n}
    </span>
  ) : null;
}
