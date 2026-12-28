import { RESIMLER } from '../data/resim';

/** Kartın arkasındaki yükseltme resmi. Sağda net, yazının altında solar (`tema.css`). */
export function Resim({ ad }: { ad: string }) {
  const cizim = RESIMLER[ad];
  if (!cizim) return null;
  return <svg class="kart-resim" viewBox="0 0 160 100" preserveAspectRatio="xMaxYMid meet" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: cizim }} />;
}
