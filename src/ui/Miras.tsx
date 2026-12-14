/**
 * Yeni hayat arayüzü (Aşama 4): Miras paneli (yeni hayat, ağaç, hayaletler), hayat kararı kartları
 * ve görevdeki hayaletin sahnedeki izi.
 */
import Decimal from 'break_infinity.js';
import { useState } from 'preact/hooks';
import type { Mekan } from '../data/isletme';
import {
  AGAC, DALLAR, DAL_ADI, DugumId, GOREV_YAZISI, GOREV_YERLERI, HAYALET_TIPLERI, HAYAT_KARARLARI, KART_ADI,
  KART_ETKI_YAZISI, KART_TURLERI, KartTur,
} from '../data/miras';
import { CHAPTERS } from '../data/prolog';
import { gorevKapasitesi, gorevdeki, hayaletGelir, hayaletHizi, prologCarpani } from '../engine/bonus';
import { formatDuration, formatNumber } from '../engine/format';
import { gorevKalan } from '../engine/miras';
import {
  agacAl, agacAlinabilir, agacBedeli, dugum, dugumAcik, gorevVer, hayaletYeri, mirasKazanci, sansTl, sonrakiMpBilgisi,
  sonrakiMpTl, yeniHayalet, yeniHayatEngeli,
} from '../engine/miras';
import type { GameState, Hayalet } from '../engine/state';
import { Chibi } from './Chibi';
import { Ikon } from './Ikon';
import { TekrarDugme } from './TopluDugme';
import { tl } from './Isletme';
import { isletmeGorunur } from '../engine/isletme';
import { HoldingKurSekmesi, VakifKurSekmesi } from './Katman';
import { MeydanDurumu, MeydanSecici, YolKurSekmesi } from './UcYol';
import type { MeydanId } from '../data/koleksiyon';
import type { YolId } from '../data/yol';

export const YER_ADI: Record<Mekan, string> = {
  rektorluk: 'Rektörlük', kantin: 'Kantin', arsa: 'Arsa', ciftlik: 'Çiftlik', yurt: 'Yurt', seramik: 'Seramik', teknokent: 'Teknokent', uzay: 'Uzay',
};

const ROMA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
export function roma(n: number): string {
  return n < ROMA.length ? ROMA[n] : String(n);
}

const ENGEL_YAZISI = (state: GameState) => ({
  rektor: 'Yeni hayat için önce rektör ol.',
  isletme: 'En az bir işletme aç: hayatın izi kasada da kalmalı.',
  gorev: `Rektörlük görev süresi sürüyor: hayat ${formatDuration(Math.ceil(gorevKalan(state) / 1000))} sonra bitirilebilir. Bu sürede biriken her şey Miras Puanına yazılır.`,
  puan: 'Bu hayat henüz Miras Puanı etmiyor. Biraz daha Bilgi ve TL biriktir.',
});

/** Hayaletin portresi: rektör Hasan, tipine göre renk tonu. */
export function HayaletPortre({ h, boyut = 56 }: { h: Pick<Hayalet, 'tip' | 'seviye'>; boyut?: number }) {
  return (
    <span class={`hayalet-portre hayalet-${h.tip}`} style={{ width: `${boyut}px`, height: `${boyut}px` }}>
      <Chibi stage={8} size={boyut} face animated={false} />
      <b class="hayalet-sv">{h.seviye}</b>
    </span>
  );
}

type Sekme = 'hayat' | 'agac' | 'hayalet' | 'vakif' | 'holding' | 'yol';

export function Miras({ state, onSet, onYeniHayat, onVakif, onHolding, onYol }: {
  state: GameState; onSet: (s: GameState) => void; onYeniHayat: (m: MeydanId | null) => void; onVakif: () => void; onHolding: () => void;
  onYol: (id: YolId) => void;
}) {
  const [sekme, setSekme] = useState<Sekme>('hayat');
  const sekmeler: [Sekme, string][] = [
    ['hayat', 'Hayat'],
    ['agac', 'Ağaç'],
    ['hayalet', `Hayalet ${state.miras.hayaletler.length}`],
  ];
  // Üst katmanlar: ikinci hayattan sonra vakıf, ilk vakıftan sonra holding görünür.
  if (state.miras.hayat > 1 || state.miras.toplam > 0 || state.vakif.sayi > 0 || state.holding.sayi > 0) sekmeler.push(['vakif', 'Vakıf']);
  if (state.vakif.sayi > 0 || state.holding.sayi > 0 || state.yol.sayi > 0) sekmeler.push(['holding', 'Holding']);
  if (state.holding.sayi > 0 || state.yol.sayi > 0) sekmeler.push(['yol', 'Üç yol']);
  return (
    <>
      <div class="miras-ust">
        <div class="miras-puan">
          <Ikon ad="miras" boyut={22} />
          <strong>{state.miras.puan}</strong>
          <small>MP</small>
        </div>
        <div class="miras-hayat">
          <small>Hayat</small>
          <strong>{roma(state.miras.hayat)}</strong>
        </div>
        <div class="miras-hayat">
          <small>Toplam miras</small>
          <strong>{state.miras.toplam}</strong>
        </div>
      </div>
      <div class="sekmeler" role="tablist">
        {sekmeler.map(([id, ad]) => (
          <button key={id} role="tab" aria-selected={sekme === id} class={sekme === id ? 'secili' : ''} onClick={() => setSekme(id)}>
            {ad}
          </button>
        ))}
      </div>
      <div key={sekme} class="sekme-icerik sekme-sagdan">
        {sekme === 'hayat' && <YeniHayatSekmesi state={state} onYeniHayat={onYeniHayat} />}
        {sekme === 'agac' && <AgacSekmesi state={state} onSet={onSet} />}
        {sekme === 'hayalet' && <HayaletSekmesi state={state} onSet={onSet} />}
        {sekme === 'vakif' && <VakifKurSekmesi state={state} onKur={onVakif} />}
        {sekme === 'holding' && <HoldingKurSekmesi state={state} onKur={onHolding} />}
        {sekme === 'yol' && <YolKurSekmesi state={state} onKur={onYol} />}
      </div>
    </>
  );
}

function YeniHayatSekmesi({ state, onYeniHayat }: { state: GameState; onYeniHayat: (m: MeydanId | null) => void }) {
  const [onay, setOnay] = useState(false);
  const [meydan, setMeydan] = useState<MeydanId | null>(null);
  const engel = yeniHayatEngeli(state);
  const kazanc = mirasKazanci(state);
  const h = yeniHayalet(state);
  const t = HAYALET_TIPLERI[h.tip];
  const sonraki = Math.round(prologCarpani({ ...state, miras: { ...state.miras, hayat: state.miras.hayat + 1 } }) * 100);
  return (
    <div class="yeni-hayat">
      <MeydanDurumu state={state} />
      <dl class="ozet">
        <div>
          <dt>Bu hayatın Bilgisi</dt>
          <dd>{formatNumber(state.hayat.bilgi)}</dd>
        </div>
        <div>
          <dt>Bu hayatın TL'si</dt>
          <dd>{formatNumber(state.hayat.tl)}</dd>
        </div>
        <div>
          <dt>Sonraki MP için</dt>
          <dd>
            {formatNumber(sonrakiMpBilgisi(state))} Bilgi ya da {formatNumber(sonrakiMpTl(state))} TL
          </dd>
        </div>
      </dl>

      <div class="hayalet-onizleme">
        <HayaletPortre h={h} boyut={72} />
        <div>
          <small>Bu hayattan kalacak hayalet</small>
          <strong>
            {t.ad} · seviye {h.seviye}
          </strong>
          <p>{t.aciklama}</p>
        </div>
      </div>

      <ul class="miras-liste">
        <li>
          <Ikon ad="miras" boyut={16} /> <b>+{kazanc} MP</b> kazanılır
        </li>
        <li>
          <Ikon ad="dongu" boyut={16} /> Prolog hedefleri %{sonraki} olur
        </li>
        <li>
          <Ikon ad="kilit" boyut={16} /> Bilgi, TL, işletmeler ve yükseltmeler sıfırlanır
        </li>
      </ul>

      <MeydanSecici state={state} secim={meydan} onSec={setMeydan} />

      {engel ? (
        <p class="panel-not">{ENGEL_YAZISI(state)[engel]}</p>
      ) : onay ? (
        <div class="onay-satir">
          <button class="ikincil-dugme" onClick={() => setOnay(false)}>
            Vazgeç
          </button>
          <button class="altin-dugme tehlike" onClick={() => onYeniHayat(meydan)}>
            Eskişehir'e dön
          </button>
        </div>
      ) : (
        <button class="altin-dugme genis" onClick={() => setOnay(true)}>
          Hayatı tamamla · +{kazanc} MP
        </button>
      )}
    </div>
  );
}

function AgacSekmesi({ state, onSet }: { state: GameState; onSet: (s: GameState) => void }) {
  return (
    <div class="agac">
      {DALLAR.map((dal) => (
        <section key={dal} class={`dal dal-${dal}`}>
          <h3 class="panel-ara">{DAL_ADI[dal]}</h3>
          <ol class="dal-dugumler">
            {AGAC.filter((d) => d.dal === dal).map((d) => (
              <Dugum key={d.id} state={state} id={d.id} onSet={onSet} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Dugum({ state, id, onSet }: { state: GameState; id: DugumId; onSet: (s: GameState) => void }) {
  const d = dugum(id);
  const sv = state.miras.agac[id] ?? 0;
  const acik = dugumAcik(state, id);
  const dolu = sv >= d.maks;
  return (
    <li class={`dugum ${acik ? '' : 'kilitli'} ${sv > 0 ? 'alinmis' : ''}`}>
      <div class="dugum-govde">
        <strong>{d.ad}</strong>
        <span>{d.aciklama}</span>
        <div class="dugum-sv" aria-label={`Seviye ${sv} / ${d.maks}`}>
          {Array.from({ length: Math.min(d.maks, 10) }, (_, i) => (
            <i key={i} class={i < Math.ceil((sv / d.maks) * Math.min(d.maks, 10)) ? 'dolu' : ''} />
          ))}
          <small>
            {sv}/{d.maks}
          </small>
        </div>
      </div>
      {d.golge && !state.miras.golgeAcik ? (
        <div class="kart-kilit">
          <Ikon ad="kilit" boyut={14} /> Tüccar'la ilk işte açılır
        </div>
      ) : !acik ? (
        <div class="kart-kilit">
          <Ikon ad="kilit" boyut={14} /> Öncekini al
        </div>
      ) : dolu ? (
        <span class="dugum-tam">Tam</span>
      ) : (
        <TekrarDugme etkin={agacAlinabilir(state, id)} onAl={() => onSet(agacAl(state, id))}>
          <Ikon ad="miras" boyut={15} /> {agacBedeli(state, id)}
        </TekrarDugme>
      )}
    </li>
  );
}

function HayaletSekmesi({ state, onSet }: { state: GameState; onSet: (s: GameState) => void }) {
  const list = [...state.miras.hayaletler].reverse();
  const kap = gorevKapasitesi(state);
  const gorevde = Object.keys(state.miras.gorev).length;
  if (!list.length) {
    return (
      <p class="panel-not">
        Henüz hayalet yok. Bir hayatı tamamladığında o hayattan bir hayalet kalır; işletmelerinde senin yerine çalışır.
      </p>
    );
  }
  return (
    <>
      <p class="panel-not">
        Görevde {gorevde}/{kap} hayalet. Daha fazlası için İnsan dalında "Hayalet ofisi".
      </p>
      <ul class="kartlar">
        {list.map((h) => {
          const t = HAYALET_TIPLERI[h.tip];
          const yer = hayaletYeri(state, h.id);
          return (
            <li key={h.id} class={`hayalet-kart ${yer ? 'gorevde' : ''}`}>
              <HayaletPortre h={h} />
              <div class="hayalet-bilgi">
                <strong>
                  {t.ad} <small>· {roma(h.hayat)}. hayat · sv {h.seviye}</small>
                </strong>
                <span>{t.aciklama}</span>
                <small>
                  10^{Math.floor(h.bilgiLog)} Bilgi · 10^{Math.floor(h.tlLog)} TL
                </small>
                <div class="gorev-secim" role="group" aria-label="Görev yeri">
                  {GOREV_YERLERI.filter((y) => y === 'rektorluk' || isletmeGorunur(state, y)).map((y) => {
                    const secili = yer === y;
                    const dolu = !secili && state.miras.gorev[y] !== undefined;
                    const sigmaz = !secili && !yer && !dolu && gorevde >= kap;
                    return (
                      <button
                        key={y}
                        class={secili ? 'secili' : ''}
                        disabled={sigmaz}
                        title={GOREV_YAZISI[y]}
                        onClick={() => onSet(secili ? gorevVer(state, y, undefined) : gorevVer(state, y, h.id))}
                      >
                        <Ikon ad={y} boyut={14} /> {YER_ADI[y]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ---------------------------------------------------------------- Hayat kararı */

export function HayatKarari({ state, onSec }: { state: GameState; onSec: (t: KartTur) => void }) {
  const bolum = CHAPTERS[state.chapter];
  const kartlar = HAYAT_KARARLARI[bolum.id];
  return (
    <div class="modal karar-modal" role="dialog" aria-modal="true" aria-label="Hayat kararı">
      <div class="karar">
        <header class="karar-baslik">
          <small>{roma(state.miras.hayat)}. hayat · hayat kararı</small>
          <h2>{bolum.title}</h2>
        </header>
        <div class="karar-kartlar">
          {KART_TURLERI.map((t, i) => (
            <button key={t} class={`karar-kart karar-${t}`} style={{ animationDelay: `${i * 70}ms` }} onClick={() => onSec(t)}>
              <span class="karar-tur">{KART_ADI[t]}</span>
              <strong>{kartlar[t].baslik}</strong>
              <p>{kartlar[t].metin}</p>
              <span class="karar-etki">
                {t === 'sans' ? `+${tl(sansTl(state.chapter))}, sevilirlik +3` : KART_ETKI_YAZISI[t]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Sahnedeki hayalet */

const IS_YAZISI: Record<Mekan, (hiz: string) => string> = {
  rektorluk: (h) => `${h} imza/sn`,
  kantin: (h) => `${h} servis/sn`,
  arsa: () => 'kirayı toplar',
  ciftlik: () => 'hasadı kaldırır',
  yurt: (h) => `${h} oda turu/sn`,
  seramik: (h) => `${h} fırın yükü/sn`,
  teknokent: (h) => `${h} mentorluk/sn`,
  uzay: () => 'montaj ve fırlatma',
};

export function HayaletIzi({ state, mekan, onClick }: { state: GameState; mekan: Mekan; onClick: () => void }) {
  const h = gorevdeki(state, mekan);
  if (!h) return null;
  const t = HAYALET_TIPLERI[h.tip];
  const hiz = hayaletHizi(state, mekan);
  const gelir = hayaletGelir(state, mekan);
  return (
    <button class={`hayalet-iz hayalet-${h.tip}`} onClick={onClick} aria-label={`${t.ad} hayalet, görevde`}>
      <span class="hayalet-iz-govde">
        <Chibi stage={8} size={92} animated={false} />
      </span>
      <span class="hayalet-iz-etiket">
        {t.ad} · sv {h.seviye}
        <small>
          {IS_YAZISI[mekan](formatNumber(new Decimal(hiz)))}
          {mekan !== 'rektorluk' && gelir > 1 && ` · gelir ×${gelir.toFixed(1).replace('.', ',')}`}
        </small>
      </span>
    </button>
  );
}
