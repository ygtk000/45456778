import { useId } from 'preact/hooks';

/**
 * Chibi Hasan. TFT (Teamfight Tactics) chibi tarzından ilham alır: dev yuvarlak kafa,
 * küçük tıknaz gövde, iri parlak gözler, yumuşak hacimli gölgelendirme, kenar ışığı,
 * yerde gölge ve hafif zıplama / göz kırpma animasyonu. Çizim özgündür (SVG).
 *
 * stage: 0 çocuk, 1 lise, 2 ODTÜ, 3 Newcastle doktora, 4 doçent/profesör,
 *        5 rektör yardımcısı, 6 YÖK, 7 TÜBİTAK, 8 İTÜ rektörü.
 */
export type Mood = 'mutlu' | 'yorgun' | 'sasirmis' | 'gururlu';

interface Props {
  stage: number;
  size?: number;
  mood?: Mood;
  /** Zıplama ve göz kırpma. Küçük portrede kapatılabilir. */
  animated?: boolean;
}

interface Look {
  /** Kıyafet ana rengi ve gölge rengi. */
  outfit: [string, string];
  /** Saç ana rengi ve parlama rengi. */
  hair: [string, string];
  /** Saç şekli: dağınık (çocuk), gür (genç), düzgün (yetişkin), seyrek (ileri yaş). */
  hairStyle: 'daginik' | 'gur' | 'duzgun' | 'seyrek';
  glasses: boolean;
  /** Kıyafet detayı. */
  detail: 'tisort' | 'okul' | 'kapusonlu' | 'onluk' | 'ceket' | 'takim' | 'rektor';
  tie?: string;
}

const LOOKS: Look[] = [
  { outfit: ['#f0a24a', '#c4752a'], hair: ['#3a271a', '#6b4a33'], hairStyle: 'daginik', glasses: false, detail: 'tisort' },
  { outfit: ['#3f6fb0', '#2a4c80'], hair: ['#36241a', '#654532'], hairStyle: 'gur', glasses: false, detail: 'okul', tie: '#b23a2b' },
  { outfit: ['#7a5a3e', '#54392a'], hair: ['#36241a', '#654532'], hairStyle: 'gur', glasses: false, detail: 'kapusonlu' },
  { outfit: ['#f4f4f6', '#c9cbd3'], hair: ['#3a2a20', '#6a4e3b'], hairStyle: 'duzgun', glasses: true, detail: 'onluk' },
  { outfit: ['#5a6178', '#3c4155'], hair: ['#4a3b30', '#7a6658'], hairStyle: 'duzgun', glasses: true, detail: 'ceket', tie: '#2f5d8a' },
  { outfit: ['#2f3e57', '#1e293b'], hair: ['#6d6a66', '#9b9894'], hairStyle: 'duzgun', glasses: true, detail: 'takim', tie: '#8c1c13' },
  { outfit: ['#2b2b35', '#191920'], hair: ['#8b8884', '#b8b5b1'], hairStyle: 'seyrek', glasses: true, detail: 'takim', tie: '#1f4e79' },
  { outfit: ['#36304a', '#221e30'], hair: ['#a3a09c', '#d0cdc9'], hairStyle: 'seyrek', glasses: true, detail: 'takim', tie: '#8c1c13' },
  { outfit: ['#1f2a44', '#121a2e'], hair: ['#b9b6b2', '#e6e3df'], hairStyle: 'seyrek', glasses: true, detail: 'rektor', tie: '#8c1c13' },
];

const MOUTH: Record<Mood, string> = {
  mutlu: 'M 88 138 Q 100 150 112 138',
  gururlu: 'M 86 136 Q 100 152 114 136 Q 100 143 86 136 Z',
  yorgun: 'M 90 142 Q 100 138 110 142',
  sasirmis: 'M 100 134 m -6 6 a 6 7 0 1 0 12 0 a 6 7 0 1 0 -12 0',
};

/** Saç: arka kütle + kâkül + parlama. Kafa merkezi (100, 96), yarıçap 66. */
function Hair({ style, id }: { style: Look['hairStyle']; id: string }) {
  const fill = `url(#${id}-sac)`;
  if (style === 'daginik') {
    return (
      <g>
        <path d="M 34 96 Q 30 34 100 26 Q 170 34 166 96 Q 158 66 132 62 L 138 48 L 118 60 L 112 42 L 98 60 L 84 44 L 80 62 Q 48 64 34 96 Z" fill={fill} />
        <path d="M 112 42 L 120 30 L 124 46 Z M 84 44 L 78 32 L 92 40 Z" fill={fill} />
        <path d="M 60 50 Q 92 34 130 44" stroke="#fff" stroke-opacity=".25" stroke-width="5" fill="none" stroke-linecap="round" />
      </g>
    );
  }
  if (style === 'gur') {
    return (
      <g>
        <path d="M 34 98 Q 28 30 100 24 Q 172 30 166 98 Q 160 64 136 58 Q 120 74 92 66 Q 70 72 56 66 Q 40 76 34 98 Z" fill={fill} />
        <path d="M 58 44 Q 96 28 138 42" stroke="#fff" stroke-opacity=".28" stroke-width="6" fill="none" stroke-linecap="round" />
      </g>
    );
  }
  if (style === 'duzgun') {
    return (
      <g>
        <path d="M 36 92 Q 34 32 100 28 Q 166 32 164 92 Q 158 62 140 56 Q 110 50 78 58 Q 50 62 36 92 Z" fill={fill} />
        <path d="M 64 42 Q 100 30 136 42" stroke="#fff" stroke-opacity=".3" stroke-width="5" fill="none" stroke-linecap="round" />
      </g>
    );
  }
  // seyrek: yanlarda ve arkada, tepe açılmış
  return (
    <g>
      <path d="M 36 98 Q 34 56 58 40 Q 62 58 54 76 Q 44 82 36 98 Z" fill={fill} />
      <path d="M 164 98 Q 166 56 142 40 Q 138 58 146 76 Q 156 82 164 98 Z" fill={fill} />
      <path d="M 62 38 Q 100 22 138 38 Q 118 34 100 36 Q 80 34 62 38 Z" fill={fill} />
      <path d="M 44 72 Q 46 56 56 46" stroke="#fff" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round" />
    </g>
  );
}

/** Kıyafet detayları gövdenin üzerine çizilir. Gövde: y 156–200. */
function OutfitDetail({ look, id }: { look: Look; id: string }) {
  switch (look.detail) {
    case 'tisort':
      return <path d="M 88 158 Q 100 168 112 158" stroke={look.outfit[1]} stroke-width="3" fill="none" />;
    case 'kapusonlu':
      return (
        <g>
          <path d="M 76 158 Q 100 176 124 158" stroke={look.outfit[1]} stroke-width="5" fill="none" />
          <line x1="94" y1="166" x2="93" y2="182" stroke="#f1e7d8" stroke-width="2" />
          <line x1="106" y1="166" x2="107" y2="182" stroke="#f1e7d8" stroke-width="2" />
        </g>
      );
    case 'onluk':
      return (
        <g>
          <path d="M 86 158 L 100 178 L 114 158" fill="#7a8fb3" />
          <path d="M 80 158 L 100 196 M 120 158 L 100 196" stroke={look.outfit[1]} stroke-width="2.5" fill="none" />
          <rect x="108" y="176" width="10" height="8" rx="1.5" fill="none" stroke={look.outfit[1]} stroke-width="2" />
        </g>
      );
    case 'okul':
    case 'ceket':
    case 'takim':
    case 'rektor':
      return (
        <g>
          <path d="M 88 158 L 100 176 L 112 158 Z" fill="#f7f7f9" />
          {look.tie && <path d="M 100 164 L 95 170 L 100 194 L 105 170 Z" fill={look.tie} />}
          <path d="M 84 158 L 100 184 M 116 158 L 100 184" stroke={look.outfit[1]} stroke-width="3" fill="none" />
          {look.detail === 'rektor' && (
            <g>
              {/* rektörlük nişanı: kurdele ve madalyon */}
              <path d="M 78 160 Q 100 186 122 160" stroke="#c8a24a" stroke-width="4" fill="none" />
              <circle cx="100" cy="186" r="7" fill={`url(#${id}-altin)`} stroke="#8a6a1f" stroke-width="1.5" />
            </g>
          )}
        </g>
      );
  }
}

export function Chibi({ stage, size = 160, mood = 'mutlu', animated = true }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const s = Math.max(0, Math.min(8, stage));
  const look = LOOKS[s];
  const child = s === 0;
  const blink = mood !== 'yorgun' && animated;

  return (
    <svg
      class={animated ? 'chibi chibi-canli' : 'chibi'}
      width={size}
      height={size * 1.1}
      viewBox="0 0 200 220"
      role="img"
      aria-label={`Chibi Hasan, evre ${s + 1}`}
    >
      <defs>
        <radialGradient id={`${id}-ten`} cx="42%" cy="38%" r="70%">
          <stop offset="0%" stop-color="#ffe6cf" />
          <stop offset="70%" stop-color="#f5c49f" />
          <stop offset="100%" stop-color="#dc9a74" />
        </radialGradient>
        <linearGradient id={`${id}-sac`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stop-color={look.hair[1]} />
          <stop offset="100%" stop-color={look.hair[0]} />
        </linearGradient>
        <linearGradient id={`${id}-govde`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color={look.outfit[0]} />
          <stop offset="100%" stop-color={look.outfit[1]} />
        </linearGradient>
        <radialGradient id={`${id}-goz`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#7a4a2a" />
          <stop offset="60%" stop-color="#3b2214" />
          <stop offset="100%" stop-color="#1a0e07" />
        </radialGradient>
        <radialGradient id={`${id}-altin`} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#fff1b8" />
          <stop offset="100%" stop-color="#c8a24a" />
        </radialGradient>
      </defs>

      {/* yerde gölge */}
      <ellipse class="chibi-golge" cx="100" cy="206" rx="46" ry="9" fill="#000" opacity=".18" />

      <g class="chibi-govde">
        {/* ayaklar */}
        <ellipse cx="86" cy="200" rx="11" ry="7" fill="#2b2420" />
        <ellipse cx="114" cy="200" rx="11" ry="7" fill="#2b2420" />
        {/* gövde: tıknaz, yuvarlak */}
        <path
          d={child ? 'M 72 196 Q 68 160 84 154 L 116 154 Q 132 160 128 196 Q 100 202 72 196 Z' : 'M 66 198 Q 62 158 82 152 L 118 152 Q 138 158 134 198 Q 100 204 66 198 Z'}
          fill={`url(#${id}-govde)`}
        />
        <OutfitDetail look={look} id={id} />
        {/* kollar ve eller */}
        <ellipse cx={child ? 68 : 62} cy="176" rx="10" ry="17" transform={`rotate(18 ${child ? 68 : 62} 176)`} fill={`url(#${id}-govde)`} />
        <ellipse cx={child ? 132 : 138} cy="176" rx="10" ry="17" transform={`rotate(-18 ${child ? 132 : 138} 176)`} fill={`url(#${id}-govde)`} />
        <circle cx={child ? 64 : 58} cy="191" r="7" fill="#f5c49f" />
        <circle cx={child ? 136 : 142} cy="191" r="7" fill="#f5c49f" />

        {/* kafa (dev) */}
        <g class="chibi-kafa">
          <circle cx="36" cy="104" r="11" fill="#eeb48f" />
          <circle cx="164" cy="104" r="11" fill="#eeb48f" />
          <circle cx="100" cy="96" r="66" fill={`url(#${id}-ten)`} />
          {/* kenar ışığı */}
          <path d="M 150 60 Q 168 92 156 130" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round" />
          <Hair style={look.hairStyle} id={id} />

          {/* kaşlar */}
          <path d="M 64 82 Q 76 76 88 80" stroke={look.hair[0]} stroke-width="4" fill="none" stroke-linecap="round" />
          <path d="M 112 80 Q 124 76 136 82" stroke={look.hair[0]} stroke-width="4" fill="none" stroke-linecap="round" />

          {/* gözler: iri, parlak, iki parıltı */}
          <g class={blink ? 'chibi-goz' : ''}>
            {mood === 'yorgun' ? (
              <g stroke="#3b2214" stroke-width="4" stroke-linecap="round" fill="none">
                <path d="M 64 106 Q 76 112 88 106" />
                <path d="M 112 106 Q 124 112 136 106" />
              </g>
            ) : (
              <g>
                <ellipse cx="76" cy="104" rx="12" ry="15" fill={`url(#${id}-goz)`} />
                <ellipse cx="124" cy="104" rx="12" ry="15" fill={`url(#${id}-goz)`} />
                <circle cx="71" cy="97" r="5" fill="#fff" />
                <circle cx="119" cy="97" r="5" fill="#fff" />
                <circle cx="80" cy="111" r="2.2" fill="#fff" opacity=".9" />
                <circle cx="128" cy="111" r="2.2" fill="#fff" opacity=".9" />
              </g>
            )}
          </g>

          {look.glasses && (
            <g>
              <circle cx="76" cy="104" r="19" fill="#bfe3ff" fill-opacity=".12" stroke="#2a2a2a" stroke-width="3" />
              <circle cx="124" cy="104" r="19" fill="#bfe3ff" fill-opacity=".12" stroke="#2a2a2a" stroke-width="3" />
              <path d="M 95 102 Q 100 98 105 102" stroke="#2a2a2a" stroke-width="3" fill="none" />
              <path d="M 64 94 Q 68 90 74 89" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round" />
              <path d="M 112 94 Q 116 90 122 89" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round" />
            </g>
          )}

          {/* yanak allığı */}
          <ellipse cx="60" cy="126" rx="10" ry="6" fill="#ff8a8a" opacity=".35" />
          <ellipse cx="140" cy="126" rx="10" ry="6" fill="#ff8a8a" opacity=".35" />

          {/* ağız */}
          <path
            d={MOUTH[mood]}
            fill={mood === 'gururlu' ? '#7a2e22' : 'none'}
            stroke="#7a2e22"
            stroke-width="3.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </g>
      </g>
    </svg>
  );
}
