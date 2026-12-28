import { useEffect, useRef, useState } from 'preact/hooks';
import { Chibi } from './Chibi';
import { Resim } from './Resim';

interface Props {
  title: string;
  /** Kartın tepesinde duran Hasan'ın evresi. */
  stage: number;
  pages: string[];
  /** Sayfa başına resim anahtarı; varsa Hasan'ın yerine o gösterilir. */
  resimler?: (string | undefined)[];
  onClose: () => void;
}

/** Hikâye kartı: Hasan kartın üstünden bakar, metin sayfa sayfa ilerler. */
export function SceneModal({ title, stage, pages, resimler, onClose }: Props) {
  const [i, setI] = useState(0);
  const last = i >= pages.length - 1;
  const resim = resimler?.[i];
  const dugme = useRef<HTMLButtonElement>(null);
  // Klavye ve ekran okuyucu: kart açılınca odak ilerleme düğmesine geçer.
  useEffect(() => dugme.current?.focus({ preventScroll: true }), []);
  return (
    <div class="modal" role="dialog" aria-modal="true" aria-label={title}>
      <div class={`modal-kart ${resim ? 'resimli' : ''}`}>
        {resim ? (
          <Resim ad={resim} sinif="modal-foto" />
        ) : (
          <div class="modal-hasan">
            <Chibi stage={stage} size={150} />
          </div>
        )}
        <h2 class="serit serit-buyuk">{title}</h2>
        <p key={i} class="modal-metin" aria-live="polite">
          {pages[i]}
        </p>
        <div class="sayfa-noktalari" aria-hidden="true">
          {pages.map((_, k) => (
            <span class={k === i ? 'aktif' : ''} />
          ))}
        </div>
        <button class="altin-dugme" ref={dugme} onClick={() => (last ? onClose() : setI(i + 1))}>
          {last ? 'Devam' : 'İleri'}
        </button>
      </div>
    </div>
  );
}
