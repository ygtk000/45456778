/**
 * İşletme panelleri (Aşama 3): portföy, kantin (mutfak, menü, şube), arsa (harita, Ar-Ge),
 * çiftlik (tarla, hayvan, silo, Ar-Ge) ve minigame kartları. Kartlar Gelişim panelindeki dükkân
 * kartlarıyla aynı dili kullanır: parşömen kart, sağda tok altın fiyat düğmesi.
 */
import Decimal from 'break_infinity.js';
import type { ComponentChildren } from 'preact';
import {
  AGILLAR, BINALAR, EKINLER, ISLETMELER, ISTASYONLAR, IsletmeId, MAHALLELER, MEVSIM_ADI, MINIGAMES, MahalleId,
  MinigameDef, PARSEL_SAYISI, TARIFLER, URUNLER, UrunId, kantinDalgasi,
} from '../data/isletme';
import {
  agilKapasitesi, agilSeviyeBedeli, agilYukselt, buyumeSuresi, ek, ekilebilir, hasatVerimi, hayvanAl,
  hayvanBedeli, siloDolu, siloKapasitesi, tarlaAl, tarlaBedeli, tarlaSeviyeBedeli, tarlaYukselt, tekrarDegistir, satisFiyati, urunFiyati, urunSat,
} from '../engine/ciftlik';
import {
  arsaKiraSaniye, bina, binaBedeli, binaYap, gelisimBedeli, gelisimSeviyesi, insaatSuresi, kasaKapasitesi, mahalle,
  mahalleGelistir, parselAl, parselBul, parselDegeri, parselKarli, parselKira, parselSat, satisDegeri,
} from '../engine/arsa';
import { formatDuration, formatNumber } from '../engine/format';
import {
  acikMi, acilabilir, argeAl, argeAlinabilir, argeBedeli, argeVar, ihaleBedeli, isletmeDef, isletmeGorunur, sartTamam, satinAlmaBedeli, sermaye, tlVar,
  tumArge,
} from '../engine/isletme';
import {
  istasyonBedel, istasyonKapasite, istasyonYukselt, kantinHizi, kuyrukSiniri, menuDegistir, menuKapasitesi,
  musteriGelisi, porsiyon, porsiyonKari, sonrakiEsik, subeAc, subeAcilabilir, subeBedeli, subeIcinTicari, tamamlanmisTicari, tarifAcik, tedarikDegistir,
} from '../engine/kantin';
import { katmanAcik, minigameDurumu } from '../engine/minigame';
import { PENCERE_CARPANI, TARLA_SEVIYE_EN_FAZLA } from '../data/isletme';
import { etkinlikDef, haftaBitisi, haftaNo, haftaninEtkinligi } from '../engine/kampus';
import { isRector } from '../engine/game';
import { isletmeGeliri } from '../engine/gelir';
import type { GameState } from '../engine/state';
import { mevsim, mevsimKalan, piyasa, piyasaYukseliyor, saatDakika } from '../engine/zaman';
import { Resim } from './Resim';
import { Ikon } from './Ikon';
import { AlimSecici, TopluDugme } from './TopluDugme';

type Set = (s: GameState) => void;

const STAT_ADI = { sevilirlik: 'Sevilirlik', sayginlik: 'Saygınlık' } as const;

export function tl(n: number): string {
  return `${formatNumber(new Decimal(Math.max(0, n)))} TL`;
}

export function bilgi(n: number): string {
  return formatNumber(new Decimal(n));
}

export function saatYaz(ms: number): string {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** Sağda fiyat düğmesi olan kart; düğme yoksa sağda durum yazısı. */
export function Kart({ baslik, adet, aciklama, etki, children, kilitli, vurgu, resim }: {
  baslik: string;
  adet?: string;
  aciklama?: ComponentChildren;
  etki?: ComponentChildren;
  children?: ComponentChildren;
  kilitli?: boolean;
  vurgu?: boolean;
  /** Yükseltme resminin anahtarı (`Resim`). */
  resim?: string;
}) {
  return (
    <li class={`kart ${kilitli ? 'kilitli' : ''} ${vurgu ? 'kart-vurgu' : ''}`}>
      {resim && <Resim ad={resim} />}
      <div class="kart-ust">
        <strong>{baslik}</strong>
        {adet && <span class="kart-adet">{adet}</span>}
      </div>
      {aciklama && <p class="kart-aciklama">{aciklama}</p>}
      {etki && <div class="kart-etki etki-auto">{etki}</div>}
      {children}
    </li>
  );
}

export function TlDugme({ bedel, state, onClick, yazi }: { bedel: number; state: GameState; onClick: () => void; yazi?: string }) {
  return (
    <button class="fiyat" disabled={!tlVar(state, bedel)} onClick={onClick}>
      <Ikon ad="tl" boyut={16} /> {yazi ?? tl(bedel)}
    </button>
  );
}

export function BilgiDugme({ bedel, ok, onClick }: { bedel: number; ok: boolean; onClick: () => void }) {
  return (
    <button class="fiyat" disabled={!ok} onClick={onClick}>
      <Ikon ad="bilgi" boyut={16} /> {bilgi(bedel)}
    </button>
  );
}

export function Ozet({ satirlar }: { satirlar: [string, ComponentChildren][] }) {
  return (
    <dl class="ozet">
      {satirlar.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Baslik({ children }: { children: ComponentChildren }) {
  return <h3 class="panel-ara">{children}</h3>;
}

/* ---------------------------------------------------------------- Portföy */

export function gelirSaniye(state: GameState, id: IsletmeId, now: number): number {
  return isletmeGeliri(state, id, now);
}

export function Portfoy({ state, now, onAc, onGit }: { state: GameState; now: number; onAc: (id: IsletmeId) => void; onGit: (id: IsletmeId) => void }) {
  const toplam = ISLETMELER.reduce((t, i) => t + (acikMi(state, i.id) ? gelirSaniye(state, i.id, now) : 0), 0);
  return (
    <>
      <Ozet
        satirlar={[
          ['Kasa', tl(state.tl.toNumber())],
          ['Toplam gelir', `${tl(toplam)}/sn`],
        ]}
      />
      <ul class="kartlar">
        {ISLETMELER.filter((d) => isletmeGorunur(state, d.id)).map((d) => {
          const acik = acikMi(state, d.id);
          if (acik) {
            return (
              <Kart key={d.id} resim={`isletme-${d.id}`} baslik={d.ad} adet="Açık" aciklama={d.giris[1]} etki={`${tl(gelirSaniye(state, d.id, now))}/sn`}>
                <button class="fiyat" onClick={() => onGit(d.id)}>
                  Git
                </button>
              </Kart>
            );
          }
          const sart = sartTamam(state, d);
          return (
            <Kart key={d.id} resim={`isletme-${d.id}`} baslik={d.ihale} aciklama={`${d.ad} için açılış. Başlangıç sermayesi ${tl(sermaye(state, d.id))}.`} kilitli={!sart}>
              {!sart && d.sart ? (
                <div class="kart-kilit">
                  <Ikon ad="kilit" boyut={16} /> {STAT_ADI[d.sart.stat]} en az {d.sart.min}
                </div>
              ) : d.holding ? (
                <button class="fiyat" disabled={!acilabilir(state, d.id)} onClick={() => onAc(d.id)}>
                  <Ikon ad="tl" boyut={16} /> {tl(satinAlmaBedeli(state, d.id))}
                </button>
              ) : (
                <BilgiDugme bedel={ihaleBedeli(state, d.id)} ok={acilabilir(state, d.id)} onClick={() => onAc(d.id)} />
              )}
            </Kart>
          );
        })}
      </ul>
    </>
  );
}

/* ---------------------------------------------------------------- Ar-Ge */

export function Arge({ state, isletme, onSet, tarifler = false }: { state: GameState; isletme: IsletmeId; onSet: Set; tarifler?: boolean }) {
  const list = tumArge().filter((a) => a.isletme === isletme && (tarifler || !a.id.startsWith('tarif-')));
  return (
    <ul class="kartlar">
      {list.map((a) => {
        const var_ = argeVar(state, a.id);
        const onceYok = a.once && !argeVar(state, a.once);
        return (
          <Kart key={a.id} resim={a.id.startsWith('tarif-') ? a.id : `arge-${a.id}`} baslik={a.ad} adet={var_ ? 'Alındı' : undefined} aciklama={a.aciklama} kilitli={!!onceYok}>
            {var_ ? null : onceYok ? (
              <div class="kart-kilit">
                <Ikon ad="kilit" boyut={16} /> Önce: {tumArge().find((x) => x.id === a.once)?.ad}
              </div>
            ) : (
              <BilgiDugme bedel={argeBedeli(state, a.bedel)} ok={argeAlinabilir(state, a)} onClick={() => onSet(argeAl(state, a.id))} />
            )}
          </Kart>
        );
      })}
    </ul>
  );
}

/* ---------------------------------------------------------------- Kantin */

export function Mutfak({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const k = state.isletme.kantin;
  const { hiz, darbogaz } = kantinHizi(k);
  const [s, d] = saatDakika(now);
  const dalga = kantinDalgasi(s, d);
  return (
    <>
      <AlimSecici />
      <Ozet
        satirlar={[
          ['Saat', `${dalga.ad} ×${dalga.carpan}`],
          ['Gelen müşteri', `${formatNumber(new Decimal(musteriGelisi(state, now) * 60))}/dk`],
          ['Servis hızı', `${formatNumber(new Decimal(hiz * 60))}/dk`],
          ['Kuyruk', `${Math.floor(k.kuyruk)} / ${Math.floor(kuyrukSiniri(state))}`],
          ['Porsiyon kârı', tl(porsiyonKari(state))],
          ['Kaçan müşteri', formatNumber(new Decimal(k.kayip))],
        ]}
      />
      <ul class="kartlar">
        {ISTASYONLAR.map((i) => {
          const sv = k.istasyon[i.id];
          const esik = sonrakiEsik(sv);
          return (
            <Kart
              key={i.id}
              resim={`istasyon-${i.id}`}
              baslik={i.ad}
              adet={`Sv ${sv}`}
              vurgu={i.id === darbogaz}
              aciklama={i.id === darbogaz ? 'Darboğaz: kantin bu istasyonun hızında çalışıyor.' : i.aciklama}
              etki={`${formatNumber(new Decimal(istasyonKapasite(i, sv) * 60))} porsiyon/dk${esik ? ` · ${esik}. seviyede ×2` : ''}`}
            >
              <TopluDugme state={state} onSet={onSet} birim="tl" adim={(x) => istasyonYukselt(x, i.id)} bedel={(x) => istasyonBedel(i, x.isletme.kantin.istasyon[i.id])} />
            </Kart>
          );
        })}
      </ul>
    </>
  );
}

export function Menu({ state, onSet }: { state: GameState; onSet: Set }) {
  const k = state.isletme.kantin;
  const kap = menuKapasitesi(state);
  const ciftlik = acikMi(state, 'ciftlik');
  return (
    <>
      <Ozet
        satirlar={[
          ['Menü', `${k.menu.length} / ${kap} yemek`],
          ['Ortalama kâr', tl(porsiyonKari(state))],
          ['Popülerlik', `×${porsiyon(k).populerlik.toFixed(2).replace('.', ',')}`],
        ]}
      />
      {ciftlik && (
        <button class={`anahtar ${k.tedarik ? 'acik' : ''}`} onClick={() => onSet(tedarikDegistir(state))}>
          <span class="anahtar-tus" />
          Çiftlikten tedarik {k.tedarik ? 'açık' : 'kapalı'}
        </button>
      )}
      <ul class="kartlar">
        {TARIFLER.map((t) => {
          const acik = tarifAcik(state, t);
          const menude = k.menu.includes(t.id);
          const oran = k.tedarikOrani[t.id] ?? 0;
          const urun = t.urunler.map((u) => URUNLER[u].ad).join(', ');
          return (
            <Kart
              key={t.id}
              resim={`tarif-${t.id}`}
              baslik={t.ad}
              adet={menude ? 'Menüde' : undefined}
              vurgu={menude}
              aciklama={`${tl(t.fiyat)} · maliyet ${tl(t.maliyet)} · popülerlik ×${String(t.populerlik).replace('.', ',')}`}
              etki={urun ? `Çiftlikten: ${urun}${menude && ciftlik ? ` (%${Math.round(oran * 100)})` : ''}` : 'Dışarıdan alınır'}
            >
              {!acik ? (
                <BilgiDugme bedel={argeBedeli(state, t.arge)} ok={state.bilgi.gte(argeBedeli(state, t.arge))} onClick={() => onSet(argeAl(state, `tarif-${t.id}`))} />
              ) : (
                <button
                  class="fiyat"
                  disabled={menude ? k.menu.length <= 1 : k.menu.length >= kap}
                  onClick={() => onSet(menuDegistir(state, t.id))}
                >
                  {menude ? 'Çıkar' : 'Ekle'}
                </button>
              )}
            </Kart>
          );
        })}
      </ul>
      <Baslik>Menü genişletme</Baslik>
      <Arge state={state} isletme="kantin" onSet={onSet} />
    </>
  );
}

export function Sube({ state, onSet }: { state: GameState; onSet: Set }) {
  const k = state.isletme.kantin;
  const gereken = subeIcinTicari(k);
  const olan = tamamlanmisTicari(state);
  const yer = olan >= gereken;
  return (
    <>
      <AlimSecici />
      <Ozet
        satirlar={[
          ['Şube', `${k.sube}`],
          ['Çarpan', `×${1 + k.sube} müşteri ve kapasite`],
          ['Ticari bina', `${olan}`],
        ]}
      />
      <ul class="kartlar">
        <Kart
          resim="tesis-sube"
          baslik={`${k.sube + 1}. şube`}
          aciklama={gereken === 0 ? 'İlk şube kampüsün öbür ucuna. Yer hazır.' : `Bu şube için arsada ${gereken} tamamlanmış ticari bina gerekir.`}
          etki={`×${k.sube + 2} müşteri ve kapasite`}
          kilitli={!yer}
        >
          {yer ? (
            <TopluDugme state={state} onSet={onSet} birim="tl" adim={subeAc} bedel={(x) => subeBedeli(x.isletme.kantin)} />
          ) : (
            <div class="kart-kilit">
              <Ikon ad="kilit" boyut={16} /> {acikMi(state, 'arsa') ? `${gereken - olan} ticari bina daha` : 'Arsa işletmesi gerekir'}
            </div>
          )}
        </Kart>
      </ul>
      {subeAcilabilir(state) && <p class="panel-not">Şube açmaya hazırsın.</p>}
    </>
  );
}

/* ---------------------------------------------------------------- Arsa */

export function Harita({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const a = state.isletme.arsa;
  const kap = kasaKapasitesi(state, now);
  return (
    <>
      <AlimSecici />
      <Ozet
        satirlar={[
          ['Kira', `${tl(arsaKiraSaniye(state, now))}/sn`],
          ['Kira kasası', argeVar(state, 'e-tahsilat') ? 'E-tahsilat' : `${tl(a.kasa)} / ${tl(kap)}`],
          ['Parsel', `${a.parseller.length}`],
        ]}
      />
      {MAHALLELER.map((m) => {
        const endeks = piyasa(m, now);
        const yukari = piyasaYukseliyor(m, now);
        const gs = gelisimSeviyesi(state, m.id);
        return (
          <section key={m.id} class="mahalle">
            <Resim ad={`mahalle-${m.id}`} />
            <header class="mahalle-ust">
              <strong>{m.ad}</strong>
              {m.kampus && <span class="kart-adet">Kampüs</span>}
              <span class={`piyasa ${yukari ? 'yukari' : 'asagi'}`}>
                {yukari ? '▲' : '▼'} {Math.round(endeks * 100)}
              </span>
            </header>
            <div class="parseller">
              {Array.from({ length: PARSEL_SAYISI }, (_, slot) => (
                <ParselKart key={slot} state={state} now={now} id={m.id} slot={slot} onSet={onSet} />
              ))}
            </div>
            <div class="mahalle-alt">
              <span>
                Gelişim Sv {gs} · kira +%{gs * 15}
                {m.kampus ? ' · statlar' : ''}
              </span>
              <TopluDugme state={state} onSet={onSet} birim="tl" adim={(x) => mahalleGelistir(x, m.id)} bedel={(x) => gelisimBedeli(x, m.id)} />
            </div>
          </section>
        );
      })}
    </>
  );
}

function ParselKart({ state, now, id, slot, onSet }: { state: GameState; now: number; id: MahalleId; slot: number; onSet: Set }) {
  const p = parselBul(state, id, slot);
  const m = mahalle(id);
  if (!p) {
    const deger = parselDegeri(state, id, now);
    return (
      <div class="parsel parsel-bos">
        <span class="parsel-ad">Boş parsel</span>
        <TlDugme bedel={deger} state={state} onClick={() => onSet(parselAl(state, id, slot, now))} />
      </div>
    );
  }
  if (!p.bina) {
    return (
      <div class="parsel parsel-arsa">
        <span class="parsel-ad">Arsan</span>
        <div class="bina-sec">
          {BINALAR.map((b) => (
            <button
              key={b.id}
              class="mini-dugme"
              disabled={!tlVar(state, binaBedeli(b, m))}
              title={`${b.aciklama} ${formatDuration(insaatSuresi(b, m) / 1000)}`}
              onClick={() => onSet(binaYap(state, id, slot, b.id, now))}
            >
              {b.ad}
              <small>{tl(binaBedeli(b, m))}</small>
            </button>
          ))}
        </div>
        <button class="mini-dugme sat" onClick={() => onSet(parselSat(state, id, slot, now))}>
          Sat <small>{tl(satisDegeri(state, p, now))}</small>
        </button>
      </div>
    );
  }
  const b = bina(p.bina);
  if (p.insaatBitis !== undefined) {
    const toplam = insaatSuresi(b, m);
    const oran = 1 - Math.max(0, p.insaatBitis - now) / toplam;
    return (
      <div class="parsel parsel-insaat">
        <span class="parsel-ad">{b.ad}</span>
        <div class="ilerleme">
          <div style={{ width: `${oran * 100}%` }} />
        </div>
        <small>İnşaat: {formatDuration(Math.max(0, p.insaatBitis - now) / 1000)}</small>
      </div>
    );
  }
  return (
    <div class="parsel parsel-bina">
      <span class="parsel-ad">{b.ad}</span>
      <small>{tl(parselKira(state, p, now))}/sn</small>
      <button
        class={`mini-dugme sat${parselKarli(state, p, now) ? ' karli' : ''}`}
        title={p.alis !== undefined ? `Ödenen: ${tl(p.alis)}. Kârlı satış Kampüs Ekonomisi döneminde puan getirir.` : undefined}
        onClick={() => onSet(parselSat(state, id, slot, now))}
      >
        {parselKarli(state, p, now) && p.alis !== undefined ? 'Kârla sat' : 'Sat'} <small>{tl(satisDegeri(state, p, now))}</small>
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------- Çiftlik */

export function Tarlalar({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const c = state.isletme.ciftlik;
  const mv = mevsim(now);
  return (
    <>
      <AlimSecici />
      <Ozet
        satirlar={[
          ['Mevsim', `${MEVSIM_ADI[mv]} · ${formatDuration(mevsimKalan(now) / 1000)} kaldı`],
          ['Tarla', `${c.tarlalar.length} / 12`],
          ['Silo', `${formatNumber(new Decimal(siloDolu(state)))} / ${formatNumber(new Decimal(siloKapasitesi(state)))}`],
        ]}
      />
      <ul class="kartlar">
        {c.tarlalar.map((t, i) => {
          const e = t.ekin ? EKINLER.find((x) => x.id === t.ekin)! : undefined;
          const kalan = t.hazir !== undefined ? Math.max(0, t.hazir - now) : 0;
          const oran = e ? 1 - kalan / buyumeSuresi(state, e) : 0;
          return (
            <li key={i} class={`kart tarla-kart ${e && kalan === 0 ? 'kart-vurgu' : ''}`}>
              <Resim ad={e ? `urun-${e.id}` : 'tesis-tarla'} />
              <div class="kart-ust">
                <strong>{i + 1}. tarla</strong>
                <span class="kart-adet">Sv {t.seviye}</span>
                {e && <span class="tarla-ekin">{URUNLER[e.id].ad}</span>}
              </div>
              {e ? (
                <div class="tarla-durum">
                  <div class="ilerleme">
                    <div style={{ width: `${Math.min(1, oran) * 100}%` }} />
                  </div>
                  <small>{kalan === 0 ? `Hasada hazır: ${hasatVerimi(state, e, t)} birim` : formatDuration(kalan / 1000)}</small>
                  <button class={`anahtar kucuk ${t.tekrar ? 'acik' : ''}`} onClick={() => onSet(tekrarDegistir(state, i))}>
                    <span class="anahtar-tus" />
                    Yeniden ek
                  </button>
                </div>
              ) : (
                <div class="ekin-sec">
                  {EKINLER.map((x) => (
                    <button key={x.id} class="mini-dugme" disabled={!ekilebilir(state, x, now)} onClick={() => onSet(ek(state, i, x.id, now))}>
                      {URUNLER[x.id].ad}
                      <small>{x.dakika} dk</small>
                    </button>
                  ))}
                </div>
              )}
              {t.seviye < TARLA_SEVIYE_EN_FAZLA ? (
                <TopluDugme state={state} onSet={onSet} birim="tl" onek="Sv+" adim={(x) => tarlaYukselt(x, i)} bedel={(x) => tarlaSeviyeBedeli(x.isletme.ciftlik.tarlalar[i])} />
              ) : (
                <small class="tavan">Sv {t.seviye} (en yüksek)</small>
              )}
            </li>
          );
        })}
        {c.tarlalar.length < 12 && (
          <Kart resim="tesis-tarla" baslik="Yeni tarla" aciklama="Komşu tarla satılık. Toprak iyi, komşu da iyi.">
            <TopluDugme state={state} onSet={onSet} birim="tl" adim={tarlaAl} bedel={tarlaBedeli} />
          </Kart>
        )}
      </ul>
    </>
  );
}

export function Hayvanlar({ state, onSet }: { state: GameState; onSet: Set }) {
  const c = state.isletme.ciftlik;
  return (
    <>
      <AlimSecici />
      {c.ac && <p class="panel-uyari">Hayvanlar aç: siloda buğday ya da mısır, kasada da yem parası yok. Üretim durdu.</p>}
      <ul class="kartlar">
        {AGILLAR.map((a) => {
          const g = c.agil[a.id];
          const kap = agilKapasitesi(state, a.id);
          const dolu = g.hayvan >= kap;
          return (
            <li key={a.id} class="kart agil-kart">
              <Resim ad={`agil-${a.id}`} />
              <div class="kart-ust">
                <strong>{a.ad}</strong>
                <span class="kart-adet">Sv {g.seviye}</span>
              </div>
              <p class="kart-aciklama">
                {a.hayvan}: {g.hayvan} / {kap} · her {a.saniye} sn'de bir {URUNLER[a.urun].ad.toLowerCase()} · dakikada {String(a.yem).replace('.', ',')} yem
              </p>
              <div class="agil-dugmeler">
                <button class="fiyat" disabled={dolu || !tlVar(state, hayvanBedeli(state, a.id))} onClick={() => onSet(hayvanAl(state, a.id))}>
                  <Ikon ad="tl" boyut={16} /> {dolu ? 'Yer yok' : `${a.hayvan} ${tl(hayvanBedeli(state, a.id))}`}
                </button>
                <TopluDugme state={state} onSet={onSet} birim="tl" onek="Genişlet" adim={(x) => agilYukselt(x, a.id)} bedel={(x) => agilSeviyeBedeli(x, a.id)} />
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function Silo({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const silo = state.isletme.ciftlik.silo;
  const urunler = (Object.keys(URUNLER) as UrunId[]).filter((u) => (silo[u] ?? 0) >= 1);
  return (
    <>
      <Ozet
        satirlar={[
          ['Doluluk', `${formatNumber(new Decimal(siloDolu(state)))} / ${formatNumber(new Decimal(siloKapasitesi(state)))}`],
          ['Kantine tedarik', acikMi(state, 'kantin') ? (state.isletme.kantin.tedarik ? 'Açık' : 'Kapalı') : 'Kantin yok'],
        ]}
      />
      {urunler.length === 0 && <p class="panel-not">Silo boş. Hasat zamanı gelince dolar.</p>}
      <ul class="kartlar">
        {urunler.map((u) => {
          const n = Math.floor(silo[u] ?? 0);
          const f = satisFiyati(state, u, now);
          return (
            <Kart key={u} resim={`urun-${u}`} baslik={URUNLER[u].ad} adet={formatNumber(new Decimal(n))} aciklama={`Pazar: ${f.toFixed(2).replace('.', ',')} TL/birim${urunFiyati(u, now) > URUNLER[u].fiyat ? ' (mevsim dışı, pahalı)' : ''}`}>
              <div class="sat-dugmeler">
                <button class="fiyat" onClick={() => onSet(urunSat(state, u, Math.floor(n / 2), now))} disabled={n < 2}>
                  Yarısı
                </button>
                <button class="fiyat" onClick={() => onSet(urunSat(state, u, n, now))}>
                  Hepsi {tl(n * f)}
                </button>
              </div>
            </Kart>
          );
        })}
      </ul>
    </>
  );
}

/* ---------------------------------------------------------------- Minigame kartları */

/** Bu haftanın kampüs etkinliği: hedefler, ilerleme ve ödül. */
export function EtkinlikKarti({ state, now }: { state: GameState; now: number }) {
  const id = state.koleksiyon.haftalik?.hafta === haftaNo(now) ? state.koleksiyon.haftalik.id : haftaninEtkinligi(haftaNo(now));
  const h = state.koleksiyon.haftalik?.hafta === haftaNo(now) ? state.koleksiyon.haftalik : undefined;
  const def = etkinlikDef(id);
  const kez = state.koleksiyon.etkinlik[id] ?? 0;
  return (
    <section class={`etkinlik-kart ${h?.tamam ? 'tamam' : ''}`}>
      <header>
        <span class="etkinlik-etiket">Bu hafta · {formatDuration(Math.max(0, (haftaBitisi(now) - now) / 1000))} kaldı</span>
        <strong>{def.ad}</strong>
      </header>
      <p>{def.aciklama}</p>
      <ul class="etkinlik-hedefler">
        {def.hedefler.map((x) => {
          const hedef = h?.hedef[x.id];
          const il = Math.min(hedef ?? 0, h?.ilerleme[x.id] ?? 0);
          return (
            <li key={x.id} class={hedef === undefined ? 'kapali' : il >= hedef ? 'bitti' : ''}>
              <span>{x.ad}</span>
              {hedef === undefined ? (
                <small>{isletmeDef(x.isletme).ad} açılınca</small>
              ) : (
                <>
                  <small>
                    {formatNumber(new Decimal(Math.floor(il)))} / {formatNumber(new Decimal(hedef))} {x.birim}
                  </small>
                  <div class="etkinlik-cubuk">
                    <div style={{ width: `${(il / hedef) * 100}%` }} />
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <footer>
        {h?.tamam ? 'Tamamlandı. ' : 'Ödül: '}
        <b>{def.esya.ad}</b>, {def.pasif.isletmeler.map((x) => isletmeDef(x).ad).join(', ')} geliri +%{Math.round(def.pasif.oran * 100)}
        {kez > 0 && ` (şu an ${Math.min(kez, def.pasif.tavan)}/${def.pasif.tavan} kat)`}
      </footer>
    </section>
  );
}

export function OyunListesi({ state, now, onOyna }: { state: GameState; now: number; onOyna: (id: MinigameDef['id']) => void }) {
  return (
    <>
    {isRector(state) && <EtkinlikKarti state={state} now={now} />}
    <ul class="kartlar">
      {MINIGAMES.filter((m) => katmanAcik(state, m)).map((m) => {
        const d = minigameDurumu(state, m, now);
        const pencereler = m.pencereler.map((p) => `${saatYaz(dakikaMs(p.bas))}–${saatYaz(dakikaMs(p.bit))}`).join(', ');
        return (
          <Kart key={m.id} resim={`oyun-${m.id}`} baslik={m.ad} aciklama={m.aciklama} etki={`${m.id === 'gece' ? 'Yarı risk' : `×${PENCERE_CARPANI} ödül`}: ${pencereler} · ${m.sure} sn · bekleme ${formatDuration(m.bekleme)}`} kilitli={!d.acik}>
            {d.acik ? (
              <div class="oyna-kutu">
                {d.pencere ? (
                  <span class="pencere-cip acik">{d.pencere.ad} · {m.id === 'gece' ? 'yarı risk' : `×${PENCERE_CARPANI}`}</span>
                ) : (
                  d.sonraki && <span class="pencere-cip">{d.sonraki.pencere.ad}: {saatYaz(d.sonraki.at)}</span>
                )}
                <button class="fiyat oyna" onClick={() => onOyna(m.id)}>
                  Oyna
                </button>
              </div>
            ) : (
              <div class="kart-kilit">
                <Ikon ad={d.neden === 'kapali' ? 'kilit' : 'saat'} boyut={16} />
                {d.neden === 'kapali'
                  ? `${m.mekan === 'rektorluk' ? 'Rektörlük' : isletmeDef(m.mekan).ad} gerekir`
                  : `Dinleniyor, ${saatYaz(d.acilis)}'de açılır`}
              </div>
            )}
          </Kart>
        );
      })}
    </ul>
    </>
  );
}

/** Gün içindeki dakikayı bugünün saatine çevirir (yalnızca yazdırmak için). */
function dakikaMs(dk: number): number {
  const t = new Date();
  t.setHours(0, dk, 0, 0);
  return t.getTime();
}
