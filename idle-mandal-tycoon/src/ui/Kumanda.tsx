import Decimal from 'break_infinity.js';
import type { ComponentChildren } from 'preact';
import { MINIGAMES } from '../data/isletme';
import { canBuy, currentChapter, isChapterComplete, isRector, rates } from '../engine/game';
import { formatNumber } from '../engine/format';
import { argeAlinabilir, isletmeDef, tumArge } from '../engine/isletme';
import { dokunusPorsiyon, porsiyon } from '../engine/kantin';
import { minigameDurumu } from '../engine/minigame';
import { olgunTarla } from '../engine/ciftlik';
import { queue } from '../engine/rektor';
import type { GameState } from '../engine/state';
import { Ikon, IkonAdi } from './Ikon';
import { tl } from './Isletme';
import { sceneActions } from './Sahne';

/** Alttan açılan paneller: masadaki nesneler, oyunun menüleri ve işletme panelleri. */
export type PanelAdi =
  | 'inbox' | 'telefon' | 'takvim' | 'gelisim' | 'yol'
  | 'portfoy' | 'oyun' | 'mutfak' | 'menu' | 'sube' | 'harita' | 'arsa-arge' | 'tarla' | 'hayvan' | 'silo' | 'ciftlik-arge';

export const PANEL_ADI: Record<PanelAdi, string> = {
  inbox: 'Gelen evrak',
  telefon: 'Telefon',
  takvim: 'Takvim',
  gelisim: 'Gelişim',
  yol: 'Hayat yolu',
  portfoy: 'Portföy',
  oyun: 'Oyunlar',
  mutfak: 'Mutfak',
  menu: 'Menü ve tarifler',
  sube: 'Şubeler',
  harita: 'Şehir haritası',
  'arsa-arge': 'Arsa Ar-Ge',
  tarla: 'Tarlalar',
  hayvan: 'Kümes ve ahır',
  silo: 'Silo ve pazar',
  'ciftlik-arge': 'Çiftlik Ar-Ge',
};

interface Raf {
  ad: PanelAdi;
  ikon: IkonAdi;
  label: string;
  n: number;
}

interface Props {
  state: GameState;
  now: number;
  onClick: () => void;
  onFinishChapter: () => void;
  onOpen: (panel: PanelAdi) => void;
}

/** Mekâna göre oynanabilir minigame sayısı (rozet). */
function oyunRozeti(state: GameState, now: number): number {
  return MINIGAMES.filter((m) => minigameDurumu(state, m, now).acik).length;
}

function argeRozeti(state: GameState, id: 'arsa' | 'ciftlik'): number {
  return tumArge().filter((a) => a.isletme === id && argeAlinabilir(state, a)).length;
}

/** Sahnenin altı: bölüm hedefi, büyük eylem düğmesi ve menü rafı (mekâna göre değişir). */
export function Kumanda({ state, now, onClick, onFinishChapter, onOpen }: Props) {
  const mekan = isRector(state) ? state.mekan : 'rektorluk';
  if (mekan !== 'rektorluk') return <IsletmeKumanda state={state} now={now} onClick={onClick} onOpen={onOpen} mekan={mekan} />;

  const chapter = currentChapter(state);
  const { perClick } = rates(state);
  const rector = isRector(state);
  const inScene = sceneActions(chapter.stage);
  const alinabilir = chapter.upgrades.filter((u) => canBuy(state, u)).length;
  const done = !chapter.endless && isChapterComplete(state);
  const oran = chapter.endless ? 0 : Math.min(1, state.chapterEarned.div(chapter.goal).toNumber());

  const raf: Raf[] = [{ ad: 'gelisim', ikon: 'gelisim', label: 'Gelişim', n: alinabilir }];
  if (rector) {
    for (const [ad, kanal, label] of [
      ['inbox', 'inbox', 'Evrak'],
      ['telefon', 'dm', 'Telefon'],
      ['takvim', 'takvim', 'Takvim'],
    ] as const) {
      if (!inScene.has(ad)) raf.push({ ad, ikon: ad, label, n: queue(state, kanal).length });
    }
    if (!inScene.has('portfoy')) raf.push({ ad: 'portfoy', ikon: 'portfoy', label: 'Portföy', n: 0 });
    raf.push({ ad: 'oyun', ikon: 'oyun', label: 'Oyunlar', n: oyunRozeti(state, now) });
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
      <Satir raf={raf} onOpen={onOpen}>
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
      </Satir>
    </footer>
  );
}

function IsletmeKumanda({ state, now, onClick, onOpen, mekan }: { state: GameState; now: number; onClick: () => void; onOpen: (p: PanelAdi) => void; mekan: 'kantin' | 'arsa' | 'ciftlik' }) {
  const def = isletmeDef(mekan);
  let raf: Raf[];
  let alt: string;
  if (mekan === 'kantin') {
    const k = state.isletme.kantin;
    raf = [
      { ad: 'mutfak', ikon: 'mutfak', label: 'Mutfak', n: 0 },
      { ad: 'menu', ikon: 'menu', label: 'Menü', n: 0 },
      { ad: 'sube', ikon: 'sube', label: 'Şube', n: 0 },
      { ad: 'oyun', ikon: 'oyun', label: 'Oyunlar', n: oyunRozeti(state, now) },
    ];
    alt = `+${tl(dokunusPorsiyon(k) * porsiyon(k).kar)}`;
  } else if (mekan === 'arsa') {
    raf = [
      { ad: 'harita', ikon: 'harita', label: 'Harita', n: 0 },
      { ad: 'arsa-arge', ikon: 'arge', label: 'Ar-Ge', n: argeRozeti(state, 'arsa') },
    ];
    alt = `Kasada ${tl(state.isletme.arsa.kasa)}`;
  } else {
    raf = [
      { ad: 'tarla', ikon: 'tarla', label: 'Tarlalar', n: 0 },
      { ad: 'hayvan', ikon: 'hayvan', label: 'Hayvanlar', n: state.isletme.ciftlik.ac ? 1 : 0 },
      { ad: 'silo', ikon: 'silo', label: 'Silo', n: 0 },
      { ad: 'ciftlik-arge', ikon: 'arge', label: 'Ar-Ge', n: argeRozeti(state, 'ciftlik') },
    ];
    const n = olgunTarla(state, now);
    alt = n ? `${n} tarla olgun` : 'Çapala, büyüt';
  }
  return (
    <footer class="kumanda">
      <Satir raf={raf} onOpen={onOpen}>
        <button class="ana-eylem" onClick={onClick}>
          <span class="ana-eylem-ad">{def.eylem}</span>
          <small>{alt}</small>
        </button>
      </Satir>
    </footer>
  );
}

function Satir({ raf, onOpen, children }: { raf: Raf[]; onOpen: (p: PanelAdi) => void; children: ComponentChildren }) {
  const yarim = Math.ceil(raf.length / 2);
  return (
    <div class={`kumanda-satir ${raf.length >= 4 ? 'raf-sik' : ''}`}>
      {raf.slice(0, yarim).map((r) => (
        <RafDugme key={r.ad} {...r} onOpen={onOpen} />
      ))}
      {children}
      {raf.slice(yarim).map((r) => (
        <RafDugme key={r.ad} {...r} onOpen={onOpen} />
      ))}
    </div>
  );
}

function RafDugme({ ad, ikon, label, n, onOpen }: Raf & { onOpen: (p: PanelAdi) => void }) {
  return (
    <button class={`raf-dugme ${(ad === 'gelisim' || ad === 'oyun') && n > 0 ? 'davetkar' : ''}`} onClick={() => onOpen(ad)} aria-label={label}>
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
