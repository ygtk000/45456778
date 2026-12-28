/**
 * MP3 döngüsünün kesin sınırı. Kodlayıcının başa ve sona eklediği dolgunun uzunluğu dosyanın ilk karesindeki
 * Xing/Info (LAME) etiketinde yazar. Dolguyu atmayan çözücülerde dolgu tam sessiz değildir (tam düzeyde başlayan
 * parçanın ön yankısı sızar), bu yüzden sessizlik aramak yetmez: ek yerinde 30 ms kadar boşluk kalır.
 */
export interface Mp3Bilgi {
  /** Dosyanın örnekleme hızı. */
  hiz: number;
  /** Etiket karesi dışındaki bütün karelerin örnek sayısı (dolgular dahil). */
  toplam: number;
  gecikme: number;
  dolgu: number;
}

const HIZLAR = [44100, 48000, 32000];
/** Çözücünün kendi gecikmesi (örnek); etikette yazan kodlayıcı gecikmesine eklenir. */
const COZUCU_GECIKMESI = 529;
/** Yeniden örnekleme yuvarlaması için pay (örnek). */
const PAY = 64;

/** Etiketi okur; MP3 değilse ya da etiket yoksa null. */
export function mp3Bilgi(ham: ArrayBuffer): Mp3Bilgi | null {
  if (!(ham instanceof ArrayBuffer) || ham.byteLength < 10) return null;
  const v = new DataView(ham);
  const yazi = (p: number, n: number) => String.fromCharCode(...new Uint8Array(ham, p, n));
  let p = 0;
  if (yazi(0, 3) === 'ID3') p = 10 + ((v.getUint8(6) << 21) | (v.getUint8(7) << 14) | (v.getUint8(8) << 7) | v.getUint8(9));
  if (p + 200 > ham.byteLength) return null;
  const surum = (v.getUint8(p + 1) >> 3) & 3; // 3: MPEG1, 2: MPEG2, 0: MPEG2.5
  const katman = (v.getUint8(p + 1) >> 1) & 3; // 1: Layer III
  const hizNo = (v.getUint8(p + 2) >> 2) & 3;
  if (v.getUint8(p) !== 0xff || v.getUint8(p + 1) < 0xe0 || surum === 1 || katman !== 1 || hizNo === 3) return null;
  const mono = v.getUint8(p + 3) >> 6 === 3;
  let e = p + 4 + (surum === 3 ? (mono ? 17 : 32) : mono ? 9 : 17);
  if (!['Xing', 'Info'].includes(yazi(e, 4))) return null;
  const bayrak = v.getUint32(e + 4);
  if (!(bayrak & 1)) return null;
  const kare = v.getUint32(e + 8);
  e += 12 + (bayrak & 2 ? 4 : 0) + (bayrak & 4 ? 100 : 0) + (bayrak & 8 ? 4 : 0);
  if (e + 24 > ham.byteLength) return null;
  const gecikme = (v.getUint8(e + 21) << 4) | (v.getUint8(e + 22) >> 4);
  const dolgu = ((v.getUint8(e + 22) & 15) << 8) | v.getUint8(e + 23);
  if (!gecikme && !dolgu) return null;
  return { hiz: HIZLAR[hizNo] / (surum === 3 ? 1 : surum === 2 ? 2 : 4), toplam: kare * (surum === 3 ? 1152 : 576), gecikme, dolgu };
}

/** Çözülmüş `sure` saniyelik tamponda asıl müziğin [başı, sonu] (sn). Uzunluk bilinen bir duruma uymuyorsa null. */
export function mp3Sinir(b: Mp3Bilgi, sure: number): [number, number] | null {
  const n = sure * b.hiz;
  const asil = b.toplam - b.gecikme - b.dolgu;
  if (asil <= 0) return null;
  // Çözücü dolguyu atmış.
  if (Math.abs(n - asil) <= PAY) return [0, Math.min(asil / b.hiz, sure)];
  // Dolgu duruyor; bazı çözücüler etiket karesini de sessiz bir kare olarak çözer.
  for (const fazla of [0, b.hiz >= 32000 ? 1152 : 576]) {
    if (Math.abs(n - b.toplam - fazla) > PAY) continue;
    const bas = fazla + b.gecikme + COZUCU_GECIKMESI;
    return [bas / b.hiz, Math.min((bas + asil) / b.hiz, sure)];
  }
  return null;
}
