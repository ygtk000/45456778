import { useEffect, useRef, useState } from 'preact/hooks';
import { ASISTAN } from './data/rektor';
import { click, currentChapter, isRector, markSeen, rates } from './engine/game';
import { formatDuration, formatNumber } from './engine/format';
import { choose, markNoticesRead, queue, rektorGirisi, unreadNotices } from './engine/rektor';
import { loadFromStorage, saveToStorage } from './engine/save';
import { GameState, newGame } from './engine/state';
import { applyOffline, step } from './engine/step';
import type { Mood } from './ui/Chibi';
import { Gelisim } from './ui/Gelisim';
import { Ikon } from './ui/Ikon';
import { Kumanda, PANEL_ADI, PanelAdi } from './ui/Kumanda';
import { ISLETMELER, IsletmeId, MinigameDef } from './data/isletme';
import { herhangiAcik, isletmeAc, isletmeDef } from './engine/isletme';
import { servisEt } from './engine/kantin';
import { kiraTopla } from './engine/arsa';
import { hasat } from './engine/ciftlik';
import { minigameBaslat, minigameBitir } from './engine/minigame';
import { Arge, Harita, Hayvanlar, Menu, Mutfak, OyunListesi, Portfoy, Silo, Sube, Tarlalar, tl } from './ui/Isletme';
import { IsletmeSahne } from './ui/IsletmeSahne';
import { MekanSeridi } from './ui/MekanSeridi';
import { Minigame } from './ui/Minigame';
import { formatNumber as fmt } from './engine/format';
import Decimal from 'break_infinity.js';
import { Olaylar } from './ui/Olaylar';
import { Panel } from './ui/Panel';
import { Sahne } from './ui/Sahne';
import { SceneModal } from './ui/SceneModal';
import { Sosyal } from './ui/Sosyal';
import { TopBar } from './ui/TopBar';
import { yuzStili } from './ui/yuzKirp';
import { Yol } from './ui/Yol';
import nurtenUrl from './assets/chibi/nurten.webp';
import { yeniHayat } from './engine/miras';
import { HayaletIzi, Miras, roma } from './ui/Miras';
import { Hikaye } from './ui/Hikaye';
import { aktifSahne } from './engine/hikaye';
import { YENI_HAYAT_HIKAYESI } from './data/miras';
import { TUCCAR_ILK_IS, TUCCAR_TANISMA } from './data/golge';
import { TANISMA_ANAHTARI, baskinGoruldu, tanis, tanisildi, tuccarGelebilir } from './engine/golge';
import { BaskinEkrani, GolgeSerit, Tuccar, VicdanPerdesi } from './ui/Golge';
import { Firin, Firlatma, Girisimler, Hatlar, Patentler, Siparisler, YurtHizmet, YurtOdalar } from './ui/Isletme2';
import { Holding, KurulEkrani, Vakif } from './ui/Katman';
import { odaTuru } from './engine/yurt';
import { firiniYukle } from './engine/seramik';
import { mentorluk } from './engine/teknokent';
import { firlat, montaj } from './engine/uzay';
import { vakifKur } from './engine/vakif';
import { holdingKur, kurulKartSec, satinAlmaBildirimi } from './engine/holding';
import { VAKIF_HIKAYESI } from './data/vakif';
import { HOLDING_HIKAYESI } from './data/holding';
import { isletmeGeliri } from './engine/gelir';
import { yolDef, yolKur } from './engine/yol';
import { YOL_GIRIS, YolId } from './data/yol';
import { koleksiyonSahnesi, sahneGosterildi } from './engine/koleksiyon';
import type { MeydanId } from './data/koleksiyon';
import { CHAPTERS } from './data/prolog';
import { Koleksiyon, UcYol } from './ui/UcYol';
import { CakismaEkrani, SicilKarti, SicilOnerisi, Siralama } from './ui/Cevrimici';
import { metaOku, metaYaz, saatKilidiUygula, useCevrimici } from './net/useCevrimici';
import { donemeGirebilir } from './engine/cevrimici';
import { efekt, ses, tabanMuzik } from './ses';
import { useArtinca } from './ui/sesYardim';
import { useMekanTonu } from './ui/tema';
import { SesAyarlari } from './ui/SesAyarlari';
import { rozetSayisi } from './engine/bonus';

interface Scene {
  key: string;
  title: string;
  pages: string[];
  /** Sayfa başına resim anahtarı (`ui/Resim`). */
  resimler?: (string | undefined)[];
  /** Sahne kapanınca yapılacak ek iş (ör. bölümü ilerletmek). */
  after?: (s: GameState) => GameState;
}

/** Chibi ifadesi statlara bağlı: sevilen rektör gülümser, saygın rektör gururlu, ikisi de düşükse yorgun. */
function moodOf(state: GameState): Mood {
  if (!isRector(state)) {
    // Prologda Hasan'ın ifadesi sahnenin ruh hâlini izler.
    const ruh = aktifSahne(state)?.ruh;
    return ruh === 'saskin' ? 'sasirmis' : ruh ?? 'mutlu';
  }
  const { sevilirlik, sayginlik } = state.stats;
  if (sevilirlik < 35 && sayginlik < 35) return 'yorgun';
  if (sayginlik >= 70) return 'gururlu';
  if (sevilirlik < 35) return 'sasirmis';
  return 'mutlu';
}

/** Kendi işlevi olan öğeler: bunlara dokunuş boş alan dokunuşu sayılmaz. */
const OZEL_ISLEVLI = 'button, a, input, textarea, select, label, summary, [role="button"], [role="dialog"], [role="tab"], [contenteditable], .modal, .modal-kart, .panel, .cekmece';

export function App() {
  const init = useRef<{ state: GameState; away: number } | null>(null);
  if (!init.current) {
    const now = Date.now();
    const loaded = loadFromStorage();
    if (loaded) {
      const r = applyOffline(saatKilidiUygula(loaded, now), now);
      init.current = { state: r.state, away: r.seconds };
    } else {
      init.current = { state: newGame(now), away: 0 };
    }
  }
  const [state, setState] = useState<GameState>(init.current!.state);
  const [awayShown, setAwayShown] = useState(init.current!.away > 5);
  const [scene, setScene] = useState<Scene | null>(null);
  const [panel, setPanel] = useState<PanelAdi | null>(null);
  const [phoneTab, setPhoneTab] = useState<'dm' | 'sosyal'>('dm');
  /** Ana düğmeye basış sayacı (sahne efekti için) ve her dokunuşta Bilgi sayacının zıplaması. */
  const [pulse, setPulse] = useState(0);
  const [tik, setTik] = useState(0);
  /** Açık minigame ve işletme eyleminin son kazancı (sahnede yükselen yazı). */
  const [oyun, setOyun] = useState<MinigameDef['id'] | null>(null);
  const kazanc = useRef('');
  /** Yönetim kurulu ekranı: kartlar gelince açılır; "Sonra" denirse o toplantı için kapanır. */
  const [kurulAcik, setKurulAcik] = useState(false);
  const kurulErtelendi = useRef(0);
  const c = useCevrimici(state, setState);
  /** Nurten Hanım'ın sicil önerisi: misafir rektöre bir kez. */
  const [oneri, setOneri] = useState(() => !metaOku().oneri);
  const oneriKapat = () => {
    metaYaz({ oneri: true });
    setOneri(false);
  };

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

  // Rektörlük girişi sahnesi: görülmediyse göster. Prolog bölümleri hikâye ekranında (Hikaye) oynanır.
  useEffect(() => {
    const key = `${chapter.id}:intro`;
    if (isRector(state) && chapter.ready && !state.seenScenes[key] && !scene) {
      setScene({ key, title: chapter.title, pages: rektorGirisi(state) });
    }
  }, [state.chapter, state.seenScenes, scene]);

  // Tüccar: rektör bir işletme açınca kapıyı çalar. Sonraki hayatlarda tanışma sahnesi tekrarlanmaz.
  const golgeMesgul = !!scene || !!oyun;
  useEffect(() => {
    if (golgeMesgul || !tuccarGelebilir(state) || tanisildi(state)) return;
    if (state.seenScenes[TANISMA_ANAHTARI]) {
      setState((s) => tanis(s, Date.now()));
      return;
    }
    setScene({ key: TANISMA_ANAHTARI, title: 'Şapkalı misafir', pages: TUCCAR_TANISMA, after: (s) => tanis(s, Date.now()) });
  }, [golgeMesgul, state.chapter, state.isletme.acik, state.golge.sonrakiTeklif]);

  // İlk kirli iş: çekmecedeki kasa.
  useEffect(() => {
    if (golgeMesgul || !state.miras.golgeAcik || state.seenScenes['tuccar:ilk-is']) return;
    setScene({ key: 'tuccar:ilk-is', title: 'Çekmecedeki kasa', pages: TUCCAR_ILK_IS });
  }, [golgeMesgul, state.miras.golgeAcik]);

  // Yönetim kurulu toplandığında ekran kendiliğinden açılır (ertelenen toplantı için bir kez).
  useEffect(() => {
    const h = state.holding;
    if (golgeMesgul || !isRector(state) || !h.kartlar.length || kurulErtelendi.current === h.sonrakiKurul) return;
    setKurulAcik(true);
  }, [golgeMesgul, state.holding.kartlar.length, state.chapter]);

  // Kuyruktaki sahneler (dönüm noktaları, yol projeleri, finaller, hikâye sonları) sırayla gösterilir.
  const bekleyen = state.koleksiyon.bekleyen[0];
  useEffect(() => {
    if (!bekleyen || golgeMesgul || kurulAcik || panel) return;
    const sahne = koleksiyonSahnesi(bekleyen);
    if (!sahne) {
      setState((s) => sahneGosterildi(s, bekleyen));
      return;
    }
    setScene({ key: bekleyen, ...sahne, after: (s) => sahneGosterildi(s, bekleyen) });
  }, [bekleyen, golgeMesgul, kurulAcik, panel]);

  const closeScene = () => {
    if (!scene) return;
    const { key, after } = scene;
    setState((s) => {
      const seen = markSeen(s, key);
      return after ? after(seen) : seen;
    });
    setScene(null);
  };

  const hayatiTamamla = (meydan: MeydanId | null) => {
    const n = state.miras.hayat + 1;
    efekt('rebirth');
    setState((s) => yeniHayat(s, Date.now(), meydan));
    setPanel(null);
    setScene({ key: `hayat:${n}`, title: `${roma(n)}. hayat`, pages: YENI_HAYAT_HIKAYESI });
  };

  const vakfiKur = () => {
    efekt('rebirth', 0.89);
    setState((s) => vakifKur(s, Date.now()));
    setPanel(null);
    setScene({ key: `vakif:${state.vakif.sayi + 1}`, title: 'Vakıf', pages: VAKIF_HIKAYESI });
  };

  const holdingiKur = () => {
    efekt('rebirth', 0.8);
    setState((s) => holdingKur(s, Date.now()));
    setPanel(null);
    setScene({ key: `holding:${state.holding.sayi + 1}`, title: 'Holding', pages: HOLDING_HIKAYESI });
  };

  const yoluKur = (id: YolId) => {
    efekt('rebirth', 0.75);
    setState((s) => yolKur(s, id, Date.now()));
    setPanel(null);
    setScene({ key: `yol:${state.yol.sayi + 1}`, title: yolDef(id).ad, pages: YOL_GIRIS[id] });
  };

  /**
   * Koleksiyondaki bir anıyı ya da hikâye sonunu yeniden okur.
   * Rektörlük girişi (`rektor:intro`) Anılar'da listelenmez. Listelenirse varsayılan metin
   * (`RECTOR_CHAPTER.intro`) gösterilmeli: hangi Nurten varyantının görüldüğü kayıtta tutulmuyor,
   * `rektorGirisi` de yalnız bu hayatın izleri ve bayraklarıyla hesaplanabilir.
   */
  const aniOku = (key: string) => {
    const c = CHAPTERS.find((x) => `${x.id}:intro` === key);
    const sahne = c ? { title: c.title, pages: c.intro } : koleksiyonSahnesi(key);
    if (!sahne) return;
    setPanel(null);
    setScene({ key, ...sahne });
  };

  const kurulKarari = (id: Parameters<typeof kurulKartSec>[1]) => {
    setState((s) => kurulKartSec(s, id, Date.now()));
    setKurulAcik(false);
  };

  const kurulSonra = () => {
    kurulErtelendi.current = state.holding.sonrakiKurul;
    setKurulAcik(false);
  };

  const onChoose = (uid: number, i: number) => setState((s) => choose(s, uid, i, Date.now()));

  const rector = isRector(state);
  const unread = unreadNotices(state);
  const latest = state.notices[0];
  const counts = rector
    ? { inbox: queue(state, 'inbox').length, telefon: queue(state, 'dm').length, takvim: queue(state, 'takvim').length }
    : {};

  const tap = () => {
    ses.tik();
    setState((s) => click(s));
    setTik((n) => n + 1);
  };

  const mekan = rector ? state.mekan : 'rektorluk';

  /**
   * Ana ekranda kendi işlevi olmayan her noktaya dokunuş, ana butona basmak gibi sayılır; hız sınırı yoktur.
   * Dokunmatik ekranda her parmak touchstart anında sayılır ve tarayıcının hareket algılaması (çift dokunma,
   * uzun basma, büyüteç) durdurulur: iOS bu algılama sürerken peş peşe dokunuşları yutabiliyor.
   * Fare ve kalem pointerdown ile sayılır.
   */
  const kokRef = useRef<HTMLElement | null>(null);
  const bosAcik = useRef(false);
  bosAcik.current = rector && mekan === 'rektorluk' && !scene && !panel && !kurulAcik;
  /** Prologda boş alana dokunuş Bilgi vermez; hikâye kartının metnini ilerletir (spec 5.3). */
  const prologAcik = useRef(false);
  prologAcik.current = !rector && !scene && !panel;
  const hikayeIleri = useRef<(() => void) | null>(null);
  const tapRef = useRef(tap);
  tapRef.current = tap;
  const kazancYazi = useRef('');
  kazancYazi.current = `+${formatNumber(rates(state).perClick)}`;
  const [bosFx, setBosFx] = useState<{ id: number; x: number; y: number; t: string }[]>([]);
  const bosFxId = useRef(0);
  useEffect(() => {
    const kok = kokRef.current;
    if (!kok) return;
    const ozelMi = (t: EventTarget | null) => !(t instanceof Element) || !!t.closest(OZEL_ISLEVLI);
    const say = (x: number, y: number) => {
      tapRef.current();
      const id = ++bosFxId.current;
      // Aynı noktaya peş peşe basışlarda yazılar üst üste binmesin: küçük bir sapma.
      const sx = x + (Math.random() * 28 - 14);
      const sy = y + (Math.random() * 16 - 8);
      setBosFx((l) => [...l, { id, x: sx, y: sy, t: kazancYazi.current }].slice(-60));
      window.setTimeout(() => setBosFx((l) => l.filter((f) => f.id !== id)), 900);
    };
    const dokun = (e: TouchEvent) => {
      if (prologAcik.current) {
        if (Array.from(e.changedTouches).some((t) => !ozelMi(t.target))) hikayeIleri.current?.();
        return;
      }
      if (!bosAcik.current) return;
      let sayildi = false;
      for (const t of Array.from(e.changedTouches)) {
        if (ozelMi(t.target)) continue;
        say(t.clientX, t.clientY);
        sayildi = true;
      }
      if (sayildi && e.cancelable) e.preventDefault();
    };
    const bas = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (ozelMi(e.target)) return;
      if (prologAcik.current) {
        hikayeIleri.current?.();
        return;
      }
      if (!bosAcik.current) return;
      say(e.clientX, e.clientY);
    };
    kok.addEventListener('touchstart', dokun, { passive: false });
    kok.addEventListener('pointerdown', bas);
    return () => {
      kok.removeEventListener('touchstart', dokun);
      kok.removeEventListener('pointerdown', bas);
    };
  }, []);

  /** İşletme mekânının ana eylemi: servis, kira, hasat. Kazanç yazısı sahnede yükselir. */
  const isletmeEylem = () => {
    ses.tik();
    setState((s) => {
      const t = Date.now();
      if (s.mekan === 'kantin') {
        const r = servisEt(s);
        kazanc.current = `+${tl(r.kazanc)}`;
        return r.state;
      }
      if (s.mekan === 'arsa') {
        const r = kiraTopla(s);
        kazanc.current = r.kazanc > 0 ? `+${tl(r.kazanc)}` : 'Kasa boş';
        return r.state;
      }
      if (s.mekan === 'yurt') {
        const r = odaTuru(s, t);
        kazanc.current = `+${tl(r.kazanc)}`;
        return r.state;
      }
      if (s.mekan === 'seramik') {
        const r = firiniYukle(s, t);
        kazanc.current = `+${fmt(new Decimal(r.uretim))} parça`;
        return r.state;
      }
      if (s.mekan === 'teknokent') {
        kazanc.current = s.isletme.teknokent.girisimler.some((g) => g.bitis > t) ? 'Mentorluk!' : 'Girişim yok';
        return mentorluk(s, t);
      }
      if (s.mekan === 'uzay') {
        kazanc.current = 'Montaj!';
        return montaj(s);
      }
      const r = hasat(s, t);
      kazanc.current = r.toplam > 0 ? `+${fmt(new Decimal(r.toplam))} ürün` : 'Çapa!';
      return r.state;
    });
    setTik((n) => n + 1);
    setPulse((n) => n + 1);
  };

  const isletmeyiAc = (id: IsletmeId) => {
    setState((s) => {
      const a = isletmeAc(s, id);
      return a !== s && isletmeDef(id).holding ? satinAlmaBildirimi(a, id, Date.now()) : a;
    });
    setPanel(null);
    const d = isletmeDef(id);
    setScene({ key: `isletme:${id}`, title: d.ihale, pages: d.giris });
  };

  const mekanaGit = (id: IsletmeId | 'rektorluk') => {
    setState((s) => ({ ...s, mekan: id }));
    setPanel(null);
  };

  const oyna = (id: MinigameDef['id']) => {
    const s = minigameBaslat(state, id, Date.now());
    if (!s) return;
    setState(s);
    setPanel(null);
    setOyun(id);
  };

  const oyunBitti = (puan: number) => {
    const id = oyun;
    if (id) setState((s) => minigameBitir(s, id, puan, Date.now()).state);
    setOyun(null);
  };

  // Taban müzik: prologda bölümün, rektörlükte bulunulan mekânın müziği.
  // Sınav, minigame ve gölge hat açıkken kendi müziklerini öne alır (useMuzik).
  useMekanTonu(state);
  const taban = tabanMuzik(state, scene?.key);
  useEffect(() => ses.muzikSahne(taban), [taban]);
  useArtinca(unread, 'bildirim');
  useArtinca(rozetSayisi(state), 'rozet');
  useEffect(() => {
    if (panel) efekt('woosh');
  }, [panel]);

  const isletmeVar = rector && herhangiAcik(state);
  const tlSaniye = isletmeVar ? ISLETMELER.reduce((t, i) => t + isletmeGeliri(state, i.id, now), 0) : 0;

  return (
    <main class={`oyun oda oda-${chapter.stage} ${isletmeVar ? 'cift-sayac' : ''}`} ref={kokRef}>
      <h1 class="ekran-okuyucu">Idle Mandal Tycoon</h1>
      <div class="bos-fx" aria-hidden="true">
        {bosFx.map((f) => (
          <span key={f.id} class="fx-sayi" style={{ left: `${f.x}px`, top: `${f.y}px` }}>{f.t}</span>
        ))}
      </div>
      <TopBar
        stage={chapter.stage}
        mood={moodOf(state)}
        chapterTitle={chapter.title}
        bilgi={state.bilgi}
        perSecond={rates(state).perSecond}
        stats={rector ? state.stats : undefined}
        tik={tik}
        tl={isletmeVar ? { miktar: state.tl, saniye: tlSaniye } : undefined}
        tlOnde={mekan !== 'rektorluk'}
        hayat={state.miras.hayat}
        sicil={{ durum: c.profil ? (c.durum === 'hata' ? 'hata' : 'bagli') : 'misafir', onClick: () => setPanel('sicil') }}
        onSes={() => setPanel('ses')}
      />
      <div class="bildirimler">
        {oneri && c.hazir && !c.oturum && donemeGirebilir(state) && !scene && (
          <SicilOnerisi onAc={() => { oneriKapat(); setPanel('sicil'); }} onKapat={oneriKapat} />
        )}
        {awayShown && (
          <button class="bildirim" onClick={() => setAwayShown(false)}>
            <span class="bildirim-tas">
              <Ikon ad="saat" boyut={22} />
            </span>
            <span class="bildirim-metin">
              <strong>Hoş geldin</strong>
              <span>
                {rector || rates(state).perSecond.gt(0)
                  ? `Yokken ${formatDuration(init.current!.away)} çalıştın, Bilgi birikti.`
                  : `Yokken ${formatDuration(init.current!.away)} geçti. Hikâye kaldığın yerde bekliyor.`}
              </span>
            </span>
          </button>
        )}
        {unread > 0 && latest && (
          <button key={latest.text} class="bildirim" onClick={() => setState(markNoticesRead)} aria-live="polite">
            <span class="yuz-kirp bildirim-yuz">
              <img src={nurtenUrl} style={yuzStili(nurtenUrl)} alt="" />
            </span>
            <span class="bildirim-metin">
              <strong>{ASISTAN}</strong>
              <span>{latest.text}</span>
              {unread > 1 && <small>+{unread - 1} bildirim daha</small>}
            </span>
          </button>
        )}
      </div>
      {mekan !== 'rektorluk' ? (
        <IsletmeSahne key={mekan} state={state} mekan={mekan} now={now} pulse={pulse} gainText={kazanc.current} mood={moodOf(state)} onEylem={isletmeEylem} onOpen={setPanel} />
      ) : (
      <Sahne
        key={chapter.stage}
        stage={chapter.stage}
        mood={moodOf(state)}
        gainText={rector ? `+${formatNumber(rates(state).perClick)}` : ''}
        badges={counts}
        owned={state.owned}
        pulse={pulse}
        onTikla={rector ? tap : () => hikayeIleri.current?.()}
        onOpen={setPanel}
      />
      )}
      {!rector && <Hikaye state={state} setState={setState} ileriRef={hikayeIleri} />}
      <VicdanPerdesi vicdan={state.hayat.vicdan} />
      <HayaletIzi state={state} mekan={mekan} onClick={() => setPanel('miras')} />
      {rector && tanisildi(state) && <GolgeSerit state={state} onClick={() => setPanel('tuccar')} />}
      <div class="alt-blok">
        {rector && <MekanSeridi state={state} onSec={mekanaGit} onKilitli={() => setPanel('portfoy')} />}
        <Kumanda
          state={state}
          now={now}
          onClick={
            mekan !== 'rektorluk'
              ? isletmeEylem
              : () => {
                  tap();
                  setPulse((n) => n + 1);
                }
          }
          onOpen={setPanel}
        />
      </div>

      {panel && (
        <Panel key={panel} title={PANEL_ADI[panel]} onClose={() => setPanel(null)}>
          {panel === 'gelisim' && <Gelisim state={state} onBuy={setState} />}
          {panel === 'yol' && <Yol state={state} />}
          {panel === 'portfoy' && <Portfoy state={state} now={now} onAc={isletmeyiAc} onGit={mekanaGit} />}
          {panel === 'miras' && <Miras state={state} onSet={setState} onYeniHayat={hayatiTamamla} onVakif={vakfiKur} onHolding={holdingiKur} onYol={yoluKur} />}
          {panel === 'ucyol' && <UcYol state={state} now={now} onSet={setState} />}
          {panel === 'koleksiyon' && <Koleksiyon state={state} onOku={aniOku} />}
          {panel === 'vakif' && <Vakif state={state} now={now} onSet={setState} />}
          {panel === 'holding' && <Holding state={state} now={now} onSet={setState} onAc={isletmeyiAc} onKurul={() => { setPanel(null); setKurulAcik(true); }} />}
          {panel === 'yurt-oda' && <YurtOdalar state={state} now={now} onSet={setState} />}
          {panel === 'yurt-hizmet' && <YurtHizmet state={state} now={now} onSet={setState} />}
          {panel === 'yurt-arge' && <Arge state={state} isletme="yurt" onSet={setState} />}
          {panel === 'firin' && <Firin state={state} onSet={setState} />}
          {panel === 'siparis' && <Siparisler state={state} now={now} onSet={setState} />}
          {panel === 'seramik-arge' && <Arge state={state} isletme="seramik" onSet={setState} />}
          {panel === 'girisim' && <Girisimler state={state} now={now} onSet={setState} />}
          {panel === 'patent' && <Patentler state={state} />}
          {panel === 'teknokent-arge' && <Arge state={state} isletme="teknokent" onSet={setState} />}
          {panel === 'hat' && <Hatlar state={state} onSet={setState} />}
          {panel === 'firlatma' && <Firlatma state={state} now={now} onFirlat={() => setState((s) => firlat(s, Date.now()).state)} />}
          {panel === 'uzay-arge' && <Arge state={state} isletme="uzay" onSet={setState} />}
          {panel === 'tuccar' && <Tuccar state={state} now={now} onSet={setState} />}
          {panel === 'oyun' && <OyunListesi state={state} now={Date.now()} onOyna={oyna} />}
          {panel === 'mutfak' && <Mutfak state={state} now={now} onSet={setState} />}
          {panel === 'menu' && <Menu state={state} onSet={setState} />}
          {panel === 'sube' && <Sube state={state} onSet={setState} />}
          {panel === 'harita' && <Harita state={state} now={now} onSet={setState} />}
          {panel === 'ses' && <SesAyarlari />}
          {panel === 'sicil' && <SicilKarti state={state} c={c} onSet={setState} />}
          {panel === 'siralama' && <Siralama state={state} c={c} onSicil={() => setPanel('sicil')} />}
          {panel === 'arsa-arge' && <Arge state={state} isletme="arsa" onSet={setState} />}
          {panel === 'tarla' && <Tarlalar state={state} now={now} onSet={setState} />}
          {panel === 'hayvan' && <Hayvanlar state={state} onSet={setState} />}
          {panel === 'silo' && <Silo state={state} now={now} onSet={setState} />}
          {panel === 'ciftlik-arge' && <Arge state={state} isletme="ciftlik" onSet={setState} />}
          {(panel === 'inbox' || panel === 'takvim') && <Olaylar state={state} channel={panel} now={now} onChoose={onChoose} />}
          {panel === 'telefon' && (
            <>
              <div class="sekmeler" role="tablist">
                <button role="tab" aria-selected={phoneTab === 'dm'} class={phoneTab === 'dm' ? 'secili' : ''} onClick={() => setPhoneTab('dm')}>
                  Mesajlar
                </button>
                <button role="tab" aria-selected={phoneTab === 'sosyal'} class={phoneTab === 'sosyal' ? 'secili' : ''} onClick={() => setPhoneTab('sosyal')}>
                  Kampüs akışı
                </button>
              </div>
              <div key={phoneTab} class={`sekme-icerik ${phoneTab === 'dm' ? 'sekme-soldan' : 'sekme-sagdan'}`}>
                {phoneTab === 'dm' ? <Olaylar state={state} channel="dm" now={now} onChoose={onChoose} /> : <Sosyal state={state} now={now} c={c} onSicil={() => setPanel('sicil')} />}
              </div>
            </>
          )}
        </Panel>
      )}

      {oyun && <Minigame id={oyun} state={state} onBitir={oyunBitti} />}
      {state.golge.sonBaskin && !scene && <BaskinEkrani state={state} onKapat={() => setState(baskinGoruldu)} />}
      {kurulAcik && state.holding.kartlar.length > 0 && !scene && <KurulEkrani state={state} onSec={kurulKarari} onSonra={kurulSonra} />}
      {scene && <SceneModal title={scene.title} stage={chapter.stage} pages={scene.pages} resimler={scene.resimler} onClose={closeScene} />}
      {c.cakisma && <CakismaEkrani c={c} />}
    </main>
  );
}
