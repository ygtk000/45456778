import Decimal from 'break_infinity.js';
import { formatNumber } from '../engine/format';
import { Chibi } from './Chibi';

interface Props {
  stage: number;
  chapterTitle: string;
  bilgi: Decimal;
  perSecond: Decimal;
}

/** Üst bar: küçük chibi portre, bölüm adı ve Bilgi. Her ekranda görünür. */
export function TopBar({ stage, chapterTitle, bilgi, perSecond }: Props) {
  return (
    <header class="ustbar">
      <Chibi stage={stage} size={48} />
      <div class="ustbar-metin">
        <div class="bolum">{chapterTitle}</div>
        <div class="bilgi">
          Bilgi: <strong>{formatNumber(bilgi)}</strong>
          {perSecond.gt(0) && <span class="hiz"> (+{formatNumber(perSecond)}/sn)</span>}
        </div>
      </div>
    </header>
  );
}
