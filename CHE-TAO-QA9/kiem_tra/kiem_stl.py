"""Kiểm STL: kín, thể tích, kích thước; ghi bảng CSV."""
import glob, os, struct, csv, collections
sl = {"BX1": 2, "BX2": 2, "TH3": 2, "NB5": 10}; tot = 0; rows = []
for f in sorted(glob.glob("NHAP-CHUA-GUI-IN/STL/*.stl")):
    d = open(f, "rb").read(); n = struct.unpack("<I", d[80:84])[0]; assert len(d) == 84 + 50 * n, f
    E = collections.Counter(); V = 0; lo = [1e9] * 3; hi = [-1e9] * 3
    for i in range(n):
        t = struct.unpack("<9f", d[96 + 50 * i:132 + 50 * i]); p = [tuple(round(c, 4) for c in t[k:k + 3]) for k in (0, 3, 6)]
        for q in p:
            for k in range(3): lo[k] = min(lo[k], q[k]); hi[k] = max(hi[k], q[k])
        a, b, c = p; V += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6
        for x, y in ((a, b), (b, c), (c, a)):
            if x != y: E[(x, y)] += 1
    ho = sum(1 for (x, y), v in E.items() if E.get((y, x), 0) != v)
    nm = os.path.basename(f)[:-4]; q = sl.get(nm, 1); g = V * 1.27e-3; tot += g * q
    rows.append([nm, q, *[round(hi[k] - lo[k], 1) for k in range(3)], round(V / 1000, 1), round(g), ho])
w = csv.writer(open("NHAP-CHUA-GUI-IN/bang_chi_tiet_in.csv", "w", newline="", encoding="utf-8-sig"))
w.writerow(["Chi tiết", "Số lượng", "Dài mm", "Rộng mm", "Cao mm", "Thể tích cm3", "Gam mỗi cái (PETG đặc)", "Cạnh hở"]); w.writerows(rows)
for r in rows: print(*r)
print("tổng gam nếu in đặc", round(tot))
