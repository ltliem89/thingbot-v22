"""KHÔNG DÙNG ĐỂ KẾT LUẬN CỤM LEO ĐẠT: chia đều lực F/4 nên bỏ sót mô men khi xe chúi 9..10 độ, chưa tính vít hãm và khóa bánh cóc.
Tính tay cụm leo mới: hành trình, độ hở sàn khi treo tự do, bền từng tiết diện (N, mm, MPa). Mọi khối lượng là ước tính."""
import math
m, g = 3.9, 9.81; xg, yg, zg = -13, -2, 137                       # trọng tâm mô hình
hx, sad = -94.3, 465.5 + 17.5                                      # tâm móc, cao độ mặt tựa khi cột thu
print("nâng tối đa trước khi cột chạm đáy", 650 - sad, "mm nếu mặt trên xà cao 650")
corners = [(145, 140, 32), (125, 88, 3), (-145, 135, 0), (98, 128, 9.5), (112, 128, 0), (-147, 84, 7)]
for H in (40, 60, 80, 100, 120, 160):
    d = 650 - H - 0.0                                             # từ đáy xe tới mặt tựa
    th = math.atan((xg - hx) / (d - zg)); c, s = math.cos(th), math.sin(th)
    low = min(650 - ((d - z) * c + (x - hx) * s) for x, _, z in corners)
    print("nâng %d: chúi %.1f độ, điểm thấp nhất cách sàn %.0f mm" % (H, math.degrees(th), low))
P = m * g
for tag, k in (("tĩnh", 1), ("giật x3", 3)):
    F = P * k; D = F / 2; T = D * 15.5; U = T / 12
    Ma = D * 11.8 * (98 - 11.8) / 98 * 1 + T / 19 * 21 * .79 + U * 7 * .93
    Z = math.pi * 8 ** 3 / 32; vm = math.sqrt((Ma / Z) ** 2 + 3 * (16 * T / math.pi / 512) ** 2)
    r = [("trục tang thép Ø8", vm, 350), ("tấm móc nhôm 3, sống 18 mm, một tấm chịu hết", F * 28 / (3 * 18 ** 2 / 6) + F / 54, 120), ("vành móc nhôm 13x3", F * 24 / (3 * 13 ** 2 / 6), 120),
         ("trục puly M6 chìa 8 mm", F * 8 / (math.pi * 216 / 32), 200), ("răng cóc thép, ép 1.7x1.8 mm", U / (1.7 * 1.8), 200), ("vít vai M5 của cóc", U * 4 / (math.pi * 125 / 32), 200),
         ("dầm W4 nhôm, neo cáp y=-26", D * 19 * 71 / 90 / ((10 - 4.3) * 16 ** 2 / 6), 120), ("dải sàn nhôm A, 22 mm hữu hiệu", F / 4 * 23 / (22 * 9 / 6), 120), ("chân L15 nhôm dày 3, rộng 27", F / 4 * 9 / ((27 - 6.8) * 9 / 6), 120)]
    print(tag, "| cáp %.0f N, chốt cóc %.0f N" % (D, U))
    for n, s, R in r: print("   %-48s %6.1f MPa  hệ số %.1f" % (n, s, R / s))
C = 54 * (650 - 163); q = C / 129                                 # đâm xà bằng cột: lực đỉnh 54 N ở z=650
print("đâm xà 54 N: ống 22x1.5 %.0f MPa (hệ số %.1f), lực chân cột %.0f N" % (C / 789, 120 / (C / 789), q), "| W6 nhôm %.0f MPa (hệ số %.1f)" % (q * 23 / (23.2 * 36 / 6), 120 / (q * 23 / 139.2)), "| W5 nhôm 16x4 %.0f MPa (hệ số %.1f)" % ((q + 54) * 33 / 8 / (16 * 16 / 6), 120 / ((q + 54) * 33 / 8 / (16 * 16 / 6))))
for n, Ts, w0 in (("TT yếu", 145 * 6.5 / 7.4, 90 * 6.5 / 7.4), ("TT khỏe", 245 * 6.5 / 6, 120 * 6.5 / 6)):
    Tm = P / 2 * 15.5 / 8 / .7; x = Tm / Ts; v = w0 * (1 - x) / 60 / 8 * math.pi * 31 / 2
    print(n, "tải %.0f%% mô-men kẹt, nâng %.1f mm/s, 100 mm mất %.0f s" % (100 * x, v, 100 / v))
