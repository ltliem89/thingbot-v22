"""Quét va chạm cụm tay cờ: với chính nó và với hộp bao các chi tiết QA9 (dump.csv).
Dùng: cad run kiem_tra/quet_tay_co.py <dump.csv>
Hộp bao lớn hơn vật thật, nên cặp nào bị báo phải xem lại; cặp không báo là đủ khe.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import build123d as bd
import tay_co as t

GAP = 2.0
BO = ("mount_S4", "qa6_route_W06", "intake_drive_belt_290", "chassis_rail_right")   # thay mới hoặc xét riêng
rows = []
for ln in open(sys.argv[1], encoding="utf8").read().splitlines()[1:]:
    s, p, x0, x1, y0, y1, z0, z1, _ = ln.split(";")
    x0, x1, y0, y1, z0, z1 = map(float, (x0, x1, y0, y1, z0, z1))
    if any(k in p for k in BO): continue
    if s == "v22" and x1 <= -97 and y1 > 240: continue                                  # trụ và tay cờ cũ
    if s == "v22" and x0 > -120 and x1 < -97 and y0 >= 120: continue
    rows.append((s + ":" + p[-60:], (z0, z1, x0, x1, y0, y1)))
print("số hộp QA9", len(rows))

def bb(s):
    b = s.bounding_box(); return (b.min.X, b.max.X, b.min.Y, b.max.Y, b.min.Z, b.max.Z)
def near(a, b, g): return all(a[i] - g < b[i + 1] and b[i] - g < a[i + 1] for i in (0, 2, 4))
def solid(b): return t.box(*[v + (0.05 if i % 2 and b[i] - b[i - 1] < .1 else 0) for i, v in enumerate(b)])

env = [1e9, -1e9] * 3; bad = {}
def note(k, d, th):
    o = bad.get(k)
    if o is None or d < o[0]: bad[k] = (d, th)

static = [t.tower_body(), t.yoke_body()] + t.mg996r() + t.standoffs()
arm0 = t.arm_local(); head = [(n, s) for n, s in (("FA4", t.head_local()), ("FA5", t.jaw_local(0)), ("SG90", t.sg90_local()))]
flag = [(f.label, bd.Pos(t.POLE_U, t.POLE_Y, -t.GRIP_H) * f) for f in t.flag_full()]
pul = t.pulley(0, 0)
for s in static:
    for n, b in rows:
        if near(bb(s), b, GAP):
            d = s.distance_to(solid(b))
            if d < GAP: note((s.label, n), d, "tĩnh")
stb = [(s, bb(s)) for s in static]
angs = [154, 150, 145, 140, 134, 128, 122, 116, 110, 100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 6.5, 3, 0, -3, -6.2]
for th in angs:
    tx, tz = t.tip_xz(th)
    arm = t.place_arm(arm0, th)
    hd = [(n, bd.Pos(tx, 0, tz) * s) for n, s in head + flag + [("puly đầu", pul)]]
    mv = [("FA3", arm)] + hd
    for n, s in mv:
        q = bb(s)
        if "la_co" not in n:
            for i in (0, 2, 4): env[i] = min(env[i], q[i]); env[i + 1] = max(env[i + 1], q[i + 1])
        for m, b in rows:
            if near(q, b, GAP):
                d = s.distance_to(solid(b))
                if d < GAP: note((n, m), d, th)
        for st, sb in stb:
            if near(q, sb, GAP):
                d = s.distance_to(st)
                if d < GAP: note((n, st.label), d, th)
    for n, s in hd:
        if n != "puly đầu" and near(bb(arm), bb(s), GAP):
            d = arm.distance_to(s)
            if d < GAP: note(("FA3", n + " (đầu tay)"), d, th)
# mở ngón kẹp ở vị trí cắm
hs = dict(head); fb, pole = flag[0][1], flag[1][1]
for o in (0, 10, 20, 30, 45, 60, 75):
    j = t.jaw_local(o)
    print("mở", o, "| ngón-cán", round(j.distance_to(fb), 2), "| ngón-đầu kẹp", round(j.distance_to(hs["FA4"]), 2), "| y lớn nhất", round(bb(j)[3], 1))
for k in (0, 2, 5, 10, 20, 40):
    j = t.jaw_local(75); mvd = bd.Pos(k, 0, 0) * fb
    print("lùi", k, "| cán-đầu kẹp", round(mvd.distance_to(hs["FA4"]), 2), "| cán-ngón", round(mvd.distance_to(j), 2))
print("bao cụm động, không tính lá cờ:", [round(v, 1) for v in env])
for (a, b), (d, th) in sorted(bad.items(), key=lambda q: q[1][0]): print(f"{d:6.2f}  góc {th}  {a} <> {b}")
