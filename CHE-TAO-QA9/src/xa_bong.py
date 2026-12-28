"""Cụm xả bóng QA9: máng S1 bốn tư thế, chụp cứng XA6, cửa S3 hạ 8 mm, hai trụ đỡ (mm). x trước, y trái, z lên.

Dốc 28 độ cho Rãnh 3 (vít cữ trái trên khay tì chân núi), 36 độ cho Rãnh 2, 62 độ cho Rãnh 1 (vít cữ tỳ vách Rãnh 2), 68 độ cho ô Chữa Cháy, -90 độ khi gập.
"""
import math

import build123d as bd
from cad import model
from khung import POST3_B, S1_B
from tay_co import (drive_plate, FIT, HORN_D, HORN_PCD, MG_EAR, MG_L, MG_OFF, MG_P1, MG_P2, MG_W, SG_EAR, SG_L, SG_OFF, SG_P, SG_W,
                    box, cyl_y, lab, on_bed, prism_y)

CX, CZ = 114.5, 255.0            # trục máng S1
A_NUI3, A_NUI, A_NUI1, A_THA, A_GAP = 28.0, 36.0, 62.0, 68.0, -90.0   # Rãnh 3 (vít cữ trái tì chân núi), Rãnh 2, Rãnh 1, ô Chữa Cháy, gập
LEN = 132.0
YI = (75.5, 124.5)               # lòng máng, ôm ngoài máng U (76,5..123,5)
SX, SZ = 87.0, 305.3 - 8.0       # trục S3 hạ 8 mm: giữa khoảng 7..9 đã mô phỏng đạt, chừa sai số lắp
T1, T3 = (57.0, 60.0), (58.5, 122.0)          # tâm hai ống Ø10
E1 = 58.0                        # mặt tựa tai servo S1
TUBE = 10.2


def zc(x, y, d, z0, z1): return bd.Pos(x, y, (z0 + z1) / 2) * bd.Cylinder(d / 2, z1 - z0)
def yb(x, z, d, y0, y1): return cyl_y(x, z, d, y0, y1)


XP_B = [(30, 13), (62, 13)]      # hai vít M3 giữ má máng vào tấm thép


def chute_local():
    """Gốc tại trục quay, u = +x dọc máng, z = pháp tuyến đáy."""
    a, b_ = YI
    b = box(5, LEN, a - 2, b_ + 2, -4, -1.5)
    for y0, y1 in ((a - 2, a), (b_, b_ + 2)):
        b += prism_y([(1, -4), (LEN, -4), (LEN, 28), (66, 28), (58, 20), (30, 20), (14, 9), (1, 9)], y0, y1)
        b += cyl_y(0, 0, 26, y0, y1)
    for u, z in HB_: b -= cyl_y(u, z, 3.4, a - 5, b_ + 5)       # vít giữ chụp XA6
    b += cyl_y(0, 0, 14, b_ + 2, b_ + 3)
    for k in range(4):                                          # lỗ thò đầu vít chìm của tấm thép truyền lực
        an = math.radians(45 + 90 * k); b -= cyl_y(HORN_PCD / 2 * math.cos(an), HORN_PCD / 2 * math.sin(an), 6.6, a - 5, a + 5)
    for u, n in XP_B: b -= cyl_y(u, n, 3.4, a - 5, a + 5)
    b -= cyl_y(0, 0, 9, a - 5, a + 5)
    b -= cyl_y(0, 0, 5.0, b_ - 5, b_ + 10)                      # bu lông M5 làm ngõng
    for u in range(24, 112, 22):
        b -= bd.Pos(u, 100, -3) * bd.Box(12, 30, 10)            # khoét đáy, bóng Ø40 lăn trên hai mép
    return b


HB_ = [(114, 4), (114, 20), (126, 12)]
FOAM = 3.0


def hood_local():
    """XA6: chụp cứng gập 25 độ, dài 60, lòng 46 sau khi lót xốp 3 mm mặt trước. IN THỬ TRƯỚC, thử với 20 bóng."""
    c, s_ = math.cos(math.radians(25)), math.sin(math.radians(25))
    a, b_ = YI; A = (LEN + .3, -1.5); w = 46 + FOAM
    at = lambda t, n: (A[0] + t * c + n * s_, A[1] - t * s_ + n * c)
    tb = (118 - A[0] - w * s_) / c                                 # mặt trước kéo ngược về u=118
    side = [A, at(60, 0), at(60, w + 2), at(tb, w + 2), (118, 28.3), (LEN + .3, 28.3)]
    b = prism_y([at(0, 0), at(60, 0), at(60, -2), at(1.2, -2)], a - 2, b_ + 2) + prism_y([at(tb, w), at(60, w), at(60, w + 2), at(tb, w + 2)], a - 2, b_ + 2)
    for y0, y1, t0, t1 in ((a - 2, a, a - 4.2, a - 2.1), (b_, b_ + 2, b_ + 2.1, b_ + 4.2)):
        b += prism_y(side, y0, y1)
        b += prism_y([(108, -1), (LEN + 8, -1), (LEN + 8, 40), (118, 40), (108, 26)], t0, t1) + prism_y([(LEN + .4, 0), (LEN + 8, 0), (LEN + 8, 40), (118, 40), (118, 28.4), (LEN + .4, 28.4)], min(y0, t0), max(y1, t1))
    for u, z in HB_: b -= cyl_y(u, z, 3.4, a - 9, b_ + 9)
    p, q = at(8, w + 1.3), at(58, w + 1.3); p2, q2 = at(8, w + 3), at(58, w + 3)
    b -= prism_y([p, q, q2, p2], 99.4, 100.6)                       # rãnh ngắm giữa máng, tô màu để căn với tâm núi
    for y in (a - 5.7, b_ + 5.7):                                   # ụ ren M3x25: vít cữ Rãnh 1, đầu vít tỳ vách Rãnh 2, chỉnh ra vào +-5 mm
        for d, sg, n0, n1 in ((8, 1, 36, 51), (2.6, -1, 30, 60)):
            m = at(50, (n0 + n1) / 2); q = bd.Pos(m[0], y, m[1]) * bd.Rot(0, 25, 0) * bd.Cylinder(d / 2, n1 - n0)
            b = b + q if sg > 0 else b - q
    return b


def foam():
    c, s_ = math.cos(math.radians(25)), math.sin(math.radians(25)); A = (LEN + .3, -1.5)
    at = lambda t, n: (A[0] + t * c + n * s_, A[1] - t * s_ + n * c)
    return prism_y([at(2, 46.1), at(59, 46.1), at(59, 48.9), at(2, 48.9)], YI[0] + .5, YI[1] - .5)


def stop_screws():
    A = (LEN + .3, -1.5); c, s_ = math.cos(math.radians(25)), math.sin(math.radians(25)); o = []
    for y in (YI[0] - 5.7, YI[1] + 5.7):
        n = 47.0; o.append(bd.Pos(A[0] + 50 * c + n * s_, y, A[1] - 50 * s_ + n * c) * bd.Rot(0, 25, 0) * bd.Cylinder(1.3, 26))
    return o


def place_chute(s, ang): return bd.Pos(CX, 0, CZ) * bd.Rot(0, ang, 0) * s


def head_post():
    """XA2: đầu trụ, giữ S1 (MG996R) và S3 (SG90) trên một tấm liền."""
    x, y = T1
    b = prism_y([(48, 226), (72, 226), (133, 240), (133, 270), (106, 276), (106, 310), (62, 310), (48, 285)], E1, E1 + 8)
    b -= box(60, 110, E1 + 6.75, E1 + 9, 277, 320)              # chỗ S3 mỏng 6,75
    b += zc(x, y, 19, 226, 284) + box(x - 9, x + 9, 45, 56, 226, 270)
    b += prism_y([(66, 226), (72, 226), (128, 239), (128, 243), (66, 232)], E1 - 8, E1 + .5)
    bx = CX - MG_OFF
    b -= box(bx - MG_L / 2 - .4, bx + MG_L / 2 + .4, 40, 80, CZ - MG_W / 2 - .35, CZ + MG_W / 2 + .35)
    for sx in (-1, 1):
        for dz in (-MG_P2 / 2, MG_P2 / 2):
            for k in (-1, 0, 1): b -= yb(bx + sx * MG_P1 / 2 + k, CZ + dz, 3.4, 40, 80)
    sc = SX - SG_OFF
    b -= box(sc - SG_L / 2 - .3, sc + SG_L / 2 + .3, 40, 80, SZ - SG_W / 2 - .25, SZ + SG_W / 2 + .25)
    for sx in (-1, 1):
        for k in (0, .5): b -= yb(sc + sx * (SG_P / 2 + k), SZ, 2.0, 40, 80)
    b -= zc(x, y, TUBE, 200, 280)
    b -= box(x - .75, x + .75, 40, y, 220, 290)                 # khe kẹp
    return lab(b, "XA2_dau_tru_S1_S3", "#334155") - bd.Pos(x, 49.8, 236) * bd.Rot(0, 90, 0) * bd.Cylinder(1.7, 40) - bd.Pos(x, 49.8, 260) * bd.Rot(0, 90, 0) * bd.Cylinder(1.7, 24)


def base_post():
    x, y = T1
    b = box(43, 81, 44.5, 78, 11, 15) + zc(x, y, 19, 11, 48)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        p = [(8, 14.5), (18, 14.5), (8, 40)]
        f = bd.make_face(bd.Polyline(*[bd.Vector(q[0], -2, q[1]) for q in p], close=True))
        b += bd.Pos(x, y, 0) * bd.Rot(0, 0, math.degrees(math.atan2(dy, dx))) * bd.extrude(f, amount=4, dir=(0, 1, 0))
    b -= zc(x, y, TUBE, 13, 60)
    for px, py in S1_B: b -= zc(px, py, 3.4, 5, 20)
    b -= yb(x, 36, 3.4, 40, 80)                                 # chốt M3 xuyên ống
    return lab(b, "XA3_de_tru_S1", "#334155")


def base_post3():
    x, y = T3
    b = box(38, 59, 84, 89, 45, 62.5) + box(45, 59, 88, 124, 45, 60) + zc(x, y, 19, 45, 72)
    b -= zc(x, y, TUBE, 48, 90)
    b -= box(49, 55, 93, 110, 40, 70)                           # khoét nhẹ
    for px, pz in POST3_B:
        b -= yb(px, pz, 3.4, 80, 100)
        b -= yb(px, pz, 6.6, 89, 99)
    b -= bd.Pos(x, y, 66) * bd.Rot(90, 0, 0) * bd.Cylinder(1.7, 40)
    return lab(b, "XA4_de_tru_trai", "#334155")


def bearing_arm():
    """XA5: tay đỡ ngõng trái của máng S1, kẹp trên ống trái."""
    x, y = T3
    b = zc(x, y, 19, 234, 256.5) + box(58.5, CX, 128, 134, 243, 259) + cyl_y(CX, CZ, 24, 128, 134) + box(58.5, 67, 122, 134, 243, 256.5)
    b += box(44, 56, y - 6, y + 6, 234, 254)
    b += box(48, 72, 124.0, 134, 256, 278) - box(40, 80, 128, 140, 259, 290)   # má bắt thành máng U bằng 2 vít M3
    b -= zc(x, y, TUBE, 230, 254.5)
    for px in (53, 67): b -= cyl_y(px, 272, 3.4, 110, 140)
    b -= box(x - 20, x, y - .75, y + .75, 230, 255.5)
    b -= bd.Pos(48.8, y, 244) * bd.Rot(90, 0, 0) * bd.Cylinder(1.7, 40)
    b -= cyl_y(CX, CZ, 16.1, 128.9, 140)
    b -= cyl_y(CX, CZ, 10, 120, 140)
    return lab(b, "XA5_tay_do_mang", "#475569")


def bought(ang):
    out = [lab(zc(*T1, 10, 13, 279) - zc(*T1, 8, 12, 281), "MUA_ong_nhom_10x1_L266", "#e2e8f0"),
           lab(zc(*T3, 10, 48, 254) - zc(*T3, 8, 47, 255), "MUA_ong_nhom_10x1_L206", "#e2e8f0")]
    bx = CX - MG_OFF
    b = box(bx - MG_L / 2, bx + MG_L / 2, 26, 64, CZ - MG_W / 2, CZ + MG_W / 2) + box(bx - MG_EAR / 2, bx + MG_EAR / 2, E1 - 4.6, E1 - 2, CZ - MG_W / 2, CZ + MG_W / 2)
    out.append(lab(b, "MUA_S1_MG996R", "#1f2937"))
    out.append(lab(cyl_y(CX, CZ, HORN_D, 68.5, 71.5) + cyl_y(CX, CZ, 9, 64, 68.5), "MUA_dia_horn_25T", "#cbd5e1"))
    sc, F = SX - SG_OFF, E1 + 6.75
    b = box(sc - SG_L / 2, sc + SG_L / 2, F - 16, F + 6.7, SZ - SG_W / 2, SZ + SG_W / 2) + box(sc - SG_EAR / 2, sc + SG_EAR / 2, F, F + 2.5, SZ - SG_W / 2, SZ + SG_W / 2)
    b += cyl_y(SX, SZ, 6, F + 6.7, F + 11)
    out.append(lab(b, "MUA_S3_SG90", "#1d4ed8"))
    out.append(lab(cyl_y(CX, CZ, 16, 128.9, 133.9) - cyl_y(CX, CZ, 5, 120, 140), "MUA_625ZZ", "#cbd5e1"))
    return out


def parts(ang=A_NUI):
    return [lab(place_chute(chute_local(), ang), "XA1_mang_S1", "#f97316"), lab(place_chute(hood_local(), ang), "XA6_chup_IN_THU", "#fb923c"), lab(place_chute(foam(), ang), "MUA_xop_3mm", "#fde68a"), head_post(), base_post(), base_post3(), bearing_arm(),
            lab(place_chute(drive_plate(XP_B, 14, 71.5, 73.5), ang), "KL_tam_S1_thep_2", "#94a3b8")] + [lab(place_chute(q, ang), "MUA_vit_cu_M3x25", "#dc2626") for q in stop_screws()] + bought(ang)


@model
def xa_nui(): return bd.Compound(label="xa_nui", children=parts(A_NUI))
@model
def xa_tha(): return bd.Compound(label="xa_tha", children=parts(A_THA))
@model
def xa_nui3(): return bd.Compound(label="xa_nui3", children=parts(A_NUI3))
@model
def xa_gap(): return bd.Compound(label="xa_gap", children=parts(A_GAP))
@model
def XA1_in(): return on_bed(bd.Rot(0, 90, 0) * chute_local(), "XA1_mang_S1")
@model
def XA6_in(): return on_bed(bd.Rot(0, 115, 0) * hood_local(), "XA6_chup_IN_THU")
@model
def XA2_in(): return on_bed(bd.Rot(-90, 0, 0) * head_post(), "XA2_dau_tru_S1_S3")
@model
def XA3_in(): return on_bed(base_post(), "XA3_de_tru_S1")
@model
def XA4_in(): return on_bed(base_post3(), "XA4_de_tru_trai")
@model
def XA5_in(): return on_bed(bearing_arm(), "XA5_tay_do_mang")


if __name__ == "__main__":
    xa_nui(); xa_nui3(); XA6_in(); xa_tha(); xa_gap(); XA1_in(); XA2_in(); XA3_in(); XA4_in(); XA5_in()
