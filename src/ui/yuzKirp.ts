/**
 * Sprite başına yuvarlak yüz kırpımı: [sol %, üst %, kenar %] (görselin genişliğine oranla).
 * scripts/yuz-kirp.py ile kafanın alfa profilinden hesaplanır; her evrede baş dairenin ortasına oturur.
 */
export const YUZ_KIRP: Record<string, [number, number, number]> = {
  'chibi-0-eskisehir.webp': [21.48, -2.72, 58.4],
  'chibi-1-lise.webp': [23.95, -3.43, 57.38],
  'chibi-2-odtu.webp': [25.37, -3.75, 61.95],
  'chibi-3-newcastle.webp': [26.18, -3.38, 56.62],
  'chibi-4-docentlik.webp': [28.3, -3.4, 56.88],
  'chibi-5-sabanci.webp': [23.91, -3.4, 56.88],
  'chibi-6-yok.webp': [26.35, -3.2, 56.88],
  'chibi-7-tubitak.webp': [26.74, -3.4, 56.88],
  'chibi-8-gururlu.webp': [27.3, -3.29, 55.35],
  'chibi-8-mutlu.webp': [27.81, -3.4, 56.88],
  'chibi-8-sasirmis.webp': [22.67, -3.38, 56.62],
  'chibi-8-yorgun.webp': [27.13, -3.4, 56.88],
  'nurten.webp': [17.34, -4.0, 65.51],
  // Tanıdıklar (hikâye kartındaki konuşan şeridi).
  'tanidik-cocukluk-cocuk.webp': [23.66, -2.74, 53.07],
  'tanidik-cocukluk-genc.webp': [28.23, -2.52, 49.99],
  'tanidik-labArkadasi-genc.webp': [29.26, -2.35, 50.27],
  'tanidik-burokrat.webp': [28.52, -1.76, 48.32],
  'tanidik-cocukluk.webp': [23.25, -1.54, 48.04],
  'tanidik-danisman.webp': [25.52, -2.05, 55.02],
  'tanidik-gencArastirmaci.webp': [27.38, -2.1, 53.06],
  'tanidik-labArkadasi.webp': [28.62, -1.68, 50.0],
  'tanidik-mutevelli.webp': [20.11, -1.69, 47.48],
  'tanidik-ogretmen.webp': [30.25, -1.79, 48.87],
  'tanidik-rakip.webp': [22.17, -1.87, 50.0],
};

/** Kırpımı img stiline çevirir. Görsel kare kabul edilir. */
export function yuzStili(url: string): Record<string, string> | undefined {
  // En uzun eşleşen anahtar: "tanidik-cocukluk" ile "tanidik-cocukluk-cocuk" karışmasın.
  const ad = Object.keys(YUZ_KIRP)
    .filter((k) => url.includes(k.replace('.webp', '')))
    .sort((a, b) => b.length - a.length)[0];
  if (!ad) return undefined;
  const [x, y, s] = YUZ_KIRP[ad];
  const k = 100 / s;
  return { width: `${k * 100}%`, height: `${k * 100}%`, left: `${-x * k}%`, top: `${-y * k}%` };
}
