import Decimal from 'break_infinity.js';

const SUFFIXES = ['', 'B', 'M', 'Mr', 'Tr', 'Kd', 'Kn'];

/** Büyük sayıları okunur kısaltır: 1500 -> "1,50 B" (B = bin). 1e21 üstü bilimsel gösterim. */
export function formatNumber(value: Decimal): string {
  if (value.lt(10) && !value.eq(value.floor())) return (Math.floor(value.toNumber() * 10) / 10).toString().replace('.', ',');
  if (value.lt(1000)) return value.floor().toNumber().toString();
  const exp = Math.floor(value.log10() / 3);
  if (exp >= SUFFIXES.length) return value.toExponential(2).replace('+', '');
  const scaled = value.div(new Decimal(1000).pow(exp)).toNumber();
  return `${scaled.toFixed(2).replace('.', ',')} ${SUFFIXES[exp]}`;
}

/** Saniyeyi "2 sa 5 dk" gibi kısa metne çevirir. */
export function formatDuration(seconds: number): string {
  const s = Math.floor(seconds);
  if (s < 60) return `${s} sn`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} dk`;
  const h = Math.floor(m / 60);
  return `${h} sa ${m % 60} dk`;
}
