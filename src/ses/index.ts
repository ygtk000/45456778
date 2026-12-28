/**
 * Oyunun tek ses motoru ve arayüz yardımcıları. Ses dosyaları `src/assets/ses/` altında:
 * `sfx-<efekt>.wav` ve `muzik-<ad>.mp3`. Dosyası olmayan efekt sentezlenir; dosyası olmayan bölüm ve
 * işletme müziğinin yerine prolog ve rektörlük müziği çalar.
 */
import { useEffect, useState } from 'preact/hooks';
import { SesMotoru } from './motor';
import { MUZIKLER } from './sahne';
import { EFEKTLER, type EfektAdi, type MuzikAdi, type SesAyar } from './tipler';

export { tabanMuzik } from './sahne';
export type { EfektAdi, MuzikAdi, SesAyar } from './tipler';

const DOSYALAR = import.meta.glob('../assets/ses/*.{wav,mp3,ogg,m4a}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

function dosyaBul(onek: string, ad: string): string | undefined {
  const k = Object.keys(DOSYALAR).find((p) => /\/([^/]+)\.\w+$/.exec(p)?.[1] === `${onek}-${ad}`);
  return k ? DOSYALAR[k] : undefined;
}

const efektUrl: Partial<Record<EfektAdi, string>> = {};
for (const e of EFEKTLER) {
  const u = dosyaBul('sfx', e);
  if (u) efektUrl[e] = u;
}
const muzikUrl: Partial<Record<MuzikAdi, string>> = {};
for (const m of MUZIKLER) {
  const u = dosyaBul('muzik', m);
  if (u) muzikUrl[m] = u;
}

function depo(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export const ses = new SesMotoru({
  ctxYap: () => {
    const C = typeof window === 'undefined' ? undefined : window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    return C ? new C({ latencyHint: 'interactive' }) : null;
  },
  depo: depo(),
  efektUrl,
  muzikUrl,
});

/**
 * Tarayıcı sesi ancak kullanıcı dokunuşundan sonra açar: ilk dokunuş ya da tuşta bağlam kurulur.
 * Sekme arka plana geçince ses askıya alınır.
 */
export function sesiBagla(): void {
  if (typeof window === 'undefined') return;
  const ac = () => {
    const ilk = !ses.acik;
    ses.ac();
    if (ilk && ses.acik) ses.onYukle();
  };
  for (const olay of ['pointerdown', 'touchend', 'keydown'] as const) window.addEventListener(olay, ac, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => ses.gorunurluk(document.hidden));
}

/** Kısa yol: efekt çal. */
export function efekt(ad: EfektAdi, perde?: number): void {
  ses.efekt(ad, { perde });
}

/** Ses ayarları (Müzik, Efekt) ve değiştirici; bütün bileşenler aynı değeri görür. */
export function useSesAyar(): [SesAyar, (k: Partial<SesAyar>) => void] {
  const [a, setA] = useState(ses.ayarlar);
  useEffect(() => ses.dinle(setA), []);
  return [a, (k) => ses.ayarla(k)];
}

/** Bileşen açık kaldıkça bu müzik çalar (sınav, minigame, gölge); kapanınca önceki sahneye döner. */
export function useMuzik(ad: MuzikAdi | null): void {
  useEffect(() => {
    if (!ad) return;
    return ses.muzikIste(ad);
  }, [ad]);
}
