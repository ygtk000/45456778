import type { ComponentChildren } from 'preact';

interface Props {
  title: string;
  onClose: () => void;
  children: ComponentChildren;
}

/** Masadaki bir nesneye dokununca açılan panel. */
export function Panel({ title, onClose, children }: Props) {
  return (
    <div class="panel-arka" onClick={onClose}>
      <section class="panel" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header class="panel-baslik">
          <h2>{title}</h2>
          <button class="kapat" onClick={onClose} aria-label="Kapat">✕</button>
        </header>
        <div class="panel-icerik">{children}</div>
      </section>
    </div>
  );
}
