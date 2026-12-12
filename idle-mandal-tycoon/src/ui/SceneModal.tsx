import { useState } from 'preact/hooks';

interface Props {
  title: string;
  pages: string[];
  onClose: () => void;
}

/** Hikâye sahnesi: sayfa sayfa metin, son sayfada kapatma düğmesi. */
export function SceneModal({ title, pages, onClose }: Props) {
  const [i, setI] = useState(0);
  const last = i >= pages.length - 1;
  return (
    <div class="modal" role="dialog" aria-modal="true" aria-label={title}>
      <div class="modal-kart">
        <h2>{title}</h2>
        <p>{pages[i]}</p>
        <button onClick={() => (last ? onClose() : setI(i + 1))}>{last ? 'Devam' : 'İleri'}</button>
      </div>
    </div>
  );
}
