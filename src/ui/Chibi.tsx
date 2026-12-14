import { useId } from 'preact/hooks';
import { yuzStili } from './yuzKirp';

/**
 * Chibi Hasan, TFT (Teamfight Tactics) chibi tarzında. Tarzın temel özellikleri:
 * - kafa gövdeyle neredeyse eşit, yana hafif eğik; minik gövde, iri eller ve kocaman ayakkabılar
 * - renkli irisli, kalın üst kapaklı, büyük parlamalı gözler; kalın kaşlar
 * - elle boyanmış gibi katmanlı ışık: yumuşak gölgeler (saç altı, çene altı), kenar ışığı
 * - doygun renkler, kontur yok; canlı poz (el sallama), zıplama ve göz kırpma
 * Çizim özgün SVG'dir.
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
  /** Yalnızca yüz, yuvarlak kırpılmış (üst bar portresi). Görseli olan evrelerde geçerli. */
  face?: boolean;
}

interface Look {
  /** Kıyafet: açık, ana, gölge. */
  outfit: [string, string, string];
  /** Saç: parlama, ana, gölge. */
  hair: [string, string, string];
  hairStyle: 'daginik' | 'gur' | 'duzgun' | 'seyrek';
  glasses: boolean;
  detail: 'tisort' | 'okul' | 'kapusonlu' | 'onluk' | 'ceket' | 'takim' | 'rektor';
  tie?: string;
  shoes: string;
}

const KAHVE: [string, string, string] = ['#8a5a3a', '#4a2c1a', '#2a170c'];
const LOOKS: Look[] = [
  { outfit: ['#ffc46b', '#f59a2a', '#c4661a'], hair: KAHVE, hairStyle: 'daginik', glasses: false, detail: 'tisort', shoes: '#e2453b' },
  { outfit: ['#6aa0e8', '#3f6fc0', '#264a8a'], hair: KAHVE, hairStyle: 'gur', glasses: false, detail: 'okul', tie: '#d8402f', shoes: '#2b2420' },
  { outfit: ['#b08660', '#85603f', '#5a3e27'], hair: KAHVE, hairStyle: 'gur', glasses: false, detail: 'kapusonlu', shoes: '#f2f2f2' },
  { outfit: ['#ffffff', '#e8eaf2', '#b8bdd0'], hair: ['#7a5a46', '#4a3226', '#2a1a12'], hairStyle: 'duzgun', glasses: true, detail: 'onluk', shoes: '#3a3030' },
  { outfit: ['#8890ad', '#5d6584', '#3b4260'], hair: ['#8a7a6c', '#5a4a3e', '#352a22'], hairStyle: 'duzgun', glasses: true, detail: 'ceket', tie: '#3a7cc0', shoes: '#2b2420' },
  { outfit: ['#4d6590', '#2f4166', '#1b2742'], hair: ['#c2bfbb', '#8a8783', '#5e5b58'], hairStyle: 'duzgun', glasses: true, detail: 'takim', tie: '#c4302b', shoes: '#1a1614' },
  { outfit: ['#4a4a5c', '#2c2c3a', '#17171f'], hair: ['#d8d5d1', '#a7a4a0', '#77746f'], hairStyle: 'seyrek', glasses: true, detail: 'takim', tie: '#2f6fb0', shoes: '#1a1614' },
  { outfit: ['#5e5478', '#3c3552', '#231f33'], hair: ['#eae7e3', '#bdbab6', '#8a8783'], hairStyle: 'seyrek', glasses: true, detail: 'takim', tie: '#c4302b', shoes: '#1a1614' },
  { outfit: ['#3a4c78', '#1f2a4a', '#0f1630'], hair: ['#f7f5f2', '#cfccc8', '#9a9793'], hairStyle: 'seyrek', glasses: true, detail: 'rektor', tie: '#b3261e', shoes: '#120f0e' },
];

/** Saç: gölge katmanı, ana kütle, tutamlar, parlama bandı. Kafa merkezi (100, 90), rx 74, ry 68. */
function Hair({ style, id }: { style: Look['hairStyle']; id: string }) {
  const main = `url(#${id}-sac)`;
  const shine = <path d="M 58 40 Q 100 20 146 40" stroke="#fff" stroke-opacity=".38" stroke-width="7" fill="none" stroke-linecap="round" />;
  switch (style) {
    case 'daginik':
      return (
        <g>
          <path d="M 26 96 Q 18 22 100 14 Q 182 22 174 96 Q 164 58 140 54 L 150 36 L 124 50 L 122 26 L 102 48 L 86 28 L 80 52 Q 50 54 26 96 Z" fill={main} />
          <path d="M 122 26 L 134 10 L 136 36 Z M 86 28 L 74 12 L 96 32 Z M 150 36 L 168 30 L 154 50 Z" fill={main} />
          {shine}
        </g>
      );
    case 'gur':
      return (
        <g>
          <path d="M 26 100 Q 16 20 100 12 Q 184 20 174 100 Q 168 58 142 50 Q 128 70 96 60 Q 72 70 54 60 Q 34 72 26 100 Z" fill={main} />
          <path d="M 142 50 Q 160 44 170 56 Q 162 52 150 58 Z" fill={main} />
          {shine}
        </g>
      );
    case 'duzgun':
      return (
        <g>
          <path d="M 28 94 Q 22 22 100 16 Q 178 22 172 94 Q 166 56 146 50 Q 116 42 80 52 Q 46 58 28 94 Z" fill={main} />
          <path d="M 80 52 Q 104 40 130 46 Q 108 50 92 60 Z" fill={main} />
          {shine}
        </g>
      );
    case 'seyrek':
      return (
        <g>
          <path d="M 26 104 Q 20 52 50 30 Q 60 52 50 74 Q 36 82 26 104 Z" fill={main} />
          <path d="M 174 104 Q 180 52 150 30 Q 140 52 150 74 Q 164 82 174 104 Z" fill={main} />
          <path d="M 58 28 Q 100 10 142 28 Q 120 24 100 26 Q 80 24 58 28 Z" fill={main} />
          <path d="M 34 70 Q 38 48 52 36" stroke="#fff" stroke-opacity=".4" stroke-width="4" fill="none" stroke-linecap="round" />
          <path d="M 166 70 Q 162 48 148 36" stroke="#fff" stroke-opacity=".25" stroke-width="4" fill="none" stroke-linecap="round" />
        </g>
      );
  }
}

/** Gözler: beyaz, renkli iris, göz bebeği, kalın üst kapak, kirpik ve büyük parlamalar. */
function Eyes({ mood, id, blink }: { mood: Mood; id: string; blink: boolean }) {
  if (mood === 'yorgun') {
    return (
      <g stroke="#2a170c" stroke-width="5" stroke-linecap="round" fill="none">
        <path d="M 58 104 Q 72 112 86 104" />
        <path d="M 114 104 Q 128 112 142 104" />
      </g>
    );
  }
  const eye = (cx: number, flip: number) => (
    <g>
      <ellipse cx={cx} cy="104" rx="16" ry="19" fill="#fff" />
      <ellipse cx={cx + flip} cy="107" rx="13" ry="16" fill={`url(#${id}-iris)`} />
      <ellipse cx={cx + flip} cy="109" rx="6" ry="8" fill="#140a05" />
      {/* kalın üst kapak + dış kirpik */}
      <path d={`M ${cx - 17} 100 Q ${cx} 80 ${cx + 17} 100`} stroke="#1c1008" stroke-width="5.5" fill="none" stroke-linecap="round" />
      <path d={flip < 0 ? `M ${cx - 16} 98 l -6 -5` : `M ${cx + 16} 98 l 6 -5`} stroke="#1c1008" stroke-width="4" stroke-linecap="round" />
      <circle cx={cx - 5 + flip} cy="99" r="6" fill="#fff" />
      <circle cx={cx + 6 + flip} cy="116" r="2.6" fill="#fff" opacity=".9" />
      {mood === 'sasirmis' && <circle cx={cx + flip} cy="109" r="9" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2" />}
    </g>
  );
  return <g class={blink ? 'chibi-goz' : ''}>{eye(72, -1)}{eye(128, 1)}</g>;
}

function Mouth({ mood }: { mood: Mood }) {
  switch (mood) {
    case 'mutlu':
      // açık gülüş, dil görünür
      return (
        <g>
          <path d="M 86 134 Q 100 152 114 134 Q 100 138 86 134 Z" fill="#6b1f1a" />
          <path d="M 92 143 Q 100 150 108 143 Q 100 140 92 143 Z" fill="#ff7a7a" />
        </g>
      );
    case 'gururlu':
      // kendinden emin yarım gülüş
      return <path d="M 86 138 Q 104 146 116 132" stroke="#6b1f1a" stroke-width="4" fill="none" stroke-linecap="round" />;
    case 'sasirmis':
      return <ellipse cx="100" cy="140" rx="6" ry="8" fill="#6b1f1a" />;
    case 'yorgun':
      return (
        <g>
          <path d="M 88 140 Q 94 136 100 140 Q 106 144 112 140" stroke="#6b1f1a" stroke-width="3.5" fill="none" stroke-linecap="round" />
          {/* ter damlası */}
          <path d="M 156 72 Q 150 84 156 88 Q 162 84 156 72 Z" fill="#8fd3ff" stroke="#4aa8e0" stroke-width="1.5" />
        </g>
      );
  }
}

/** Kıyafet detayları. Gövde: y 158–196. */
function OutfitDetail({ look, id }: { look: Look; id: string }) {
  const [, main, dark] = look.outfit;
  switch (look.detail) {
    case 'tisort':
      return (
        <g>
          <path d="M 88 160 Q 100 170 112 160" stroke={dark} stroke-width="3.5" fill="none" />
          <circle cx="100" cy="180" r="7" fill="#fff" opacity=".85" />
          <path d="M 96 180 l 3 3 l 5 -6" stroke={main} stroke-width="2.5" fill="none" />
        </g>
      );
    case 'kapusonlu':
      return (
        <g>
          <path d="M 72 160 Q 100 180 128 160" stroke={dark} stroke-width="6" fill="none" />
          <line x1="94" y1="168" x2="92" y2="184" stroke="#fff3df" stroke-width="2.5" stroke-linecap="round" />
          <line x1="106" y1="168" x2="108" y2="184" stroke="#fff3df" stroke-width="2.5" stroke-linecap="round" />
          <path d="M 84 188 Q 100 194 116 188" stroke={dark} stroke-width="3" fill="none" />
        </g>
      );
    case 'onluk':
      return (
        <g>
          <path d="M 86 160 L 100 180 L 114 160" fill="#6f8fd0" />
          <path d="M 80 160 L 100 196 M 120 160 L 100 196" stroke={dark} stroke-width="3" fill="none" />
          <rect x="108" y="178" width="11" height="9" rx="2" fill="none" stroke={dark} stroke-width="2" />
          <line x1="111" y1="176" x2="111" y2="182" stroke="#3a7cc0" stroke-width="2" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M 88 160 L 100 178 L 112 160 Z" fill="#fafafa" />
          {look.tie && <path d="M 100 165 L 94 171 L 100 194 L 106 171 Z" fill={look.tie} />}
          <path d="M 84 160 L 100 186 M 116 160 L 100 186" stroke={dark} stroke-width="3.5" fill="none" />
          {look.detail === 'rektor' && (
            <g>
              <path d="M 76 162 Q 100 190 124 162" stroke={`url(#${id}-altin)`} stroke-width="5" fill="none" />
              <circle cx="100" cy="188" r="8.5" fill={`url(#${id}-altin)`} stroke="#7a5a12" stroke-width="1.5" />
              <circle cx="97" cy="185" r="2.5" fill="#fff" opacity=".8" />
            </g>
          )}
        </g>
      );
  }
}

/**
 * Yapay zekâyla çizilmiş görseller (src/assets/chibi). Ad biçimi: chibi-<evre>-<ad>.webp.
 * Rektör evresinde ruh hâli görseli (chibi-8-yorgun.webp gibi) varsa o seçilir.
 * Görseli olmayan evre SVG çizimle gösterilir.
 */
const SPRITES = import.meta.glob('../assets/chibi/chibi-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function spriteFor(stage: number, mood: Mood): string | undefined {
  const files = Object.keys(SPRITES);
  const exact = files.find((f) => f.endsWith(`/chibi-${stage}-${mood}.webp`));
  if (exact) return SPRITES[exact];
  const preferred = stage === 8 ? files.find((f) => f.endsWith('/chibi-8-rektor.webp')) : undefined;
  const any = preferred ?? files.find((f) => f.includes(`/chibi-${stage}-`));
  return any ? SPRITES[any] : undefined;
}

export function Chibi(props: Props) {
  const s = Math.max(0, Math.min(8, props.stage));
  const src = spriteFor(s, props.mood ?? 'mutlu');
  if (!src) return <ChibiSvg {...props} />;
  const size = props.size ?? 160;
  if (props.face) {
    return (
      <span class="chibi yuz-kirp" style={{ width: `${size}px`, height: `${size}px` }}>
        <img src={src} style={yuzStili(src)} alt={`Chibi Hasan, evre ${s + 1}`} draggable={false} />
      </span>
    );
  }
  const animated = props.animated ?? true;
  return (
    <span class={animated ? 'chibi chibi-resim chibi-canli' : 'chibi chibi-resim'} style={{ width: `${size}px`, height: `${size * 1.1}px` }}>
      <span class="chibi-golge" />
      <img class="chibi-govde" src={src} alt={`Chibi Hasan, evre ${s + 1}`} draggable={false} />
    </span>
  );
}

function ChibiSvg({ stage, size = 160, mood = 'mutlu', animated = true }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const s = Math.max(0, Math.min(8, stage));
  const look = LOOKS[s];
  const [light, main, dark] = look.outfit;
  const blink = mood !== 'yorgun' && animated;

  return (
    <svg class={animated ? 'chibi chibi-canli' : 'chibi'} width={size} height={size * 1.1} viewBox="0 0 200 220" role="img" aria-label={`Chibi Hasan, evre ${s + 1}`}>
      <defs>
        <radialGradient id={`${id}-ten`} cx="40%" cy="34%" r="72%">
          <stop offset="0%" stop-color="#fff0e0" />
          <stop offset="55%" stop-color="#ffcfa8" />
          <stop offset="100%" stop-color="#e0916a" />
        </radialGradient>
        <linearGradient id={`${id}-sac`} x1="0.2" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stop-color={look.hair[0]} />
          <stop offset="45%" stop-color={look.hair[1]} />
          <stop offset="100%" stop-color={look.hair[2]} />
        </linearGradient>
        <linearGradient id={`${id}-govde`} x1="0.1" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stop-color={light} />
          <stop offset="50%" stop-color={main} />
          <stop offset="100%" stop-color={dark} />
        </linearGradient>
        <radialGradient id={`${id}-iris`} cx="50%" cy="70%" r="75%">
          <stop offset="0%" stop-color="#e0a050" />
          <stop offset="45%" stop-color="#8a4f22" />
          <stop offset="100%" stop-color="#2a140a" />
        </radialGradient>
        <radialGradient id={`${id}-altin`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stop-color="#fff6c8" />
          <stop offset="55%" stop-color="#e8bf4a" />
          <stop offset="100%" stop-color="#9a7418" />
        </radialGradient>
        <filter id={`${id}-yumusak`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {/* yerde yumuşak gölge */}
      <ellipse class="chibi-golge" cx="100" cy="208" rx="50" ry="9" fill="#000" opacity=".22" filter={`url(#${id}-yumusak)`} />

      <g class="chibi-govde">
        {/* kocaman ayakkabılar */}
        <ellipse cx="84" cy="201" rx="16" ry="9" fill={look.shoes} />
        <ellipse cx="116" cy="201" rx="16" ry="9" fill={look.shoes} />
        <ellipse cx="80" cy="197" rx="6" ry="2.5" fill="#fff" opacity=".35" />
        <ellipse cx="112" cy="197" rx="6" ry="2.5" fill="#fff" opacity=".35" />

        {/* minik gövde */}
        <path d="M 72 198 Q 66 162 84 156 L 116 156 Q 134 162 128 198 Q 100 204 72 198 Z" fill={`url(#${id}-govde)`} />
        <OutfitDetail look={look} id={id} />
        {/* gövdede kenar ışığı */}
        <path d="M 124 166 Q 130 180 127 194" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round" />

        {/* sol kol belde, sağ kol el sallıyor; iri tombul eller */}
        <path d="M 76 166 Q 58 172 62 188" stroke={main} stroke-width="14" fill="none" stroke-linecap="round" />
        <circle cx="62" cy="190" r="10" fill="#ffcfa8" />
        <g class="chibi-el">
          <path d="M 124 166 Q 152 168 164 150" stroke={main} stroke-width="14" fill="none" stroke-linecap="round" />
          <circle cx="167" cy="145" r="11" fill="#ffcfa8" />
          <path d="M 162 137 Q 167 133 172 137" stroke="#e0916a" stroke-width="2" fill="none" />
        </g>

        {/* çene altı gölgesi (gövdeye düşen) */}
        <ellipse cx="100" cy="158" rx="30" ry="7" fill="#000" opacity=".25" filter={`url(#${id}-yumusak)`} />

        {/* dev kafa, yana hafif eğik */}
        <g class="chibi-kafa" transform="rotate(-4 100 150)">
          <ellipse cx="27" cy="102" rx="11" ry="13" fill="#f2ab84" />
          <ellipse cx="173" cy="102" rx="11" ry="13" fill="#f2ab84" />
          <ellipse cx="100" cy="90" rx="74" ry="68" fill={`url(#${id}-ten)`} />
          {/* saç altı yumuşak gölge (alına düşen) */}
          <path d="M 34 84 Q 100 52 166 84 Q 100 66 34 84 Z" fill="#b5653f" opacity=".35" filter={`url(#${id}-yumusak)`} />
          {/* kenar ışığı */}
          <path d="M 156 50 Q 178 90 162 132" stroke="#fff" stroke-opacity=".45" stroke-width="4.5" fill="none" stroke-linecap="round" />
          <Hair style={look.hairStyle} id={id} />

          {/* kalın kaşlar */}
          <path d="M 54 80 Q 70 70 88 78" stroke={look.hair[2]} stroke-width="6" fill="none" stroke-linecap="round" />
          <path d="M 112 78 Q 130 70 146 80" stroke={look.hair[2]} stroke-width="6" fill="none" stroke-linecap="round" />

          <Eyes mood={mood} id={id} blink={blink} />

          {look.glasses && (
            <g>
              <rect x="50" y="84" width="44" height="40" rx="18" fill="#cdeaff" fill-opacity=".14" stroke="#1d1d22" stroke-width="3.5" />
              <rect x="106" y="84" width="44" height="40" rx="18" fill="#cdeaff" fill-opacity=".14" stroke="#1d1d22" stroke-width="3.5" />
              <path d="M 94 100 Q 100 95 106 100" stroke="#1d1d22" stroke-width="3.5" fill="none" />
              <path d="M 56 92 L 66 88" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round" />
              <path d="M 112 92 L 122 88" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round" />
            </g>
          )}

          {/* minik burun */}
          <ellipse cx="100" cy="124" rx="4" ry="3" fill="#e0916a" opacity=".7" />
          {/* yanak allığı */}
          <ellipse cx="54" cy="128" rx="12" ry="7" fill="#ff7c7c" opacity=".4" filter={`url(#${id}-yumusak)`} />
          <ellipse cx="146" cy="128" rx="12" ry="7" fill="#ff7c7c" opacity=".4" filter={`url(#${id}-yumusak)`} />

          <Mouth mood={mood} />
        </g>
      </g>
    </svg>
  );
}
