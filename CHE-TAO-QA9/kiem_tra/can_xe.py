"""Bao hình, khối lượng ước tính và trọng tâm cả xe ở tư thế xuất phát (PETG 1,27; mua theo bảng, còn lại theo khối)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import build123d as bd, lap_rap
RHO = [("truc_tang", 7.85), ("TT_1_90", 30), ("MG996R", 55), ("SG90", 9), ("ThingBot", 60), ("hop_pin", 60), ("thu_PS2", 15), ("cong_tac", 6), ("mut", .03), ("xop", .05), ("banh_65", 35), ("puly", 2.7), ("POM", 1.41), ("ong_vuong", 2.7), ("ong_trong", 2.7), ("ong_nhom", 2.7), ("nhom", 2.7), ("go", .6), ("horn", 2.7), ("khop_noi", 2.7), ("tang", 2.7)]
NHE = ("NB7", "NB1", "NB3", "NB4", "NB6", "FA1", "FA6", "K4", "K5", "E1", "E2", "E3", "TB1")   # in 3 vách, ruột 15%
TOP = []; DAC = 0
M = I = B = 0; X = Y = Z = 0; lo = [1e9] * 3; hi = [-1e9] * 3
for g, ps in lap_rap.groups().items():
    m0 = 0
    for p in ps:
        v = p.volume / 1000; c = p.center(bd.CenterOf.MASS)
        if p.label.startswith("MUA"):
            r = next((r for k, r in RHO if k in p.label), 7.8); m = r if r >= 6 and r != 7.8 else r * v
            B += m
        elif p.label.startswith("KL"): m = (7.85 if "thep" in p.label else 2.7) * v; B += m
        elif p.label.startswith(("CO", "MEM", "LA")): m = 0
        else:                                       # vỏ 4 thành x 0,42 = 1,7 mm mỗi mặt, ruột 30%
            nhe = p.label.startswith(NHE); sh = min(v, p.area * (1.3 if nhe else 1.7) / 1000); m = 1.27 * (sh + (.15 if nhe else .3) * (v - sh)); I += m; DAC += 1.27 * v
        TOP.append((round(m), p.label)); m0 += m; X += m * c.X; Y += m * c.Y; Z += m * c.Z
        b = p.bounding_box(); L = (b.min.X, b.min.Y, b.min.Z); H = (b.max.X, b.max.Y, b.max.Z)
        if L[0] < -147 or H[0] > 150 or H[2] > 465: print("ngoài khung:", p.label, [round(q, 1) for q in L + H])
        else: lo = [min(a, q) for a, q in zip(lo, L)]; hi = [max(a, q) for a, q in zip(hi, H)]
    print(g, round(m0), "g")
M = I + B; print("in đặc", round(DAC)); print("in vỏ 1,7 ruột 30%", round(I), "mua và kim loại", round(B), "tổng", round(M), "g; chưa gồm caster, dây, vít, đai, bóng"); print("trọng tâm x %.0f y %.0f z %.0f" % (X / M, Y / M, Z / M)); print("bao", [round(b - a, 1) for a, b in zip(lo, hi)], "x", round(lo[0], 1), round(hi[0], 1))
print(sorted(TOP, reverse=True)[:34])
