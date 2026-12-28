"""Cụm tay cờ S4 + kẹp cờ S2 cho QA9 F1-610 (mm).

Hệ trục CAD: x = Z của mô hình web (phía trước), y = X (bên trái), z = Y (lên).
Mỗi hàm *_body trả về chi tiết đặt đúng chỗ trên xe; mỗi @model *_in là tư thế in.
Kích thước servo, đĩa horn và ổ bi có nhãn ĐO phải đo trên hàng thật trước khi gửi in.
Check: cad model dfm "$ID" --process printing --technology fdm --material petg --build-volume 220x220x250
"""
import math

import build123d as bd
from cad import model

# --- Vị trí trên xe -------------------------------------------------------
PX, PZ = 80.0, 200.0          # tâm trục tay cờ
L = 228.0                     # tâm trục -> tâm khớp đầu tay
TH_STOW, TH_UP, TH_SEAT = 154.0, 6.5, -6.2   # góc tay so với phương ngang phía trước
RAIL_OUT = -84.0              # mặt ngoài dầm phải
PLATE_IN, PLATE_OUT = -92.0, -101.0          # tấm trụ dày 9, mặt ngoài phẳng để in không cần đỡ
ARM_IN = -107.5               # mặt trong tay cờ
HUB_T, TIP_T, WEB_T = 10.0, 12.0, 4.5
# --- Linh kiện mua, ĐO trước khi in ----------------------------------------
from kich_thuoc import (HORN_D, HORN_PCD, MG_EAR, MG_L, MG_OFF, MG_P1, MG_P2, MG_W, SG_EAR, SG_L, SG_OFF, SG_P, SG_W)
BRG_D, BRG_W = 16.0, 5.0      # 625ZZ
FIT = 0.2                     # khe cộng vào đường kính lỗ lắp ổ, trục
# --- Cờ ----------------------------------------------------------------------
POLE_U, POLE_Y = 24.0, -87.0  # tâm cán so với khớp đầu tay / toạ độ y
GRIP_H = 60.5                 # tâm kẹp tính từ đáy đế
FLAG_H = 148.0

V = bd.Vector


def cyl_y(x, z, d, y0, y1):
    """Trụ dọc trục y từ y0 tới y1."""
    c = bd.Cylinder(d / 2, abs(y1 - y0))
    return bd.Pos(x, (y0 + y1) / 2, z) * bd.Rot(90, 0, 0) * c


def box(x0, x1, y0, y1, z0, z1):
    return bd.Pos((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2) * bd.Box(
        abs(x1 - x0), abs(y1 - y0), abs(z1 - z0))


def prism_y(pts, y0, y1):
    """Đùn đa giác (x, z) theo trục y."""
    lo, hi = min(y0, y1), max(y0, y1)
    face = bd.make_face(bd.Polyline(*[V(p[0], lo, p[1]) for p in pts], close=True))
    solid = bd.extrude(face, amount=hi - lo, dir=(0, 1, 0))
    return solid


def tip_xz(theta):
    t = math.radians(theta)
    return PX + L * math.cos(t), PZ + L * math.sin(t)


# --- FA1: trụ tay cờ, bắt mặt ngoài dầm phải ----------------------------------
FOOT_X = (12.0, 52.0)
FOOT_BOLTS = [(19.0, 18.0), (45.0, 18.0), (19.0, 36.0), (45.0, 36.0)]
YOKE_BOLTS = [(63.0, 144.0), (81.0, 144.0), (47.0, 118.5), (75.0, 118.5)]


def tower_body():
    sx, sz = PX, PZ - MG_OFF                  # tâm thân servo, cạnh dài thẳng đứng
    outline = [(12, 11), (52, 11), (52, 46), (84, 120), (96, 158), (96, 222),
               (64, 222), (64, 170), (34, 110), (12, 60)]
    b = prism_y(outline, PLATE_OUT, PLATE_IN)
    b += box(*FOOT_X, PLATE_IN, RAIL_OUT, 11, 42)              # đế áp dầm; trên z=45 chừa chỗ cho đai rulo
    b -= box(sx - MG_W / 2 - 0.35, sx + MG_W / 2 + 0.35, -110, -80,
             sz - MG_L / 2 - 0.4, sz + MG_L / 2 + 0.4)
    for dx in (-MG_P2 / 2, MG_P2 / 2):
        for dz in (-MG_P1 / 2, MG_P1 / 2):    # lỗ dài ±1 cho sai số tâm lỗ
            for k in (-1.0, 0.0, 1.0):
                b -= cyl_y(sx + dx, sz + dz + k, 3.4, -110, -80)
    for x, z, d in ((33, 62, 16), (45, 84, 18), (59, 104, 16)):   # khoét nhẹ
        b -= cyl_y(x, z, d, -110, -80)
    b -= box(22, 42, PLATE_IN, RAIL_OUT + 1, 24, 30)              # khoét nhẹ đế
    for x, z in FOOT_BOLTS:
        b -= cyl_y(x, z, 3.4, -110, -70)
        b -= cyl_y(x, z, 7.0, -110, PLATE_OUT + 4)             # chìm đầu vít
    for x, z in YOKE_BOLTS:
        b -= cyl_y(x, z, 3.4, -110, -70)
        b -= cyl_y(x, z, 6.6, -110, PLATE_OUT + 3)             # hốc chân trụ đồng lục giác 5,5
    b.label, b.color = "FA1_tru_tay_co", "#334155"
    return b


# --- FA2: càng ngoài, giữ trục cố định của puly và đỡ đầu ngoài tay cờ ---------
YOKE_IN, YOKE_OUT = -138.0, -143.0            # 4 trụ đồng M3x40 nối FA1 với FA2


def yoke_body():
    outline = [(41, 112), (81, 112), (88, 140), (90, 190), (90, 210), (70, 210), (70, 190), (56, 150)]
    b = prism_y(outline, YOKE_OUT, YOKE_IN)
    b += cyl_y(PX, PZ, 20, YOKE_OUT, YOKE_IN + 3)
    b += prism_y([(62, 150), (74, 150), (84, 195), (76, 195)], YOKE_IN, YOKE_IN + 3)
    b -= cyl_y(PX, PZ, 5.0 + 0.1, -150, -120)
    b -= bd.Pos(PX, YOKE_OUT + 4, PZ + 8) * bd.Cylinder(1.35, 14)      # M3 tự ren, tỳ mặt dẹt trục
    b -= cyl_y(64, 128, 14, -150, -120)
    for x, z in YOKE_BOLTS:
        b -= cyl_y(x, z, 3.4, -150, -90)
    b.label, b.color = "FA2_cang_ngoai", "#475569"
    return b


def standoffs():
    out = []
    for x, z in YOKE_BOLTS:
        s = cyl_y(x, z, 5.5, YOKE_IN, PLATE_OUT + 3)
        s.label, s.color = "MUA_tru_dong_M3x40", "#d4a017"
        out.append(s)
    return out


# --- FA3: tay cờ (vẽ nằm ngang theta=0, gốc tại tâm trục) ----------------------
def drive_plate(bolts, w, y0, y1):
    """Tấm thép 2 mm: 4 vít M3 chìm vào đĩa horn, 2 lỗ taro M3 bắt chi tiết in. Vẽ tại gốc trục."""
    (u0, n0), (u1, n1) = bolts
    b = cyl_y(0, 0, HORN_D + 1, y0, y1) + cyl_y(u1, n1, w, y0, y1) + cyl_y(u0, n0, w, y0, y1) + prism_y([(u0, n0 - w / 2), (u1, n1 - w / 2), (u1, n1 + w / 2), (u0, n0 + w / 2)], y0, y1)
    b += prism_y([(0, -w / 2), (u0, n0 - w / 2), (u0, n0 + w / 2), (0, min(12, n0 + w / 2))], y0, y1)
    for k in range(4):
        an = math.radians(45 + 90 * k); b -= cyl_y(HORN_PCD / 2 * math.cos(an), HORN_PCD / 2 * math.sin(an), 3.2, y0 - 1, y1 + 1)
    for u, n in bolts: b -= cyl_y(u, n, 2.5, y0 - 1, y1 + 1)
    return b - cyl_y(0, 0, 9, y0 - 1, y1 + 1)


FP_B = [(24, 0), (52, 0)]       # hai vít M3 giữ tay vào tấm thép


def arm_local():
    y0, yh, yt, yw = 0.0, -HUB_T, -TIP_T, -WEB_T
    b = cyl_y(0, 0, 32, y0, yh) + cyl_y(L, 0, 24, y0, yt)
    b += prism_y([(0, -13), (L, -9), (L, 9), (0, 13)], y0, yw)
    b += prism_y([(12, -13 + 4 * 12 / L), (L - 8, -9), (L - 8, -6), (12, -9.6)], yw, yw - 4)
    b += prism_y([(12, 13 - 4 * 12 / L), (L - 8, 9), (L - 8, 6), (12, 9.6)], yw, yw - 4)
    for i in range(6):                                          # khoét nhẹ giữa bụng
        b -= cyl_y(36 + i * 31, 0, 11, 5, -20)
    b -= cyl_y(0, 0, BRG_D + 0.1, yh, yh + BRG_W)               # ổ 625 phía ngoài
    b -= cyl_y(0, 0, 9.0, 5, -20)
    b -= cyl_y(0, 0, 27.4, 5, -2) + prism_y([(0, -6.7), (52, -6.7), (52, 6.7), (0, 6.7)], 5, -2) + cyl_y(52, 0, 13.4, 5, -2)   # hốc tấm thép truyền lực
    for u, n in FP_B: b -= cyl_y(u, n, 3.4, 5, -20)
    for k in (-3, -1, 1, 3): b -= cyl_y(113.5, k, 3.4, 5, -20)  # rãnh con lăn căng đai 496
    b -= cyl_y(L, 0, BRG_D + 0.1, 5, -BRG_W)
    b -= cyl_y(L, 0, BRG_D + 0.1, yt, yt + BRG_W)
    b -= cyl_y(L, 0, 13.0, 5, -20)
    return b


def place_arm(shape, theta):
    return bd.Pos(PX, ARM_IN, PZ) * bd.Rot(0, -theta, 0) * shape


# --- FA4: đầu kẹp cờ, giữ SG90 trục chúc xuống (gốc u, z tại khớp đầu tay) ------
S2U, S2Y = 2.0, -72.0
CLAMP = (-105.0, POLE_Y - 4)
PLAT_Z = (12.3, 16.3)


def head_local():
    su = S2U - SG_OFF                                           # tâm thân SG90 theo u
    b = box(-10, 10, *CLAMP, -8, 16.3)
    b += box(8, 33, POLE_Y - 11, POLE_Y - 4, -8, 8)                           # ngón cố định
    b += box(-22, 14, -101, S2Y + SG_W / 2 + 3, *PLAT_Z)
    b += prism_y([(-22, 12.3), (-10, 12.3), (-10, 0.3)], -101, -97)
    b -= bd.Pos(POLE_U, POLE_Y, 0) * bd.Cylinder(5.15, 40)      # rãnh ôm cán Ø10
    b -= box(POLE_U, 40, POLE_Y - 5.2, POLE_Y, -10, 10)         # mở phía trước: xe lùi là cán thoát ra
    b -= cyl_y(0, 0, 5.0 + 0.1, -110, POLE_Y)
    b -= bd.Pos(0, (CLAMP[0] + CLAMP[1]) / 2, 10) * bd.Cylinder(1.35, 20)  # vít M3 tỳ trục
    b -= box(su - SG_L / 2 - 0.3, su + SG_L / 2 + 0.3, S2Y - SG_W / 2 - 0.25, S2Y + SG_W / 2 + 0.25, 0, 30)
    for s in (-1, 1):
        for k in (0, 0.5):
            b -= bd.Pos(su + s * (SG_P / 2 + k), S2Y, 14) * bd.Cylinder(1.0, 12)
    return b


# --- FA5: ngón động lắp lên tay horn SG90 ---------------------------------------
def jaw_local(open_deg=0.0):
    b = bd.Pos(S2U, S2Y, -1) * bd.Cylinder(8, 14)
    b += box(S2U, 33, POLE_Y + 4, POLE_Y + 10, -8, 6)
    b += box(S2U - 4, S2U + 6, POLE_Y + 6, S2Y, -8, 6)
    b -= bd.Pos(POLE_U, POLE_Y, 0) * bd.Cylinder(5.15, 40)
    b -= bd.Pos(S2U, S2Y, 0) * bd.Cylinder(1.3, 40)             # vít giữa horn
    b -= bd.Pos(S2U, S2Y, 6 - 2.5) * bd.Cylinder(3.7, 5.01)     # hốc moay-ơ horn
    b -= bd.Pos(S2U + 7, S2Y, 6 - 0.9) * bd.Box(18, 5.6, 1.81)  # rãnh tay horn đơn
    return bd.Pos(S2U, S2Y, 0) * bd.Rot(0, 0, open_deg) * bd.Pos(-S2U, -S2Y, 0) * b


# --- FA6: đế cờ in + cán gỗ Ø6 ---------------------------------------------------
def flag_base():
    """Đáy ở z=0. Côn Ø24 -> Ø35 tự định tâm trong lỗ Ø45 sâu 45."""
    b = bd.Pos(0, 0, 22) * bd.Cone(12, 17.5, 44)
    b += bd.Pos(0, 0, 47.5) * bd.Cone(17.5, 10.5, 7)
    b += bd.Pos(0, 0, 60) * bd.Cylinder(5, 30)
    b += bd.Pos(0, 0, 72.5) * bd.Cone(5, 8, 3) + bd.Pos(0, 0, 75) * bd.Cylinder(8, 2)
    b -= bd.Pos(0, 0, 50) * bd.Cylinder(3.1, 60)                # lỗ cán Ø6,2 từ z=20
    b -= bd.Pos(0, 0, 9.5) * bd.Cone(9.5, 11.7, 19.1)           # rỗng đáy cho nhẹ đầu tay
    b.label, b.color = "FA6_de_co", "#b91c1c"
    return b


def flag_full():
    pole = bd.Pos(0, 0, (20 + FLAG_H) / 2) * bd.Cylinder(3, FLAG_H - 20)
    pole.label, pole.color = "MUA_can_go_D6", "#d6b48a"
    leaf = box(-90, -3, -0.4, 0.4, 85, 145)
    leaf.label, leaf.color = "LAM_la_co_90x60", "#dc2626"
    return [flag_base(), pole, leaf]


# --- Linh kiện mua (khối bao) ------------------------------------------------------
def mg996r():
    sz = PZ - MG_OFF
    b = box(PX - MG_W / 2, PX + MG_W / 2, PLATE_IN - 8, PLATE_IN + 30, sz - MG_L / 2, sz + MG_L / 2)
    b += box(PX - MG_W / 2, PX + MG_W / 2, PLATE_IN, PLATE_IN + 2.6, sz - MG_EAR / 2, sz + MG_EAR / 2)
    b.label, b.color = "MUA_S4_MG996R", "#1f2937"
    h = cyl_y(PX, PZ, HORN_D, ARM_IN, ARM_IN + 3) + cyl_y(PX, PZ, 9, ARM_IN, PLATE_IN - 8)
    h.label, h.color = "MUA_dia_horn_25T", "#cbd5e1"
    return [b, h]


def sg90_local():
    su = S2U - SG_OFF
    b = box(su - SG_L / 2, su + SG_L / 2, S2Y - SG_W / 2, S2Y + SG_W / 2, 12.0, 34.7)
    b += box(su - SG_EAR / 2, su + SG_EAR / 2, S2Y - SG_W / 2, S2Y + SG_W / 2, 16.3, 18.8)
    b += bd.Pos(S2U, S2Y, 9.25) * bd.Cylinder(3, 5.5)
    return b


def pulley(x, z):
    p = cyl_y(x, z, 16, -118.5, -134.5) - cyl_y(x, z, 5, -110, -140)
    p.label, p.color = "MUA_puly_GT2_20T_lo5", "#d97706"
    return p


def lab(s, name, color):
    s.label, s.color = name, color
    return s


def rail_ref():
    """Dầm phải với rãnh né đai rulo 290 (đề nghị sửa, chưa phải bản in)."""
    r = box(-145, 95, -84, -80, 7, 62)
    r -= prism_y([(-14, 70), (-14, 54.0), (96, 44.0), (96, 70)], -90, -70)
    for x, z in FOOT_BOLTS:
        r -= cyl_y(x, z, 3.4, -90, -70)
    return lab(r, "THAM_CHIEU_dam_phai", "#94a3b8")


def assembly_parts(theta, open_deg=0.0, seat=False):
    tx, tz = tip_xz(theta)
    parts = [tower_body(), yoke_body(), lab(place_arm(arm_local(), theta), "FA3_tay_co", "#f97316"), lab(place_arm(drive_plate(FP_B, 13, -2, 0), theta), "KL_tam_S4_thep_2", "#94a3b8")]
    parts += mg996r() + standoffs() + [rail_ref(), pulley(PX, PZ), pulley(tx, tz)]
    at = bd.Pos(tx, 0, tz)
    parts.append(lab(at * head_local(), "FA4_dau_kep", "#0f766e"))
    parts.append(lab(at * jaw_local(open_deg), "FA5_ngon_dong", "#facc15"))
    parts.append(lab(at * sg90_local(), "MUA_S2_SG90", "#1d4ed8"))
    parts.append(lab(cyl_y(PX, PZ, 5, -113.0, -143), "MUA_truc_D5_co_dinh", "#e2e8f0"))
    parts.append(lab(cyl_y(tx, tz, 5, CLAMP[1] - 0.5, -134.5), "MUA_truc_D5_dau_tay", "#e2e8f0"))
    for p in flag_full():
        c, n = p.color, p.label
        parts.append(lab(bd.Pos(tx + POLE_U, POLE_Y, tz - GRIP_H) * p, n, c))
    return parts


def asm(theta, name, open_deg=0.0):
    return bd.Compound(label=name, children=assembly_parts(theta, open_deg))


@model
def tay_co_gap():
    return asm(TH_STOW, "tay_co_gap")


@model
def tay_co_cam():
    return asm(TH_SEAT, "tay_co_cam_co")


# --- Tư thế in: mặt phẳng lớn nhất xuống bàn --------------------------------------
def on_bed(s, name):
    bb = s.bounding_box()
    s = bd.Pos(-bb.center().X, -bb.center().Y, -bb.min.Z) * s
    s.label, s.color = name, "#64748b"
    return s


@model
def FA1_tru_in():
    return on_bed(bd.Rot(90, 0, 0) * tower_body(), "FA1_tru_tay_co")


@model
def FA2_cang_in():
    return on_bed(bd.Rot(90, 0, 0) * yoke_body(), "FA2_cang_ngoai")


@model
def FA3_tay_in():
    return on_bed(bd.Rot(-90, 0, 0) * arm_local(), "FA3_tay_co")


@model
def FA4_dau_in():
    return on_bed(bd.Rot(180, 0, 0) * head_local(), "FA4_dau_kep")


@model
def FA5_ngon_in():
    return on_bed(jaw_local(), "FA5_ngon_dong")


@model
def FA6_de_co_in():
    return on_bed(flag_base(), "FA6_de_co")


if __name__ == "__main__":
    tay_co_gap(); tay_co_cam()
    FA1_tru_in(); FA2_cang_in(); FA3_tay_in(); FA4_dau_in(); FA5_ngon_in(); FA6_de_co_in()
