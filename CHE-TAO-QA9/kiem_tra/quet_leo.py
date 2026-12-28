"""Quét cụm leo với toàn xe: cóc khóa/nhả, móc vươn 0..215, thanh xà thử D34 ở miệng móc, và cóc thử quay từng nửa răng."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import build123d as bd, lap_rap, leo_dien as ld, xa_bong as xa
from tay_co import cyl_y
vol = lambda p, o: (lambda v: sum(k.volume for k in v) if isinstance(v, (list, tuple)) else (v.volume if v else 0))(p & o)
g = lap_rap.groups(); mv = {p.label for p in ld.climb_lock() + ld.climb_top()}
def scan(tag, moving, fixed, lim=.05):
    n = 0
    for p in moving:
        a = p.bounding_box()
        for o in fixed:
            b = o.bounding_box()
            if a.min.X < b.max.X and b.min.X < a.max.X and a.min.Y < b.max.Y and b.min.Y < a.max.Y and a.min.Z < b.max.Z and b.min.Z < a.max.Z:
                v = vol(p, o)
                if v > lim: n += 1; print("   ", tag, "CHẠM %.2f" % v, p.label, "<>", o.label)
    print(tag, "xong, số chỗ chạm", n)
st = [p for k, v in g.items() for p in v if p.label not in mv]
lk = [p for p in ld.climb_lock(16, 14.5)]
scan("cóc nhả với xe", lk, st); scan("cóc nhả, trong cụm", lk[:1], lk[1:])
lk = ld.climb_lock(); scan("cóc khóa với xe", lk, st); scan("cóc khóa, răng với chốt", lk[:1], lk[1:]); scan("chốt M3 nhả với chốt cóc", [lk[3]], lk[1:3])
rot = lambda d: bd.Pos(ld.DR[0], 0, ld.DR[1]) * bd.Rot(0, -d, 0) * bd.Pos(-ld.DR[0], 0, -ld.DR[1]) * lk[0]      # d > 0 là chiều nhả cáp
A, B = ld.pawl(ld.FA, 39.8, 41.5), ld.pawl(ld.FB, 41.9, 43.6)
for d in (0, 1.5, 3): print("nhả thêm", d, "độ: răng đè chốt A %.2f mm3" % vol(rot(d), A))
for d in (10, 11.5, 13): print("nhả thêm", d, "độ: răng đè chốt B %.2f mm3" % vol(rot(d), B))
for e in (60, 120, 201, 208):
    t = ld.climb_top(e); print("vươn", e, "đỉnh móc z", round(max(p.bounding_box().max.Z for p in t), 1), "đáy ống trong", round(t[4].bounding_box().min.Z, 1)); scan("móc vươn %d" % e, t, st)
bar = cyl_y(ld.HOOK[0], ld.HOOK[1], 34, -200, 200)
scan("thanh xà D34 trong miệng móc", [bar], ld.climb_top() + [p for k, v in g.items() if k not in ("co",) for p in v if p.label not in mv])
