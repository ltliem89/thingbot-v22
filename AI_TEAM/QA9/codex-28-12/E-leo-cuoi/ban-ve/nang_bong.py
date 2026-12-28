"""Dòng bóng QA9 (mm): khung dẫn NB2, tấm dẫn NB1, vách lưng NB3/NB4, cánh NB5, mui NB6, máng U NB7, tay gạt S3, trụ P1..P3.
x trước, y trái, z lên; (u, n) dọc và vuông góc thang như truyen_dong.
Sửa lỗi mẫu web: cánh khi vòng xuống phía sau đâm vào cầu đỉnh và 12 mm đầu máng. Nay máng bắt đầu ở x=12, nối bằng lưỡi rộng 13 lọt khe 16 giữa hai ngón cánh.
"""
import json, math, os

import build123d as bd
from cad import model
import truyen_dong as td
from truyen_dong import E_LEN, HI, JOINT, P, T, Side
from tay_co import box, cyl_y, lab, on_bed, prism_y
import xa_bong as xa
from kich_thuoc import TUBE_D

V, YC = bd.Vector, -20.0
TAN9 = math.tan(math.radians(9))
FT = lambda s: 317.733 - s * TAN9            # mặt sàn máng theo quãng đường s, s=0 tại x=28
S0, S_END = 16.0, 60 + math.pi * 60 + 146
RSW = 47.0                                   # bán kính quét cánh quanh BSHI (46) cộng 1
prism_un = lambda pts, y0, y1: prism_y([P(u, n) for u, n in pts], y0, y1)


def path(s):
    """-> x, y, hướng (dx, dy)"""
    if s <= 60: return 28 - s, YC, (-1, 0)
    if s <= 60 + math.pi * 60:
        f = math.pi + (s - 60) / 60
        return -32 + 60 * math.sin(f), 40 + 60 * math.cos(f), (math.cos(f), -math.sin(f))
    return -32 + s - 60 - math.pi * 60, 100.0, (1, 0)


# ---------------- khung dẫn NB2 (cũng là bản nối hai nửa má thang) ----------------
GB = [75, 125, 255]                          # vít giữ tấm dẫn, n = 50
HB = [272, 282]                              # vít giữ mui


def frame(left):
    s = Side(left); a, b_ = T, T + 5
    b = s.slab(60, 212, -12.5, 10, a, b_) + s.slab(60, 288, 45, 62, a, b_)
    for u0 in (62, 190):
        b += s.slab(u0, u0 + 20, 8, 47, a, b_)
    b += prism_un([(82, 9.5), (100, 9.5), (82, 27)], s.y(a), s.y(b_)) + prism_un([(190, 9.5), (172, 9.5), (190, 27)], s.y(a), s.y(b_))
    for z, x in td.CLAMPS: b -= cyl_y(x, z, 3.4, s.y(0), s.y(20))
    for u, n in JOINT + [(117, -3), (161, -3)] + [(u, 50) for u in GB] + [(u, 50) for u in HB]:
        b -= s.cyl(u, n, 3.4, 0, 20)
    if not left: b -= box(68, 92, -64, -60.2, 166, 214)            # chừa đuôi servo S4
    return lab(b, "NB2_khung_dan_" + ("trai" if left else "phai"), "#0f766e")


def guide():
    """NB1: tấm dẫn trước, chữ U rộng 76, vít ngang vào hai khung."""
    y0, y1 = -57.8, 17.8
    b = prism_un([(60, 58.4), (268, 58.4), (268, 61), (60, 61)], y0, y1)
    for ya, yb in ((y0, y0 + 4), (y1 - 4, y1)):
        b += prism_un([(60, 45), (268, 45), (268, 59), (60, 59)], ya, yb)
    for u in GB:
        b -= cyl_y(*P(u, 50), 3.4, -70, 30)
    for u in range(88, 262, 26):
        if abs(u - 125) > 8:
            for y in (-49, 9): b -= bd.Pos(P(u, 59.7)[0], y, P(u, 59.7)[1]) * bd.Rot(0, 90 - math.degrees(math.atan2(td.UZ, td.UX)) + 90, 0) * bd.Cylinder(4, 12)
    return lab(b, "NB1_tam_dan_truoc", "#38bdf8")


def back_wall(top):
    """NB3/NB4: vách lưng 12 mm lọt khe cánh, mỗi nửa hai thanh giằng nối hai má thang."""
    u0, u1, beams = (139.3, 262, (161, 232)) if top else (22, 138.7, (40, 117))
    b = prism_un([(u0, 13.3), (u1, 13.3), (u1, 15.7), (u0, 15.7)], -26, -14) + prism_un([(u0, 4), (u1, 4), (u1, 13.6), (u0, 13.6)], -21.5, -18.5)
    for u in beams:
        b += prism_un([(u - 5, -8), (u + 5, -8), (u + 5, 5), (u - 5, 5)], -52.3, 12.3)
        for y, sg in ((-52.3, 1), (12.3, -1)):
            b -= cyl_y(*P(u, -3), 3.4, y - sg, y + sg * 14)
            b -= prism_un([(u - 2.9, -9), (u + 2.9, -9), (u + 2.9, .2), (u - 2.9, .2)], y + sg * 7, y + sg * 9.8)
    return lab(b, "NB4_vach_lung_tren" if top else "NB3_vach_lung_duoi", "#94a3b8")


def paddle_local():
    """NB5: nửa cánh, gốc ở mặt lưng đai; X rộng, Y dọc đai, Z ra ngoài. Chân 6 x 6,5 dán keo lên lưng đai, CẦN THỬ."""
    b = box(-3, 3, -3.2, 3.2, 0.1, 3.5) + box(-3, 4.5, -3.2, 3.2, 3.2, 6) + box(-3, 16, -3.2, -.2, 3.2, 32.2) + box(-3, 16, -3.2, 5, 29.6, 32.2)
    return b


def paddles(phase=0.0):
    out, L, R = [], 610.0, 12.0
    for i in range(5):
        s = (phase + i * 122) % L; aH = math.pi * td.math.hypot(0, 11.46)
        if s < E_LEN: o, nn, t = (s, R), (0, 1), (1, 0)
        elif s < E_LEN + aH:
            a = (s - E_LEN) / 11.46; o, nn, t = (E_LEN + R * math.sin(a), R * math.cos(a)), (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        elif s < 2 * E_LEN + aH: o, nn, t = (2 * E_LEN + aH - s, -R), (0, -1), (-1, 0)
        else:
            a = math.pi + (s - 2 * E_LEN - aH) / 11.46; o, nn, t = (R * math.sin(a), R * math.cos(a)), (math.sin(a), math.cos(a)), (math.cos(a), -math.sin(a))
        x, z = P(*o); wn = (P(*nn)[0] - 0, P(*nn)[1] - 48); wt = (P(*t)[0], P(*t)[1] - 48)
        for y, sg in ((-47, 1), (7, -1)):
            loc = bd.Plane(origin=(x, y, z), x_dir=(0, sg, 0), z_dir=(wn[0], 0, wn[1])).location
            q = paddle_local()
            if sg < 0: q = bd.mirror(q, about=bd.Plane.XZ)
            q = loc * q
            out.append(lab(q, "NB5_nua_canh", "#f59e0b"))
    return out


HPT = [(116.4, 301.1), (117.2, 308.4), (116.9, 315.7), (115.8, 322.9), (113.7, 330.0), (110.7, 336.7), (106.9, 342.9), (102.3, 348.7), (97.1, 353.8),
       (91.2, 358.1), (84.8, 361.7), (78.0, 364.5), (70.9, 366.4), (63.7, 367.3), (56.0, 366.6), (48.0, 364.8), (40.0, 363.1), (32.0, 361.4), (-2, 356.0)]


def hood():
    """NB6: mui đỉnh. Hai váy bên chỉ nằm ngoài vòng quét cánh, giữ bóng không lệch trên lưỡi lược."""
    c = [P(269, 59.7)] + HPT
    def off(d):
        o = []
        for i, (x, z) in enumerate(c):
            a, b_ = c[max(i - 1, 0)], c[min(i + 1, len(c) - 1)]; l = math.hypot(b_[0] - a[0], b_[1] - a[1])
            o.append((x + d * (b_[1] - a[1]) / l, z - d * (b_[0] - a[0]) / l))
        return o
    I, O = off(-1.2), off(1.2)                                     # O: phía ngoài
    b = prism_y(I + O[::-1], -57.8, 17.8) & (box(40, 140, -60, 20, 250, 400) + box(-10, 41, -46.7, 6.7, 250, 400))
    I6 = off(8)
    for y0 in (-57.8, 14.8): b += prism_y(O[:16] + I6[:16][::-1], y0, y0 + 3)                # gân ngoài
    sk = prism_y([p for p in off(0)[8:]] + [(-2, 330), (60, 330), (97, 330)], -60, 20) - cyl_y(*HI, 2 * RSW, -70, 30)
    b += sk & (box(12.5, 97, 2.2, 4.7, 300, 400) + box(12.5, 97, -44.7, -42.2, 300, 400) + box(-2, 14, 3.8, 6.4, 330, 400) + box(-2, 14, -46.4, -43.8, 330, 400)
               + box(12.4, 14, 2.2, 6.4, 300, 400) + box(12.4, 14, -46.4, -42.2, 300, 400))
    for y0 in (-57.8, 13.8):
        b += prism_un([(268.8, 45), (287, 45), (287, 52), (278, 57.6), (268.8, 59.4)], y0, y0 + 4)
    for u in HB: b -= cyl_y(*P(u, 50), 3.4, -70, 30)
    b -= cyl_y(4, 341, 3.4, -60, 20)
    return lab(b, "NB6_mui_dinh", "#0ea5e9")


EARS = {"P1": (-32, -16, -55, -43.2), "P2": (-131, -113.5, 34, 46), "P3": (-38, -22, 63, 76.8)}


def ear_z(k):                                 # mặt dưới tai: dưới mọi điểm sàn máng quanh tai 0,6 mm
    s = {"P1": 60, "P2": 60 + math.pi * 60 * .5 + 8, "P3": 60 + math.pi * 60 + 10}[k]
    return round(FT(s) - 2.5 - .6, 2)


def trough():
    """NB7: máng U liền, lòng 44, thành 1,5, dốc 9 độ, có lưỡi lược và ba tai đỡ."""
    N = [S0 + (60 - S0) * i / 2 for i in range(2)] + [60 + math.pi * 60 * i / 24 for i in range(24)] + [60 + math.pi * 60, S_END]
    def ring(s, prof):
        x, y, (dx, dy) = path(s); nx, ny = dy, -dx; f = FT(s)
        return bd.make_face(bd.Polyline(*[V(x + nx * w, y + ny * w, f + h) for w, h in prof], close=True))
    def sweep(prof):
        q = [bd.loft([ring(a, prof), ring(c, prof)], ruled=True) for a, c in zip(N, N[1:])]
        return q[0].fuse(*q[1:])
    b = sweep([(-23.5, -2.5), (23.5, -2.5), (23.5, 30), (22, 30), (22, 0), (-22, 0), (-22, 30), (-23.5, 30)])
    tongue = prism_y([(12.5, FT(15.5)), (28, 317.73), (44, 321.1), (57, 324.4), (57, 320.5), (44, 314), (28, 308), (6, 306), (6, FT(22) - 1), (12.5, FT(15.5))][:-1], -26, -14)
    b += tongue
    for k, (x0, x1, y0, y1) in EARS.items():
        z = ear_z(k); e = box(x0, x1, y0, y1, z, z + 5)
        gx = (x0 + x1) / 2
        if k == "P2": e += prism_y([(-123, z + 4.5), (-114.6, z + 4.5), (-114.6, z + 16)], 38.5, 41.5) 
        else:
            yi = y1 if k == "P1" else y1
            f = bd.make_face(bd.Polyline(V(x0, y0 + 9, z + 4.5), V(x0, y1, z + 4.5), V(x0, y1, z + 17), close=True))
            e += bd.extrude(f, amount=3, dir=(1, 0, 0)) - bd.Pos(gx, y0 + 5, z) * bd.Cylinder(1.7, 20)
            e -= bd.Pos(gx, y0 + 5, z) * bd.Cylinder(1.7, 20)
        b += e
    b -= bd.Pos(-125, 40, ear_z('P2')) * bd.Cylinder(1.7, 20)
    b -= cyl_y(4, 341, 3.4, -60, 20)
    for px in (53, 67): b -= cyl_y(px, 272, 3.4, 121, 140)
    return lab(b, "NB7_mang_U", "#eab308")


# ---------------- trụ đỡ máng ----------------
POST = {"P1": ((-48, -65), 48.5), "P2": ((-138, 32), 66), "P3": ((-30, 97), 50)}
HOLE = {"P1": (-24, -50), "P2": (-125, 40), "P3": (-30, 68)}


def post_top(k):
    (x, y), _ = POST[k]; hx, hy = HOLE[k]; z = ear_z(k) - .3        # chừa 0,3 chêm đệm
    l = math.hypot(hx - x, hy - y); ux, uy = (hx - x) / l, (hy - y) / l
    b = bd.Pos(x, y, z - 11) * bd.Cylinder(8.6, 22) + bd.Pos(hx, hy, z - 4) * bd.Cylinder(6, 8)
    m = bd.make_face(bd.Polyline(*[V(x + ux * a + -uy * w, y + uy * a + ux * w, z - 8) for a, w in ((0, 7.5), (l, 6), (l, -6), (0, -7.5))], close=True))
    b += bd.extrude(m, amount=8, dir=(0, 0, 1))
    g = bd.make_face(bd.Polyline(*[V(x + ux * a - uy * 1.5, y + uy * a + ux * 1.5, zz) for a, zz in ((7, z - 21), (7, z - 7.5), (l - 6, z - 7.5))], close=True))
    b += bd.extrude(g, amount=3, dir=(uy, -ux, 0))
    b -= bd.Pos(x, y, z - 14) * bd.Cylinder(TUBE_D / 2 + .1, 20)
    b -= bd.Pos(hx, hy, z) * bd.Cylinder(1.7, 30)
    b -= bd.Pos(x, y, z - 14) * bd.Rot(0, 0, math.degrees(math.atan2(uy, ux)) + 90) * bd.Rot(0, 90, 0) * bd.Cylinder(1.6, 40)   # vít M3 xuyên ống
    return lab(b, k + "B_dau_tru_mang", "#0f766e")


def p2_base():
    x, y = POST["P2"][0]
    b = box(-132.8, -128, 23.5, 40.5, 48, 63) + box(-146, -128, 23.5, 40.5, 62.1, 66.1) + bd.Pos(x, y, 75) * bd.Cylinder(8, 22)
    b -= bd.Pos(x, y, 80) * bd.Cylinder(TUBE_D / 2 + .1, 28)
    for yy in (28, 36): b -= bd.Pos(-130, yy, 56) * bd.Rot(0, 90, 0) * bd.Cylinder(1.7, 20)
    b -= cyl_y(x, 78, 3.2, 0, 60)
    return lab(b, "P2A_de_tru_sau", "#0f766e")


def p3_base():
    x, y = POST["P3"][0]
    b = box(-39, -21, 84, 89, 46.5, 62) + box(-38, -22, 84, 97, 46.5, 56) + bd.Pos(x, y, 58.5) * bd.Cylinder(8.6, 24)
    b -= bd.Pos(x, y, 65) * bd.Cylinder(TUBE_D / 2 + .1, 30)
    for px in (-36, -24):
        b -= cyl_y(px, 59, 3.4, 70, 110)
    b -= bd.Pos(x, y, 65) * bd.Rot(0, 90, 0) * bd.Cylinder(1.6, 40)
    return lab(b, "P3A_de_tru_trai", "#0f766e")


def tubes():
    out = []
    for k, ((x, y), z0) in POST.items():
        L = ear_z(k) - .3 - 4 - z0
        out.append(lab(bd.Pos(x, y, z0 + L / 2) * (bd.Cylinder(5, L) - bd.Cylinder(4, L)), f"MUA_ong_nhom_10x1_L{L:.0f}", "#e2e8f0"))
    return out


# ---------------- tay gạt S3 ----------------
def rocker():
    cx, cz = xa.SX, xa.SZ
    b = cyl_y(cx, cz, 14, 76.4, 88)
    for dx, dz in ((-11.35, 12.1), (24.65, -18.1)):
        l = math.hypot(dx, dz); nx, nz = -dz / l * 3.2, dx / l * 3.2
        b += prism_y([(cx + nx, cz + nz), (cx - nx, cz - nz), (cx + dx - nx, cz + dz - nz), (cx + dx + nx, cz + dz + nz)], 83.5, 88) + cyl_y(cx + dx, cz + dz, 7.5, 83.5, 88)
        b -= cyl_y(cx + dx, cz + dz, 4.05, 80, 90)
    b -= cyl_y(cx, cz, 2.4, 70, 95) + cyl_y(cx, cz, 5.2, 82, 95)
    b -= cyl_y(cx, cz, 7.2, 76, 78.2)                                 # ổ cho moay-ơ sừng SG90, cắt sừng còn 6 mm rồi dán và bắt vít
    return lab(b, "S3R_tay_gat", "#dc2626")


def pins():
    return [lab(cyl_y(xa.SX + dx, xa.SZ + dz, 4, 83.5, 117.5), "MUA_chot_D4x34", "#e2e8f0") for dx, dz in ((-11.35, 12.1), (24.65, -18.1))]


def printed(): return [frame(True), frame(False), guide(), back_wall(False), back_wall(True), hood(), trough(), post_top("P1"), post_top("P2"), post_top("P3"), p2_base(), p3_base(), rocker()]
def parts(phase=0.0): return printed() + tubes() + pins() + paddles(phase)


@model
def cum_nang(): return bd.Compound(label="cum_nang", children=parts())


_up = lambda s: bd.Rot(0, 90 - math.degrees(math.atan2(td.UX, td.UZ)), 0) * s
@model
def NB1_in(): return on_bed(bd.Rot(0, 0, 0) * _up(guide()), "NB1_tam_dan_truoc")
@model
def NB2T_in(): return on_bed(bd.Rot(90, 0, 0) * _up(frame(True)), "NB2_trai")
@model
def NB2P_in(): return on_bed(bd.Rot(-90, 0, 0) * _up(frame(False)), "NB2_phai")
@model
def NB3_in(): return on_bed(bd.Rot(180, 0, 0) * _up(back_wall(False)), "NB3_vach_lung_duoi")
@model
def NB4_in(): return on_bed(bd.Rot(180, 0, 0) * _up(back_wall(True)), "NB4_vach_lung_tren")
@model
def NB5_in(): return on_bed(bd.Rot(90, 0, 0) * paddle_local(), "NB5_nua_canh")
@model
def NB6_in(): return on_bed(bd.Rot(90, 0, 0) * hood(), "NB6_mui_dinh")
@model
def NB7_in(): return on_bed(trough(), "NB7_mang_U")
@model
def P1B_in(): return on_bed(bd.Rot(180, 0, 0) * post_top("P1"), "P1B_dau_tru")
@model
def P2A_in(): return on_bed(p2_base(), "P2A_de_tru_sau")
@model
def P2B_in(): return on_bed(bd.Rot(180, 0, 0) * post_top("P2"), "P2B_dau_tru")
@model
def P3A_in(): return on_bed(bd.Rot(90, 0, 0) * p3_base(), "P3A_de_tru_trai")
@model
def P3B_in(): return on_bed(bd.Rot(180, 0, 0) * post_top("P3"), "P3B_dau_tru")
@model
def S3R_in(): return on_bed(bd.Rot(-90, 0, 0) * rocker(), "S3R_tay_gat")


if __name__ == "__main__":
    for f in (cum_nang, NB1_in, NB2T_in, NB2P_in, NB3_in, NB4_in, NB5_in, NB6_in, NB7_in, P1B_in, P2A_in, P2B_in, P3A_in, P3B_in, S3R_in): f()
