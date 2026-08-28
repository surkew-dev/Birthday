from PIL import Image
import numpy as np
from scipy import ndimage
import glob, os, json

OUT = "/home/claude/reg2/out"
CANVAS_W, CANVAS_H = 560, 1120

def chroma(im):
    """
    Remove the chroma-key background WITHOUT eating green clothing.

    The previous rule ("green channel dominates") also matched green fabric —
    a green dress measures G-max(R,B) = 39, and it was being deleted. The
    backdrop is near-pure key green and measures 239, so testing for that
    extreme separation is safe with a very wide margin. Connectivity from the
    image border is used as well, so nothing enclosed by her silhouette can be
    removed even if it were green.
    """
    a = np.array(im.convert("RGB")).astype(np.int16)
    r, g, b = a[...,0], a[...,1], a[...,2]
    dom = g - np.maximum(r, b)
    key = (dom > 110) & (g > 165)

    # only background REACHABLE FROM THE EDGE is removed
    seed = np.zeros(key.shape, bool)
    seed[0,:] = seed[-1,:] = True; seed[:,0] = seed[:,-1] = True
    lab, n = ndimage.label(key)
    hit = set(lab[seed & key][lab[seed & key] > 0].tolist())
    bg = np.isin(lab, list(hit)) if hit else np.zeros(key.shape, bool)

    # grow into the soft anti-aliased fringe, still only where it's key-green
    for _ in range(40):
        grown = ndimage.binary_dilation(bg, np.ones((3,3)))
        add = grown & ~bg & (dom > 55) & (g > 130)
        if not add.any(): break
        bg |= add

    keep = ~bg
    keep = ndimage.binary_closing(keep, np.ones((3,3)))
    keep = ndimage.binary_fill_holes(keep)
    lab2, n2 = ndimage.label(keep)
    if n2:
        sizes = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2+1))
        keep = lab2 == int(np.argmax(sizes)) + 1
    keep = ndimage.binary_fill_holes(keep)

    # Filling holes also restores the key-green trapped between her arm and
    # body. Cut those back out, then re-fill only tiny gaps (anti-aliasing).
    keep = keep & ~key
    holes = ndimage.binary_fill_holes(keep) & ~keep
    lh, nh = ndimage.label(holes)
    if nh:
        sz = ndimage.sum(np.ones_like(lh), lh, range(1, nh+1))
        for j, area in enumerate(sz, start=1):
            if area < 300:
                keep |= (lh == j)

    # de-spill the fringe: pull leftover green back toward the red/blue average
    edge = keep & ndimage.binary_dilation(~keep, np.ones((5,5)))
    avg = (r + b) / 2
    spill = edge & (g > avg + 10)
    out = a.astype(np.float32)
    out[...,1] = np.where(spill, avg, g)
    rgba = np.dstack([out, np.where(keep, 255, 0)]).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")

def head_metrics(rgba):
    al = np.array(rgba)[...,3] > 40
    rows = np.where(al.any(axis=1))[0]
    if not len(rows): return None
    top = int(rows[0])
    band = al[top: top + max(8, int(al.shape[0]*0.14))]
    ws = []
    for y in range(band.shape[0]):
        xs = np.where(band[y])[0]
        if len(xs): ws.append((int(xs.max()-xs.min()), int((xs.min()+xs.max())//2)))
    if not ws: return None
    return {"top": top, "headW": max(w for w,_ in ws), "cx": int(np.median([c for _,c in ws]))}

REF = {"headW": 116, "cx": CANVAS_W//2, "top": 70}

def register(rgba, m):
    s = REF["headW"]/max(m["headW"],1)
    r = rgba.resize((max(1,int(rgba.width*s)), max(1,int(rgba.height*s))), Image.LANCZOS)
    out = Image.new("RGBA",(CANVAS_W,CANVAS_H),(0,0,0,0))
    out.alpha_composite(r, (int(round(REF["cx"]-m["cx"]*s)), int(round(REF["top"]-m["top"]*s))))
    return out

def safe(n):
    return "".join(ch if ch.isalnum() or ch in " -_&" else "_" for ch in n).strip()

os.makedirs(OUT, exist_ok=True)
manifest = {"dress1": [], "dress2": [], "hair": []}
for folder, key in [("level-1","dress1"), ("level-2","dress2")]:
    os.makedirs(f"{OUT}/{key}", exist_ok=True)
    for f in sorted(glob.glob(f"/home/claude/lvl1/{folder}/*.jpg")):
        im = chroma(Image.open(f)); m = head_metrics(im)
        if not m: print("  no head:", f); continue
        name = safe(os.path.splitext(os.path.basename(f))[0]).replace("Caf_U00e9","Cafe")
        register(im, m).save(f"{OUT}/{key}/{name}.png")
        manifest[key].append(name)

# hair shares level-1's canvas, so reuse that exact transform
l1 = chroma(Image.open("/home/claude/lvl1/level-1/Velvet Emerald.jpg")); lm = head_metrics(l1)
s = REF["headW"]/lm["headW"]; dx = REF["cx"]-lm["cx"]*s; dy = REF["top"]-lm["top"]*s
os.makedirs(f"{OUT}/hair", exist_ok=True)
for f in sorted(glob.glob("/home/claude/lvl1/hairs/*.jpg")):
    im = chroma(Image.open(f))
    r = im.resize((max(1,int(im.width*s)), max(1,int(im.height*s))), Image.LANCZOS)
    out = Image.new("RGBA",(CANVAS_W,CANVAS_H),(0,0,0,0))
    out.alpha_composite(r,(int(round(dx)), int(round(dy))))
    name = safe(os.path.splitext(os.path.basename(f))[0])
    out.save(f"{OUT}/hair/{name}.png")
    manifest["hair"].append(name)

json.dump(manifest, open(f"{OUT}/manifest.json","w"), indent=1)
print("dress1", len(manifest["dress1"]), "| dress2", len(manifest["dress2"]), "| hair", len(manifest["hair"]))
