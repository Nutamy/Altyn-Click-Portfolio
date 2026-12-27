"""Syrmak tile: ram's-horn (qoshqar muiz) appliqué. RG normal, B signed distance; second map: cord mask + height AO."""
import numpy as np, sys, os
from PIL import Image
out = sys.argv[1]; S = 1536
c = (np.arange(S, dtype=np.float32) + .5) / S * 2 - 1
def horn():
    P = []
    for t in np.linspace(0, 1, 30): P.append((.05 + .37 * t, 0, .074 - .022 * t))                       # stem
    cx, cy, a0 = .505, .226, -np.pi * .60
    for t in np.linspace(0, 1, 110):                                                                    # curl
        a = a0 + t * np.pi * 1.92; r = .226 - .142 * t ** 1.05
        P.append((cx + r * np.cos(a), cy + r * np.sin(a), .046 - .004 * t + .016 * max(0, t - .86) / .14))
    for t in np.linspace(0, 1, 26): P.append((.42 + .29 * t, .0, .050 * (1 - t) ** .8 + .010))            # tip
    return np.array(P, np.float32)
H = horn()
def motif(x, y):
    x, y = np.abs(x), np.abs(y); x, y = np.maximum(x, y), np.minimum(x, y)                               # 8-fold
    d = np.full(x.shape, 9., np.float32)
    for px, py, r in H: d = np.minimum(d, np.hypot(x - px, y - py) - r)
    d = np.minimum(d, (x + y) * .7071 - .150)                                                            # heart diamond
    return np.maximum(d, -((x + y) * .7071 - .070))
def field(x, y):
    d = motif(x, y); w = lambda v: (v + 2) % 2 - 1
    d = np.minimum(d, motif(w(x), w(y)))
    ax, ay = np.abs(np.abs(x) - .5), np.abs(np.abs(y) - .5)
    return np.minimum(d, (ax + ay) * .7071 - .046)
X, Y = np.meshgrid(c, c); F = field(X, Y)
# contour tracing (marching squares) for the twisted cord
G = np.pad(F, ((0, 1), (0, 1)), mode='wrap'); s = G < 0
def key(i, j, v): return (i % S, j % S, v)
segs = {}
def cross(a, b): return a / (a - b)
ii, jj = np.nonzero(~((s[:-1, :-1] == s[1:, :-1]) & (s[:-1, :-1] == s[:-1, 1:]) & (s[:-1, :-1] == s[1:, 1:])))
pt = {}; adj = {}
for i, j in zip(ii.tolist(), jj.tolist()):
    e = []
    for (i0, j0, i1, j1) in ((i, j, i, j + 1), (i, j + 1, i + 1, j + 1), (i + 1, j, i + 1, j + 1), (i, j, i + 1, j)):
        if s[i0, j0] != s[i1, j1]:
            v = i0 != i1; k = key(i0, j0, v); t = cross(G[i0, j0], G[i1, j1]); pt.setdefault(k, (i0 + t * v, j0 + t * (not v))); e.append(k)
    for a in range(0, len(e) - 1, 2): adj.setdefault(e[a], []).append(e[a + 1]); adj.setdefault(e[a + 1], []).append(e[a])
loops = []; seen = set()
for k in adj:
    if k in seen: continue
    L = [k]; seen.add(k); cur = k
    while True:
        nx = [q for q in adj[cur] if q not in seen]
        if not nx: break
        cur = nx[0]; seen.add(cur); L.append(cur)
    loops.append(L)
print('loops', len(loops))
cord = np.zeros((S, S), np.float32); R = S * .0080
rr = int(R * 2.2); oy, ox = np.mgrid[-rr:rr + 1, -rr:rr + 1].astype(np.float32)
for L in loops:
    P = np.array([pt[k] for k in L], np.float64)
    if len(P) < 30: continue
    d = np.diff(np.vstack([P, P[:1]]), axis=0); d = (d + S / 2) % S - S / 2; P = P[0] + np.vstack([[0, 0], np.cumsum(d, 0)[:-1]])
    for _ in range(3): P = (np.roll(P, 1, 0) + P * 2 + np.roll(P, -1, 0)) / 4 if np.hypot(*(P[0] - P[-1])) < 4 else P
    seg = np.hypot(*np.diff(np.vstack([P, P[:1]]), axis=0).T); seg = np.minimum(seg, 3); A = np.concatenate([[0], np.cumsum(seg)]); T = A[-1]
    step = R * 1.02; n = max(8, round(T / step)); q = np.arange(n) * T / n
    Px = np.interp(q, A[:-1], P[:, 0]); Py = np.interp(q, A[:-1], P[:, 1])
    tx = np.roll(Px, -1) - np.roll(Px, 1); ty = np.roll(Py, -1) - np.roll(Py, 1); m = np.hypot(tx, ty) + 1e-6; tx /= m; ty /= m
    for x0, y0, u, v in zip(Px, Py, tx, ty):                       # each strand is a slanted grain of the twist
        i0, j0 = int(np.floor(x0)), int(np.floor(y0)); dy, dx = oy - (x0 - i0), ox - (y0 - j0)
        al, ac = dy * u + dx * v, -dy * v + dx * u; ca, sa = .62, .785
        a1, b1 = al * ca + ac * sa, -al * sa + ac * ca
        e = 1 - (a1 / (R * 1.28)) ** 2 - (b1 / (R * .60)) ** 2; e = np.sqrt(np.clip(e, 0, 1))
        I = (i0 + np.arange(-rr, rr + 1)) % S; J = (j0 + np.arange(-rr, rr + 1)) % S; W = np.ix_(I, J); cord[W] = np.maximum(cord[W], e)
def blur(a, r):
    f = np.fft.rfft2(a); fy = np.fft.fftfreq(S)[:, None]; fx = np.fft.rfftfreq(S)[None]
    return np.fft.irfft2(f * np.exp(-2 * (np.pi * r) ** 2 * (fx ** 2 + fy ** 2)), (S, S)).astype(np.float32)
# both felts are quilted: they puff up away from the seam
puff = 1 - np.exp(-np.abs(F) / .030); height = blur(puff, 2) * 20 + blur(cord, .8) * 9.5
gx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * .5; gy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * .5
n = np.stack([-gx, gy, np.ones_like(height)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
sd = np.clip(.5 - F / .24, 0, 1)
Image.fromarray((np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, sd]) * 255).astype(np.uint8)).save(os.path.join(out, 'orn_n.png'))
occ = np.clip(.35 + .65 * blur(puff, 3), 0, 1); occ = np.maximum(occ, (cord > .25) * 1.)
Image.fromarray((np.dstack([np.clip(cord * 1.6, 0, 1), occ, cord]) * 255).astype(np.uint8)).save(os.path.join(out, 'orn_m.png'))
