#!/usr/bin/env python3
"""Butoanele de sus de pe Birou, decupate din poza lui Catalin (23 dec). Rulează: butoane-birou.py poza.jpg folder-iesire"""
import sys, cv2, numpy as np
S = cv2.imread(sys.argv[1]); O = sys.argv[2]
up = lambda x, y, w, h: cv2.resize(S[y:y+h, x:x+w], None, fx=4, fy=4, interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
A, B = up(0, 70, 340, 170), up(610, 85, 320, 150)
AX, AY, AW, AH = 208, 106, 1106, 508      # Înapoi, în poza mărită de 4 ori (colțul din stânga e reconstruit)
BX, BY, BW, BH = 57, 52, 1185, 506        # Setări
def blend(dst, src, m, f): 
    m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), f)[..., None]; return dst * (1 - m) + src * m
sb = cv2.resize(B[BY:BY+BH, BX:BX+BW], (BW, AH), interpolation=cv2.INTER_AREA)
a = A[AY:AY+AH, AX:AX+AW].copy(); sh = a.copy(); k = 235; sh[:, :-k] = a[:, k:]
# rama de sus și cea de jos ale capătului din stânga, aduse la aceeași înălțime cu „Înapoi”
def fit(ref, im):
    p, q = ref.mean((1, 2)), im.mean((1, 2)); f = lambda r: min(range(-12, 13), key=lambda d: float(np.abs(p[r] - q[r - d]).mean())); return f(np.arange(14, 60)), f(np.arange(AH - 60, AH - 14))
dt, db = fit(a[:, 560:900], sb[:, 560:900]); print('aliniere', dt, db)
lt = cv2.warpPerspective(sb[:, :AW], np.array([[1, 0, 0], [0, 1 + (db - dt) / AH, dt], [0, 0, 1]], np.float32), (AW, AH), borderMode=cv2.BORDER_REPLICATE)
Y, X = np.mgrid[0:AH, 0:AW]
# penele și cărțile acopereau stânga: rama și pielea vin din aceeași plăcuță, capătul din stânga de la „Setări”
a = blend(a, sh, ((X < 262 - Y) & (Y < 140)) | ((X < 216) & (Y > 312)) | ((X < 345) & (Y > 412)), 3)
e = np.zeros_like(a); e[:, :128] = lt[:, :128]; a = blend(a, e, X < 122, 3)
def shape(w, h, c=86, r=40):
    m = np.zeros((h * 2, w * 2), np.uint8); W, H = w * 2 - 1, h * 2 - 1; c *= 2
    p = np.array([[c, 0], [W - c, 0], [W, c], [W, H - c], [W - c, H], [c, H], [0, H - c], [0, c]]); cv2.fillPoly(m, [p], 255)
    m = cv2.copyMakeBorder(m, 80, 80, 80, 80, cv2.BORDER_CONSTANT); m = (cv2.GaussianBlur(m, (0, 0), r) > 127).astype(np.uint8) * 255; m = m[80:-80, 80:-80]
    return cv2.GaussianBlur(cv2.resize(m, (w, h), interpolation=cv2.INTER_AREA), (0, 0), 1.6)
def save(n, im, al=None, k=.5):
    h, w = im.shape[:2]; al = shape(w, h) if al is None else al
    ins = cv2.distanceTransform(cv2.copyMakeBorder((al > 127).astype(np.uint8), 2, 2, 2, 2, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[2:-2, 2:-2]; ed = np.clip((13 - ins) / 5, 0, 1)[..., None]; im = im * (1 - ed) + np.array((14, 20, 48)) * ed  # marginea: fără resturi din fundalul pozei
    f = np.dstack([np.clip(im, 0, 255), al.astype(np.float32)]); pm = f.copy(); pm[..., :3] *= pm[..., 3:] / 255
    pm = cv2.resize(pm, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); q = pm.copy(); q[..., :3] = np.where(pm[..., 3:] > 0, pm[..., :3] / np.maximum(pm[..., 3:], 1) * 255, 0)
    cv2.imwrite(f'{O}/{n}.webp', np.clip(q, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 94])
def wipe(im, x0, y0, x1, y1):      # scoate literele, rămâne pielea
    im = im.copy(); z = im[y0:y1, x0:x1]; m = (z.min(2) > 62).astype(np.uint8); m = cv2.dilate(m, np.ones((27, 27), np.uint8)); full = np.zeros(im.shape[:2], np.uint8); full[y0:y1, x0:x1] = m
    s = cv2.resize(im, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8); ms = (cv2.resize(full, (s.shape[1], s.shape[0])) > 0).astype(np.uint8)
    base = cv2.resize(cv2.GaussianBlur(cv2.inpaint(s, ms, 9, cv2.INPAINT_TELEA), (0, 0), 3), (im.shape[1], im.shape[0]), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    t = im[82:128, 380:780]; g = t - cv2.GaussianBlur(t, (0, 0), 14); g = np.vstack([g, g[::-1]]); g = np.tile(np.hstack([g, g[:, ::-1]]), (8, 3, 1))[:im.shape[0], :im.shape[1]]
    return blend(im, base + g * .8, full > 0, 3)
# în stânga rămâne din poză doar săgeata; pielea din jurul ei e cea curată din dreapta, fără umbra penelor
ac = wipe(a, 425, 130, 940, 350); cl = ac.copy(); cl[:, :-290] = ac[:, 290:]
ar = np.zeros((AH, AW), np.uint8); ar[118:366, 170:400] = (a[118:366, 170:400, 2] > 135) & (a[118:366, 170:400, 1] > 60); ar = cv2.morphologyEx(ar, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); ar = np.maximum(cv2.dilate(ar, np.ones((17, 17), np.uint8)), np.roll(cv2.dilate(ar, np.ones((21, 21), np.uint8)), (7, 5), (0, 1)))
cl = blend(cl, lt, X < 118, 6); left = blend(cl, a, ar > 0, 5); a = blend(a, left, X < 412, 4); ac = blend(ac, left, X < 412, 4)
save('desk-btn-inapoi', a); save('desk-btn-setari', sb)
bc = wipe(sb, 545, 150, 1030, 320); save('desk-btn-inapoi-gol', ac); save('desk-btn-setari-gol', bc)
def plate(w):                       # aceeași plăcuță, mai îngustă, fără iconiță
    n = w - 300; e = bc[:, -190:]; r = np.hstack([e[:, ::-1][:, :150], bc[:, 600:600+n], e[:, 40:]]); o = r.copy()
    for x, src in ((150, e[:, ::-1][:, 110:190]), (150 + n, e[:, :80])):   # îmbinările, netezite
        t = np.clip((np.arange(80) - 10) / 30 if x == 150 else (np.arange(80) - 5) / 30, 0, 1)[None, :, None]; z = o[:, x-40:x+40]; 
        if z.shape[1] == 80: r[:, x-40:x+40] = (src * (1 - np.clip((np.arange(80) - 40) / 39, 0, 1)[None, :, None]) + z * np.clip((np.arange(80) - 40) / 39, 0, 1)[None, :, None]) if x == 150 else (z * (1 - np.clip(np.arange(80) / 39, 0, 1)[None, :, None]) + src * np.clip(np.arange(80) / 39, 0, 1)[None, :, None])
    return r
def gold(m, r, lo=(10, 66, 140), hi=(110, 212, 255)):   # aur bombat, ca săgeata și roțile
    d = np.minimum(cv2.distanceTransform(m, cv2.DIST_L2, 5) / 9, 1); hgt = cv2.GaussianBlur(np.sqrt(d), (0, 0), 2.2); gy, gx = np.gradient(hgt); l = np.clip(.62 + (gx * .5 + gy) * 9, 0, 1.25)[..., None]
    y = np.linspace(0, 1, m.shape[0])[:, None, None]; base = np.array(hi) * (1 - y) + np.array((30, 135, 225)) * y; c = np.array(lo) * (1 - l) + base * l; return c
def put(im, m, cy):
    h, w = im.shape[:2]; f = np.zeros((h, w), np.uint8); mh, mw = m.shape; x, y = (w - mw) // 2, cy - mh // 2; f[y:y+mh, x:x+mw] = m
    sd = cv2.GaussianBlur(np.roll(f, (7, 3), (0, 1)).astype(np.float32), (0, 0), 6)[..., None] / 255; im = im * (1 - .75 * sd); rim = cv2.dilate(f, np.ones((5, 5), np.uint8)).astype(np.float32); rim = cv2.GaussianBlur(rim, (0, 0), 1)[..., None] / 255; im = im * (1 - rim) + np.array((6, 28, 70)) * rim
    al = cv2.GaussianBlur(f, (0, 0), 1.1)[..., None] / 255.; c = np.zeros_like(im); c[y:y+mh, x:x+mw] = gold(m, 0); return im * (1 - al) + c * al
men = np.zeros((170, 230), np.uint8)
for y in (24, 85, 146): cv2.line(men, (24, y), (206, y), 255, 34, cv2.LINE_AA)
bell = np.zeros((270, 250), np.uint8)
xs = np.linspace(0, 1, 60); prof = [(125 - (22 + 48 * min(1, (t * 1.9) ** .6) + 34 * max(0, t - .68) ** 1.2 * 3.2), 40 + 165 * t) for t in xs]
poly = prof + [(250 - x, y) for x, y in prof[::-1]]; cv2.fillPoly(bell, [np.int32(np.round(poly))], 255, cv2.LINE_AA); cv2.circle(bell, (125, 32), 18, 255, -1, cv2.LINE_AA); cv2.line(bell, (32, 207), (218, 207), 255, 22, cv2.LINE_AA); cv2.ellipse(bell, (125, 226), (30, 28), 0, 0, 180, 255, -1, cv2.LINE_AA)
save('desk-btn-meniu', put(plate(600), (men > 127).astype(np.uint8) * 255, 190)); save('desk-btn-clopot', put(plate(500), (bell > 127).astype(np.uint8) * 255, 250))
