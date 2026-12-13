/** Arayüzün küçük, kalın konturlu simgeleri (emoji yerine; tarz sahneyle aynı). */
export type IkonAdi = 'gelisim' | 'yol' | 'inbox' | 'telefon' | 'takvim' | 'bilgi' | 'kalp' | 'yildiz' | 'kilit' | 'kapat' | 'saat';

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
};

/** Dolu çizilen simgeler; diğerleri yalnızca kontur. */
const DOLU = new Set<IkonAdi>(['gelisim', 'kalp', 'yildiz', 'bilgi']);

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
