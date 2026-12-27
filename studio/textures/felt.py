"""Tileable felt: thousands of overlapping wool fibres drawn in depth order -> normal + tone map."""
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFilter
out = sys.argv[1]; S = 1024; K = 2; W = S * K; rng = np.random.default_rng(7)
def fibres(n, length, wid, curl, lo, hi):
    im = Image.new('F', (W, W), lo); d = ImageDraw.Draw(im); seg = 14
    p0 = rng.random((n, 2)) * W; a = rng.random(n) * 6.283; k = rng.normal(0, curl, n); k2 = rng.normal(0, curl * 1.6, n); L = length * (0.5 + rng.random(n))
    w = rng.choice(wid, n); z = np.linspace(lo, hi, n) + rng.normal(0, (hi - lo) * .08, n)
    for i in range(n):
        t = np.linspace(0, 1, seg); ang = a[i] + k[i] * t + k2[i] * np.sin(t * 6); st = L[i] / seg
        x = p0[i, 0] + np.cumsum(np.cos(ang)) * st; y = p0[i, 1] + np.cumsum(np.sin(ang)) * st
        for ox in (0, -W, W):
            if x.max() + ox < 0 or x.min() + ox > W: continue
            for oy in (0, -W, W):
                if y.max() + oy < 0 or y.min() + oy > W: continue
                d.line(list(zip(x + ox, y + oy)), fill=float(z[i]), width=int(w[i]), joint='curve')
    return np.asarray(im, np.float32)
def blur(a, r):
    P = 64; b = np.pad(a, P, mode='wrap'); lo, hi = b.min(), b.max()
    im = Image.fromarray(b.astype(np.float32), 'F').filter(ImageFilter.BoxBlur(r)).filter(ImageFilter.BoxBlur(r)) if False else None
    f = np.fft.rfft2(a); fy = np.fft.fftfreq(a.shape[0])[:, None]; fx = np.fft.rfftfreq(a.shape[1])[None]
    return np.fft.irfft2(f * np.exp(-2 * (np.pi * r) ** 2 * (fx ** 2 + fy ** 2)), a.shape).astype(np.float32)
A = fibres(15000, 330, [3, 4, 5], 1.6, 0, 1); B = fibres(9000, 210, [2, 3], 2.6, .3, 1.25)
f1 = A * .6 + B * .5; f1 = blur(f1, 1.3)
def noise(r): n = blur(rng.normal(size=(W, W)).astype(np.float32), r); return n / n.std()
lumps = noise(70) * .5 + noise(26) * .32 + noise(9) * .16
H = (f1 - blur(f1, 60)) * 5.2 + lumps * 1.5
gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) * .5; gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) * .5
n = np.stack([-gx, gy, np.ones_like(H)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
tone = (f1 - f1.mean()) / f1.std() * .5 + noise(40) * .22 + lumps * .16
cav = np.clip(.5 + (H - blur(H, 12)) * .16, 0, 1)
def down(a): return a.reshape(S, K, S, K, -1).mean((1, 3))
n = down(n); t = np.clip(.5 + down(tone)[..., 0] * .15, 0, 1)
rgb = np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, t])
Image.fromarray((rgb * 255).astype(np.uint8)).save(os.path.join(out, 'felt.png'))
