/**
 * Oyunun ses motoru: tek AudioContext, müzik ve efekt için ayrı kanallar.
 * Motor oyun durumundan habersizdir; arayüz `efekt`, `tik`, `muzikSahne` ve `muzikIste` çağırır.
 * Bağımlılıklar (AudioContext yapıcı, depolama, saat, dosya yükleyici) dışarıdan verilir; testler sahtelerini geçer.
 */
import { sentezle } from './sentez';
import type { EfektAdi, MuzikAdi, SesAyar } from './tipler';

export const AYAR_ANAHTARI = 'mandal-ses';

/** İlk açılışta müzik düşük düzeyde, efektler belirgin. */
export const VARSAYILAN_AYAR: SesAyar = { muzik: true, muzikDuzey: 0.35, efekt: true, efektDuzey: 0.8 };

/** Müzik, ayar düzeyi tam olsa da efektlerin altında kalsın diye bu çarpanla kısılır. */
export const MUZIK_TAVAN = 0.5;
/** Sahne değişince müzikler arası geçiş süresi (sn). */
export const GECIS_SN = 1.2;
/** Art arda tıklar bu süreden (ms) yakınsa kombo sürer; duraklayınca sıfırlanır. */
export const KOMBO_ARALIK_MS = 450;
/** Kombo başına perde artışı ve en çok kaç adım tırmanacağı. */
export const KOMBO_ADIM = 0.015;
export const KOMBO_TAVAN = 16;
/** Her tıkta perdenin rastgele oynama payı (±). */
export const PERDE_OYNAMA = 0.04;

export interface Bagimlilik {
  ctxYap: () => AudioContext | null;
  depo?: Pick<Storage, 'getItem' | 'setItem'> | null;
  saat?: () => number;
  rastgele?: () => number;
  efektUrl?: Partial<Record<EfektAdi, string>>;
  muzikUrl?: Partial<Record<MuzikAdi, string>>;
  /** URL'den ham baytları getirir (varsayılan: fetch). */
  getir?: (url: string) => Promise<ArrayBuffer>;
}

interface Calan {
  ad: MuzikAdi;
  kaynak: AudioBufferSourceNode | null;
  kazanc: GainNode;
}

/**
 * MP3 kodlayıcısı başa ve sona birkaç milisaniyelik sessiz dolgu ekler; tarayıcıların bir kısmı bunu atmaz.
 * Döngü dosyaları sessizlikle başlamadığı için baştaki ve sondaki tam sessiz örnekler dolgudur:
 * döngü bu aralığın içinde kurulur, ek yerinde boşluk duyulmaz. Dönen değerler saniye.
 */
export function donguSiniri(buf: Pick<AudioBuffer, 'numberOfChannels' | 'length' | 'sampleRate' | 'getChannelData'>, esik = 1e-4): [number, number] {
  const n = buf.length;
  let bas = n;
  let son = 0;
  for (let k = 0; k < buf.numberOfChannels; k++) {
    const d = buf.getChannelData(k);
    let i = 0;
    while (i < n && Math.abs(d[i]) < esik) i++;
    let j = n - 1;
    while (j > i && Math.abs(d[j]) < esik) j--;
    bas = Math.min(bas, i);
    son = Math.max(son, j + 1);
  }
  if (son <= bas) return [0, n / buf.sampleRate];
  return [bas / buf.sampleRate, son / buf.sampleRate];
}

function sinirla(x: number): number {
  return Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0;
}

export function ayarOku(depo: Bagimlilik['depo']): SesAyar {
  try {
    const ham = depo?.getItem(AYAR_ANAHTARI);
    if (!ham) return { ...VARSAYILAN_AYAR };
    const v = JSON.parse(ham) as Partial<SesAyar>;
    return {
      muzik: typeof v.muzik === 'boolean' ? v.muzik : VARSAYILAN_AYAR.muzik,
      muzikDuzey: typeof v.muzikDuzey === 'number' ? sinirla(v.muzikDuzey) : VARSAYILAN_AYAR.muzikDuzey,
      efekt: typeof v.efekt === 'boolean' ? v.efekt : VARSAYILAN_AYAR.efekt,
      efektDuzey: typeof v.efektDuzey === 'number' ? sinirla(v.efektDuzey) : VARSAYILAN_AYAR.efektDuzey,
    };
  } catch {
    return { ...VARSAYILAN_AYAR };
  }
}

export class SesMotoru {
  private b: Required<Omit<Bagimlilik, 'depo'>> & { depo: Bagimlilik['depo'] };
  private ctx: AudioContext | null = null;
  private efektKanal: GainNode | null = null;
  private muzikKanal: GainNode | null = null;
  private tampon = new Map<string, AudioBuffer>();
  private yukleniyor = new Map<string, Promise<AudioBuffer | null>>();
  private ayar: SesAyar;
  private dinleyiciler = new Set<(a: SesAyar) => void>();

  private sonTik = -Infinity;
  private komboSayi = 0;

  private taban: MuzikAdi | null = null;
  private istekler: { id: number; ad: MuzikAdi }[] = [];
  private istekNo = 0;
  private calan: Calan | null = null;
  private gizli = false;

  constructor(b: Bagimlilik) {
    this.b = {
      ctxYap: b.ctxYap,
      depo: b.depo,
      saat: b.saat ?? (() => Date.now()),
      rastgele: b.rastgele ?? Math.random,
      efektUrl: b.efektUrl ?? {},
      muzikUrl: b.muzikUrl ?? {},
      getir: b.getir ?? ((url) => fetch(url).then((r) => r.arrayBuffer())),
    };
    this.ayar = ayarOku(b.depo);
  }

  /* ------------------------------------------------------------ Bağlam */

  /** İlk kullanıcı dokunuşunda çağrılır: bağlamı kurar ya da askıdan çıkarır. */
  ac(): void {
    if (!this.ctx) {
      let ctx: AudioContext | null = null;
      try {
        ctx = this.b.ctxYap();
      } catch {
        ctx = null;
      }
      if (!ctx) return;
      this.ctx = ctx;
      this.efektKanal = ctx.createGain();
      this.muzikKanal = ctx.createGain();
      this.efektKanal.connect(ctx.destination);
      this.muzikKanal.connect(ctx.destination);
      this.kazancUygula();
      this.muzikGuncelle();
    }
    if (this.ctx.state === 'suspended' && !this.gizli) void this.ctx.resume().catch(() => {});
  }

  get acik(): boolean {
    return !!this.ctx;
  }

  /** Sekme arka plana geçince müzik ve efektler durur, dönünce devam eder. */
  gorunurluk(gizli: boolean): void {
    this.gizli = gizli;
    if (!this.ctx) return;
    if (gizli) void this.ctx.suspend().catch(() => {});
    else void this.ctx.resume().catch(() => {});
  }

  /* ------------------------------------------------------------ Ayarlar */

  get ayarlar(): SesAyar {
    return this.ayar;
  }

  ayarla(kismi: Partial<SesAyar>): void {
    const yeni = { ...this.ayar, ...kismi };
    yeni.muzikDuzey = sinirla(yeni.muzikDuzey);
    yeni.efektDuzey = sinirla(yeni.efektDuzey);
    this.ayar = yeni;
    try {
      this.b.depo?.setItem(AYAR_ANAHTARI, JSON.stringify(yeni));
    } catch {
      /* gizli sekme: yalnız bu oturum */
    }
    this.kazancUygula();
    this.muzikGuncelle();
    this.dinleyiciler.forEach((f) => f(yeni));
  }

  dinle(f: (a: SesAyar) => void): () => void {
    this.dinleyiciler.add(f);
    return () => void this.dinleyiciler.delete(f);
  }

  private kazancUygula(): void {
    const ctx = this.ctx;
    if (!ctx || !this.efektKanal || !this.muzikKanal) return;
    const t = ctx.currentTime;
    const e = this.ayar.efekt ? this.ayar.efektDuzey : 0;
    const m = this.ayar.muzik ? this.ayar.muzikDuzey * MUZIK_TAVAN : 0;
    this.efektKanal.gain.setTargetAtTime(e, t, 0.02);
    this.muzikKanal.gain.setTargetAtTime(m, t, 0.08);
  }

  /* ------------------------------------------------------------ Efektler */

  /** Efekti çalar. Sessizdeyken ya da bağlam açılmadıysa hiçbir düğüm kurulmaz. */
  efekt(ad: EfektAdi, o: { perde?: number; gecikme?: number } = {}): void {
    const ctx = this.ctx;
    if (!ctx || !this.efektKanal || this.gizli) return;
    if (!this.ayar.efekt || this.ayar.efektDuzey <= 0) return;
    const perde = o.perde ?? 1;
    const t = ctx.currentTime + (o.gecikme ?? 0);
    const url = this.b.efektUrl[ad];
    const buf = url ? this.tampon.get(url) : undefined;
    if (buf) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = perde;
      src.connect(this.efektKanal);
      src.start(t);
      return;
    }
    // Dosya varsa arkada yüklenir; bu seferlik sentez çalar.
    if (url) void this.yukle(url);
    sentezle(ctx, this.efektKanal, ad, t, perde);
  }

  /** Dokunuş sesi: perde hafifçe rastgele oynar, art arda tıklarda tırmanır, duraklayınca sıfırlanır. */
  tik(ad: EfektAdi = 'tik'): void {
    const simdi = this.b.saat();
    this.komboSayi = simdi - this.sonTik <= KOMBO_ARALIK_MS ? this.komboSayi + 1 : 0;
    this.sonTik = simdi;
    const tirmanis = 1 + Math.min(this.komboSayi, KOMBO_TAVAN) * KOMBO_ADIM;
    const oynama = 1 + (this.b.rastgele() * 2 - 1) * PERDE_OYNAMA;
    this.efekt(ad, { perde: tirmanis * oynama });
  }

  /** Son tıktan beri kombo hâlâ sürüyorsa kaçıncı adımda olduğu; durakladıysa 0. */
  get kombo(): number {
    return this.b.saat() - this.sonTik <= KOMBO_ARALIK_MS ? this.komboSayi : 0;
  }

  /** Dosyaları önceden çözer (ilk dokunuştan sonra, boşta). */
  onYukle(): void {
    for (const url of Object.values(this.b.efektUrl)) if (url) void this.yukle(url);
  }

  private yukle(url: string): Promise<AudioBuffer | null> {
    const ctx = this.ctx;
    if (!ctx) return Promise.resolve(null);
    const var_ = this.yukleniyor.get(url);
    if (var_) return var_;
    const p = this.b
      .getir(url)
      .then((ham) => ctx.decodeAudioData(ham))
      .then((buf) => {
        this.tampon.set(url, buf);
        return buf;
      })
      .catch(() => null);
    this.yukleniyor.set(url, p);
    return p;
  }

  /* ------------------------------------------------------------ Müzik */

  /** Ekranın taban müziği (prolog, rektörlük...). */
  muzikSahne(ad: MuzikAdi | null): void {
    this.taban = ad;
    this.muzikGuncelle();
  }

  /** Geçici öncelikli müzik (sınav, minigame, gölge). Dönen işlev isteği bırakır; en son istek kazanır. */
  muzikIste(ad: MuzikAdi): () => void {
    const id = ++this.istekNo;
    this.istekler.push({ id, ad });
    this.muzikGuncelle();
    return () => {
      this.istekler = this.istekler.filter((x) => x.id !== id);
      this.muzikGuncelle();
    };
  }

  /** Şu an çalması gereken parça (ayar kapalıysa da hesaplanır). */
  get istenenMuzik(): MuzikAdi | null {
    return this.istekler.length ? this.istekler[this.istekler.length - 1].ad : this.taban;
  }

  get calanMuzik(): MuzikAdi | null {
    return this.calan?.ad ?? null;
  }

  private muzikGuncelle(): void {
    const ctx = this.ctx;
    if (!ctx || !this.muzikKanal) return;
    const hedef = this.ayar.muzik && this.ayar.muzikDuzey > 0 ? this.istenenMuzik : null;
    if (hedef === (this.calan?.ad ?? null)) return;
    const t = ctx.currentTime;
    const eski = this.calan;
    if (eski) {
      eski.kazanc.gain.cancelScheduledValues(t);
      eski.kazanc.gain.setValueAtTime(eski.kazanc.gain.value, t);
      eski.kazanc.gain.linearRampToValueAtTime(0, t + GECIS_SN);
      eski.kaynak?.stop(t + GECIS_SN + 0.05);
    }
    this.calan = null;
    if (!hedef) return;
    const url = this.b.muzikUrl[hedef];
    if (!url) return;
    const kazanc = ctx.createGain();
    kazanc.gain.value = 0;
    kazanc.connect(this.muzikKanal);
    const calan: Calan = { ad: hedef, kaynak: null, kazanc };
    this.calan = calan;
    void this.yukle(url).then((buf) => {
      // Yüklenirken sahne değiştiyse bu parça artık istenmiyor.
      if (!buf || this.calan !== calan || !this.ctx) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      let ofset = 0;
      if (typeof buf.getChannelData === 'function') {
        const [bas, son] = donguSiniri(buf);
        src.loopStart = bas;
        src.loopEnd = son;
        ofset = bas;
      }
      src.connect(kazanc);
      const t0 = this.ctx.currentTime;
      src.start(t0, ofset);
      kazanc.gain.setValueAtTime(0, t0);
      kazanc.gain.linearRampToValueAtTime(1, t0 + GECIS_SN);
      calan.kaynak = src;
    });
  }
}
