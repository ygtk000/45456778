import { useEffect, useRef, useState } from 'preact/hooks';
import { applyOffline, click, tick } from './engine/game';
import { loadFromStorage, saveToStorage } from './engine/save';
import { GameState, newGame } from './engine/state';

/** Aşama 0 iskeleti: tek kaynak (Bilgi), tıklama ve çevrimdışı ilerleme. */
export function App() {
  const init = useRef<{ state: GameState; away: number } | null>(null);
  if (!init.current) {
    const now = Date.now();
    const loaded = loadFromStorage();
    if (loaded) {
      const r = applyOffline(loaded, now);
      init.current = { state: r.state, away: r.seconds };
    } else {
      init.current = { state: newGame(now), away: 0 };
    }
  }
  const [state, setState] = useState<GameState>(init.current!.state);

  useEffect(() => {
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      setState((s) => {
        const next = { ...tick(s, (now - last) / 1000), lastSeen: now };
        saveToStorage(next);
        return next;
      });
      last = now;
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <main class="masa">
      <h1>Idle Mandal Tycoon</h1>
      {init.current!.away > 1 && <p class="away">Yokken {Math.floor(init.current!.away)} sn ilerleme kazandın.</p>}
      <p class="sayac">Bilgi: {state.bilgi.toFixed(0)}</p>
      <button onClick={() => setState((s) => click(s))}>Ders çalış</button>
    </main>
  );
}
