import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { applyOffline, click, offlineSeconds, tick } from './game';
import { deserialize, serialize } from './save';
import { newGame } from './state';

describe('tick ve tıklama', () => {
  it('saniyelik kazancı dt ile çarpıp ekler', () => {
    const s = { ...newGame(0), bilgiPerSecond: new Decimal(2) };
    expect(tick(s, 5).bilgi.toNumber()).toBe(10);
  });
  it('tıklama bilgiPerClick kadar ekler', () => {
    expect(click(newGame(0)).bilgi.toNumber()).toBe(1);
  });
});

describe('çevrimdışı ilerleme', () => {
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
  it('kazancı uygular ve lastSeen günceller', () => {
    const s = { ...newGame(0), bilgiPerSecond: new Decimal(1) };
    const r = applyOffline(s, 30_000);
    expect(r.state.bilgi.toNumber()).toBe(30);
    expect(r.state.lastSeen).toBe(30_000);
  });
});

describe('kayıt', () => {
  it('serialize/deserialize büyük sayıyla gidip gelir', () => {
    const s = { ...newGame(5), bilgi: new Decimal('1e500') };
    const back = deserialize(serialize(s));
    expect(back?.bilgi.eq(s.bilgi)).toBe(true);
    expect(back?.lastSeen).toBe(5);
  });
  it('bozuk veri için null döner', () => {
    expect(deserialize('{bozuk')).toBeNull();
  });
  it('gelecek sürümü reddeder', () => {
    expect(deserialize(JSON.stringify({ version: 999 }))).toBeNull();
  });
});
