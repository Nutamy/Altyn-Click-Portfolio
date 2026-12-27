"""Asyk (sheep astragalus) as a signed distance field -> mesh. Axes: Y length, X width, Z depth (+Z belly, -Z back)."""
import numpy as np

def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)

def smax(a, b, k): return -smin(-a, -b, k)

def ellipsoid(x, y, z, c, r):
    px, py, pz = (x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]
    k0 = np.sqrt(px * px + py * py + pz * pz)
    k1 = np.sqrt((px / r[0]) ** 2 + (py / r[1]) ** 2 + (pz / r[2]) ** 2) + 1e-6
    return k0 * (k0 - 1) / k1

def rbox(x, y, z, c, b, r):
    qx, qy, qz = abs(x - c[0]) - b[0] + r, abs(y - c[1]) - b[1] + r, abs(z - c[2]) - b[2] + r
    out = np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2)
    return out + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0) - r

def pulley(x, y, z, cy, cz, R, half, groove, gw, gx, lat, tilt, edge):
    """Cylinder around X with a saddle groove: the two ridges of the ankle joint."""
    yy, zz = y - cy - tilt * x, z - cz
    r = np.sqrt(yy * yy + zz * zz)
    prof = R - groove * np.exp(-((x - gx) / gw) ** 2) + lat * np.clip(x / half, -1, 1)
    d1, d2 = r - prof + edge, np.abs(x) - half + edge
    return np.sqrt(np.maximum(d1, 0) ** 2 + np.maximum(d2, 0) ** 2) + np.minimum(np.maximum(d1, d2), 0) - edge

def sdf(x, y, z):
    # a real bone is slightly twisted and never symmetric
    a = 0.10 * y
    x, z = x * np.cos(a) - z * np.sin(a), x * np.sin(a) + z * np.cos(a)
    x = x + 0.035 * y
    top = pulley(x, y, z, 0.50, 0.03, 0.475, 0.60, 0.165, 0.215, -0.03, 0.035, 0.05, 0.16)
    bot = pulley(x, y, z, -0.60, 0.00, 0.385, 0.565, 0.085, 0.24, 0.05, -0.02, -0.06, 0.16)
    body = rbox(x, y, z, (0, -0.04, -0.09), (0.525, 0.62, 0.36), 0.17)
    d = smin(smin(top, body, 0.10), bot, 0.12)
    # back (buk): broad convex joint surface with a soft rim
    d = smin(d, ellipsoid(x, y, z, (-0.02, -0.10, -0.20), (0.50, 0.60, 0.335)), 0.09)
    # belly (shik): deep hollow between the two pulleys
    d = smax(d, -ellipsoid(x, y, z, (0.03, -0.06, 0.56), (0.40, 0.25, 0.36)), 0.12)
    d = smax(d, -ellipsoid(x, y, z, (-0.10, -0.03, 0.42), (0.15, 0.12, 0.27)), 0.07)
    # alshy side: long concave dish with an ear-like curl
    d = smax(d, -ellipsoid(x, y, z, (0.80, 0.03, 0.05), (0.335, 0.60, 0.30)), 0.13)
    d = smax(d, -ellipsoid(x, y, z, (0.74, 0.50, 0.06), (0.20, 0.25, 0.24)), 0.12)
    d = smax(d, -ellipsoid(x, y, z, (0.72, -0.60, 0.02), (0.19, 0.20, 0.20)), 0.12)
    d = smin(d, ellipsoid(x, y, z, (0.50, -0.30, -0.30), (0.15, 0.24, 0.13)), 0.10)
    # tayke side: flatter, a shallow dish and a knob
    d = smax(d, -ellipsoid(x, y, z, (-0.80, -0.08, -0.04), (0.29, 0.46, 0.27)), 0.13)
    d = smax(d, -ellipsoid(x, y, z, (-0.76, 0.52, 0.04), (0.205, 0.24, 0.23)), 0.12)
    d = smax(d, -ellipsoid(x, y, z, (-0.71, -0.60, 0.02), (0.18, 0.18, 0.19)), 0.12)
    d = smin(d, ellipsoid(x, y, z, (-0.49, 0.18, -0.27), (0.13, 0.19, 0.13)), 0.09)
    # waist notches where the tendons ran
    for sx in (1, -1):
        d = smax(d, -ellipsoid(x, y, z, (sx * 0.70, -0.27, 0.30), (0.19, 0.14, 0.26)), 0.08)
    # hand-worn unevenness
    n = np.sin(5.1 * x + 1.3) * np.sin(4.3 * y + 0.4) * np.sin(4.7 * z + 2.1)
    n2 = np.sin(11.3 * x + 0.2) * np.sin(9.7 * y + 1.9) * np.sin(10.9 * z + 0.7)
    return d + 0.011 * n + 0.0035 * n2

def surface_nets(res=150, lo=(-0.80, -1.12, -0.72), hi=(0.80, 1.12, 0.72)):
    h = (hi[1] - lo[1]) / res
    ax = [np.arange(lo[i], hi[i] + h, h, dtype=np.float32) for i in range(3)]
    X, Y, Z = np.meshgrid(*ax, indexing='ij')
    F = sdf(X, Y, Z)
    s = F < 0
    n = tuple(k - 1 for k in F.shape)
    cnt = np.zeros(n, np.float32); acc = np.zeros(n + (3,), np.float32)
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    def sub(A, c): return A[c[0]:c[0] + n[0], c[1]:c[1] + n[1], c[2]:c[2] + n[2]]
    for c in corners:
        for a in range(3):
            if c[a]: continue
            e = list(c); e[a] = 1
            fa, fb = sub(F, c), sub(F, e)
            m = (fa < 0) != (fb < 0)
            t = np.where(m, fa / np.where(m, fa - fb, 1), 0)
            p = np.stack([np.full(n, float(c[q]), np.float32) + (t if q == a else 0) for q in range(3)], -1)
            acc += p * m[..., None]; cnt += m
    act = cnt > 0
    idx = -np.ones(n, np.int64); idx[act] = np.arange(act.sum())
    cell = np.argwhere(act)
    V = (cell + acc[act] / cnt[act][:, None]) * h + np.array(lo)
    faces = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3
        sl0 = [slice(1, n[q]) for q in range(3)]; sl0[a] = slice(0, n[a])
        g0 = s[tuple(sl0)]
        sl1 = list(sl0); sl1[a] = slice(1, n[a] + 1)
        g1 = s[tuple(sl1)]
        flip = np.argwhere(g0 != g1)
        base = flip.copy(); base[:, b] += 1; base[:, c] += 1
        inside = g0[tuple(flip.T)]
        def vid(db, dc):
            q = base.copy(); q[:, b] -= db; q[:, c] -= dc
            return idx[tuple(q.T)]
        q = np.stack([vid(0, 0), vid(1, 0), vid(1, 1), vid(0, 1)], 1)
        q[~inside] = q[~inside][:, ::-1]
        faces.append(q)
    return V, np.concatenate(faces)
