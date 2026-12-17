import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Alan, HotspotAction, Nesne, NesneDurum, ODA_SAHNELERI, OdaSahnesi, SCENES, SceneDef, YEDEK_SAHNE } from '../data/sahneler';
import { Mood, spriteFor } from './Chibi';
import { dokunus } from './dokunus';

/**
 * Ana ekranın kendisi: Hasan, döneminin masasının arkasında. Ekranın büyük kısmını kaplar.
 * Katmanlı sahnede Hasan, masa ve masadaki her nesne ayrı görseldir: Hasan ruh hâline göre poz
 * değiştirir, ana eylemde kısa bir an eylem pozuna geçer; nesneler tıklanır, durumlarına göre
 * görsel değiştirir (tepsi dolar, telefon yanar) ve yükseltme alınınca masada belirir.
 * Katmanlı sahnesi olmayan evrede chibi Hasan, CSS ile çizilen dönem masasının arkasında durur.
 */

const KATMANLAR = import.meta.glob('../assets/katman/*/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export function katman(stage: number | string, ad: string): string | undefined {
  return KATMANLAR[`../assets/katman/${stage}/${ad}.webp`];
}

function katmanliMi(stage: number): boolean {
  return !!SCENES[stage]?.nesneler && !!katman(stage, 'masa') && !!katman(stage, 'hasan-mutlu');
}

/** Prolog evresinin oda sahnesi: oda ve Hasan görseli varsa. */
function odaSahnesi(stage: number): OdaSahnesi | undefined {
  const o = ODA_SAHNELERI[stage];
  return o && katman(stage, 'oda') && katman(stage, 'hasan') ? o : undefined;
}

/** Sahnede tıklanabilen panel eylemleri (bunlar için ayrıca düğme gösterilmez). */
export function sceneActions(stage: number): Set<HotspotAction> {
  if (!katmanliMi(stage)) return new Set();
  return new Set(SCENES[stage].nesneler!.map((n) => n.action));
}

const POZLAR: Mood[] = ['mutlu', 'gururlu', 'yorgun', 'sasirmis'];
const EYLEM_MS = 420;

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
  badges: Partial<Record<'inbox' | 'telefon' | 'takvim', number>>;
  /** Alınan yükseltmeler; bazı nesneler yalnızca alınınca masada görünür. */
  owned: Record<string, number>;
  /** Sahne dışından (ana düğmeden) gelen dokunuş sayacı; arttıkça efekt oynatılır. */
  pulse: number;
  onTikla: () => void;
  onOpen: (action: 'inbox' | 'telefon' | 'takvim' | 'portfoy') => void;
}

/** Aynı anda en çok kaç kazanç yazısı ve kıvılcım: her dokunuşun yazısı görünsün, kıvılcımlar ayrı sınırlanır. */
const MAX_SAYI = 60;
const MAX_KIVILCIM = 36;
let nextEffectId = 1;

/** Sahnenin üstünde, üst göstergelerin kapladığı yükseklik (px); Hasan'ın kafası bunun altında kalır. */
export const UST_PAY = 92;

/** Kare sahnenin piksel boyu ve konumu: `alan` kutuya sığar, alt kenarı kutunun altına oturur. */
function fit(w: number, h: number, a: Alan) {
  const size = Math.min(w / ((a.x1 - a.x0) / 100), Math.max(1, h - UST_PAY) / ((a.y1 - a.y0) / 100));
  const cx = (a.x0 + a.x1) / 200;
  return { size, left: w / 2 - size * cx, top: h - size * (a.y1 / 100), w, h };
}

/** Oda görselinde duvarın zemine değdiği çizgi (yüksekliğin oranı) ve sahnede denk geldiği yer. */
const ODA_UFUK = 0.665;
const SAHNE_UFUK = 0.6;

/**
 * Oda arka planı: duvar-zemin çizgisi masanın arka kenarına oturur, görsel ekranı boşluksuz kaplar.
 */
function odaKonumu(box: { size: number; left: number; top: number; w: number; h: number }, oran: number) {
  const ufuk = box.top + box.size * SAHNE_UFUK;
  const genislik = Math.max(box.w, ufuk / ODA_UFUK / oran, (box.h - ufuk) / (1 - ODA_UFUK) / oran);
  const yukseklik = genislik * oran;
  return { width: `${genislik}px`, height: `${yukseklik}px`, left: `${(box.w - genislik) / 2}px`, top: `${ufuk - yukseklik * ODA_UFUK}px` };
}
/** Oda görsellerinin en/boy oranı (yükseklik / genişlik). */
const ODA_ORAN = 2576 / 1449;

/** Oda sahnesinde masanın arka kenarının kutudaki yeri (yüksekliğin oranı). */
const ODA_MASA_HEDEF = 0.64;

/**
 * Prolog oda sahnesinin yerleşimi (piksel): oda kutuyu boşluksuz kaplar, masa kutunun alt
 * kısmına gelir; Hasan masanın arkasında ortalanır ve başı üst göstergelerin altında kalır.
 */
export function odaYerlesim(w: number, h: number, o: OdaSahnesi) {
  const odaW = Math.max(w, h / ODA_ORAN);
  const odaH = odaW * ODA_ORAN;
  const odaTop = Math.min(0, Math.max(h - odaH, h * ODA_MASA_HEDEF - o.masa * odaH));
  const odaLeft = (w - odaW) / 2;
  const masaY = odaTop + o.masa * odaH;
  const boy = Math.min(odaW * (o.olcek ?? 0.92), w, Math.max(80, masaY - UST_PAY - 4) / (o.kes - o.bas));
  return { w, h, odaW, odaH, odaTop, odaLeft, masaY, boy, hasanTop: masaY - o.kes * boy, hasanLeft: w / 2 - boy / 2 };
}

export function Sahne({ stage, mood, gainText, badges, owned, pulse, onTikla, onOpen }: Props) {
  const oda = katmanliMi(stage) ? undefined : odaSahnesi(stage);
  const katmanli = katmanliMi(stage);
  const def: SceneDef = katmanli ? SCENES[stage] : YEDEK_SAHNE;
  const [effects, setEffects] = useState<Effect[]>([]);
  const [bubble, setBubble] = useState<{ id: number; text: string } | null>(null);
  const [lampOn, setLampOn] = useState(true);
  const [eylem, setEylem] = useState(false);
  const [box, setBox] = useState<ReturnType<typeof fit> | null>(null);
  const [yer, setYer] = useState<ReturnType<typeof odaYerlesim> | null>(null);
  const hasanRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const lineIndex = useRef<Record<string, number>>({});
  const bubbleTimer = useRef<number | undefined>(undefined);
  const eylemTimer = useRef<number | undefined>(undefined);

  // Sahne, ekranın kalan alanını dolduracak şekilde ölçeklenir.
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setBox(fit(r.width, r.height, def.alan));
        setYer(oda ? odaYerlesim(r.width, r.height, oda) : null);
      }
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [def, oda]);

  useEffect(
    () => () => {
      window.clearTimeout(bubbleTimer.current);
      window.clearTimeout(eylemTimer.current);
    },
    [],
  );

  const spawn = (x: number, y: number) => {
    const made: Effect[] = [{ id: nextEffectId++, kind: 'sayi', x: x + (Math.random() * 8 - 4), y: y + (Math.random() * 4 - 2), text: gainText }];
    for (let i = 0; i < 6; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 26 + Math.random() * 34;
      made.push({ id: nextEffectId++, kind: 'kivilcim', x, y, dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist - 12 });
    }
    setEffects((list) => {
      const hepsi = [...list, ...made];
      const sayi = hepsi.filter((e) => e.kind === 'sayi').slice(-MAX_SAYI);
      const kivilcim = hepsi.filter((e) => e.kind !== 'sayi').slice(-MAX_KIVILCIM);
      return [...sayi, ...kivilcim];
    });
    const ids = new Set(made.map((e) => e.id));
    window.setTimeout(() => setEffects((list) => list.filter((e) => !ids.has(e.id))), 950);
    // Esneme: animasyonu her dokunuşta baştan başlat (oda sahnesinde yalnızca Hasan esner).
    const el = oda ? hasanRef.current : bodyRef.current;
    if (el) {
      el.classList.remove('sahne-bas');
      void el.offsetWidth;
      el.classList.add('sahne-bas');
    }
    // Hasan kısa bir an eylem pozuna geçer (imza atar, deney yapar...).
    setEylem(true);
    window.clearTimeout(eylemTimer.current);
    eylemTimer.current = window.setTimeout(() => setEylem(false), EYLEM_MS);
  };

  // Ana düğmeden gelen dokunuşlar: efekt evrakın üstünde oynar.
  const firstPulse = useRef(pulse);
  useEffect(() => {
    if (pulse === firstPulse.current) return;
    spawn(50, oda && yer ? (yer.masaY / yer.h) * 100 - 6 : katmanli ? 62 : 30);
  }, [pulse]);

  const say = (text: string) => {
    window.clearTimeout(bubbleTimer.current);
    setBubble({ id: nextEffectId++, text });
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 2600);
  };

  /** Dokunulan noktayı kare sahneye göre yüzde olarak verir. */
  const pointOf = (e: MouseEvent): [number, number] => {
    const el = bodyRef.current;
    if (!el || !e.clientX) return [50, 40];
    const r = el.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };

  const act = (id: string, action: HotspotAction, lines: string[] | undefined, e: MouseEvent) => {
    switch (action) {
      case 'tikla': {
        const [x, y] = pointOf(e);
        spawn(x, y);
        onTikla();
        break;
      }
      case 'inbox':
      case 'telefon':
      case 'takvim':
      case 'portfoy':
        onOpen(action);
        break;
      case 'lamba':
        setLampOn((on) => !on);
        say(lampOn ? 'Göz dinlendirme molası.' : 'Işıklar açık, mesai devam.');
        break;
      case 'tepki': {
        if (!lines?.length) break;
        const i = lineIndex.current[id] ?? 0;
        lineIndex.current[id] = (i + 1) % lines.length;
        say(lines[i]);
        break;
      }
    }
  };

  const durum: NesneDurum = {
    lambaAcik: lampOn,
    bekleyen: { inbox: badges.inbox ?? 0, telefon: badges.telefon ?? 0, takvim: badges.takvim ?? 0 },
  };
  const rozet = (action: HotspotAction) => (action === 'inbox' || action === 'telefon' || action === 'takvim' ? (badges[action] ?? 0) : 0);

  const hotspots = def.hotspots.map((h) => (
    <button
      key={h.id}
      class={`sicak-nokta sicak-${h.action}`}
      style={{ left: `${h.x}%`, top: `${h.y}%`, width: `${h.w}%`, height: `${h.h}%` }}
      aria-label={h.label}
      {...(h.action === 'tikla'
        ? dokunus<MouseEvent>((e) => act(h.id, h.action, h.lines, e))
        : { onClick: (e: MouseEvent) => act(h.id, h.action, h.lines, e) })}
    />
  ));

  const nesneler = (def.nesneler ?? [])
    .filter((n) => !n.yukseltme || (owned[n.yukseltme] ?? 0) > 0)
    .slice()
    .sort((a, b) => a.alt - b.alt);
  const lamba = nesneler.find((n) => n.action === 'lamba');

  let sprite: string | undefined;
  if (!katmanli) sprite = spriteFor(stage, mood);

  if (oda) {
    const balon = yer && bubble && (
      <div key={bubble.id} class="balon" role="status" style={{ top: `${Math.max(UST_PAY, yer.hasanTop + yer.boy * (oda.bas + 0.08))}px`, left: `${Math.min(yer.w * 0.6, yer.hasanLeft + yer.boy * 0.66)}px` }}>
        {bubble.text}
      </div>
    );
    // Oda görselinin yüzdesini kutunun pikseline çevirir.
    const px = (x: number, y: number, w: number, h: number) =>
      yer ? { left: `${yer.odaLeft + (x / 100) * yer.odaW}px`, top: `${yer.odaTop + (y / 100) * yer.odaH}px`, width: `${(w / 100) * yer.odaW}px`, height: `${(h / 100) * yer.odaH}px` } : {};
    return (
      <div class="sahne sahne-odali sahne-prolog" ref={frameRef}>
        {balon}
        {yer && (
          <div class="sahne-govde" ref={bodyRef}>
            <img class="oda-resim" src={katman(stage, 'oda')} alt="" draggable={false} style={{ left: `${yer.odaLeft}px`, top: `${yer.odaTop}px`, width: `${yer.odaW}px`, height: `${yer.odaH}px` }} />
            <div class="oda-hasan" ref={hasanRef} style={{ left: `${yer.hasanLeft}px`, top: `${yer.hasanTop}px`, width: `${yer.boy}px`, height: `${yer.boy}px`, clipPath: `inset(0 0 ${(1 - oda.kes) * 100}% 0)` }}>
              <div class="oda-hasan-ic sahne-gir">
                <img src={katman(stage, 'hasan')} alt="" draggable={false} />
              </div>
            </div>
            <button
              class="sicak-nokta sicak-tikla"
              aria-label="Hasan"
              style={{ left: `${yer.hasanLeft + yer.boy * 0.2}px`, top: `${yer.hasanTop + yer.boy * oda.bas}px`, width: `${yer.boy * 0.6}px`, height: `${yer.boy * (oda.kes - oda.bas)}px` }}
              {...dokunus<MouseEvent>((e) => act('hasan', 'tikla', undefined, e))}
            />
            <button class="sicak-nokta sicak-tikla" aria-label="Masa" style={px(4, oda.masa * 100, 92, (oda.masaOn - oda.masa) * 100 + 14)} {...dokunus<MouseEvent>((e) => act('masa', 'tikla', undefined, e))} />
            {oda.nesneler.map((n) => (
              <button key={n.id} class="sicak-nokta oda-nesne" aria-label={n.label} title={n.label} style={px(n.x, n.y, n.w, n.h)} onClick={(e) => act(n.id, 'tepki', n.lines, e as unknown as MouseEvent)} />
            ))}
            {effects.map((fx) =>
              fx.kind === 'sayi' ? (
                <span key={fx.id} class="fx-sayi" style={{ left: `${fx.x}%`, top: `${fx.y}%` }}>
                  {fx.text}
                </span>
              ) : (
                <span key={fx.id} class="fx-kivilcim" style={{ left: `${fx.x}%`, top: `${fx.y}%`, '--dx': `${fx.dx}px`, '--dy': `${fx.dy}px` }} />
              ),
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div class={`sahne ${lampOn ? '' : 'lamba-kapali'} ${katmanli && katman(stage, 'oda') ? 'sahne-odali' : ''}`} ref={frameRef}>
      {box && bubble && (
        // Balon ekranın içinde kalsın diye sahnenin kendisine göre konumlanır (kare sahne ekrandan taşabilir).
        <div key={bubble.id} class="balon" role="status" style={{ top: `${Math.max(UST_PAY, box.top + box.size * 0.1)}px`, left: `${Math.min(box.w * 0.6, box.left + box.size * 0.64)}px` }}>
          {bubble.text}
        </div>
      )}
      {box && katmanli && katman(stage, 'oda') && <img class="oda-resim" src={katman(stage, 'oda')} alt="" style={odaKonumu(box, ODA_ORAN)} draggable={false} />}
      {box && (
        <div class="sahne-kare sahne-gir" style={{ width: `${box.size}px`, height: `${box.size}px`, left: `${box.left}px`, top: `${box.top}px` }}>
          <div class="sahne-govde" ref={bodyRef}>
            {katmanli ? (
              <div class="katmanlar">
                <div class="katman-hasan">
                  {/* Bütün pozlar yüklü durur; değişim anında olur. */}
                  {POZLAR.map((p) => {
                    const src = katman(stage, `hasan-${p}`);
                    return src ? <img key={p} class={!eylem && (p === mood || (p === 'mutlu' && !katman(stage, `hasan-${mood}`))) ? 'gorunur' : ''} src={src} alt="" draggable={false} /> : null;
                  })}
                  <img class={eylem ? 'gorunur' : ''} src={katman(stage, 'hasan-eylem') ?? katman(stage, 'hasan-mutlu')} alt="" draggable={false} />
                </div>
                {hotspots}
                <img class="katman-masa" src={katman(stage, 'masa')} alt="" draggable={false} />
                {lamba && lampOn && <div class="lamba-isik" style={{ left: `${lamba.x - 14}%`, top: `${lamba.alt - 22}%` }} aria-hidden="true" />}
                {nesneler.map((n) => (
                  <NesneDugme key={n.id} n={n} src={katman(stage, typeof n.gorsel === 'string' ? n.gorsel : n.gorsel(durum))} rozet={rozet(n.action)} onClick={(e) => act(n.id, n.action, n.lines, e)} />
                ))}
              </div>
            ) : (
              <>
                <div class="yedek-golge" aria-hidden="true" />
                {sprite && <img class={`yedek-hasan ${eylem ? 'yedek-eylem' : ''}`} src={sprite} alt="Hasan" draggable={false} />}
                <div class={`css-masa masa-${stage}`} aria-hidden="true">
                  <div class="css-masa-ust" />
                  <div class="css-masa-on" />
                </div>
                {hotspots}
              </>
            )}
            {effects.map((fx) =>
              fx.kind === 'sayi' ? (
                <span key={fx.id} class="fx-sayi" style={{ left: `${fx.x}%`, top: `${fx.y}%` }}>
                  {fx.text}
                </span>
              ) : (
                <span key={fx.id} class="fx-kivilcim" style={{ left: `${fx.x}%`, top: `${fx.y}%`, '--dx': `${fx.dx}px`, '--dy': `${fx.dy}px` }} />
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Masadaki bir nesne: görseli kendisi tıklama bölgesidir. Yükseltmeyle gelen nesne belirerek düşer. */
function NesneDugme({ n, src, rozet, onClick }: { n: Nesne; src?: string; rozet: number; onClick: (e: MouseEvent) => void }) {
  if (!src) return null;
  return (
    <button
      class={`nesne nesne-${n.id} ${n.yukseltme ? 'nesne-yeni' : ''}`}
      style={{ left: `${n.x - n.w / 2}%`, bottom: `${100 - n.alt}%`, width: `${n.w}%` }}
      aria-label={[n.label, n.yazi, rozet > 0 ? `${rozet} yeni` : ''].filter(Boolean).join(' ')}
      title={n.label}
      onClick={(e) => onClick(e as unknown as MouseEvent)}
    >
      <img src={src} alt="" draggable={false} />
      {n.yazi && <span class="nesne-yazi" aria-hidden="true">{n.yazi}</span>}
      {rozet > 0 && (
        <span key={rozet} class="rozet sahne-rozet" aria-hidden="true">
          {rozet}
        </span>
      )}
    </button>
  );
}
