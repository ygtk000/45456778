import { describe, expect, it } from 'vitest';
import { AYAR_ANAHTARI, GECIS_SN, KOMBO_ADIM, KOMBO_ARALIK_MS, SesMotoru, VARSAYILAN_AYAR } from './motor';
import { EFEKTLER } from './tipler';

/** Kurulan düğümleri sayan en küçük AudioContext sahtesi. */
function sahteCtx() {
  const kayit = { osc: 0, kaynak: [] as { rate: number; loop: boolean; durdu: boolean }[], suspend: 0, resume: 0 };
  const param = (v = 1) => ({
    value: v,
    setValueAtTime(x: number) { this.value = x; },
    linearRampToValueAtTime(x: number) { this.value = x; },
    exponentialRampToValueAtTime(x: number) { this.value = x; },
    setTargetAtTime(x: number) { this.value = x; },
    cancelScheduledValues() {},
  });
  const dugum = () => ({ connect() {}, disconnect() {} });
  const ctx = {
    state: 'running',
    currentTime: 0,
    sampleRate: 8000,
    destination: dugum(),
    createGain: () => ({ ...dugum(), gain: param() }),
    createBiquadFilter: () => ({ ...dugum(), type: '', frequency: param(), Q: param() }),
    createOscillator: () => {
      kayit.osc++;
      return { ...dugum(), type: '', frequency: param(), start() {}, stop() {} };
    },
    createBufferSource: () => {
      const k = { rate: 1, loop: false, durdu: false };
      kayit.kaynak.push(k);
      return {
        ...dugum(),
        buffer: null,
        get loop() { return k.loop; },
        set loop(v: boolean) { k.loop = v; },
        playbackRate: { set value(v: number) { k.rate = v; }, get value() { return k.rate; } },
        start() {},
        stop() { k.durdu = true; },
      };
    },
    createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
    decodeAudioData: async () => ({ duration: 10 }),
    suspend: async () => { kayit.suspend++; },
    resume: async () => { kayit.resume++; },
  };
  return { ctx: ctx as unknown as AudioContext, kayit };
}

function bellek() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}

describe('ses motoru', () => {
  it('ayarlar localStorage\'da kalır ve yeni motor aynı değerle açılır', () => {
    const depo = bellek();
    const a = new SesMotoru({ ctxYap: () => null, depo });
    expect(a.ayarlar).toEqual(VARSAYILAN_AYAR);
    a.ayarla({ muzik: false, efektDuzey: 0.4 });
    expect(JSON.parse(depo.m.get(AYAR_ANAHTARI)!)).toMatchObject({ muzik: false, efektDuzey: 0.4 });
    const b = new SesMotoru({ ctxYap: () => null, depo });
    expect(b.ayarlar).toEqual({ ...VARSAYILAN_AYAR, muzik: false, efektDuzey: 0.4 });
  });

  it('bozuk ya da sınır dışı kayıt varsayılana ve 0–1 aralığına çekilir', () => {
    const depo = bellek();
    depo.setItem(AYAR_ANAHTARI, '{bozuk');
    expect(new SesMotoru({ ctxYap: () => null, depo }).ayarlar).toEqual(VARSAYILAN_AYAR);
    depo.setItem(AYAR_ANAHTARI, JSON.stringify({ muzikDuzey: 7, efektDuzey: -1, efekt: 'evet' }));
    expect(new SesMotoru({ ctxYap: () => null, depo }).ayarlar).toEqual({ ...VARSAYILAN_AYAR, muzikDuzey: 1, efektDuzey: 0 });
  });

  it('ilk müzik düzeyi düşük ve efektlerin altında', () => {
    expect(VARSAYILAN_AYAR.muzikDuzey).toBeLessThan(VARSAYILAN_AYAR.efektDuzey);
    expect(VARSAYILAN_AYAR.muzikDuzey).toBeLessThanOrEqual(0.4);
  });

  it('bağlam açılmadan ya da efekt kapalıyken hiçbir ses düğümü kurulmaz', () => {
    const { ctx, kayit } = sahteCtx();
    const m = new SesMotoru({ ctxYap: () => ctx, depo: bellek() });
    m.efekt('alim');
    expect(kayit.osc).toBe(0);
    m.ac();
    m.ayarla({ efekt: false });
    for (const e of EFEKTLER) m.efekt(e);
    m.tik();
    expect(kayit.osc + kayit.kaynak.length).toBe(0);
    m.ayarla({ efekt: true, efektDuzey: 0 });
    m.efekt('alim');
    expect(kayit.osc).toBe(0);
    m.ayarla({ efektDuzey: 0.5 });
    m.efekt('alim');
    expect(kayit.osc).toBeGreaterThan(0);
  });

  it('sekme gizliyken efekt çalmaz, bağlam askıya alınır', () => {
    const { ctx, kayit } = sahteCtx();
    const m = new SesMotoru({ ctxYap: () => ctx, depo: bellek() });
    m.ac();
    m.gorunurluk(true);
    expect(kayit.suspend).toBe(1);
    m.efekt('tik');
    expect(kayit.osc).toBe(0);
    m.gorunurluk(false);
    expect(kayit.resume).toBe(1);
  });

  it('her efektin sentezi hatasız kurulur', () => {
    const { ctx, kayit } = sahteCtx();
    const m = new SesMotoru({ ctxYap: () => ctx, depo: bellek() });
    m.ac();
    for (const e of EFEKTLER) m.efekt(e);
    expect(kayit.osc).toBeGreaterThan(EFEKTLER.length);
  });

  it('art arda tıklarda kombo tırmanır, duraklayınca sıfırlanır', () => {
    let t = 1000;
    const { ctx } = sahteCtx();
    const m = new SesMotoru({ ctxYap: () => ctx, depo: bellek(), saat: () => t, rastgele: () => 0.5 });
    m.ac();
    m.tik();
    expect(m.kombo).toBe(0);
    for (let i = 0; i < 5; i++) {
      t += 100;
      m.tik();
    }
    expect(m.kombo).toBe(5);
    t += KOMBO_ARALIK_MS + 1;
    expect(m.kombo).toBe(0);
    m.tik();
    expect(m.kombo).toBe(0);
  });

  it('tık perdesi kombo ile yükselir ve ±%4 içinde rastgele oynar', () => {
    let t = 0;
    let r = 0.5;
    const { ctx, kayit } = sahteCtx();
    const m = new SesMotoru({ ctxYap: () => ctx, depo: bellek(), saat: () => t, rastgele: () => r, efektUrl: { tik: 'tik.mp3' }, getir: async () => new ArrayBuffer(8) });
    m.ac();
    m.onYukle();
    return Promise.resolve().then(() => new Promise((ok) => setTimeout(ok, 0))).then(() => {
      m.tik();
      t += 100;
      m.tik();
      const [ilk, ikinci] = kayit.kaynak.map((k) => k.rate);
      expect(ilk).toBeCloseTo(1);
      expect(ikinci).toBeCloseTo(1 + KOMBO_ADIM);
      t += 5000;
      r = 1;
      m.tik();
      expect(kayit.kaynak[2].rate).toBeCloseTo(1.04);
    });
  });

  it('müzik: en son öncelikli istek çalar, bırakılınca sahneye döner; kapalıyken çalmaz', async () => {
    const { ctx, kayit } = sahteCtx();
    const m = new SesMotoru({
      ctxYap: () => ctx,
      depo: bellek(),
      muzikUrl: { rektorluk: 'r.mp3', sinav: 's.mp3' },
      getir: async () => new ArrayBuffer(8),
    });
    m.muzikSahne('rektorluk');
    expect(m.calanMuzik).toBeNull();
    m.ac();
    expect(m.calanMuzik).toBe('rektorluk');
    const birak = m.muzikIste('sinav');
    expect(m.calanMuzik).toBe('sinav');
    birak();
    expect(m.calanMuzik).toBe('rektorluk');
    await new Promise((ok) => setTimeout(ok, 0));
    expect(kayit.kaynak.some((k) => k.loop)).toBe(true);
    m.ayarla({ muzik: false });
    expect(m.calanMuzik).toBeNull();
    expect(kayit.kaynak.filter((k) => k.loop).every((k) => k.durdu)).toBe(true);
    expect(GECIS_SN).toBeGreaterThan(0);
  });
});

describe('döngü sınırı', () => {
  it('MP3 dolgusu olan baş ve son sessiz örnekleri döngü dışında bırakır', async () => {
    const { donguSiniri } = await import('./motor');
    const d = new Float32Array(1000);
    for (let i = 100; i < 950; i++) d[i] = 0.3;
    const buf = { numberOfChannels: 1, length: 1000, sampleRate: 1000, getChannelData: () => d };
    expect(donguSiniri(buf)).toEqual([0.1, 0.95]);
    expect(donguSiniri({ ...buf, getChannelData: () => new Float32Array(1000) })).toEqual([0, 1]);
  });
});
