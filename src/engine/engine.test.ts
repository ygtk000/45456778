import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import {
  advanceChapter, buy, canBuy, click, isChapterComplete, markSeen,
  offlineSeconds, rates, tick, upgradeCost,
} from './game';
import { applyOffline } from './step';
import { deserialize, serialize } from './save';
import { formatDuration, formatNumber } from './format';
import { newGame } from './state';

const defter = CHAPTERS[0].upgrades[0];
const kutuphane = CHAPTERS[0].upgrades[1];

describe('tıklama, tick ve yükseltmeler', () => {
  it('başlangıçta tıklama 1, otomatik 0', () => {
    const r = rates(newGame(0));
    expect(r.perClick.toNumber()).toBe(1);
    expect(r.perSecond.toNumber()).toBe(0);
  });
  it('tıklama hem bilgiyi hem bölüm ilerlemesini artırır', () => {
    const s = click(newGame(0));
    expect(s.bilgi.toNumber()).toBe(1);
    expect(s.chapterEarned.toNumber()).toBe(1);
  });
  // Task 3: hikâye motoruyla yeniden yazılacak
  it.skip('yükseltme parası yetmezse alınmaz', () => {
    const s = newGame(0);
    expect(canBuy(s, defter)).toBe(false);
    expect(buy(s, defter)).toBe(s);
  });
  // Task 3: hikâye motoruyla yeniden yazılacak
  it.skip('tıklama yükseltmesi alınca kazanç artar ve bilgi harcanır', () => {
    const s = buy({ ...newGame(0), bilgi: new Decimal(10) }, defter);
    expect(s.bilgi.toNumber()).toBe(0);
    expect(rates(s).perClick.toNumber()).toBe(2);
  });
  // Task 3: hikâye motoruyla yeniden yazılacak
  it.skip('maliyet her alımda büyür', () => {
    expect(upgradeCost(defter, 0).toNumber()).toBe(10);
    expect(upgradeCost(defter, 1).toNumber()).toBe(14);
  });
  // Task 3: hikâye motoruyla yeniden yazılacak
  it.skip('otomatik yükseltme tick ile kazandırır', () => {
    const s = buy({ ...newGame(0), bilgi: new Decimal(25) }, kutuphane);
    expect(tick(s, 10).bilgi.toNumber()).toBe(5);
  });
});

describe('bölümler', () => {
  it('hedef dolmadan bölüm bitmez ve geçiş yapılmaz', () => {
    const s = newGame(0);
    expect(isChapterComplete(s)).toBe(false);
    expect(advanceChapter(s)).toBe(s);
  });
  it('hedef dolunca bölüm bitmiş sayılır ve sonraki bölüme geçer', () => {
    const s = { ...newGame(0), chapterEarned: new Decimal(CHAPTERS[0].goal), bilgi: new Decimal(7) };
    expect(isChapterComplete(s)).toBe(true);
    const next = advanceChapter(s);
    expect(next.chapter).toBe(1);
    expect(next.chapterEarned.toNumber()).toBe(0);
    expect(next.bilgi.toNumber()).toBe(7);
  });
  it('son bölümden sonra rektörlüğe geçilir; rektörlük bitmez', () => {
    const last = CHAPTERS.length - 1;
    const s = { ...newGame(0), chapter: last, chapterEarned: new Decimal(CHAPTERS[last].goal) };
    const rector = advanceChapter(s);
    expect(rector.chapter).toBe(CHAPTERS.length);
    expect(isChapterComplete({ ...rector, chapterEarned: new Decimal('1e100') })).toBe(false);
  });
  it('sahne görüldü işareti kalıcıdır', () => {
    expect(markSeen(newGame(0), 'eskisehir:intro').seenScenes['eskisehir:intro']).toBe(true);
  });
});

describe('çevrimdışı ilerleme', () => {
  const withRate = () => buy({ ...newGame(0), bilgi: new Decimal(25) }, kutuphane); // 0,5/sn
  it('limitin altında gerçek süreyi verir', () => {
    expect(offlineSeconds(newGame(0), 60_000)).toBe(60);
  });
  it('limiti aşarsa limite kısalır', () => {
    const s = newGame(0);
    expect(offlineSeconds(s, 100 * 3600 * 1000)).toBe(s.offlineCapSeconds);
  });
  it('saat geriye alınırsa 0 döner', () => {
    expect(offlineSeconds(newGame(10_000), 0)).toBe(0);
  });
  // Task 3: hikâye motoruyla yeniden yazılacak
  it.skip('kazancı uygular ve lastSeen günceller', () => {
    const r = applyOffline(withRate(), 30_000);
    expect(r.state.bilgi.toNumber()).toBe(15);
    expect(r.state.lastSeen).toBe(30_000);
  });
});

describe('kayıt', () => {
  it('serialize/deserialize büyük sayı ve alanlarla gidip gelir', () => {
    const s = { ...newGame(5), bilgi: new Decimal('1e500'), chapter: 1, owned: { defter: 3 }, seenScenes: { 'eskisehir:intro': true } };
    const back = deserialize(serialize(s));
    expect(back?.bilgi.eq(s.bilgi)).toBe(true);
    expect(back?.chapter).toBe(1);
    expect(back?.owned.defter).toBe(3);
    expect(back?.seenScenes['eskisehir:intro']).toBe(true);
    expect(back?.lastSeen).toBe(5);
  });
  it('sürüm 2 kaydını yükler, rektörlük alanlarını varsayılan alır', () => {
    const v2 = JSON.stringify({ version: 2, lastSeen: 1, bilgi: '5', chapter: 1, chapterEarned: '0', owned: { defter: 2 }, seenScenes: {}, offlineCapSeconds: 7200 });
    const back = deserialize(v2);
    // Sürüm 10 taşıması: prolog ortasındaki kayıtta eski prolog yükseltmeleri silinir.
    expect(back?.owned.defter).toBeUndefined();
    expect(back?.stats).toEqual({ sevilirlik: 50, sayginlik: 50 });
    expect(back?.events).toEqual([]);
  });
  it('Aşama 0 (sürüm 1) kaydını yükler, eksik alanları varsayılan alır', () => {
    const v1 = JSON.stringify({ version: 1, lastSeen: 9, bilgi: '42', bilgiPerSecond: '0', bilgiPerClick: '1', offlineCapSeconds: 7200 });
    const back = deserialize(v1);
    expect(back?.bilgi.toNumber()).toBe(42);
    expect(back?.chapter).toBe(0);
    expect(back?.owned).toEqual({});
  });
  it('bozuk veri için null döner', () => {
    expect(deserialize('{bozuk')).toBeNull();
  });
  it('gelecek sürümü reddeder', () => {
    expect(deserialize(JSON.stringify({ version: 999 }))).toBeNull();
  });
});

describe('biçimlendirme', () => {
  it('küçük sayıyı olduğu gibi yazar', () => {
    expect(formatNumber(new Decimal(999.9))).toBe('999');
    expect(formatNumber(new Decimal(0.5))).toBe('0,5');
  });
  it('binleri kısaltır', () => {
    expect(formatNumber(new Decimal(1500))).toBe('1,50 B');
    expect(formatNumber(new Decimal(2_500_000))).toBe('2,50 M');
  });
  it('süreyi kısa metne çevirir', () => {
    expect(formatDuration(45)).toBe('45 sn');
    expect(formatDuration(125 * 60)).toBe('2 sa 5 dk');
  });
});
