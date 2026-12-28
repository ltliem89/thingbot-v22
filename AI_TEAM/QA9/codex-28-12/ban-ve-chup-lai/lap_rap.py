"""Lắp cả robot QA9 từ các cụm mới, tư thế xuất phát."""
import build123d as bd
from cad import model
import khung, leo_dien as ld, nang_bong as nb, tay_co, thu_bong as tb, truyen_dong as td, xa_bong as xa


def groups():
    g = {"khung": khung.parts(), "xa": xa.parts(xa.A_GAP), "thang": td.th_parts(), "nang": nb.parts(), "thu": tb.parts(), "leo": ld.parts(),
         "co": [x for x in tay_co.assembly_parts(tay_co.TH_STOW) if "THAM" not in x.label]}
    w = [x for x in td.bx_parts() if "THAM" not in x.label]
    for x in list(w):
        m = bd.mirror(x, about=bd.Plane.XZ); m.label, m.color = x.label + "_P", x.color; w.append(m)
    g["banh"] = w
    return g


@model
def lap_robot(): return bd.Compound(label="lap_robot", children=[p for g in groups().values() for p in g])


if __name__ == "__main__":
    lap_robot()
