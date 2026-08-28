from PIL import Image
import numpy as np, glob, os
from scipy import ndimage

def two_tones(lum, sat):
    H,W = lum.shape
    t = max(6, min(H,W)//24)
    ring = np.zeros(lum.shape, bool)
    ring[:t,:]=ring[-t:,:]=True; ring[:,:t]=ring[:,-t:]=True
    g = lum[ring & (sat < 22)]
    if g.size < 300: g = lum[sat < 22]
    h,e = np.histogram(g, bins=96, range=(30,255))
    c = (e[:-1]+e[1:])/2; o = np.argsort(-h)
    t1 = c[o[0]]; t2 = None
    for i in o[1:]:
        if abs(c[i]-t1) > 28: t2 = c[i]; break
    return t1, (t2 if t2 is not None else t1-40)

def key_sheet(path):
    a = np.array(Image.open(path).convert("RGB")).astype(int)
    lum = a.mean(axis=2); sat = a.max(axis=2)-a.min(axis=2)
    t1,t2 = two_tones(lum, sat)
    tol = 24
    bgish = (sat < 30) & ((np.abs(lum-t1) < tol) | (np.abs(lum-t2) < tol))
    seed = np.zeros(bgish.shape, bool)
    seed[0,:]=seed[-1,:]=True; seed[:,0]=seed[:,-1]=True
    lab,n = ndimage.label(bgish)
    hit = set(lab[seed & bgish][lab[seed & bgish] > 0].tolist())
    bg = np.isin(lab, list(hit)) if hit else np.zeros(bgish.shape, bool)
    for _ in range(6):
        gr = ndimage.binary_dilation(bg, np.ones((3,3)))
        add = gr & ~bg & (sat < 46) & ((np.abs(lum-t1) < tol+16)|(np.abs(lum-t2) < tol+16))
        if not add.any(): break
        bg |= add
    nA = np.abs(lum-t1) < 18; nB = np.abs(lum-t2) < 18
    pk = bgish & ~bg
    pl,pn = ndimage.label(pk)
    for i in range(1,pn+1):
        m = pl==i
        if m.sum() < 50: continue
        if nA[m].mean() > 0.06 and nB[m].mean() > 0.06: bg |= m
    keep = ndimage.binary_opening(~bg, np.ones((3,3)))
    return a, keep

def export_objects(path, outdir, prefix, join=13, minpx=700):
    """
    Extract by OBJECT, not by grid cell.

    Splitting these sheets on a fixed 3x3 grid sliced through anything that
    straddled a grid line — that is why so many items came out cut off. Finding
    connected objects instead means a cut can never fall through an item. The
    mask is dilated first so parts of one object that merely sit close (a watch
    and its strap, a bottle and its cap) are kept as one item.
    """
    a, keep = key_sheet(path)
    H, W = keep.shape
    keep[int(H*0.93):, :] = False                  # footer caption strip
    # The sheet prints hairline separators between cells. They survive keying,
    # and because they run the full width they BRIDGE unrelated items together
    # and leave dashed-line artifacts hanging off the crops. Opening removes
    # anything thinner than ~5px (lines) while leaving real objects; grouping is
    # then done on those thick cores and each object is grown back out to its
    # true outline, so thin straps and chains are not lost.
    core = ndimage.binary_opening(keep, np.ones((5,5)))
    joined = ndimage.binary_dilation(core, np.ones((join, join)))
    lab, n = ndimage.label(joined)
    os.makedirs(outdir, exist_ok=True)
    made = 0
    for i in range(1, n+1):
        seed_i = (lab == i) & core
        if not seed_i.any(): continue
        m = ndimage.binary_propagation(seed_i, mask=keep)   # regrow full outline
        if m.sum() < minpx: continue
        ys, xs = np.where(m)
        if (ys.max()-ys.min()) < 26 or (xs.max()-xs.min()) < 26: continue
        rgba = np.dstack([a, np.where(m, 255, 0)]).astype(np.uint8)
        im = Image.fromarray(rgba, "RGBA").crop((xs.min(), ys.min(), xs.max()+1, ys.max()+1))
        im.save(f"{outdir}/{prefix}-{i}.png"); made += 1
    return made

for src, outdir, pre in [("/home/claude/acc_shoes-1/shoes-1/*.jpg","obj_shoes1","s1"),
                         ("/home/claude/acc_shoes-2/shoes-2/*.jpg","obj_shoes2","s2"),
                         ("/home/claude/acc_handbags/handbags/*.jpg","obj_bags","bag")]:
    os.system(f"rm -rf {outdir}")
    tot=0
    for f in sorted(glob.glob(src)):
        stem = os.path.splitext(os.path.basename(f))[0].replace(" ","_")
        tot += export_objects(f, outdir, f"{pre}-{stem}")
    print(f"{outdir}: {tot} objects")
