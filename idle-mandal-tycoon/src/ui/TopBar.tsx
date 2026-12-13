import Decimal from 'break_infinity.js';
import { formatNumber } from '../engine/format';
import type { GameState } from '../engine/state';
import { Chibi, Mood } from './Chibi';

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
}

function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div class="stat" title={`${label}: ${Math.round(value)}/100`}>
      <span>{label}</span>
      <div class="stat-cubuk"><div style={{ width: `${value}%` }} /></div>
    </div>
  );
}

/** Üst bar: küçük chibi portre, bölüm adı, Bilgi ve (rektörlükte) statlar. */
export function TopBar({ stage, mood, chapterTitle, bilgi, perSecond, stats, tik = 0 }: Props) {
  return (
    <header class="ustbar">
      <Chibi stage={stage} size={52} mood={mood} animated={false} face />
      <div class="ustbar-metin">
        <div class="bolum">{chapterTitle}</div>
        <div class="bilgi">
          Bilgi:{' '}
          <strong key={tik} class={tik > 0 ? 'sayac-zipla' : ''}>
            {formatNumber(bilgi)}
          </strong>
          {perSecond.gt(0) && <span class="hiz"> (+{formatNumber(perSecond)}/sn)</span>}
        </div>
        {stats && (
          <div class="statlar">
            <StatBar label="Sevilirlik" value={stats.sevilirlik} />
            <StatBar label="Saygınlık" value={stats.sayginlik} />
          </div>
        )}
      </div>
    </header>
  );
}
