/**
 * Aşama 8 arayüzü: Üniversite Sicil Kartı (kayıt, giriş, profil, kayıt dosyası), bulut çakışma seçimi,
 * dört sıralama tablosu ve Nurten Hanım'ın sicil önerisi.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { MEYDANLAR, MeydanId } from '../data/koleksiyon';
import { ASISTAN } from '../data/rektor';
import {
  KayitOzeti, LIG_ADI, SILT_BASAMAK, TEMALAR, TemaId, donemPuani, donemeGirebilir, golgeDefteriGorunur, kayitOzeti,
  lig, siltAdi, sonrakiSilt,
} from '../engine/cevrimici';
import { currentChapter } from '../engine/game';
import Decimal from 'break_infinity.js';
import { formatDuration, formatNumber as fmtD } from '../engine/format';
import { exportSave, importSave } from '../engine/save';
import type { GameState } from '../engine/state';
import { applyOffline } from '../engine/step';
import { RUMUZ_DESENI, RekorSatiri, TabloSatiri, api, hataMetni } from '../net/sunucu';
import type { Cevrimici } from '../net/useCevrimici';
import nurtenUrl from '../assets/chibi/nurten.webp';
import { Chibi } from './Chibi';
import { Ikon } from './Ikon';
import { yuzStili } from './yuzKirp';

const formatNumber = (x: number) => fmtD(new Decimal(x));

function tarih(iso: string | number): string {
  const d = new Date(iso);
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' });
}

function saatli(iso: string | number): string {
  const d = new Date(iso);
  return d.toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function once(ms: number): string {
  const sn = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (sn < 60) return 'az önce';
  return `${formatDuration(sn)} önce`;
}

function sicilNo(id: string): string {
  const h = id.replace(/-/g, '').toUpperCase();
  return `${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}`;
}

/** Sicil numarasından çizilen barkod şeridi (yalnızca süs). */
function Barkod({ metin }: { metin: string }) {
  const cubuklar: number[] = [];
  for (const c of metin) {
    const k = c.charCodeAt(0);
    cubuklar.push(1 + (k % 3), 1 + ((k >> 2) % 2), 2 + ((k >> 1) % 2));
  }
  let x = 0;
  return (
    <svg class="barkod" viewBox={`0 0 ${cubuklar.reduce((a, b) => a + b + 1, 0)} 10`} preserveAspectRatio="none" aria-hidden="true">
      {cubuklar.map((w, i) => {
        const r = i % 2 === 0 ? <rect key={i} x={x} y={0} width={w} height={10} /> : null;
        x += w + 1;
        return r;
      })}
    </svg>
  );
}

function Alan({ etiket, children }: { etiket: string; children: preact.ComponentChildren }) {
  return (
    <label class="sicil-alan">
      <small>{etiket}</small>
      {children}
    </label>
  );
}

/* ------------------------------------------------------------------ Sicil Kartı */

export function SicilKarti({ state, c, onSet }: { state: GameState; c: Cevrimici; onSet: (s: GameState) => void }) {
  const [mod, setMod] = useState<'giris' | 'kayit'>('kayit');
  const [eposta, setEposta] = useState('');
  const [sifre, setSifre] = useState('');
  const [rumuz, setRumuz] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [bekle, setBekle] = useState(false);
  const [rumuzDuzen, setRumuzDuzen] = useState(false);
  const stage = currentChapter(state).stage;
  const k = state.koleksiyon.sunucu;

  const yap = async (fn: () => Promise<void>) => {
    setHata(null);
    setBekle(true);
    try {
      await fn();
    } catch (e) {
      setHata(hataMetni(e));
    } finally {
      setBekle(false);
    }
  };

  const rumuzHatasi = rumuz && !RUMUZ_DESENI.test(rumuz) ? '3-18 harf, rakam ya da alt çizgi' : null;
  const p = c.profil;
  const no = p ? sicilNo(p.id) : 'XXXX-XXXX-XXXX';
  const cooldownBitis = p ? Date.parse(p.nickname_changed_at) + 7 * 24 * 3600 * 1000 : 0;
  const rumuzDegisebilir = p ? cooldownBitis <= Date.now() || p.nickname_changed_at === p.created_at : false;

  let govde;
  if (p) {
    govde = (
      <>
        <div class="sicil-satirlar">
          {rumuzDuzen ? (
            <Alan etiket="Yeni rumuz">
              <input value={rumuz} maxLength={18} onInput={(e) => setRumuz(e.currentTarget.value)} placeholder={p.nickname} autoFocus />
            </Alan>
          ) : (
            <div class="sicil-alan">
              <small>Rumuz</small>
              <strong class="sicil-rumuz">{p.nickname}</strong>
            </div>
          )}
          <div class="sicil-alan">
            <small>Katman</small>
            <strong>{kayitOzeti(state).katman}</strong>
          </div>
          <div class="sicil-alan">
            <small>Kayıt</small>
            <strong>{tarih(p.created_at)}</strong>
          </div>
          <div class="sicil-alan">
            <small>Dönem Şilti</small>
            <strong>{siltAdi(k.derece) ? `${siltAdi(k.derece)} · ${k.derece} derece` : 'Henüz yok'}</strong>
          </div>
        </div>
      </>
    );
  } else if (c.oturum) {
    govde = (
      <div class="sicil-satirlar">
        <div class="sicil-alan">
          <small>E-posta</small>
          <strong>{c.eposta}</strong>
        </div>
        <Alan etiket="Rumuz">
          <input value={rumuz} maxLength={18} onInput={(e) => setRumuz(e.currentTarget.value)} placeholder="Kampüste görünecek ad" />
        </Alan>
      </div>
    );
  } else {
    govde = (
      <div class="sicil-satirlar">
        <Alan etiket="E-posta">
          <input type="email" autoComplete="email" value={eposta} onInput={(e) => setEposta(e.currentTarget.value)} placeholder="E-posta adresinizi girin" />
        </Alan>
        <Alan etiket="Şifre">
          <input type="password" autoComplete={mod === 'kayit' ? 'new-password' : 'current-password'} value={sifre} onInput={(e) => setSifre(e.currentTarget.value)} placeholder="En az 6 karakter" />
        </Alan>
        {mod === 'kayit' && (
          <Alan etiket="Rumuz">
            <input value={rumuz} maxLength={18} onInput={(e) => setRumuz(e.currentTarget.value)} placeholder="Kampüste görünecek ad" />
          </Alan>
        )}
      </div>
    );
  }

  return (
    <div class="sicil">
      <article class={`sicil-kart ${p ? 'dolu' : ''}`}>
        <header class="sicil-ust">
          <span class="sicil-amblem"><Ikon ad="rektorluk" boyut={16} /></span>
          <span class="sicil-kurum">
            <b>İstanbul Teknik Üniversitesi</b>
            <small>Üniversite Sicil Kartı</small>
          </span>
          {!p && !c.oturum && (
            <span class="sicil-mod">
              <button class={mod === 'kayit' ? 'secili' : ''} onClick={() => setMod('kayit')}>Yeni</button>
              <button class={mod === 'giris' ? 'secili' : ''} onClick={() => setMod('giris')}>Giriş</button>
            </span>
          )}
        </header>
        <div class="sicil-govde">
          <div class="sicil-foto">
            <Chibi stage={stage} size={74} mood="mutlu" animated={false} face />
            <small>{p ? 'Onaylı' : 'Fotoğraf'}</small>
          </div>
          {govde}
        </div>
        <footer class="sicil-alt">
          <span class="sicil-no">
            <small>Sicil No</small>
            <b>{no}</b>
          </span>
          <Barkod metin={no} />
        </footer>
      </article>

      {c.onayBekliyor && !c.oturum && (
        <p class="sicil-not">
          <b>{c.onayBekliyor}</b> adresine onay bağlantısı gönderildi. Onayladıktan sonra buradan giriş yapın; sicil otomatik açılır.
        </p>
      )}
      {(hata || rumuzHatasi) && <p class="sicil-hata">{hata ?? rumuzHatasi}</p>}

      <div class="sicil-eylem">
        {p ? (
          rumuzDuzen ? (
            <>
              <button class="altin-dugme" disabled={bekle || !rumuz || !!rumuzHatasi} onClick={() => yap(async () => { await c.rumuzDegistir(rumuz); setRumuzDuzen(false); setRumuz(''); })}>
                Kaydet
              </button>
              <button class="ikincil-dugme" onClick={() => setRumuzDuzen(false)}>Vazgeç</button>
            </>
          ) : (
            <>
              <button class="altin-dugme" disabled={bekle || c.durum === 'calisiyor'} onClick={() => yap(c.esitle)}>
                Şimdi eşitle
              </button>
              <button class="ikincil-dugme" disabled={!rumuzDegisebilir} onClick={() => setRumuzDuzen(true)}>
                Rumuz
              </button>
              <button class="ikincil-dugme" disabled={bekle} onClick={() => yap(c.cikis)}>Çıkış</button>
            </>
          )
        ) : c.oturum ? (
          <button class="altin-dugme genis" disabled={bekle || !rumuz || !!rumuzHatasi} onClick={() => yap(() => c.sicilAc(rumuz))}>
            Sicili tamamla
          </button>
        ) : mod === 'kayit' ? (
          <button class="altin-dugme genis" disabled={bekle || !eposta || sifre.length < 6 || !rumuz || !!rumuzHatasi} onClick={() => yap(() => c.kayitOl(eposta.trim(), sifre, rumuz))}>
            {bekle ? 'Bekleyin' : 'Sicil aç'}
          </button>
        ) : (
          <button class="altin-dugme genis" disabled={bekle || !eposta || !sifre} onClick={() => yap(() => c.girisYap(eposta.trim(), sifre))}>
            {bekle ? 'Bekleyin' : 'Giriş yap'}
          </button>
        )}
      </div>

      {p && (
        <dl class="ozet sicil-ozet">
          <div>
            <dt>Bulut</dt>
            <dd class={`durum-${c.durum}`}>{c.durum === 'calisiyor' ? 'Eşitleniyor' : c.durum === 'hata' ? 'Hata' : 'Güncel'}</dd>
          </div>
          <div>
            <dt>Son eşitleme</dt>
            <dd>{c.son ? once(c.son) : 'Yok'}</dd>
          </div>
          <div>
            <dt>Sürüm</dt>
            <dd>{c.revision ?? '-'}</dd>
          </div>
        </dl>
      )}
      {p && !rumuzDegisebilir && !rumuzDuzen && <p class="sicil-not">Rumuz {saatli(cooldownBitis)} tarihinden sonra yeniden değiştirilebilir.</p>}
      {c.mesaj && <p class="sicil-hata">{c.mesaj}</p>}

      {!p && (
        <ul class="sicil-faydalar">
          <li><Ikon ad="bulut" boyut={16} /> İlerleme buluta yazılır, her cihazdan devam edilir.</li>
          <li><Ikon ad="kupa" boyut={16} /> Beş günlük dönemlerde 40 kişilik şubelerde yarışılır.</li>
          <li><Ikon ad="pano" boyut={16} /> Rektör olunca Ayazağa Panosu'na yazılır.</li>
        </ul>
      )}

      <KayitDosyasi state={state} c={c} onSet={onSet} />
    </div>
  );
}

/** Kayıt dosyası: dışa ve içe aktarma (içe aktarılan kayıt bu dönem yarışmaz). */
function KayitDosyasi({ state, c, onSet }: { state: GameState; c: Cevrimici; onSet: (s: GameState) => void }) {
  const giris = useRef<HTMLInputElement>(null);
  const [not, setNot] = useState<string | null>(null);
  const indir = () => {
    const blob = new Blob([exportSave(state)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mandal-kayit-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const yukle = async (f: File | undefined) => {
    if (!f) return;
    const s = importSave(await f.text());
    if (!s) return setNot('Dosya okunamadı ya da bu sürüme ait değil.');
    onSet(applyOffline(s, Date.now()).state);
    c.iceAktarildi();
    setNot(c.profil ? 'Kayıt yüklendi. İçe aktarılan kayıt bu dönem yarışmaz, bir sonraki dönemden itibaren yarışır.' : 'Kayıt yüklendi.');
  };
  return (
    <>
      <h3 class="panel-ara">Kayıt dosyası</h3>
      <div class="sicil-eylem">
        <button class="ikincil-dugme" onClick={indir}>Dışa aktar</button>
        <button class="ikincil-dugme" onClick={() => giris.current?.click()}>İçe aktar</button>
        <input ref={giris} type="file" accept="application/json,.json" hidden onChange={(e) => void yukle(e.currentTarget.files?.[0])} />
      </div>
      {not && <p class="sicil-not">{not}</p>}
    </>
  );
}

/* ------------------------------------------------------------------ Çakışma */

function OzetKart({ ad, o, zaman, onSec, bekle }: { ad: string; o: Partial<KayitOzeti>; zaman: number; onSec: () => void; bekle: boolean }) {
  return (
    <div class="cakisma-kart">
      <h3>{ad}</h3>
      <dl>
        <div><dt>Hayat</dt><dd>{o.hayat ?? '-'}</dd></div>
        <div><dt>Evre / katman</dt><dd>{o.katman ?? '-'}</dd></div>
        <div><dt>Toplam MP</dt><dd>{formatNumber(o.toplamMp ?? 0)}</dd></div>
        <div><dt>Son oynama</dt><dd>{zaman ? saatli(zaman) : '-'}</dd></div>
      </dl>
      <button class="altin-dugme genis" disabled={bekle} onClick={onSec}>Bunu kullan</button>
    </div>
  );
}

export function CakismaEkrani({ c }: { c: Cevrimici }) {
  const [bekle, setBekle] = useState(false);
  const k = c.cakisma;
  if (!k) return null;
  const sec = async (s: 'bulut' | 'cihaz') => {
    setBekle(true);
    await c.cakismaSec(s);
    setBekle(false);
  };
  return (
    <div class="modal">
      <div class="modal-kart cakisma">
        <h2 class="serit serit-buyuk">İki kayıt bulundu</h2>
        <p class="modal-metin">Bu cihazdaki kayıt ile buluttaki kayıt farklı. Hangisiyle devam edilsin? Seçilmeyen 7 gün yedekte tutulur.</p>
        <div class="cakisma-ikili">
          <OzetKart ad="Bu Cihaz" o={k.cihaz} zaman={k.cihaz.sonOynama} bekle={bekle} onSec={() => sec('cihaz')} />
          <OzetKart ad="Bulut Kaydı" o={k.bulut} zaman={k.bulut.sonOynama ?? Date.parse(k.bulutGuncelleme)} bekle={bekle} onSec={() => sec('bulut')} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Nurten'in önerisi */

export function SicilOnerisi({ onAc, onKapat }: { onAc: () => void; onKapat: () => void }) {
  return (
    <div class="bildirim oneri" role="status">
      <span class="yuz-kirp bildirim-yuz">
        <img src={nurtenUrl} style={yuzStili(nurtenUrl)} alt="" />
      </span>
      <span class="bildirim-metin">
        <strong>{ASISTAN}</strong>
        <span>Efendim, artık rektörsünüz. Üniversite Sicil Kaydı yaptırırsanız dosyalarınız buluta yazılır, dönem sıralamasına girer, Ayazağa Panosu'na yazabilirsiniz.</span>
        <span class="oneri-dugmeler">
          <button class="fiyat" onClick={onAc}>Sicil kartı</button>
          <button class="ikincil-dugme" onClick={onKapat}>Sonra</button>
        </span>
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ Sıralama */

type SiraSekme = 'donem' | 'miras' | 'golge' | 'hiz';

function kalan(bitis: string, saatFarki: number): string {
  const sn = Math.max(0, (Date.parse(bitis) - (Date.now() + saatFarki)) / 1000);
  const g = Math.floor(sn / 86400);
  const s = Math.floor((sn % 86400) / 3600);
  const d = Math.floor((sn % 3600) / 60);
  return g > 0 ? `${g} gün ${s} sa` : s > 0 ? `${s} sa ${d} dk` : `${d} dk`;
}

function cerceve(k?: number): string {
  if (k === undefined) return '';
  if (k >= 75) return 'cerceve-altin';
  if (k >= 50) return 'cerceve-gumus';
  if (k >= 25) return 'cerceve-bronz';
  return '';
}

function useVeri<T>(fn: () => Promise<T>, anahtar: string): { veri: T | null; hata: string | null; yukleniyor: boolean } {
  const [veri, setVeri] = useState<T | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  useEffect(() => {
    let iptal = false;
    setYukleniyor(true);
    setHata(null);
    fn()
      .then((v) => !iptal && setVeri(v))
      .catch((e) => !iptal && setHata(hataMetni(e)))
      .finally(() => !iptal && setYukleniyor(false));
    return () => {
      iptal = true;
    };
  }, [anahtar]);
  return { veri, hata, yukleniyor };
}

function Satirlar({ satirlar, deger, kisi }: { satirlar: { sira: number; rumuz: string; ben: boolean; ek?: RekorSatiri['ek'] }[]; deger: (i: number) => string; kisi?: number }) {
  if (!satirlar.length) return <p class="bos">Bu tabloda henüz kimse yok. İlk siz olun.</p>;
  const n = kisi ?? satirlar.length;
  return (
    <ol class="sira-tablo">
      {satirlar.map((s, i) => {
        const silt = kisi !== undefined && (s.sira <= 3 || s.sira / n <= 0.1);
        const bonus = kisi !== undefined && !silt && s.sira / n <= 0.25;
        return (
          <li key={`${s.sira}-${s.rumuz}`} class={`${s.ben ? 'ben' : ''} ${silt ? 'silt-bolge' : bonus ? 'bonus-bolge' : ''}`}>
            <span class="sira-no">{s.sira}</span>
            <span class={`sira-rumuz ${cerceve(s.ek?.k)}`}>
              {s.rumuz}
              {s.ek?.k !== undefined && <small>%{s.ek.k} koleksiyon</small>}
            </span>
            <span class="sira-deger">{deger(i)}</span>
          </li>
        );
      })}
    </ol>
  );
}

function DonemSekmesi({ state, c }: { state: GameState; c: Cevrimici }) {
  const { veri, hata, yukleniyor } = useVeri(() => api.donemTablo(), `donem-${c.son}`);
  const d = c.donem;
  const tema = d ? TEMALAR[d.tema as TemaId] : null;
  const k = state.koleksiyon.sunucu;
  const sonraki = sonrakiSilt(k.derece);
  if (!donemeGirebilir(state)) return <p class="bos">Dönem yarışına rektör olunca girilir.</p>;
  return (
    <>
      {tema && d && (
        <div class="donem-ust">
          <div class="donem-tema">
            <small>Dönem {d.id} · {LIG_ADI[lig(state)]}</small>
            <strong>{tema.ad}</strong>
            <p>{tema.metin}</p>
          </div>
          <dl class="ozet">
            <div><dt>Puanım</dt><dd>{formatNumber(donemPuani(state))}</dd></div>
            <div><dt>Kalan</dt><dd>{kalan(d.bitis, c.saatFarki)}</dd></div>
            <div><dt>Şube</dt><dd>{veri?.sube ? `No ${veri.sube}` : '-'}</dd></div>
          </dl>
        </div>
      )}
      {c.donemMesaji && <p class="sicil-not">{c.donemMesaji}</p>}
      <div class="silt-serit">
        {SILT_BASAMAK.map((b) => (
          <span key={b.ad} class={`silt silt-${b.derece} ${k.derece >= b.derece ? 'kazanildi' : ''}`} title={`${b.derece} derece`}>
            <i />
            <small>{b.ad}</small>
          </span>
        ))}
      </div>
      <p class="sira-aciklama">
        İlk %10 ya da ilk 3 Dönem Şilti kazanır{sonraki ? ` (sıradaki: ${sonraki.ad}, ${sonraki.derece} derece)` : ''}. İlk %25'e bir gün saygınlık +2. Sonuçlar dönem bitince Nurten Hanım'dan.
      </p>
      {yukleniyor ? <p class="bos">Şube tablosu yükleniyor</p> : hata ? <p class="sicil-hata">{hata}</p> : (
        <Satirlar satirlar={veri?.satirlar ?? []} kisi={veri?.satirlar.length} deger={(i) => formatNumber((veri!.satirlar[i] as TabloSatiri).skor)} />
      )}
    </>
  );
}

function RekorSekmesi({ tur, birim }: { tur: string; birim: (x: number) => string }) {
  const { veri, hata, yukleniyor } = useVeri(() => api.rekorTablo(tur), tur);
  if (yukleniyor) return <p class="bos">Yükleniyor</p>;
  if (hata) return <p class="sicil-hata">{hata}</p>;
  return <Satirlar satirlar={veri ?? []} deger={(i) => birim(veri![i].deger)} />;
}

export function Siralama({ state, c, onSicil }: { state: GameState; c: Cevrimici; onSicil: () => void }) {
  const [sekme, setSekme] = useState<SiraSekme>('donem');
  const [meydan, setMeydan] = useState<MeydanId>(MEYDANLAR[0].id);
  const golge = golgeDefteriGorunur(state);
  if (!c.profil) {
    return (
      <div class="sira-davet">
        <Ikon ad="kupa" boyut={40} />
        <p>Sıralamalar sicil kaydı olan rektörlere açık. Dönem şubeleri, Miras ve Koleksiyon, Meydan Okuma Hızı{golge ? ' ve Gölge Defteri' : ''}.</p>
        <button class="altin-dugme" onClick={onSicil}>Sicil kartı</button>
      </div>
    );
  }
  const sekmeler: [SiraSekme, string][] = [['donem', 'Dönem'], ['miras', 'Miras'], ...(golge ? [['golge', 'Gölge'] as [SiraSekme, string]] : []), ['hiz', 'Hız']];
  const hizim = state.koleksiyon.hiz[meydan];
  return (
    <div class="siralama">
      <div class="sekmeler">
        {sekmeler.map(([id, ad]) => (
          <button key={id} class={sekme === id ? 'secili' : ''} onClick={() => setSekme(id)}>{ad}</button>
        ))}
      </div>
      {sekme === 'donem' && <DonemSekmesi state={state} c={c} />}
      {sekme === 'miras' && (
        <>
          <p class="sira-aciklama">Bütün hayatlarda toplanan Miras Puanı. Rumuzun çerçevesi koleksiyonun tamamlanma oranını gösterir.</p>
          <RekorSekmesi tur="miras" birim={(x) => `${formatNumber(x)} MP`} />
        </>
      )}
      {sekme === 'golge' && (
        <>
          <p class="sira-aciklama gizli-not">Gölge Defteri. Tek hayatta, baskın yemeden aklanan en yüksek tutar. Yalnızca vicdanı lekeli olanlar bu sayfayı görür.</p>
          <RekorSekmesi tur="golge" birim={(x) => `${formatNumber(x)} TL`} />
        </>
      )}
      {sekme === 'hiz' && (
        <>
          <div class="sekmeler alt-sekme">
            {MEYDANLAR.map((m) => (
              <button key={m.id} class={meydan === m.id ? 'secili' : ''} onClick={() => setMeydan(m.id)}>{m.ad}</button>
            ))}
          </div>
          <p class="sira-aciklama">Hayatın başından meydan okumanın tamamlanmasına kadar geçen süre. Kısa olan önde.{hizim ? ` Rekorunuz: ${formatDuration(hizim)}.` : ''}</p>
          <RekorSekmesi key={meydan} tur={`hiz:${meydan}`} birim={(x) => formatDuration(x)} />
        </>
      )}
    </div>
  );
}
