/**
 * Görünüm: açık/koyu mod ve mekâna göre değişen arayüz rengi.
 * Her mekân yalnızca bir renk tonu (hue) ve doygunluk (chroma) verir; açıklık değerleri `tema.css`'te
 * sabittir. Bu yüzden yazı kontrastı bütün mekânlarda ve iki modda aynı kalır.
 */
import { useEffect, useState } from 'preact/hooks';
import type { IsletmeId } from '../data/isletme';
import { CHAPTERS } from '../data/prolog';
import type { GameState } from '../engine/state';

export type Mod = 'sistem' | 'acik' | 'koyu';
export interface Ton { h: number; c: number }

/** Prolog bölümleri, `CHAPTERS` sırasıyla: tonlar o dönemin odasından alınır. */
export const BOLUM_TONU: Record<string, Ton> = {
  eskisehir: { h: 135, c: 0.1 }, // mutfağın yeşil duvarı
  lise: { h: 162, c: 0.09 }, // kara tahta
  odtu: { h: 235, c: 0.1 }, // laboratuvar fayansı
  newcastle: { h: 32, c: 0.12 }, // tuğla
  docentlik: { h: 65, c: 0.1 }, // ceviz kürsü
  sabanci: { h: 250, c: 0.14 }, // pencereden gökyüzü
  yok: { h: 22, c: 0.16 }, // bayrak ve perde
  tubitak: { h: 215, c: 0.11 }, // neon camgöbeği
};
export const REKTORLUK_TONU: Ton = { h: 268, c: 0.15 }; // arılı lacivert flama
export const ISLETME_TONU: Record<IsletmeId, Ton> = {
  kantin: { h: 155, c: 0.11 }, // önlük ve menü tahtası
  arsa: { h: 200, c: 0.1 }, // Boğaz haritası
  ciftlik: { h: 27, c: 0.15 }, // ahır
  yurt: { h: 350, c: 0.13 }, // posta kutusu
  seramik: { h: 50, c: 0.13 }, // fırın ateşi
  teknokent: { h: 297, c: 0.16 }, // ekrandaki grafik
  uzay: { h: 105, c: 0.11 }, // tehlike şeridi
};

/** Hasan'ın bulunduğu yerin tonu. */
export function mekanTonu(state: Pick<GameState, 'chapter' | 'mekan'>): Ton {
  const bolum = CHAPTERS[state.chapter];
  if (bolum) return BOLUM_TONU[bolum.id] ?? REKTORLUK_TONU;
  return state.mekan === 'rektorluk' ? REKTORLUK_TONU : ISLETME_TONU[state.mekan];
}

const ANAHTAR = 'idle-mandal-tycoon/gorunum';
const dinleyiciler = new Set<() => void>();
const sistemKoyu = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches;

export function modOku(): Mod {
  try {
    const v = localStorage.getItem(ANAHTAR);
    return v === 'acik' || v === 'koyu' ? v : 'sistem';
  } catch {
    return 'sistem';
  }
}

function modUygula(): void {
  const mod = modOku();
  const koyu = mod === 'koyu' || (mod === 'sistem' && sistemKoyu());
  document.documentElement.dataset.mod = koyu ? 'koyu' : 'acik';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', koyu ? '#14161c' : '#ffffff');
}

export function modAyarla(mod: Mod): void {
  try {
    localStorage.setItem(ANAHTAR, mod);
  } catch {
    // Depolama kapalıysa seçim yalnızca bu açılışta geçerli olmaz; oyun etkilenmez.
  }
  modUygula();
  dinleyiciler.forEach((d) => d());
}

/** Açılışta bir kez: modu uygular ve cihazın modu değişince izler. */
export function temayiBagla(): void {
  modUygula();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', modUygula);
}

export function useMod(): [Mod, (m: Mod) => void] {
  const [mod, setMod] = useState(modOku);
  useEffect(() => {
    const d = () => setMod(modOku());
    dinleyiciler.add(d);
    return () => void dinleyiciler.delete(d);
  }, []);
  return [mod, modAyarla];
}

/** Mekânın tonunu köke yazar; bütün arayüz renkleri bundan türer. */
export function useMekanTonu(state: Pick<GameState, 'chapter' | 'mekan'>): void {
  const { h, c } = mekanTonu(state);
  useEffect(() => {
    const s = document.documentElement.style;
    s.setProperty('--ton', String(h));
    s.setProperty('--doygun', String(c));
  }, [h, c]);
}
