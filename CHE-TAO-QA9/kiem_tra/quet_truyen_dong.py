"""Chồng lấn BX/TH với khối bao xoay đúng hướng của từng lưới QA9 (qa9_obb.json).
cad run kiem_tra/quet_truyen_dong.py <qa9_obb.json> [BX|TH]. Bỏ qua dây điện (sẽ đi lại) và phần bị thay."""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import build123d as bd
import truyen_dong as t
OLD = ("mount_M1", "mount_M2", "mount_M3", "mount_S4", "elev_rail_", "f1_pulley_", "bslo_shaft", "route_W", "wire", "wheel_left",
       "wheel_right", "chassis_rail", "f1_belt_", "qa7_flag", "qa9_P1")
def solid(o):
    c = lambda v: bd.Vector(v[2], v[0], v[1])
    return bd.Plane(origin=c(o["c"]), x_dir=c(o["x"]), z_dir=c(o["x"]).cross(c(o["y"]))).location * bd.Box(*[max(v, .1) for v in o["s"]])
rows = [o for o in json.load(open(sys.argv[1])) if not any(k in o["n"] for k in OLD)]
which = sys.argv[2] if len(sys.argv) > 2 else "BXTH"
ps = []
if "BX" in which: ps += [p for p in t.bx_parts()] + [bd.mirror(p, about=bd.Plane.XZ) for p in t.bx_parts()]
if "TH" in which: ps += t.th_parts()
names = [p.label for p in (t.bx_parts() if "BX" in which else [])] * 2 + ([p.label for p in t.th_parts()] if "TH" in which else [])
for n, s in zip(names, ps):
    if "THAM" in n: continue
    b = s.bounding_box(); q = ((b.min.X, b.max.X), (b.min.Y, b.max.Y), (b.min.Z, b.max.Z))
    for o in rows:
        lo, hi = o["b"]; r = ((lo[2], hi[2]), (lo[0], hi[0]), (lo[1], hi[1]))
        if all(q[i][0] < r[i][1] and r[i][0] < q[i][1] for i in range(3)):
            v = s & solid(o); v = sum(k.volume for k in v) if isinstance(v, (list, tuple)) else (v.volume if v else 0)
            if v > 0.5: print(f"{v:8.1f} mm3 {n} (y {q[1][0]:.0f}..{q[1][1]:.0f}) <> {o['n'][-80:]} [{o['t']}] x{r[0][0]:.0f}..{r[0][1]:.0f} y{r[1][0]:.0f}..{r[1][1]:.0f} z{r[2][0]:.0f}..{r[2][1]:.0f}")
print("xong", which)
