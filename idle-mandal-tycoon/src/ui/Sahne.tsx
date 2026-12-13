import { useEffect, useRef, useState } from 'preact/hooks';
import { Hotspot, HotspotAction, SCENES } from '../data/sahneler';
import { Chibi, Mood } from './Chibi';

/**
 * Ana ekran sahnesi: Hasan ve masası. Hasan'a ya da evraklara dokunmak bölümün ana eylemidir;
 * masadaki nesneler panelleri açar ya da küçük tepkiler verir. Sahne görseli olmayan evrelerde
 * tıklanabilir chibi gösterilir. Her dokunuşta yükselen sayı, kıvılcım ve hafif esneme olur.
 */

const IMAGES = import.meta.glob('../assets/sahne/sahne-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

function sceneImage(stage: number, mood: Mood): string | undefined {
  const files = Object.keys(IMAGES);
  const exact = files.find((f) => f.endsWith(`/sahne-${stage}-${mood}.webp`));
  const fallback = files.find((f) => f.endsWith(`/sahne-${stage}-mutlu.webp`)) ?? files.find((f) => f.includes(`/sahne-${stage}-`));
  const key = exact ?? fallback;
  return key ? IMAGES[key] : undefined;
}

/** Sahnede tıklama bölgesi olan eylemler (Masa, bunlar için ayrı düğme göstermez). */
export function sceneActions(stage: number): Set<HotspotAction> {
  const def = SCENES[stage];
  return new Set(def && sceneImageExists(stage) ? def.hotspots.map((h) => h.action) : []);
}

function sceneImageExists(stage: number): boolean {
  return Object.keys(IMAGES).some((f) => f.includes(`/sahne-${stage}-`));
}

interface Effect {
  id: number;
  kind: 'sayi' | 'kivilcim';
  x: number;
  y: number;
  text?: string;
  dx?: number;
  dy?: number;
}

interface Props {
  stage: number;
  mood: Mood;
  /** Bir dokunuşun kazancı, yükselen sayıda gösterilir (ör. "+12"). */
  gainText: string;
  /** Kanal başına bekleyen iş sayısı; ilgili nesnenin üstünde rozet olarak görünür. */
  badges: Partial<Record<HotspotAction, number>>;
  /** Sahne dışından (ana düğmeden) gelen dokunuş sayacı; arttıkça efekt oynatılır. */
  pulse: number;
  onTikla: () => void;
  onOpen: (action: 'inbox' | 'telefon' | 'takvim') => void;
}

const MAX_EFFECTS = 24;
let nextEffectId = 1;

export function Sahne({ stage, mood, gainText, badges, pulse, onTikla, onOpen }: Props) {
  const def = SCENES[stage];
  const src = def ? sceneImage(stage, mood) : undefined;
  const [effects, setEffects] = useState<Effect[]>([]);
  const [bubble, setBubble] = useState<{ id: number; text: string } | null>(null);
  const [lampOn, setLampOn] = useState(true);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const lineIndex = useRef<Record<string, number>>({});
  const bubbleTimer = useRef<number | undefined>(undefined);

  const spawn = (x: number, y: number) => {
    const made: Effect[] = [{ id: nextEffectId++, kind: 'sayi', x: x + (Math.random() * 6 - 3), y, text: gainText }];
    for (let i = 0; i < 5; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 26 + Math.random() * 30;
      made.push({ id: nextEffectId++, kind: 'kivilcim', x, y, dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist - 10 });
    }
    setEffects((list) => [...list, ...made].slice(-MAX_EFFECTS));
    const ids = new Set(made.map((e) => e.id));
    window.setTimeout(() => setEffects((list) => list.filter((e) => !ids.has(e.id))), 950);
    // Esneme: animasyonu her dokunuşta baştan başlat.
    const el = bodyRef.current;
    if (el) {
      el.classList.remove('sahne-bas');
      void el.offsetWidth;
      el.classList.add('sahne-bas');
    }
  };

  // Ana düğmeden gelen dokunuşlar: efekt Hasan'ın üstünde oynar.
  const firstPulse = useRef(pulse);
  useEffect(() => {
    if (pulse === firstPulse.current) return;
    spawn(50, src ? 30 : 35);
  }, [pulse]);

  useEffect(() => () => window.clearTimeout(bubbleTimer.current), []);

  const say = (text: string) => {
    window.clearTimeout(bubbleTimer.current);
    setBubble({ id: nextEffectId++, text });
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 2600);
  };

  /** Dokunulan noktayı sahne gövdesine göre yüzde olarak verir. */
  const pointOf = (e: MouseEvent): [number, number] => {
    const el = bodyRef.current;
    if (!el || !e.clientX) return [50, 30];
    const r = el.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };

  const tikla = (e: MouseEvent) => {
    const [x, y] = pointOf(e);
    spawn(x, y);
    onTikla();
  };

  const onHotspot = (h: Hotspot, e: MouseEvent) => {
    switch (h.action) {
      case 'tikla':
        tikla(e);
        break;
      case 'inbox':
      case 'telefon':
      case 'takvim':
        onOpen(h.action);
        break;
      case 'lamba':
        setLampOn((on) => !on);
        say(lampOn ? 'Göz dinlendirme molası.' : 'Işıklar açık, mesai devam.');
        break;
      case 'tepki': {
        const lines = h.lines ?? [];
        if (!lines.length) break;
        const i = lineIndex.current[h.id] ?? 0;
        lineIndex.current[h.id] = (i + 1) % lines.length;
        say(lines[i]);
        break;
      }
    }
  };

  const overlay = (
    <>
      {effects.map((fx) =>
        fx.kind === 'sayi' ? (
          <span key={fx.id} class="fx-sayi" style={{ left: `${fx.x}%`, top: `${fx.y}%` }}>
            {fx.text}
          </span>
        ) : (
          <span key={fx.id} class="fx-kivilcim" style={{ left: `${fx.x}%`, top: `${fx.y}%`, '--dx': `${fx.dx}px`, '--dy': `${fx.dy}px` }} />
        ),
      )}
      {bubble && (
        <div key={bubble.id} class="balon" role="status">
          {bubble.text}
        </div>
      )}
    </>
  );

  if (!def || !src) {
    // Sahnesi olmayan evre: tıklanabilir chibi.
    return (
      <div class="sahne sahne-gir sahne-yedek">
        <div class="sahne-govde" ref={bodyRef}>
          <button class="sahne-chibi" onClick={tikla} aria-label="Ana eylem">
            <Chibi stage={stage} size={200} mood={mood} />
          </button>
          {overlay}
        </div>
      </div>
    );
  }

  const span = def.bottom - def.top;
  return (
    <div class={`sahne sahne-gir ${lampOn ? '' : 'lamba-kapali'}`} style={{ aspectRatio: `100 / ${span}` }}>
      <div class="sahne-kare" style={{ top: `${(-def.top / span) * 100}%`, height: `${(100 / span) * 100}%` }}>
        <div class="sahne-govde" ref={bodyRef}>
          <img class="sahne-resim" src={src} alt="Hasan masasında" draggable={false} />
          <div class="lamba-isik" aria-hidden="true" />
          {def.hotspots.map((h) => {
            const n = badges[h.action] ?? 0;
            const firstOfAction = def.hotspots.find((o) => o.action === h.action) === h;
            return (
              <button
                key={h.id}
                class={`sicak-nokta sicak-${h.action}`}
                style={{ left: `${h.x}%`, top: `${h.y}%`, width: `${h.w}%`, height: `${h.h}%` }}
                aria-label={h.label}
                title={h.label}
                onClick={(e) => onHotspot(h, e as unknown as MouseEvent)}
              >
                {n > 0 && firstOfAction && (
                  <span key={n} class="rozet sahne-rozet">
                    {n}
                  </span>
                )}
              </button>
            );
          })}
          {overlay}
        </div>
      </div>
    </div>
  );
}
