"""Cụm xả ở 3 tư thế với QA9 còn lại, máng U (tam giác) và các cụm mới. Tham số: obb.json mang.json góc"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import build123d as bd, xa_bong as xa, khung, truyen_dong as td, tay_co
from quet_khung_dung import solid, OLD
ang = float(sys.argv[3]); T = json.load(open(sys.argv[2])); T = [T[i:i+3] for i in range(0, len(T), 3)]
rows = [o for o in json.load(open(sys.argv[1])) if not any(k in o["n"] for k in OLD)]
other = khung.parts() + [p for p in td.th_parts() + td.bx_parts() if "THAM" not in p.label] + [p for p in tay_co.assembly_parts(154) if "THAM" not in p.label]
bb = lambda s: (lambda b: ((b.min.X, b.max.X), (b.min.Y, b.max.Y), (b.min.Z, b.max.Z)))(s.bounding_box())
hit = lambda q, r, g=0: all(q[i][0] - g < r[i][1] and r[i][0] - g < q[i][1] for i in range(3))
ob = [(o, bb(o)) for o in other]
for s in xa.parts(ang):
    q = bb(s)
    for o in rows:
        lo, hi = o["b"]; r = ((lo[2], hi[2]), (lo[0], hi[0]), (lo[1], hi[1]))
        if hit(q, r):
            v = s & solid(o); v = sum(k.volume for k in v) if isinstance(v, (list, tuple)) else (v.volume if v else 0)
            if v > 1: print(f"{v:8.1f} {s.label} <> {o['n'][-60:]} [{o['t'][:6]}] x{r[0][0]:.0f}..{r[0][1]:.0f} y{r[1][0]:.0f}..{r[1][1]:.0f} z{r[2][0]:.0f}..{r[2][1]:.0f}", flush=True)
    for o, r in ob:
        if hit(q, r):
            v = s & o; v = sum(k.volume for k in v) if isinstance(v, (list, tuple)) else (v.volume if v else 0)
            if v > .5: print(f"{v:8.1f} {s.label} <> MỚI {o.label}", flush=True)
    d = 99
    for a in T:
        if hit(q, tuple((min(p[k] for p in a), max(p[k] for p in a)) for k in range(3)), 1):
            try: d = min(d, s.distance_to(bd.make_face(bd.Polyline(*[bd.Vector(*p) for p in a], close=True))))
            except Exception: pass
            if d == 0: break
    if d < 1.5: print(f"   khe máng U {d:.2f} {s.label}", flush=True)
b = [bb(p) for p in xa.parts(ang)]; print("xong", ang, "bao x", round(min(q[0][0] for q in b)), round(max(q[0][1] for q in b)), "y tới", round(max(q[1][1] for q in b)), "z tới", round(max(q[2][1] for q in b)))
