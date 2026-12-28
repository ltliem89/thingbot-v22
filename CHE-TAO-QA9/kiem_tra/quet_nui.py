"""Kiểm xe và chụp với mặt cắt núi thật (nui.json) ở các góc máng, khoảng cách d tính từ mũi rulo x=145."""
import sys, json, math; sys.path.insert(0, r"C:\3D\CHE-TAO-QA9\src")
import build123d as bd, lap_rap, xa_bong as xa, tay_co
from tay_co import prism_y
P=json.load(open(r"C:\3D\CHE-TAO-QA9\kiem_tra\nui\nui.json",encoding="utf8"))["mat_cat_r_z"]
def nui(d): return prism_y([(145+d+203-r, z) for r,z in P]+[(145+d+203, P[-1][1]),(145+d+203,0)], -140, 135)
g=lap_rap.groups(); ps=[p for k,v in g.items() if k not in("xa","co") for p in v]
def chk(ang,d):
    m=nui(d); o=[]
    for p in ps+xa.parts(ang)+[p for p in tay_co.assembly_parts(154) if "THAM" not in p.label]:
        b=p.bounding_box()
        if b.max.X<145+d or b.min.Z>165: continue
        v=p&m; v=sum(k.volume for k in v) if isinstance(v,(list,tuple)) else (v.volume if v else 0)
        if v>.1: o.append((p.label,round(v,1)))
    print(ang,d,o)
for a,d in ((28,-6.9),(28,-9),(36,24),(62,6.5)): chk(a,d)

# cắm cờ: tâm núi ở y=-87, d=-17, máng gập, tay cờ ở góc cắm; bỏ lòng lỗ Ø45
import leo_dien
m = nui(-16.9) & bd.Pos(331, -87, 100) * bd.Box(420, 200, 400)
m -= bd.Pos(331.1, -87, 115 + 50) * bd.Cylinder(22.5, 100)
for p in ps + xa.parts(-90) + [p for p in tay_co.assembly_parts(-6.2) if "THAM" not in p.label]:
    v = p & m; v = sum(k.volume for k in v) if isinstance(v, (list, tuple)) else (v.volume if v else 0)
    if v > .1: print("cắm cờ CHẠM", p.label, round(v, 1))
print("cắm cờ xong")
