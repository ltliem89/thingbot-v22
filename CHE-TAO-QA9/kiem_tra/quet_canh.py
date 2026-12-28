"""Cho 5 cặp cánh chạy hết một bước 122 mm, đo chồng lấn với chi tiết tĩnh. Tham số: phần k/n"""
import os, sys
import build123d as bd
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import nang_bong as nb, truyen_dong as td, thu_bong as tb, khung, tay_co
k, n = int(sys.argv[1]), int(sys.argv[2])
bb = lambda s: (lambda b: ((b.min.X, b.max.X), (b.min.Y, b.max.Y), (b.min.Z, b.max.Z)))(s.bounding_box())
st = [p for p in nb.printed() + td.th_parts() + tb.parts() + khung.parts() + tay_co.assembly_parts(154) if "puly" not in p.label and "THAM" not in p.label]; sb = [bb(p) for p in st]; bad = {}
for i in range(k, 40, n):
    ph = i * 122 / 40
    for q in nb.paddles(ph):
        qb = bb(q)
        for p, b in zip(st, sb):
            if all(qb[a][0] < b[a][1] and b[a][0] < qb[a][1] for a in range(3)):
                v = q & p; v = sum(o.volume for o in v) if isinstance(v, (list, tuple)) else (v.volume if v else 0)
                if v > .3: bad.setdefault(p.label, []).append((round(ph, 1), round(v, 1), [round(c) for c in (qb[0][0], qb[2][0])]))
for a, b in bad.items(): print(a, len(b), "lần, lớn nhất", max(b, key=lambda t: t[1]), "ví dụ", b[:3])
print("xong", k)
