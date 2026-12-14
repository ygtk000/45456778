import { sayacEkle } from './sayac';
import type { StatKey } from '../data/prolog';
import {
  CHANNELS, Channel, EVENTS, EventDef, FIRST_EVENT_DELAY_SECONDS, MISSED_MEETING_PENALTY, NURTEN_BAS, NURTEN_CUMLELERI,
  NURTEN_VARSAYILAN, NurtenCumlesi, RECTOR_CHAPTER,
} from '../data/rektor';
import { TANIDIK_KARTLARI, tanidikKartBayragi } from '../data/hikaye/tanidiklar';
import { earn, isRector, rates } from './game';
import { enYuksekIz, kosulTutar } from './hikaye';
import { clampStat } from './sayi';
import { makeRng, Rng } from './rng';
import { OFFLINE_POST_LIMIT, POST_INTERVAL_SECONDS, makePost, pushPost } from './sosyal';
import type { EventInstance, GameState } from './state';

const CHANNEL_LIST: Channel[] = ['inbox', 'dm', 'takvim'];
/** Bildirim geçmişinde tutulan en fazla kayıt. */
const NOTICE_CAP = 20;

export function eventDef(id: string): EventDef | undefined {
  return EVENTS.find((e) => e.id === id) ?? TANIDIK_KARTLARI.find((e) => e.id === id);
}

/**
 * Kanalın olay havuzu: stat şartı tutan olaylar ve koşulu tutan, bu hayatta henüz cevaplanmamış
 * tanıdık kartları. Kuyrukta bekleyenler de havuzdadır (seçimde ayrıca dışlanır).
 */
export function olayHavuzu(state: GameState, channel: Channel): EventDef[] {
  const genel = EVENTS.filter((e) => e.channel === channel && (!e.requires || state.stats[e.requires.stat] >= e.requires.min));
  const tanidik = TANIDIK_KARTLARI.filter(
    (k) => k.channel === channel && !state.hikaye.bayrak.includes(tanidikKartBayragi(k.id)) && kosulTutar(state, k.kosul),
  );
  return [...genel, ...tanidik];
}

function nurtenUyar(state: GameState, n: NurtenCumlesi): boolean {
  if (!kosulTutar(state, n.kosul)) return false;
  if (!n.veya) return true;
  return (n.veya.enYuksekIz !== undefined && enYuksekIz(state) === n.veya.enYuksekIz)
    || !!n.veya.bayrak?.some((b) => state.hikaye.bayrak.includes(b));
}

/** Rektörlüğün giriş sahnesi: Nurten Hanım'ın son cümlesi yaşanan yola göre değişir. */
export function rektorGirisi(state: GameState): string[] {
  const n = NURTEN_CUMLELERI.find((x) => nurtenUyar(state, x));
  const ek = n?.ek && state.hikaye.bayrak.includes(n.ek.bayrak) ? ` ${n.ek.metin}` : '';
  const cumle = n ? `${n.cumle}${ek}` : NURTEN_VARSAYILAN;
  return [...RECTOR_CHAPTER.intro.slice(0, -1), `${NURTEN_BAS} ${cumle}"`];
}

export { clampStat };

export function addNotice(state: GameState, at: number, text: string): GameState {
  const notice = { uid: state.nextUid, at, text };
  return { ...state, nextUid: state.nextUid + 1, notices: [notice, ...state.notices].slice(0, NOTICE_CAP) };
}

export function unreadNotices(state: GameState): number {
  return state.notices.filter((n) => n.uid > state.noticesRead).length;
}

export function markNoticesRead(state: GameState): GameState {
  const top = state.notices[0]?.uid ?? state.noticesRead;
  return top === state.noticesRead ? state : { ...state, noticesRead: top };
}

export function queue(state: GameState, channel: Channel): EventInstance[] {
  return state.events.filter((e) => e.channel === channel);
}

const tanidikKartiMi = (id: string) => TANIDIK_KARTLARI.some((k) => k.id === id);

/**
 * Kanal için, stat şartları karşılanan ve şu an kuyrukta olmayan olaylardan birini seçer.
 * Kanalda bir tanıdık kartı zaten bekliyorsa başka tanıdık kartı seçilmez (kutu tanıdıklarla dolmasın).
 */
function pickEvent(state: GameState, channel: Channel, rng: Rng): EventDef | undefined {
  const waiting = new Set(state.events.map((e) => e.defId));
  const tanidikBekliyor = queue(state, channel).some((e) => tanidikKartiMi(e.defId));
  const pool = olayHavuzu(state, channel).filter((e) => !waiting.has(e.id) && !(tanidikBekliyor && tanidikKartiMi(e.id)));
  return pool.length ? rng.pick(pool) : undefined;
}

function jitter(rng: Rng, seconds: number): number {
  return Math.round(seconds * (0.8 + rng.next() * 0.4) * 1000);
}

/** Seçilen ya da kaçırılan tanıdık kartı bu hayatta bir daha gelmez. */
function tanidikKartiKapandi(state: GameState, defId: string): GameState {
  const b = tanidikKartBayragi(defId);
  if (!tanidikKartiMi(defId) || state.hikaye.bayrak.includes(b)) return state;
  return { ...state, hikaye: { ...state.hikaye, bayrak: [...state.hikaye.bayrak, b] } };
}

/**
 * Süresi geçmiş takvim olaylarını düşürür; her kaçırılan toplantı saygınlıktan götürür.
 * Kaçırılan tanıdık toplantısı da kapanmış sayılır.
 */
function expireMeetings(state: GameState, now: number): GameState {
  const missed = state.events.filter((e) => e.expiresAt !== undefined && e.expiresAt <= now);
  if (!missed.length) return state;
  let next: GameState = {
    ...state,
    events: state.events.filter((e) => !missed.includes(e)),
    stats: { ...state.stats, sayginlik: clampStat(state.stats.sayginlik - MISSED_MEETING_PENALTY * missed.length) },
  };
  for (const e of missed) next = tanidikKartiKapandi(next, e.defId);
  next = addNotice(next, now, `Efendim, ${missed.length} toplantıyı kaçırdık. Karşı taraf bunu not etti.`);
  return next;
}

/** Zamanı gelen olayları kuyruğa ekler. Kuyruk doluysa bekler (dolan depo). */
function spawnEvents(state: GameState, now: number, rng: Rng): GameState {
  let next = state;
  for (const ch of CHANNEL_LIST) {
    const cfg = CHANNELS[ch];
    let at = next.nextAt[ch];
    let becameFull = false;
    while (at <= now) {
      if (queue(next, ch).length >= cfg.cap) {
        at = now + jitter(rng, cfg.intervalSeconds);
        becameFull = true;
        break;
      }
      // Oyuncu yokken başlayıp yine yokken biten toplantı hiç oluşturulmaz: görmediği şeyin cezası olmaz.
      if (cfg.lifetimeSeconds && at + cfg.lifetimeSeconds * 1000 <= now) {
        at += jitter(rng, cfg.intervalSeconds);
        continue;
      }
      const def = pickEvent(next, ch, rng);
      if (!def) {
        at = now + jitter(rng, cfg.intervalSeconds);
        break;
      }
      const inst: EventInstance = {
        uid: next.nextUid, defId: def.id, channel: ch, createdAt: at,
        ...(cfg.lifetimeSeconds ? { expiresAt: at + cfg.lifetimeSeconds * 1000 } : {}),
      };
      next = { ...next, nextUid: next.nextUid + 1, events: [...next.events, inst] };
      at += jitter(rng, cfg.intervalSeconds);
    }
    next = { ...next, nextAt: { ...next.nextAt, [ch]: at } };
    // Yalnızca kuyruk yeni dolduğunda haber ver; dolu kaldığı sürece tekrar etme.
    if (becameFull && queue(state, ch).length < cfg.cap) {
      next = addNotice(next, now, cfg.fullNotice);
    }
  }
  return next;
}

/** Zamanı gelen rastgele kampüs gündemi gönderilerini üretir. */
function spawnPosts(state: GameState, now: number, rng: Rng): GameState {
  let next = state;
  let at = next.nextAt.post;
  // Uzun yoklukta en eskiler değil en yeniler üretilsin: başlangıcı son N aralığa çek.
  const window = (OFFLINE_POST_LIMIT - 1) * POST_INTERVAL_SECONDS * 1000;
  if (now - at > window) at = now - window;
  let made = 0;
  while (at <= now && made < OFFLINE_POST_LIMIT) {
    next = pushPost(next, makePost(next, rng, at));
    at += jitter(rng, POST_INTERVAL_SECONDS);
    made++;
  }
  if (at <= now) at = now + jitter(rng, POST_INTERVAL_SECONDS);
  return { ...next, nextAt: { ...next.nextAt, post: at } };
}

/**
 * Dünyayı "now" anına getirir: rektörlüğe yeni geçildiyse kanalları başlatır,
 * süresi dolan toplantıları düşürür, yeni olayları ve gönderileri üretir.
 * Prolog sırasında hiçbir şey yapmaz.
 */
export function world(state: GameState, now: number): GameState {
  if (!isRector(state)) return state;
  const rng = makeRng(state.seed);
  let next = state;
  if (next.nextAt.inbox === 0) {
    const first = now + FIRST_EVENT_DELAY_SECONDS * 1000;
    next = { ...next, nextAt: { inbox: first, dm: first + 10_000, takvim: first + 30_000, post: now }, hayat: { ...next.hayat, rektorBas: now } };
    next = addNotice(next, now, 'Rektörlüğünüz hayırlı olsun efendim. İlk yazılar birazdan gelir.');
  }
  next = expireMeetings(next, now);
  next = spawnEvents(next, now, rng);
  next = spawnPosts(next, now, rng);
  return { ...next, seed: rng.seed };
}

/**
 * Bekleyen bir olayda seçim yapar: statları değiştirir, ödülü verir,
 * gerekirse öğrenci gönderisi üretir ve olayı kuyruktan çıkarır.
 */
export function choose(state: GameState, uid: number, choiceIndex: number, now: number): GameState {
  const inst = state.events.find((e) => e.uid === uid);
  const def = inst && eventDef(inst.defId);
  const choice = def?.choices[choiceIndex];
  if (!inst || !choice) return state;
  const fx = choice.effects;

  const stats = { ...state.stats };
  for (const key of ['sevilirlik', 'sayginlik'] as StatKey[]) {
    if (fx[key]) stats[key] = clampStat(stats[key] + fx[key]!);
  }
  let next: GameState = { ...state, stats, events: state.events.filter((e) => e.uid !== uid) };
  next = tanidikKartiKapandi(next, inst.defId);

  if (fx.gelirSaniye) {
    const reward = rates(state).perSecond.mul(fx.gelirSaniye);
    next = fx.gelirSaniye > 0 ? earn(next, reward) : { ...next, bilgi: next.bilgi.add(reward).max(0) };
  }
  if (fx.post) {
    const rng = makeRng(next.seed);
    next = pushPost(next, makePost(next, rng, now, fx.post.category, fx.post.tone));
    next = { ...next, seed: rng.seed };
  }
  return sayacEkle(next, 'karar');
}
