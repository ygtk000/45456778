import { useEffect, useRef, useState } from 'preact/hooks';
import type { AlimMiktari } from '../engine/toplu';

const ANAHTAR = 'mandal-alim-miktari';
export const MIKTARLAR: AlimMiktari[] = [1, 10, 100, 'maks'];

function oku(): AlimMiktari {
  try {
    const v = localStorage.getItem(ANAHTAR);
    if (v === 'maks') return 'maks';
    const n = Number(v);
    return n === 10 || n === 100 ? n : 1;
  } catch {
    return 1;
  }
}

let miktar: AlimMiktari = oku();
const dinleyiciler = new Set<(m: AlimMiktari) => void>();

/** Bütün panellerde ortak alım miktarı (×1, ×10, ×100, Maks); tarayıcıda hatırlanır. */
export function useAlimMiktari(): [AlimMiktari, (m: AlimMiktari) => void] {
  const [m, setM] = useState(miktar);
  useEffect(() => {
    dinleyiciler.add(setM);
    return () => void dinleyiciler.delete(setM);
  }, []);
  return [
    m,
    (yeni) => {
      miktar = yeni;
      try {
        localStorage.setItem(ANAHTAR, String(yeni));
      } catch {
        /* gizli sekme: yalnızca oturum boyunca */
      }
      dinleyiciler.forEach((f) => f(yeni));
    },
  ];
}

/** Basılı tutunca ilk dokunuştan 350 ms sonra tekrar eder, giderek hızlanır (120 ms'den 40 ms'ye). */
export const BASILI_GECIKME = 350;
const ILK_ARALIK = 120;
const EN_HIZLI = 40;

/**
 * Basılı tutarak tekrarlayan düğme davranışı. Dönen nesne düğmeye yayılır.
 * `eylem` her seferinde en güncel hâliyle çağrılır (ref ile), böylece eski durum kullanılmaz.
 * Klavye (Enter/boşluk) ve ekran okuyucu için onClick tek seferlik çalışır.
 */
export function useBasiliTut(eylem: () => void, etkin: boolean) {
  const son = useRef(eylem);
  son.current = eylem;
  const zaman = useRef<number | null>(null);
  const isaretci = useRef(false);

  const dur = () => {
    if (zaman.current !== null) clearTimeout(zaman.current);
    zaman.current = null;
  };
  useEffect(() => dur, []);
  useEffect(() => {
    if (!etkin) dur();
  }, [etkin]);

  const tekrarla = (aralik: number) => {
    zaman.current = window.setTimeout(() => {
      son.current();
      tekrarla(Math.max(EN_HIZLI, aralik * 0.85));
    }, aralik);
  };

  return {
    onPointerDown: (e: PointerEvent) => {
      if (!etkin || e.button > 0) return;
      isaretci.current = true;
      son.current();
      dur();
      zaman.current = window.setTimeout(() => tekrarla(ILK_ARALIK), BASILI_GECIKME);
    },
    onPointerUp: dur,
    onPointerLeave: dur,
    onPointerCancel: dur,
    onContextMenu: (e: Event) => e.preventDefault(),
    onClick: () => {
      // İşaretçiyle basıldıysa alım pointerdown'da yapıldı; tıklama yalnızca klavye içindir.
      if (isaretci.current) {
        isaretci.current = false;
        return;
      }
      if (etkin) son.current();
    },
  };
}
