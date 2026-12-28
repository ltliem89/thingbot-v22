"""Quét cơ cấu động với toàn xe mới. cad run kiem_tra/quet_xe.py mang <góc...> | co <góc...>"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import build123d as bd
import lap_rap, xa_bong as xa, tay_co
mode, angs = sys.argv[1], [float(a) for a in sys.argv[2:]]
bb = lambda s: (lambda b: ((b.min.X, b.max.X), (b.min.Y, b.max.Y), (b.min.Z, b.max.Z)))(s.bounding_box())
g = lap_rap.groups(); drop = "xa" if mode == "mang" else "co"
st = [(p, bb(p)) for k, v in g.items() if k != drop for p in v]
for a in angs:
    mv = xa.parts(a) if mode == "mang" else [p for p in tay_co.assembly_parts(a) if "THAM" not in p.label]
    q = [bb(p) for p in mv]; print(mode, a, "bao x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f" % (min(b[0][0] for b in q), max(b[0][1] for b in q), min(b[1][0] for b in q), max(b[1][1] for b in q), min(b[2][0] for b in q), max(b[2][1] for b in q)))
    for p, pb in zip(mv, q):
        for o, ob in st:
            if all(pb[i][0] < ob[i][1] and ob[i][0] < pb[i][1] for i in range(3)):
                v = p & o; v = sum(k.volume for k in v) if isinstance(v, (list, tuple)) else (v.volume if v else 0)
                if v > .3: print("   CHẠM %.1f mm3" % v, p.label, "<>", o.label)
print("xong")
