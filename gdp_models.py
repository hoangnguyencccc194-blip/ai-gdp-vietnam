"""Mô hình tham chiếu (Python) cho web Nhom05_SanPham.html — cùng thuật toán, cùng tham số với bản JS."""
import numpy as np, pandas as pd

TRAIN_END = 2018          # train: 1990–2018, test: 2019–2025
M32 = 0xFFFFFFFF

def mulberry32(seed):
    st = [seed & M32]
    def r():
        st[0] = (st[0] + 0x6D2B79F5) & M32
        t = st[0]
        t = ((t ^ (t >> 15)) * (t | 1)) & M32
        t = (((t + (((t ^ (t >> 7)) * (t | 61)) & M32)) & M32) ^ t)
        return ((t ^ (t >> 14)) & M32) / 4294967296
    return r

def s_of(year):            # chuẩn hoá năm về khoảng ~[-1, 1]
    return (np.asarray(year, float) - 2008.0) / 18.0

def metrics(y, p):
    y, p = np.asarray(y, float), np.asarray(p, float)
    e = y - p
    return dict(MAE=float(np.mean(np.abs(e))), RMSE=float(np.sqrt(np.mean(e**2))),
                R2=float(1 - np.sum(e**2) / np.sum((y - y.mean())**2)),
                MAPE=float(np.mean(np.abs(e / y)) * 100))

# ---------- 1–2. Hồi quy đa thức (bậc 1 = tuyến tính) bằng phương trình chuẩn ----------
def poly_fit(years, y, deg):
    X = np.vander(s_of(years), deg + 1, increasing=True)
    return np.linalg.solve(X.T @ X, X.T @ y)
def poly_pred(beta, years):
    return np.vander(s_of(years), len(beta), increasing=True) @ beta

# ---------- 3. Hồi quy log-tuyến tính (tăng trưởng mũ) ----------
def loglin_fit(years, y):  return poly_fit(years, np.log(y), 1)
def loglin_pred(beta, years): return np.exp(poly_pred(beta, years))

# ---------- 4. Holt (làm mượt hàm mũ có xu hướng) trên ln(GDP) ----------
def holt_run(x, a, b):
    l, t = x[0], x[1] - x[0]; sse = 0.0
    for i in range(1, len(x)):
        f = l + t; e = x[i] - f; sse += e * e
        ln = a * x[i] + (1 - a) * (l + t)
        t = b * (ln - l) + (1 - b) * t; l = ln
    return l, t, sse
def holt_fit(y):
    x = np.log(np.asarray(y, float)); best = None
    for i in range(1, 20):
        for j in range(1, 20):
            a, b = i / 20, j / 20
            l, t, sse = holt_run(x, a, b)
            if best is None or sse < best[4] - 1e-12: best = (a, b, l, t, sse)
    a, b, l, t, sse = best
    return dict(alpha=a, beta=b, level=l, trend=t, sse=sse, sigma=float(np.sqrt(sse / (len(x) - 1))))
def holt_pred(m, h):        # h = 1..H bước sau năm cuối
    h = np.asarray(h, float); return np.exp(m['level'] + h * m['trend'])
def holt_band(m, H):
    lo, hi = [], []
    for h in range(1, H + 1):
        v = 1 + sum((m['alpha'] * (1 + j * m['beta']))**2 for j in range(1, h))
        f = m['level'] + h * m['trend']; d = 1.96 * m['sigma'] * np.sqrt(v)
        lo.append(np.exp(f - d)); hi.append(np.exp(f + d))
    return np.array(lo), np.array(hi)

# ---------- 5. MLP 1-8-1 (tanh), Gradient Descent toàn lô, khởi tạo mulberry32(42) ----------
H_UNITS, LR, EPOCHS = 8, 0.1, 4000
def mlp_fit(years, y, epochs=EPOCHS, lr=LR, seed=42):
    r = mulberry32(seed)
    W1 = np.zeros(H_UNITS); b1 = np.zeros(H_UNITS); W2 = np.zeros(H_UNITS); b2 = 0.0
    for j in range(H_UNITS):
        W1[j] = (r() * 2 - 1) * 2; b1[j] = r() * 2 - 1; W2[j] = (r() * 2 - 1) * 0.5
    s = s_of(years); ly = np.log(y); mu, sd = ly.mean(), ly.std()
    z = (ly - mu) / sd; n = len(s); losses = []
    for ep in range(epochs):
        A = np.tanh(np.outer(s, W1) + b1)        # n x H
        p = A @ W2 + b2; e = p - z
        losses.append(float(np.mean(e**2)))
        g = 2 * e / n
        gW2 = A.T @ g; gb2 = g.sum()
        dA = np.outer(g, W2) * (1 - A**2)
        gW1 = (dA * s[:, None]).sum(0); gb1 = dA.sum(0)
        W1 -= lr * gW1; b1 -= lr * gb1; W2 -= lr * gW2; b2 -= lr * gb2
    return dict(W1=W1, b1=b1, W2=W2, b2=b2, mu=mu, sd=sd, losses=losses)
def mlp_pred(m, years):
    s = s_of(years); A = np.tanh(np.outer(s, m['W1']) + m['b1'])
    return np.exp((A @ m['W2'] + m['b2']) * m['sd'] + m['mu'])

# ---------- 6. Hồi quy bội: GDP ~ xuất khẩu + FDI + dân số (chuẩn hoá theo tập train) ----------
def multi_fit(X, y):
    mu, sd = X.mean(0), X.std(0); Z = np.c_[np.ones(len(X)), (X - mu) / sd]
    return dict(beta=np.linalg.solve(Z.T @ Z, Z.T @ y), mu=mu, sd=sd)
def multi_pred(m, X):
    return np.c_[np.ones(len(X)), (X - m['mu']) / m['sd']] @ m['beta']

# ---------- 7. K-means (k-means++ khởi tạo bằng mulberry32(7)) ----------
KM_FEATS = ['NY.GDP.MKTP.KD.ZG', 'BX.KLT.DINV.WD.GD.ZS', 'NE.EXP.GNFS.ZS', 'NV.AGR.TOTL.ZS']
def kmeans(X, k, seed=7, max_iter=50):
    r = mulberry32(seed); n = len(X)
    C = [X[int(r() * n)]]
    while len(C) < k:
        d2 = np.array([min(np.sum((x - c)**2) for c in C) for x in X])
        u = r() * d2.sum(); acc = 0.0; idx = n - 1
        for i in range(n):
            acc += d2[i]
            if acc >= u: idx = i; break
        C.append(X[idx])
    C = np.array(C, float); lab = None; hist = []
    for it in range(max_iter):
        new = np.array([int(np.argmin([np.sum((x - c)**2) for c in C])) for x in X])
        inertia = float(sum(np.sum((X[i] - C[new[i]])**2) for i in range(n)))
        hist.append(inertia)
        if lab is not None and np.array_equal(new, lab): break
        lab = new
        C = np.array([X[lab == c].mean(0) if np.any(lab == c) else C[c] for c in range(k)])
    return lab, C, hist
