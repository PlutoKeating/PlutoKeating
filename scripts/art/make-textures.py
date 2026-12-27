"""Seamless materials for design-system/textures. Grain follows a 1/f spectrum, as natural
surfaces do. Wallpapers are laid from hand-painted sprigs: make-textures.py <folder with pk-sprig-*.png>"""
import sys, pathlib
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT = pathlib.Path(__file__).resolve().parents[2] / 'design-system' / 'textures'
OUT.mkdir(parents=True, exist_ok=True)

def noise(h, w, beta, seed, stretch=1.0):
    r = np.random.default_rng(seed)
    y = np.fft.fftfreq(h)[:, None] * h
    x = np.fft.fftfreq(w)[None] * w * stretch
    k = np.hypot(x, y); k[0, 0] = 1
    f = np.fft.fft2(r.normal(size=(h, w))) / k ** beta; f[0, 0] = 0
    n = np.fft.ifft2(f).real
    return n / n.std()

def rgb(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def save(name, a, q=86): Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(OUT / f'{name}.webp', quality=q, method=6)

def paper(h, w, colour, amp, seed=3):
    g = noise(h, w, .9, seed + 2); relief = np.roll(g, 1, 0) - np.roll(g, -1, 1); relief /= relief.std()
    n = .33 * noise(h, w, .45, seed) + .3 * noise(h, w, 1.25, seed + 1) + .75 * relief
    return rgb(colour)[None, None] * (1 + amp * n)[..., None]

def sprigs(folder):
    out = []
    for path in sorted(pathlib.Path(folder).glob('pk-sprig-*.png')):
        a = np.asarray(Image.open(path).convert('RGB')).astype(float) / 255
        d = ndi.gaussian_filter(np.abs(a - np.median(a.reshape(-1, 3), 0)).max(2), .6)
        m = np.clip((d - .07) / .13, 0, 1)
        lab, _ = ndi.label(ndi.binary_dilation(m > .3, iterations=7))
        for i, s in enumerate(ndi.find_objects(lab), 1):
            al = m[s] * (lab[s] == i)
            if al.sum() > 6000: out.append(np.dstack([a[s], al]))
    return out

# Half-drop repeat, the way old wallpaper is printed: (sprig, x, y, size, turn)
PLACES = [(0, .2, .17, 230, 8), (1, .7, .12, 210, -14), (2, .72, .45, 200, -4), (3, .23, .5, 200, 10), (4, .22, .84, 225, -10),
          (5, .72, .78, 200, 6), (6, .47, .31, 130, 24), (7, .48, .64, 130, -28), (3, .97, .93, 110, 16), (1, .97, .3, 135, -20),
          (2, .45, .97, 125, 60), (6, .95, .62, 120, -12)]
GHOSTS = [(0, .46, .24, 480, -52), (4, .95, .62, 460, 40), (1, .4, .8, 470, 140)]

def wall(name, ground, tint, art, strength, amp, colour=0.0, size=920):
    im = paper(size, size, ground, amp); t = rgb(tint)
    for i, x, y, px, turn, power in [(*g, strength * .28) for g in GHOSTS] + [(*p, strength) for p in PLACES]:
        s = art[i % len(art)]; p = Image.fromarray((s * 255).astype('uint8'), 'RGBA'); p.thumbnail((px, px))
        q = np.asarray(p.rotate(turn, 3, expand=True)).astype(float) / 255
        al = q[..., 3:] * power; lum = q[..., :3].mean(2, keepdims=True); v = lum - (lum * q[..., 3:]).sum() / q[..., 3].sum()
        col = np.clip(t * (1 + .75 * v), 0, 1) * (1 - colour) + q[..., :3] * colour
        for dy in (-size, 0, size):
            for dx in (-size, 0, size):
                X, Y = int(x * size - q.shape[1] / 2 + dx), int(y * size - q.shape[0] / 2 + dy)
                x0, y0, x1, y1 = max(X, 0), max(Y, 0), min(X + q.shape[1], size), min(Y + q.shape[0], size)
                if x1 <= x0 or y1 <= y0: continue
                A = al[y0 - Y:y1 - Y, x0 - X:x1 - X]
                im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - A) + col[y0 - Y:y1 - Y, x0 - X:x1 - X] * A
    save(name, im)

save('paper', paper(600, 600, '#f6f0e2', .02))
grain = noise(700, 1400, 1.0, 11, 14) * .11 + noise(700, 1400, .5, 12, 40) * .06 + noise(700, 1400, 1.3, 13) * .06
save('wood', np.repeat((.5 + grain)[..., None], 3, 2), 80)
y, x = np.mgrid[0:520, 0:520]
weave = np.sin(x * np.pi / 2) * .05 + np.sin(y * np.pi / 2) * .05
cloth = .5 + weave * (1 + .5 * noise(520, 520, .6, 21)) + noise(520, 520, .8, 22) * .05 + noise(520, 520, 1.4, 23) * .045
save('cloth', np.repeat(cloth[..., None], 3, 2), 78)
if len(sys.argv) > 1:
    art = sprigs(sys.argv[1]); print(len(art), 'sprigs')
    wall('wall-sea', '#dfe5d6', '#8fab9a', art, .42, .02, .12)
    wall('wall-straw', '#ecdfbd', '#cfa868', art, .3, .02, .12)
    wall('wall-night', '#1d2344', '#46508a', art, .6, .06)
