"""Cụm leo M4 và giá điện QA9 (mm). Pin nối công tắc rồi vào thẳng ThingBot: KHÔNG UBEC, KHÔNG cầu H (luật RE03).
Tang, bánh răng, bánh cóc, chốt cóc, trục, móc, puly móc là hàng mua hoặc gia công kim loại. Tang tháo thay được. LEO CÒN KHÓA tới khi thử tải.
"""
import build123d as bd
from cad import model
from tay_co import box, cyl_y, lab, on_bed, prism_y
from kich_thuoc import (B625_D, CPL_D, MAST, MG_EAR, MG_L, MG_OFF, MG_P1, MG_P2, MG_W, PCB_X, PCB_Y, SW_L, SW_W, TT_AX, TT_END, TT_HOLE_N, TT_HOLE_U, TT_W)

DR, MID, INP = (-96.0, 126.0), (-76.0, 108.8), (-50.8, 104.0)
SO = [(-42.0, 88.0), (-46.0, 124.0), (-72.0, 83.5)]        # trụ cách giữa má trái và má trong
S5X, S5Z = -68.0, 146.0                                    # trục servo S5
TIE = (-51.0, 137.0)
MT = [(INP[0] + TT_HOLE_U, INP[1] + s * TT_HOLE_N) for s in (-1, 1)]
CLP = [(-108, 159), (-108, 167)]
TRAY = [(-100, 56)]
S5F = [(-107, 136), (-107, 154), (-40, 136), (-40, 154)]
zc = lambda x, y, d, z0, z1: bd.Pos(x, y, (z0 + z1) / 2) * bd.Cylinder(d / 2, z1 - z0)


def cheek(sg):
    y = lambda v: sg * v
    out = [(-111, 11), (-83, 11), (-79, 66), (-65.5, 66), (-65, 11), (-42, 11), (-36, 84), (-24, 90), (-24, 118), (-36, 128), (-36, 160), (-103, 160), (-103, 172), (-113, 172), (-113, 60)] if sg > 0 else \
          [(-111, 11), (-83, 11), (-79, 66), (-65.5, 66), (-65, 11), (-42, 11), (-42, 44), (-44, 145), (-86, 145), (-103, 160), (-103, 172), (-113, 172), (-113, 60)]
    b = prism_y(out, y(45), y(50))
    b += box(-111, -84, y(49.5), y(64), 11, 15) + box(-64, -42, y(33), y(45.5), 11, 15)
    for x in (-111, -87): b += bd.extrude(bd.make_face(bd.Polyline(bd.Vector(x, y(49.5), 14.5), bd.Vector(x, y(63), 14.5), bd.Vector(x, y(49.5), 34), close=True)), amount=3, dir=(1, 0, 0))
    for x, yy in ((-105, 57), (-90, 57), (-58, 39), (-47, 39)): b -= zc(x, y(yy), 3.4, 5, 20)
    ax = [DR] + ([MID, INP] if sg > 0 else [])
    for c in ax: b += cyl_y(*c, 22, y(45), y(52))
    for c in ax: b -= cyl_y(*c, B625_D + .1, y(46.8), y(60)) + cyl_y(*c, 11, y(40), y(60))
    if sg > 0:
        for x, z in SO + MT + S5F: b -= cyl_y(x, z, 3.4, 40, 60)
        for x, z in ((-92, 90), (-58, 78), (-60, 146), (-84, 150)): b -= cyl_y(x, z, 13, 40, 60)
    else:
        for x, z in ((-92, 90), (-74, 120), (-60, 85), (-66, 100), (-58, 118)): b -= cyl_y(x, z, 13, -60, -40)
    for x, z in CLP + TRAY + [TIE]: b -= cyl_y(x, z, 3.4, y(40), y(60))
    return lab(b, "W1_ma_toi_trai" if sg > 0 else "W2_ma_toi_phai", "#1d4ed8")


def inner():
    b = cyl_y(*MID, 24, 13.5, 19.5) + cyl_y(*INP, 24, 13.5, 19.5) + prism_y([(-76, 97), (-50.8, 92), (-50.8, 116), (-76, 120.8)], 13.5, 19.5)
    for x, z in SO: b += cyl_y(x, z, 9, 13.5, 19.5)
    b += prism_y([(-46, 88), (-38, 88), (-42, 106), (-54, 100)], 13.5, 19.5) + prism_y([(-50, 124), (-42, 124), (-44, 104), (-58, 110)], 13.5, 19.5) + prism_y([(-76, 82), (-67.5, 82), (-66, 104), (-80, 104)], 13.5, 19.5)
    for c in (MID, INP): b -= cyl_y(*c, B625_D + .1, 14.7, 30) + cyl_y(*c, 11, 0, 30)
    for x, z in SO: b -= cyl_y(x, z, 3.4, 0, 30)
    return lab(b, "W3_goi_trong", "#1d4ed8")


def beam():
    """W4: dầm ngang trên, nối hai má, ôm cột leo và mang chốt cóc."""
    b = box(-112.7, -103.2, -44.8, 44.8, 155, 171)
    for y0, y1 in ((11.5, 14.7), (21.3, 24.5)): b += prism_y([(-112.7, 147.2), (-81, 147.2), (-81, 156), (-95, 171), (-112.7, 171)], y0, y1)
    for x in (-105, -87): b -= cyl_y(x, 150.6, 3.2, 0, 40)
    for sg in (1, -1):
        for x, z in CLP:
            b -= cyl_y(x, z, 3.4, sg * 30, sg * 50); b -= box(-113.5, x + 2.85, sg * 36, sg * 38.8, z - 2.85, z + 2.85)
        b -= bd.Pos(-108, sg * 14.5 - (0 if sg > 0 else 4), 159 if sg < 0 else 163) * bd.Rot(0, 90, 0) * bd.Cylinder(0.01, 1)
    for y in (-15, 17.95): b -= bd.Pos(-108, y, 163) * bd.Rot(0, 90, 0) * bd.Cylinder(2.2, 40)
    b -= zc(-108, -26, 2.4, 150, 180)                            # lỗ neo đầu chết của cáp, thắt nút trên long đen thép
    return lab(b, "W4_dam_tren", "#2563eb")


def strap():
    b = box(-139.5, -135.2, -20, 23, 155, 171) + box(-136, -113.2, 11.3, 14.0, 155, 171)
    b = box(-139.5, -135.2, -20, 23, 155, 171)
    for y in (-15, 17.95): b -= bd.Pos(-138, y, 163) * bd.Rot(0, 90, 0) * bd.Cylinder(2.2, 20)
    return lab(b, "W5_kep_cot", "#2563eb")


def mast_foot():
    h = MAST / 2
    b = box(-139, -109, -15, 15, 11.2, 46) + box(-110, -97.5, -15, 15, 11, 16)
    b -= box(-124 - h - .2, -124 + h + .2, -h - .2, h + .2, 19.8, 60)
    for y in (9, -9): b -= zc(-103, y, 3.4, 5, 20)
    b -= cyl_y(-124, 34, 4.3, -30, 30)
    b -= box(-150, -132.8, -20, 20, 47, 70)
    return lab(b, "W6_chan_cot", "#2563eb")


def tie():
    b = cyl_y(*TIE, 11, -44.8, 44.8)
    for sg in (1, -1):
        b -= cyl_y(*TIE, 3.4, sg * 30, sg * 50); b -= box(TIE[0] - 2.85, TIE[0] + 2.85, sg * 36, sg * 38.8, TIE[1] - 2.9, TIE[1] + 8)
    return lab(b, "W7_thanh_giang", "#2563eb")


def s5_mount():
    bx = S5X - MG_OFF
    b = box(-111, -36, 78.2, 83.2, 130, 160)
    for x0 in (-111, -40.5): b += box(x0, x0 + 4.5, 50, 79, 130, 160)
    b += box(-111, -102.5, 50, 54, 130, 160) + box(-44.5, -36, 50, 54, 130, 160)
    b -= box(bx - MG_L / 2 - .4, bx + MG_L / 2 + .4, 70, 90, S5Z - MG_W / 2 - .35, S5Z + MG_W / 2 + .35)
    for sx in (-1, 1):
        for dz in (-MG_P2 / 2, MG_P2 / 2): b -= cyl_y(bx + sx * MG_P1 / 2, S5Z + dz, 3.4, 70, 90)
    for x, z in S5F: b -= cyl_y(x, z, 3.4, 45, 60)
    b -= cyl_y(*DR, 24, 49, 55)
    return lab(b, "W8_ga_S5", "#475569")


def pcb_tray():
    cx, cy = -78.0, 0.0
    b = box(-108, -47, -44.5, 44.5, 62.1, 65) - box(-96, -80, -26, 26, 60, 70) - box(-66, -56, -26, 26, 60, 70)
    for sg in (1, -1):
        b += box(-105, -95, sg * 40.5, sg * 44.5, 51, 63) - cyl_y(-100, 56, 3.4, sg * 30, sg * 50)
        for sx in (-1, 1): b += zc(cx + sx * PCB_X / 2, sg * PCB_Y / 2, 7, 64, 69)
    for sg in (1, -1):
        b -= cyl_y(-100, 56, 3.4, sg * 30, sg * 50)
        for sx in (-1, 1): b -= zc(cx + sx * PCB_X / 2, sg * PCB_Y / 2, 2.7, 60, 72)
        b -= zc(-72, sg * 34, 3.4, 55, 70) + zc(-72, sg * 34, 6.4, 64, 80)
    return lab(b, "E1_khay_ThingBot", "#16a34a")


def switch_plate():
    b = box(-143, -133, 49, 75, 62.1, 65.1) + box(-133.5, -130.5, 49, 75, 62.1, 88)
    b -= bd.Pos(-132, 62, 77) * bd.Box(10, SW_L, SW_W)
    for y in (55, 69): b -= zc(-138, y, 3.4, 55, 70)
    return lab(b, "E2_gia_cong_tac", "#16a34a")


def ps2_plate():
    b = box(-143, -114, -81, -51, 62.1, 65.1)
    for y in (-55, -71): b -= zc(-138, y, 3.4, 55, 70)
    for x in (-128, -118):
        for y in (-78, -54): b -= box(x - 3, x + 3, y - 1, y + 1, 60, 70)
    return lab(b, "E3_gia_PS2", "#16a34a")


def bought():
    ring = lambda c, D, y0, y1: cyl_y(*c, D, y0, y1) - cyl_y(*c, 5, y0 - 1, y1 + 1)
    o = [lab(cyl_y(*DR, 5, -52, 52), "MUA_truc_tang_D5x104", "#e2e8f0"), lab(cyl_y(*MID, 5, 13.5, 52), "MUA_truc_giua_D5x39", "#e2e8f0"), lab(cyl_y(*INP, 5, 13.5, 57), "MUA_truc_vao_D5x44", "#e2e8f0")]
    for c in (DR, MID, INP): o.append(lab(ring(c, 16, 46.8, 51.8), "MUA_625ZZ", "#cbd5e1"))
    for c in (MID, INP): o.append(lab(ring(c, 16, 14.7, 19.7), "MUA_625ZZ", "#cbd5e1"))
    o.append(lab(ring(DR, 16, -51.8, -46.8), "MUA_625ZZ", "#cbd5e1"))
    o += [lab(ring(DR, 30, -31, -15) + ring(DR, 40, -32.8, -31) + ring(DR, 40, -15, -13.2), "MUA_tang_D30", "#94a3b8"), lab(ring(DR, 20, 15.5, 20.5), "MUA_banh_coc_18T", "#94a3b8"),
          lab(ring(DR, 38.2, 25, 31) + ring(DR, 12, 21, 25), "MUA_POM_48T", "#f5f5f5"), lab(ring(MID, 14.2, 25, 31) + ring(MID, 10, 20.5, 25), "MUA_18T_thep", "#64748b"),
          lab(ring(MID, 38.2, 33, 39) + ring(MID, 12, 39, 43), "MUA_POM_48T", "#f5f5f5"), lab(ring(INP, 12.6, 33, 39) + ring(INP, 10, 39, 43.5), "MUA_16T_thep", "#64748b")]
    for x in (-105, -87): o.append(lab(box(x - 4, x + 4, 15.6, 20.4, 138.5 if x < -100 else 137.5, 154) - cyl_y(x, 150.6, 3.2, 0, 40), "MUA_chot_coc", "#475569"))
    for x, z in SO: o.append(lab(cyl_y(x, z, 6, 19.5, 45) - cyl_y(x, z, 3.2, 0, 60), "MUA_tru_cach_M3x25", "#d4a017"))
    for x, z in MT: o.append(lab(cyl_y(x, z, 6, 50, 69) - cyl_y(x, z, 3.2, 40, 80), "MUA_tru_cach_M3x19", "#d4a017"))
    tt = box(INP[0] - TT_AX, INP[0] + TT_END, 69, 69 + TT_W, INP[1] - 11.2, INP[1] + 11.2) + box(INP[0] + TT_END, INP[0] + 53.5, 69.5, 87.3, INP[1] - 10.2, INP[1] + 10.2) + cyl_y(*INP, 5.4, 60, 69)
    for x, z in MT: tt -= cyl_y(x, z, 3.2, 60, 95)
    o.append(lab(tt, "MUA_M4_TT_1_90", "#eab308"))
    o.append(lab(cyl_y(*INP, CPL_D, 52.5, 66.5) - cyl_y(*INP, 5.4, 50, 70), "MUA_khop_noi", "#d97706"))
    h = MAST / 2
    o.append(lab(box(-124 - h, -124 + h, -h, h, 20, 420) - box(-124 - h + 1.5, -124 + h - 1.5, -h + 1.5, h - 1.5, 10, 430), "MUA_ong_vuong_22_L400", "#e2e8f0"))
    o.append(lab(box(-131.5, -116.5, -7.5, 7.5, 30, 440), "MUA_ong_trong_15_L410", "#cbd5e1"))
    bx = S5X - MG_OFF
    o.append(lab(box(bx - MG_L / 2, bx + MG_L / 2, 66, 104, S5Z - MG_W / 2, S5Z + MG_W / 2) + box(bx - MG_EAR / 2, bx + MG_EAR / 2, 75.6, 78.2, S5Z - MG_W / 2, S5Z + MG_W / 2), "MUA_S5_MG996R", "#1f2937"))
    o.append(lab(box(-109, -47, -43, 43, 69, 71) + box(-97, -75, -22, 10, 71, 79.5) + box(-55, -47.5, -39, 37, 71, 81), "MUA_ThingBot", "#15803d"))
    for sg in (1, -1): o.append(lab(box(-143, -69, sg * 18, sg * 40, 11, 33) if False else box(-142, -69, sg * 18, sg * 40, 11.1, 33), "MUA_hop_pin_18650", "#111827"))
    o.append(lab(box(-147, -133.6, 52.5, 71.5, 71, 83) + box(-133.6, -114, 52.6, 71.4, 71, 83), "MUA_cong_tac", "#dc2626"))
    o.append(lab(box(-140, -114, -81, -51, 65.2, 77), "MUA_thu_PS2", "#0f172a"))
    return o


def printed(): return [cheek(1), cheek(-1), inner(), beam(), strap(), mast_foot(), tie(), s5_mount(), pcb_tray(), switch_plate(), ps2_plate()]
def parts(): return printed() + bought()


@model
def cum_leo(): return bd.Compound(label="cum_leo", children=parts())
@model
def W1_in(): return on_bed(bd.Rot(90, 0, 0) * cheek(1), "W1")
@model
def W2_in(): return on_bed(bd.Rot(-90, 0, 0) * cheek(-1), "W2")
@model
def W3_in(): return on_bed(bd.Rot(90, 0, 0) * inner(), "W3")
@model
def W4_in(): return on_bed(bd.Rot(180, 0, 0) * beam(), "W4")
@model
def W5_in(): return on_bed(bd.Rot(0, 90, 0) * strap(), "W5")
@model
def W6_in(): return on_bed(mast_foot(), "W6")
@model
def W7_in(): return on_bed(tie(), "W7")
@model
def W8_in(): return on_bed(bd.Rot(-90, 0, 0) * s5_mount(), "W8")
@model
def E1_in(): return on_bed(pcb_tray(), "E1")
@model
def E2_in(): return on_bed(bd.Rot(0, 90, 0) * switch_plate(), "E2")
@model
def E3_in(): return on_bed(ps2_plate(), "E3")


if __name__ == "__main__":
    for f in (cum_leo, W1_in, W2_in, W3_in, W4_in, W5_in, W6_in, W7_in, W8_in, E1_in, E2_in, E3_in): f()
