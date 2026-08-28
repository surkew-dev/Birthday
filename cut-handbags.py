from PIL import Image
import numpy as np, glob, os
from scipy import ndimage

def two_tones(lum, sat):
    """The checker's two greys. They must be picked with a minimum separation —
    taking the top two histogram bins returned two neighbouring bins of the SAME
    tone on some sheets, so the second tone was never found and those sheets
    weren't keyed at all."""
    g = lum[sat < 22]
    if g.size < 500: return 255.0, 220.0
    h, e = np.histogram(g, bins=96, range=(120, 255))
    centres = (e[:-1] + e[1:]) / 2
    order = np.argsort(-h)
    t1 = centres[order[0]]
    t2 = None
    for i in order[1:]:
        if abs(centres[i] - t1) > 15:
            t2 = centres[i]; break
    return (t1, t2 if t2 is not None else t1 - 35)

def cut_sheet(path):
    """
    Border flood first, then judge only the ENCLOSED light regions.

    Doing it the other way round was the mistake: testing every light pixel for
    "both checker tones nearby" ate the white box bags, because near their edges
    the sampling window reached the real checker outside and saw both tones. A
    border flood can never touch a bag's interior, so it is safe as the primary
    step; the alternation test is then only needed for pockets the flood can't
    reach, like the gap under a handle.
    """
    a = np.array(Image.open(path).convert("RGB")).astype(int)
    lum = a.mean(axis=2); sat = a.max(axis=2) - a.min(axis=2)
    tA, tB = two_tones(lum, sat)
    lo, hi = min(tA, tB), max(tA, tB)
    light = (sat < 30) & (lum > lo - 24)

    seed = np.zeros(light.shape, bool)
    seed[0,:] = seed[-1,:] = True; seed[:,0] = seed[:,-1] = True
    lab, n = ndimage.label(light)
    hit = set(lab[seed & light][lab[seed & light] > 0].tolist())
    bg = np.isin(lab, list(hit)) if hit else np.zeros(light.shape, bool)
    for _ in range(6):
        grown = ndimage.binary_dilation(bg, np.ones((3,3)))
        add = grown & ~bg & (sat < 45) & (lum > lo - 42)
        if not add.any(): break
        bg |= add

    # enclosed light pockets: checker if BOTH tones occur inside them
    nearA = np.abs(lum - hi) < 18
    nearB = np.abs(lum - lo) < 18
    pockets = light & ~bg
    plab, pn = ndimage.label(pockets)
    for i in range(1, pn+1):
        m = plab == i
        if m.sum() < 60: continue
        fa = nearA[m].mean(); fb = nearB[m].mean()
        if fa > 0.06 and fb > 0.06:      # alternating -> checkerboard
            bg |= m

    keep = ndimage.binary_opening(~bg, np.ones((3,3)))
    return a, keep

def drop_captions(sub):
    """Keep the bag and anything substantial attached to it, drop the rest.

    Shape-based caption filtering failed: the printed names break into separate
    letter blobs, and a single letter is neither wide nor flat, so it slipped
    through. Keeping only the largest component plus anything at least 12% of
    its size removes captions outright while preserving detached straps and
    chains, which are always sizeable."""
    lab, n = ndimage.label(sub)
    if not n: return sub
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n+1))
    biggest = sizes.max()
    keep_ids = [i+1 for i, s in enumerate(sizes) if s >= max(400, biggest*0.12)]
    return np.isin(lab, keep_ids)

os.makedirs("out5", exist_ok=True); os.system("rm -f out5/*.png")
made=[]
for f in sorted(glob.glob("/home/claude/acc_handbags/handbags/*.jpg")):
    a, keep = cut_sheet(f)
    H,W = keep.shape
    keep[int(H*0.925):, :] = False        # sheet footer caption strip
    rowH = int(H*0.925)//3
    stem = os.path.splitext(os.path.basename(f))[0]
    for r in range(3):
        for c in range(3):
            y0,y1 = r*rowH,(r+1)*rowH; x0,x1 = c*W//3,(c+1)*W//3
            sub = drop_captions(keep[y0:y1, x0:x1].copy())
            if sub.sum() < 2500: continue
            rgba = np.dstack([a[y0:y1,x0:x1], np.where(sub,255,0)]).astype(np.uint8)
            im = Image.fromarray(rgba,"RGBA"); bb=im.getbbox()
            if not bb: continue
            im = im.crop(bb)
            if im.width<50 or im.height<50: continue
            nm=f"{stem}-{r*3+c+1}.png"; im.save(f"out5/{nm}"); made.append(nm)
print("extracted", len(made))
