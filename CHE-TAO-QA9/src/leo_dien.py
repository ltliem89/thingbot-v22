"""Cụm leo M4 và giá điện QA9 (mm). Pin nối công tắc rồi vào thẳng ThingBot: KHÔNG UBEC, KHÔNG cầu H (luật RE03).
Đường lực: xà -> hai tấm móc -> puly móc -> cáp hai nhánh -> tang (gối trên má W2) và dầm W4 -> hai má nhôm -> dải nhôm dưới sàn.
Cóc đặt sát má W1, hai chốt lệch nửa răng, S5 gạt chốt qua một chốt M3. Kích thước xà CHƯA có trong luật: miệng móc vừa thanh tới 34. LEO CÒN KHÓA tới khi thử tải.
"""
import math
import build123d as bd
from cad import model
from tay_co import box, cyl_y, lab, on_bed, prism_y
from kich_thuoc import (B625_D, CPL_D, MAST, MG_EAR, MG_L, MG_OFF, MG_P1, MG_P2, MG_W, PCB_X, PCB_Y, SW_L, SW_W, TT_AX, TT_END, TT_HOLE_N, TT_HOLE_U, TT_W)

DR, MID, INP = (-96.0, 126.0), (-76.0, 108.8), (-50.8, 104.0)
SO = [(-42.0, 88.0), (-46.0, 124.0), (-72.0, 83.5)]        # trụ cách giữa má trái và má trong
S5X, S5Z = -62.0, 146.0                                    # trục servo S5
TIE = (-51.0, 137.0)
MT = [(INP[0] + TT_HOLE_U, INP[1] + s * TT_HOLE_N) for s in (-1, 1)]
CLP = [(-108, 159), (-108, 167)]
TRAY = [(-100, 56)]
TC = 3.0                                                   # chiều dày má nhôm
YD = -37.5                                                 # mặt phẳng cáp, tâm tang và puly móc
PIV, R_T, R_C, FA, FB = (-97.0, 151.5), 13.0, 10.6, 35.0, 45.0   # chốt xoay cóc, bán kính đỉnh/chân răng, góc mặt răng ăn hai chốt
HOOK, R_H, Z_PL = (-94.3, 465.5), 17.5, 392.0              # tâm miệng móc khi cột thu, bán kính lòng, tâm puly móc
STRAP_A = [(-105, 57), (-90, 57), (-105, -57), (-90, -57), (-103, 9), (-103, -9), (-85, 9), (-85, -9), (-120, 73.5), (-84, 73.5), (-120, -73.5), (-84, -73.5)]
STRAP_B = [(-58, 39), (-47, 39), (-58, -39), (-47, -39), (-48, 73.5), (-48, -73.5)]
pol = lambda r, a, c=DR: (c[0] + r * math.cos(math.radians(a)), c[1] + r * math.sin(math.radians(a)))
S5F = [(-107, 136), (-107, 154), (-40, 136), (-40, 154)]
zc = lambda x, y, d, z0, z1: bd.Pos(x, y, (z0 + z1) / 2) * bd.Cylinder(d / 2, z1 - z0)


def cheek(sg):
    y = lambda v: sg * v
    out = [(-111, 11), (-83, 11), (-79, 66), (-65.5, 66), (-65, 11), (-42, 11), (-36, 84), (-24, 90), (-24, 118), (-36, 128), (-36, 160), (-103, 160), (-103, 172), (-113, 172), (-113, 60)] if sg > 0 else \
          [(-111, 11), (-83, 11), (-79, 66), (-65.5, 66), (-65, 11), (-42, 11), (-42, 44), (-44, 145), (-86, 145), (-103, 160), (-103, 172), (-113, 172), (-113, 60)]
    b = prism_y(out, y(45), y(45 + TC))
    for x in (-105, -90): b -= cyl_y(x, 21, 3.4, y(40), y(60))
    for x in (-58, -47): b -= cyl_y(x, 21, 3.4, y(40), y(60))
    for c in [DR] + ([MID, INP] if sg > 0 else []): b -= cyl_y(*c, B625_D + .05, y(40), y(60))
    if sg > 0:
        for x, z in SO + MT + S5F: b -= cyl_y(x, z, 3.4, 40, 60)
        for x, z in ((-92, 90), (-58, 78)): b -= cyl_y(x, z, 13, 40, 60)
        b -= cyl_y(*PIV, 5.05, 40, 60) + cyl_y(S5X, S5Z, 11, 40, 60)
        for k in range(-4, 27, 2): b -= cyl_y(*pol(20, 180 - k, (S5X, S5Z)), 4.4, 40, 60)          # rãnh chốt nhả cóc
    else:
        for x, z in ((-92, 90), (-74, 120), (-60, 85), (-66, 100), (-58, 118)): b -= cyl_y(x, z, 13, -60, -40)
    for x, z in CLP: b -= cyl_y(x, z, 4.4, y(40), y(60))
    for x, z in TRAY + [TIE]: b -= cyl_y(x, z, 3.4, y(40), y(60))
    return lab(b, "KL_W1_ma_trai_nhom_3" if sg > 0 else "KL_W2_ma_phai_nhom_3", "#1d4ed8")


def feet():
    """Tám chân bằng nhôm góc L15x15x3 cắt đoạn."""
    o = []
    for sg in (1, -1):
        y = lambda v: sg * v
        for x0, x1, a, d, xs in ((-111, -84, 45 + TC, 1, (-105, -90)), (-64, -42, 45, -1, (-58, -47))):
            b = box(x0, x1, y(a), y(a + d * 3), 11, 26) + box(x0, x1, y(a), y(a + d * 15), 11, 14)
            for x in xs: b -= cyl_y(x, 21, 3.4, y(20), y(80)) + zc(x, y(57 if d > 0 else 39), 3.4, 5, 20)
            o.append(lab(b, "KL_chan_L15x15x3", "#93c5fd"))
    return o


def straps():
    a = box(-124, -79, -79.8, 79.8, 5, 8) - box(-97.5, -84, 16, 48, 0, 10) - box(-97.5, -84, -48, -16, 0, 10)
    for x, y in STRAP_A: a -= zc(x, y, 3.4, 0, 10)
    b = box(-64, -42, -79.8, 79.8, 5, 8) - box(-58, -48, -30, 30, 0, 10)
    for x, y in STRAP_B: b -= zc(x, y, 3.4, 0, 10)
    return [lab(a, "KL_dai_san_A_nhom_3", "#93c5fd"), lab(b, "KL_dai_san_B_nhom_3", "#93c5fd")]


def inner():
    b = cyl_y(*MID, 24, 13.5, 19.5) + cyl_y(*INP, 24, 13.5, 19.5) + prism_y([(-76, 97), (-50.8, 92), (-50.8, 116), (-76, 120.8)], 13.5, 19.5)
    for x, z in SO: b += cyl_y(x, z, 9, 13.5, 19.5)
    b += prism_y([(-46, 88), (-38, 88), (-42, 106), (-54, 100)], 13.5, 19.5) + prism_y([(-50, 124), (-42, 124), (-44, 104), (-58, 110)], 13.5, 19.5) + prism_y([(-76, 82), (-67.5, 82), (-66, 104), (-80, 104)], 13.5, 19.5)
    for c in (MID, INP): b -= cyl_y(*c, B625_D + .1, 14.7, 30) + cyl_y(*c, 11, 0, 30)
    for x, z in SO: b -= cyl_y(x, z, 3.4, 0, 30)
    return lab(b, "W3_goi_trong", "#1d4ed8")


def beam():
    """W4: thanh nhôm 16x10, hai đầu taro M4 sâu 12, giữa ôm cột leo, có bu lông mắt M4 neo đầu chết của cáp."""
    b = box(-113, -103, -44.8, 44.8, 155, 171)
    for sg in (1, -1):
        for x, z in CLP: b -= cyl_y(x, z, 3.3, sg * 32.8, sg * 50)
    for y in (-15, 17.95): b -= bd.Pos(-108, y, 163) * bd.Rot(0, 90, 0) * bd.Cylinder(2.2, 40)
    b -= zc(-108, -26, 4.3, 150, 180)
    return lab(b, "KL_W4_dam_nhom_16x10", "#2563eb")


def strap():
    b = box(-139.2, -135.2, -20, 23, 155, 171)
    for y in (-15, 17.95): b -= bd.Pos(-138, y, 163) * bd.Rot(0, 90, 0) * bd.Cylinder(2.2, 20)
    return lab(b, "KL_W5_kep_cot_nhom_4", "#2563eb")


def ratchet():
    """18 răng, bước 20 độ. Mặt hướng tâm chặn chiều nhả cáp (ngược kim đồng hồ khi nhìn từ bên phải xe)."""
    p = []
    for k in range(18): p += [pol(R_C, FA + 20 * k), pol(R_T, FA + 20 * k - .01), pol(R_C + .5, FA + 20 * k - 18)][::-1]
    return lab(prism_y(p, 39.6, 43.6) - cyl_y(*DR, 8, 0, 60), "KL_banh_coc_18T_thep_4", "#94a3b8")


def pawl(fi, y0, y1, lift=0.0):
    t = lambda r, a: pol(r, a)
    a, b_, c = t(R_C + .7, fi + .6), t(R_T + 1.6, fi + .6), t(R_T + .5, fi + 19)
    dx, dz = PIV[0] - a[0], PIV[1] - a[1]; l = math.hypot(dx, dz); nx, nz = dz / l, -dx / l
    if nx * (a[0] - DR[0]) + nz * (a[1] - DR[1]) < 0: nx, nz = -nx, -nz                              # pháp tuyến hướng ra ngoài bánh cóc
    q = prism_y([a, b_, (PIV[0] + nx * 4, PIV[1] + nz * 4), (PIV[0] - nx * 1.2, PIV[1] - nz * 1.2), c], y0, y1) + cyl_y(*PIV, 9.5, y0, y1)
    q += prism_y([(PIV[0], 148.0), (-79, 148.0), (-79, 153), (PIV[0], 156.0)], y0, y1)                  # tai để chốt M3 của S5 nâng
    q -= cyl_y(*PIV, 5.05, 0, 60)
    return bd.Pos(PIV[0], 0, PIV[1]) * bd.Rot(0, -lift, 0) * bd.Pos(-PIV[0], 0, -PIV[1]) * q


def s5_arm(deg=0.0):
    """Tay horn nhôm 25T một cạnh, lỗ cách trục 20, mang chốt M3x25. deg = góc nâng."""
    b = cyl_y(S5X, S5Z, 12, 57, 60) + box(S5X - 23, S5X, 57, 60, S5Z - 3.5, S5Z + 3.5) + cyl_y(S5X - 20, S5Z, 3, 39.2, 60) + cyl_y(S5X, S5Z, 6, 60, 66)
    return bd.Pos(S5X, 0, S5Z) * bd.Rot(0, deg, 0) * bd.Pos(-S5X, 0, -S5Z) * b


def climb_lock(lift=0.0, arm=0.0):
    """lift=0: chốt A ăn răng, chốt B đang tựa giữa lưng răng (nâng 5 độ) và ăn khi tang nhả thêm nửa răng. lift=16, arm=14,5: nhả."""
    return [ratchet(), lab(pawl(FA, 39.8, 41.5, lift), "KL_chot_coc_A_thep_1.7", "#ef4444"), lab(pawl(FB, 41.9, 43.6, max(lift, 5)), "KL_chot_coc_B_thep_1.7", "#f59e0b"),
            lab(s5_arm(arm), "MUA_tay_horn_S5", "#cbd5e1"), lab(cyl_y(*PIV, 5, 39, 48 + 4) + cyl_y(*PIV, 9, 48, 50.5), "MUA_vit_vai_M5_chot_coc", "#e2e8f0")]


def hook_plate(y0, y1, pulley):
    x, z = HOOK; zb = 382 if pulley else 424
    b = cyl_y(x, z, 2 * (R_H + 13), y0, y1) + box(-131, x - R_H + 1, y0, y1, zb, 496)
    if pulley: b += box(-120, x, y0, y1, Z_PL - 9, Z_PL + 9) + cyl_y(x, Z_PL, 18, y0, y1)
    b -= cyl_y(x, z, 2 * R_H, y0, y1) + box(x - R_H, x + 40, y0, y1, Z_PL + 16 if pulley else 400, z) - box(x + R_H, x + 40, y0, y1, 457, z + 1)
    for zz in (432, 458): b -= cyl_y(-124, zz, 4.4, -60, 60)
    if pulley: b -= cyl_y(x, Z_PL, 6.05, -60, 60)
    return b


def climb_top(ext=0.0):
    """Móc, puly móc, ống trong và cáp. ext = độ vươn cột, 0..215."""
    x, z = HOOK; h = 7.5
    o = [lab(hook_plate(-47, -44, True), "KL_moc_A_nhom_3", "#1e40af"), lab(hook_plate(h, h + 3, False), "KL_moc_B_nhom_3", "#1e40af"),
         lab(cyl_y(x, Z_PL, 31, -42, -33) - cyl_y(x, Z_PL, 6, -60, 0) - (cyl_y(x, Z_PL, 40, -40.5, -34.5) - cyl_y(x, Z_PL, 26, -40.5, -34.5)), "MUA_puly_moc_D27", "#94a3b8"),
         lab(cyl_y(x, Z_PL, 6, -50, -30), "MUA_bu_long_M6_puly", "#e2e8f0"),
         lab(box(-131.5, -116.5, -h, h, 37, 470) - box(-130, -118, -6, 6, 20, 480) - cyl_y(-124, 432, 4.4, -20, 20) - cyl_y(-124, 458, 4.4, -20, 20), "MUA_ong_trong_15_L433", "#cbd5e1")]
    for zz in (432, 458): o.append(lab(cyl_y(-124, zz, 10, -44, -h) - cyl_y(-124, zz, 4.4, -50, 0), "MUA_ong_cach_D10x36.5_nhom", "#d4a017"))
    o = [lab(bd.Pos(0, 0, ext) * q, q.label, q.color) for q in o]
    for p, q in (((-80.3, YD, 126), (-80.3, YD, Z_PL + ext)), ((-108, -26, 172), (-108.3, YD, Z_PL + ext))):
        u = bd.Vector(*q) - bd.Vector(*p); o.append(lab(bd.Plane(origin=p, z_dir=u) * bd.Pos(0, 0, u.length / 2) * bd.Cylinder(.5, u.length), "MUA_cap_D1", "#111827"))
    return o


def mast_foot():
    h = MAST / 2
    b = box(-139, -109, -15, 15, 11.2, 46) + box(-110, -79.5, -15, 15, 11, 17)
    b -= box(-124 - h - .2, -124 + h + .2, -h - .2, h + .2, 19.8, 60)
    for y in (9, -9): b -= zc(-103, y, 3.4, 5, 20) + zc(-85, y, 3.4, 5, 20)
    b -= cyl_y(-124, 34, 4.3, -30, 30)
    b -= box(-150, -132.8, -20, 20, 47, 70)
    return lab(b, "KL_W6_chan_cot_nhom", "#2563eb")


def tie():
    b = cyl_y(*TIE, 11, -44.8, 44.8)
    for sg in (1, -1):
        b -= cyl_y(*TIE, 3.4, sg * 30, sg * 50); b -= box(TIE[0] - 2.85, TIE[0] + 2.85, sg * 36, sg * 38.8, TIE[1] - 2.9, TIE[1] + 8)
    return lab(b, "W7_thanh_giang", "#2563eb")


def s5_mount():
    bx = S5X - MG_OFF
    b = box(-111, -36, 78.2, 83.2, 130, 160)
    for x0 in (-111, -40.5): b += box(x0, x0 + 4.5, 48, 79, 130, 160)
    b += box(-111, -102.5, 48, 52, 130, 160) + box(-44.5, -36, 48, 52, 130, 160)
    b -= box(bx - MG_L / 2 - .4, bx + MG_L / 2 + .4, 70, 90, S5Z - MG_W / 2 - .35, S5Z + MG_W / 2 + .35)
    for sx in (-1, 1):
        for dz in (-MG_P2 / 2, MG_P2 / 2): b -= cyl_y(bx + sx * MG_P1 / 2, S5Z + dz, 3.4, 70, 90)
    for x, z in S5F: b -= cyl_y(x, z, 3.4, 45, 60)
    b -= cyl_y(*DR, 24, 47, 55)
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
    ring = lambda c, D, y0, y1, d=5: cyl_y(*c, D, y0, y1) - cyl_y(*c, d, y0 - 1, y1 + 1)
    fb = lambda c, sg, d: ring(c, 16, *sorted((sg * 44, sg * 48)), d) + ring(c, 18, *sorted((sg * 48, sg * 49)), d)     # ổ có vành, vành tỳ mặt ngoài má
    o = [lab(cyl_y(*DR, 8, -50.5, 50.5), "MUA_truc_tang_D8x101_C45", "#e2e8f0"), lab(cyl_y(*MID, 5, 13.5, 50.5), "MUA_truc_giua_D5x37", "#e2e8f0"), lab(cyl_y(*INP, 5, 13.5, 57), "MUA_truc_vao_D5x44", "#e2e8f0")]
    o += [lab(fb(DR, 1, 8), "MUA_F688ZZ", "#cbd5e1"), lab(fb(DR, -1, 8), "MUA_F688ZZ", "#cbd5e1")] + [lab(fb(c, 1, 5), "MUA_F625ZZ", "#cbd5e1") for c in (MID, INP)]
    for c in (MID, INP): o.append(lab(ring(c, 16, 14.7, 19.7), "MUA_625ZZ", "#cbd5e1"))
    o += [lab(ring(DR, 30, -42, -33, 8) + ring(DR, 40, -43.2, -42, 8) + ring(DR, 40, -33, -31.8, 8) + ring(DR, 16, -31.8, -25, 8), "MUA_tang_D30_nhom", "#94a3b8"),
          lab(ring(DR, 38.2, 25, 31, 8) + ring(DR, 16, 20, 25, 8), "MUA_POM_48T", "#f5f5f5"), lab(ring(MID, 14.2, 25, 31) + ring(MID, 10, 20.5, 25), "MUA_18T_thep", "#64748b"),
          lab(ring(MID, 38.2, 33, 39) + ring(MID, 12, 39, 43), "MUA_POM_48T", "#f5f5f5"), lab(ring(INP, 12.6, 33, 39) + ring(INP, 10, 39, 43.5), "MUA_16T_thep", "#64748b")]
    o += climb_lock() + climb_top()
    for x, z in SO: o.append(lab(cyl_y(x, z, 6, 19.5, 45) - cyl_y(x, z, 3.2, 0, 60), "MUA_tru_cach_M3x25", "#d4a017"))
    for x, z in MT: o.append(lab(cyl_y(x, z, 6, 48, 69) - cyl_y(x, z, 3.2, 40, 80), "MUA_tru_cach_M3x20_dem_1", "#d4a017"))
    tt = box(INP[0] - TT_AX, INP[0] + TT_END, 69, 69 + TT_W, INP[1] - 11.2, INP[1] + 11.2) + box(INP[0] + TT_END, INP[0] + 53.5, 69.5, 87.3, INP[1] - 10.2, INP[1] + 10.2) + cyl_y(*INP, 5.4, 60, 69)
    for x, z in MT: tt -= cyl_y(x, z, 3.2, 60, 95)
    o.append(lab(tt, "MUA_M4_TT_1_90", "#eab308"))
    o.append(lab(cyl_y(*INP, CPL_D, 52.5, 66.5) - cyl_y(*INP, 5.4, 50, 70), "MUA_khop_noi", "#d97706"))
    h = MAST / 2
    o.append(lab(box(-124 - h, -124 + h, -h, h, 20, 420) - box(-124 - h + 1.5, -124 + h - 1.5, -h + 1.5, h - 1.5, 10, 430), "MUA_ong_vuong_22_L400", "#e2e8f0"))
    bx = S5X - MG_OFF
    o.append(lab(box(bx - MG_L / 2, bx + MG_L / 2, 66, 104, S5Z - MG_W / 2, S5Z + MG_W / 2) + box(bx - MG_EAR / 2, bx + MG_EAR / 2, 75.6, 78.2, S5Z - MG_W / 2, S5Z + MG_W / 2), "MUA_S5_MG996R", "#1f2937"))
    o.append(lab(box(-109, -47, -43, 43, 69, 71) + box(-97, -75, -22, 10, 71, 79.5) + box(-55, -47.5, -39, 37, 71, 81), "MUA_ThingBot", "#15803d"))
    for sg in (1, -1): o.append(lab(box(-143, -69, sg * 18, sg * 40, 11, 33) if False else box(-142, -69, sg * 18, sg * 40, 11.1, 33), "MUA_hop_pin_18650", "#111827"))
    o.append(lab(box(-147, -133.6, 52.5, 71.5, 71, 83) + box(-133.6, -114, 52.6, 71.4, 71, 83), "MUA_cong_tac", "#dc2626"))
    o.append(lab(box(-140, -114, -81, -51, 65.2, 77), "MUA_thu_PS2", "#0f172a"))
    return o


def metal(): return [cheek(1), cheek(-1), beam(), strap(), mast_foot()] + feet() + straps()
def printed(): return [inner(), tie(), s5_mount(), pcb_tray(), switch_plate(), ps2_plate()]
def parts(): return printed() + metal() + bought()


@model
def cum_leo(): return bd.Compound(label="cum_leo", children=parts())
@model
def W3_in(): return on_bed(bd.Rot(90, 0, 0) * inner(), "W3")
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
    for f in (cum_leo, W3_in, W7_in, W8_in, E1_in, E2_in, E3_in): f()
