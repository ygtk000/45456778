# Tanıtım filmi

Film koddan üretilir: oyunun kendi çizimleri, müziği, efektleri ve gerçek oyun görüntüleri. 58 saniye, 60 kare/sn; yatay (1920×1080) ve dikey (1080×1920).

```sh
C=/tmp/film; mkdir -p $C
npx vite build --outDir $C/oyun && python3 -m http.server 8123 -d $C/oyun &   # oyun
node tools/tanitim/klip.cjs http://localhost:8123/ $C/klip                    # oyun görüntüleri
node tools/tanitim/sunucu.cjs $C/klip 8124 &                                  # film sayfası
node tools/tanitim/cek.cjs http://localhost:8124/ $C/kare yatay kare 5,17,40  # deneme kareleri
node tools/tanitim/cek.cjs http://localhost:8124/ $C/cikti yatay film 60      # sessiz film
python3 tools/tanitim/ses.py $C/ses.wav                                       # ses
ffmpeg -i $C/cikti/yatay-sessiz.mp4 -i $C/ses.wav -c:v copy -c:a aac -b:a 256k -shortest $C/film.mp4
```

- Zamanlar vuruş sayısıdır (müzik 115 vuruş/dk). `film.html` ve `ses.py` aynı sayıları kullanır; birini değiştirirsen ötekini de değiştir.
- Filmdeki sayılar (143 yükseltme, 31 rozet, 9 mini oyun, 8 son) elle yazılıdır; oyun büyürse güncelle.
- `kayit.json` çekimde kullanılan örnek kayıttır.

## Ana ekrana ekleme filmleri (iPhone, Android)

`yukle.html` telefon ekranlarını elle çizer; adımlar Aralık 2026'da Apple ve Google yardım sayfalarından doğrulandı (iOS 27 Safari, Android Chrome). Menüler değişirse `ADIM` listesini ve ekranları güncelle.

```sh
# oyun sunucusu 8123'te açıkken; dört görüntü: ios (797), android (814), chrome (758), safari (713)
YUK=797 SN=3 node tools/tanitim/klip.cjs http://localhost:8123/ $C/k-ios imza && mv $C/k-ios/imza $C/yklip/ios   # ötekiler de böyle
node tools/tanitim/sunucu.cjs $C/yklip 8124 &
TELEFON=ios node tools/tanitim/cek.cjs http://localhost:8124/yukle $C/ios dikey film 60      # ya da TELEFON=android
python3 tools/tanitim/yukle-ses.py $C/ios/zaman.json $C/ios/ses.wav
```
