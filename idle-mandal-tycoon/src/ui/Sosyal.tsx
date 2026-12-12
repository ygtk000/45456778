import type { GameState } from '../engine/state';

function ago(now: number, at: number): string {
  const m = Math.max(0, Math.floor((now - at) / 60_000));
  if (m < 1) return 'şimdi';
  if (m < 60) return `${m} dk`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} sa` : `${Math.floor(h / 24)} g`;
}

/** Kampüsün kısa gönderi akışı (X/Twitter tarzı). */
export function Sosyal({ state, now }: { state: GameState; now: number }) {
  if (!state.feed.length) return <p class="bos">Akış sessiz. Kampüs henüz uyanmadı.</p>;
  return (
    <ul class="akis">
      {state.feed.map((p) => (
        <li key={p.uid}>
          <div class="gonderen">
            <strong>{p.name}</strong> <span>{p.handle} · {ago(now, p.at)}</span>
          </div>
          <p>{p.text}</p>
          <div class="begeni">♥ {p.likes}</div>
        </li>
      ))}
    </ul>
  );
}
