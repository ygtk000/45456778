import sys, numpy as np
from PIL import Image, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
r,g,b = im[...,0],im[...,1],im[...,2]
# magenta-ness: R and B high, G low
m = np.minimum(r,b) - g            # ~255 on pure magenta, <=0 on most subjects
a = 1 - np.clip((m - 60) / (160 - 60), 0, 1)   # soft ramp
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
bbox = img.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox()
img = img.crop(bbox)
# pad to square, bottom-aligned, then 512
w,h = img.size; S=max(w,h)+20
sq = Image.new('RGBA',(S,S),(0,0,0,0)); sq.paste(img,((S-w)//2,S-h-10),img)
sq.resize((512,512),Image.LANCZOS).save(dst, optimize=True)
