import type { ComponentChildren } from 'preact';
import { MINIGAMES } from '../data/isletme';
import { bolumHedefi, canBuy, currentChapter, isChapterComplete, isRector, rates } from '../engine/game';
import { formatNumber } from '../engine/format';
import { argeAlinabilir, isletmeDef, tumArge } from '../engine/isletme';
import { dokunusPorsiyon, porsiyonKari } from '../engine/kantin';
import { minigameDurumu } from '../engine/minigame';
import { olgunTarla } from '../engine/ciftlik';
import { queue } from '../engine/rektor';
import { agacAlinabilir, yeniHayatAcik } from '../engine/miras';
import { tanisildi } from '../engine/golge';
import { AGAC } from '../data/miras';
import type { GameState } from '../engine/state';
import { Ikon, IkonAdi } from './Ikon';
import { tl } from './Isletme';
import { sceneActions } from './Sahne';

/** Alttan açılan paneller: masadaki nesneler, oyunun menüleri ve işletme panelleri. */
export type PanelAdi =
  | 'inbox' | 'telefon' | 'takvim' | 'gelisim' | 'yol'
  | 'portfoy' | 'oyun' | 'miras' | 'tuccar' | 'mutfak' | 'menu' | 'sube' | 'harita' | 'arsa-arge' | 'tarla' | 'hayvan' | 'silo' | 'ciftlik-arge';

export const PANEL_ADI: Record<PanelAdi, string> = {
  inbox: 'Gelen evrak',
  telefon: 'Telefon',
  takvim: 'Takvim',
  gelisim: 'Gelişim',
  yol: 'Hayat yolu',
  portfoy: 'Portföy',
  oyun: 'Oyunlar',
  miras: 'Miras',
  tuccar: 'Tüccar',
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

/** Miras rozeti: alınabilir ağaç düğümü sayısı, yeni hayat açıksa en az 1. */
function mirasRozeti(state: GameState): number {
  const n = AGAC.filter((d) => agacAlinabilir(state, d.id)).length;
  return Math.max(n, yeniHayatAcik(state) ? 1 : 0);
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
  const oran = chapter.endless ? 0 : Math.min(1, state.chapterEarned.div(bolumHedefi(state)).toNumber());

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
    raf.push({ ad: 'miras', ikon: 'miras', label: 'Miras', n: mirasRozeti(state) });
    if (tanisildi(state)) raf.push({ ad: 'tuccar', ikon: 'tuccar', label: 'Tüccar', n: state.golge.teklifler.length });
  } else {
    raf.push({ ad: 'yol', ikon: 'yol', label: 'Hayat yolu', n: 0 });
    if (state.miras.hayat > 1) raf.push({ ad: 'miras', ikon: 'miras', label: 'Miras', n: mirasRozeti(state) });
  }

  return (
    <footer class="kumanda">
      {!chapter.endless && (
        <div class="hedef" aria-label="Bölüm ilerlemesi">
          <div class="hedef-dolgu" style={{ width: `${oran * 100}%` }} />
          <span>
            {formatNumber(state.chapterEarned.min(bolumHedefi(state)))} / {formatNumber(bolumHedefi(state))}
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
    alt = `+${tl(dokunusPorsiyon(k) * porsiyonKari(state))}`;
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
    <button class={`raf-dugme ${(ad === 'gelisim' || ad === 'oyun' || ad === 'miras' || ad === 'tuccar') && n > 0 ? 'davetkar' : ''}`} onClick={() => onOpen(ad)} aria-label={label}>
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
