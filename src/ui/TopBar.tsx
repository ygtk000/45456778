import Decimal from 'break_infinity.js';
import { formatNumber } from '../engine/format';
import type { GameState } from '../engine/state';
import { Chibi, Mood } from './Chibi';
import { Ikon } from './Ikon';
import { roma } from './Miras';
import { CHAPTERS } from '../data/prolog';

interface Props {
  stage: number;
  mood: Mood;
  chapterTitle: string;
  bilgi: Decimal;
  perSecond: Decimal;
  /** Rektörlükte statlar gösterilir. */
  stats?: GameState['stats'];
  /** Her dokunuşta artar; öndeki sayı kısa bir zıplama yapar. */
  tik?: number;
  /** İşletme açıldıysa TL kasası ve saniyelik geliri. */
  tl?: { miktar: Decimal; saniye: number };
  /** İşletme mekânında TL önde durur. */
  tlOnde?: boolean;
  /** İkinci hayattan itibaren hayat sayısı. */
  hayat?: number;
  /** Sicil kartı simgesi: misafir, bağlı ya da eşitleme hatası. */
  sicil?: { durum: 'misafir' | 'bagli' | 'hata'; onClick: () => void };
  /** Ses ayarları panelini açar. */
  onSes?: () => void;
}

/** Prolog bölüm sayısı: üst bar ve bölüm kapısı aynı numarayı gösterir ("Bölüm n/8"). */
const BOLUM_SAYISI = CHAPTERS.length;

/** Para birimi simgesi: ince çizgili, kendi rengindeki çipin içinde. */
function ParaSimge({ tur }: { tur: 'bilgi' | 'tl' }) {
  return (
    <svg class="para-simge" viewBox="0 0 24 24" aria-hidden="true">
      {tur === 'bilgi' ? (
        <>
          <path d="M12 3.2a5.8 5.8 0 0 1 3.4 10.5c-.6.5-.9 1.1-.9 1.8v.8h-5v-.8c0-.7-.3-1.3-.9-1.8A5.8 5.8 0 0 1 12 3.2Z" />
          <path d="M9.6 19h4.8M10.6 21.3h2.8" />
          <path class="para-parilti" d="M10 7.6a2.6 2.6 0 0 1 2-1.5" />
        </>
      ) : (
        <>
          <path d="M9 3.5v15.2c4.6 0 7.6-2.6 7.6-6.6" />
          <path d="M5.8 10.4 14.4 7M5.8 14.2l8.6-3.4" />
        </>
      )}
    </svg>
  );
}

function Para({ tur, miktar, oran, birim, onde, tik }: { tur: 'bilgi' | 'tl'; miktar: Decimal; oran: Decimal; birim: string; onde: boolean; tik: number }) {
  return (
    <div class={`para para-${tur} ${onde ? 'onde' : ''}`} aria-label={birim}>
      <span class="para-cip">
        <ParaSimge tur={tur} />
      </span>
      <span class="para-metin">
        <small>{birim}</small>
        <strong key={onde ? tik : 0} class={onde && tik > 0 ? 'sayac-zipla' : ''}>
          {formatNumber(miktar)}
        </strong>
      </span>
      {oran.gt(0) && <span class="para-oran">+{formatNumber(oran)}<i>/sn</i></span>}
    </div>
  );
}

function Stat({ ad, value, label }: { ad: 'kalp' | 'yildiz'; value: number; label: string }) {
  const v = Math.round(value);
  return (
    <div class={`stat stat-${ad}`} title={`${label}: ${v}/100`} aria-label={`${label} ${v}`}>
      <Ikon ad={ad} boyut={11} />
      <span class="stat-cubuk">
        <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </span>
      <b>{v}</b>
    </div>
  );
}

/** Oyunun üst paneli: kimlik satırı (portre, bölüm sırası, bölüm adı, statlar) ve kasa satırı (Bilgi, TL). */
export function TopBar({ stage, mood, chapterTitle, bilgi, perSecond, stats, tik = 0, tl, tlOnde, hayat = 1, sicil, onSes }: Props) {
  const bolum = Math.min(BOLUM_SAYISI, stage + 1);
  const paralar = [
    <Para key="bilgi" tur="bilgi" miktar={bilgi} oran={perSecond} birim="Bilgi" onde={!tl || !tlOnde} tik={tik} />,
    tl && <Para key="tl" tur="tl" miktar={tl.miktar} oran={new Decimal(tl.saniye)} birim="TL" onde={!!tlOnde} tik={tik} />,
  ].filter(Boolean);
  if (tl && tlOnde) paralar.reverse();
  return (
    <header class="hud">
      <div class="hud-kimlik">
        <div class="portre">
          <Chibi stage={stage} size={44} mood={mood} animated={false} face />
        </div>
        <div class="kimlik-metin">
          <div class="kimlik-ust">
            <span>
              {stats ? 'Rektörlük' : `Bölüm ${bolum}/${BOLUM_SAYISI}`}
            </span>
            {hayat > 1 && <span class="hayat-cip">{roma(hayat)}. hayat</span>}
            {sicil && (
              <button class={`sicil-simge sicil-${sicil.durum}`} onClick={sicil.onClick} aria-label="Üniversite Sicil Kartı" title="Üniversite Sicil Kartı">
                <Ikon ad="sicil" boyut={14} />
              </button>
            )}
            {onSes && (
              <button class={`sicil-simge ses-simge ${sicil ? '' : 'yalniz'}`} onClick={onSes} aria-label="Ses ve görünüm" title="Ses ve görünüm">
                <Ikon ad="ses" boyut={14} />
              </button>
            )}
          </div>
          <div class="kimlik-ad">{chapterTitle}</div>
          {!stats && (
            <div class="evre-izi" aria-hidden="true">
              {Array.from({ length: BOLUM_SAYISI }, (_, i) => (
                <i key={i} class={i < bolum - 1 ? 'gecti' : i === bolum - 1 ? 'simdi' : ''} />
              ))}
            </div>
          )}
        </div>
        {stats && (
          <div class="statlar">
            <Stat ad="kalp" value={stats.sevilirlik} label="Sevilirlik" />
            <Stat ad="yildiz" value={stats.sayginlik} label="Saygınlık" />
          </div>
        )}
      </div>
      <div class={`hud-kasa ${tl ? 'iki' : ''}`}>{paralar}</div>
    </header>
  );
}
