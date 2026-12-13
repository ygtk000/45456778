import { CHAPTERS } from '../data/prolog';
import { RECTOR_CHAPTER } from '../data/rektor';
import type { GameState } from '../engine/state';
import { Chibi } from './Chibi';

/** Hayat yolu: Eskişehir'den rektörlüğe evreler, her biri Hasan'ın o yaştaki yüzüyle. */
export function Yol({ state }: { state: GameState }) {
  const evreler = [...CHAPTERS.map((c) => ({ id: c.id, title: c.title, stage: c.stage })), { id: RECTOR_CHAPTER.id, title: RECTOR_CHAPTER.title, stage: RECTOR_CHAPTER.stage }];
  return (
    <ol class="hayat-yolu">
      {evreler.map((c, i) => {
        const durum = i < state.chapter ? 'bitti' : i === state.chapter ? 'simdi' : 'gelecek';
        return (
          <li key={c.id} class={`durak durak-${durum}`}>
            <span class="durak-yuz">
              <Chibi stage={c.stage} size={52} animated={false} face />
            </span>
            <span class="durak-ad">{c.title}</span>
            {durum === 'simdi' && <span class="durak-etiket">Şimdi</span>}
          </li>
        );
      })}
    </ol>
  );
}
