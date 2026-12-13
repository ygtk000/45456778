import Decimal from 'break_infinity.js';
import { formatNumber } from '../engine/format';
import type { GameState } from '../engine/state';
import { Chibi, Mood } from './Chibi';
import { Ikon } from './Ikon';
import { roma } from './Miras';

interface Props {
  stage: number;
  mood: Mood;
  chapterTitle: string;
  bilgi: Decimal;
  perSecond: Decimal;
  /** Rektörlükte statlar gösterilir. */
  stats?: GameState['stats'];
  /** Her dokunuşta artar; Bilgi sayısı kısa bir zıplama yapar. */
  tik?: number;
  /** İşletme açıldıysa TL kasası ve saniyelik geliri. */
  tl?: { miktar: Decimal; saniye: number };
  /** İşletme mekânında TL önde, Bilgi küçük durur. */
  tlOnde?: boolean;
  /** İkinci hayattan itibaren madalyonun üstünde hayat sayısı. */
  hayat?: number;
}

function Gosterge({ ad, value, label }: { ad: 'kalp' | 'yildiz'; value: number; label: string }) {
  return (
    <div class={`gosterge gosterge-${ad}`} title={`${label}: ${Math.round(value)}/100`} aria-label={`${label} ${Math.round(value)}`}>
      <Ikon ad={ad} boyut={18} />
      <div class="gosterge-cubuk">
        <div style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

/** Oyunun üst göstergeleri: madalyon portre, bölüm şeridi, Bilgi sayacı ve (rektörlükte) statlar. */
export function TopBar({ stage, mood, chapterTitle, bilgi, perSecond, stats, tik = 0, tl, tlOnde, hayat = 1 }: Props) {
  return (
    <header class="hud">
      <div class="hud-sol">
        <div class="madalyon">
          <Chibi stage={stage} size={58} mood={mood} animated={false} face />
          {hayat > 1 && (
            <span class="hayat-rozet" title={`${hayat}. hayat`}>
              {roma(hayat)}
            </span>
          )}
        </div>
        <div class="hud-kunye">
          <div class="serit">{chapterTitle}</div>
          {stats && (
            <div class="gostergeler">
              <Gosterge ad="kalp" value={stats.sevilirlik} label="Sevilirlik" />
              <Gosterge ad="yildiz" value={stats.sayginlik} label="Saygınlık" />
            </div>
          )}
        </div>
      </div>
      <div class={`sayaclar ${tlOnde ? 'tl-onde' : ''}`}>
        <div class="sayac" aria-label="Bilgi">
          <span class="sayac-tas">
            <Ikon ad="bilgi" boyut={22} />
          </span>
          <div class="sayac-metin">
            <strong key={tlOnde ? 0 : tik} class={!tlOnde && tik > 0 ? 'sayac-zipla' : ''}>
              {formatNumber(bilgi)}
            </strong>
            <small>{perSecond.gt(0) ? `+${formatNumber(perSecond)}/sn` : 'Bilgi'}</small>
          </div>
        </div>
        {tl && (
          <div class="sayac sayac-tl" aria-label="TL">
            <span class="sayac-tas">
              <Ikon ad="tl" boyut={22} />
            </span>
            <div class="sayac-metin">
              <strong key={tlOnde ? tik : 0} class={tlOnde && tik > 0 ? 'sayac-zipla' : ''}>
                {formatNumber(tl.miktar)}
              </strong>
              <small>{tl.saniye > 0 ? `+${formatNumber(new Decimal(tl.saniye))} TL/sn` : 'TL'}</small>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
