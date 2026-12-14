/**
 * Prolog temposu: model bir oyuncu (saniyede 3 dokunuş, en verimli yükseltmeyi alır)
 * ilk hayatta rektörlüğe 30–60 dakikada ulaşmalı.
 */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../data/prolog';
import { advanceChapter, buy, canBuy, click, currentChapter, isChapterComplete, isRector, rates, tick, upgradeCost } from './game';
import { newGame, GameState } from './state';

const TIK_SN = 3;

export function prologSuresi(): { toplam: number; bolumler: number[] } {
  let s: GameState = newGame(0, 1);
  let t = 0;
  const bolumler: number[] = [];
  let bas = 0;
  while (!isRector(s) && t < 6 * 3600) {
    for (let i = 0; i < TIK_SN; i++) s = click(s);
    s = tick(s, 1);
    t++;
    // En kısa geri ödeme süresine sahip yükseltmeyi al.
    for (;;) {
      const r = rates(s);
      const tikDeger = r.perClick.toNumber() > 0 ? TIK_SN : 0;
      let en: { def: (typeof CHAPTERS)[0]['upgrades'][0]; geri: number } | null = null;
      for (const def of currentChapter(s).upgrades) {
        const cost = upgradeCost(def, s.owned[def.id] ?? 0).toNumber();
        const kazanc = def.kind === 'click' ? def.amount * tikDeger : def.amount;
        const geri = cost / kazanc;
        if (!en || geri < en.geri) en = { def, geri };
      }
      if (en && canBuy(s, en.def)) s = buy(s, en.def);
      else break;
    }
    if (isChapterComplete(s)) {
      s = advanceChapter(s);
      bolumler.push(t - bas);
      bas = t;
    }
  }
  return { toplam: t, bolumler };
}

describe('prolog temposu', () => {
  // Task 3: hikâye motoruyla yeniden yazılacak
  it.skip('ilk hayatta rektörlük 30–60 dakika', () => {
    const { toplam, bolumler } = prologSuresi();
    console.log('prolog', Math.round(toplam / 60), 'dk', JSON.stringify(bolumler.map((b) => Math.round(b / 6) / 10)));
    expect(toplam).toBeGreaterThanOrEqual(30 * 60);
    expect(toplam).toBeLessThanOrEqual(60 * 60);
  });
});
