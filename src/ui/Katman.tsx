/**
 * Üst katmanların arayüzü (Aşama 6): Miras panelindeki Vakıf ve Holding sekmeleri, Vakıf paneli
 * (burs, fon, mütevelli), Holding paneli (şirketler, kurul, yönetim) ve yönetim kurulu ekranı.
 */
import { vicdanKampanyaCarpani } from '../data/golge';
import { useState } from 'preact/hooks';
import { ALANLAR, AlanId, KAMPANYALAR, MEZUN_ETKI, MUTEVELLI, MutevelliId } from '../data/vakif';
import { BIRLESMELER, KURUL_KARTLARI, YONETIM, YonetimId } from '../data/holding';
import { HOLDING_ISLETMELERI, ISLETMELER } from '../data/isletme';
import { emekliCarpani, mutevelliSv, yonetimSv } from '../engine/bonus';
import { formatDuration } from '../engine/format';
import { acikMi, acilabilir, isletmeDef, sartTamam, satinAlmaBedeli } from '../engine/isletme';
import {
  birlesmeBedeli, birlesmeYap, birlesmeYapilabilir, donemVp, hisseKazanci, holdingEngeli, kurulKarti, kurulKartSayisi,
  yonetimAl, yonetimAlinabilir, yonetimBedeli,
} from '../engine/holding';
import {
  bursiyerAlan, bursiyerYerlestir, donemMp, emekliyeAyir, fonSaati, kampanyaBaslat, kampanyaBedeli, kampanyaKazanci,
  kampanyaSarti, kontenjan, mezuniyetSuresi, mutevelliAl, mutevelliAlinabilir, mutevelliBedeli, vakifBagis, vakifBagisBedeli,
  vakifEngeli, vakifKazanci,
} from '../engine/vakif';
import type { GameState } from '../engine/state';
import type { KurulKartId } from '../data/holding';
import { HOLDING_ESIK } from '../data/holding';
import { VAKIF_ESIK } from '../data/vakif';
import { gorevKalan } from '../engine/miras';
import { Ikon } from './Ikon';
import { TekrarDugme } from './TopluDugme';
import { Resim } from './Resim';
import { Baslik, Kart, Ozet, TlDugme, saatYaz, tl } from './Isletme';

type Set = (s: GameState) => void;

const virgul = (x: number, n = 1) => x.toFixed(n).replace('.', ',');
const STAT_ADI = { sevilirlik: 'Sevilirlik', sayginlik: 'Saygınlık' } as const;

function Sekmeler<T extends string>({ sekme, setSekme, liste }: { sekme: T; setSekme: (t: T) => void; liste: [T, string][] }) {
  return (
    <div class="sekmeler" role="tablist">
      {liste.map(([id, ad]) => (
        <button key={id} role="tab" aria-selected={sekme === id} class={sekme === id ? 'secili' : ''} onClick={() => setSekme(id)}>
          {ad}
        </button>
      ))}
    </div>
  );
}

/** Ağaç düğümü (mütevelli ve yönetim için ortak). */
function Dugum({ resim, ad, aciklama, sv, maks, bedel, ok, birim, onAl }: {
  resim: string; ad: string; aciklama: string; sv: number; maks: number; bedel: number; ok: boolean; birim: 'VP' | 'Hisse'; onAl: () => void;
}) {
  return (
    <li class={`dugum ${sv > 0 ? 'alinmis' : ''}`}>
      <Resim ad={resim} />
      <div class="dugum-govde">
        <strong>{ad}</strong>
        <span>{aciklama}</span>
        <div class="dugum-sv" aria-label={`Seviye ${sv} / ${maks}`}>
          {Array.from({ length: Math.min(maks, 10) }, (_, i) => (
            <i key={i} class={i < Math.ceil((sv / maks) * Math.min(maks, 10)) ? 'dolu' : ''} />
          ))}
          <small>
            {sv}/{maks}
          </small>
        </div>
      </div>
      {sv >= maks ? (
        <span class="dugum-tam">Tam</span>
      ) : (
        <TekrarDugme etkin={ok} onAl={onAl}>
          <Ikon ad={birim === 'VP' ? 'vakif' : 'holding'} boyut={15} /> {bedel} {birim}
        </TekrarDugme>
      )}
    </li>
  );
}

/* ---------------------------------------------------------------- Miras panelindeki katman sekmeleri */

const VAKIF_ENGEL = (state: GameState) => ({
  rektor: 'Vakıf için önce rektör ol.',
  isletme: 'En az bir işletme aç.',
  gorev: `Rektörlük görev süresi dolmadan vakıf kurulamaz: ${formatDuration(Math.ceil(gorevKalan(state) / 1000))} kaldı.`,
  puan: `Bu dönemde en az ${VAKIF_ESIK} Miras Puanı gerekir (önceki hayatlar ve bu hayat birlikte).`,
});

export function VakifKurSekmesi({ state, onKur }: { state: GameState; onKur: () => void }) {
  const [onay, setOnay] = useState(false);
  const engel = vakifEngeli(state);
  const vp = vakifKazanci(state);
  const { emekli, kalan } = emekliyeAyir(state, mutevelliSv(state, 'hafiza'));
  const mp = donemMp(state);
  return (
    <div class="yeni-hayat katman-kur">
      <Ozet
        satirlar={[
          ['Bu dönemin MP\'si', `${mp} / ${VAKIF_ESIK}`],
          ['Kazanılacak VP', `${vp}`],
          ['Emekli gücü', `${state.vakif.emekli} → ${state.vakif.emekli + emekli}`],
          ['Kurulan vakıf', `${state.vakif.sayi}`],
        ]}
      />
      <div class="ilerleme ilerleme-altin">
        <div style={{ width: `${Math.min(1, mp / VAKIF_ESIK) * 100}%` }} />
      </div>
      <ul class="miras-liste">
        <li>
          <Ikon ad="vakif" boyut={16} /> <b>+{vp} VP</b> kazanılır, mütevelli heyetinde harcanır
        </li>
        <li>
          <Ikon ad="hayalet" boyut={16} /> Hayaletler emekli olur: bütün gelir ×{virgul(emekliCarpani({ ...state, vakif: { ...state.vakif, emekli: state.vakif.emekli + emekli } }), 2)}
          {kalan.length > 0 && ` (${kalan.length} hayalet kalır)`}
        </li>
        <li>
          <Ikon ad="mezun" boyut={16} /> Burs fonu, bursiyerler ve mezunlar kurulur, hayatlar boyunca kalır
        </li>
        <li>
          <Ikon ad="kilit" boyut={16} /> Miras Puanı, ağaç ve hayaletler sıfırlanır; ilk hayattan başlanır
        </li>
      </ul>
      {engel ? (
        <p class="panel-not">{VAKIF_ENGEL(state)[engel]}</p>
      ) : onay ? (
        <div class="onay-satir">
          <button class="ikincil-dugme" onClick={() => setOnay(false)}>
            Vazgeç
          </button>
          <button class="altin-dugme tehlike" onClick={onKur}>
            Vakfı kur
          </button>
        </div>
      ) : (
        <button class="altin-dugme genis" onClick={() => setOnay(true)}>
          Vakfı kur · +{vp} VP
        </button>
      )}
    </div>
  );
}

const HOLDING_ENGEL = {
  vakif: `Holding için vakıf şartları da tamam olmalı (rektörlük, işletme, görev süresi, dönem MP ${VAKIF_ESIK}).`,
  puan: `Bu dönemde en az ${HOLDING_ESIK} Vakıf Puanı gerekir (önceki vakıflar ve şimdi kurulacak olan birlikte).`,
};

export function HoldingKurSekmesi({ state, onKur }: { state: GameState; onKur: () => void }) {
  const [onay, setOnay] = useState(false);
  const engel = holdingEngeli(state);
  const hisse = hisseKazanci(state);
  const vp = donemVp(state);
  return (
    <div class="yeni-hayat katman-kur">
      <Ozet satirlar={[['Bu dönemin VP\'si', `${vp} / ${HOLDING_ESIK}`], ['Kazanılacak Hisse', `${hisse}`], ['Holding', `${state.holding.sayi}`], ['Toplam Hisse', `${state.holding.toplam}`]]} />
      <div class="ilerleme ilerleme-altin">
        <div style={{ width: `${Math.min(1, vp / HOLDING_ESIK) * 100}%` }} />
      </div>
      <ul class="miras-liste">
        <li>
          <Ikon ad="holding" boyut={16} /> <b>+{hisse} Hisse</b> kazanılır, yönetim ağacında harcanır
        </li>
        <li>
          <Ikon ad="uzay" boyut={16} /> Dört yeni şirket satın alınabilir: yurt, seramik, teknokent, uzay
        </li>
        <li>
          <Ikon ad="kurul" boyut={16} /> Yönetim kurulu dört saatte bir toplanır
        </li>
        <li>
          <Ikon ad="kilit" boyut={16} /> Vakıf (VP, fon, bursiyerler, mezunlar) ve altı sıfırlanır; emekli gücü kalır
        </li>
      </ul>
      {engel ? (
        <p class="panel-not">{HOLDING_ENGEL[engel]}</p>
      ) : onay ? (
        <div class="onay-satir">
          <button class="ikincil-dugme" onClick={() => setOnay(false)}>
            Vazgeç
          </button>
          <button class="altin-dugme tehlike" onClick={onKur}>
            Holdingi kur
          </button>
        </div>
      ) : (
        <button class="altin-dugme genis" onClick={() => setOnay(true)}>
          Holdingi kur · +{hisse} Hisse
        </button>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Vakıf paneli */

type VakifSekme = 'burs' | 'fon' | 'mutevelli';

export function Vakif({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const [sekme, setSekme] = useState<VakifSekme>('burs');
  const v = state.vakif;
  return (
    <>
      <div class="miras-ust">
        <div class="miras-puan">
          <Ikon ad="vakif" boyut={22} />
          <strong>{v.puan}</strong>
          <small>VP</small>
        </div>
        <div class="miras-hayat">
          <small>Burs fonu</small>
          <strong>{virgul(v.fon)}</strong>
        </div>
        <div class="miras-hayat">
          <small>Emekli gücü</small>
          <strong>×{virgul(emekliCarpani(state), 2)}</strong>
        </div>
      </div>
      <Sekmeler sekme={sekme} setSekme={setSekme} liste={[['burs', 'Burslar'], ['fon', 'Fon'], ['mutevelli', 'Mütevelli']]} />
      <div key={sekme} class="sekme-icerik sekme-sagdan">
        {sekme === 'burs' && <Burslar state={state} onSet={onSet} />}
        {sekme === 'fon' && <Fon state={state} now={now} onSet={onSet} />}
        {sekme === 'mutevelli' && (
          <ol class="dal-dugumler">
            {MUTEVELLI.map((d) => (
              <Dugum
                key={d.id}
                resim={`mutevelli-${d.id}`}
                ad={d.ad}
                aciklama={d.aciklama}
                sv={mutevelliSv(state, d.id as MutevelliId)}
                maks={d.maks}
                bedel={mutevelliBedeli(state, d.id)}
                ok={mutevelliAlinabilir(state, d.id)}
                birim="VP"
                onAl={() => onSet(mutevelliAl(state, d.id))}
              />
            ))}
          </ol>
        )}
      </div>
    </>
  );
}

const MEZUN_YAZI: Record<AlanId, (n: number) => string> = {
  muhendislik: (n) => `Bilgi +%${Math.round(n * MEZUN_ETKI.muhendislik * 100)}`,
  isletme: (n) => `TL +%${Math.round(n * MEZUN_ETKI.isletme * 100)}`,
  sosyal: (n) => `Başlangıç statları +${Math.min(MEZUN_ETKI.sosyalTavan, n)}`,
  hukuk: (n) => `Denetim ÷${virgul(1 + n * MEZUN_ETKI.hukuk, 2)}`,
};

function Burslar({ state, onSet }: { state: GameState; onSet: Set }) {
  const v = state.vakif;
  const kap = kontenjan(state);
  const saat = fonSaati(state);
  return (
    <>
      <Ozet satirlar={[['Kontenjan', `${v.bursiyerler.length}/${kap}`], ['Fon yeter', Number.isFinite(saat) ? formatDuration(saat * 3600) : '—'], ['Bursiyer başına', '1 Fon/saat']]} />
      {v.fon <= 0 && v.bursiyerler.length > 0 && <p class="panel-uyari">Fon bitti: öğrenciler okuyamıyor. Bağış yap ya da kampanya başlat.</p>}
      <ul class="kartlar">
        {v.bursiyerler.map((b) => {
          const sure = mezuniyetSuresi(state, b.alan);
          return (
            <li key={b.uid} class="kart bursiyer-kart">
              <div class="kart-ust">
                <strong>{b.ad}</strong>
                <span class="kart-adet">{b.memleket}</span>
              </div>
              <div class="alan-sec" role="group" aria-label="Bölüm">
                {ALANLAR.map((a) => (
                  <button key={a.id} class={b.alan === a.id ? 'secili' : ''} onClick={() => b.alan !== a.id && onSet(bursiyerAlan(state, b.uid, a.id))}>
                    {a.ad}
                  </button>
                ))}
              </div>
              <div class="siparis-durum">
                <div class="ilerleme">
                  <div style={{ width: `${Math.min(1, b.okunan / sure) * 100}%` }} />
                </div>
                <small>Mezuniyete {formatDuration(Math.max(0, sure - b.okunan))} (fon varken)</small>
              </div>
            </li>
          );
        })}
        {Array.from({ length: Math.max(0, kap - v.bursiyerler.length) }, (_, i) => (
          <li key={`bos-${i}`} class="kart bursiyer-kart bos">
            <div class="kart-ust">
              <strong>Boş kontenjan</strong>
            </div>
            <p class="kart-aciklama">Bir öğrenciyi bölümüyle birlikte seç.</p>
            <div class="alan-sec">
              {ALANLAR.map((a) => (
                <button key={a.id} onClick={() => onSet(bursiyerYerlestir(state, a.id))}>
                  {a.ad}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <Baslik>Mezunlar</Baslik>
      <ul class="mezunlar">
        {ALANLAR.map((a) => {
          const n = v.mezun[a.id] ?? 0;
          return (
            <li key={a.id} class={n ? 'var' : ''}>
              <Ikon ad="mezun" boyut={18} />
              <strong>{n}</strong>
              <span>{a.ad}</span>
              <small>{n ? MEZUN_YAZI[a.id](n) : a.etki + ' / mezun'}</small>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Fon({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const k = state.vakif.kampanya;
  return (
    <>
      <ul class="kartlar">
        <Kart resim="tesis-bagis" baslik="Bağış yap" aciklama="Kasadan temiz para, fona bir birim. Her bağışta bedel artar; yeni hayatta sıfırlanır." etki="+1 Fon">
          <TlDugme bedel={vakifBagisBedeli(state, now)} state={state} onClick={() => onSet(vakifBagis(state, now))} />
        </Kart>
      </ul>
      <Baslik>Kampanyalar</Baslik>
      {k && (
        <div class="kampanya-suren">
          <strong>{KAMPANYALAR.find((x) => x.id === k.id)?.ad}</strong>
          <span>
            {formatDuration(Math.max(0, k.bitis - now) / 1000)} sonra +{virgul(k.fon)} Fon
          </span>
        </div>
      )}
      <ul class="kartlar">
        {KAMPANYALAR.map((d) => {
          const sart = kampanyaSarti(state, d);
          return (
            <Kart
              key={d.id}
              resim={`kampanya-${d.id}`}
              baslik={d.ad}
              aciklama={d.metin}
              etki={`${d.saat} saat · +${virgul(kampanyaKazanci(state, d))} Fon${vicdanKampanyaCarpani(state.hayat.vicdan) < 1 ? ` · vicdan ${yuzdeKisa(vicdanKampanyaCarpani(state.hayat.vicdan))}` : ''}`}
              kilitli={!sart || !!k}
            >
              {!sart ? (
                <div class="kart-kilit">
                  <Ikon ad="kilit" boyut={16} /> {d.stat.map((s) => STAT_ADI[s]).join(' ve ')} en az {d.min}
                </div>
              ) : k ? (
                <div class="kart-kilit">
                  <Ikon ad="saat" boyut={16} /> Bir kampanya sürüyor
                </div>
              ) : (
                <TlDugme bedel={kampanyaBedeli(state, d, now)} state={state} onClick={() => onSet(kampanyaBaslat(state, d.id, now))} />
              )}
            </Kart>
          );
        })}
      </ul>
      <p class="panel-not">Bağış kampanyası yönetimi oyunu (12:00–14:00, 19:00–23:00) her doğru eşleşmede fona 0,25 ekler.</p>
    </>
  );
}

/* ---------------------------------------------------------------- Holding paneli */

type HoldingSekme = 'sirket' | 'kurul' | 'yonetim';

export function Holding({ state, now, onSet, onAc, onKurul }: { state: GameState; now: number; onSet: Set; onAc: (id: (typeof HOLDING_ISLETMELERI)[number]) => void; onKurul: () => void }) {
  const [sekme, setSekme] = useState<HoldingSekme>('sirket');
  const h = state.holding;
  return (
    <>
      <div class="miras-ust">
        <div class="miras-puan">
          <Ikon ad="holding" boyut={22} />
          <strong>{h.hisse}</strong>
          <small>Hisse</small>
        </div>
        <div class="miras-hayat">
          <small>Holding</small>
          <strong>{h.sayi}</strong>
        </div>
        <div class="miras-hayat">
          <small>Toplam Hisse</small>
          <strong>{h.toplam}</strong>
        </div>
      </div>
      <Sekmeler sekme={sekme} setSekme={setSekme} liste={[['sirket', 'Şirketler'], ['kurul', `Kurul${h.kartlar.length ? ' •' : ''}`], ['yonetim', 'Yönetim']]} />
      <div key={sekme} class="sekme-icerik sekme-sagdan">
        {sekme === 'sirket' && <Sirketler state={state} now={now} onSet={onSet} onAc={onAc} />}
        {sekme === 'kurul' && <Kurul state={state} now={now} onKurul={onKurul} />}
        {sekme === 'yonetim' && (
          <ol class="dal-dugumler">
            {YONETIM.map((d) => (
              <Dugum
                key={d.id}
                resim={`yonetim-${d.id}`}
                ad={d.ad}
                aciklama={d.aciklama}
                sv={yonetimSv(state, d.id as YonetimId)}
                maks={d.maks}
                bedel={yonetimBedeli(state, d.id)}
                ok={yonetimAlinabilir(state, d.id)}
                birim="Hisse"
                onAl={() => onSet(yonetimAl(state, d.id))}
              />
            ))}
          </ol>
        )}
      </div>
    </>
  );
}

function Sirketler({ state, now, onSet, onAc }: { state: GameState; now: number; onSet: Set; onAc: (id: (typeof HOLDING_ISLETMELERI)[number]) => void }) {
  return (
    <>
      <ul class="kartlar">
        {HOLDING_ISLETMELERI.map((id) => {
          const d = isletmeDef(id);
          if (acikMi(state, id)) return <Kart key={id} resim={`isletme-${id}`} baslik={d.ad} adet="Bizim" aciklama={d.giris[1]} />;
          const sart = sartTamam(state, d);
          return (
            <Kart key={id} resim={`isletme-${id}`} baslik={d.ihale} aciklama={d.giris[0]} etki={`Başlangıç sermayesi ${tl(d.sermaye)}`} kilitli={!sart}>
              {!sart && d.sart ? (
                <div class="kart-kilit">
                  <Ikon ad="kilit" boyut={16} /> {STAT_ADI[d.sart.stat]} en az {d.sart.min}
                </div>
              ) : (
                <button class="fiyat" disabled={!acilabilir(state, id)} onClick={() => onAc(id)}>
                  <Ikon ad="tl" boyut={16} /> {tl(satinAlmaBedeli(state, id))}
                </button>
              )}
            </Kart>
          );
        })}
      </ul>
      <Baslik>Birleşmeler</Baslik>
      <p class="panel-not">Bir hayat boyunca geçerli. İki ortağın TL geliri ×1,25 ve özel bir etki.</p>
      <ul class="kartlar">
        {BIRLESMELER.map((b) => {
          const yapildi = !!state.isletme.birlesme[b.id];
          const ortak = b.ortaklar.map((o) => ISLETMELER.find((x) => x.id === o)!.ad).join(' + ');
          const eksik = b.ortaklar.filter((o) => !acikMi(state, o));
          return (
            <Kart key={b.id} resim={`birlesme-${b.id}`} baslik={b.ad} adet={yapildi ? 'İmzalandı' : ortak} vurgu={yapildi} aciklama={yapildi ? ortak : undefined} etki={b.etki} kilitli={!yapildi && eksik.length > 0}>
              {yapildi ? null : eksik.length ? (
                <div class="kart-kilit">
                  <Ikon ad="kilit" boyut={16} /> {eksik.map((o) => isletmeDef(o).ad).join(', ')} gerekir
                </div>
              ) : (
                <TlDugme bedel={birlesmeBedeli(state, b)} state={state} onClick={() => birlesmeYapilabilir(state, b) && onSet(birlesmeYap(state, b.id, now))} />
              )}
            </Kart>
          );
        })}
      </ul>
    </>
  );
}

function Kurul({ state, now, onKurul }: { state: GameState; now: number; onKurul: () => void }) {
  const h = state.holding;
  return (
    <>
      <Ozet satirlar={[['Sonraki toplantı', h.kartlar.length ? 'Şimdi' : saatYaz(h.sonrakiKurul)], ['Masadaki kart', `${kurulKartSayisi(state)}`], ['Süren karar', `${h.etkiler.length}`]]} />
      {h.kartlar.length > 0 && (
        <button class="altin-dugme genis" onClick={onKurul}>
          <Ikon ad="kurul" boyut={18} /> Kurul toplandı: karar ver
        </button>
      )}
      <Baslik>Süren kararlar</Baslik>
      {!h.etkiler.length && <p class="panel-not">Şu an süren bir kurul kararı yok.</p>}
      <ul class="kartlar">
        {h.etkiler.map((e) => {
          const d = kurulKarti(e.id);
          return <Kart key={e.id} resim={`kurul-${e.id}`} baslik={d.ad} adet={formatDuration(Math.max(0, e.bitis - now) / 1000)} etki={d.etki} vurgu />;
        })}
      </ul>
      <p class="panel-not">Destede {KURUL_KARTLARI.length} kart var. Halka arz nadir gelir.</p>
    </>
  );
}

/** Yönetim kurulu toplantısı: masadaki kartlardan biri seçilir. */
export function KurulEkrani({ state, onSec, onSonra }: { state: GameState; onSec: (id: KurulKartId) => void; onSonra: () => void }) {
  return (
    <div class="modal karar-modal" role="dialog" aria-modal="true" aria-label="Yönetim kurulu">
      <div class="karar kurul">
        <header class="karar-baslik">
          <small>Holding · yönetim kurulu toplantısı</small>
          <h2>Kurulun kararı</h2>
        </header>
        <div class="karar-kartlar">
          {state.holding.kartlar.map((id, i) => {
            const d = kurulKarti(id);
            return (
              <button key={id} class={`karar-kart kurul-kart ${d.agirlik < 1 ? 'nadir' : ''}`} style={{ animationDelay: `${i * 70}ms` }} onClick={() => onSec(id)}>
                <Resim ad={`kurul-${id}`} sinif="kurul-foto" />
                <span class="karar-tur">{d.sureli ? '4 saat' : 'Anında'}</span>
                <strong>{d.ad}</strong>
                <p>{d.metin}</p>
                <span class="karar-etki">{d.etki}</span>
              </button>
            );
          })}
        </div>
        <button class="ikincil-dugme" onClick={onSonra}>
          Sonra karar ver
        </button>
      </div>
    </div>
  );
}

/** 0,75 → %75 */
function yuzdeKisa(x: number): string {
  return `%${Math.round(x * 100)}`;
}
