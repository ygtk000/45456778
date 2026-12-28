import { describe, expect, it } from 'vitest';
import { GECIS_SN, HIZLI_SOLMA_SN, MUZIK_ONBELLEK, SesMotoru, TEKRAR_MS } from './motor';
import type { MuzikAdi } from './tipler';

interface Kaynak { url: string; durma: number | null; basladi: boolean; bitir: () => void }

/** Müzik kaynaklarını ve getirilen dosyaları izleyen düzenek. Çözülen tampon, geldiği url'yi taşır. */
function kur(muzikUrl: Partial<Record<MuzikAdi, string>>, ek: { efektUrl?: { tik: string } } = {}) {
  const kaynaklar: Kaynak[] = [];
  const getirilen: string[] = [];
  const cozulen: string[] = [];
  const bozuk = new Set<string>();
  /** Elle bırakılan indirmeler: url → devam ettirici. */
  const tutulan = new Map<string, () => void>();
  const tut = new Set<string>();
  const saat = { t: 0 };
  const param = () => ({
    value: 1,
    setValueAtTime(x: number) { this.value = x; },
    linearRampToValueAtTime(x: number) { this.value = x; },
    exponentialRampToValueAtTime(x: number) { this.value = x; },
    setTargetAtTime(x: number) { this.value = x; },
    cancelScheduledValues() {},
  });
  const dugum = () => ({ connect() {}, disconnect() {} });
  const ctx = {
    state: 'running', currentTime: 0, sampleRate: 8000, destination: dugum(),
    createGain: () => ({ ...dugum(), gain: param() }),
    createBiquadFilter: () => ({ ...dugum(), type: '', frequency: param(), Q: param() }),
    createOscillator: () => ({ ...dugum(), type: '', frequency: param(), start() {}, stop() {} }),
    createBuffer: (_c: number, n: number) => ({ getChannelData: () => new Float32Array(n) }),
    createBufferSource: () => {
      const k: Kaynak = { url: '', durma: null, basladi: false, bitir: () => dugumu.onended?.() };
      const dugumu = {
        ...dugum(), loop: false, playbackRate: param(), onended: null as (() => void) | null,
        set buffer(b: { url?: string }) { k.url = b.url ?? ''; },
        start() { k.basladi = true; },
        stop(t: number) { k.durma = t; },
      };
      kaynaklar.push(k);
      return dugumu;
    },
    decodeAudioData: async (ham: { url: string }) => { cozulen.push(ham.url); return { url: ham.url }; },
    suspend: async () => {}, resume: async () => {},
  };
  const m = new SesMotoru({
    ctxYap: () => ctx as unknown as AudioContext,
    depo: null,
    saat: () => saat.t,
    muzikUrl,
    efektUrl: ek.efektUrl,
    getir: async (url) => {
      getirilen.push(url);
      if (tut.has(url)) await new Promise<void>((ok) => tutulan.set(url, ok));
      if (bozuk.has(url)) throw new Error('ağ yok');
      return { url } as unknown as ArrayBuffer;
    },
  });
  m.ac();
  return { m, ctx, kaynaklar, getirilen, cozulen, bozuk, tut, tutulan, saat, calanlar: () => kaynaklar.filter((k) => k.basladi && k.durma === null).map((k) => k.url) };
}

const bekle = () => new Promise((ok) => setTimeout(ok, 0));

const ISLETME = { rektorluk: 'r', 'isletme-kantin': 'k', 'isletme-arsa': 'a', 'isletme-ciftlik': 'c' } as const;

describe('müzik yedeği', () => {
  it('dosyası olmayan bölüm ve işletme müziği yedeğine düşer; aynı dosya baştan başlatılmaz', async () => {
    const d = kur({ prolog: 'p', rektorluk: 'r', 'bolum-odtu': 'o' });
    d.m.muzikSahne('bolum-eskisehir');
    await bekle();
    d.m.muzikSahne('bolum-lise');
    await bekle();
    expect(d.kaynaklar.map((k) => k.url)).toEqual(['p']);
    expect(d.calanlar()).toEqual(['p']);
    expect(d.m.calanMuzik).toBe('bolum-lise');
    d.m.muzikSahne('bolum-odtu');
    await bekle();
    expect(d.calanlar()).toEqual(['o']);
    d.m.muzikSahne('rektorluk');
    await bekle();
    d.m.muzikSahne('isletme-uzay');
    await bekle();
    expect(d.kaynaklar.map((k) => k.url)).toEqual(['p', 'o', 'r']);
  });

  it('yedek yüklenirken sahne aynı dosyaya düşen başka ada geçerse parça yine başlar', async () => {
    const d = kur({ prolog: 'p' });
    d.m.muzikSahne('bolum-eskisehir');
    d.m.muzikSahne('bolum-lise');
    await bekle();
    expect(d.calanlar()).toEqual(['p']);
  });

  it('taban değişse de sınav isteği öncelikli kalır, bırakılınca yeni taban çalar', async () => {
    const d = kur({ ...ISLETME, sinav: 's' });
    d.m.muzikSahne('rektorluk');
    const birak = d.m.muzikIste('sinav');
    await bekle();
    d.m.muzikSahne('isletme-kantin');
    await bekle();
    expect(d.calanlar()).toEqual(['s']);
    birak();
    await bekle();
    expect(d.calanlar()).toEqual(['k']);
  });
});

describe('müzik belleği', () => {
  const gez = async (d: ReturnType<typeof kur>, ...adlar: MuzikAdi[]) => {
    for (const a of adlar) {
      d.m.muzikSahne(a);
      await bekle();
    }
  };

  it('çalan parça ile en son kullanılanlar kalır; atılan parça yeniden yüklenip çalar', async () => {
    const d = kur(ISLETME);
    await gez(d, 'rektorluk', 'isletme-kantin', 'isletme-arsa', 'isletme-ciftlik');
    expect(d.m.bellektekiMuzik).toHaveLength(MUZIK_ONBELLEK + 1);
    expect(d.m.bellektekiMuzik).toContain('c');
    expect(d.m.bellektekiMuzik).toContain('a');
    await gez(d, 'isletme-arsa');
    expect(d.getirilen).toEqual(['r', 'k', 'a', 'c']);
    await gez(d, 'rektorluk');
    expect(d.getirilen).toEqual(['r', 'k', 'a', 'c', 'r']);
    expect(d.calanlar()).toEqual(['r']);
  });

  it('efektler hiç atılmaz', async () => {
    const d = kur(ISLETME, { efektUrl: { tik: 't' } });
    d.m.onYukle();
    await gez(d, 'rektorluk', 'isletme-kantin', 'isletme-arsa', 'isletme-ciftlik');
    d.m.tik();
    expect(d.kaynaklar[d.kaynaklar.length - 1].url).toBe('t');
    expect(d.getirilen.filter((u) => u === 't')).toHaveLength(1);
  });

  it('geç biten eski yükleme çalan parçayı bellekten atmaz ve artık istenmiyorsa çözülmez', async () => {
    const d = kur(ISLETME);
    d.tut.add('k');
    await gez(d, 'isletme-kantin', 'isletme-arsa');
    d.tutulan.get('k')!();
    await bekle();
    expect(d.cozulen).toEqual(['a']);
    expect(d.calanlar()).toEqual(['a']);
    // Çözülmeden bırakılan parça sonra yeniden istenebilir.
    d.tut.clear();
    await gez(d, 'isletme-kantin');
    expect(d.calanlar()).toEqual(['k']);
  });
});

describe('hızlı geçiş', () => {
  it('yüklenirken gidip dönülen parça bir kez başlar', async () => {
    const d = kur(ISLETME);
    for (const a of ['isletme-kantin', 'isletme-arsa', 'isletme-kantin', 'isletme-ciftlik', 'isletme-kantin'] as const) d.m.muzikSahne(a);
    await bekle();
    expect(d.kaynaklar.map((k) => k.url)).toEqual(['k']);
    expect(d.calanlar()).toEqual(['k']);
  });

  it('solan parça sürerken yeni geçiş olursa eskisi çabuk susar; tek parça çalar kalır', async () => {
    const d = kur(ISLETME);
    d.m.muzikSahne('rektorluk');
    await bekle();
    d.m.muzikSahne('isletme-kantin');
    await bekle();
    expect(d.kaynaklar[0].durma).toBeCloseTo(GECIS_SN + 0.05);
    d.ctx.currentTime = 0.3;
    d.m.muzikSahne('rektorluk');
    await bekle();
    expect(d.kaynaklar[0].durma).toBeLessThanOrEqual(0.3 + HIZLI_SOLMA_SN + 0.05 + 1e-9);
    expect(d.kaynaklar[1].durma).toBeCloseTo(0.3 + GECIS_SN + 0.05);
    expect(d.calanlar()).toEqual(['r']);
  });

  it('müzik kapatılıp hemen açılınca eski kopya çabuk susar; yalnız kapatınca olağan solma sürer', async () => {
    const d = kur(ISLETME);
    d.m.muzikSahne('rektorluk');
    await bekle();
    d.m.ayarla({ muzik: false });
    d.m.ac();
    expect(d.kaynaklar[0].durma).toBeCloseTo(GECIS_SN + 0.05);
    d.m.ayarla({ muzik: true });
    await bekle();
    expect(d.kaynaklar[0].durma).toBeCloseTo(HIZLI_SOLMA_SN + 0.05);
    expect(d.calanlar()).toEqual(['r']);
  });

  it('kendi sonuna gelmek üzere olan solma uzatılmaz; biten parçaya dokunulmaz', async () => {
    const d = kur(ISLETME);
    d.m.muzikSahne('rektorluk');
    await bekle();
    d.m.muzikSahne('isletme-kantin');
    await bekle();
    d.ctx.currentTime = GECIS_SN;
    d.m.muzikSahne('isletme-arsa');
    await bekle();
    expect(d.kaynaklar[0].durma).toBeCloseTo(GECIS_SN + 0.05);
    d.kaynaklar[1].bitir();
    const once = d.kaynaklar[1].durma;
    d.ctx.currentTime = 1.3;
    d.m.muzikSahne('isletme-ciftlik');
    expect(d.kaynaklar[1].durma).toBe(once);
  });
});

describe('başarısız yükleme', () => {
  it('müzik kalıcı olarak susmaz: bekleme süresi dolunca sonraki dokunuşta yeniden denenir', async () => {
    const d = kur(ISLETME);
    d.bozuk.add('r');
    d.m.muzikSahne('rektorluk');
    await bekle();
    expect(d.m.calanMuzik).toBeNull();
    d.bozuk.clear();
    d.m.ac();
    await bekle();
    expect(d.getirilen).toEqual(['r']);
    d.saat.t += TEKRAR_MS;
    d.m.ac();
    await bekle();
    expect(d.getirilen).toEqual(['r', 'r']);
    expect(d.calanlar()).toEqual(['r']);
    d.m.ac();
    await bekle();
    expect(d.kaynaklar).toHaveLength(1);
  });

  it('efekt dosyası her dokunuşta değil, bekleme süresinden sonra yeniden denenir', async () => {
    const d = kur({}, { efektUrl: { tik: 't' } });
    d.bozuk.add('t');
    for (let i = 0; i < 3; i++) {
      d.m.tik();
      await bekle();
    }
    expect(d.getirilen).toEqual(['t']);
    d.bozuk.clear();
    d.saat.t += TEKRAR_MS;
    d.m.tik();
    await bekle();
    d.m.tik();
    expect(d.getirilen).toEqual(['t', 't']);
    expect(d.kaynaklar.map((k) => k.url)).toEqual(['t']);
  });
});
