/**
 * Web Audio ile sentezlenen efektler. Gemini'den gelen dosya yoksa ya da henüz yüklenmediyse
 * bu sesler çalar. Hepsi aynı sıcak, parlak, hafif "büyülü" tarza göre ayarlandı: yumuşak atak,
 * kısa kuyruk, üçgen ve sinüs ağırlıklı (kulak yormasın diye kare dalga az).
 */
import type { EfektAdi } from './tipler';

type Dalga = OscillatorType;

interface NotaSecenek {
  tip?: Dalga;
  duzey?: number;
  atak?: number;
  /** Nota boyunca perdeyi bu frekansa kaydırır (Hz). */
  kayma?: number;
  /** Alçak geçiren süzgeç kesimi (Hz). */
  suzgec?: number;
}

function nota(ctx: BaseAudioContext, hedef: AudioNode, t: number, frek: number, sure: number, o: NotaSecenek = {}) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = o.tip ?? 'triangle';
  osc.frequency.setValueAtTime(frek, t);
  if (o.kayma) osc.frequency.exponentialRampToValueAtTime(o.kayma, t + sure);
  const duzey = o.duzey ?? 0.3;
  const atak = o.atak ?? 0.005;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(duzey, t + atak);
  g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  let son: AudioNode = g;
  osc.connect(g);
  if (o.suzgec) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(o.suzgec, t);
    g.connect(f);
    son = f;
  }
  son.connect(hedef);
  osc.start(t);
  osc.stop(t + sure + 0.02);
}

let gurultu: AudioBuffer | null = null;
let gurultuCtx: BaseAudioContext | null = null;

function gurultuTamponu(ctx: BaseAudioContext): AudioBuffer {
  if (gurultu && gurultuCtx === ctx) return gurultu;
  const n = Math.floor(ctx.sampleRate * 1);
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  gurultu = b;
  gurultuCtx = ctx;
  return b;
}

/** Bant geçiren süzgeçten geçen gürültü; `bas` ve `son` frekansları arasında süpürür. */
function hisirti(ctx: BaseAudioContext, hedef: AudioNode, t: number, sure: number, bas: number, son: number, duzey: number, q = 1.2) {
  const src = ctx.createBufferSource();
  src.buffer = gurultuTamponu(ctx);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(bas, t);
  f.frequency.exponentialRampToValueAtTime(son, t + sure);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(duzey, t + sure * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
  src.connect(f);
  f.connect(g);
  g.connect(hedef);
  src.start(t);
  src.stop(t + sure + 0.02);
}

/** Notaların frekansları (Hz). */
const N = {
  C4: 261.63, E4: 329.63, G4: 392, A4: 440, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, C7: 2093,
};

/** Kısa parıltı: yüksek, hızlı, kısık notalar. */
function parilti(ctx: BaseAudioContext, h: AudioNode, t: number, p: number, adet = 4, duzey = 0.06) {
  const dizi = [N.C7, N.G6, N.E6 * 2, N.C7 * 1.25];
  for (let i = 0; i < adet; i++) nota(ctx, h, t + i * 0.035, dizi[i % dizi.length] * p, 0.18, { tip: 'sine', duzey });
}

const SENTEZ: Record<EfektAdi, (ctx: BaseAudioContext, h: AudioNode, t: number, p: number) => void> = {
  // Yuvarlak, tok bir "pop": hızla düşen sinüs ve minik bir tık.
  tik: (ctx, h, t, p) => {
    nota(ctx, h, t, 880 * p, 0.09, { tip: 'sine', duzey: 0.45, kayma: 420 * p });
    nota(ctx, h, t, 1760 * p, 0.03, { tip: 'triangle', duzey: 0.08 });
  },
  // Bozuk para: iki parlak nota (si → mi).
  alim: (ctx, h, t, p) => {
    nota(ctx, h, t, N.B5 * p, 0.08, { tip: 'square', duzey: 0.07, suzgec: 5000 });
    nota(ctx, h, t + 0.06, N.E6 * p, 0.32, { tip: 'square', duzey: 0.08, suzgec: 6000 });
    nota(ctx, h, t + 0.06, N.E6 * 2 * p, 0.2, { tip: 'sine', duzey: 0.05 });
  },
  // Toplu alım: para şelalesi ve parıltı.
  topluAlim: (ctx, h, t, p) => {
    const d = [N.E5, N.G5, N.B5, N.E6, N.G6];
    d.forEach((f, i) => nota(ctx, h, t + i * 0.045, f * p, 0.25, { tip: 'square', duzey: 0.06, suzgec: 6000 }));
    nota(ctx, h, t + 0.22, N.B5 * 2 * p, 0.5, { tip: 'sine', duzey: 0.08 });
    parilti(ctx, h, t + 0.18, p, 5, 0.05);
  },
  // İki notalı yumuşak ping.
  bildirim: (ctx, h, t, p) => {
    nota(ctx, h, t, N.G5 * p, 0.35, { tip: 'sine', duzey: 0.22 });
    nota(ctx, h, t + 0.11, N.C6 * p, 0.5, { tip: 'sine', duzey: 0.2 });
  },
  // Kâğıt sayfa: kısa süpüren hışırtı.
  sayfa: (ctx, h, t, p) => {
    hisirti(ctx, h, t, 0.16, 900 * p, 3800 * p, 0.22, 0.8);
  },
  // Onay tıkı ve minik parıltı.
  secim: (ctx, h, t, p) => {
    nota(ctx, h, t, 1200 * p, 0.05, { tip: 'triangle', duzey: 0.25, kayma: 800 * p });
    parilti(ctx, h, t + 0.03, p, 3, 0.05);
  },
  // Tahta saat tıkırtısı.
  tiktak: (ctx, h, t, p) => {
    nota(ctx, h, t, 1600 * p, 0.035, { tip: 'sine', duzey: 0.3, kayma: 1100 * p });
    hisirti(ctx, h, t, 0.03, 3000, 2500, 0.1, 3);
  },
  // Yumuşak geçiş hışırtısı.
  woosh: (ctx, h, t, p) => {
    hisirti(ctx, h, t, 0.32, 350 * p, 2200 * p, 0.2, 0.9);
  },
  // Parlak doğru cevap: hızlı majör üçlü.
  dogru: (ctx, h, t, p) => {
    [N.C6, N.E6, N.G6].forEach((f, i) => nota(ctx, h, t + i * 0.06, f * p, 0.3, { tip: 'triangle', duzey: 0.16 }));
  },
  // Yumuşak yanlış: alçalan iki sinüs, sert değil.
  yanlis: (ctx, h, t, p) => {
    nota(ctx, h, t, N.E4 * p, 0.2, { tip: 'sine', duzey: 0.25 });
    nota(ctx, h, t + 0.14, N.C4 * p, 0.35, { tip: 'sine', duzey: 0.22, kayma: 240 * p });
  },
  // Bölüm sonu fanfarı: pirinç benzeri, süzgeçli testere.
  fanfar: (ctx, h, t, p) => {
    const ritim: [number, number, number][] = [
      [0, N.G4, 0.14], [0.15, N.C5, 0.14], [0.3, N.E5, 0.14], [0.45, N.G5, 0.9],
    ];
    for (const [d, f, s] of ritim) {
      nota(ctx, h, t + d, f * p, s, { tip: 'sawtooth', duzey: 0.09, atak: 0.02, suzgec: 2400 });
      nota(ctx, h, t + d, f * 2 * p, s, { tip: 'triangle', duzey: 0.05, atak: 0.02 });
    }
    for (const f of [N.C5, N.E5, N.G5]) nota(ctx, h, t + 0.45, f * p, 1.1, { tip: 'sawtooth', duzey: 0.05, atak: 0.04, suzgec: 1800 });
    parilti(ctx, h, t + 0.5, p, 6, 0.04);
  },
  // Rozet: çan ve yükselen parıltı.
  rozet: (ctx, h, t, p) => {
    [N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) => nota(ctx, h, t + i * 0.055, f * p, 0.4, { tip: 'sine', duzey: 0.12 }));
    nota(ctx, h, t + 0.28, N.C6 * p, 1.0, { tip: 'triangle', duzey: 0.1 });
    nota(ctx, h, t + 0.28, N.C6 * 2.76 * p, 0.6, { tip: 'sine', duzey: 0.03 });
  },
  // Yeni hayat: yükselen kabarma, sonunda açılan akor.
  rebirth: (ctx, h, t, p) => {
    hisirti(ctx, h, t, 1.2, 200 * p, 4000 * p, 0.12, 0.7);
    nota(ctx, h, t, 110 * p, 1.2, { tip: 'sawtooth', duzey: 0.06, atak: 0.9, kayma: 440 * p, suzgec: 1500 });
    for (const f of [N.C5, N.E5, N.G5, N.C6]) nota(ctx, h, t + 1.05, f * p, 1.6, { tip: 'triangle', duzey: 0.1, atak: 0.03 });
    parilti(ctx, h, t + 1.1, p, 8, 0.05);
  },
  // Yeni tanıdık: sıcak üç notalı motif.
  tanidik: (ctx, h, t, p) => {
    nota(ctx, h, t, N.E5 * p, 0.25, { tip: 'triangle', duzey: 0.15 });
    nota(ctx, h, t + 0.13, N.A5 * p, 0.25, { tip: 'triangle', duzey: 0.15 });
    nota(ctx, h, t + 0.26, N.C6 * p, 0.6, { tip: 'triangle', duzey: 0.15 });
    nota(ctx, h, t + 0.26, N.A4 * p, 0.6, { tip: 'sine', duzey: 0.1 });
  },
  // Denetim: alçak, gergin üç nabız.
  denetim: (ctx, h, t, p) => {
    for (let i = 0; i < 3; i++) {
      nota(ctx, h, t + i * 0.28, 196 * p, 0.22, { tip: 'square', duzey: 0.1, atak: 0.02, suzgec: 900 });
      nota(ctx, h, t + i * 0.28, 207.65 * p, 0.22, { tip: 'square', duzey: 0.07, atak: 0.02, suzgec: 900 });
    }
  },
  // Seviye atlama arpeji.
  seviye: (ctx, h, t, p) => {
    [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => nota(ctx, h, t + i * 0.05, f * p, 0.22, { tip: 'triangle', duzey: 0.14 }));
    parilti(ctx, h, t + 0.25, p, 3, 0.04);
  },
};

/** Efekti `t` anında `hedef` düğüme sentezler; `perde` frekansları çarpar. */
export function sentezle(ctx: BaseAudioContext, hedef: AudioNode, ad: EfektAdi, t: number, perde = 1) {
  SENTEZ[ad](ctx, hedef, t, perde);
}
