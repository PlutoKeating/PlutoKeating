"""The hero painting: the real shadow from the portrait photo, laid as pigment over a painted courtyard.
portrait-shadow.py <painting with a placeholder figure.png> <out.png>  Then: prepare-images.py <screens> me=<out.png>"""
import pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
root = pathlib.Path(__file__).resolve().parents[2]
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); H, W = a.shape[:2]
rng = np.random.default_rng(3)
smooth = lambda s: (lambda n: n / n.std())(ndi.gaussian_filter(rng.standard_normal((H, W)), s))

# The placeholder is the largest indigo shape; fill it with the ground around it.
painted = a.copy(); y = np.mgrid[0:H, 0:W][0] / H
indigo = (a[..., 2] - a[..., 0] > 12) & (a.mean(2) < 175)
lab, _ = ndi.label(indigo); size = np.bincount(lab.ravel()); size[0] = 0; lab_figure = lab == size.argmax()
figure = ndi.binary_dilation(ndi.binary_fill_holes(lab_figure), iterations=9)
keep = (~figure).astype(float); keep[a.min(2) > 243] = 0; keep[: int(H * .24)] = 0
ground = sum(np.dstack([ndi.gaussian_filter(a[..., c] * keep, s) for c in range(3)]) / (ndi.gaussian_filter(keep, s)[..., None] + 1e-4) for s in (45, 90)) / 2
ground += smooth(14)[..., None] * 1.6 + rng.standard_normal((H, W, 1)) * 1.2
m = ndi.gaussian_filter(figure.astype(float), 3)[..., None]
a = a * (1 - m) + ground * m

# The photo's own silhouette, same place in the frame, edges loosened like a dry brush.
photo = np.asarray(Image.open(root / 'site' / 'pluto-portrait.jpg').convert('L').resize((W, W), 3)).astype(float)
dark = ndi.binary_opening(ndi.gaussian_filter(photo, 2.5) < 58, iterations=1); dark[: int(W * .25)] = 0
lab, _ = ndi.label(dark); real = ndi.binary_fill_holes(lab == lab[int(W * .78), int(W * .55)])
# The raised thumb casts too faint a shadow for the threshold, so it is traced from the photo.
v, u = np.mgrid[0:W, 0:W] * 1024 / W
t = np.clip(((u - 783) * 23 + (v - 608) * -50) / (23 ** 2 + 50 ** 2), 0, 1)
real |= np.hypot(u - 783 - 23 * t, v - 608 + 50 * t) < 10.5 - 2.5 * t
# The low sun made the hand as large as the head: shrink it toward the wrist, easing in along the forearm.
wrist, along = np.array([742., 672.]), np.array([.78, -.62])
d = (u - wrist[0]) * along[0] + (v - wrist[1]) * along[1]
ease = np.clip((d + 45) / 75, 0, 1); scale = 1 - .34 * ease * ease * (3 - 2 * ease)
near = (u > 700) & (v > 535) & (v < 800)
moved = ndi.map_coordinates(real.astype(float), [(wrist[1] + (v - wrist[1]) / scale) * W / 1024, (wrist[0] + (u - wrist[0]) / scale) * W / 1024], order=1)
real = np.where(near, moved > .5, real)
real = np.asarray(Image.fromarray((real * 255).astype('uint8')).resize((H, H), 3)) / 255.
shape = np.zeros((H, W)); x = (W - H) // 2; shape[:, x:x + H] = real
shape = np.clip((ndi.gaussian_filter(shape, 3.2) + smooth(1.1) * .07 - .5) * 3.2 + .5, 0, 1)
pigment = np.median(painted[lab_figure], 0) + smooth(40)[..., None] * [5, 4, 6] + smooth(9)[..., None] * 1.8
# At the bottom it borrows the dry-brush ending the placeholder had, stretched to this width.
row = int(H * .84); old, new = np.where(lab_figure[row])[0][[0, -1]], np.where(shape[row] > .5)[0][[0, -1]]
source = np.clip(old[0] + 6 + (np.arange(W) - new[0]) * (old[1] - old[0] - 12) / (new[1] - new[0]), 0, W - 1).astype(int)
ragged = np.clip((235 - painted.mean(2)[:, source]) / 120, 0, 1)
paper = np.clip((y - .915 - smooth(6) * .004) / .008, 0, 1)[..., None] * m
a = a * (1 - paper) + painted[-8:].mean((0, 1)) * paper
ending = np.where(y > .86, ragged, 1) * np.clip((.952 + smooth(4) * .004 + smooth(1.5) * .003 - y) / .003, 0, 1)
k = (shape * ending * .96)[..., None]
Image.fromarray((a * (1 - k) + pigment * k).clip(0, 255).astype('uint8')).save(sys.argv[2])
