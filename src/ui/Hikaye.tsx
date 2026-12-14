/**
 * Hikâyeli prolog ekranı: sahnenin alt yarısını kaplayan metin kartı. Bölüm kapısı → sayfa sayfa
 * sahneler → seçenekler ya da sınav anı → seçim sonucu ve iz etiketleri → bölüm sonu "Hayat defteri".
 * Durum değişiklikleri motorun saf fonksiyonlarıyla (`src/engine/hikaye.ts`) yapılır.
 */
import { useEffect, useState } from 'preact/hooks';
import { BOLUM_SAHNELERI } from '../data/hikaye';
import type { Kademe, Sahne } from '../data/hikaye/tipler';
import { CHAPTERS } from '../data/prolog';
import { formatNumber } from '../engine/format';
import {
  acikSecenekler, aktifSahne, bolumBitir, devam, gecilebilir, gorulduMu, hikayeBaslat, prologuGec, secimYap, sinavBitir,
} from '../engine/hikaye';
import type { GameState } from '../engine/state';
import { secenekUyarisi } from '../engine/uyari';
import Decimal from 'break_infinity.js';
import { spriteFor } from './Chibi';
import {
  BOLUM_KAPISI, BolumOzeti, Etiket, KADEME_ADI, basHarfler, bolumOzeti, etkiEtiketleri, hayaletIsareti, kisiAdi,
} from './hikayeYardim';
import { SinavAni } from './SinavAni';
import { yuzStili } from './yuzKirp';

interface Props {
  state: GameState;
  setState: (f: (s: GameState) => GameState) => void;
}

/** Seçimden ya da sınavdan hemen sonra gösterilen sonuç. */
interface GeriBildirim {
  baslik?: string;
  sonuc?: string;
  etiketler: Etiket[];
}

export function Hikaye({ state, setState }: Props) {
  const c = CHAPTERS[state.chapter];
  const bolum = c ? BOLUM_SAHNELERI[c.id] : undefined;
  const s = aktifSahne(state);
  const [sayfaKayit, setSayfaKayit] = useState<{ id: string; n: number }>({ id: '', n: 0 });
  const [geri, setGeri] = useState<GeriBildirim | null>(null);
  const [sinav, setSinav] = useState(false);
  const [ozet, setOzet] = useState<BolumOzeti | null>(null);

  useEffect(() => {
    setSinav(false);
  }, [s?.id, state.chapter]);

  if (!c || !bolum) return null;

  if (geri) return <GeriKart g={geri} onDevam={() => setGeri(null)} />;

  if (ozet) {
    return (
      <OzetKart
        o={ozet}
        son={state.chapter >= CHAPTERS.length - 1}
        onDevam={() => {
          setOzet(null);
          setState((x) => bolumBitir(x));
        }}
      />
    );
  }

  if (!s) {
    const kapi = BOLUM_KAPISI[c.id];
    return (
      <section class="hikaye hikaye-kapi" aria-label="Bölüm kapısı">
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
        <div class="hikaye-secenekler">
          <button class="altin-dugme genis" onClick={() => setState((x) => hikayeBaslat(x))}>
            Başla
          </button>
          {gecilebilir(state) && (
            <button class="ikincil-dugme genis" onClick={() => setState((x) => prologuGec(x))}>
              Bu hayatı geçen hayatın yolundan yaşa
            </button>
          )}
        </div>
      </section>
    );
  }

  const sayfalar = s.sayfalar.length ? s.sayfalar : [''];
  const sayfa = sayfaKayit.id === s.id ? Math.min(sayfaKayit.n, sayfalar.length - 1) : 0;
  const setSayfa = (n: number) => setSayfaKayit({ id: s.id, n });
  const son = sayfa >= sayfalar.length - 1;
  const goruldu = gorulduMu(state, s.id);
  const ileri = () => {
    if (!son) setSayfa(sayfa + 1);
  };

  const sec = (id: string) => {
    const x = acikSecenekler(state, s).find((o) => o.id === id);
    if (!x) return;
    const etiketler = etkiEtiketleri(x.etki);
    if (x.sonuc || etiketler.length) setGeri({ sonuc: x.sonuc, etiketler });
    setState((st) => secimYap(st, id));
  };

  const sinavSonu = (k: Kademe) => {
    setSinav(false);
    setGeri({ baslik: 'Sınav sonucu', sonuc: `Sonuç: ${KADEME_ADI[k]}.`, etiketler: [{ metin: KADEME_ADI[k], yon: k === 'zayif' ? 'eksi' : k === 'parlak' ? 'arti' : 'notr' }] });
    setState((st) => sinavBitir(st, k));
  };

  // Sınav paneli kartın dışında durur: kartın clip-path'i sabit konumlu paneli kırpmasın.
  return (
    <>
    <section class="hikaye" aria-label="Hikâye">
      <KisiSerit s={s} stage={c.stage} goruldu={goruldu} />
      <div class="hikaye-metin" role="button" tabIndex={0} aria-label={son ? 'Metin' : 'Sonraki sayfa'} onClick={ileri} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && ileri()}>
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
            <button class="ikincil-dugme genis" onClick={() => setSayfa(sayfalar.length - 1)}>
              Hatırlıyorsun · atla
            </button>
          </div>
        )
      ) : (
        <Eylemler state={state} s={s} onSec={sec} onSinav={() => setSinav(true)} onDevam={() => setState((x) => devam(x))} onBitir={() => setOzet(bolumOzeti(state, bolum))} />
      )}
    </section>
    {sinav && s.sinav && <SinavAni key={s.id} tur={s.sinav.tur} parametre={s.sinav.parametre} disiplin={state.hikaye.iz.disiplin} onBitir={sinavSonu} />}
    </>
  );
}

/** Konuşanın portresi ve adı; sahnenin "Yeni" ya da "Hatırlıyorsun" etiketi. */
function KisiSerit({ s, stage, goruldu }: { s: Sahne; stage: number; goruldu: boolean }) {
  const ad = s.kisi ? kisiAdi(s.kisi) : null;
  const sprite = s.kisi === 'hasan' ? spriteFor(stage, 'mutlu') : undefined;
  return (
    <header class="hikaye-kisi">
      {ad ? (
        <>
          <span class="portre">
            {sprite ? (
              <span class="yuz-kirp">
                <img src={sprite} style={yuzStili(sprite)} alt="" />
              </span>
            ) : (
              <span class="portre-harf">{basHarfler(ad)}</span>
            )}
          </span>
          <strong>{ad}</strong>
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

function GeriKart({ g, onDevam }: { g: GeriBildirim; onDevam: () => void }) {
  return (
    <section class="hikaye hikaye-sonuc" aria-label="Sonuç" aria-live="polite">
      <header class="hikaye-kisi">
        <strong class="anlatici">{g.baslik ?? 'Sonuç'}</strong>
      </header>
      <div class="hikaye-metin" role="button" tabIndex={0} onClick={onDevam}>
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

function OzetKart({ o, son, onDevam }: { o: BolumOzeti; son: boolean; onDevam: () => void }) {
  return (
    <section class="hikaye hikaye-ozet" aria-label="Hayat defteri">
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
