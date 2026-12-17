import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { Ikon } from './Ikon';

interface Props {
  title: string;
  onClose: () => void;
  children: ComponentChildren;
}

const CLOSE_MS = 200;

/** Masadaki bir nesneye dokununca alttan kayarak açılan panel; kapanırken aşağı kayar. */
export function Panel({ title, onClose, children }: Props) {
  const [closing, setClosing] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const kapatRef = useRef<HTMLButtonElement>(null);
  const kapatFn = useRef<() => void>(() => {});
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Klavye: açılınca odak panele geçer, Esc kapatır, kapanınca odak açan düğmeye döner.
  useEffect(() => {
    const onceki = document.activeElement as HTMLElement | null;
    kapatRef.current?.focus({ preventScroll: true });
    const tus = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); kapatFn.current(); } };
    window.addEventListener('keydown', tus);
    return () => {
      window.removeEventListener('keydown', tus);
      if (onceki && document.contains(onceki)) onceki.focus({ preventScroll: true });
    };
  }, []);

  const close = () => {
    if (closing) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return onClose();
    setClosing(true);
    timer.current = window.setTimeout(onClose, CLOSE_MS);
  };
  kapatFn.current = close;

  return (
    <div class={`panel-arka ${closing ? 'kapaniyor' : ''}`} onClick={close}>
      <section class="panel" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div class="panel-baslik">
          <h2 class="serit">{title}</h2>
          <button class="kapat" ref={kapatRef} onClick={close} aria-label="Kapat">
            <Ikon ad="kapat" boyut={18} />
          </button>
        </div>
        <div class="panel-icerik" tabIndex={0}>{children}</div>
      </section>
    </div>
  );
}
