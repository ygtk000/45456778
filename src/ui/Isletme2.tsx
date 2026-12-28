/**
 * Holding işletmelerinin panelleri (Aşama 6): yurt (odalar, hizmetler), seramik (fırın, siparişler),
 * teknokent (girişimler, patentler) ve uzay (hatlar, fırlatma). Kart dili Isletme.tsx ile aynı.
 */
import Decimal from 'break_infinity.js';
import type { ComponentChildren } from 'preact';
import {
  ASAMA_ADI, FIRIN_EN_FAZLA, FIRIN_SICAKLIK_EN_AZ, FIRIN_SICAKLIK_EN_COK, HATLAR, HAVA_ADI, HIZMETLER, PARCA_DEPO, SEKTORLER,
  SERAMIK_URUNLER, SIPARIS_AKTIF, UYDU_GELIR, YURT_BLOK_EN_FAZLA, YURT_DONEM_ADI, YURT_FIYAT_ADIM, YURT_FIYAT_EN_AZ, YURT_FIYAT_EN_COK,
  YURT_KAT_EN_FAZLA, YURT_ODA_KAT,
} from '../data/isletme2';
import { formatDuration, formatNumber } from '../engine/format';
import type { GameState } from '../engine/state';
import {
  adilFiyat, blokBedeli, blokEkle, blokEklenebilir, donemCarpani, doluluk, fiyatAyarla, hizmetAl, hizmetGideri, katBedeli, katEkle,
  memnuniyetHedefi, odaSayisi, ogrenciEviBonusu, talep, yurtGelirSaniye,
} from '../engine/yurt';
import {
  KALKAN_DEPO, birimFiyat, firinBedeli, firinEkle, kalite, seramikGelirSaniye, seramikUrun, seviyeBedeli, seviyeYukselt,
  sicaklikAyarla, siparisDegeri, siparisKabul, siparisReddet, tolerans, uretimHizi, urunAcik, urunSec, yakitGideri,
} from '../engine/seramik';
import {
  asamaSuresi, asamaYatir, asamaYatirimi, basariOlasiligi, bostaMuhendis, cikisDegeri, girisimKapat, girisimKur,
  girisimKurulabilir, muhendisAl, muhendisAta, muhendisBedeli, patentOlasiligi, sektor, telifSaniye, yerSayisi,
} from '../engine/teknokent';
import {
  aktifUydu, basariOlasiligi as firlatmaBasarisi, firlatmaEngeli, gorevOdulu, hatBedeli, hatHizi, hatYukselt, kalkanKullanimi,
  pencere, pencereHavasi, uyduBasina, uyduGeliriSaniye,
} from '../engine/uzay';
import { Ikon } from './Ikon';
import { AlimSecici, TopluDugme } from './TopluDugme';
import { Resim } from './Resim';
import { Baslik, Kart, Ozet, TlDugme, saatYaz, tl } from './Isletme';

type Set = (s: GameState) => void;

const yuzde = (x: number) => `%${Math.round(x * 100)}`;
const virgul = (x: number, n = 1) => x.toFixed(n).replace('.', ',');
const sayi = (x: number) => formatNumber(new Decimal(x));

/** Büyük değer ve iki yanında adım düğmeleri (form alanı yerine). */
function Ayar({ etiket, deger, alt, adimlar, onAdim, yazi = String }: {
  etiket: string;
  deger: ComponentChildren;
  alt?: ComponentChildren;
  adimlar: number[];
  onAdim: (d: number) => void;
  /** Adım düğmesinin yazısı (büyük tutarlar kısaltılır). */
  yazi?: (a: number) => string;
}) {
  const sol = [...adimlar].reverse().map((a) => -a);
  return (
    <div class="ayar">
      <div class="ayar-adimlar">
        {sol.map((a) => (
          <button key={a} class="mini-dugme" onClick={() => onAdim(a)}>
            −{yazi(-a)}
          </button>
        ))}
      </div>
      <div class="ayar-deger">
        <small>{etiket}</small>
        <strong>{deger}</strong>
        {alt && <span>{alt}</span>}
      </div>
      <div class="ayar-adimlar">
        {adimlar.map((a) => (
          <button key={a} class="mini-dugme" onClick={() => onAdim(a)}>
            +{yazi(a)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Cubuk({ oran, ton }: { oran: number; ton?: 'iyi' | 'kotu' | 'altin' }) {
  return (
    <div class={`ilerleme ${ton ? `ilerleme-${ton}` : ''}`}>
      <div style={{ width: `${Math.max(0, Math.min(1, oran)) * 100}%` }} />
    </div>
  );
}

/* ---------------------------------------------------------------- Yurt */

export function YurtOdalar({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const y = state.isletme.yurt;
  const dol = doluluk(state, now);
  const adil = adilFiyat(state);
  const ay = new Date(now).getMonth();
  return (
    <>
      <AlimSecici />
      <Ozet
        satirlar={[
          ['Oda', `${odaSayisi(state)}`],
          ['Doluluk', yuzde(dol)],
          ['Dönem', `${YURT_DONEM_ADI(ay)} ×${virgul(donemCarpani(now, state), 2)}`],
          ['Kira', `${tl(yurtGelirSaniye(state, now))}/sn`],
          ['Talep', `×${virgul(talep(state, now), 2)}`],
          ['Öğrenci evleri', `+${yuzde(ogrenciEviBonusu(state))}`],
        ]}
      />
      {state.golge.riskli.yurt && <p class="panel-uyari">Yangın merdiveni sahanlıkları da kirada. Öğrenciler fark etti.</p>}
      <Ayar
        etiket="Aylık ücret"
        deger={tl(y.fiyat)}
        alt={`Adil ücret ${tl(adil)} · ${y.fiyat <= adil ? 'öğrenci dostu' : 'pahalı'}`}
        adimlar={[YURT_FIYAT_ADIM, YURT_FIYAT_ADIM * 10]}
        yazi={(a) => tl(a).replace(' TL', '').replace(',00', '')}
        onAdim={(d) => onSet(fiyatAyarla(state, y.fiyat + d))}
      />
      <p class="panel-not">
        Ucuz yurt dolar ve sevilir; pahalı yurt boş kalır ve şikâyet toplar. Ücret {tl(YURT_FIYAT_EN_AZ)} ile {tl(YURT_FIYAT_EN_COK)} arası.
      </p>
      <Baslik>Bloklar</Baslik>
      <ul class="kartlar">
        {y.bloklar.map((kat, i) => (
          <li key={i} class="kart blok-kart">
            <Resim ad="tesis-blok" />
            <div class="kart-ust">
              <strong>{String.fromCharCode(65 + i)} Blok</strong>
              <span class="kart-adet">
                {kat}/{YURT_KAT_EN_FAZLA} kat · {kat * YURT_ODA_KAT} oda
              </span>
            </div>
            <div class="blok-cizim" aria-hidden="true">
              {Array.from({ length: YURT_KAT_EN_FAZLA }, (_, k) => (
                <i key={k} class={k < kat ? (k / kat < dol ? 'dolu' : 'bos') : 'yok'} />
              ))}
            </div>
            {kat < YURT_KAT_EN_FAZLA ? (
              <TopluDugme state={state} onSet={onSet} birim="tl" onek="Kat" adim={(x) => katEkle(x, i)} bedel={katBedeli} />
            ) : (
              <span class="dugum-tam">Tam</span>
            )}
          </li>
        ))}
        {blokEklenebilir(state) && (
          <Kart resim="tesis-blok" baslik="Yeni blok" aciklama={`Bahçenin öbür ucuna. Tek katla başlar. En çok ${YURT_BLOK_EN_FAZLA} blok.`}>
            <TopluDugme state={state} onSet={onSet} birim="tl" adim={blokEkle} bedel={blokBedeli} />
          </Kart>
        )}
      </ul>
    </>
  );
}

export function YurtHizmet({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const y = state.isletme.yurt;
  const hedef = memnuniyetHedefi(state, now);
  return (
    <>
      <div class="memnuniyet">
        <div class="memnuniyet-ust">
          <span>Memnuniyet</span>
          <strong>{Math.round(y.memnuniyet)}</strong>
          <small>
            {hedef > y.memnuniyet + 0.5 ? '▲' : hedef < y.memnuniyet - 0.5 ? '▼' : '·'} hedef {Math.round(hedef)}
          </small>
        </div>
        <div class="memnuniyet-cubuk">
          <div style={{ width: `${y.memnuniyet}%` }} />
          <i style={{ left: '40%' }} title="Şikâyet eşiği" />
          <i style={{ left: '80%' }} title="Övgü eşiği" />
        </div>
        <small>40'ın altında şikâyetler kampüs akışına düşer; 80'in üstünde övgü gelir.</small>
      </div>
      <Ozet satirlar={[['Hizmet gideri', `${yuzde(hizmetGideri(state))} gelir`], ['Adil ücret', tl(adilFiyat(state))]]} />
      <ul class="kartlar">
        {HIZMETLER.map((h) => {
          const var_ = !!y.hizmet[h.id];
          return (
            <Kart
              key={h.id}
              resim={`hizmet-${h.id}`}
              baslik={h.ad}
              adet={var_ ? 'Var' : undefined}
              vurgu={var_}
              aciklama={h.aciklama}
              etki={`Memnuniyet +${h.memnuniyet} · adil ücret +${yuzde(h.fiyat)} · gider ${yuzde(h.gider)}`}
            >
              {!var_ && <TlDugme bedel={h.bedel} state={state} onClick={() => onSet(hizmetAl(state, h.id))} />}
            </Kart>
          );
        })}
      </ul>
    </>
  );
}

/* ---------------------------------------------------------------- Seramik */

export function Firin({ state, onSet }: { state: GameState; onSet: Set }) {
  const s = state.isletme.seramik;
  const u = seramikUrun(s.urun);
  const q = kalite(state);
  const net = seramikGelirSaniye(state);
  const tol = tolerans(state);
  // Termometre: 800–1700 arasında konum; ideal bant ürünün idealinin ± toleransı.
  const konum = (t: number) => ((t - FIRIN_SICAKLIK_EN_AZ) / (FIRIN_SICAKLIK_EN_COK - FIRIN_SICAKLIK_EN_AZ)) * 100;
  return (
    <>
      <AlimSecici />
      <Ozet
        satirlar={[
          ['Ürün', u.ad],
          ['Kalite', yuzde(q)],
          ['Üretim', `${virgul(uretimHizi(state) * 60)}/dk`],
          ['Birim fiyat', tl(birimFiyat(state))],
          ['Yakıt', `−${tl(yakitGideri(state))}/sn`],
          ['Net', `${net < 0 ? '−' : ''}${tl(Math.abs(net))}/sn`],
        ]}
      />
      <div class="termometre" aria-label="Fırın sıcaklığı">
        <div class="termometre-bant" style={{ left: `${konum(u.ideal - tol)}%`, width: `${konum(u.ideal + tol) - konum(u.ideal - tol)}%` }} />
        <div class="termometre-ideal" style={{ left: `${konum(u.ideal)}%` }} />
        <div class="termometre-ibre" style={{ left: `${konum(s.sicaklik)}%` }} />
        <span class="termometre-uc sol">{FIRIN_SICAKLIK_EN_AZ}°</span>
        <span class="termometre-uc sag">{FIRIN_SICAKLIK_EN_COK}°</span>
      </div>
      <Ayar
        etiket="Fırın sıcaklığı"
        deger={`${s.sicaklik} °C`}
        alt={`${u.ad} için ideal ${u.ideal} °C · tolerans ±${Math.round(tol)}`}
        adimlar={[25, 100]}
        onAdim={(d) => onSet(sicaklikAyarla(state, s.sicaklik + d))}
      />
      {state.golge.riskli.seramik && <p class="panel-uyari">Sırda kurşun var. Laboratuvar raporu hâlâ "kayıp".</p>}
      <Baslik>Ürün</Baslik>
      <div class="urun-sec">
        {SERAMIK_URUNLER.map((x) => {
          const acik = urunAcik(state, x);
          return (
            <button key={x.id} class={`mini-dugme ${s.urun === x.id ? 'secili' : ''}`} disabled={!acik} onClick={() => onSet(urunSec(state, x.id))}>
              {x.ad}
              <small>{acik ? `${x.ideal} °C · ${tl(x.fiyat)}` : 'Ar-Ge'}</small>
            </button>
          );
        })}
      </div>
      {s.urun === 'kalkan' && <p class="panel-not">Isı kalkanı karoları uzay şirketine gider (depo {Math.floor(s.kalkan)}/{KALKAN_DEPO}); fazlası satılır.</p>}
      <Baslik>Fabrika</Baslik>
      <ul class="kartlar">
        <Kart resim="tesis-firin" baslik="Fırınlar" adet={`${s.firin}/${FIRIN_EN_FAZLA}`} aciklama="Her fırın üretimi bir kat artırır; yakıtı da." etki={<FirinSirasi n={s.firin} />}>
          {s.firin < FIRIN_EN_FAZLA && <TopluDugme state={state} onSet={onSet} birim="tl" adim={firinEkle} bedel={firinBedeli} />}
        </Kart>
        <Kart resim="tesis-hat" baslik="Hat seviyesi" adet={`Sv ${s.seviye}`} aciklama="Bant hızı, kalıp, ustabaşının sabrı." etki={`Fırın başına +%25 üretim`}>
          <TopluDugme state={state} onSet={onSet} birim="tl" adim={seviyeYukselt} bedel={seviyeBedeli} />
        </Kart>
      </ul>
    </>
  );
}

function FirinSirasi({ n }: { n: number }) {
  return (
    <span class="firin-sirasi" aria-hidden="true">
      {Array.from({ length: FIRIN_EN_FAZLA }, (_, i) => (
        <i key={i} class={i < n ? 'yanik' : ''} />
      ))}
    </span>
  );
}

export function Siparisler({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const s = state.isletme.seramik;
  return (
    <>
      <Ozet satirlar={[['Sözleşme', `${s.aktif.length}/${SIPARIS_AKTIF}`], ['Bekleyen teklif', `${s.teklifler.length}`], ['Sonraki teklif', s.sonrakiSiparis > now ? saatYaz(s.sonrakiSiparis) : 'yakında']]} />
      {s.aktif.length > 0 && <Baslik>Süren sözleşmeler</Baslik>}
      <ul class="kartlar">
        {s.aktif.map((sp) => {
          const u = seramikUrun(sp.urun);
          const uygun = s.urun === sp.urun && kalite(state) >= sp.kalite;
          return (
            <Kart key={sp.uid} baslik={sp.musteri} adet={`${u.ad}`} vurgu={uygun} aciklama={uygun ? 'Fırın bu siparişi üretiyor.' : `Üretmek için ${u.ad} seç, kaliteyi en az ${yuzde(sp.kalite)} tut.`}>
              <div class="siparis-durum">
                <Cubuk oran={sp.teslim / sp.adet} ton="altin" />
                <small>
                  {sayi(Math.floor(sp.teslim))}/{sayi(sp.adet)} · {formatDuration(Math.max(0, sp.bitis - now) / 1000)} kaldı · {tl(siparisDegeri(state, sp))}
                </small>
              </div>
            </Kart>
          );
        })}
      </ul>
      <Baslik>Teklifler</Baslik>
      {!s.teklifler.length && <p class="panel-not">Masada teklif yok. Yenisi 40 dakikada bir gelir.</p>}
      <ul class="kartlar">
        {s.teklifler.map((sp) => {
          const u = seramikUrun(sp.urun);
          const acik = urunAcik(state, u);
          return (
            <Kart
              key={sp.uid}
              baslik={sp.musteri}
              adet={u.ad}
              kilitli={!acik}
              aciklama={`${sayi(sp.adet)} adet · kalite en az ${yuzde(sp.kalite)} · ${sp.saat} saat içinde · piyasanın ${virgul(sp.carpan)} katı`}
              etki={`Teslimde ${tl(siparisDegeri(state, sp))} · gecikirse saygınlık −1`}
            >
              <div class="sat-dugmeler">
                <button class="fiyat" onClick={() => onSet(siparisReddet(state, sp.uid))}>
                  Reddet
                </button>
                <button class="fiyat" disabled={!acik || s.aktif.length >= SIPARIS_AKTIF} onClick={() => onSet(siparisKabul(state, sp.uid, now))}>
                  {acik ? 'Kabul' : 'Ar-Ge gerek'}
                </button>
              </div>
            </Kart>
          );
        })}
      </ul>
    </>
  );
}

/* ---------------------------------------------------------------- Teknokent */

export function Girisimler({ state, now, onSet }: { state: GameState; now: number; onSet: Set }) {
  const t = state.isletme.teknokent;
  const bosta = bostaMuhendis(state);
  return (
    <>
      <AlimSecici />
      <Ozet
        satirlar={[
          ['Girişim yeri', `${t.girisimler.length}/${yerSayisi(state)}`],
          ['Mühendis', `${bosta} boşta / ${t.muhendis}`],
          ['Çıkış', `${t.cikis} · batan ${t.batan}`],
          ['Telif', `${tl(telifSaniye(state))}/sn`],
        ]}
      />
      <ul class="kartlar">
        {t.girisimler.map((g) => {
          const sk = sektor(g.sektor);
          const bekliyor = g.bitis === 0;
          const oran = bekliyor ? 1 : 1 - Math.max(0, g.bitis - now) / g.sure;
          return (
            <li key={g.uid} class={`kart girisim-kart ${bekliyor ? 'kart-vurgu' : ''}`}>
              <div class="kart-ust">
                <strong>{g.ad}</strong>
                <span class="kart-adet">
                  {sk.ad} · {ASAMA_ADI[g.asama]}
                </span>
              </div>
              <div class="girisim-asamalar" aria-hidden="true">
                {ASAMA_ADI.map((a, i) => (
                  <i key={a} class={i < g.asama ? 'gecti' : i === g.asama ? 'simdi' : ''} />
                ))}
                <i class="cikis" />
              </div>
              {bekliyor ? (
                <p class="kart-aciklama">{ASAMA_ADI[g.asama]} turu için yatırım bekliyor. Başarı şansı {yuzde(basariOlasiligi(g))}.</p>
              ) : (
                <div class="siparis-durum">
                  <Cubuk oran={oran} ton="iyi" />
                  <small>
                    {formatDuration(Math.max(0, g.bitis - now) / 1000)} · başarı {yuzde(basariOlasiligi(g))} · yatırım {tl(g.yatirim)}
                  </small>
                </div>
              )}
              <div class="girisim-alt">
                <div class="muhendis-ata" role="group" aria-label="Mühendis">
                  <button class="mini-dugme" disabled={g.muhendis < 1} onClick={() => onSet(muhendisAta(state, g.uid, -1, now))}>
                    −
                  </button>
                  <span>
                    <Ikon ad="mezun" boyut={14} /> {g.muhendis}
                  </span>
                  <button class="mini-dugme" disabled={bosta < 1} onClick={() => onSet(muhendisAta(state, g.uid, 1, now))}>
                    +
                  </button>
                </div>
                {bekliyor && (
                  <div class="sat-dugmeler">
                    <button class="fiyat" onClick={() => onSet(girisimKapat(state, g.uid))}>
                      Kapat
                    </button>
                    <TlDugme bedel={asamaYatirimi(state, g.sektor, g.asama, now)} state={state} onClick={() => onSet(asamaYatir(state, g.uid, now))} />
                  </div>
                )}
              </div>
              {g.asama === ASAMA_ADI.length - 1 && <small class="girisim-cikis">Çıkışta {tl(cikisDegeri(state, g))} döner (yatırım ×{virgul(sk.carpan)})</small>}
            </li>
          );
        })}
      </ul>
      <Baslik>Yeni girişim</Baslik>
      {!girisimKurulabilir(state) && <p class="panel-not">Bütün yerler dolu. Kuluçka katı Ar-Ge'si yer açar.</p>}
      <ul class="kartlar">
        {SEKTORLER.map((sk) => (
          <Kart
            key={sk.id}
            resim={`sektor-${sk.id}`}
            baslik={sk.ad}
            aciklama={sk.aciklama}
            etki={`Başarı ${yuzde(sk.basari)}/aşama · ${formatDuration(asamaSuresi(state, sk.id, 0, 0) / 1000)} · çıkış ×${virgul(sk.carpan)} · patent ${yuzde(patentOlasiligi(state, sk.id))}`}
            kilitli={!girisimKurulabilir(state)}
          >
            {girisimKurulabilir(state) && <TlDugme bedel={asamaYatirimi(state, sk.id, 0, now)} state={state} onClick={() => onSet(girisimKur(state, sk.id, now))} />}
          </Kart>
        ))}
        <Kart resim="tesis-muhendis" baslik="Mühendis al" adet={`${t.muhendis}`} aciklama="İTÜ mezunu, gece yarısı commit atan cinsten." etki="Atandığı girişime başarı +%3, hız +%15">
          <TopluDugme state={state} onSet={onSet} birim="tl" adim={muhendisAl} bedel={muhendisBedeli} />
        </Kart>
      </ul>
      {t.gunluk.length > 0 && (
        <>
          <Baslik>Teknokent günlüğü</Baslik>
          <ul class="gunluk">
            {t.gunluk.map((g, i) => (
              <li key={i} class={g.iyi ? 'iyi' : 'kotu'}>
                <small>{saatYaz(g.at)}</small> {g.text}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export function Patentler({ state }: { state: GameState }) {
  const p = state.isletme.teknokent.patentler;
  const malzeme = p.filter((x) => x.sektor === 'malzeme').length;
  const savunma = p.filter((x) => x.sektor === 'savunma').length;
  return (
    <>
      <Ozet satirlar={[['Patent', `${p.length}`], ['Telif', `${tl(telifSaniye(state))}/sn`], ['Fırın toleransı', `+${yuzde(Math.min(0.5, 0.1 * malzeme))}`], ['Fırlatma', `+${yuzde(Math.min(0.15, 0.03 * savunma))}`]]} />
      {!p.length && <p class="panel-not">Henüz patent yok. Çıkış yapan girişimler bazen patentlerini bize bırakır.</p>}
      <ul class="kartlar">
        {p.map((x, i) => (
          <Kart key={i} resim={`sektor-${x.sektor}`} baslik={x.ad} adet={sektor(x.sektor).ad} etki={`${tl(x.telif)}/sn telif${x.sektor === 'malzeme' ? ' · fırın toleransı' : x.sektor === 'savunma' ? ' · fırlatma başarısı' : ''}`} />
        ))}
      </ul>
    </>
  );
}

/* ---------------------------------------------------------------- Uzay */

export function Hatlar({ state, onSet }: { state: GameState; onSet: Set }) {
  const u = state.isletme.uzay;
  return (
    <>
      <AlimSecici />
      <p class="panel-not">Her fırlatma bir gövde, bir motor, bir aviyonik ve bir uydu ister. Depoda her parçadan en çok {PARCA_DEPO} durur.</p>
      <ul class="kartlar">
        {HATLAR.map((h) => {
          const n = u.parca[h.id];
          return (
            <li key={h.id} class={`kart hat-kart ${n >= 1 ? '' : 'kart-vurgu'}`}>
              <Resim ad={`hat-${h.id}`} />
              <div class="kart-ust">
                <strong>{h.ad}</strong>
                <span class="kart-adet">Sv {u.hat[h.id]}</span>
              </div>
              <div class="parca-raf" aria-label={`${Math.floor(n)} parça`}>
                {Array.from({ length: PARCA_DEPO }, (_, i) => (
                  <i key={i} class={i < Math.floor(n) ? 'dolu' : i === Math.floor(n) ? 'yapiliyor' : ''} style={i === Math.floor(n) ? { '--o': n - Math.floor(n) } : undefined} />
                ))}
              </div>
              <small class="kart-aciklama">{virgul(hatHizi(state, h.id) * 60, 2)} parça/saat</small>
              <TopluDugme state={state} onSet={onSet} birim="tl" onek="Sv+" adim={(x) => hatYukselt(x, h.id)} bedel={(x) => hatBedeli(x, h.id)} />
            </li>
          );
        })}
      </ul>
    </>
  );
}

const ENGEL = { parca: 'Parçalar eksik', pencere: 'Pencere kapalı', firtina: 'Fırtına: fırlatma iptal' } as const;

export function Firlatma({ state, now, onFirlat }: { state: GameState; now: number; onFirlat: () => void }) {
  const u = state.isletme.uzay;
  const p = pencere(now);
  const engel = firlatmaEngeli(state, now);
  const uydu = aktifUydu(state, now);
  const sonraki = [1, 2, 3].map((i) => {
    const bas = p.bas + i * 3 * 3_600_000;
    return { bas, hava: pencereHavasi(p.sira + i) };
  });
  return (
    <>
      <div class={`pencere-levha ${p.acik ? 'acik' : ''} hava-${p.hava}`}>
        <div>
          <small>Fırlatma penceresi</small>
          <strong>{p.acik ? `Açık · ${formatDuration((p.son - now) / 1000)}` : `${saatYaz(p.bas)}'de açılır`}</strong>
        </div>
        <span class="hava">{HAVA_ADI[p.hava]}</span>
      </div>
      <Ozet
        satirlar={[
          ['Başarı', engel === 'firtina' ? '—' : yuzde(firlatmaBasarisi(state, now))],
          ['Isı kalkanı', `${kalkanKullanimi(state)} karo`],
          ['Görev ödülü', tl(gorevOdulu(state))],
          ['Yörüngede', `${uydu} uydu · ${tl(uyduGeliriSaniye(state, now))}/sn`],
        ]}
      />
      <div class="parca-kontrol">
        {HATLAR.map((h) => (
          <span key={h.id} class={u.parca[h.id] >= 1 ? 'tamam' : 'eksik'}>
            {h.ad.replace(' hattı', '')} {Math.floor(u.parca[h.id])}
          </span>
        ))}
      </div>
      <button class={`altin-dugme genis firlat-dugme ${engel ? '' : 'hazir'}`} disabled={!!engel} onClick={onFirlat}>
        <Ikon ad="roket" boyut={20} /> {engel ? ENGEL[engel] : `Fırlat · ${uyduBasina(state)} uydu`}
      </button>
      {u.son && (
        <p class={`panel-not firlatma-son ${u.son.basari ? 'iyi' : 'kotu'}`}>
          Son fırlatma ({saatYaz(u.son.at)}): {u.son.basari ? `başarılı, ${u.son.uydu} uydu yörüngede.` : 'başarısız. Basına "planlı test" dendi.'}
        </p>
      )}
      <Baslik>Sonraki pencereler</Baslik>
      <ul class="pencere-liste">
        {sonraki.map((x) => (
          <li key={x.bas} class={`hava-${x.hava}`}>
            {saatYaz(x.bas)} · {HAVA_ADI[x.hava]}
          </li>
        ))}
      </ul>
      <p class="panel-not">
        Uydu 24 saat boyunca saniyede {tl(UYDU_GELIR)} kazandırır. Başarılı {u.firlatma} · başarısız {u.basarisiz}.
      </p>
      {state.golge.riskli.uzay && <p class="panel-uyari">Aviyonik kartlar "yedek parça" faturasıyla yola çıkıyor.</p>}
    </>
  );
}
