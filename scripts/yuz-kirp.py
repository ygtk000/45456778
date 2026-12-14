from PIL import Image, ImageDraw
import glob, os, json, statistics
fs=sorted(glob.glob('src/assets/chibi/*.webp'))
out={}; S=120; sheet=Image.new('RGB',(S*len(fs),S),'white')
for i,f in enumerate(fs):
    im=Image.open(f).convert('RGBA'); a=im.split()[3].load(); w,h=im.size
    top=next(y for y in range(h) if any(a[x,y]>128 for x in range(w)))
    runs=[]
    for y in range(top, top+200):
        best=(0,0,0); s=None
        for x in range(w+1):
            on = x<w and a[x,y]>128
            if on and s is None: s=x
            if not on and s is not None:
                if x-s>best[0]: best=(x-s,s,x)
                s=None
        runs.append((y,)+best)
    cx=statistics.median([(r[2]+r[3])/2 for r in runs[20:150]])
    ws=sorted(r[1] for r in runs[0:170]); hw=ws[int(len(ws)*.85)]
    side=hw*1.3; x0=cx-side/2; y0=top-side*0.07
    k=os.path.basename(f)
    out[k]=[round(x0/w*100,2), round(y0/h*100,2), round(side/w*100,2)]
    c=im.crop((int(x0),int(y0),int(x0+side),int(y0+side))).resize((S,S))
    bg=Image.new('RGBA',(S,S),(240,210,160,255)); bg.alpha_composite(c)
    m=Image.new('L',(S,S),0); ImageDraw.Draw(m).ellipse((0,0,S-1,S-1),fill=255)
    sheet.paste(bg.convert('RGB'),(i*S,0),m)
sheet.save('/tmp/yuzler.png')
print(json.dumps(out,indent=0))
