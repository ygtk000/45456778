# Müzik ve efekt üretimi

Bölüm ve işletme müzikleri ile bütün ses efektleri bu klasördeki Python koduyla üretilir. Hazır kayıt ya da dış servis kullanılmaz. Gerekenler: Python 3, numpy, ffmpeg.

```bash
cd tools/muzik
python3 prolog.py              # 8 bölüm müziği (ya da: python3 prolog.py lise yok)
python3 isletme.py kantin      # tek işletme
python3 efekt.py               # 16 efekt
CIKTI=/tmp/deneme DENETIM=1 python3 isletme.py kantin   # taslak: oyuna dokunmaz, ek denetim yazar
```

- `enstruman.py`: enstrümanlar ve davullar.
- `parca.py`: nota yazımı, kusursuz döngü, miks, MP3 çıktısı ve ölçüm raporu.
- Çıktı: `src/assets/ses/muzik-bolum-<id>.mp3`, `muzik-isletme-<id>.mp3`, `sfx-<ad>.wav`.
- MP3'leri sonradan kesme ya da birleştirme: oyun kesin döngü sınırını dosyanın LAME başlığından okur.
- Bir ezgi fazla öne çıkıyorsa ilgili `cal(...)` satırındaki `duzey` düşürülür.
