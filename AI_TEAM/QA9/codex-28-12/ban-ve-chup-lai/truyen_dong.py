"""Gá động cơ + trục bánh (BX) và thang nâng bóng (TH) cho QA9 F1-610 (mm).

Hệ trục CAD: x = Z web (trước), y = X web (trái), z = Y web (lên).
Sửa 4 lỗi truyền động: trục bánh dài, khớp nối M3 không chồng puly, căng đai 610, ổ bi ở hai má thang.
Kích thước động cơ TT, khớp nối, puly có nhãn ĐO phải đo hàng thật trước khi gửi in.
"""
import math

import build123d as bd
from cad import model
from tay_co import box, cyl_y, lab, on_bed, prism_y

FIT = 0.1
BRG = 16.0 + FIT                    # 625ZZ 5x16x5
from kich_thuoc import CPL_D, CPL_L, TT_AX, TT_END, TT_HOLE_N, TT_HOLE_U, TT_W

# ============================ BX: BÁNH XE ============================
WX, WZ = -70.0, 32.5                # trục bánh
BX_BOLTS = [(-51.5, 32.5 - 8.65), (-51.5, 32.5 + 8.65), (-88.5, 32.5 - 8.65), (-88.5, 32.5 + 8.65)]


def bx_outer():
    """BX1: gối trục bánh liền khối, úp mặt ngoài dầm. Hai ổ 625 cách tâm 11 mm."""
    b = box(-94.5, -45.5, 84, 89, 18.5, 45.5)
    b += cyl_y(WX, WZ, 26, 84, 106)
    for a, c in ((-92, -83), (-57, -48)):                              # gân ngang hai bên
        sg = -1 if a < WX else 1
        x0, x1 = WX + sg * 11, WX + sg * 23
        pts = [(x0, 88.9), (x1, 88.9), (x0, 103)]
        f = bd.make_face(bd.Polyline(*[bd.Vector(p[0], p[1], WZ - 2.5) for p in pts], close=True))
        b += bd.extrude(f, amount=5, dir=(0, 0, 1))
    b -= cyl_y(WX, WZ, BRG, 80, 95)                                    # ổ trong, lùa từ phía dầm
    b -= cyl_y(WX, WZ, 13, 80, 110)
    b -= cyl_y(WX, WZ, BRG, 101, 110)                                  # ổ ngoài
    b -= bd.Pos(WX, 86, 45) * bd.Cylinder(2.2, 26)                     # lỗ siết vít khớp nối
    for x, z in BX_BOLTS:
        b -= cyl_y(x, z, 3.4, 80, 110)
    return lab(b, "BX1_goi_truc_banh", "#334155")


def bx_inner():
    """BX2: tấm đệm giữa động cơ TT và mặt trong dầm."""
    b = box(-93.5, -45.5, 71.4, 80, 19.6, 45.5)
    b -= cyl_y(WX, WZ, 15, 60, 90)
    b -= bd.Pos(WX, 78, 45) * bd.Cylinder(2.2, 26)
    for x, z in BX_BOLTS:
        b -= cyl_y(x, z, 3.4, 60, 90)
    for x, z in BX_BOLTS[2:]:
        b -= cyl_y(x, z, 6.6, 60, 75)                                  # chìm đầu vít sau hộp số
    return lab(b, "BX2_dem_dong_co", "#475569")


def bx_bought():
    sh = lab(cyl_y(WX, WZ, 5, 83, 138), "MUA_truc_D5x55", "#e2e8f0")
    out = [sh]
    for y in (90, 101):
        out.append(lab(cyl_y(WX, WZ, 16, y, y + 5) - cyl_y(WX, WZ, 5, y - 1, y + 6), "MUA_625ZZ", "#cbd5e1"))
    c = cyl_y(WX, WZ, CPL_D, 75, 89) - cyl_y(WX, WZ, 5, 82.9, 90) - cyl_y(WX, WZ, 5.4, 70, 80.6)
    out.append(lab(c, "MUA_khop_noi", "#d97706"))
    tt = box(-81, -38.5, 52.6, 71.4, 21.3, 43.7) + cyl_y(WX, WZ, 5.4, 71.4, 80.5)
    tt += box(-38.5, -16.5, 53.1, 70.9, 22.3, 42.7)
    for x, z in BX_BOLTS[:2]:
        tt -= cyl_y(x, z, 3.2, 50, 75)
    out.append(lab(tt, "MUA_TT_1_90", "#eab308"))
    out.append(lab(cyl_y(WX, WZ, 65, 111, 133) - cyl_y(WX, WZ, 13, 105, 140), "MUA_banh_65", "#1e293b"))
    out.append(lab(cyl_y(WX, WZ, 13, 109.5, 134.5) - cyl_y(WX, WZ, 5, 105, 140), "MUA_moay_o", "#d97706"))
    r = box(-145, 95, 80, 84, 7, 62) - cyl_y(WX, WZ, 14, 70, 90)
    for x, z in BX_BOLTS:
        r -= cyl_y(x, z, 3.4, 70, 90)
    out.append(lab(r, "THAM_CHIEU_dam_trai", "#94a3b8"))
    return out


# ============================ TH: THANG NÂNG ============================
LO, HI = (0.0, 48.0), (60.0, 310.22)               # (x, z) trục BSLO, BSHI
E_LEN = math.hypot(HI[0] - LO[0], HI[1] - LO[1])   # 269,0
UX, UZ = (HI[0] - LO[0]) / E_LEN, (HI[1] - LO[1]) / E_LEN
T = 5.5
ADJ = 3.0                                          # hành trình căng đai mỗi phía
N0, N1 = -17.0, 10.0


def P(u, n):
    return LO[0] + u * UX + n * UZ, LO[1] + u * UZ - n * UX


class Side:
    """w: khoảng cách từ mặt trong má thang ra ngoài."""
    def __init__(self, left):
        self.y0, self.s, self.left = (12.5, 1, True) if left else (-52.5, -1, False)

    def y(self, w): return self.y0 + self.s * w
    def cyl(self, u, n, d, w0, w1): return cyl_y(*P(u, n), d, self.y(w0), self.y(w1))
    def slab(self, u0, u1, n0, n1, w0, w1):
        return prism_y([P(u0, n0), P(u1, n0), P(u1, n1), P(u0, n1)], self.y(w0), self.y(w1))
    def slot(self, u, n, d, r, w0, w1):
        return self.cyl(u - r, n, d, w0, w1) + self.cyl(u + r, n, d, w0, w1) + self.slab(u - r, u + r, n - d / 2, n + d / 2, w0, w1)
    def wbox(self, x0, x1, w0, w1, z0, z1): return box(x0, x1, self.y(w0), self.y(w1), z0, z1)


CUT = 139.0                                        # chỗ tách đôi má thang
JOINT = [(u, n) for u in (127.5, 150.5) for n in (-6.5, 6.0)]
CLAMPS = [(119.0, 13.7), (244.3, 39.4)]            # (z, x) lỗ bắt gá dẫn trước M3 có sẵn
SCR = [(11, 7), (11, -7), (-11, 7), (-11, -7)]     # vít kẹp con trượt


def th_plate(left):
    s = Side(left)
    b = s.slab(0, E_LEN + 19, N0, N1, 0, T) + s.slab(E_LEN - 24, E_LEN + 19, N0, 13, 0, T)
    b += s.cyl(0, 0, 34, 0, T)
    b += prism_y([(-14, 11), (32, 11), P(45, 10), P(45, -17), (-14, 34)], s.y(0), s.y(T))
    b += s.wbox(-14, 32, T - 0.5, 22, 11, 15)                          # đế bắt sàn
    b += s.slab(20 if left else 38, E_LEN - 26, N0, N0 + 4, T - 0.5, T + 9)            # gân đứng mép sau
    for x in (-14, 28):                                                # gân tam giác ở đế
        f = bd.make_face(bd.Polyline(*[bd.Vector(x, s.y(w), z) for w, z in ((T - .5, 14.5), (20, 14.5), (T - .5, 31))], close=True))
        b += bd.extrude(f, amount=4, dir=(1, 0, 0))
    b += s.cyl(0, 0, 24, 0, T + 3)                                     # gối BSLO
    if left:                                                           # khối đỡ động cơ M3, dày 18
        b += s.slab(11, 26, -14, 14, 0, 23.5) - s.cyl(0, 0, 25, T + 3, 30)
        for n in (-TT_HOLE_N, TT_HOLE_N):
            b -= s.cyl(TT_HOLE_U, n, 3.4, -1, 30)
            hx, hz = P(TT_HOLE_U, n)
            b -= bd.Pos(hx, s.y(1.3), hz) * bd.Rot(90, 0, 0) * bd.extrude(bd.RegularPolygon(3.25, 6), 1.3, both=True)
        b -= s.cyl(TT_HOLE_U, 0, 7, -1, 30)
    b -= s.cyl(0, 0, BRG, T + 3 - 5.2, 40)
    b -= s.cyl(0, 0, 10, -1, 40)
    # đầu trên: rãnh trục, bốn rãnh vít có hốc giữ đai ốc
    b -= s.slot(E_LEN, 0, 7, ADJ, -1, T + 1)
    for du, n in SCR:
        b -= s.slot(E_LEN + du, n, 3.4, ADJ, -1, T + 1)
        b -= s.slab(E_LEN + du - ADJ - 3.2, E_LEN + du + ADJ + 3.2, n - 2.85, n + 2.85, -1, 2.6)
    b += s.slab(E_LEN - 29, E_LEN - 22, -6, 6, T - 0.5, T + 8)         # vấu vít đẩy căng đai
    hx, hz = P(E_LEN - 25.5, 0)
    b -= bd.Pos(hx, s.y(T + 4), hz) * bd.Rot(0, math.degrees(math.atan2(UX, UZ)), 0) * bd.Cylinder(1.35, 12)
    for u in (40, 117, 161, 232):                                      # vít thanh giằng của vách lưng
        b -= s.cyl(u, -3, 3.4, -1, T + 1)
    for u, n in JOINT:                                                 # vít mối ghép giữa má, đai ốc chìm mặt trong
        b -= s.cyl(u, n, 3.4, -1, T + 1)
        b -= s.slab(u - 3.25, u + 3.25, n - 2.85, n + 2.85, -1, 2.6)
    for u in (62, 84, 106, 172, 216):                        # khoét nhẹ
        if u not in (84,): b -= s.cyl(u, -3, 12, -1, T + 1) if all(math.hypot(P(u, -3)[0] - x, P(u, -3)[1] - z) > 11 for z, x in CLAMPS) else s.cyl(u, -3, 0.01, -9, -8)
    for z, x in CLAMPS:
        b -= cyl_y(x, z, 3.4, s.y(-1), s.y(T + 1))
    for x in (-6, 10, 24):
        b -= bd.Pos(x, s.y(15), 13) * bd.Cylinder(1.7, 10)
    return lab(b, "TH1_ma_thang_trai" if left else "TH2_ma_thang_phai", "#334155")


def th_half(left, top):
    """Nửa má thang. Khung dẫn NB2 dày 5 mm ốp ngoài làm bản nối, 4 vít M3 cộng 2 vít thanh giằng."""
    s = Side(left)
    k = s.slab(CUT + .1, 400, -60, 60, -30, 60) if top else s.slab(-120, CUT - .1, -80, 80, -30, 60)
    q = th_plate(left) & k
    q = q if isinstance(q, bd.Shape) else bd.Compound(children=list(q))
    return lab(q, f"TH{1 if left else 2}{'B' if top else 'A'}_ma_thang", "#334155")


def th_slider(left):
    s = Side(left)
    b = s.slab(E_LEN - 15.5, E_LEN + 15.5, -11.5, 11.5, T, T + 6.5)
    b -= s.cyl(E_LEN, 0, BRG, T + 1.4, 40)
    b -= s.cyl(E_LEN, 0, 10, 0, 40)
    for du, n in SCR:
        b -= s.cyl(E_LEN + du, n, 3.4, 0, 40)
    return lab(b, "TH3_con_truot_cang_dai", "#f97316")


def th_bought():
    out = []
    for left in (True, False):
        s = Side(left)
        out.append(lab(s.cyl(0, 0, 16, T - 2.2, T + 2.8) - s.cyl(0, 0, 5, 0, 20), "MUA_625ZZ", "#cbd5e1"))
        out.append(lab(s.cyl(E_LEN, 0, 16, T + 1.4, T + 6.4) - s.cyl(E_LEN, 0, 5, 0, 20), "MUA_625ZZ", "#cbd5e1"))
    for bx in (-47, 7):
        for (x, z) in (LO, HI):
            p = cyl_y(x, z, 22.6, bx - 3.3, bx + 3.3) + cyl_y(x, z, 28.1, bx - 4.3, bx - 3.3) + cyl_y(x, z, 28.1, bx + 3.3, bx + 4.3)
            out.append(lab(p - cyl_y(x, z, 5, bx - 9, bx + 9), "MUA_puly_36T", "#d97706"))
    out.append(lab(cyl_y(*LO, 5, -94, 27), "MUA_truc_BSLO_D5x121", "#e2e8f0"))
    out.append(lab(cyl_y(*HI, 5, -65.5, 25.5), "MUA_truc_BSHI_D5x91", "#e2e8f0"))
    s = Side(True)
    c = cyl_y(*LO, CPL_D, 21.6, 35.6) - cyl_y(*LO, 5, 20, 27.1) - cyl_y(*LO, 5.4, 26.8, 40)
    out.append(lab(c, "MUA_khop_noi", "#d97706"))
    tt = s.slab(-TT_AX, TT_END, -11.2, 11.2, 23.5, 23.5 + TT_W) + s.slab(TT_END, 53.5, -10.2, 10.2, 24, 41.8)
    tt += cyl_y(*LO, 5.4, 27.1, 36)
    for n in (-TT_HOLE_N, TT_HOLE_N):
        tt -= s.cyl(TT_HOLE_U, n, 3.2, 20, 50)
    out.append(lab(tt, "MUA_M3_TT_1_90", "#eab308"))
    return out


def bx_parts(): return [bx_outer(), bx_inner()] + bx_bought()
def th_parts(): return [th_half(True, False), th_half(True, True), th_half(False, False), th_half(False, True), th_slider(True), th_slider(False)] + th_bought()


@model
def cum_banh_trai():
    return bd.Compound(label="cum_banh_trai", children=bx_parts())


@model
def cum_thang():
    return bd.Compound(label="cum_thang", children=th_parts())


def _flat(s, left, name):       # mặt trong má thang xuống bàn, dọc theo cạnh dài
    a = bd.Rot(0, 90 - math.degrees(math.atan2(UX, UZ)), 0) * s
    return on_bed(bd.Rot(90 if left else -90, 0, 0) * a, name)


@model
def BX1_in(): return on_bed(bd.Rot(90, 0, 0) * bx_outer(), "BX1_goi_truc_banh")
@model
def BX2_in(): return on_bed(bd.Rot(90, 0, 0) * bx_inner(), "BX2_dem_dong_co")
@model
def TH1_in(): return _flat(th_plate(True), True, "TH1_ma_thang_trai")
@model
def TH2_in(): return _flat(th_plate(False), False, "TH2_ma_thang_phai")
@model
def TH1A_in(): return _flat(th_half(True, False), True, "TH1A_ma_trai_duoi")
@model
def TH1B_in(): return _flat(th_half(True, True), True, "TH1B_ma_trai_tren")
@model
def TH2A_in(): return _flat(th_half(False, False), False, "TH2A_ma_phai_duoi")
@model
def TH2B_in(): return _flat(th_half(False, True), False, "TH2B_ma_phai_tren")
@model
def TH3_in(): return _flat(th_slider(True), True, "TH3_con_truot")


if __name__ == "__main__":
    cum_banh_trai(); cum_thang(); BX1_in(); BX2_in(); TH1_in(); TH2_in(); TH1A_in(); TH1B_in(); TH2A_in(); TH2B_in(); TH3_in()
