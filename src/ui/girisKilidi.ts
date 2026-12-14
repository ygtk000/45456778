/**
 * Giriş kilidi: yeni bir kart (sahne + kart türü) belirdikten sonra kısa bir süre dokunuş yok sayılır.
 * Böylece "Sonraki bölüm" ya da "Devam"a çift dokunuş, bir sonraki kartın düğmesine düşmez
 * (kart-gir animasyonu boyunca da geçerli).
 */
import { useRef } from 'preact/hooks';

export const GIRIS_KILIDI_MS = 300;

/** Kart `bas` anında belirdiyse `simdi` anında giriş kilitli mi. */
export function girisKilitli(bas: number, simdi: number, ms = GIRIS_KILIDI_MS): boolean {
  return simdi - bas < ms;
}

/**
 * `anahtar` her değiştiğinde (render sırasında, eşzamanlı) kilidi yeniden kurar. Döndürülen
 * `koru(fn)`, kilit sürerken çağrıyı yutan bir sarmalayıcıdır.
 */
export function useGirisKilidi(anahtar: string) {
  const son = useRef<{ anahtar: string; bas: number } | null>(null);
  if (!son.current || son.current.anahtar !== anahtar) son.current = { anahtar, bas: Date.now() };
  const bas = son.current.bas;
  return <A extends unknown[]>(fn: (...a: A) => void) =>
    (...a: A) => {
      if (girisKilitli(bas, Date.now())) return;
      fn(...a);
    };
}
