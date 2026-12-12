/**
 * Chibi Hasan yer tutucusu (Aşama 1).
 * Gerçek çizimler Aşama 9'da gelecek; o zamana dek 8 evre basit SVG ile ayırt edilir.
 * stage: 0 çocuk ... 7 TÜBİTAK başkanı.
 */
interface Props {
  stage: number;
  size?: number;
  mood?: 'mutlu' | 'yorgun' | 'sasirmis';
}

const OUTFIT = ['#e0a458', '#4a7fb5', '#7a5c3e', '#f2f2f2', '#555b6e', '#2f3e57', '#2b2b35', '#8c1c13'];
const HAIR = ['#3b2a1a', '#3b2a1a', '#3b2a1a', '#3b2a1a', '#4a3b2e', '#6f6f6f', '#8a8a8a', '#b5b5b5'];

export function Chibi({ stage, size = 160, mood = 'mutlu' }: Props) {
  const s = Math.max(0, Math.min(7, stage));
  const small = s === 0; // çocuk: daha küçük gövde
  const glasses = s >= 3;
  const mouth =
    mood === 'yorgun' ? 'M 70 118 Q 80 114 90 118' : mood === 'sasirmis' ? 'M 76 116 a 4 5 0 1 0 8 0 a 4 5 0 1 0 -8 0' : 'M 68 114 Q 80 126 92 114';
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={`Chibi Hasan, evre ${s + 1}`}>
      {/* gövde */}
      <rect x={small ? 56 : 50} y={small ? 134 : 130} width={small ? 48 : 60} height={small ? 24 : 30} rx="10" fill={OUTFIT[s]} />
      {/* kafa (büyük) */}
      <circle cx="80" cy="80" r="52" fill="#f2c9a0" />
      {/* saç */}
      <path d="M 30 72 Q 34 28 80 28 Q 126 28 130 72 Q 110 52 80 52 Q 50 52 30 72 Z" fill={HAIR[s]} />
      {/* gözler */}
      <circle cx="62" cy="90" r="6" fill="#2b2118" />
      <circle cx="98" cy="90" r="6" fill="#2b2118" />
      <circle cx="64" cy="88" r="2" fill="#fff" />
      <circle cx="100" cy="88" r="2" fill="#fff" />
      {/* gözlük (doktora evresinden itibaren) */}
      {glasses && (
        <g fill="none" stroke="#2b2118" stroke-width="3">
          <circle cx="62" cy="90" r="13" />
          <circle cx="98" cy="90" r="13" />
          <line x1="75" y1="90" x2="85" y2="90" />
        </g>
      )}
      {/* ağız */}
      <path d={mouth} fill="none" stroke="#7a3b2b" stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
