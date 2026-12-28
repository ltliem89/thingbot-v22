"""Cài lỗi biết trước: đặt lại cầu đỉnh cũ, bộ dò cánh phải báo chạm."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src"))
import build123d as bd, nang_bong as nb
from tay_co import box
old = bd.Pos(36, -20, 318.2) * bd.Rot(0, -12, 0) * bd.Box(16.4, 50, 2.5); n = 0; tong = 0
for i in range(40):
    for q in nb.paddles(i * 122 / 40):
        v = q & old; v = sum(k.volume for k in v) if isinstance(v, (list, tuple)) else (v.volume if v else 0); n += v > .3; tong += v
print("cầu cũ: số lần chạm", n, "tổng mm3", round(tong)); assert n > 0
