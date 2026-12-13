#!/usr/bin/env python3
# Kullanım: chibi-arkaplan-sil.py <girdi> <çıktı.webp|.png> [sahne]
# Magenta (#FF00FF) arka planı siler. Varsayılan: kırpar, 512x512 kare. 'sahne': kırpmaz, 1000x1000.
# 'kare': 'sahne' gibi kırpmaz ama pembe nesneleri (silgi, roket ucu) korumak için ek pembe silme yapmaz.
import sys, numpy as np
from PIL import Image, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
# 'sahne': kırpmadan, kare çerçeveyi koruyarak 1000x1000 kaydeder (tıklama bölgeleri yüzde olarak sabit kalsın).
kip = sys.argv[3] if len(sys.argv) > 3 else ''
tam = kip in ('sahne', 'kare')
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
r,g,b = im[...,0],im[...,1],im[...,2]
# magenta-ness: R and B high, G low
m = np.minimum(r,b) - g            # ~255 on pure magenta, <=0 on most subjects
a = 1 - np.clip((m - 60) / (160 - 60), 0, 1)   # soft ramp
if kip == 'sahne':
    # Sahnelerde lamba ışığı gibi yarı saydam parıltılar magentaya karışır; onları tamamen sil.
    a = 1 - np.clip((m - 30) / 70, 0, 1)
    pembe = (r > g + 20) & (b > g + 10)
    a = np.where(pembe, np.minimum(a, 1 - np.clip((b - g - 10) / 40, 0, 1)), a)
# keep only connected-from-border background: flood via simple mask erosion handled by ramp
alpha = Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
a = np.asarray(alpha).astype(np.float32)/255
# despill: clamp R,B toward G on semi-transparent / edge pixels
spill = np.clip(np.minimum(r,b) - g, 0, None)
lim = np.maximum(g, (r+b)/2 - spill*0.6)
r2 = np.where(spill>20, np.minimum(r, lim+ (r-lim)*0.3), r)
b2 = np.where(spill>20, np.minimum(b, lim+ (b-lim)*0.3), b)
out = np.dstack([r2,g,b2,a*255]).clip(0,255).astype(np.uint8)
img = Image.fromarray(out,'RGBA')
if tam:
    img.resize((1000, 1000), Image.LANCZOS).save(dst, quality=88, method=6) if dst.endswith('.webp') else img.resize((1000, 1000), Image.LANCZOS).save(dst, optimize=True)
    sys.exit(0)
bbox = img.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
img = img.crop(bbox)
# pad to square, bottom-aligned, then 512
w,h = img.size; S=max(w,h)+20
sq = Image.new('RGBA',(S,S),(0,0,0,0)); sq.paste(img,((S-w)//2,S-h-10),img)
out = sq.resize((512,512),Image.LANCZOS)
out.save(dst, quality=88, method=6) if dst.endswith('.webp') else out.save(dst, optimize=True)
