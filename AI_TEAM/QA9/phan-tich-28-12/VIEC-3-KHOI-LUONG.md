# Việc 3 · Khối lượng, trọng tâm, tải caster (QA9 F1-610, nhánh share9, M3 cải tiến)

Chạy lại: `bun viec3/khoi_luong.ts` (bản in nhẹ: `VACH=.08 INF=.15 bun viec3/khoi_luong.ts`), `bun viec3/cua_so.ts`.

**Chưa món nào được cân.** Phần in lấy thể tích từ lưới 3D nhân mật độ. Phần mua lấy từ BOM (ước lượng, sai số khoảng ±43 g). Chỗ hai khối in lồng nhau bị tính hai lần, nên phần in có thể dư vài phần trăm.

## Kết luận

1. **Xe thật nhiều khả năng nặng 2,6–3,0 kg khi có 9 bóng**, không phải 2,35 hay 2,45 kg.
2. **Luật R01 không giới hạn khối lượng.** Mốc 2.400 g chỉ là mốc nội bộ. Nên thay bằng mốc theo động cơ và tời, ví dụ 3,0 kg, rồi cân thật.
3. **Trọng tâm ổn.** Caster chịu 30–32% (mục tiêu 28–30%), lệch ngang khoảng 6 mm.

## 2.352 g và 2.452 g khác nhau ở đâu

Chênh đúng 99,4 g, là 9 gá cũ trong nền QA5 (gá TT 63,2 + gá servo 36,2). Chuỗi 2.452 g cộng cả gá cũ lẫn gá QA7. Chuỗi 2.352 g bỏ gá cũ.

Đo lại gá đang có trong mô hình thì **bỏ hẳn 99,4 g là sai**:

| Cách tính cụm gá (cả ống và vít cụm trước) | Gam |
|---|---:|
| Chuỗi 2.352 g | 137 |
| Chuỗi 2.452 g | 237 |
| Lưới thật 185 cm³, in 4 vách | 264 |

Bảng QA7 ghi gá M1 chỉ "thêm" 5,4 g, tức là phần bổ sung, không phải cả cái gá. Vì vậy 2.452 g gần đúng hơn cho cụm gá. Nhưng cả hai chuỗi đều sai lớn hơn ở chỗ khác: phần in của nền tính đặc 52%, trong khi tấm mỏng 3–4 mm in ra gần như đặc.

## Khối lượng toàn xe, mỗi mã tính một lần

| Cách in | Khung đặc, 0 / 9 bóng | Khung nhẹ, 0 / 9 bóng | Caster (khung đặc, 9 bóng) |
|---|---:|---:|---:|
| Giả định cũ 52% | 2.400 / 2.425 | 2.348 / 2.373 | 29,7% |
| In nhẹ: 2 vách, infill 15% | 2.561 / 2.585 | 2.542 / 2.566 | 31,1% |
| **In thường: 4 vách, infill 30%** | **2.959 / 2.983** | 2.881 / 2.905 | 31,8% |
| Đặc 100% | 3.073 / 3.098 | 2.971 / 2.995 | 32,0% |

**Chưa trừ:** tổng 2.983 g còn tính UBEC, cầu H và MG90S. Đổi hai servo sang SG90 bớt khoảng 10 g, còn khoảng 2.973 g (ước, chưa cân). UBEC và cầu H chưa có số riêng để trừ.

Phần mua và gia công chiếm 1.706 g. Khi in thường với 9 bóng: tâm X 5,9 · Y 120,6 · Z −22,3 mm. Caster chịu 9,3 N, hai bánh sau 20 N. Xe nhấc caster khi gia tốc quá khoảng 3,9 m/s².

## Phần bị trùng hoặc lệch

- **Hai cụm cờ cùng hiện.** Cụm V22 cũ (cột 14 × 22 × 286 mm, tay 210 mm) chưa được ẩn khi bật F1, chồng với tay cờ QA7. In nhầm thì thêm khoảng 130 g. Bảng trên không tính cụm cũ.
- **Khung nhẹ không khớp pát.** BOM tính theo khung nhẹ và giao diện mặc định bật khung nhẹ, nhưng khung nhẹ chưa có lỗ bắt pát. Cửa sổ trước của dầm trái còn cắt vào lỗ bắt trụ post3 (Y 50, Z 58,5).
- **Caster không hiện trong chế độ F1**, nên việc quét va chạm chưa bao gồm caster.
- Miệng thu trong lưới 107 cm³, BOM 72. Hai má tời 71 cm³, BOM 46.
- Vỏ polycarbonate hai tấm nặng khoảng 165 g và chưa được tính.
- Mạch cầu H, hạ áp và chân UBEC phải bỏ theo RE03. Chưa trừ vì chưa có khối lượng riêng.

## Giảm khối lượng

So với khung đặc, in thường, 9 bóng. Dấu + ở cột ΔY là trọng tâm cao lên.

| Việc | Giảm (g) | ΔY / ΔZ (mm) | Ảnh hưởng độ bền | Nên làm |
|---|---:|---:|---|---|
| Ẩn và không in cụm cờ V22 | tránh 130 | – | Không | Có |
| Không lắp vỏ PC | tránh 165 | – | Mất che chắn | Có |
| MG90S → SG90 (RE02 bắt buộc) | khoảng 10 | −0,3 / −0,2 | Bánh răng nhựa, dễ mẻ khi kẹt | Bắt buộc |
| Khoét 35% vách trước thang | 11 | −0,3 / −0,4 | Nhỏ, giữ viền | Có |
| Khoét 35% đế M3 | 6 | +0,2 / 0 | Tránh quanh lỗ vít | Có |
| Khoét nóc vòm | 13 | +0,2 / +0,2 | Nhỏ | Có |
| Bỏ hai tấm chắn ngoài bánh | 23 | +0,6 / +0,4 | Không chịu lực, nhưng hở bánh | Tùy đội |
| Dầm biên khung nhẹ | 27 | +0,8 / 0 | **Giảm khoảng 18% độ cứng uốn tại cửa sổ**, trúng lỗ post3 | Chưa, phải dời cửa sổ |
| Sàn sau khung nhẹ 2,5 mm | 30 | +1,1 / +0,2 | **Phần nền giữa các gân chỉ còn khoảng 24% độ cứng uốn** | Không |
| Sàn mũi khung nhẹ | 7 | +0,3 / −0,2 | Yếu chỗ đế S1/S3 | Không |

Không giảm số vách ở gá động cơ, gối bi, má tời, đế cột. Muốn nhẹ thì dùng 2 vách cho máng, phễu và vách dẫn, vì các phần này mỏng và ít tải.

## Cần cân trước

Theo mức ảnh hưởng: cột nhôm và móc, 4 TT, 3 MG996R, pin và khay, trục thép, một dầm biên in thử. Có 6 số này thì khoảng sai số giảm nhiều nhất.
