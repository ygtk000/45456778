import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Alan, Hotspot, HotspotAction, SCENES, SceneDef, YEDEK_SAHNE } from '../data/sahneler';
import { Mood, spriteFor } from './Chibi';

/**
 * Ana ekranın kendisi: Hasan, döneminin masasının arkasında. Ekranın büyük kısmını kaplar.
 * Hasan'a ya da masadaki evraka dokunmak bölümün ana eylemidir; masadaki nesneler panel açar
 * ya da Hasan'ın kısa bir cümlesini tetikler. Bütün evreler aynı kurguyu izler: sahne görseli
 * (ileride katmanlar) yoksa chibi Hasan, CSS ile çizilen dönem masasının arkasında durur.
 */

const IMAGES = import.meta.glob('../assets/sahne/sahne-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

function sceneImage(stage: number, mood: Mood): string | undefined {
  const files = Object.keys(IMAGES);
  const exact = files.find((f) => f.endsWith(`/sahne-${stage}-${mood}.webp`));
  const fallback = files.find((f) => f.endsWith(`/sahne-${stage}-mutlu.webp`)) ?? files.find((f) => f.includes(`/sahne-${stage}-`));
  const key = exact ?? fallback;
  return key ? IMAGES[key] : undefined;
}

function sceneImageExists(stage: number): boolean {
  return Object.keys(IMAGES).some((f) => f.includes(`/sahne-${stage}-`));
}

/** Sahnede tıklama bölgesi olan eylemler (bunlar için ayrıca düğme gösterilmez). */
export function sceneActions(stage: number): Set<HotspotAction> {
  const def = SCENES[stage];
  return new Set(def && sceneImageExists(stage) ? def.hotspots.map((h) => h.action) : []);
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

/** Kare sahnenin piksel boyu ve konumu: `alan` kutuya sığar, alt kenarı kutunun altına oturur. */
function fit(w: number, h: number, a: Alan) {
  const size = Math.min(w / ((a.x1 - a.x0) / 100), h / ((a.y1 - a.y0) / 100));
  const cx = (a.x0 + a.x1) / 200;
  return { size, left: w / 2 - size * cx, top: h - size * (a.y1 / 100) };
}

export function Sahne({ stage, mood, gainText, badges, pulse, onTikla, onOpen }: Props) {
  const src = SCENES[stage] ? sceneImage(stage, mood) : undefined;
  const def: SceneDef = src ? SCENES[stage] : YEDEK_SAHNE;
  const [effects, setEffects] = useState<Effect[]>([]);
  const [bubble, setBubble] = useState<{ id: number; text: string } | null>(null);
  const [lampOn, setLampOn] = useState(true);
  const [box, setBox] = useState<{ size: number; left: number; top: number } | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const lineIndex = useRef<Record<string, number>>({});
  const bubbleTimer = useRef<number | undefined>(undefined);

  // Sahne, ekranın kalan alanını dolduracak şekilde ölçeklenir.
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setBox(fit(r.width, r.height, def.alan));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [def]);

  const spawn = (x: number, y: number) => {
    const made: Effect[] = [{ id: nextEffectId++, kind: 'sayi', x: x + (Math.random() * 6 - 3), y, text: gainText }];
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 26 + Math.random() * 34;
      made.push({ id: nextEffectId++, kind: 'kivilcim', x, y, dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist - 12 });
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
    spawn(50, 30);
  }, [pulse]);

  useEffect(() => () => window.clearTimeout(bubbleTimer.current), []);

  const say = (text: string) => {
    window.clearTimeout(bubbleTimer.current);
    setBubble({ id: nextEffectId++, text });
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 2600);
  };

  /** Dokunulan noktayı kare sahneye göre yüzde olarak verir. */
  const pointOf = (e: MouseEvent): [number, number] => {
    const el = bodyRef.current;
    if (!el || !e.clientX) return [50, 30];
    const r = el.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };

  const onHotspot = (h: Hotspot, e: MouseEvent) => {
    switch (h.action) {
      case 'tikla': {
        const [x, y] = pointOf(e);
        spawn(x, y);
        onTikla();
        break;
      }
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

  const sprite = src ? undefined : spriteFor(stage, mood);

  return (
    <div class={`sahne ${lampOn ? '' : 'lamba-kapali'}`} ref={frameRef}>
      {box && (
        <div class="sahne-kare sahne-gir" style={{ width: `${box.size}px`, height: `${box.size}px`, left: `${box.left}px`, top: `${box.top}px` }}>
          <div class="sahne-govde" ref={bodyRef}>
            {src ? (
              <>
                <img class="sahne-resim" src={src} alt="Hasan masasında" draggable={false} />
                <div class="lamba-isik" aria-hidden="true" />
              </>
            ) : (
              <>
                <div class="yedek-golge" aria-hidden="true" />
                {sprite && <img class="yedek-hasan" src={sprite} alt="Hasan" draggable={false} />}
                <div class={`css-masa masa-${stage}`} aria-hidden="true">
                  <div class="css-masa-ust" />
                  <div class="css-masa-on" />
                </div>
              </>
            )}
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
          </div>
        </div>
      )}
    </div>
  );
}
