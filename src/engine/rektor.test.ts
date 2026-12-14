import { describe, expect, it } from 'vitest';
import Decimal from 'break_infinity.js';
import { CHAPTERS } from '../data/prolog';
import { CHANNELS, EVENTS, FIRST_EVENT_DELAY_SECONDS, MISSED_MEETING_PENALTY, RECTOR_CHAPTER } from '../data/rektor';
import { buy, canBuy, rates } from './game';
import { choose, clampStat, markNoticesRead, queue, unreadNotices, world } from './rektor';
import { makeRng } from './rng';
import { FILL, POSTS } from '../data/sosyal';
import { FEED_CAP, fillTemplate, makePost, pickTone, pushPost } from './sosyal';
import { applyOffline } from './step';
import { GameState, newGame } from './state';

const T0 = 1_000_000;
const rector = (over: Partial<GameState> = {}): GameState => ({ ...newGame(T0, 42), chapter: CHAPTERS.length, ...over });
const MIN = 60_000;

describe('rektörlüğe geçiş', () => {
  it('prolog sırasında dünya hiçbir şey üretmez', () => {
    const s = newGame(T0, 1);
    expect(world(s, T0 + 10 * 3600_000)).toBe(s);
  });
  it('ilk adımda kanallar başlar ve hoş geldin bildirimi gelir', () => {
    const s = world(rector(), T0);
    expect(s.nextAt.inbox).toBe(T0 + FIRST_EVENT_DELAY_SECONDS * 1000);
    expect(s.notices).toHaveLength(1);
    expect(s.events).toHaveLength(0);
  });
  it('zamanla olaylar gelir', () => {
    let s = world(rector(), T0);
    s = world(s, T0 + 10 * MIN);
    expect(queue(s, 'inbox').length).toBeGreaterThan(0);
    expect(queue(s, 'dm').length).toBeGreaterThan(0);
  });
});

describe('dolan depo', () => {
  it('kuyruk kapasiteyi aşmaz ve dolunca bir kez haber verir', () => {
    let s = world(rector(), T0);
    s = world(s, T0 + 3 * 3600_000); // takvim ömründen kısa: toplantı kaçmasın
    expect(queue(s, 'inbox')).toHaveLength(CHANNELS.inbox.cap);
    expect(queue(s, 'dm')).toHaveLength(CHANNELS.dm.cap);
    const inboxFull = (x: GameState) => x.notices.filter((n) => n.text.includes('gelen kutunuz doldu')).length;
    expect(inboxFull(s)).toBe(1);
    s = world(s, T0 + 6 * 3600_000);
    expect(inboxFull(s)).toBe(1);
  });
  it('aynı olay kuyrukta iki kez bulunmaz', () => {
    let s = world(rector(), T0);
    s = world(s, T0 + 3 * 3600_000);
    const ids = s.events.map((e) => e.defId);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('takvim', () => {
  it('süresi geçen toplantı düşer ve saygınlıktan götürür', () => {
    const def = EVENTS.find((e) => e.channel === 'takvim')!;
    const s0 = world(rector(), T0);
    const s = { ...s0, nextAt: { ...s0.nextAt, takvim: T0 + 999 * 3600_000 }, events: [{ uid: 900, defId: def.id, channel: 'takvim' as const, createdAt: T0, expiresAt: T0 + MIN }] };
    const after = world(s, T0 + 2 * MIN);
    expect(after.events.find((e) => e.uid === 900)).toBeUndefined();
    expect(after.stats.sayginlik).toBe(50 - MISSED_MEETING_PENALTY);
  });
});

describe('seçimler', () => {
  const kantin = EVENTS.find((e) => e.id === 'kantin-zammi')!;
  const withEvent = () => rector({ events: [{ uid: 7, defId: kantin.id, channel: 'inbox', createdAt: T0 }], nextUid: 8 });

  it('seçim statları değiştirir, olayı kaldırır ve gönderi üretir', () => {
    const s = choose(withEvent(), 7, 0, T0);
    expect(s.stats.sevilirlik).toBe(55);
    expect(s.stats.sayginlik).toBe(48);
    expect(s.events).toHaveLength(0);
    expect(s.feed).toHaveLength(1);
    expect(s.feed[0].category).toBe('kantin');
  });
  it('gelir ödülü saniyelik kazanca orantılıdır', () => {
    const base = { ...withEvent(), owned: { 'ozel-kalem': 1 } };
    const perSecond = rates(base).perSecond;
    const s = choose(base, 7, 1, T0); // gelirSaniye: 300
    expect(s.bilgi.eq(perSecond.mul(300))).toBe(true);
  });
  it('olmayan olay ya da seçim durumu değiştirmez', () => {
    const s = withEvent();
    expect(choose(s, 999, 0, T0)).toBe(s);
    expect(choose(s, 7, 9, T0)).toBe(s);
  });
  it('statlar 0–100 arasında kalır', () => {
    expect(clampStat(130)).toBe(100);
    expect(clampStat(-5)).toBe(0);
  });
});

describe('statlar ve yükseltme eşikleri', () => {
  const eImza = RECTOR_CHAPTER.upgrades.find((u) => u.id === 'e-imza')!;
  it('eşik altında yükseltme alınamaz', () => {
    const s = rector({ bilgi: new Decimal('1e20') });
    expect(canBuy(s, eImza)).toBe(false);
    expect(buy(s, eImza)).toBe(s);
  });
  it('eşik aşılınca alınabilir', () => {
    expect(canBuy(rector({ bilgi: new Decimal('1e20'), stats: { sevilirlik: 50, sayginlik: 60 } }), eImza)).toBe(true);
  });
  it('rektörlükte saygınlık üretimi çarpar', () => {
    const low = rector({ owned: { 'ozel-kalem': 1 }, stats: { sevilirlik: 50, sayginlik: 0 } });
    const high = { ...low, stats: { sevilirlik: 50, sayginlik: 100 } };
    expect(rates(high).perSecond.div(rates(low).perSecond).toNumber()).toBeCloseTo(2);
  });
});

describe('bildirimler', () => {
  it('okunmamış sayısı ve okundu işareti', () => {
    const s = world(rector(), T0);
    expect(unreadNotices(s)).toBe(1);
    expect(unreadNotices(markNoticesRead(s))).toBe(0);
  });
});

describe('sosyal medya', () => {
  it('yer adına şablonda ek yapıştırılmaz (ekli yer listeleri kullanılır)', () => {
    const all = Object.values(POSTS).flatMap((c) => [...c.notr, ...c.olumlu, ...c.olumsuz]);
    for (const t of all) expect(t).not.toMatch(/\{(yer|kampus|ders|bolum|yemek)\}('|[a-zçğıöşü])/);
    for (const t of all) for (const key of t.matchAll(/\{(\w+)\}/g)) expect(FILL[key[1]], key[1]).toBeDefined();
  });
  it('şablon boşlukları doldurulur', () => {
    const text = fillTemplate('{yemek} {fiyat} tl', makeRng(1));
    expect(text).not.toMatch(/\{/);
  });
  it('aynı tohum aynı gönderiyi üretir', () => {
    const a = makePost(rector(), makeRng(5), T0);
    const b = makePost(rector(), makeRng(5), T0);
    expect(a).toEqual(b);
  });
  it('farklı tohumlar çeşitli gönderiler üretir', () => {
    const texts = new Set(Array.from({ length: 40 }, (_, i) => makePost(rector(), makeRng(i), T0).text));
    expect(texts.size).toBeGreaterThan(30);
  });
  it('sevilen rektör hakkında olumsuz, sevilmeyen hakkında olumlu konuşulmaz', () => {
    const loved = rector({ stats: { sevilirlik: 90, sayginlik: 50 } });
    const hated = rector({ stats: { sevilirlik: 10, sayginlik: 50 } });
    const rng = makeRng(3);
    for (let i = 0; i < 200; i++) {
      expect(pickTone(loved, 'rektor', rng)).not.toBe('olumsuz');
      expect(pickTone(hated, 'rektor', rng)).not.toBe('olumlu');
    }
  });
  it('son gönderilerle aynı metin art arda tekrarlanmaz', () => {
    let s = rector();
    const rng = makeRng(11);
    for (let i = 0; i < 40; i++) s = pushPost(s, makePost(s, rng, T0, 'kantin', 'notr'));
    for (let i = 0; i < s.feed.length - 1; i++) expect(s.feed[i].text).not.toBe(s.feed[i + 1].text);
  });
  it('akış kapasitesi korunur', () => {
    let s = rector();
    for (let i = 0; i < FEED_CAP + 10; i++) s = pushPost(s, makePost(s, makeRng(i), T0));
    expect(s.feed).toHaveLength(FEED_CAP);
    expect(s.feed[0].uid).toBeGreaterThan(s.feed[1].uid);
  });
});

describe('çevrimdışı dönüş', () => {
  it('yokken başlayıp yokken biten toplantı oluşturulmaz, ceza da yazılmaz', () => {
    const s0 = world(rector(), T0);
    const s = world(s0, T0 + 24 * 3600_000);
    expect(queue(s, 'takvim').every((e) => e.expiresAt! > T0 + 24 * 3600_000)).toBe(true);
    expect(s.stats.sayginlik).toBe(50);
  });
  it('rektörlükte uzun yokluk olay kuyruklarını doldurur, gönderi sayısını sınırlar', () => {
    const s0 = world(rector(), T0);
    const { state } = applyOffline({ ...s0, lastSeen: T0 }, T0 + 2 * 3600_000);
    expect(queue(state, 'inbox').length).toBeGreaterThan(0);
    expect(state.feed.length - s0.feed.length).toBeLessThanOrEqual(10);
    // En yeni gönderi son birkaç dakikadan olmalı, saatler öncesinden değil.
    expect(T0 + 2 * 3600_000 - state.feed[0].at).toBeLessThan(5 * 60_000);
    expect(state.lastSeen).toBe(T0 + 2 * 3600_000);
  });
});
