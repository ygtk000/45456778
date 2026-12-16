/**
 * Hikâyeli prolog ekranı: sahnenin alt yarısını kaplayan metin kartı. Bölüm kapısı → sayfa sayfa
 * sahneler → seçenekler ya da sınav anı → seçim sonucu ve iz etiketleri → bölüm sonu "Hayat defteri".
 * Durum değişiklikleri motorun saf fonksiyonlarıyla (`src/engine/hikaye.ts`) yapılır.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { BOLUM_SAHNELERI } from '../data/hikaye';
import type { Kademe, Sahne } from '../data/hikaye/tipler';
import { CHAPTERS } from '../data/prolog';
import { formatNumber } from '../engine/format';
import {
  acikSecenekler, aktifSahne, bolumBitir, devam, gecilebilir, gorulduMu, hazirlikVar, hikayeBaslat, prologuGec, secimYap, sinavBitir,
} from '../engine/hikaye';
import type { GameState } from '../engine/state';
import { secenekUyarisi } from '../engine/uyari';
import Decimal from 'break_infinity.js';
import { spriteFor } from './Chibi';
import {
  BOLUM_KAPISI, BolumOzeti, Etiket, KADEME_ADI, basHarfler, portreAnahtari, bolumOzeti, etkiEtiketleri, hayaletIsareti, kisiAdi, kisiUnvani, ruhMood, sahneOzeti,
} from './hikayeYardim';
import { SinavAni, SinavSecimi } from './SinavAni';
import { sizanSoruVar, yokKendiMaddesiVar } from '../engine/sinavAni';
import { useGirisKilidi } from './girisKilidi';
import { yuzStili } from './yuzKirp';
import { efekt } from '../ses';
import { useArtinca } from './sesYardim';

/** Tanıdık portreleri: `src/assets/tanidik/tanidik-<anahtar>.webp`. Görseli olmayan için baş harfler gösterilir. */
const TANIDIK_PORTRE: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/tanidik/tanidik-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>).map(
    ([yol, url]) => [/tanidik-([^/]+)\.webp$/.exec(yol)![1], url],
  ),
);

interface Props {
  state: GameState;
  setState: (f: (s: GameState) => GameState) => void;
  /** Prologda arka plana dokunuş metni ilerletsin diye App'e verilen "ileri" işlevi. */
  ileriRef?: { current: (() => void) | null };
}

/** Seçimden ya da sınavdan hemen sonra gösterilen sonuç. */
interface GeriBildirim {
  baslik?: string;
  sonuc?: string;
  etiketler: Etiket[];
}

/** Açık sınav paneli: sahne değişse de (kademe kaydedilince) panel bu anlık görüntüyle açık kalır. */
interface AcikSinav {
  sahneId: string;
  sinavId: string;
  secim: SinavSecimi;
  disiplin: number;
  hazirlik: boolean;
  bayrak: string[];
  sizan: boolean;
  kendiMaddesi: boolean;
}

export function Hikaye({ state, setState, ileriRef }: Props) {
  const c = CHAPTERS[state.chapter];
  const bolum = c ? BOLUM_SAHNELERI[c.id] : undefined;
  const s = aktifSahne(state);
  const [sayfaKayit, setSayfaKayit] = useState<{ id: string; n: number }>({ id: '', n: 0 });
  const [geri, setGeri] = useState<GeriBildirim | null>(null);
  const [sinav, setSinav] = useState<AcikSinav | null>(null);
  const [ozet, setOzet] = useState<BolumOzeti | null>(null);
  const [gecOnay, setGecOnay] = useState(false);
  /** "Hatırlıyorsun · atla" ile atlanan sahnenin kimliği (kısa özet gösterilir). */
  const [atlanan, setAtlanan] = useState<string | null>(null);

  const sayfalar = s?.sayfalar.length ? s.sayfalar : [''];
  const sayfa = s && sayfaKayit.id === s.id ? Math.min(sayfaKayit.n, sayfalar.length - 1) : 0;
  const son = sayfa >= sayfalar.length - 1;
  const tur = geri ? 'geri' : ozet ? 'ozet' : !s ? 'kapi' : son ? 'sahne-son' : 'sahne';
  const anahtar = `${state.chapter}:${tur}:${s?.id ?? ''}:${gecOnay}`;
  const koru = useGirisKilidi(anahtar);

  // Kart değişince odak ilk eyleme taşınır (klavye ve ekran okuyucu).
  const kok = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (sinav) return;
    const el = kok.current?.querySelector<HTMLElement>('button, [role="button"]');
    el?.focus({ preventScroll: true });
  }, [anahtar, !!sinav]);
  useEffect(() => setGecOnay(false), [state.chapter]);

  const ileri = koru(() => {
    if (s && !son && !geri && !ozet && !sinav) {
      efekt('sayfa');
      setSayfaKayit({ id: s.id, n: sayfa + 1 });
    }
  });
  // Yeni tanıdık: ilişki defterine ilk kez giren kişi.
  useArtinca(Object.keys(state.hikaye.tanidik).length, 'tanidik');
  if (ileriRef) ileriRef.current = ileri;

  if (!c || !bolum) return null;

  const sinavSonucu = (sinavId: string) => (k: Kademe) => setState((st) => sinavBitir(st, k, undefined, sinavId));
  const sinavKapat = (k: Kademe) => {
    setSinav(null);
    setGeri({ baslik: 'Sınav sonucu', sonuc: `Sonuç: ${KADEME_ADI[k]}.`, etiketler: [{ metin: KADEME_ADI[k], yon: k === 'zayif' ? 'eksi' : k === 'parlak' ? 'arti' : 'notr' }] });
  };
  // Sınav paneli kartın dışında durur: kartın clip-path'i sabit konumlu paneli kırpmasın.
  const panel = sinav && (
    <SinavAni key={sinav.sahneId} {...sinav.secim} disiplin={sinav.disiplin} hazirlik={sinav.hazirlik} sizan={sinav.sizan} kendiMaddesi={sinav.kendiMaddesi} bayrak={sinav.bayrak} sinavId={sinav.sinavId} onSonuc={sinavSonucu(sinav.sinavId)} onBitir={sinavKapat} />
  );

  let kart;
  if (geri) kart = <GeriKart kok={kok} g={geri} onDevam={koru(() => setGeri(null))} />;
  else if (ozet) {
    kart = (
      <OzetKart
        kok={kok}
        o={ozet}
        son={state.chapter >= CHAPTERS.length - 1}
        onDevam={koru(() => {
          setOzet(null);
          setState((x) => bolumBitir(x));
        })}
      />
    );
  } else if (!s) {
    const kapi = BOLUM_KAPISI[c.id];
    kart = (
      <section class="hikaye hikaye-kapi" aria-label="Bölüm kapısı" ref={kok}>
        <div class="kapi-ust">
          <small>
            Bölüm {state.chapter + 1} / {CHAPTERS.length}
          </small>
          {kapi && (
            <span>
              {kapi.yer} · {kapi.yil}
            </span>
          )}
        </div>
        <h2 class="kapi-baslik">{c.title}</h2>
        <div class="kapi-cizgi" aria-hidden="true" />
        {gecOnay ? (
          <div class="hikaye-secenekler">
            <p class="gec-onay">Kalan bölümler geçen hayatın seçimleriyle kendiliğinden yaşanır. Bu geri alınamaz.</p>
            <button class="altin-dugme genis" onClick={koru(() => setState((x) => prologuGec(x)))}>
              Evet, geçen hayatın yolundan yaşa
            </button>
            <button class="ikincil-dugme genis" onClick={koru(() => setGecOnay(false))}>
              Vazgeç
            </button>
          </div>
        ) : (
          <div class="hikaye-secenekler">
            <button class="altin-dugme genis" onClick={koru(() => setState((x) => hikayeBaslat(x)))}>
              Başla
            </button>
            {gecilebilir(state) && (
              <button class="ikincil-dugme genis" onClick={koru(() => setGecOnay(true))}>
                Bu hayatı geçen hayatın yolundan yaşa
              </button>
            )}
          </div>
        )}
      </section>
    );
  } else {
    const goruldu = gorulduMu(state, s.id);
    const sec = koru((id: string) => {
      const x = acikSecenekler(state, s).find((o) => o.id === id);
      if (!x) return;
      efekt('secim');
      const etiketler = etkiEtiketleri(x.etki);
      if (x.sonuc || etiketler.length) setGeri({ sonuc: x.sonuc, etiketler });
      setState((st) => secimYap(st, id));
    });
    const sinavAc = koru(() => {
      if (s.sinav) setSinav({ sahneId: s.id, sinavId: s.sinav.id, secim: { tur: s.sinav.tur, parametre: s.sinav.parametre } as SinavSecimi, disiplin: state.hikaye.iz.disiplin, hazirlik: hazirlikVar(state, bolum.bolum, s.sinav.id), sizan: sizanSoruVar(s.sinav.id, state.hikaye.bayrak), bayrak: state.hikaye.bayrak, kendiMaddesi: yokKendiMaddesiVar(s.sinav.id, state.hikaye.bayrak) });
    });
    const metinTus = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      ileri();
    };
    const ozet = sahneOzeti(s);
    kart = (
      <section class="hikaye" aria-label="Hikâye" ref={kok}>
        <KisiSerit s={s} stage={c.stage} bolumId={c.id} goruldu={goruldu} />
        {atlanan === s.id && son && ozet && <p class="hatirla-ozet">Hatırlıyorsun: {ozet}</p>}
        <div
          class="hikaye-metin"
          {...(son ? {} : { role: 'button', tabIndex: 0, 'aria-label': 'Sonraki sayfa', onClick: ileri, onKeyDown: metinTus })}
        >
          <p key={`${s.id}-${sayfa}`}>{sayfalar[sayfa]}</p>
          {sayfalar.length > 1 && (
            <div class="hikaye-sayfa">
              <span class="sayfa-noktalari" aria-hidden="true">
                {sayfalar.map((_, k) => (
                  <span class={k === sayfa ? 'aktif' : ''} />
                ))}
              </span>
              {!son && <small>Dokun</small>}
            </div>
          )}
        </div>
        {!son ? (
          goruldu && (
            <div class="hikaye-secenekler">
              <button
                class="ikincil-dugme genis"
                onClick={koru(() => {
                  setAtlanan(s.id);
                  setSayfaKayit({ id: s.id, n: sayfalar.length - 1 });
                })}
              >
                Hatırlıyorsun · atla
              </button>
            </div>
          )
        ) : (
          <Eylemler state={state} s={s} onSec={sec} onSinav={sinavAc} onDevam={koru(() => setState((x) => devam(x)))} onBitir={koru(() => {
            efekt('fanfar');
            setOzet(bolumOzeti(state, bolum));
          })} />
        )}
      </section>
    );
  }

  return (
    <>
      {kart}
      {panel}
    </>
  );
}

/** Konuşanın portresi ve adı; sahnenin "Yeni" ya da "Hatırlıyorsun" etiketi. */
function KisiSerit({ s, stage, bolumId, goruldu }: { s: Sahne; stage: number; bolumId: string; goruldu: boolean }) {
  const ad = s.kisi ? kisiAdi(s.kisi) : null;
  const unvan = s.kisi ? kisiUnvani(s.kisi) : null;
  const sprite = s.kisi === 'hasan' ? spriteFor(stage, ruhMood(s.ruh)) : s.kisi ? TANIDIK_PORTRE[portreAnahtari(s.kisi, bolumId)] : undefined;
  return (
    <header class="hikaye-kisi">
      {ad ? (
        <>
          <span class="hikaye-portre">
            {sprite ? (
              <span class="yuz-kirp">
                <img src={sprite} style={yuzStili(sprite)} alt="" />
              </span>
            ) : (
              <span class="portre-harf">{basHarfler(ad)}</span>
            )}
          </span>
          <strong>{ad}</strong>
          {unvan && <small class="hikaye-unvan">{unvan}</small>}
        </>
      ) : (
        <strong class="anlatici">Anlatı</strong>
      )}
      <span class={`sahne-etiket ${goruldu ? 'hatirla' : 'yeni'}`}>{goruldu ? 'Hatırlıyorsun' : 'Yeni'}</span>
    </header>
  );
}

function Eylemler({ state, s, onSec, onSinav, onDevam, onBitir }: { state: GameState; s: Sahne; onSec: (id: string) => void; onSinav: () => void; onDevam: () => void; onBitir: () => void }) {
  if (s.cikis) {
    return (
      <div class="hikaye-secenekler">
        <button class="altin-dugme genis" onClick={onBitir}>
          Hayat defteri
        </button>
      </div>
    );
  }
  if (s.sinav) {
    return (
      <div class="hikaye-secenekler">
        <button class="altin-dugme genis sinav-dugme" onClick={onSinav}>
          Sınava gir
        </button>
      </div>
    );
  }
  if (s.secenekler?.length) {
    const hayalet = hayaletIsareti(state, s);
    return (
      <div class="hikaye-secenekler">
        {hayalet && <p class="hayalet-isaret">{hayalet.metin}</p>}
        {acikSecenekler(state, s).map((x) => {
          const uyari = secenekUyarisi(state, x);
          return (
            <button key={x.id} class={`hikaye-secenek ${hayalet?.secenek === x.id ? 'hayaletli' : ''}`} onClick={() => onSec(x.id)}>
              <span>{x.metin}</span>
              {uyari && <small class="secenek-uyari">{uyari}</small>}
            </button>
          );
        })}
      </div>
    );
  }
  return (
    <div class="hikaye-secenekler">
      <button class="altin-dugme genis" onClick={onDevam}>
        Devam
      </button>
    </div>
  );
}

type KokRef = { current: HTMLElement | null };

function GeriKart({ kok, g, onDevam }: { kok: KokRef; g: GeriBildirim; onDevam: () => void }) {
  return (
    <section class="hikaye hikaye-sonuc" aria-label="Sonuç" aria-live="polite" ref={kok}>
      <header class="hikaye-kisi">
        <strong class="anlatici">{g.baslik ?? 'Sonuç'}</strong>
      </header>
      <div class="hikaye-metin" onClick={onDevam}>
        {g.sonuc && <p>{g.sonuc}</p>}
        {g.etiketler.length > 0 && (
          <ul class="iz-etiketler">
            {g.etiketler.map((e) => (
              <li class={`iz-etiket ${e.yon}`}>{e.metin}</li>
            ))}
          </ul>
        )}
      </div>
      <div class="hikaye-secenekler">
        <button class="altin-dugme genis" onClick={onDevam}>
          Devam
        </button>
      </div>
    </section>
  );
}

function OzetKart({ kok, o, son, onDevam }: { kok: KokRef; o: BolumOzeti; son: boolean; onDevam: () => void }) {
  return (
    <section class="hikaye hikaye-ozet" aria-label="Hayat defteri" ref={kok}>
      <header class="hikaye-kisi">
        <strong class="anlatici">Hayat defteri</strong>
        <span class="sahne-etiket tarif">{o.tarif}</span>
      </header>
      <div class="defter">
        <div class="defter-blok">
          <small>Kararlar</small>
          {o.kararlar.length ? (
            <ul>
              {o.kararlar.slice(-4).map((k) => (
                <li key={k.sahne}>{k.metin}</li>
              ))}
            </ul>
          ) : (
            <p>Bu bölüm kendi akışında geçti.</p>
          )}
        </div>
        <div class="defter-satir">
          <div>
            <small>Sınav</small>
            <strong>{o.sinavlar.length ? o.sinavlar.map((x) => KADEME_ADI[x.kademe]).join(' · ') : '—'}</strong>
          </div>
          <div>
            <small>Tanışılanlar</small>
            <strong>{o.tanidiklar.length ? o.tanidiklar.map(kisiAdi).join(', ') : '—'}</strong>
          </div>
          <div>
            <small>Bilgi</small>
            <strong>+{formatNumber(new Decimal(o.bilgi))}</strong>
          </div>
        </div>
      </div>
      <div class="hikaye-secenekler">
        <button class="altin-dugme genis" onClick={onDevam}>
          {son ? 'Rektörlüğe' : 'Sonraki bölüm'}
        </button>
      </div>
    </section>
  );
}
