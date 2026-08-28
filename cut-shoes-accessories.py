from PIL import Image
import numpy as np, glob, os
from scipy import ndimage

def two_tones(lum, sat, ring_only=True):
    """Learn the checker's tones from the image BORDER, which is always
    background. Sampling the whole image let item colours skew the result — on
    one sheet that produced a wrong second tone and the checker survived."""
    if ring_only:
        H, W = lum.shape
        t = max(6, min(H, W)//24)
        mask = np.zeros(lum.shape, bool)
        mask[:t,:] = mask[-t:,:] = True; mask[:,:t] = mask[:,-t:] = True
        g = lum[mask & (sat < 22)]
        if g.size < 300: g = lum[sat < 22]
    else:
        g = lum[sat < 22]
    if g.size < 500: return 255.0, 220.0
    h, e = np.histogram(g, bins=96, range=(30, 255))
    c = (e[:-1] + e[1:]) / 2
    o = np.argsort(-h)
    t1 = c[o[0]]; t2 = None
    for i in o[1:]:
        if abs(c[i] - t1) > 30: t2 = c[i]; break   # tones must be clearly distinct
    return t1, (t2 if t2 is not None else t1 - 35)

def cut_sheet(path):
    """
    Same two-stage keying that fixed the handbags, generalised:

      · These sheets use LIGHT checkers (254/190) and DARK ones (209/81), so the
        background can't be found by "is it bright" — it's "does it match either
        of this sheet's two tones".
      · Border flood first, so an item's interior is never touched.
      · Enclosed pockets (a shoe's arch, the gap in a handle) are then judged by
        whether both tones appear inside — a checkerboard alternates, a solid
        part of an item doesn't.
    """
    a = np.array(Image.open(path).convert("RGB")).astype(int)
    lum = a.mean(axis=2); sat = a.max(axis=2) - a.min(axis=2)
    t1, t2 = two_tones(lum, sat)
    tol = 24
    bgish = (sat < 30) & ((np.abs(lum - t1) < tol) | (np.abs(lum - t2) < tol))

    seed = np.zeros(bgish.shape, bool)
    seed[0,:] = seed[-1,:] = True; seed[:,0] = seed[:,-1] = True
    lab, n = ndimage.label(bgish)
    hit = set(lab[seed & bgish][lab[seed & bgish] > 0].tolist())
    bg = np.isin(lab, list(hit)) if hit else np.zeros(bgish.shape, bool)
    for _ in range(6):
        grown = ndimage.binary_dilation(bg, np.ones((3,3)))
        add = grown & ~bg & (sat < 46) & (
              (np.abs(lum-t1) < tol+16) | (np.abs(lum-t2) < tol+16))
        if not add.any(): break
        bg |= add

    nearA = np.abs(lum - t1) < 18
    nearB = np.abs(lum - t2) < 18
    pockets = bgish & ~bg
    plab, pn = ndimage.label(pockets)
    for i in range(1, pn+1):
        m = plab == i
        if m.sum() < 50: continue
        if nearA[m].mean() > 0.06 and nearB[m].mean() > 0.06:
            bg |= m

    keep = ndimage.binary_opening(~bg, np.ones((3,3)))
    return a, keep

def bands(proj, minrun):
    """Split a projection into runs of content, so the grid is read from the
    sheet rather than assumed — these sheets are 3x3, 3x1 and other shapes."""
    on = proj > 0
    out = []; start = None
    for i, v in enumerate(on):
        if v and start is None: start = i
        elif not v and start is not None:
            if i - start >= minrun: out.append((start, i))
            start = None
    if start is not None and len(on) - start >= minrun: out.append((start, len(on)))
    return out

def export(path, outdir, prefix):
    a, keep = cut_sheet(path)
    H, W = keep.shape
    keep[int(H*0.93):, :] = False                 # footer caption strip
    # Accessory sheets hold many small objects packed close together, so
    # gap-detection merges whole rows into one cell. Those are laid out on a
    # regular grid, so split them by geometry instead; the shoe sheets have
    # clear gaps and are better served by detection.
    is_accessory = "cessory" in os.path.basename(path).lower()
    made = []
    if is_accessory:
        ncols = 3
        cell_w = W // ncols
        nrows = max(1, round((H*0.93) / cell_w))
        rows = [(int(r*H*0.93/nrows), int((r+1)*H*0.93/nrows)) for r in range(nrows)]
    else:
        rows = bands(keep.sum(axis=1), max(20, H//25))
    for ri, (y0, y1) in enumerate(rows):
        band = keep[y0:y1]
        if is_accessory:
            cols = [(c*W//3, (c+1)*W//3) for c in range(3)]
        else:
            cols = bands(band.sum(axis=0), max(20, W//30))
        for ci, (x0, x1) in enumerate(cols):
            sub = band[:, x0:x1].copy()
            lab, n = ndimage.label(sub)
            if n:
                sz = ndimage.sum(np.ones_like(lab), lab, range(1, n+1))
                biggest = sz.max()
                sub = np.isin(lab, [j+1 for j, s in enumerate(sz)
                                    if s >= max(300, biggest*0.10)])
            if sub.sum() < 1800: continue
            rgba = np.dstack([a[y0:y1, x0:x1], np.where(sub, 255, 0)]).astype(np.uint8)
            im = Image.fromarray(rgba, "RGBA"); bb = im.getbbox()
            if not bb: continue
            im = im.crop(bb)
            if im.width < 40 or im.height < 32: continue
            nm = f"{prefix}-r{ri+1}c{ci+1}.png"
            im.save(os.path.join(outdir, nm)); made.append(nm)
    return made

for src, outdir, pre in [("/home/claude/acc_shoes-1/shoes-1/*.jpg", "shoes1", "s1"),
                         ("/home/claude/acc_shoes-2/shoes-2/*.jpg", "shoes2", "s2")]:
    os.system(f"rm -rf {outdir}"); os.makedirs(outdir, exist_ok=True)
    tot = []
    for f in sorted(glob.glob(src)):
        stem = os.path.splitext(os.path.basename(f))[0].replace(" ", "_")
        tot += export(f, outdir, f"{pre}-{stem}")
    print(f"{outdir}: {len(tot)} items")
