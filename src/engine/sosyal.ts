import type { PostCategory } from '../data/rektor';
import { AUTHOR_PARTS, FILL, POSTS } from '../data/sosyal';
import type { Rng } from './rng';
import type { GameState, Post } from './state';

/** Akışta tutulacak en fazla gönderi. */
export const FEED_CAP = 60;
/** Rastgele kampüs gündemi aralığı (saniye). */
export const POST_INTERVAL_SECONDS = 90;
/** Çevrimdışı dönüşte en fazla kaç gönderi üretilir. */
export const OFFLINE_POST_LIMIT = 10;
/** Tekrar kontrolünde bakılan son gönderi sayısı. */
const RECENT_WINDOW = 8;

const CATEGORIES: PostCategory[] = ['kantin', 'ders', 'kampus', 'rektor'];

/** Şablondaki {boşluk}ları doldurur. */
export function fillTemplate(template: string, rng: Rng): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (FILL[key] ? rng.pick(FILL[key]) : key));
}

function author(rng: Rng): { name: string; handle: string } {
  const name = rng.pick(AUTHOR_PARTS.NAMES);
  const handle = `@${rng.pick(AUTHOR_PARTS.HANDLE_A)}_${rng.pick(AUTHOR_PARTS.HANDLE_B)}${rng.next() < 0.4 ? rng.int(1, 99) : ''}`;
  return { name, handle };
}

/**
 * Rastgele gündemde ton seçimi. Rektör hakkındaki gönderilerde sevilirlik belirleyicidir:
 * sevilen rektör hakkında olumlu, sevilmeyen hakkında olumsuz konuşulur.
 */
export function pickTone(state: GameState, category: PostCategory, rng: Rng): 'olumlu' | 'olumsuz' | 'notr' {
  const r = rng.next();
  if (category === 'rektor') {
    // Vicdanı kararmış rektörün sesi de kararır: gündem ona karşı döner.
    if (state.hayat.vicdan <= -8) return r < 0.55 ? 'olumsuz' : 'notr';
    const s = state.stats.sevilirlik;
    if (s >= 60) return r < 0.6 ? 'olumlu' : 'notr';
    if (s <= 40) return r < 0.6 ? 'olumsuz' : 'notr';
    return r < 0.2 ? 'olumlu' : r < 0.4 ? 'olumsuz' : 'notr';
  }
  if (category === 'skandal') return r < 0.75 ? 'olumsuz' : 'notr';
  // Kaliteden kısılan kantin konuşulur.
  if (category === 'kantin' && state.golge.riskli.kantin) return r < 0.6 ? 'olumsuz' : 'notr';
  return 'notr';
}

/** Tek bir gönderi üretir. tone verilmezse rastgele gündemden seçilir. */
export function makePost(
  state: GameState, rng: Rng, at: number, category?: PostCategory, tone?: 'olumlu' | 'olumsuz' | 'notr',
): Post {
  const cat = category ?? rng.pick(CATEGORIES);
  const t = tone ?? pickTone(state, cat, rng);
  const pool = POSTS[cat][t].length ? POSTS[cat][t] : POSTS[cat].notr;
  const { name, handle } = author(rng);
  // Son gönderilerde aynı metin varsa birkaç kez yeniden dene (sabit şablonlar tekrar etmesin).
  const recent = new Set(state.feed.slice(0, RECENT_WINDOW).map((p) => p.text));
  let text = fillTemplate(rng.pick(pool), rng);
  for (let i = 0; i < 6 && recent.has(text); i++) text = fillTemplate(rng.pick(pool), rng);
  const base = t === 'notr' ? 40 : 250;
  return {
    uid: 0, // çağıran atar
    at,
    name,
    handle,
    text,
    category: cat,
    likes: rng.int(0, base) + (t === 'notr' ? 0 : 50),
  };
}

/** Akışa gönderi ekler (en yeni başta), uid atar ve kapasiteyi korur. */
export function pushPost(state: GameState, post: Post): GameState {
  const withId = { ...post, uid: state.nextUid };
  return { ...state, nextUid: state.nextUid + 1, feed: [withId, ...state.feed].slice(0, FEED_CAP) };
}
