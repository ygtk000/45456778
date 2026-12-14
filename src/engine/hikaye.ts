/**
 * Hikâyeli prolog motoru.
 */
import { PROLOG_TABAN_HEDEF } from '../data/hikaye/tipler';

/** Ortalama bir yolla `bolumSayisi` bölüm bitirmiş birinin kariyer birikimi (sekiz bölümde ölçülmüş tabana eşit). */
export function ortalamaBirikim(bolumSayisi: number): { bilgiSn: number; tik: number } {
  const oran = bolumSayisi / 8;
  return { bilgiSn: PROLOG_TABAN_HEDEF.bilgiSn * oran, tik: PROLOG_TABAN_HEDEF.tik * oran };
}
