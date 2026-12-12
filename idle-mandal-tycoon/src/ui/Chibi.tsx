/**
 * Chibi Hasan yer tutucusu. Gerçek çizimler Aşama 9'da gelecek; o zamana dek
 * 9 görünüm (8 prolog evresi + rektör) basit SVG ile ayırt edilir.
 * stage: 0 çocuk ... 7 TÜBİTAK başkanı, 8 İTÜ rektörü.
 */
export type Mood = 'mutlu' | 'yorgun' | 'sasirmis' | 'gururlu';

interface Props {
  stage: number;
  size?: number;
  mood?: Mood;
}

const OUTFIT = ['#e0a458', '#4a7fb5', '#7a5c3e', '#f2f2f2', '#555b6e', '#2f3e57', '#2b2b35', '#3a2f4a', '#1f2a44'];
const HAIR = ['#3b2a1a', '#3b2a1a', '#3b2a1a', '#3b2a1a', '#4a3b2e', '#6f6f6f', '#8a8a8a', '#a5a5a5', '#b5b5b5'];

const MOUTH: Record<Mood, string> = {
  mutlu: 'M 68 114 Q 80 126 92 114',
  gururlu: 'M 66 112 Q 80 128 94 112',
  yorgun: 'M 70 118 Q 80 114 90 118',
  sasirmis: 'M 76 116 a 4 5 0 1 0 8 0 a 4 5 0 1 0 -8 0',
};

export function Chibi({ stage, size = 160, mood = 'mutlu' }: Props) {
  const s = Math.max(0, Math.min(8, stage));
  const small = s === 0; // çocuk: daha küçük gövde
  const glasses = s >= 3;
  const tie = s >= 5; // yöneticilik evrelerinde kravat
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" role="img" aria-label={`Chibi Hasan, evre ${s + 1}`}>
      <rect x={small ? 56 : 50} y={small ? 134 : 130} width={small ? 48 : 60} height={small ? 24 : 30} rx="10" fill={OUTFIT[s]} />
      {tie && <path d="M 80 132 l -5 6 l 5 18 l 5 -18 z" fill="#8c1c13" />}
      <circle cx="80" cy="80" r="52" fill="#f2c9a0" />
      <path d="M 30 72 Q 34 28 80 28 Q 126 28 130 72 Q 110 52 80 52 Q 50 52 30 72 Z" fill={HAIR[s]} />
      {mood === 'yorgun' ? (
        <g stroke="#2b2118" stroke-width="3" stroke-linecap="round">
          <line x1="56" y1="91" x2="68" y2="91" />
          <line x1="92" y1="91" x2="104" y2="91" />
        </g>
      ) : (
        <g>
          <circle cx="62" cy="90" r="6" fill="#2b2118" />
          <circle cx="98" cy="90" r="6" fill="#2b2118" />
          <circle cx="64" cy="88" r="2" fill="#fff" />
          <circle cx="100" cy="88" r="2" fill="#fff" />
        </g>
      )}
      {glasses && (
        <g fill="none" stroke="#2b2118" stroke-width="3">
          <circle cx="62" cy="90" r="13" />
          <circle cx="98" cy="90" r="13" />
          <line x1="75" y1="90" x2="85" y2="90" />
        </g>
      )}
      <path d={MOUTH[mood]} fill="none" stroke="#7a3b2b" stroke-width="3" stroke-linecap="round" />
    </svg>
  );
}
