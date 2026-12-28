# Cân từng chi tiết của bản nháp CHE-TAO-QA9 (chỉ đọc). Xuất bảng csv: cụm, tên, số, thể tích, diện tích, tâm, gam theo cách in
import sys, json, csv; sys.dont_write_bytecode=True; sys.path.insert(0,r"C:\3D\CHE-TAO-QA9\src")
import build123d as bd, lap_rap
R=[]
for g,ps in lap_rap.groups().items():
    for p in ps:
        c=p.center(bd.CenterOf.MASS); R.append([g,p.label,round(p.volume/1000,3),round(p.area/100,2),round(c.X,1),round(c.Y,1),round(c.Z,1)])
csv.writer(open(sys.argv[1],"w",encoding="utf8",newline="")).writerows([["cum","ten","cm3","cm2","x","y","z"]]+R); print(len(R))
