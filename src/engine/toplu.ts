import Decimal from 'break_infinity.js';
import type { GameState } from './state';

/** Bir seferde kaç birim alınacağı. */
export type AlimMiktari = 1 | 10 | 100 | 'maks';

/** Hangi parayla ödendiği. */
export type Birim = 'tl' | 'bilgi';

/** Maks modunda ve önizlemede en çok kaç adım denenir (tarayıcıyı kilitlememek için). */
export const TOPLU_TAVAN = 5000;

/** Durumu değiştiren tek bir alım adımı. Alınamıyorsa durumu aynen döndürmelidir. */
export type Adim = (s: GameState) => GameState;

/** Bir sonraki birimin bedeli (durumun o anki haline göre). */
export type BedelFn = (s: GameState) => number | Decimal;

function paraEkle(s: GameState, birim: Birim, miktar: Decimal): GameState {
  return birim === 'tl' ? { ...s, tl: s.tl.add(miktar) } : { ...s, bilgi: s.bilgi.add(miktar) };
}

function para(s: GameState, birim: Birim): Decimal {
  return birim === 'tl' ? s.tl : s.bilgi;
}

/**
 * Alımın önizlemesi: `n` birimin (ya da Maks'ta paranın yettiği en çok birimin) toplam bedeli.
 * Parası yetmese de N birimin ne tuttuğunu hesaplar: her adımda o adımın bedeli kadar para eklenip
 * adım uygulanır, böylece durum bağımlı bedeller de (kat, şube, seviye) doğru toplanır.
 * Tavana takılan seviye (adım durumu değiştirmez) sayıyı keser.
 * Maks'ta hiç birime yetmiyorsa tek birimin bedeli döner (`yeter` false).
 */
export function topluOnizle(
  state: GameState,
  adim: Adim,
  bedel: BedelFn,
  birim: Birim,
  miktar: number | 'maks',
): { adet: number; bedel: Decimal; yeter: boolean } {
  const elde = para(state, birim);
  const hedef = miktar === 'maks' ? TOPLU_TAVAN : miktar;
  let s = state;
  let toplam = new Decimal(0);
  let adet = 0;
  while (adet < hedef) {
    const c = new Decimal(bedel(s));
    if (miktar === 'maks' && adet > 0 && toplam.add(c).gt(elde)) break;
    const zengin = paraEkle(s, birim, c);
    const sonraki = adim(zengin);
    if (sonraki === zengin) break;
    // Adım eklenen parayı harcar; para önceki düzeyine döner, toplam ayrıca tutulur.
    s = sonraki;
    toplam = toplam.add(c);
    adet++;
    if (miktar === 'maks' && toplam.gt(elde)) break;
  }
  return { adet, bedel: toplam, yeter: adet > 0 && toplam.lte(elde) };
}

/** Adımı en çok `n` kez uygular; adım durumu değiştirmediği anda (para bitti, tavan) durur. */
export function topluUygula(state: GameState, adim: Adim, n: number): { state: GameState; adet: number } {
  let s = state;
  let adet = 0;
  while (adet < n) {
    const sonraki = adim(s);
    if (sonraki === s) break;
    s = sonraki;
    adet++;
  }
  return { state: s, adet };
}
