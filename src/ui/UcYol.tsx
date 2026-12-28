import { TekrarDugme } from './TopluDugme';
/**
 * Aşama 7 arayüzü: Üç yol kuruluşu (Miras paneli sekmesi), Üç yol paneli (projeler, Nişan ağacı),
 * Koleksiyon paneli (rozetler, sonlar, eşyalar, anılar, meydan okumalar) ve meydan okuma seçici.
 */
import { useState } from 'preact/hooks';
import { ETKINLIKLER } from '../data/kampus';
import { DONUM_ESYALARI, DonumId } from '../data/koleksiyon';
import {
  MEYDANLAR, MeydanId, ROZETLER, ROZET_ETKI, ROZET_GRUP_ADI, RozetGrup, SONLAR,
} from '../data/koleksiyon';
import { PROJE_SAYISI, YOLLAR, YOL_AGAC, YOL_ESIK, YOL_PROJELERI, YolDugumId, YolId } from '../data/yol';
import { aktifMeydan, rozetSayisi, yolSeviyesi, yolSv } from '../engine/bonus';
import { formatDuration } from '../engine/format';
import { aniGoruldu, anilar, meydanAcik, meydanDef, meydanIlerlemesi } from '../engine/koleksiyon';
import type { GameState } from '../engine/state';
import { hayatDefteri, hikayeOrani } from '../engine/hikaye';
import { CHAPTERS } from '../data/prolog';
import { TANIDIKLAR } from '../data/hikaye/tanidiklar';
import type { TanidikId } from '../data/hikaye/tipler';
import {
  bitenProje, donemHisse, nisanKazanci, projeBaslat, projeBedeli, projeEngeli, projeSuresi, sonsuzMu, yolDef, yolDugum,
  yolDugumAl, yolDugumAlinabilir, yolDugumBedeli, yolEngeli, yolEsyalari, yolSartiSaglaniyor, yolSecilebilir,
} from '../engine/yol';
import { Resim } from './Resim';
import { Ikon, IkonAdi } from './Ikon';
import { Ozet, tl } from './Isletme';

type Set = (s: GameState) => void;

const YOL_IKON: Record<YolId, IkonAdi> = { uluslararasi: 'harita', bilim: 'arge', golge: 'tuccar' };

/* ---------------------------------------------------------------- Kuruluş */

const YOL_ENGEL: Record<'holding' | 'rektor' | 'puan', string> = {
  holding: 'Üç yol için önce bir holding kur.',
  rektor: 'Yol seçmek için yeniden rektör ol.',
  puan: `Bu dönemin Hissesi ${YOL_ESIK} olmalı. Holdingler kurdukça birikir.`,
};

export function YolKurSekmesi({ state, onKur }: { state: GameState; onKur: (id: YolId) => void }) {
  const [secim, setSecim] = useState<YolId | null>(null);
  const [onay, setOnay] = useState(false);
  const engel = yolEngeli(state);
  const hisse = donemHisse(state);
  const nisan = nisanKazanci(state);
  return (
    <div class="yeni-hayat katman-kur yol-kur">
      <Ozet satirlar={[['Bu dönemin Hissesi', `${hisse} / ${YOL_ESIK}`], ['Kazanılacak Nişan', `${nisan}`], ['Kurulan yol', `${state.yol.sayi}`], ['Toplam Nişan', `${state.yol.toplam}`]]} />
      <div class="ilerleme ilerleme-altin">
        <div style={{ width: `${Math.min(1, hisse / YOL_ESIK) * 100}%` }} />
      </div>
      <ul class="yol-secenek">
        {YOLLAR.map((y) => {
          const ok = yolSecilebilir(state, y.id);
          const simdi = yolSartiSaglaniyor(state, y.id);
          return (
            <li key={y.id}>
              <button
                class={`yol-kart yol-${y.id} ${secim === y.id ? 'secili' : ''} ${ok ? '' : 'kilitli'}`}
                disabled={!ok}
                aria-pressed={secim === y.id}
                onClick={() => {
                  setSecim(y.id);
                  setOnay(false);
                }}
              >
                <span class="yol-kart-ikon">
                  <Ikon ad={ok ? YOL_IKON[y.id] : 'kilit'} boyut={20} />
                </span>
                <span class="yol-kart-metin">
                  <strong>{y.ad}</strong>
                  <span>{y.aciklama}</span>
                  <small class={ok ? 'tamam' : ''}>
                    {state.yol.acik[y.id] ? 'Açık' : simdi ? 'Şart sağlanıyor' : y.sart}
                  </small>
                  <em>{y.pasifYazisi}</em>
                </span>
                {state.yol.secili === y.id && <span class="yol-kart-etiket">Şu anki yol</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <ul class="miras-liste">
        <li>
          <Ikon ad="nisan" boyut={16} /> <b>+{nisan} Nişan</b> kazanılır, yol ağacında harcanır
        </li>
        <li>
          <Ikon ad="catal" boyut={16} /> Seçilen yolun projeleri, pasifi ve oyunu açılır
        </li>
        <li>
          <Ikon ad="kilit" boyut={16} /> Holding (Hisse, yönetim, kurul) ve altı sıfırlanır; emekli gücü, koleksiyon ve yol ilerlemesi kalır
        </li>
      </ul>
      {engel ? (
        <p class="panel-not">{YOL_ENGEL[engel]}</p>
      ) : !secim ? (
        <p class="panel-not">Bir yol seç.</p>
      ) : onay ? (
        <div class="onay-satir">
          <button class="ikincil-dugme" onClick={() => setOnay(false)}>
            Vazgeç
          </button>
          <button class="altin-dugme tehlike" onClick={() => onKur(secim)}>
            Yola çık
          </button>
        </div>
      ) : (
        <button class="altin-dugme genis" onClick={() => setOnay(true)}>
          {yolDef(secim).kisa} yolunu kur · +{nisan} Nişan
        </button>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- Üç yol paneli */

type YolSekme = 'proje' | 'agac';

export function UcYol({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const [sekme, setSekme] = useState<YolSekme>('proje');
  const y = state.yol;
  return (
    <>
      <div class="miras-ust">
        <div class="miras-puan">
          <Ikon ad="nisan" boyut={22} />
          <strong>{y.nisan}</strong>
          <small>Nişan</small>
        </div>
        <div class="miras-hayat">
          <small>Yol</small>
          <strong class="kucuk">{y.secili ? yolDef(y.secili).kisa : '—'}</strong>
        </div>
        <div class="miras-hayat">
          <small>Seviye</small>
          <strong>{y.secili ? yolSeviyesi(state, y.secili) : 0}</strong>
        </div>
      </div>
      <div class="sekmeler" role="tablist">
        {([['proje', 'Projeler'], ['agac', 'Nişan ağacı']] as [YolSekme, string][]).map(([id, ad]) => (
          <button key={id} role="tab" aria-selected={sekme === id} class={sekme === id ? 'secili' : ''} onClick={() => setSekme(id)}>
            {ad}
          </button>
        ))}
      </div>
      <div key={sekme} class="sekme-icerik sekme-sagdan">
        {sekme === 'proje' ? <Projeler state={state} now={now} onSet={onSet} /> : <NisanAgaci state={state} onSet={onSet} />}
      </div>
    </>
  );
}

const PROJE_ENGEL = { yol: 'Önce bir yol seç.', rektor: 'Projeyi rektörken başlatabilirsin.', tl: 'Kasada yeterli TL yok.' };

function Projeler({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const yol = state.yol.secili;
  if (!yol) return <p class="panel-not">Henüz bir yol seçilmedi.</p>;
  const d = yolDef(yol);
  const n = bitenProje(state, yol);
  const suren = state.yol.suren;
  const engel = projeEngeli(state);
  const sonsuz = sonsuzMu(state, yol);
  return (
    <div class="projeler">
      <div class={`yol-baslik yol-${yol}`}>
        <Ikon ad={YOL_IKON[yol]} boyut={20} />
        <div>
          <strong>{d.ad}</strong>
          <small>
            Pasif: Bilgi ×{(1 + d.pasif.bilgi * yolSeviyesi(state, yol)).toFixed(1).replace('.', ',')} · TL ×
            {(1 + d.pasif.tl * yolSeviyesi(state, yol)).toFixed(1).replace('.', ',')}
          </small>
        </div>
      </div>

      {suren && (
        <div class="proje-suren">
          <small>
            Sürüyor · {yolDef(suren.yol).kisa}
            {suren.sonsuz ? ' · sonsuz proje' : ''}
          </small>
          <strong>{suren.sonsuz ? `Sonsuz proje ${(state.yol.sonsuz[suren.yol] ?? 0) + 1}` : YOL_PROJELERI[suren.yol][bitenProje(state, suren.yol)]?.ad}</strong>
          <span>{formatDuration(Math.max(0, (suren.bitis - now) / 1000))} kaldı</span>
        </div>
      )}

      <ol class="proje-zinciri">
        {YOL_PROJELERI[yol].map((p, i) => {
          const durum = i < n ? 'bitti' : i === n ? 'sira' : 'kilitli';
          return (
            <li key={p.ad} class={`proje proje-${durum}`}>
              <span class="proje-no">{i + 1}</span>
              <div class="proje-govde">
                <strong>{i === PROJE_SAYISI - 1 ? `${p.ad} · final` : p.ad}</strong>
                {durum === 'bitti' && <span>{p.esya.ad}</span>}
                {durum === 'sira' && (
                  <span>
                    {tl(projeBedeli(state, yol))} · {formatDuration(projeSuresi(state, yol))}
                  </span>
                )}
              </div>
              {durum === 'sira' && !suren && (
                <button class="fiyat" disabled={!!engel} onClick={() => onSet(projeBaslat(state, Date.now()))}>
                  Başlat
                </button>
              )}
            </li>
          );
        })}
        {sonsuz && (
          <li class="proje proje-sira proje-sonsuz">
            <span class="proje-no">∞</span>
            <div class="proje-govde">
              <strong>Sonsuz proje {(state.yol.sonsuz[yol] ?? 0) + 1}</strong>
              <span>
                {tl(projeBedeli(state, yol))} · {formatDuration(projeSuresi(state, yol))} · +1 seviye
              </span>
            </div>
            {!suren && (
              <button class="fiyat" disabled={!!engel} onClick={() => onSet(projeBaslat(state, Date.now()))}>
                Başlat
              </button>
            )}
          </li>
        )}
      </ol>
      {engel && engel !== 'suruyor' && <p class="panel-not">{PROJE_ENGEL[engel]}</p>}

      <h3 class="panel-ara">Diğer yollar</h3>
      <ul class="yol-ozet">
        {YOLLAR.filter((x) => x.id !== yol).map((x) => (
          <li key={x.id} class={state.yol.acik[x.id] ? '' : 'kilitli'}>
            <Ikon ad={state.yol.acik[x.id] ? YOL_IKON[x.id] : 'kilit'} boyut={15} />
            <span>{x.kisa}</span>
            <b>
              {bitenProje(state, x.id)}/{PROJE_SAYISI}
              {state.yol.final[x.id] ? ' · final' : ''}
            </b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function NisanAgaci({ state, onSet }: { state: GameState; onSet: Set }) {
  return (
    <div class="agac">
      {YOLLAR.map((y) => (
        <section key={y.id} class={`dal yol-dal yol-${y.id}`}>
          <h3 class="panel-ara">{y.kisa}</h3>
          <ol class="dal-dugumler">
            {YOL_AGAC.filter((d) => d.yol === y.id).map((d) => (
              <YolDugum key={d.id} state={state} id={d.id} onSet={onSet} />
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

function YolDugum({ state, id, onSet }: { state: GameState; id: YolDugumId; onSet: Set }) {
  const d = yolDugum(id);
  const sv = yolSv(state, id);
  const dolu = sv >= d.maks;
  return (
    <li class={`dugum ${sv > 0 ? 'alinmis' : ''}`}>
      <Resim ad={`yol-${id}`} />
      <div class="dugum-govde">
        <strong>{d.ad}</strong>
        <span>{d.aciklama}</span>
        <div class="dugum-sv" aria-label={`Seviye ${sv} / ${d.maks}`}>
          {Array.from({ length: d.maks }, (_, i) => (
            <i key={i} class={i < sv ? 'dolu' : ''} />
          ))}
          <small>
            {sv}/{d.maks}
          </small>
        </div>
      </div>
      {dolu ? (
        <span class="dugum-tam">Tam</span>
      ) : (
        <TekrarDugme etkin={yolDugumAlinabilir(state, id)} onAl={() => onSet(yolDugumAl(state, id))}>
          <Ikon ad="nisan" boyut={15} /> {yolDugumBedeli(state, id)}
        </TekrarDugme>
      )}
    </li>
  );
}

/* ---------------------------------------------------------------- Koleksiyon */

type KolSekme = 'rozet' | 'son' | 'hayat' | 'esya' | 'ani' | 'meydan';

export function Koleksiyon({ state, onOku }: { state: GameState; onOku: (key: string) => void }) {
  const [sekme, setSekme] = useState<KolSekme>('rozet');
  const k = state.koleksiyon;
  const rozet = rozetSayisi(state);
  const sonlar = SONLAR.filter((s) => (k.son[s.id] ?? 0) > 0).length;
  const sekmeler: [KolSekme, string][] = [
    ['rozet', 'Rozet'],
    ['son', 'Son'],
    ['hayat', 'Hayat'],
    ['esya', 'Eşya'],
    ['ani', 'Anı'],
    ['meydan', 'Meydan'],
  ];
  return (
    <>
      <div class="miras-ust">
        <div class="miras-puan">
          <Ikon ad="rozet" boyut={22} />
          <strong>
            {rozet}
            <span class="kesir">/{ROZETLER.length}</span>
          </strong>
          <small>Rozet</small>
        </div>
        <div class="miras-hayat">
          <small>Kalıcı bonus</small>
          <strong>+%{Math.round(ROZET_ETKI * rozet * 100)}</strong>
        </div>
        <div class="miras-hayat">
          <small>Hikâye sonu</small>
          <strong>
            {sonlar}/{SONLAR.length}
          </strong>
        </div>
      </div>
      <div class="sekmeler" role="tablist">
        {sekmeler.map(([id, ad]) => (
          <button key={id} role="tab" aria-selected={sekme === id} class={sekme === id ? 'secili' : ''} onClick={() => setSekme(id)}>
            {ad}
          </button>
        ))}
      </div>
      <div key={sekme} class="sekme-icerik sekme-sagdan">
        {sekme === 'rozet' && <Rozetler state={state} />}
        {sekme === 'son' && <Sonlar state={state} onOku={onOku} />}
        {sekme === 'hayat' && <HayatDefteri state={state} />}
        {sekme === 'esya' && <Esyalar state={state} />}
        {sekme === 'ani' && <Anilar state={state} onOku={onOku} />}
        {sekme === 'meydan' && <Meydanlar state={state} />}
      </div>
    </>
  );
}

function Rozetler({ state }: { state: GameState }) {
  const gruplar = Object.keys(ROZET_GRUP_ADI) as RozetGrup[];
  return (
    <div class="rozetler">
      {gruplar.map((g) => (
        <section key={g}>
          <h3 class="panel-ara">{ROZET_GRUP_ADI[g]}</h3>
          <ul class="rozet-izgara">
            {ROZETLER.filter((r) => r.grup === g).map((r) => {
              const var_ = !!state.koleksiyon.rozet[r.id];
              return (
                <li key={r.id} class={`rozet-kart ${var_ ? 'var' : ''}`}>
                  <span class="rozet-madalya">
                    <Resim ad={`rozet-${r.id}`} sinif="rozet-foto" />
                    {!var_ && <Ikon ad="kilit" boyut={16} />}
                  </span>
                  <strong>{r.ad}</strong>
                  <small>{r.aciklama}</small>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Hayat defteri: bölüm başına görülen sahne oranı, kapanış varyantları ve tanınan kişiler (bütün hayatlar). */
function HayatDefteri({ state }: { state: GameState }) {
  const defter = hayatDefteri(state);
  const kisiler = Object.entries(TANIDIKLAR) as [TanidikId, (typeof TANIDIKLAR)[TanidikId]][];
  const tanidik = state.koleksiyon.hikaye.tanidik;
  const bolumAdi = (id: string) => CHAPTERS.find((c) => c.id === id)?.title ?? id;
  return (
    <div class="hayat-defteri">
      <p class="panel-not">
        Hayat defteri %{Math.round(hikayeOrani(state) * 100)} dolu. Bir hayatta görülmeyen sahneler başka bir hayatta görülür.
      </p>
      <section>
        <h3 class="panel-ara">Bölümler</h3>
        <ul class="defter-liste">
          {defter.map((b) => {
            const oran = b.toplam ? b.gorulen / b.toplam : 0;
            return (
              <li key={b.bolum} class={`defter-bolum ${b.gorulen ? 'var' : ''}`}>
                <div class="defter-ust">
                  <strong>{b.gorulen ? bolumAdi(b.bolum) : '???'}</strong>
                  <span>%{Math.round(oran * 100)}</span>
                </div>
                <div class="ilerleme" role="progressbar" aria-valuenow={Math.round(oran * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <div style={{ width: `${oran * 100}%` }} />
                </div>
                <small>
                  {b.gorulen}/{b.toplam} sahne · {b.kapanis}/{b.kapanisToplam} kapanış
                </small>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h3 class="panel-ara">Tanınan kişiler</h3>
        <ul class="esya-liste">
          {kisiler.map(([id, t]) => (
            <li key={id} class={`esya ${tanidik[id] ? 'var' : ''}`}>
              <strong>{tanidik[id] ? t.ad : '???'}</strong>
              <small>{tanidik[id] ? t.unvan : bolumAdi(t.bolum)}</small>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Sonlar({ state, onOku }: { state: GameState; onOku: (key: string) => void }) {
  return (
    <ul class="son-liste">
      {SONLAR.map((s) => {
        const n = state.koleksiyon.son[s.id] ?? 0;
        return (
          <li key={s.id}>
            <button class={`son-kart son-${s.id} ${n ? 'var' : ''}`} disabled={!n} onClick={() => onOku(`son:${s.id}`)}>
              <Resim ad={`son-${s.id}`} />
              <strong>{n ? s.ad : 'Bilinmeyen son'}</strong>
              <small>{s.sart}</small>
              {n > 0 && <span class="son-sayi">{n}×</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Kazanılmamış eşya bulanık durur, üstünde kilit vardır. */
function EsyaResmi({ ad, var_ }: { ad: string; var_: boolean }) {
  return (
    <span class="esya-resim">
      <Resim ad={ad} sinif="esya-foto" />
      {!var_ && <Ikon ad="kilit" boyut={18} />}
    </span>
  );
}

function Esyalar({ state }: { state: GameState }) {
  const kampus = [
    ...ETKINLIKLER.map((e) => ({
      id: e.id as string,
      ad: e.esya.ad,
      metin: `${e.esya.metin} ${e.pasif.isletmeler.length > 2 ? 'Teknoloji işletmeleri' : 'Kantin ve yurt'} +%${Math.round(e.pasif.oran * 100)} (${Math.min(e.pasif.tavan, state.koleksiyon.etkinlik[e.id] ?? 0)}/${e.pasif.tavan}).`,
      var: (state.koleksiyon.etkinlik[e.id] ?? 0) > 0,
      ipucu: e.ad,
    })),
    ...(Object.entries(DONUM_ESYALARI) as [DonumId, { ad: string; metin: string }][]).map(([id, e]) => ({
      id: id as string,
      ad: e.ad,
      metin: e.metin,
      var: !!state.seenScenes[`donum:${id}`],
      ipucu: 'Dönüm noktası',
    })),
  ];
  return (
    <div class="esyalar">
      <section>
        <h3 class="panel-ara">Kampüs</h3>
        <ul class="esya-liste">
          {kampus.map((e) => (
            <li key={e.ad} class={`esya ${e.var ? 'var' : ''} esya-kampus`}>
              <EsyaResmi ad={`esya-${e.id}`} var_={e.var} />
              <strong>{e.var ? e.ad : '???'}</strong>
              <small>{e.var ? e.metin : e.ipucu}</small>
            </li>
          ))}
        </ul>
      </section>
      {YOLLAR.map((y) => (
        <section key={y.id}>
          <h3 class="panel-ara">{y.kisa}</h3>
          <ul class="esya-liste">
            {yolEsyalari(state, y.id).map((e, i) => (
              <li key={e.ad} class={`esya ${e.var ? 'var' : ''} yol-${y.id}`}>
                <EsyaResmi ad={`esya-${y.id}-${i + 1}`} var_={e.var} />
                <strong>{e.var ? e.ad : '???'}</strong>
                <small>{e.var ? e.metin : `Proje: ${e.proje}`}</small>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Anilar({ state, onOku }: { state: GameState; onOku: (key: string) => void }) {
  const liste = anilar();
  const gruplar = [...new Set(liste.map((a) => a.grup))];
  const gorulen = liste.filter((a) => aniGoruldu(state, a.key)).length;
  return (
    <div class="anilar">
      <p class="panel-not">
        {gorulen}/{liste.length} anı. Görülenlere dokununca yeniden okunur.
      </p>
      {gruplar.map((g) => (
        <section key={g}>
          <h3 class="panel-ara">{g}</h3>
          <ul class="ani-liste">
            {liste
              .filter((a) => a.grup === g)
              .map((a) => {
                const ok = aniGoruldu(state, a.key);
                return (
                  <li key={a.key}>
                    <button class={`ani ${ok ? 'var' : ''}`} disabled={!ok} onClick={() => onOku(a.key)}>
                      <Ikon ad={ok ? 'yol' : 'kilit'} boyut={14} />
                      <span>{ok ? a.ad : '???'}</span>
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Meydanlar({ state }: { state: GameState }) {
  const aktif = state.hayat.meydan;
  return (
    <ul class="kartlar meydan-liste">
      {MEYDANLAR.map((m) => {
        const tamam = state.koleksiyon.meydan[m.id];
        const bu = aktif === m.id;
        return (
          <li key={m.id} class={`kart meydan-kart ${tamam ? 'tamam' : ''} ${bu ? 'kart-vurgu' : ''}`}>
            <div class="kart-ust">
              <strong>{m.ad}</strong>
              <span class="kart-adet">{tamam ? 'Tamamlandı' : bu ? (state.hayat.meydanBozuk ? 'Bozuldu' : 'Bu hayatta') : 'Bekliyor'}</span>
            </div>
            <p class="kart-aciklama">
              <b>Kural:</b> {m.kural} <b>Hedef:</b> {m.hedef}
            </p>
            <div class="kart-etki etki-auto">{m.odul}</div>
            {bu && !tamam && !state.hayat.meydanBozuk && (
              <div class="ilerleme ilerleme-altin">
                <div style={{ width: `${meydanIlerlemesi(state, m.id) * 100}%` }} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------------------------------------------------------------- Meydan okuma seçici */

export function MeydanSecici({ state, secim, onSec }: { state: GameState; secim: MeydanId | null; onSec: (m: MeydanId | null) => void }) {
  if (!meydanAcik(state)) return null;
  const m = secim ? meydanDef(secim) : null;
  return (
    <div class="meydan-sec">
      <small class="meydan-sec-baslik">Sonraki hayat için meydan okuma</small>
      <div class="meydan-cipler" role="radiogroup" aria-label="Meydan okuma">
        <button role="radio" aria-checked={secim === null} class={secim === null ? 'secili' : ''} onClick={() => onSec(null)}>
          Yok
        </button>
        {MEYDANLAR.map((x) => (
          <button key={x.id} role="radio" aria-checked={secim === x.id} class={`${secim === x.id ? 'secili' : ''} ${state.koleksiyon.meydan[x.id] ? 'tamam' : ''}`} onClick={() => onSec(x.id)}>
            {x.ad}
          </button>
        ))}
      </div>
      {m && (
        <p class="meydan-ozet">
          <b>Kural:</b> {m.kural} <b>Hedef:</b> {m.hedef} <b>Ödül:</b> {m.odul}
        </p>
      )}
    </div>
  );
}

/** Rektörlükte süren meydan okumanın küçük göstergesi (Miras panelinde). */
export function MeydanDurumu({ state }: { state: GameState }) {
  const m = state.hayat.meydan;
  if (!m) return null;
  const d = meydanDef(m);
  const bozuk = state.hayat.meydanBozuk;
  const tamam = !!state.koleksiyon.meydan[m];
  return (
    <div class={`meydan-durum ${bozuk ? 'bozuk' : ''} ${tamam ? 'tamam' : ''}`}>
      <small>Bu hayatın meydan okuması</small>
      <strong>{d.ad}</strong>
      <span>{tamam ? 'Tamamlandı' : bozuk ? 'Bozuldu' : d.hedef}</span>
      {!bozuk && !tamam && aktifMeydan(state) && (
        <div class="ilerleme ilerleme-altin">
          <div style={{ width: `${meydanIlerlemesi(state, m) * 100}%` }} />
        </div>
      )}
    </div>
  );
}

