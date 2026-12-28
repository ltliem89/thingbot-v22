"""Khe thật giữa má thang/con trượt/puly và lưới tam giác của máng."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import build123d as bd, truyen_dong as t, khung
P = json.load(open(sys.argv[1])); T = [P[i:i + 3] for i in range(0, len(P), 3)]
print("tam giác", len(T), "bao", [(round(min(p[k] for p in P), 1), round(max(p[k] for p in P), 1)) for k in range(3)])
for p in t.th_parts() + khung.parts()[-3:]:
    b = p.bounding_box(); lo, hi = tuple(b.min), tuple(b.max)
    if hi[2] < 250: continue
    near = [a for a in T if all(min(q[k] for q in a) - 2 < hi[k] and lo[k] - 2 < max(q[k] for q in a) for k in range(3))]
    best = (99, None)
    for a in near:
        try: f = bd.make_face(bd.Polyline(*[bd.Vector(*q) for q in a], close=True))
        except Exception: continue
        d = p.distance_to(f)
        if d < best[0]: best = (d, [[round(v, 1) for v in q] for q in a])
        if d == 0: break
    print(p.label, [round(v) for v in (lo[1], hi[1])], "tam giác gần", len(near), "khe", round(best[0], 2), best[1], flush=True)
