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
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const close = () => {
    if (closing) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return onClose();
    setClosing(true);
    timer.current = window.setTimeout(onClose, CLOSE_MS);
  };

  return (
    <div class={`panel-arka ${closing ? 'kapaniyor' : ''}`} onClick={close}>
      <section class="panel" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header class="panel-baslik">
          <h2 class="serit">{title}</h2>
          <button class="kapat" onClick={close} aria-label="Kapat">
            <Ikon ad="kapat" boyut={18} />
          </button>
        </header>
        <div class="panel-icerik">{children}</div>
      </section>
    </div>
  );
}
