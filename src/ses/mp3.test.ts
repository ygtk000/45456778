import { describe, expect, it } from 'vitest';
import { mp3Bilgi, mp3Sinir } from './mp3';

/** MPEG1 Layer III, 44,1 kHz stereo ilk kare: Info etiketi, 308 kare, gecikme 576, dolgu 1440. */
function baslik(id3 = 0): ArrayBuffer {
  const d = new Uint8Array(id3 + 417);
  if (id3) d.set([0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, id3 - 10]);
  d.set([0xff, 0xfb, 0x90, 0x00], id3);
  const e = id3 + 36;
  d.set([0x49, 0x6e, 0x66, 0x6f, 0, 0, 0, 15, 0, 0, 308 >> 8, 308 & 255], e);
  const lame = e + 12 + 4 + 100 + 4;
  d.set([576 >> 4, ((576 & 15) << 4) | (1440 >> 8), 1440 & 255], lame + 21);
  return d.buffer;
}

describe('MP3 döngü sınırı', () => {
  it('etiketten hız, uzunluk ve dolguyu okur (ID3 olsa da)', () => {
    const b = { hiz: 44100, toplam: 308 * 1152, gecikme: 576, dolgu: 1440 };
    expect(mp3Bilgi(baslik())).toEqual(b);
    expect(mp3Bilgi(baslik(45))).toEqual(b);
  });

  it('MP3 olmayan ya da etiketsiz dosyada null', () => {
    expect(mp3Bilgi(new ArrayBuffer(8))).toBeNull();
    expect(mp3Bilgi(new ArrayBuffer(500))).toBeNull();
  });

  it('dolgu atılmışsa bütün tampon, atılmamışsa yalnız asıl müzik döner', () => {
    const b = mp3Bilgi(baslik())!;
    const asil = 352800;
    const ornek = (s: [number, number] | null) => s!.map((x) => Math.round(x * 44100));
    expect(ornek(mp3Sinir(b, asil / 44100))).toEqual([0, asil]);
    expect(ornek(mp3Sinir(b, 354816 / 44100))).toEqual([1105, 1105 + asil]);
    expect(ornek(mp3Sinir(b, (354816 + 1152) / 44100))).toEqual([2257, 2257 + asil]);
    expect(mp3Sinir(b, 5)).toBeNull();
  });
});
