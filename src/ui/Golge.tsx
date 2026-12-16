/**
 * Gölge hat arayüzü (Aşama 5): Tüccar paneli (işler, aklama, riskli seçenekler ve bağış),
 * kara kasa ve denetim şeridi, baskın ekranı ve vicdanın odaya düşen gölgesi.
 */
import { useEffect, useState } from 'preact/hooks';
import { efekt, useMuzik } from '../ses';
import {
  AKLAMA_YOLLARI, BASKIN, BASKIN_HIKAYESI, INCELEME_SURE, RISKLI, TEKLIF_OMUR, TUCCAR, VICDAN_EN_COK, vicdanAdi,
} from '../data/golge';
import { HAYALET_TIPLERI } from '../data/miras';
import { hayaletBul } from '../engine/bonus';
import { formatDuration } from '../engine/format';
import {
  akla, aklamaKalan, aklamaKapasitesi, aklamaKomisyonu, aklamaYenilenme, bagisBedeli, bagisYap,
  incelemeBitis, riskliAcik, riskliAkis, riskliDegistir, teklifDef, teklifKabul, teklifReddet,
} from '../engine/golge';
import { acikMi, isletmeDef, isletmeGorunur } from '../engine/isletme';
import type { GameState } from '../engine/state';
import { Ikon } from './Ikon';
import { tl } from './Isletme';

const yuzde = (x: number) => `%${Math.round(x * 100)}`;
const sure = (ms: number) => formatDuration(Math.max(0, ms) / 1000);

/** Tüccar: fötr şapkalı, yakası kalkık bir siluet. Yüzü hiç görünmez. */
export function TuccarPortre({ boyut = 56 }: { boyut?: number }) {
  return (
    <svg class="tuccar-portre" width={boyut} height={boyut} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" fill="#0d1d21" />
      <path d="M0 64 C2 50 14 44 32 44 C50 44 62 50 64 64 Z" fill="#1b1410" />
      <path d="M22 46 L32 60 L42 46 L38 44 L32 52 L26 44 Z" fill="#2c211a" />
      <path d="M31 52 L33 52 L34 64 L30 64 Z" fill="#b23a2e" />
      <path d="M22 30 C22 40 26 46 32 46 C38 46 42 40 42 30 Z" fill="#14100d" />
      <path d="M8 27 C14 23 50 23 56 27 C52 30 12 30 8 27 Z" fill="#2a1f18" />
      <path d="M17 26 C17 14 22 9 32 9 C42 9 47 14 47 26 Z" fill="#2a1f18" />
      <path d="M17 22 H47 V26 H17 Z" fill="#ff9f43" opacity=".85" />
      <path d="M26 35 h4 M34 35 h4" stroke="#ff9f43" stroke-width="1.6" stroke-linecap="round" opacity=".9" />
    </svg>
  );
}

/** Denetim göstergesi: 50'de sarı, 80'de kırmızı ve nabız. */
export function DenetimCubuk({ deger }: { deger: number }) {
  const seviye = deger >= 80 ? 'kritik' : deger >= 50 ? 'uyari' : '';
  return (
    <div class={`denetim-cubuk ${seviye}`} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(deger)} aria-label="Denetim">
      <div style={{ width: `${Math.min(100, deger)}%` }} />
      <i style={{ left: '50%' }} />
      <i style={{ left: '80%' }} />
    </div>
  );
}

/** HUD altındaki kara kasa şeridi. Tüccar'la tanışıldıysa görünür; dokununca Tüccar paneli açılır. */
export function GolgeSerit({ state, onClick }: { state: GameState; onClick: () => void }) {
  const g = state.golge;
  const n = g.teklifler.length;
  return (
    <button class={`golge-serit ${g.denetim >= 80 ? 'kritik' : ''}`} onClick={onClick} aria-label="Kara kasa ve denetim">
      <span class="golge-serit-ust">
        <Ikon ad="kasa" boyut={15} />
        <b>{tl(g.kara)}</b>
        {n > 0 && <span class="rozet">{n}</span>}
      </span>
      <DenetimCubuk deger={g.denetim} />
    </button>
  );
}

/** Vicdan karardıkça odaya düşen gölge. */
export function VicdanPerdesi({ vicdan }: { vicdan: number }) {
  if (vicdan > -3) return null;
  const o = Math.min(0.7, (-vicdan - 2) / 25);
  return <div class="vicdan-perde" style={{ opacity: o }} aria-hidden="true" />;
}

type Sekme = 'isler' | 'aklama' | 'riskli';

export function Tuccar({ state, now, onSet }: { state: GameState; now: number; onSet: (s: GameState) => void }) {
  const [sekme, setSekme] = useState<Sekme>('isler');
  useMuzik('golge');
  const g = state.golge;
  const sekmeler: [Sekme, string][] = [
    ['isler', `İşler${g.teklifler.length ? ` ${g.teklifler.length}` : ''}`],
    ['aklama', 'Aklama'],
    ['riskli', 'Riskli'],
  ];
  return (
    <>
      <div class="tuccar-ust">
        <TuccarPortre boyut={64} />
        <div class="tuccar-kasa">
          <small>Kara kasa</small>
          <strong>{tl(g.kara)}</strong>
          <span class={`vicdan vicdan-${vicdanAdi(state.hayat.vicdan).toLowerCase()}`}>
            Vicdan: {vicdanAdi(state.hayat.vicdan)} ({state.hayat.vicdan > 0 ? '+' : ''}
            {state.hayat.vicdan})
          </span>
        </div>
        <div class="tuccar-denetim">
          <small>Denetim</small>
          <strong>{Math.floor(g.denetim)}</strong>
          <DenetimCubuk deger={g.denetim} />
        </div>
      </div>
      {g.itibarBitis > now && (
        <p class="golge-ceza">
          <Ikon ad="kilit" boyut={14} /> Gazete manşeti: işletme geliri {yuzde(BASKIN.itibar)} · {sure(g.itibarBitis - now)} kaldı
        </p>
      )}
      <div class="sekmeler" role="tablist">
        {sekmeler.map(([id, ad]) => (
          <button key={id} role="tab" aria-selected={sekme === id} class={sekme === id ? 'secili' : ''} onClick={() => setSekme(id)}>
            {ad}
          </button>
        ))}
      </div>
      <div key={sekme} class="sekme-icerik sekme-sagdan">
        {sekme === 'isler' && <Isler state={state} now={now} onSet={onSet} />}
        {sekme === 'aklama' && <Aklama state={state} now={now} onSet={onSet} />}
        {sekme === 'riskli' && <Riskli state={state} now={now} onSet={onSet} />}
      </div>
    </>
  );
}

function Isler({ state, now, onSet }: { state: GameState; now: number; onSet: (s: GameState) => void }) {
  const g = state.golge;
  const tlVar = state.tl.toNumber();
  return (
    <>
      {g.teklifler.length === 0 ? (
        <p class="panel-not">
          {TUCCAR} şimdilik aramadı. Sıradaki teklif yaklaşık {sure(g.sonrakiTeklif - now)} sonra.
        </p>
      ) : (
        <ul class="kartlar">
          {g.teklifler.map((t) => {
            const d = teklifDef(t.id)!;
            return (
              <li key={t.uid} class="teklif-kart">
                <div class="teklif-ust">
                  <strong>{d.ad}</strong>
                  <small>{sure(t.gelis + TEKLIF_OMUR * 1000 - now)} geçerli</small>
                </div>
                <p>{d.metin}</p>
                <dl class="teklif-sayilar">
                  <div>
                    <dt>Yatırım</dt>
                    <dd>{tl(t.yatirim)}</dd>
                  </div>
                  <div>
                    <dt>Getiri</dt>
                    <dd>×{String(d.getiri).replace('.', ',')} kara</dd>
                  </div>
                  <div>
                    <dt>Süre</dt>
                    <dd>{formatDuration(d.dakika * 60)}</dd>
                  </div>
                  <div>
                    <dt>Batma</dt>
                    <dd>{yuzde(d.risk)}</dd>
                  </div>
                </dl>
                <div class="teklif-alt">
                  <span class="teklif-bedel">
                    Denetim +{d.denetim} · Vicdan −{d.vicdan}
                  </span>
                  <button class="ikincil-dugme" onClick={() => onSet(teklifReddet(state, t.uid))}>
                    Reddet
                  </button>
                  <button class="fiyat kara-dugme" disabled={tlVar < t.yatirim} onClick={() => onSet(teklifKabul(state, t.uid, Date.now()))}>
                    El sıkış
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {g.isler.length > 0 && (
        <>
          <h3 class="panel-ara">Süren işler</h3>
          <ul class="kartlar">
            {g.isler.map((i) => {
              const d = teklifDef(i.id)!;
              const toplam = d.dakika * 60_000;
              const oran = Math.min(1, 1 - (i.bitis - now) / toplam);
              return (
                <li key={i.uid} class="is-kart">
                  <div class="teklif-ust">
                    <strong>{d.ad}</strong>
                    <small>{sure(i.bitis - now)}</small>
                  </div>
                  <div class="is-ilerleme">
                    <div style={{ width: `${oran * 100}%` }} />
                  </div>
                  <small>
                    {tl(i.yatirim)} yatırıldı · beklenen {tl(i.getiri)} kara
                  </small>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}

function Aklama({ state, now, onSet }: { state: GameState; now: number; onSet: (s: GameState) => void }) {
  const g = state.golge;
  const kap = aklamaKapasitesi(state, now);
  const kalan = aklamaKalan(state, now);
  const yenilenme = aklamaYenilenme(state, now);
  const azami = Math.min(g.kara, kalan);
  return (
    <>
      <dl class="ozet">
        <div>
          <dt>Bu saat aklanabilir</dt>
          <dd>
            {tl(kalan)} / {tl(kap)}
          </dd>
        </div>
        <div>
          <dt>Pencere yenilenir</dt>
          <dd>{yenilenme > 0 ? sure(yenilenme) : 'Şimdi açık'}</dd>
        </div>
      </dl>
      {g.kara <= 0 && <p class="panel-not">Kara kasa boş. Tüccar işleri ve riskli seçenekler kasayı doldurur.</p>}
      <ul class="kartlar">
        {AKLAMA_YOLLARI.map((y) => {
          const acik = acikMi(state, y.isletme);
          const kom = aklamaKomisyonu(state, y);
          return (
            <li key={y.id} class={`aklama-kart ${acik ? '' : 'kilitli'}`}>
              <div class="teklif-ust">
                <strong>
                  <Ikon ad={y.isletme} boyut={16} /> {y.ad}
                </strong>
                <small>Komisyon {yuzde(kom)}</small>
              </div>
              <p>{y.metin}</p>
              {acik && incelemeBitis(state, y.isletme, now) ? (
                <div class="kart-kilit inceleme">
                  <Ikon ad="kilit" boyut={14} /> Müfettiş incelemesi · {formatDuration((incelemeBitis(state, y.isletme, now) - now) / 1000)} kaldı
                </div>
              ) : acik ? (
                <div class="aklama-dugmeler">
                  {[0.25, 0.5, 1].map((p) => {
                    const m = azami * p;
                    return (
                      <button key={p} class="fiyat" disabled={m < 1} onClick={() => onSet(akla(state, y.id, m, Date.now()).state)}>
                        {p === 1 ? 'Tümü' : yuzde(p)}
                        <small>+{tl(m * (1 - kom))}</small>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div class="kart-kilit">
                  <Ikon ad="kilit" boyut={14} /> {isletmeDef(y.isletme).ad} gerekli
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p class="panel-not">Aklanan para temiz TL olur. Her aklama denetimi artırır; kapasitenin tamamı +20'ye kadar.</p>
    </>
  );
}

function Riskli({ state, now, onSet }: { state: GameState; now: number; onSet: (s: GameState) => void }) {
  const v = state.hayat.vicdan;
  const bedel = bagisBedeli(state, now);
  return (
    <>
      <ul class="kartlar">
        {RISKLI.filter((r) => isletmeGorunur(state, r.isletme)).map((r) => {
          const acikIsletme = acikMi(state, r.isletme);
          const acik = riskliAcik(state, r.isletme);
          const akis = riskliAkis({ ...state, golge: { ...state.golge, riskli: { ...state.golge.riskli, [r.isletme]: true } } }, r.isletme, now);
          const gorevli = hayaletBul(state, state.miras.gorev[r.isletme]);
          return (
            <li key={r.isletme} class={`riskli-kart ${acik ? 'acik' : ''} ${acikIsletme ? '' : 'kilitli'}`}>
              <div class="teklif-ust">
                <strong>
                  <Ikon ad={r.isletme} boyut={16} /> {r.ad}
                </strong>
                <small>{isletmeDef(r.isletme).ad}</small>
              </div>
              <p>{r.aciklama}</p>
              {acikIsletme && incelemeBitis(state, r.isletme, now) ? (
                <div class="kart-kilit inceleme">
                  <Ikon ad="kilit" boyut={14} /> Müfettiş incelemesi · {formatDuration((incelemeBitis(state, r.isletme, now) - now) / 1000)} kaldı
                </div>
              ) : acikIsletme ? (
                <div class="teklif-alt">
                  <span class="teklif-bedel">
                    +{tl(akis.kara)}/sn kara · denetim +{(akis.denetim * 3600).toFixed(0)}/sa
                    {r.stat && ` · ${r.stat.ad === 'sevilirlik' ? 'sevilirlik' : 'saygınlık'} −${r.stat.saatlik}/sa`}
                    {!acik && ` · vicdan −${r.vicdan}`}
                    {gorevli?.tip === 'golge' && ` · ${HAYALET_TIPLERI.golge.ad} örtüyor`}
                  </span>
                  <button class={`golge-anahtar ${acik ? 'acik' : ''}`} role="switch" aria-checked={acik} onClick={() => onSet(riskliDegistir(state, r.isletme))}>
                    <i />
                  </button>
                </div>
              ) : (
                <div class="kart-kilit">
                  <Ikon ad="kilit" boyut={14} /> Önce işletmeyi aç
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <h3 class="panel-ara">Vicdan</h3>
      <div class="bagis">
        <div>
          <strong>Burs fonuna bağış</strong>
          <span>Temiz paradan, isimsiz. Vicdan +1, sevilirlik +2. Her bağış bir öncekinden pahalı.</span>
        </div>
        <button class="fiyat" disabled={v >= VICDAN_EN_COK || state.tl.toNumber() < bedel} onClick={() => onSet(bagisYap(state, Date.now()))}>
          <Ikon ad="tl" boyut={15} /> {tl(bedel)}
        </button>
      </div>
    </>
  );
}

/** Baskın ekranı: el konan para, cezalar ve kilitlenen hayalet. */
export function BaskinEkrani({ state, onKapat }: { state: GameState; onKapat: () => void }) {
  const b = state.golge.sonBaskin;
  useMuzik(b ? 'golge' : null);
  useEffect(() => {
    if (b) efekt('denetim');
  }, [!!b]);
  if (!b) return null;
  const h = hayaletBul(state, b.hayalet);
  return (
    <div class="modal baskin-modal" role="dialog" aria-modal="true" aria-label="Baskın">
      <div class="baskin">
        <div class="baskin-serit">MÜFETTİŞ · MÜFETTİŞ · MÜFETTİŞ · MÜFETTİŞ</div>
        <h2>Baskın</h2>
        {BASKIN_HIKAYESI.map((p) => (
          <p key={p}>{p}</p>
        ))}
        <ul class="baskin-liste">
          <li>
            <b>{tl(b.elKonan)}</b> kara paraya el konuldu
          </li>
          <li>
            İşletme geliri {formatDuration(BASKIN.itibarSure)} boyunca {yuzde(BASKIN.itibar)}
          </li>
          <li>
            Sevilirlik ve saygınlık −{BASKIN.stat}, vicdan −{BASKIN.vicdan}
          </li>
          <li>Bütün riskli seçenekler kapandı</li>
          {b.inceleme && (
            <li>
              {isletmeDef(b.inceleme).ad} {formatDuration(INCELEME_SURE)} müfettiş incelemesinde: aklama ve riskli seçenek kapalı
            </li>
          )}
          {h && (
            <li>
              {HAYALET_TIPLERI[h.tip].ad} hayaleti {formatDuration(BASKIN.hayaletSure)} ifade veriyor
            </li>
          )}
        </ul>
        <button class="altin-dugme genis" onClick={onKapat}>
          Avukatı ara
        </button>
      </div>
    </div>
  );
}
