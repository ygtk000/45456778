/**
 * Yükseltme resimlerinin çizim parçaları. Tuval 160×100; çizgi rengi ve kalınlığı sahne resimleriyle
 * aynı (koyu kahve kontur). Kart resmin sağ yarısını net, solunu solarak gösterir: ana nesne x=60–150 arasında durur.
 */
const n = (v: number) => String(Math.round(v * 10) / 10);

/** Dikdörtgen, daire, elips, yol: konturlu ve dolu. */
export const D = (x: number, y: number, w: number, h: number, f: string, r = 2) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f}"/>`;
export const O = (x: number, y: number, r: number, f: string) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"/>`;
export const E = (x: number, y: number, a: number, b: number, f: string) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"/>`;
export const Y = (d: string, f: string) => `<path d="${d}" fill="${f}"/>`;
/** Yalnız çizgi. */
export const C = (d: string, renk = '#3b2417', k = 2) => `<path d="${d}" fill="none" stroke="${renk}" stroke-width="${k}"/>`;
/** Kontursuz gölge ve ışık. */
export const G = (d: string, a = 0.16) => `<path d="${d}" fill="#2a1208" opacity="${a}" stroke="none"/>`;
export const I = (d: string, a = 0.5) => `<path d="${d}" fill="#fff" opacity="${a}" stroke="none"/>`;
/** Kontursuz düz leke. */
export const L = (d: string, f: string) => `<path d="${d}" fill="${f}" stroke="none"/>`;
export const T = (ic: string, d: string) => `<g transform="${d}">${ic}</g>`;

export const zemin = (y = 90) => `<ellipse cx="102" cy="${y}" rx="54" ry="5" fill="#2a1208" opacity=".16" stroke="none"/>`;

/** Omuzdan yukarı chibi kişi: iri baş, küçük gövde. (x, y) çene altı. */
export function kisi(x: number, y: number, giysi: string, sac = '#4a2c1a', olcek = 1, ek = ''): string {
  return T(
    Y('M-15 24 C-15 8 -8 3 0 3 C8 3 15 8 15 24 Z', giysi) + G('M5 5 C12 7 15 12 15 24 H8 Z') +
      O(-14, -10, 3.4, '#f0b98a') + O(14, -10, 3.4, '#f0b98a') + E(0, -11, 14, 14, '#f8cba0') +
      Y('M-15 -11 C-17 -30 17 -30 15 -11 C11 -19 4 -20 -2 -18 C-8 -17 -13 -16 -15 -11 Z', sac) +
      `<g stroke="none">${O(-5, -9, 1.9, '#2a1710')}${O(5, -9, 1.9, '#2a1710')}${O(-9, -4, 2.2, '#f0997b')}${O(9, -4, 2.2, '#f0997b')}</g>` +
      C('M-3.5 -3.5 Q0 -0.5 3.5 -3.5', '#7a3420', 1.6) + ek,
    `translate(${x} ${y}) scale(${olcek})`,
  );
}

export function belge(x: number, y: number, w: number, h: number, aci = 0, f = '#fffaf0'): string {
  let s = D(0, 0, w, h, f);
  for (let i = 8; i < h - 5; i += 6) s += C(`M5 ${i} H${i % 4 ? w - 5 : w - 11}`, '#b9a488', 1.6);
  return T(s, `translate(${x} ${y}) rotate(${aci})`);
}

export const kitap = (x: number, y: number, w: number, f: string, h = 9) => D(x, y, w, h, f) + D(x + w - 7, y + 2, 7, h - 4, '#fff3d9', 0) + C(`M${x + 5} ${y} V${y + h}`, '#f7d58a', 1.6);

/** Üst üste altın para. */
export function para(x: number, y: number, adet: number): string {
  let s = '';
  for (let i = 0; i < adet; i++) s += E(x, y - i * 5, 11, 4.4, i === adet - 1 ? '#ffd766' : '#eaa92e');
  return s + `<ellipse cx="${x}" cy="${y - (adet - 1) * 5}" rx="6" ry="2.1" fill="none" stroke="#b97a14" stroke-width="1.4"/>`;
}

/** Düz cepheli bina; pencereler ızgara. */
export function bina(x: number, y: number, w: number, h: number, f: string, kol: number, kat: number, cam = '#bfe6f5'): string {
  let s = D(x, y, w, h, f) + G(`M${x + w * 0.72} ${y} h${w * 0.28} v${h} h${-w * 0.28} Z`, 0.12);
  const a = w / kol, b = h / (kat + 0.4);
  for (let i = 0; i < kol; i++) for (let j = 0; j < kat; j++) s += `<rect x="${n(x + a * i + a * 0.24)}" y="${n(y + b * j + b * 0.28)}" width="${n(a * 0.52)}" height="${n(b * 0.56)}" fill="${(i + j) % 3 ? cam : '#ffe39a'}" stroke-width="1.4"/>`;
  return s;
}

export function laptop(x: number, y: number, ekran: string, ic = '', olcek = 1): string {
  return T(D(-26, -36, 52, 35, '#4a5262', 4) + D(-22, -32, 44, 27, ekran, 1) + ic + Y('M-32 -1 H32 L36 5 H-36 Z', '#c9d0da') + C('M-8 2 H8', '#7d8796', 1.6), `translate(${x} ${y}) scale(${olcek})`);
}

export const bardak = (x: number, y: number, olcek = 1) =>
  T(E(0, 1, 15, 4, '#fff') + E(0, 0, 9, 2.4, '#e2554a') + Y('M-7 -24 H7 C7 -15 3 -14 4 -9 C6 -6 6 -2 4 0 H-4 C-6 -2 -6 -6 -4 -9 C-3 -14 -7 -15 -7 -24 Z', '#c23a1c') + Y('M-7 -24 H7 L6.4 -20 H-6.4 Z', '#fbe9d8') + I('M-4 -19 h2.4 l1 7 h-2 Z'), `translate(${x} ${y}) scale(${olcek})`);

export const duman = (x: number, y: number) => C(`M${x} ${y} q-5 -6 0 -11 t0 -11 M${x + 10} ${y - 2} q-5 -6 0 -11 t0 -9`, '#e9dfd3', 2.6);

export const yildiz = (x: number, y: number, r: number, f = '#ffcf4d') => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r;
    d += `${i ? 'L' : 'M'}${n(x + Math.cos(a) * q)} ${n(y + Math.sin(a) * q)}`;
  }
  return Y(d + 'Z', f);
};

export function carkli(x: number, y: number, r: number, f = '#9aa7b5'): string {
  let s = '';
  for (let i = 0; i < 8; i++) s += `<rect x="${-r * 0.2}" y="${-r * 1.28}" width="${r * 0.4}" height="${r * 0.5}" fill="${f}" transform="rotate(${i * 45})"/>`;
  return T(s + O(0, 0, r, f) + O(0, 0, r * 0.4, '#fff3d9'), `translate(${x} ${y})`);
}

export function roket(x: number, y: number, olcek = 1, alev = true, aci = 0): string {
  return T(
    (alev ? Y('M-7 20 Q-9 32 0 42 Q9 32 7 20 Z', '#ff9a2e') + L('M-3 21 Q-4 29 0 34 Q4 29 3 21 Z', '#fff0a8') : '') +
      Y('M-9 6 L-18 20 V26 L-8 20 Z', '#d8403a') + Y('M9 6 L18 20 V26 L8 20 Z', '#d8403a') +
      Y('M0 -40 C11 -28 11 -6 9 20 H-9 C-11 -6 -11 -28 0 -40 Z', '#f6f8fb') + G('M3 -36 C11 -26 11 -6 9 20 H4 Z') +
      Y('M0 -40 C5 -34 8 -29 9 -23 H-9 C-8 -29 -5 -34 0 -40 Z', '#d8403a') + O(0, -10, 5, '#8fd2f0'),
    `translate(${x} ${y}) rotate(${aci}) scale(${olcek})`,
  );
}

export function uydu(x: number, y: number, olcek = 1, aci = -18): string {
  return T(
    D(-44, -9, 26, 18, '#2f6db3', 1) + D(18, -9, 26, 18, '#2f6db3', 1) + C('M-35 -9 V9 M-27 -9 V9 M-44 0 H-18 M27 -9 V9 M35 -9 V9 M18 0 H44', '#9fd0f2', 1.2) +
      C('M-18 0 H-11 M11 0 H18') + D(-11, -14, 22, 28, '#e8b84a') + D(-6, -8, 12, 10, '#fff0c4', 1) + Y('M-9 14 Q0 26 9 14 Z', '#e9eef4') + C('M0 18 V25'),
    `translate(${x} ${y}) rotate(${aci}) scale(${olcek})`,
  );
}

export const cicek = (x: number, y: number, r: number, f: string) => [0, 72, 144, 216, 288].map((a) => T(E(0, -r, r * 0.62, r * 0.9, f), `translate(${x} ${y}) rotate(${a})`)).join('') + O(x, y, r * 0.55, '#ffd766');

export const agac = (x: number, y: number, s = 1) => T(D(-3, -12, 6, 14, '#8a5a34', 1) + O(0, -22, 13, '#6fae52') + O(-8, -15, 8, '#5d9b45') + I('M-4 -30 q5 -4 9 1 q-5 -1 -9 -1 Z', 0.4), `translate(${x} ${y}) scale(${s})`);

export const ates = (x: number, y: number, s = 1) => T(Y('M0 0 C-12 0 -13 -12 -6 -18 C-6 -13 -3 -12 -2 -14 C-4 -21 1 -26 4 -29 C3 -21 12 -18 11 -8 C10 -2 6 0 0 0 Z', '#ff7a26') + L('M1 -1 C-5 -1 -5 -8 0 -13 C0 -9 6 -8 5 -4 C4 -2 3 -1 1 -1 Z', '#ffe27a'), `translate(${x} ${y}) scale(${s})`);
