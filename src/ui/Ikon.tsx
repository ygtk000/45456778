/** Arayüzün küçük, kalın konturlu simgeleri (emoji yerine; tarz sahneyle aynı). */
export type IkonAdi =
  | 'gelisim' | 'yol' | 'inbox' | 'telefon' | 'takvim' | 'bilgi' | 'kalp' | 'yildiz' | 'kilit' | 'kapat' | 'saat'
  | 'tl' | 'rektorluk' | 'kantin' | 'arsa' | 'ciftlik' | 'portfoy' | 'arge' | 'oyun'
  | 'mutfak' | 'menu' | 'sube' | 'harita' | 'tarla' | 'hayvan' | 'silo'
  | 'miras' | 'hayalet' | 'agac' | 'dongu' | 'tuccar' | 'kasa'
  | 'yurt' | 'seramik' | 'teknokent' | 'uzay' | 'vakif' | 'holding' | 'kurul' | 'mezun' | 'firin' | 'roket' | 'birlesme' | 'daha' | 'rozet' | 'catal' | 'nisan' | 'sicil' | 'kupa' | 'bulut' | 'pano' | 'ses' | 'muzik';

const YOLLAR: Record<IkonAdi, string> = {
  gelisim: 'M12 3 L20 11 H15 V20 H9 V11 H4 Z',
  yol: 'M5 19 C5 13 11 15 11 10 C11 6 15 5 19 5 M5 19 a1.6 1.6 0 1 0 0.1 0 M19 5 a1.6 1.6 0 1 0 0.1 0',
  inbox: 'M3 13 L6 5 H18 L21 13 V19 H3 Z M3 13 H8 L9.5 15.5 H14.5 L16 13 H21',
  telefon: 'M8 2.5 H16 a2 2 0 0 1 2 2 V19.5 a2 2 0 0 1 -2 2 H8 a2 2 0 0 1 -2 -2 V4.5 a2 2 0 0 1 2 -2 Z M10.5 18.5 H13.5',
  takvim: 'M4 6 H20 V20 H4 Z M4 10 H20 M8 3.5 V7.5 M16 3.5 V7.5',
  bilgi: 'M12 3 a6 6 0 0 1 3.5 10.9 V16.5 H8.5 V13.9 A6 6 0 0 1 12 3 Z M9.5 19 H14.5 M10.5 21.5 H13.5',
  kalp: 'M12 20 C4 14 3 10 3 8 a4.5 4.5 0 0 1 9 -1 a4.5 4.5 0 0 1 9 1 C21 10 20 14 12 20 Z',
  yildiz: 'M12 2.8 L14.7 8.6 L21 9.3 L16.3 13.6 L17.6 19.9 L12 16.7 L6.4 19.9 L7.7 13.6 L3 9.3 L9.3 8.6 Z',
  kilit: 'M6 11 H18 V20 H6 Z M8.5 11 V8 a3.5 3.5 0 0 1 7 0 V11',
  kapat: 'M6 6 L18 18 M18 6 L6 18',
  saat: 'M12 3.5 a8.5 8.5 0 1 1 -0.1 0 Z M12 7.5 V12 L15 14',
  tl: 'M12 3 a9 9 0 1 1 -0.1 0 Z M10 7 V17 M10 17 C14 17 16 15 16 12 M7.5 11 L13 9 M7.5 13.5 L13 11.5',
  rektorluk: 'M3 20 H21 M5 20 V10 M9.5 20 V10 M14.5 20 V10 M19 20 V10 M3 10 H21 L12 4 Z',
  kantin: 'M4 11 H20 a8 8 0 0 1 -16 0 Z M3 20 H21 M12 3 V6 M8.5 4 V6.5 M15.5 4 V6.5',
  arsa: 'M4 20 V11 L10 6 L16 11 V20 Z M16 20 H21 V14 L18.5 12 L16 14 M8 20 V15 H12 V20',
  ciftlik: 'M3 20 V11 L12 4 L21 11 V20 Z M9 20 V14 H15 V20 M9 14 L15 20 M15 14 L9 20',
  portfoy: 'M5 5 H19 V15 H5 Z M2.5 18.5 H21.5 L20 15 H4 Z',
  arge: 'M9.5 3 H14.5 M10.5 3 V9 L5 19 a1 1 0 0 0 1 1.5 H18 a1 1 0 0 0 1 -1.5 L13.5 9 V3 M7.5 15 H16.5',
  oyun: 'M7 8 H17 a4.5 4.5 0 0 1 0 9 c-2 0 -2.5 -2 -5 -2 s-3 2 -5 2 a4.5 4.5 0 0 1 0 -9 Z M7.5 10.5 V14.5 M5.5 12.5 H9.5 M15.5 11.5 h.1 M17.5 13.5 h.1',
  mutfak: 'M5 9 H19 V19 H5 Z M3 9 H21 M8 9 V5 M12 9 V4 M16 9 V5 M9 13 H15',
  daha: 'M4 4 H10 V10 H4 Z M14 4 H20 V10 H14 Z M4 14 H10 V20 H4 Z M14 14 H20 V20 H14 Z',
  menu: 'M6 3 H18 V21 H6 Z M9 7 H15 M9 11 H15 M9 15 H13',
  sube: 'M3 20 H21 M5 20 V9 H11 V20 M13 20 V5 H19 V20 M7.5 12 H8.5 M15.5 8 H16.5 M15.5 12 H16.5',
  harita: 'M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20 Z M9 4 V18 M15 6 V20',
  tarla: 'M3 19 C8 15 16 15 21 19 M12 16 V7 M12 10 C9 10 8 8 8 6 C10 6 12 7 12 10 M12 9 C15 9 16 7 16 5 C14 5 12 6 12 9',
  hayvan: 'M6 13 a6 5 0 1 0 12 0 a6 5 0 1 0 -12 0 M6 11 L4 7 L8 9 M18 11 L20 7 L16 9 M10 13 h.1 M14 13 h.1 M10.5 16 H13.5',
  silo: 'M6 9 V20 H18 V9 a6 5 0 0 0 -12 0 Z M6 13 H18 M6 16.5 H18',
  miras: 'M12 2.5 L20 7 V12 C20 16.5 16.5 20 12 21.5 C7.5 20 4 16.5 4 12 V7 Z M12 7.5 L13.4 10.4 L16.5 10.8 L14.2 12.9 L14.8 16 L12 14.5 L9.2 16 L9.8 12.9 L7.5 10.8 L10.6 10.4 Z',
  hayalet: 'M5 21 V10 a7 7 0 0 1 14 0 V21 L16.7 19 L14.3 21 L12 19 L9.7 21 L7.3 19 Z M9.5 10.5 h.1 M14.5 10.5 h.1',
  agac: 'M12 21 V13 M12 13 L7 9 M12 13 L17 9 M12 13 V5 M7 9 a2 2 0 1 0 -0.1 0 M17 9 a2 2 0 1 0 -0.1 0 M12 5 a2 2 0 1 0 -0.1 0',
  dongu: 'M19 12 a7 7 0 1 1 -2 -5 M17 3 V7 H13',
  tuccar: 'M2.5 14 C5 12 19 12 21.5 14 C19 15.5 5 15.5 2.5 14 Z M6.5 13 C6.5 7 8.5 4.5 12 4.5 C15.5 4.5 17.5 7 17.5 13 M7 10.5 H17 M9 18.5 C10 20 14 20 15 18.5',
  kasa: 'M4 6 H20 V19 H4 Z M4 19 V21 M20 19 V21 M12 9.5 a3 3 0 1 1 -0.1 0 M12 12.5 V11 M16.5 10 V15',
  yurt: 'M4 21 V5 H14 V21 M14 9 H20 V21 M2.5 21 H21.5 M7 8 H8 M10 8 H11 M7 11.5 H8 M10 11.5 H11 M7 15 H8 M10 15 H11 M17 12.5 H17.5 M17 16 H17.5',
  seramik: 'M8 4 H16 M9 4 V7 C5 9 5 17 8 20 H16 C19 17 19 9 15 7 V4 M7 13 C10 12 14 14 17 13',
  teknokent: 'M12 3 L19 7 V17 L12 21 L5 17 V7 Z M12 12 L19 7 M12 12 L5 7 M12 12 V21 M12 3 V6',
  uzay: 'M12 2.5 C15.5 5 16.5 9 16 14 H8 C7.5 9 8.5 5 12 2.5 Z M8 14 L5 18 H8.5 M16 14 L19 18 H15.5 M10 18 C10 20 12 21.5 12 21.5 C12 21.5 14 20 14 18 M12 8.5 a1.3 1.3 0 1 0 0.1 0',
  vakif: 'M12 3 L21 8 H3 Z M5 8 V18 M9.5 8 V18 M14.5 8 V18 M19 8 V18 M3 18 H21 M2.5 21 H21.5 M10.5 5.5 H13.5',
  holding: 'M3 21 H21 M5 21 V9 H10 V21 M10 21 V4 H16 V21 M16 21 V12 H20 V21 M12.5 7 H13.5 M12.5 10 H13.5 M12.5 13 H13.5 M7 12 H8 M7 15 H8',
  kurul: 'M4 10 H20 V14 H4 Z M6 14 V19 M18 14 V19 M8 7 a1.6 1.6 0 1 0 0.1 0 M12 6 a1.6 1.6 0 1 0 0.1 0 M16 7 a1.6 1.6 0 1 0 0.1 0',
  mezun: 'M2.5 9 L12 4.5 L21.5 9 L12 13.5 Z M6.5 11 V16 C8.5 18 15.5 18 17.5 16 V11 M21.5 9 V14.5',
  firin: 'M4 8 a8 5 0 0 1 16 0 V20 H4 Z M8 20 V14 a4 3 0 0 1 8 0 V20 M10 17 C11 15.5 12 18 13.5 16',
  roket: 'M14 4 C18 4 20 6 20 10 L13 17 L7 11 Z M7 11 L4 12 L6 9 L9 9 M13 17 L12 20 L15 18 L15 15 M15 9 a1.4 1.4 0 1 0 0.1 0 M6 18 L4 20',
  birlesme: 'M8 12 a4.5 4.5 0 1 1 -0.1 0 Z M16 12 a4.5 4.5 0 1 1 -0.1 0 Z',
  rozet: 'M8 3 L12 9 L16 3 M12 9 a6 6 0 1 1 -0.1 0 Z M12 12 L13.2 14.3 L15.6 14.6 L13.8 16.2 L14.3 18.6 L12 17.4 L9.7 18.6 L10.2 16.2 L8.4 14.6 L10.8 14.3 Z',
  catal: 'M12 21 V13 M12 13 L5 6 M12 13 L19 6 M12 13 V4 M3 8 L5 6 L7 8 M17 8 L19 6 L21 8 M10 6 L12 4 L14 6',
  sicil: 'M3 5.5 H21 V18.5 H3 Z M6 9 a2 2 0 1 0 0.1 0 M4.8 15.5 C5.3 13 8.7 13 9.2 15.5 M12 9 H18.5 M12 12 H18.5 M12 15 H16',
  kupa: 'M7 4 H17 V9 a5 5 0 0 1 -10 0 Z M7 6 H4 V7.5 a3 3 0 0 0 3 3 M17 6 H20 V7.5 a3 3 0 0 1 -3 3 M12 14 V17.5 M8 20.5 H16 L15 17.5 H9 Z',
  bulut: 'M7 18.5 H17.5 a4 4 0 0 0 .5 -8 a6 6 0 0 0 -11.6 1.2 A3.4 3.4 0 0 0 7 18.5 Z M12 16.5 V11 M9.5 13 L12 10.5 L14.5 13',
  pano: 'M3.5 4.5 H20.5 V16.5 H3.5 Z M8 16.5 L6 21 M16 16.5 L18 21 M7 8.5 H12 M7 11.5 H16 M14.5 7 L16.5 9',
  ses: 'M4 9.5 H8 L13 5 V19 L8 14.5 H4 Z M16.5 9 C17.8 10.5 17.8 13.5 16.5 15 M19 6.5 C21.6 9.5 21.6 14.5 19 17.5',
  muzik: 'M9 18 V5.5 L19 3.5 V16 M9 18 a2.5 2.2 0 1 1 -0.1 0 Z M19 16 a2.5 2.2 0 1 1 -0.1 0 Z M9 9.5 L19 7.5',
  nisan: 'M12 2.5 L14.5 7.5 L20 8.3 L16 12.2 L17 17.7 L12 15.1 L7 17.7 L8 12.2 L4 8.3 L9.5 7.5 Z M12 15.1 V21.5 M8.5 21.5 H15.5',
};

/** Dolu çizilen simgeler; diğerleri yalnızca kontur. */
const DOLU = new Set<IkonAdi>(['gelisim', 'kalp', 'yildiz', 'bilgi', 'tl']);

export function Ikon({ ad, boyut = 24 }: { ad: IkonAdi; boyut?: number }) {
  const dolu = DOLU.has(ad);
  return (
    <svg class={`ikon ikon-${ad}`} width={boyut} height={boyut} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={YOLLAR[ad]}
        fill={dolu ? 'currentColor' : 'none'}
        stroke={dolu ? 'var(--kontur)' : 'currentColor'}
        stroke-width={dolu ? 1.6 : 2.4}
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  );
}
