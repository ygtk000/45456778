import { useEffect, useRef, useState } from 'preact/hooks';
import { advanceChapter, applyOffline, click, currentChapter, markSeen, rates, tick } from './engine/game';
import { formatDuration } from './engine/format';
import { loadFromStorage, saveToStorage } from './engine/save';
import { GameState, newGame } from './engine/state';
import { Masa } from './ui/Masa';
import { SceneModal } from './ui/SceneModal';
import { TopBar } from './ui/TopBar';

interface Scene {
  key: string;
  title: string;
  pages: string[];
  /** Sahne kapanınca yapılacak ek iş (ör. bölümü ilerletmek). */
  after?: (s: GameState) => GameState;
}

/** Aşama 1: masa ekranı, prolog bölüm 1–2, yükseltmeler, hikâye sahneleri. */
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
  const [awayShown, setAwayShown] = useState(init.current!.away > 5);
  const [scene, setScene] = useState<Scene | null>(null);

  // Her durum değişikliğinde kaydet (tıklama, alım ve zaman ilerlemesi dahil).
  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  // Her saniye ilerlet.
  useEffect(() => {
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      setState((s) => ({ ...tick(s, (now - last) / 1000), lastSeen: now }));
      last = now;
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const chapter = currentChapter(state);

  // Bölüm girişi sahnesi: görülmediyse göster.
  useEffect(() => {
    const key = `${chapter.id}:intro`;
    if (chapter.ready && !state.seenScenes[key] && !scene) {
      setScene({ key, title: chapter.title, pages: chapter.intro });
    }
  }, [state.chapter, state.seenScenes, scene]);

  const closeScene = () => {
    if (!scene) return;
    const { key, after } = scene;
    setState((s) => {
      const seen = markSeen(s, key);
      return after ? after(seen) : seen;
    });
    setScene(null);
  };

  const finishChapter = () =>
    setScene({
      key: `${chapter.id}:outro`,
      title: chapter.title,
      pages: chapter.outro,
      after: advanceChapter,
    });

  return (
    <div class="uygulama">
      <TopBar stage={chapter.stage} chapterTitle={chapter.title} bilgi={state.bilgi} perSecond={rates(state).perSecond} />
      {awayShown && (
        <div class="away" onClick={() => setAwayShown(false)}>
          Yokken {formatDuration(init.current!.away)} ilerleme kazandın. (Kapatmak için dokun)
        </div>
      )}
      <Masa
        state={state}
        onClick={() => setState((s) => click(s))}
        onBuy={setState}
        onFinishChapter={finishChapter}
      />
      {scene && <SceneModal title={scene.title} pages={scene.pages} onClose={closeScene} />}
    </div>
  );
}
