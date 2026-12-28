"""Bản vẽ phẳng DXF cho chi tiết kim loại phẳng: lấy mặt lớn nhất của khối 3D nên luôn khớp mô hình. Vẽ 1:1, mm."""
import build123d as bd
from cad import model
import leo_dien as ld, tay_co as tc, xa_bong as xa


def flat(s):
    f = max((k for k in s.faces() if k.geom_type == bd.GeomType.PLANE), key=lambda k: k.area)
    q = bd.Plane(origin=f.center(), z_dir=f.normal_at()).to_local_coords(f)
    b = q.bounding_box(); return bd.Pos(-b.min.X, -b.min.Y, -b.min.Z) * q


@model
def W1_ma_trai_nhom_3(): return flat(ld.cheek(1))
@model
def W2_ma_phai_nhom_3(): return flat(ld.cheek(-1))
@model
def W5_kep_cot_nhom_4(): return flat(ld.strap())
@model
def H1_moc_A_nhom_3(): return flat(ld.hook_plate(-47, -44, True))
@model
def H2_moc_B_nhom_3(): return flat(ld.hook_plate(7.5, 10.5, False))
@model
def D1_dai_san_A_nhom_3(): return flat(ld.straps()[0])
@model
def D2_dai_san_B_nhom_3(): return flat(ld.straps()[1])
@model
def C1_banh_coc_thep_4(): return flat(ld.ratchet())
@model
def C2_chot_coc_A_thep_1_7(): return flat(ld.pawl(ld.FA, 0, 1.7))
@model
def C3_chot_coc_B_thep_1_7(): return flat(ld.pawl(ld.FB, 0, 1.7))
@model
def T1_tam_S1_thep_2(): return flat(xa.drive_plate(xa.XP_B, 14, 0, 2))
@model
def T4_tam_S4_thep_2(): return flat(tc.drive_plate(tc.FP_B, 13, 0, 2))
@model
def W4_dam_nhom_16x10_3D(): return ld.beam()
@model
def W6_chan_cot_nhom_phay_3D(): return ld.mast_foot()


if __name__ == "__main__":
    for f in (W1_ma_trai_nhom_3, W2_ma_phai_nhom_3, W5_kep_cot_nhom_4, H1_moc_A_nhom_3, H2_moc_B_nhom_3, D1_dai_san_A_nhom_3, D2_dai_san_B_nhom_3, C1_banh_coc_thep_4, C2_chot_coc_A_thep_1_7, C3_chot_coc_B_thep_1_7, T1_tam_S1_thep_2, T4_tam_S4_thep_2, W4_dam_nhom_16x10_3D, W6_chan_cot_nhom_phay_3D): f()
