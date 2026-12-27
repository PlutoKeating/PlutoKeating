"""Paintings and product screens → site/art/*.webp plus sizes.json.
prepare-images.py <folder of screens> [name=painting.png ...]  A painting's bare paper becomes pure white, so multiply shows the page."""
import json, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
OUT = pathlib.Path(__file__).resolve().parents[2] / 'site' / 'art'
CROPS = {'UltraCode': (1100, 700), 'Jobs': (1000, 640), 'GoGoGo': (900, 760), 'BeenHere': (1000, 680), 'earthOnline': (1100, 480), 'WordToFlush': (560, 700), 'Up2Down': (900, 720), 'Cyberpsychosis': (1100, 640)}

def without_lines(a, size=7):
    """Fill dark strokes thinner than `size` pixels, leaving the larger colour shapes as they are."""
    lum = a.mean(2); closed = ndi.grey_closing(lum, footprint=np.hypot(*np.mgrid[-(size // 2):size // 2 + 1, -(size // 2):size // 2 + 1]) <= size / 2)
    thin = np.clip((ndi.gaussian_filter(closed, .8) - lum - 5) / 12, 0, 1)
    around = np.dstack([ndi.percentile_filter(a[..., c], 75, size=size + 2) for c in range(3)])
    m = ndi.gaussian_filter(thin, .7)[..., None]
    return a * (1 - m) + around * m

screens = pathlib.Path(sys.argv[1])
for name, (w, h) in CROPS.items():
    for lang in ('zh', 'en'):
        im = Image.open(screens / f'{name}-{lang}.png').convert('RGB')
        k = im.width / w; im = im.crop((0, 0, im.width, min(im.height, round(h * k)))); im.thumbnail((1280, 1280), 3)
        im.save(OUT / f'ui-{name.lower()}-{lang}.webp', quality=84, method=6)
for arg in sys.argv[2:]:
    name, path = arg.split('='); a = without_lines(np.asarray(Image.open(path).convert('RGB')).astype(float))
    if name == 'night':  # hangs on dark wallpaper: the bare paper becomes transparent
        bright = np.clip((a.min(2) - 120) / 90, 0, 1); lab, _ = ndi.label(bright > .1)
        outside = np.isin(lab, np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) & (lab > 0)
        paint = ndi.binary_opening(~outside, iterations=2); lab, _ = ndi.label(paint); paint = lab == 1 + np.argmax(np.bincount(lab.ravel())[1:])
        alpha = ndi.gaussian_filter(ndi.binary_erosion(paint, iterations=2).astype(float), 1.2); ys, xs = np.where(alpha > .02)
        im = Image.fromarray(np.dstack([a, alpha * 255]).clip(0, 255).astype('uint8'), 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
        im.save(OUT / 'night.webp', quality=88, method=6); continue
    else:
        lum = a.mean(2); bare = np.median(a[lum > np.percentile(lum, 85)], 0); a = a * (255 / bare) * 1.02
        inked = ndi.binary_opening(a.min(2) < 225, iterations=3); ys, xs = np.where(inked); pad = 46
        a = a[max(ys.min() - pad, 0):ys.max() + pad, max(xs.min() - pad, 0):xs.max() + pad]
        h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]; edge = np.minimum.reduce([x, w - 1 - x, y, h - 1 - y]) / 34
        m = np.clip(edge, 0, 1)[..., None]; m = m * m * (3 - 2 * m); a = a * m + 255 * (1 - m)
    Image.fromarray(a.clip(0, 255).astype('uint8')).save(OUT / f'{name}.webp', quality=86, method=6)
sizes = {f.stem: Image.open(f).size for f in sorted(OUT.glob('*.webp'))}
(OUT / 'sizes.json').write_text(json.dumps(sizes, indent=1) + '\n')
