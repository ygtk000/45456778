import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { dokunus } from './dokunus';
import { MINIGAMES } from '../data/isletme';
import { bolumHedefi, canBuy, currentChapter, isRector, rates } from '../engine/game';
import { BOLUM_SAHNELERI } from '../data/hikaye';
import { CHAPTERS } from '../data/prolog';
import { aktifSahne } from '../engine/hikaye';
import { TAHMINI_SAHNE, sahneIlerlemesi } from './hikayeYardim';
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
import { saatYaz, tl } from './Isletme';
import type { IsletmeId } from '../data/isletme';
import { HAVA_ADI } from '../data/isletme2';
import { MUTEVELLI } from '../data/vakif';
import { kontenjan, mutevelliAlinabilir } from '../engine/vakif';
import { doluluk } from '../engine/yurt';
import { kalite } from '../engine/seramik';
import { firlatmaEngeli, pencere } from '../engine/uzay';
import { sceneActions } from './Sahne';
import { projeEngeli, yolEngeli } from '../engine/yol';

/** Alttan açılan paneller: masadaki nesneler, oyunun menüleri ve işletme panelleri. */
export type PanelAdi =
  | 'inbox' | 'telefon' | 'takvim' | 'gelisim' | 'yol'
  | 'portfoy' | 'oyun' | 'miras' | 'tuccar' | 'mutfak' | 'menu' | 'sube' | 'harita' | 'arsa-arge' | 'tarla' | 'hayvan' | 'silo' | 'ciftlik-arge'
  | 'vakif' | 'holding' | 'ucyol' | 'koleksiyon'
  | 'yurt-oda' | 'yurt-hizmet' | 'yurt-arge' | 'firin' | 'siparis' | 'seramik-arge' | 'girisim' | 'patent' | 'teknokent-arge'
  | 'hat' | 'firlatma' | 'uzay-arge' | 'sicil' | 'siralama' | 'ses';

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
  vakif: 'Vakıf',
  holding: 'Holding',
  ucyol: 'Üç yol',
  koleksiyon: 'Koleksiyon',
  'yurt-oda': 'Odalar ve ücret',
  'yurt-hizmet': 'Hizmetler',
  'yurt-arge': 'Yurt Ar-Ge',
  firin: 'Fırın',
  siparis: 'Siparişler',
  'seramik-arge': 'Seramik Ar-Ge',
  girisim: 'Girişimler',
  patent: 'Patentler',
  'teknokent-arge': 'Teknokent Ar-Ge',
  hat: 'Üretim hatları',
  firlatma: 'Fırlatma',
  'uzay-arge': 'Uzay Ar-Ge',
  sicil: 'Üniversite Sicil Kartı',
  siralama: 'Sıralama',
  ses: 'Ses ve görünüm',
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
  onOpen: (panel: PanelAdi) => void;
}

/** Mekâna göre oynanabilir minigame sayısı (rozet). */
function oyunRozeti(state: GameState, now: number): number {
  return MINIGAMES.filter((m) => minigameDurumu(state, m, now).acik).length;
}

/** Miras rozeti: alınabilir ağaç düğümü sayısı, yeni hayat açıksa en az 1. */
function mirasRozeti(state: GameState): number {
  const n = AGAC.filter((d) => agacAlinabilir(state, d.id)).length;
  return Math.max(n, yeniHayatAcik(state) || yolEngeli(state) === null ? 1 : 0);
}

function argeRozeti(state: GameState, id: IsletmeId): number {
  return tumArge().filter((a) => a.isletme === id && argeAlinabilir(state, a)).length;
}

/** Vakıf rozeti: boş kontenjan, biten fon ya da alınabilir mütevelli düğümü. */
function vakifRozeti(state: GameState): number {
  const v = state.vakif;
  const bos = Math.max(0, kontenjan(state) - v.bursiyerler.length);
  return bos + (v.fon <= 0 && v.bursiyerler.length ? 1 : 0) + MUTEVELLI.filter((d) => mutevelliAlinabilir(state, d.id)).length;
}

/** Sahnenin altı: bölüm hedefi, büyük eylem düğmesi ve menü rafı (mekâna göre değişir). */
export function Kumanda({ state, now, onClick, onOpen }: Props) {
  if (!isRector(state)) return <PrologKumanda state={state} onOpen={onOpen} />;
  const mekan = state.mekan;
  if (mekan !== 'rektorluk') return <IsletmeKumanda state={state} now={now} onClick={onClick} onOpen={onOpen} mekan={mekan} />;

  const chapter = currentChapter(state);
  const { perClick } = rates(state);
  const rector = isRector(state);
  const inScene = sceneActions(chapter.stage);
  const alinabilir = chapter.upgrades.filter((u) => canBuy(state, u)).length;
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
    if (state.vakif.sayi > 0) raf.push({ ad: 'vakif', ikon: 'vakif', label: 'Vakıf', n: vakifRozeti(state) });
    if (state.holding.sayi > 0) raf.push({ ad: 'holding', ikon: 'holding', label: 'Holding', n: state.holding.kartlar.length ? 1 : 0 });
    if (state.yol.sayi > 0) raf.push({ ad: 'ucyol', ikon: 'catal', label: 'Üç yol', n: projeEngeli(state) === null ? 1 : 0 });
    raf.push({ ad: 'koleksiyon', ikon: 'rozet', label: 'Koleksiyon', n: 0 });
    raf.push({ ad: 'siralama', ikon: 'kupa', label: 'Sıralama', n: 0 });
    raf.push({ ad: 'yol', ikon: 'yol', label: 'Hayat yolu', n: 0 });
  }

  return (
    <footer class="kumanda">
      {!chapter.endless && (
        <div class="hedef" role="progressbar" aria-label="Bölüm ilerlemesi" aria-valuenow={Math.round(oran * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div class="hedef-ust">
            <small>Bölüm hedefi</small>
            <span>
              {formatNumber(state.chapterEarned.min(bolumHedefi(state)))}
              <i> / </i>
              {formatNumber(bolumHedefi(state))}
            </span>
          </div>
          <div class="hedef-cubuk">
            <div class="hedef-dolgu" style={{ width: `${oran * 100}%` }} />
          </div>
        </div>
      )}
      <Satir raf={raf} onOpen={onOpen}>
        <button class="ana-eylem" {...dokunus(onClick)}>
          <span class="ana-eylem-ad">{chapter.clickLabel}</span>
          <small>+{formatNumber(perClick)} Bilgi</small>
        </button>
      </Satir>
    </footer>
  );
}

/**
 * Prologda kumanda: ana eylem düğmesi, bölüm hedefi ve yükseltme rafı yoktur. Bölüm hedefinin yerinde
 * sahne ilerlemesi ("Sahne n / m", aynı eğik çizgili altın çubuk) ve yanında Hayat yolu / Miras durur.
 */
function PrologKumanda({ state, onOpen }: { state: GameState; onOpen: (p: PanelAdi) => void }) {
  const c = CHAPTERS[state.chapter];
  const bolum = c ? BOLUM_SAHNELERI[c.id] : undefined;
  const s = aktifSahne(state);
  const { n, m } = bolum && s ? sahneIlerlemesi(bolum, s) : { n: 0, m: TAHMINI_SAHNE };
  const raf: Raf[] = [{ ad: 'yol', ikon: 'yol', label: 'Hayat yolu', n: 0 }];
  if (state.miras.hayat > 1) raf.push({ ad: 'miras', ikon: 'miras', label: 'Miras', n: mirasRozeti(state) });
  return (
    <footer class="kumanda kumanda-prolog">
      <div class="hedef" role="progressbar" aria-label="Bölüm ilerlemesi" aria-valuenow={n} aria-valuemin={0} aria-valuemax={m}>
        <div class="hedef-ust">
          <small>{c?.title ?? 'Prolog'}</small>
          <span>{s ? `Sahne ${n} / ${m}` : 'Bölüm kapısı'}</span>
        </div>
        <div class="hedef-cubuk">
          <div class="hedef-dolgu" style={{ width: `${(n / m) * 100}%` }} />
        </div>
      </div>
      {raf.map((r) => (
        <RafDugme key={r.ad} {...r} onOpen={onOpen} />
      ))}
    </footer>
  );
}

function IsletmeKumanda({ state, now, onClick, onOpen, mekan }: { state: GameState; now: number; onClick: () => void; onOpen: (p: PanelAdi) => void; mekan: IsletmeId }) {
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
  } else if (mekan === 'yurt') {
    raf = [
      { ad: 'yurt-oda', ikon: 'yurt', label: 'Odalar', n: 0 },
      { ad: 'yurt-hizmet', ikon: 'kalp', label: 'Hizmet', n: state.isletme.yurt.memnuniyet < 40 ? 1 : 0 },
      { ad: 'yurt-arge', ikon: 'arge', label: 'Ar-Ge', n: argeRozeti(state, 'yurt') },
    ];
    alt = `Doluluk %${Math.round(doluluk(state, now) * 100)} · memnuniyet ${Math.round(state.isletme.yurt.memnuniyet)}`;
  } else if (mekan === 'seramik') {
    const sr = state.isletme.seramik;
    raf = [
      { ad: 'firin', ikon: 'firin', label: 'Fırın', n: 0 },
      { ad: 'siparis', ikon: 'inbox', label: 'Sipariş', n: sr.teklifler.length },
      { ad: 'seramik-arge', ikon: 'arge', label: 'Ar-Ge', n: argeRozeti(state, 'seramik') },
    ];
    alt = `${sr.sicaklik} °C · kalite %${Math.round(kalite(state) * 100)}`;
  } else if (mekan === 'teknokent') {
    const t = state.isletme.teknokent;
    raf = [
      { ad: 'girisim', ikon: 'teknokent', label: 'Girişim', n: t.girisimler.filter((g) => g.bitis === 0).length },
      { ad: 'patent', ikon: 'yildiz', label: 'Patent', n: 0 },
      { ad: 'teknokent-arge', ikon: 'arge', label: 'Ar-Ge', n: argeRozeti(state, 'teknokent') },
    ];
    alt = `${t.girisimler.filter((g) => g.bitis > now).length} girişim büyüyor`;
  } else if (mekan === 'uzay') {
    raf = [
      { ad: 'hat', ikon: 'uzay', label: 'Hatlar', n: 0 },
      { ad: 'firlatma', ikon: 'roket', label: 'Fırlat', n: firlatmaEngeli(state, now) ? 0 : 1 },
      { ad: 'uzay-arge', ikon: 'arge', label: 'Ar-Ge', n: argeRozeti(state, 'uzay') },
    ];
    const p = pencere(now);
    alt = p.acik ? `Pencere açık · ${HAVA_ADI[p.hava]}` : `Pencere ${saatYaz(p.bas)}`;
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
        <button class="ana-eylem" {...dokunus(onClick)}>
          <span class="ana-eylem-ad">{def.eylem}</span>
          <small>{alt}</small>
        </button>
      </Satir>
    </footer>
  );
}

/** Rafta en çok dört düğme durur; fazlası "Daha" düğmesinin açtığı çekmeceye gider. */
const RAF_EN_FAZLA = 4;

function Satir({ raf, onOpen, children }: { raf: Raf[]; onOpen: (p: PanelAdi) => void; children: ComponentChildren }) {
  const [cekmece, setCekmece] = useState(false);
  const tasan = raf.length > RAF_EN_FAZLA;
  const gorunen = tasan ? raf.slice(0, RAF_EN_FAZLA - 1) : raf;
  const gizli = tasan ? raf.slice(RAF_EN_FAZLA - 1) : [];
  const yarim = Math.ceil((gorunen.length + (tasan ? 1 : 0)) / 2);
  const ac = (p: PanelAdi) => {
    setCekmece(false);
    onOpen(p);
  };
  const daha = tasan ? (
    <button key="daha" class={`raf-dugme ${cekmece ? 'secili' : ''} ${gizli.some((r) => r.n > 0 && DAVETKAR.has(r.ad)) ? 'davetkar' : ''}`} onClick={() => setCekmece(!cekmece)} aria-expanded={cekmece}>
      <span class="raf-tas">
        <Ikon ad="daha" boyut={26} />
      </span>
      <span class="raf-ad">Daha</span>
      {!cekmece && gizli.some((r) => r.n > 0) && <span class="rozet raf-rozet" aria-hidden="true">{gizli.reduce((t, r) => t + r.n, 0)}</span>}
    </button>
  ) : null;
  const ogeler = [...gorunen.map((r) => <RafDugme key={r.ad} {...r} onOpen={ac} />), ...(daha ? [daha] : [])];
  return (
    <>
      {cekmece && (
        <div class="raf-cekmece" role="menu">
          {gizli.map((r) => (
            <RafDugme key={r.ad} {...r} onOpen={ac} />
          ))}
        </div>
      )}
      <div class={`kumanda-satir ${ogeler.length >= 4 ? 'raf-sik' : ''}`}>
        {ogeler.slice(0, yarim)}
        {children}
        {ogeler.slice(yarim)}
      </div>
    </>
  );
}

const DAVETKAR = new Set<PanelAdi>(['gelisim', 'oyun', 'miras', 'tuccar', 'holding', 'firlatma', 'ucyol']);

function RafDugme({ ad, ikon, label, n, onOpen }: Raf & { onOpen: (p: PanelAdi) => void }) {
  return (
    <button class={`raf-dugme ${DAVETKAR.has(ad) && n > 0 ? 'davetkar' : ''}`} onClick={() => onOpen(ad)}>
      <span class="raf-tas">
        <Ikon ad={ikon} boyut={26} />
      </span>
      <span class="raf-ad">{label}</span>
      {n > 0 && (
        <span key={n} class="rozet raf-rozet">
          <span class="ekran-okuyucu">, </span>
          {n}
          <span class="ekran-okuyucu"> yeni</span>
        </span>
      )}
    </button>
  );
}
