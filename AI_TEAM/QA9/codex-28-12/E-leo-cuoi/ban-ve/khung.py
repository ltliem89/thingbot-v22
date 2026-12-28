"""Khung gầm QA9 F1-610 (mm): hai dầm, sàn, hai thanh ngang, hai tay caster.

Khung cũ chỉ có các tấm chạm mép nhau, chưa có mối ghép. Bản này: dầm có gờ trong nằm trên sàn, bắt vít M3 xuyên sàn;
thanh ngang có hốc đai ốc, bắt vít từ ngoài dầm. x = trước, y = trái, z = lên.
"""
import build123d as bd
from cad import model
from tay_co import FOOT_BOLTS, box, cyl_y, lab, on_bed, prism_y
from truyen_dong import BX_BOLTS
from kich_thuoc import B606_D, B625_D, CAS_DX, CAS_DY

X0, X1, Z0, Z1 = -145.0, 95.0, 7.0, 62.0
CROSS = {"giua": -72.0, "sau": -138.0}
CB = [(-2.6, 53.8), (2.6, 58.2)]                       # vít thanh ngang (dx, z)
CAS = [(88, 30), (72, 16), (88, 16), (72, 30)]         # vít tay caster
P3_B = [(-36.0, 59.0), (-24.0, 59.0)]                 # đế trụ P3, dời lên trước để tránh servo S5
REV_B = [(-8.0, 26.4), (2.0, 25.1)]                    # khóa gá đảo chiều, tâm BSLO bán kính 23
DECK_B = [(-105, 57), (-90, 57), (-105, -57), (-90, -57), (-58, 39), (-47, 39), (-58, -39), (-47, -39), (-103, 9), (-103, -9), (-85, 9), (-85, -9),  # má tời, đế cột
          (68, -74), (75, -74), (40, 27), (40, 38), (39, -65), (56, -65)]                                                      # khay miệng, gối rulo phụ
POST3_B = [(54.0, 50.0), (54.0, 58.0), (43.0, 50.0), (43.0, 58.0)]                 # cầu trụ S1/S3 bên trái, lùi 4,5 mm để chừa ổ rulo phụ
P1_B = [(-61.0, 54.5), (-35.0, 54.5)]                  # đế trụ P1 bên phải
LEDGE = {1: [(-128, 42)], -1: [(-128, -18), (36, 62)]}
LEDGE_B = {1: [-120, -84, -48, -12, 30], -1: [-120, -84, -48, -26, 42, 56]}
FEET = [(x, y) for x in (-6, 10, 24) for y in (27.5, -67.5)]          # chân má thang TH1, TH2
S1_B = [(x, y) for x in (49, 75) for y in (48, 72)]


def rail(sg):
    """sg=+1 trái, -1 phải. Mặt ngoài |y|=84 phẳng để úp xuống bàn in."""
    y = lambda v: sg * v
    b = box(X0, X1, y(80), y(84), Z0, Z1)
    for a, c in LEDGE[sg]:
        b += box(a, c, y(69), y(80.5), 11, 15)
        for x in [v for v in range(int(a), int(c) - 3, 17) if not -98 < v < -44]:   # gân đỡ gờ, chừa BX2
            b += prism_x([(80.5, 14.5), (80.5, 22), (72, 14.5)], x, x + 3, sg)
    b -= cyl_y(-70, 32.5, 14, y(70), y(90))
    holes = BX_BOLTS + CAS + [(cx + dx, z) for cx in CROSS.values() for dx, z in CB]
    if sg > 0:
        holes = holes + P3_B + POST3_B
        b -= box(59.5, 96.0, y(70), y(90), 46.5, 70)     # chừa ổ rulo phụ 625 và con lăn căng
    else:
        holes = holes + FOOT_BOLTS + P1_B + REV_B
        b -= box(-21, 13, y(70), y(90), 36, 70)          # cửa cặp bánh răng đảo chiều
        b -= prism_y([(-14, 70), (-14, 54), (96, 43.5), (96, 70)], y(70), y(90))
        b += box(-32, 64, y(74), y(80.5), 31, 35)        # gân bù chỗ khoét
        for x, z in FOOT_BOLTS[2:]: b -= cyl_y(x, z, 6.4, y(70), y(80))     # chừa đầu vít trụ cờ (vặn từ trong ra, đai ốc nằm phía trụ)
    for x, z in holes:
        b -= cyl_y(x, z, 3.4, y(60), y(95))
    for x in LEDGE_B[sg]:
        b -= bd.Pos(x, y(73.5), 13) * bd.Cylinder(1.7, 12)
    return lab(b, "K1_dam_trai" if sg > 0 else "K2_dam_phai", "#94a3b8")


def prism_x(pts, x0, x1, sg):
    f = bd.make_face(bd.Polyline(*[bd.Vector(x0, sg * p[0], p[1]) for p in pts], close=True))
    return bd.extrude(f, amount=x1 - x0, dir=(1, 0, 0))


def deck():
    b = box(-130, 80, -79.8, 79.8, 8, 11) - box(-31, 40, -53, 12, 0, 20)   # chừa vòng quét cánh ở puly dưới
    m = bd.make_face(bd.Polyline(*[bd.Vector(px, py, 0) for px, py in ((33.5, -50), (33.5, 10.5), (72, 39.5), (90, 53), (90, -70.5), (82, -68), (62, -60), (46, -52.5))], close=True))
    b -= bd.extrude(m, amount=20)                         # miệng thu: theo nêm môi và hai vách phễu
    for sg in (1, -1):
        for x in LEDGE_B[sg]:
            b -= bd.Pos(x, sg * 73.5, 9) * bd.Cylinder(1.7, 12)
    for x, y in FEET + S1_B + DECK_B:
        b -= bd.Pos(x, y, 9) * bd.Cylinder(1.7, 12)
    return lab(b, "K3_san", "#64748b")


def cross(cx, name):
    b = box(cx - 5, cx + 5, -79.8, 79.8, 50, 62)
    for sg in (1, -1):
        for dx, z in CB:
            b -= cyl_y(cx + dx, z, 3.4, sg * 60, sg * 90)
            side = 1 if dx > 0 else -1                    # hốc đai ốc mở ra mặt bên
            b -= box(cx + dx - side * 3.1, cx + side * 6, sg * 70, sg * 72.8, z - 2.85, z + 2.85)
    return lab(b, name, "#cbd5e1")


def rear_cross():
    b = cross(-138, "K5_thanh_ngang_sau")
    b -= box(-135.6, -130, -12.5, 12.5, 40, 70)           # né cột leo Ø22
    for y in (28, 36):                                    # vít trụ P2
        b -= bd.Pos(-138, y, 56) * bd.Rot(0, 90, 0) * bd.Cylinder(1.7, 20)
    for y in (55, 69, -55, -71):                          # giá công tắc, giá PS2
        b -= bd.Pos(-138, y, 56) * bd.Cylinder(1.7, 20)
    return lab(b, "K5_thanh_ngang_sau", "#cbd5e1")


def p1_base():
    """P1A: đế trụ P1, bắt mặt trong dầm phải, kẹp ống nhôm Ø10 tại x=-48, y=-65."""
    b = box(-65.5, -30.5, -80, -74, 47, 62) + box(-57, -39, -76, -51, 47, 72)
    b -= bd.Pos(-48, -65, 63.5) * bd.Cylinder(5.1, 30)      # đáy lỗ z=48,5
    b -= box(-48.75, -47.25, -65, -50, 52, 80)            # khe xẻ để kẹp
    b -= bd.Pos(-48, -55.4, 66) * bd.Rot(0, 90, 0) * bd.Cylinder(1.7, 30)
    for x, z in P1_B:
        b -= cyl_y(x, z, 3.4, -90, -50)
    return lab(b, "P1A_de_tru_mang", "#0f766e")


def mid_cross():
    b = cross(-72, "K4_thanh_ngang_giua")
    for y in (34, -34): b -= bd.Pos(-72, y, 56) * bd.Cylinder(1.7, 20)      # khay điện
    return lab(b, "K4_thanh_ngang_giua", "#cbd5e1")


RF, RA = (115.0, 62.0), (68.0, 55.0)                      # trục rulo trước, rulo phụ khi nghỉ; nhấc tới +10


def slot_z(x, z, d, y0, y1): return cyl_y(x, z, d, y0, y1) + cyl_y(x, z + 10, d, y0, y1) + box(x - d / 2, x + d / 2, y0, y1, z, z + 10)


def caster_arm(sg):
    y = lambda v: sg * v
    b = box(64, 96, y(84), y(90), 9.5, 41) + box(62, 98, y(84), y(128), 35, 41)
    for x in (64, 92):
        b += prism_x([(89.5, 35.5), (93, 35.5), (89.5, 20)], x, x + 4, sg)
    for x, z in CAS:
        b -= cyl_y(x, z, 3.4, y(70), y(100))
    if sg > 0:                                            # K6: tay đỡ rulo trước và đầu trái rulo phụ, liền khối
        b += box(60.5, 97, 84, 88.7, 34, 78) + box(96, 98, 82.7, 88.7, 41, 78) + prism_y([(97, 41), (110, 44), (126, 50), (126, 82), (104, 82), (97, 78)], 82.7, 88.7)
        b -= slot_z(*RF, B606_D + .2, 80, 95) + slot_z(*RA, B625_D + .2, 80, 95)
        for k in range(0, 13, 2): b -= cyl_y(90, 52 + k, 3.2, 80, 95)     # rãnh puly căng đai phụ
    else:                                                 # K7: tay đỡ rulo trước, đứng ngoài puly 50T
        b += box(62, 98, -95, -89, 35, 46) + prism_y([(90, 35), (100, 35), (126, 50), (126, 82), (104, 82), (90, 46)], -95, -89)
        b -= slot_z(*RF, B606_D + .2, -99, -85)
    for x in (109, 121): b -= cyl_y(x, 49.5 if x == 109 else 52.0, 2.8, sg * 80, sg * 99)   # móc thun ép rulo
    for dx in (-CAS_DX / 2, CAS_DX / 2):                  # rãnh ±2
        for dy in (-CAS_DY / 2, CAS_DY / 2):
            for k in (-2, -1, 0, 1, 2):
                b -= bd.Pos(80 + dx, y(109 + dy + k * .8), 38) * bd.Cylinder(1.7, 10)
    return lab(b, "K6_tay_caster_trai" if sg > 0 else "K7_tay_caster_phai", "#475569")


def parts():
    return [rail(1), rail(-1), deck(), mid_cross(), rear_cross(),
            caster_arm(1), caster_arm(-1), p1_base()]


@model
def khung_gam(): return bd.Compound(label="khung_gam", children=parts())
@model
def K1_in(): return on_bed(bd.Rot(-90, 0, 0) * rail(1), "K1_dam_trai")
@model
def K2_in(): return on_bed(bd.Rot(90, 0, 0) * rail(-1), "K2_dam_phai")
@model
def K3_in(): return on_bed(deck(), "K3_san")
@model
def K4_in(): return on_bed(bd.Rot(90, 0, 0) * bd.Rot(0, 0, 90) * mid_cross(), "K4_thanh_ngang")
@model
def K5_in(): return on_bed(bd.Rot(90, 0, 0) * bd.Rot(0, 0, 90) * rear_cross(), "K5_thanh_ngang_sau")
@model
def K7_in(): return on_bed(bd.Rot(90, 0, 0) * caster_arm(-1), "K7_tay_caster_phai")
@model
def P1A_in(): return on_bed(p1_base(), "P1A_de_tru_mang")
@model
def K6_in(): return on_bed(bd.Rot(-90, 0, 0) * caster_arm(1), "K6_tay_caster_trai")


if __name__ == "__main__":
    khung_gam(); K1_in(); K2_in(); K3_in(); K4_in(); K5_in(); K6_in(); K7_in(); P1A_in()
