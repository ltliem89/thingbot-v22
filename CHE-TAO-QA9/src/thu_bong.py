"""Miệng thu QA9 (mm): khay phễu TB1, gối rulo phụ TB2, lõi rulo TB3/TB4, gá đảo chiều RV1/RV2 (căng đai 300 bằng cách xoay quanh BSLO)."""
import math
import build123d as bd
from cad import model
from tay_co import box, cyl_y, lab, on_bed, prism_y
from khung import RA, RF, slot_z
from kich_thuoc import B625_D

WR = [(129, -87.5), (118.5, -85), (109, -80.9), (100, -76), (90.5, -70), (81, -64), (72, -58), (63, -53), (53.5, -49), (45, -46.6), (33.8, -44.6)]
WL = [(129, 87.5), (118.5, 82), (108.5, 74.2), (99, 64.8), (90, 54), (81, 42.5), (72, 31.2), (62.5, 21.2), (53.5, 13), (44.7, 7.3), (33.8, 4.5)]
REV = (0.55, 67.99)
LOCK = [(-8.0, 26.4), (2.0, 25.1)]
plate = lambda pts, z0, z1: bd.extrude(bd.make_face(bd.Polyline(*[bd.Vector(x, y, z0) for x, y in pts], close=True)), amount=z1 - z0, dir=(0, 0, 1))


def tray():
    W = 1.2
    out = plate([(x, y - W) for x, y in WR] + [(x, y + W) for x, y in WL[::-1]], 3, 29) + box(64, 80, -80, -60, 11, 14) + box(35, 45, 5, 43, 11, 14)
    inn = plate([(x + (9 if i == 0 else 0) + (-6 if i == 10 else 0), y + W) for i, (x, y) in enumerate(WR)] + [(x + (9 if i == 0 else 0) + (-6 if i == 10 else 0), y - W) for i, (x, y) in reversed(list(enumerate(WL)))], 3, 40)
    ramp = prism_y([(125, 3), (125, 5.0), (104, 6.6), (84, 8.4), (68, 11), (56, 14.5), (44, 20), (30, 20.5), (30, 3)], -100, 100)
    b = (out - inn) + (plate([(x + (4 if i == 0 else 0), y - .2) for i, (x, y) in enumerate(WR)] + [(x + (4 if i == 0 else 0), y + .2) for i, (x, y) in reversed(list(enumerate(WL)))], 3, 29) & ramp)
    b -= plate([(x, y + W) for x, y in WR] + [(x, y - W) for x, y in WL[::-1]], 20.6, 40)
    for x, y in ((68, -74), (75, -74), (40, 27), (40, 38)): b -= bd.Pos(x, y, 12) * bd.Cylinder(1.7, 12)
    hol = prism_y([(98, 2.9), (98, 4.3), (84, 6), (68, 8.8), (56, 12.3), (44, 17.8), (37, 18.2), (37, 2.9)], -100, 100)
    hol &= plate([(x, y + 2.5) for x, y in WR] + [(x, y - 2.5) for x, y in WL[::-1]], 2.9, 29)       # rỗng đáy, sàn dày 2,2
    for y in (-55, -42, -20, 2, 24): hol -= box(30, 104, y - .8, y + .8, 0, 30)
    hol -= box(76, 77.6, -100, 100, 0, 30) + box(52, 53.6, -100, 100, 0, 30)
    b -= hol
    b -= cyl_y(0, 48, 93, -60, 20)                                 # chừa vòng quét cánh ở chân thang
    for sg in (1, -1):                                             # hai ụ ren giữ vít cữ tì chân núi (trái: xả bóng, phải: cắm cờ), chỉnh ra vào +-5
        b += bd.Pos(120, sg * 93, 10) * bd.Rot(0, 90, 0) * bd.Cylinder(4.5, 18) + plate([(111, sg * 82), (111, sg * 93), (129, sg * 93), (129, sg * 87.8)][::sg], 5.5, 14.5)
        b -= bd.Pos(120, sg * 93, 10) * bd.Rot(0, 90, 0) * bd.Cylinder(1.3, 40)
    return lab(b, "TB1_khay_mieng", "#f97316")


STOP_X = {1: 145.0, -1: 135.0}   # đầu vít trái: d=-7 khi xả bóng (tâm núi ở y=100); đầu vít phải: d=-17 khi cắm cờ (tâm núi ở y=-87)


def stop_screws():
    """Khi xả, vít phải nằm ngoài phần thẳng của núi nên không thể cùng chạm, trừ khi đặt cữ giữa miệng thu."""
    o = []
    for sg, x in STOP_X.items():
        l = 30 if sg > 0 else 25
        o.append(lab(bd.Pos(x - 2.4 - l / 2, sg * 93, 10) * bd.Rot(0, 90, 0) * bd.Cylinder(1.3, l) + bd.Pos(x - 1.2, sg * 93, 10) * bd.Rot(0, 90, 0) * bd.Cylinder(3, 2.4), "MUA_vit_cu_M3x%d" % l, "#dc2626"))
    return o


def assist_post():
    b = box(34, 60, -60.5, -55.3, 11, 80) + box(59, 77.5, -60.5, -55.3, 31, 80) + box(34, 61, -69, -60, 11, 15)
    for x in (34, 47): b += bd.extrude(bd.make_face(bd.Polyline(bd.Vector(x, -60.2, 14.5), bd.Vector(x, -68.5, 14.5), bd.Vector(x, -60.2, 40), close=True)), amount=4, dir=(1, 0, 0))
    b -= slot_z(*RA, B625_D + .2, -70, -50)
    b -= cyl_y(46, 62, 14, -70, -50) + cyl_y(46, 42, 12, -70, -50)
    for x in (39, 56): b -= bd.Pos(x, -65, 13) * bd.Cylinder(1.7, 12)
    return lab(b, "TB2_goi_rulo_phu", "#475569")


def core(d, bore, L):
    b = bd.Cylinder(d / 2, L) - bd.Cylinder(bore / 2 + .1, L + 2)
    if d > 15:                                                       # rỗng giữa, moay-ơ 14 mm hai đầu, chuyển tiếp 45 độ để in đứng
        h = L / 2 - 14
        b -= bd.Cylinder(d / 2 - 2, 2 * h) + bd.Pos(0, 0, h + 2.4) * bd.Cone(d / 2 - 2, bore / 2 + .1, 4.9) + bd.Pos(0, 0, -h - 2.4) * bd.Cone(bore / 2 + .1, d / 2 - 2, 4.9)
    for z in (-L / 2 + 6, L / 2 - 6): b -= bd.Pos(0, d / 2, z) * bd.Rot(90, 0, 0) * bd.Cylinder(1.35, d)
    return b


def rollers(lf=0, la=0):
    r = lambda s, y, c: bd.Pos(c[0], y, c[1]) * bd.Rot(90, 0, 0) * s
    f, a = (RF[0], RF[1] + lf), (RA[0], RA[1] + la)
    ring = lambda c, D, d, y0, y1: cyl_y(*c, D, y0, y1) - cyl_y(*c, d, y0 - 1, y1 + 1)
    out = [lab(r(core(20, 6, 156), 0, f), "TB3_loi_rulo_truoc", "#a3a3a3"), lab(r(core(12, 5, 52), -20, a), "TB4_loi_rulo_phu", "#a3a3a3"),
           lab(ring(f, 60, 20.2, -78, 78), "MUA_mut_D60x156", "#fbbf24"), lab(ring(a, 32, 12.2, -46, 6), "MUA_mut_D32x52", "#fbbf24"),
           lab(cyl_y(*f, 6, -96, 98), "MUA_truc_rulo_D6x194_nhom", "#e2e8f0"), lab(cyl_y(*a, 5, -68, 98), "MUA_truc_rulo_phu_D5x166_nhom", "#e2e8f0")]
    for y0, y1 in ((82.7, 88.7), (-95, -89)): out.append(lab(ring(f, 17, 6, y0, y1), "MUA_606ZZ", "#cbd5e1"))
    for y0, y1 in ((83.7, 88.7), (-60.4, -55.4)): out.append(lab(ring(a, 16, 5, y0, y1), "MUA_625ZZ", "#cbd5e1"))
    out.append(lab(ring(f, 36.8, 6, -87.8, -79.2), "MUA_puly_50T", "#d97706"))
    out.append(lab(ring(f, 28, 6, 89, 97), "MUA_puly_38T", "#d97706")); out.append(lab(ring(a, 14, 5, 89, 97), "MUA_puly_16T", "#d97706"))
    return out


def _lobe(y0, y1): return cyl_y(0, 48, 23, y0, y1) + cyl_y(*REV, 23, y0, y1) + prism_y([(-11.5, 48), (11.5, 48), (12, 68), (-11, 68)], y0, y1)


def rev_outer():
    b = _lobe(-93.8, -88.6) + box(-19, -6, -93.8, -88.6, 38, 78) + box(-19, -12.8, -93.8, -67.2, 43.4, 78)
    b += prism_y([(-19, 40), (-14, 21), (6, 19.5), (9, 44)], -93.8, -88.6)
    for x, z in LOCK: b += cyl_y(x, z, 10, -88.7, -84.1)
    for (x, z) in ((0, 48), REV): b -= cyl_y(x, z, B625_D + .1, -93.8 - 1, -89.6) + cyl_y(x, z, 11, -100, -80)
    for (x, z) in ((0, 48), REV): b += cyl_y(x, z, 18, -89.6, -88.6) - cyl_y(x, z, 11, -100, -80)
    for i, (x, z) in enumerate(LOCK):                            # rãnh cong ±3,5 độ
        a0 = math.atan2(z - 48, x)
        for k in range(-3, 4): b -= cyl_y(23 * math.cos(a0 + math.radians(k * 1.15)), 48 + 23 * math.sin(a0 + math.radians(k * 1.15)), 3.4, -100, -80)
    for z in (49, 72):
        b -= cyl_y(-15.9, z, 3.4, -82, -60); b -= box(-20, -12.0, -76, -73.2, z - 2.85, z + 2.85)
    return lab(b, "RV1_ga_dao_chieu_ngoai", "#7c3aed")


def rev_inner():
    b = _lobe(-67, -61.6) + box(-19, -6, -67, -61.6, 43.4, 78)
    for (x, z) in ((0, 48), REV): b -= cyl_y(x, z, B625_D + .1, -67 - 1, -62.6) + cyl_y(x, z, 11, -80, -60)
    for z in (49, 72): b -= cyl_y(-15.9, z, 3.4, -80, -60)
    return lab(b, "RV2_ga_dao_chieu_trong", "#7c3aed")


def rev_bought():
    out = [lab(cyl_y(*REV, 5, -93.8, -62), "MUA_truc_D5x32", "#e2e8f0")]
    ring = lambda c, D, y0, y1: cyl_y(*c, D, y0, y1) - cyl_y(*c, 5, y0 - 1, y1 + 1)
    for c in ((0, 48), REV):
        out += [lab(ring(c, 16, -94.6, -89.6), "MUA_625ZZ", "#cbd5e1"), lab(ring(c, 16, -67.6, -62.6), "MUA_625ZZ", "#cbd5e1")]
    out += [lab(ring((0, 48), 19.6, -80, -75), "MUA_banh_rang_20T", "#94a3b8"), lab(ring(REV, 19.6, -78, -73), "MUA_banh_rang_20T", "#d97706"), lab(ring(REV, 17.5, -87.6, -79), "MUA_puly_20T", "#d97706")]
    return out


def printed(): return [tray(), assist_post(), rev_outer(), rev_inner()]
def parts(): return printed() + stop_screws() + rollers() + rev_bought()


@model
def cum_thu(): return bd.Compound(label="cum_thu", children=parts())
@model
def TB1_in(): return on_bed(tray(), "TB1_khay_mieng")
@model
def TB2_in(): return on_bed(bd.Rot(90, 0, 0) * assist_post(), "TB2_goi_rulo_phu")
@model
def TB3_in(): return on_bed(core(20, 6, 156), "TB3_loi_rulo_truoc")
@model
def TB4_in(): return on_bed(core(12, 5, 52), "TB4_loi_rulo_phu")
@model
def RV1_in(): return on_bed(bd.Rot(90, 0, 0) * rev_outer(), "RV1")
@model
def RV2_in(): return on_bed(bd.Rot(90, 0, 0) * rev_inner(), "RV2")


if __name__ == "__main__":
    for f in (cum_thu, TB1_in, TB2_in, TB3_in, TB4_in, RV1_in, RV2_in): f()
