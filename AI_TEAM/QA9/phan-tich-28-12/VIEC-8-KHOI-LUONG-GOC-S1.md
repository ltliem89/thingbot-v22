# Việc 8: khối lượng, sức kéo và góc S1 của bản nháp mới

Ngày 28/12/2026. Kiểm `CHE-TAO-QA9/NHAP-CHUA-GUI-IN` và `src/`, chỉ đọc. **Chưa có gì được cân, đo hay thử thật.** Khối lượng lấy thể tích CAD nhân mật độ, đồ mua là số ước.

## Kết luận

1. **Xe hoàn chỉnh khoảng 3,8 kg**, có đủ caster, vít, dây, đai và 9 bóng.
2. **Động cơ quyết định nhiều hơn khối lượng.** Loại khỏe kéo tốt cả 3,9 kg. Loại yếu chạy thẳng được, nhưng có thể đứng yên khi quay tại chỗ lúc pin sụt.
3. **Giảm lặt vặt chỉ bớt khoảng 150 đến 240 g.** Muốn dưới 3 kg thì phải bỏ cụm leo, nặng gần 1 kg.
4. **Các góc S1 mới dùng được để thử, nhưng nên sửa ba chỗ:** đẩy vít cữ ra để dừng ở d = −7, bỏ ý "hai vít cùng chạm núi", và chỉ thả 4 quả ở Rãnh 3.

## 1. Khối lượng

| Nhóm | In | Mua và kim loại | Tổng (g) |
|---|---:|---:|---:|
| Khung | 329 | 0 | 329 |
| Bánh và 2 TT | 46 | 188 | 234 |
| Thang, M3 | 158 | 128 | 286 |
| Đường bóng, máng U | 462 | 59 | 521 |
| Miệng thu, rulo | 130 | 180 | 310 |
| Máng S1, chụp | 175 | 133 | 308 |
| Tay cờ | 163 | 148 | 311 |
| **Riêng cụm leo** | 37 | 945 | **982** |
| Bo, pin, công tắc, PS2 và khay | 21 | 201 | 222 |
| **Tổng trong mô hình** | | | **khoảng 3.500** |
| Caster, vít, dây, đai, dây thun, 9 bóng [ước] | | | khoảng 320 |

Script `can_xe.py` tính cao một chút: cán cờ bằng gỗ bị nhân mật độ thép (dư 26 g), ổ bi bị tính đặc. Con số 3,6 kg vì vậy hơi dư, nhưng 3,8 đến 3,9 kg khi hoàn chỉnh là hợp lý.

Trọng tâm ở x −18, cao 143 mm; caster chịu khoảng 35% tải.

## 2. Sức kéo và tời

Codex tính (`../codex-28-12/E-khoi-luong-moi/`), tôi kiểm lại bằng công thức tay và khớp. Hai động cơ là hai giả định: yếu 0,145 N·m ở 7,4 V, khỏe 0,245 N·m ở 6 V. Mỗi ô ghi yếu / khỏe, tính ở 6 V.

| | 3,0 kg | 3,6 kg | 3,9 kg |
|---|---:|---:|---:|
| Tăng tốc 1 m/s², % mô-men kẹt | 58 / 28 | 69 / 33 | **75** / 36 |
| Gia tốc lớn nhất khi giữ dưới 70% (m/s²) | 1,3 / 3,1 | 1,0 / 2,5 | 0,9 / 2,3 |
| Bắt đầu quay tại chỗ, % mô-men kẹt | 79 / 38 | 88 / 42 | **95** / 46 |
| Tời khi leo, % mô-men kẹt | 35 / 17 | 42 / 20 | 45 / 22 |
| Nâng xe 100 mm (giây, ở 6,5 V) | 18 / 9 | 20 / 9 | 21 / 9 |

- Mức 72% ở 3 kg trước đây dùng cản lăn gần gấp đôi. Với cản đó, 3,6 kg là 86% và 3,9 kg là 94%.
- **Quay tại chỗ:** động cơ yếu không quay nổi ở 5,1 V với 3,6 đến 3,9 kg, và ở 4,5 V với mọi khối lượng.
- **Gờ 2 mm:** động cơ yếu với caster Ø26 không qua được từ lúc đứng yên, ở mọi khối lượng đã thử. Có đà 0,2 m/s thì qua. Động cơ khỏe qua được. Chưa thấy tài liệu nói sân có gờ 2 mm ở đâu.
- **Tời:** đủ sức. Trường hợp xấu nhất (yếu, 4,5 V, hiệu suất thấp, 3,9 kg) cần 76%.

**Vậy trước khi cắt chức năng, hãy đo mô-men của đúng động cơ sẽ dùng.** Cần ít nhất khoảng 0,18 N·m ở 6 V để xe 3,9 kg bắt đầu quay ở mức 62% mô-men kẹt.

## 3. Giảm khối lượng

### Giữ đủ chức năng

| Việc | Bớt (g) | Ghi chú |
|---|---:|---|
| In 3 vách, ruột 15% cho phần ít tải (máng, vách dẫn, đế cờ, thanh ngang, khay) | 48 | Không đụng gối bi, má thang, dầm, đế trụ |
| Trục rulo Ø6 và Ø5: thép sang nhôm | 45 | Võng tính 0,25 đến 0,3 mm khi ép 10 N; kiểm vít hãm |
| Hai ống cách ở móc: thép hoặc đồng sang nhôm | 24 | Nếu định mua thép |
| Trụ tay cờ FA1: 3 vách, ruột 15% | 17 | Ứng suất tính thấp; giữ đặc quanh ổ bi |
| Khoan rỗng puly 50T và 38T | 12 | [ước] |
| **Cộng** | **khoảng 146** | Xe còn khoảng 3,7 kg |

Chỉ làm khi đã tính hoặc thử lại, thêm khoảng 95 g: S5 đổi sang SG90 (46), khoét thêm hai má W1/W2 (25), ống cột ngoài thành 1,2 mm (25, làm hệ số khi đâm xà giảm từ 3,6 xuống khoảng 2,9).

**Không giảm:** W4, W6, móc, cóc, trục tang, dải nhôm sàn, gối bánh, mối nối má thang. Caster, vít và dây chưa có số thật.

### Phải bỏ chức năng, đội chọn

S là tổng điểm nhiệm vụ của cả 4 robot. Điểm trận chung cho cả 4 đội.

| Phương án | Xe còn | Mất điểm |
|---|---:|---|
| A. Giữ hết, giảm phần trên | khoảng 3,7 kg | 0 |
| B. Bỏ cụm leo, thêm que chỉ để chạm xà | khoảng 2,8 kg | 0,05 × S: S = 200 / 400 / 600 mất 10 / 20 / 30 |
| C. Bỏ hẳn leo | khoảng 2,7 kg | 0,10 × S: mất 20 / 40 / 60 |
| D. Bỏ tay cờ, giữ leo | khoảng 3,4 kg | 20 hoặc 40 điểm cờ, trước hệ số nhân |

- So với bản leo hiện tại, vốn chỉ treo ở Khu vực Đất (+0,10). Nếu có robot bạn đẩy qua vạch thì được +0,20, và bỏ leo mất gấp đôi.
- Que chạm xà phải cao tới khoảng 650 mm; 100 g là số ước, chưa có thiết kế. Luật cho +0,05 khi robot chạm xà mà vẫn còn trên sàn.
- Bỏ cụm leo thì khay bo mạch cần giá mới, vì đang bắt vào hai má tời. Trọng tâm dồn ra trước, caster chịu khoảng 53% tải, nên phải dời pin hoặc caster.

**Đề xuất:** đo động cơ trước. Nếu đủ khỏe, chọn A. Nếu yếu, chọn B. Lắp và lái thử xe khi chưa gắn cụm leo để có số thật cho cả hai.

## 4. Góc S1

Tôi chạy lại tệp của luồng dựng, rồi tăng lên 101 ca với bước thời gian nhỏ bằng nửa, và kiểm quả đầu bằng mã 2D riêng.

| Chỗ thả | Báo cáo của luồng dựng | Tôi chạy lại (quả 1 đến 6, %) | Kết luận |
|---|---|---|---|
| Rãnh 3, 28°, d −12 | 95, 98, 95, 88, 78, 54 | 100, 88, 86, 75, 74, 57 | Chạy lại đúng số cũ; từ quả 2 số cũ hơi cao |
| Rãnh 2, 36°, d 24 | 100, 85, 85, 90, 73, 2 | 100, 91, 92, 90, 76, 0 | Xác nhận, tối đa 4 quả |
| Rãnh 1, 62°, d 6 | 95, 93, 93, 98, 76, 76 | 90, 93, 92, 95, 68, 69 | Xác nhận ở d 6 |
| Rãnh 3, 22°, d −12 | không vào | 0 | Xác nhận: bỏ 22° khi tì núi |

Chia bước nhỏ thêm một nửa, Rãnh 3 còn 100, 76, 62, 54, 59, 52%. Vậy chỉ quả đầu là chắc. Lỗi chính là bóng sau bị quả trước chặn lại trong chụp.

**Cần sửa hoặc ghi lại:**

1. **Đẩy hai vít cữ ra 5 mm để d ≈ −7.** Với 28°, dải dùng được là d −14 đến +4. Mã 2D của tôi cho thấy ở d −16 bóng kẹt toàn bộ. Dừng ở −12 chỉ cách chỗ hỏng 2 đến 4 mm, trong khi núi mới đo tới ±2 mm.
2. **Chỉ vít trái chạm núi.** Máng lệch 100 mm sang trái, nên khi máng ngắm giữa núi thì vít phải nằm cách tâm núi 193 mm, đúng góc bo. Vít trái nằm gần thẳng hàng với máng nên khoảng cách vẫn đúng, nhưng đẩy mạnh sẽ làm xe xoay. Tiến chậm và dừng khi vít trái chạm.
3. **Sai lệch cho phép ở Rãnh 3:** xoay 4° vẫn được ba quả đầu từ 95%. Xoay trái 8° thì chụp vướng núi. Lệch ngang 20 mm: hai quả đầu từ 93%. Lệch 40 mm: quả đầu còn khoảng 60%. Nên có vạch ngắm trên máng.
4. **Rãnh 1 không có dư như README ghi.** "Lệch 3 mm vẫn được" chỉ đúng phía xa: d 9 còn 83%, nhưng d 3 chỉ 25%.
5. **Rãnh 2:** lùi 24 đến 42 mm từ chỗ tì là đúng. Lùi 48 mm thì quả thứ 2 còn 68%. Nếu đẩy vít cữ ra 5 mm thì lùi khoảng 31 mm thay vì 36.

Chữa Cháy 68° nằm trong dải 65 đến 70° đã kiểm ở VIEC-7, giữ nguyên.

## 5. Chiến thuật điểm

Một chuyến 9 bóng xanh lên một núi, có cắm cờ, chưa nhân hệ số leo:

| Rãnh 3 / 2 / 1 | Nếu vào hết | Kỳ vọng theo mô phỏng |
|---|---:|---:|
| 6 / 2 / 1 | 155 | 134 |
| 5 / 3 / 1 | 150 | 134 |
| **4 / 4 / 1** | 145 | 132 |
| 6 / 3 / 0 | 140 | 120 |

**Đổi sang 4 / 4 / 1.** Kỳ vọng gần như bằng 6 / 2 / 1, mà tránh được hai quả cuối ở Rãnh 3, khi khoảng một phần ba số ca bóng kẹt trong chụp. Vẫn nên thử một quả Rãnh 1.

## 6. Thử thật trước

1. Cân: hai ống cột, một TT, pin và hộp, bo mạch, một dầm in thử.
2. Đo mô-men kẹt TT ở 6 V bằng tay đòn 50 mm; đo lực cần để xoay xe trên thảm.
3. In chụp XA6, máng XA1 và một đoạn núi. Thả 4 quả liên tiếp ở Rãnh 3, lặp 10 lượt, đếm số lần kẹt.

Tệp: `viec8/` (cân, mô phỏng, nhật ký).
