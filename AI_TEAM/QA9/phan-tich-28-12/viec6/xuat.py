import sys, os; sys.dont_write_bytecode = True
sys.path.insert(0, r"C:\3D\CHE-TAO-QA9\src"); H = os.path.dirname(os.path.abspath(__file__)) + "/stl/"
import build123d as bd, khung as k, xa_bong as xa, truyen_dong as d, tay_co as t
def x(s, n): bd.export_stl(s, H + n + ".stl", tolerance=.05, angular_tolerance=.2)
for f in ("p1_base", "p1_top", "p1_tube"):
    s = getattr(k, f)(); s = s if isinstance(s, (list, tuple)) else [s]
    for i, q in enumerate(s): x(q, f"P1_{f}_{i}")
for i, p in enumerate(k.parts()):
    if not str(p.label).startswith("P1") : x(p, f"moi_k{i}_{p.label}")
for i, p in enumerate(d.th_parts()): x(p, f"moi_th{i}_{p.label}")
for i, p in enumerate([t.tower_body(), t.yoke_body()] + t.mg996r()): x(p, f"moi_fa{i}_{p.label}")
for i, p in enumerate(xa.parts(36)): x(p, f"moi_xa{i}_{p.label}")
print("xong", len(os.listdir(H)))
