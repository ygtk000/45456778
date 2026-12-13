/**
 * Görevdeki hayaletlerin otomasyonu (Aşama 4): oyuncu yokken de çalışır, çevrimdışı dahil.
 */
import { kiraTopla } from './arsa';
import { hayaletHizi } from './bonus';
import { hasat, olgunTarla } from './ciftlik';
import { earn, rates } from './game';
import { acikMi } from './isletme';
import { dokunusPorsiyon, servisYap } from './kantin';
import type { GameState, UzayState } from './state';
import { ODA_TURU_MEMNUNIYET, ODA_TURU_SANIYE, FIRIN_YUKLE_SANIYE, MENTORLUK_ORAN, MENTORLUK_SANIYE, MONTAJ_DAKIKA, HATLAR, PARCA_DEPO } from '../data/isletme2';
import { yurtGelirSaniye } from './yurt';
import { seramikAdim } from './seramik';
import { hatHizi, firlat, firlatmaEngeli } from './uzay';
import { tlEkle } from './isletme';

/** Hayaletleri dt saniye çalıştırır (now: adımın sonu). */
export function hayaletAdim(state: GameState, now: number, dt: number): GameState {
  if (dt <= 0 || !Object.keys(state.miras.gorev).length) return state;
  let next = state;

  // Rektörlük: saniyede hız kadar imza (prologda ders çalışma) = o kadar tık.
  const imza = hayaletHizi(next, 'rektorluk');
  if (imza > 0) next = earn(next, rates(next).perClick.mul(imza * dt));

  // Kantin: kuyruktan dokunuş hızında servis; kuyruğu aşamaz.
  const servis = hayaletHizi(next, 'kantin');
  if (servis > 0 && acikMi(next, 'kantin')) {
    const k = next.isletme.kantin;
    const n = Math.min(k.kuyruk, dokunusPorsiyon(k) * servis * dt);
    if (n > 0) next = servisYap(next, n).state;
  }

  // Arsa: kasa birikince toplar.
  if (hayaletHizi(next, 'arsa') > 0 && next.isletme.arsa.kasa > 0) next = kiraTopla(next).state;

  // Çiftlik: olgun tarlaları hasat eder (tekrar açık tarlalar yeniden ekilir).
  if (hayaletHizi(next, 'ciftlik') > 0 && olgunTarla(next, now) > 0) next = hasat(next, now).state;

  // Yurt: oda turu (kira ve memnuniyet), kesirli dokunuşlarla.
  const tur = hayaletHizi(next, 'yurt') * dt;
  if (tur > 0 && acikMi(next, 'yurt')) {
    next = tlEkle(next, yurtGelirSaniye(next, now) * ODA_TURU_SANIYE * tur);
    const y = next.isletme.yurt;
    next = { ...next, isletme: { ...next.isletme, yurt: { ...y, memnuniyet: Math.min(100, y.memnuniyet + ODA_TURU_MEMNUNIYET * tur) } } };
  }

  // Seramik: fırını yükler (yükleme başına birkaç saniyelik üretim).
  const yuk = hayaletHizi(next, 'seramik') * dt;
  if (yuk > 0 && acikMi(next, 'seramik')) next = seramikAdim(next, now, FIRIN_YUKLE_SANIYE * yuk);

  // Teknokent: mentorluk.
  const mentor = hayaletHizi(next, 'teknokent') * dt;
  if (mentor > 0 && acikMi(next, 'teknokent')) {
    const t = next.isletme.teknokent;
    next = {
      ...next,
      isletme: {
        ...next.isletme,
        teknokent: {
          ...t,
          girisimler: t.girisimler.map((g) =>
            g.bitis > now ? { ...g, bitis: Math.max(now, g.bitis - mentor * (MENTORLUK_SANIYE * 1000 + (g.bitis - now) * MENTORLUK_ORAN)) } : g,
          ),
        },
      },
    };
  }

  // Uzay: montaj ve pencere açıkken fırlatma.
  const montaj = hayaletHizi(next, 'uzay') * dt;
  if (montaj > 0 && acikMi(next, 'uzay')) {
    const u: UzayState = next.isletme.uzay;
    const parca = { ...u.parca };
    for (const h of HATLAR) parca[h.id] = Math.min(PARCA_DEPO, parca[h.id] + hatHizi(next, h.id) * MONTAJ_DAKIKA * montaj);
    next = { ...next, isletme: { ...next.isletme, uzay: { ...u, parca } } };
    if (!firlatmaEngeli(next, now)) next = firlat(next, now).state;
  }

  return next;
}
