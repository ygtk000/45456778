/**
 * Arayüzün ses bağları: sayaç tıkırtısı, ödül anları için kancalar ve düğmelerin ortak sesleri.
 * Motor (`src/engine`) sesten habersizdir; sesler yalnız arayüzden çalınır.
 */
import { useEffect, useRef } from 'preact/hooks';
import { efekt } from '../ses';

/** Sayacın tıkırdamaya başladığı son saniyeler; son 3 saniyede yarım saniyede bir, perde yükselerek. */
export const SAYAC_BASLA = 5;
export const SAYAC_HIZLI = 3;

/** Bir geri sayımın tıkırtı adımı: aynı adım içinde tek ses. Tıkırtı yoksa null. */
export function sayacAdimi(kalan: number): number | null {
  if (kalan <= 0 || kalan > SAYAC_BASLA) return null;
  return kalan <= SAYAC_HIZLI ? 100 + Math.ceil(kalan * 2) : Math.ceil(kalan);
}

/** Geri sayımın son saniyelerinde saat tıkırtısı çalar. */
export function useSayacSesi(kalan: number, aktif = true): void {
  const adim = aktif ? sayacAdimi(kalan) : null;
  const ilk = useRef(true);
  useEffect(() => {
    if (ilk.current) {
      ilk.current = false;
      return;
    }
    if (adim === null) return;
    efekt('tiktak', kalan <= SAYAC_HIZLI ? 1.12 + (SAYAC_HIZLI - kalan) * 0.06 : 1);
  }, [adim]);
}

/** Bir sayı arttığında (yeni bildirim, yeni rozet) bir kez efekt çalar; ilk açılışta çalmaz. */
export function useArtinca(n: number, ses: Parameters<typeof efekt>[0]): void {
  const once = useRef(n);
  useEffect(() => {
    if (n > once.current) efekt(ses);
    once.current = n;
  }, [n]);
}

/**
 * Düğmelerin ortak sesleri (tek dinleyici, belge düzeyinde):
 * fiyat düğmesi → alım, altın düğme → onay, sekme ve alım seçici → sayfa.
 * Kendi sesini çalan düğmeler `data-ses` taşır ve burada atlanır.
 */
export function arayuzSesleriniBagla(): void {
  if (typeof document === 'undefined') return;
  document.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target.closest('button') : null;
    if (!t || t.disabled || t.hasAttribute('data-ses')) return;
    if (t.classList.contains('fiyat')) efekt('alim');
    else if (t.classList.contains('altin-dugme')) efekt('secim');
    else if (t.getAttribute('role') === 'tab' || t.getAttribute('role') === 'radio') efekt('sayfa');
  });
}
