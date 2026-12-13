import Decimal from 'break_infinity.js';
import { canBuy, currentChapter, isChapterComplete, isRector, rates } from '../engine/game';
import { formatNumber } from '../engine/format';
import { queue } from '../engine/rektor';
import type { GameState } from '../engine/state';
import { Ikon, IkonAdi } from './Ikon';
import { sceneActions } from './Sahne';

/** Alttan açılan paneller: masadaki nesneler ve oyunun menüleri. */
export type PanelAdi = 'inbox' | 'telefon' | 'takvim' | 'gelisim' | 'yol';

interface Props {
  state: GameState;
  onClick: () => void;
  onFinishChapter: () => void;
  onOpen: (panel: PanelAdi) => void;
}

/** Sahnenin altı: bölüm hedefi, büyük eylem düğmesi ve menü rafı. */
export function Kumanda({ state, onClick, onFinishChapter, onOpen }: Props) {
  const chapter = currentChapter(state);
  const { perClick } = rates(state);
  const rector = isRector(state);
  const inScene = sceneActions(chapter.stage);
  const alinabilir = chapter.upgrades.filter((u) => canBuy(state, u)).length;
  const done = !chapter.endless && isChapterComplete(state);
  const oran = chapter.endless ? 0 : Math.min(1, state.chapterEarned.div(chapter.goal).toNumber());

  const raf: { ad: PanelAdi; ikon: IkonAdi; label: string; n: number }[] = [
    { ad: 'gelisim', ikon: 'gelisim', label: 'Gelişim', n: alinabilir },
  ];
  if (rector) {
    for (const [ad, kanal, label] of [
      ['inbox', 'inbox', 'Evrak'],
      ['telefon', 'dm', 'Telefon'],
      ['takvim', 'takvim', 'Takvim'],
    ] as const) {
      if (!inScene.has(ad)) raf.push({ ad, ikon: ad, label, n: queue(state, kanal).length });
    }
  } else {
    raf.push({ ad: 'yol', ikon: 'yol', label: 'Hayat yolu', n: 0 });
  }

  return (
    <footer class="kumanda">
      {!chapter.endless && (
        <div class="hedef" aria-label="Bölüm ilerlemesi">
          <div class="hedef-dolgu" style={{ width: `${oran * 100}%` }} />
          <span>
            {formatNumber(state.chapterEarned.min(chapter.goal))} / {formatNumber(new Decimal(chapter.goal))}
          </span>
        </div>
      )}
      <div class="kumanda-satir">
        {raf.slice(0, Math.ceil(raf.length / 2)).map((r) => (
          <RafDugme key={r.ad} {...r} onOpen={onOpen} />
        ))}
        {done ? (
          <button class="ana-eylem bitir" onClick={onFinishChapter}>
            <span class="ana-eylem-ad">Bölümü bitir</span>
            <small>Sonraki hayat evresi</small>
          </button>
        ) : (
          <button class="ana-eylem" onClick={onClick}>
            <span class="ana-eylem-ad">{chapter.clickLabel}</span>
            <small>+{formatNumber(perClick)} Bilgi</small>
          </button>
        )}
        {raf.slice(Math.ceil(raf.length / 2)).map((r) => (
          <RafDugme key={r.ad} {...r} onOpen={onOpen} />
        ))}
      </div>
    </footer>
  );
}

function RafDugme({ ad, ikon, label, n, onOpen }: { ad: PanelAdi; ikon: IkonAdi; label: string; n: number; onOpen: (p: PanelAdi) => void }) {
  return (
    <button class={`raf-dugme ${ad === 'gelisim' && n > 0 ? 'davetkar' : ''}`} onClick={() => onOpen(ad)} aria-label={label}>
      <span class="raf-tas">
        <Ikon ad={ikon} boyut={26} />
      </span>
      <span class="raf-ad">{label}</span>
      {n > 0 && (
        <span key={n} class="rozet raf-rozet">
          {n}
        </span>
      )}
    </button>
  );
}
