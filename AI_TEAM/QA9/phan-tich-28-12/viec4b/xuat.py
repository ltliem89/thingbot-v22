# Xuất lưới cụm tay cờ + truyền động mới (CHE-TAO-QA9, chỉ đọc) để đo khe P1. Chạy: python -B xuat.py
import sys, os; sys.dont_write_bytecode = True
sys.path.insert(0, r"C:\3D\CHE-TAO-QA9\src"); H = os.path.dirname(os.path.abspath(__file__)); os.makedirs(H + "/stl", exist_ok=True)
import build123d as bd, tay_co as t, truyen_dong as d
def x(s, n): bd.export_stl(s, f"{H}/stl/{n}.stl", tolerance=.05, angular_tolerance=.2)
for i, s in enumerate([t.tower_body(), t.yoke_body()] + t.mg996r() + t.standoffs()): x(s, f"tinh_{i}_{s.label}")
x(bd.Pos(0, t.ARM_IN, 0) * t.arm_local(), "tay_FA3")
for n, s in [("FA4", t.head_local()), ("FA5", t.jaw_local(0)), ("SG90", t.sg90_local()), ("puly", t.pulley(0, 0))]: x(s, "dau_" + n)
for i, f in enumerate(t.flag_full()): x(bd.Pos(t.POLE_U, t.POLE_Y, -t.GRIP_H) * f, f"dau_co{i}")
for i, p in enumerate(d.th_parts()): x(p, f"th_{i}_{p.label}")
for i, p in enumerate(d.bx_parts()):
    if "THAM" not in p.label: x(bd.mirror(p, about=bd.Plane.XZ), f"bx_{i}_{p.label}")
print("xong", len(os.listdir(H + "/stl")))
