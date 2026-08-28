from PIL import Image
import numpy as np, glob, os, json
from scipy import ndimage
CW,CH=560,1120
REF={"headW":116,"cx":280,"top":70}

def chroma(im):
    a=np.array(im.convert("RGB")).astype(np.int16)
    r,g,b=a[...,0],a[...,1],a[...,2]
    key=((g-np.maximum(r,b))>110)&(g>165)
    seed=np.zeros(key.shape,bool); seed[0,:]=seed[-1,:]=True; seed[:,0]=seed[:,-1]=True
    lab,n=ndimage.label(key); hit=set(lab[seed&key][lab[seed&key]>0].tolist())
    bg=np.isin(lab,list(hit)) if hit else np.zeros(key.shape,bool)
    for _ in range(40):
        gr=ndimage.binary_dilation(bg,np.ones((3,3)))
        add=gr&~bg&((g-np.maximum(r,b))>55)&(g>130)
        if not add.any(): break
        bg|=add
    keep=ndimage.binary_closing(~bg,np.ones((3,3)))
    keep=ndimage.binary_fill_holes(keep)
    lab2,n2=ndimage.label(keep)
    if n2:
        sz=ndimage.sum(np.ones_like(lab2),lab2,range(1,n2+1))
        keep=lab2==int(np.argmax(sz))+1
    keep=ndimage.binary_fill_holes(keep)
    keep=keep&~key
    # Refill only genuine anti-aliasing gaps. Small pockets of key green
    # (between an arm and the body, or between the ankles) are NOT gaps — they
    # used to slip back in here and showed as green slivers on the finished art.
    holes=ndimage.binary_fill_holes(keep)&~keep
    lh,nh=ndimage.label(holes)
    if nh:
        for j in range(1,nh+1):
            sel=lh==j
            if sel.sum()<300 and not key[sel].any():
                keep|=sel
    edge=keep&ndimage.binary_dilation(~keep,np.ones((5,5)))
    avg=(r+b)/2
    out=a.astype(np.float32); out[...,1]=np.where(edge&(g>avg+10),avg,g)
    return Image.fromarray(np.dstack([out,np.where(keep,255,0)]).astype(np.uint8),"RGBA")

def head(rgba):
    al=np.array(rgba)[...,3]>40
    rows=np.where(al.any(axis=1))[0]
    if not len(rows): return None
    top=int(rows[0]); band=al[top:top+max(8,int(al.shape[0]*0.14))]
    ws=[]
    for y in range(band.shape[0]):
        xs=np.where(band[y])[0]
        if len(xs): ws.append((int(xs.max()-xs.min()),int((xs.min()+xs.max())//2)))
    if not ws: return None
    return {"top":top,"headW":max(w for w,_ in ws),"cx":int(np.median([c for _,c in ws]))}

def safe(n): return "".join(ch if ch.isalnum() or ch in " -_&" else "_" for ch in n).strip().replace("Caf_U00e9","Cafe")

SETS=[("/home/claude/lvl1/level-1","dress1"),("/home/claude/lvl1/level-2","dress2"),
      ("/home/claude/d3/dress-3","dress3"),("/home/claude/d4/dress-4","dress4")]
for src,key in SETS:
    os.makedirs(f"out/{key}",exist_ok=True)
    for f in sorted(glob.glob(src+"/*")):
        try: im=chroma(Image.open(f))
        except Exception: continue
        m=head(im)
        if not m: continue
        s=REF["headW"]/max(m["headW"],1)
        r=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
        out=Image.new("RGBA",(CW,CH),(0,0,0,0))
        out.alpha_composite(r,(int(round(REF["cx"]-m["cx"]*s)),int(round(REF["top"]-m["top"]*s))))
        out.save(f"out/{key}/{safe(os.path.splitext(os.path.basename(f))[0])}.png")
    print(key, len(glob.glob(f'out/{key}/*.png')))
