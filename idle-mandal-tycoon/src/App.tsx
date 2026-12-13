import { useEffect, useRef, useState } from 'preact/hooks';
import { ASISTAN } from './data/rektor';
import { advanceChapter, click, currentChapter, isRector, markSeen, rates } from './engine/game';
import { formatDuration } from './engine/format';
import { choose, markNoticesRead, unreadNotices } from './engine/rektor';
import { loadFromStorage, saveToStorage } from './engine/save';
import { GameState, newGame } from './engine/state';
import { applyOffline, step } from './engine/step';
import type { Mood } from './ui/Chibi';
import { DeskObject, Masa } from './ui/Masa';
import { Olaylar } from './ui/Olaylar';
import { Panel } from './ui/Panel';
import { SceneModal } from './ui/SceneModal';
import { Sosyal } from './ui/Sosyal';
import { TopBar } from './ui/TopBar';
import nurtenUrl from './assets/chibi/nurten.webp';

interface Scene {
  key: string;
  title: string;
  pages: string[];
  /** Sahne kapanınca yapılacak ek iş (ör. bölümü ilerletmek). */
  after?: (s: GameState) => GameState;
}

/** Chibi ifadesi statlara bağlı: sevilen rektör gülümser, saygın rektör gururlu, ikisi de düşükse yorgun. */
function moodOf(state: GameState): Mood {
  if (!isRector(state)) return 'mutlu';
  const { sevilirlik, sayginlik } = state.stats;
  if (sevilirlik < 35 && sayginlik < 35) return 'yorgun';
  if (sayginlik >= 70) return 'gururlu';
  if (sevilirlik < 35) return 'sasirmis';
  return 'mutlu';
}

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
  const [panel, setPanel] = useState<DeskObject | null>(null);
  const [phoneTab, setPhoneTab] = useState<'dm' | 'sosyal'>('dm');
  /** Ana düğmeye basış sayacı (sahne efekti için) ve her dokunuşta Bilgi sayacının zıplaması. */
  const [pulse, setPulse] = useState(0);
  const [tik, setTik] = useState(0);

  // Her durum değişikliğinde kaydet (tıklama, alım ve zaman ilerlemesi dahil).
  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  // Her saniye ilerlet: ekonomi + olaylar + gönderiler.
  useEffect(() => {
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      setState((s) => step(s, now, (now - last) / 1000));
      last = now;
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const chapter = currentChapter(state);
  const now = state.lastSeen;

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
    setScene({ key: `${chapter.id}:outro`, title: chapter.title, pages: chapter.outro, after: advanceChapter });

  const onChoose = (uid: number, i: number) => setState((s) => choose(s, uid, i, Date.now()));

  const rector = isRector(state);
  const unread = unreadNotices(state);
  const latest = state.notices[0];

  return (
    <div class="uygulama">
      <TopBar
        stage={chapter.stage}
        mood={moodOf(state)}
        chapterTitle={chapter.title}
        bilgi={state.bilgi}
        perSecond={rates(state).perSecond}
        stats={rector ? state.stats : undefined}
        tik={tik}
      />
      {awayShown && (
        <div class="away" onClick={() => setAwayShown(false)}>
          Yokken {formatDuration(init.current!.away)} ilerleme kazandın. (Kapatmak için dokun)
        </div>
      )}
      {unread > 0 && latest && (
        <div class="asistan" onClick={() => setState(markNoticesRead)} role="status">
          <span class="yuz-kirp asistan-yuz">
            <img src={nurtenUrl} alt="" />
          </span>
          <div class="asistan-metin">
            <strong>{ASISTAN}</strong>
            <span>{latest.text}</span>
            {unread > 1 && <small> (+{unread - 1} bildirim daha)</small>}
          </div>
        </div>
      )}
      <Masa
        state={state}
        mood={moodOf(state)}
        onClick={() => {
          setState((s) => click(s));
          setPulse((n) => n + 1);
          setTik((n) => n + 1);
        }}
        onSceneClick={() => {
          setState((s) => click(s));
          setTik((n) => n + 1);
        }}
        pulse={pulse}
        onBuy={setState}
        onFinishChapter={finishChapter}
        onOpen={setPanel}
      />

      {panel === 'inbox' && (
        <Panel title="Gelen kutusu" onClose={() => setPanel(null)}>
          <Olaylar state={state} channel="inbox" now={now} onChoose={onChoose} />
        </Panel>
      )}
      {panel === 'takvim' && (
        <Panel title="Takvim" onClose={() => setPanel(null)}>
          <Olaylar state={state} channel="takvim" now={now} onChoose={onChoose} />
        </Panel>
      )}
      {panel === 'telefon' && (
        <Panel title="Telefon" onClose={() => setPanel(null)}>
          <div class="sekmeler" role="tablist">
            <button role="tab" aria-selected={phoneTab === 'dm'} class={phoneTab === 'dm' ? 'secili' : ''} onClick={() => setPhoneTab('dm')}>
              Mesajlar
            </button>
            <button role="tab" aria-selected={phoneTab === 'sosyal'} class={phoneTab === 'sosyal' ? 'secili' : ''} onClick={() => setPhoneTab('sosyal')}>
              Kampüs akışı
            </button>
          </div>
          <div key={phoneTab} class={`sekme-icerik ${phoneTab === 'dm' ? 'sekme-soldan' : 'sekme-sagdan'}`}>
            {phoneTab === 'dm' ? <Olaylar state={state} channel="dm" now={now} onChoose={onChoose} /> : <Sosyal state={state} now={now} />}
          </div>
        </Panel>
      )}

      {scene && <SceneModal title={scene.title} pages={scene.pages} onClose={closeScene} />}
    </div>
  );
}
