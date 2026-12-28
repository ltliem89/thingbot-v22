# Việc 5: rà mã nguồn, kiểm tra mô phỏng, bảng số liệu để phản biện

Mẫu xe QA9 F1-610, nhánh `share9`, ngày 28/12/2026. **Chưa số nào được đo trên robot thật.** Cập nhật 13:30 theo bản nháp CHE-TAO-QA9 và 6 góp ý phản biện. Bảng để điền số đo và ý kiến: `BANG-SO-LIEU-QA9.csv` (mở bằng Excel).

## Kết luận

1. **Chưa gửi in bộ hiện tại.** Còn 4 việc chặn: sửa P1, hạ trục S3, làm lại miệng xả S1, bỏ các linh kiện sai luật.
2. **Dòng "PASS" trong mã không có nghĩa là robot đạt.** Có bài kiểm tra in PASS trong khi báo 16 va chạm.
3. Động cơ, khối lượng và trọng tâm ổn theo tính toán, nhưng đều dựa vào mô-men TT chưa đo (ở 6 V: 0,118 đến 0,245 N·m). Với mức thấp, xe 3,0 kg cần 72% mô-men kẹt khi tăng tốc.

## Kết quả chạy kiểm tra có sẵn

| Kiểm tra | Kết quả |
|---|---|
| Kiểm kiểu TypeScript | đạt, 0 lỗi |
| Đóng gói giao diện (ra thư mục tạm) | đạt |
| 10 bài: M3, QA5, QA6, QA7 (6 bài), QA9 | chạy đạt |
| `v22.test.ts` | hỏng ở bước đầu T00: tệp `model.json` trên máy dùng xuống dòng kiểu Windows nên mã băm khác. Chạy bản sao đổi xuống dòng thì đạt 25/25. Không phải lỗi robot |
| `qa8TroughBrackets.test.ts` | hỏng ở `share9`: QA9 bật mặc định nên nhóm QA8 bị ẩn. Bài kiểm tra đã cũ. Ở nhánh chính vẫn chạy |

`export9.ts`, `qa9Motion.ts`, `weight9.ts` không chạy; `export9.ts` có ghi tệp.

## Lỗi trong mã làm sai kết luận

| # | Chỗ | Vấn đề | Hậu quả |
|---|---|---|---|
| 1 | `m3Full9Physics.ts:1367` | chặn tốc độ bóng ở 1.100 mm/s (`m3Physics2D.ts:1207` chặn 1.200) | báo 9/9 vào khay; bỏ chặn và cho nảy 0,5 thì 0/9 |
| 2 | cùng tệp, tiếp xúc máng S1 và khay | giảm chấn 0,85 làm hệ số nảy chỉ còn 0,10 | bóng gần như không nảy |
| 3 | `f1Kinematics.ts:95` | khay có thành cao 32 mm | luật không có khay; ô không thành chắn |
| 4 | `f1MassAndWinch.ts:84` | `ruleMaxMassG: 2400` đặt tên như luật | luật không giới hạn khối lượng |
| 5 | `f1CollisionAudit.ts` | đo khe bằng hộp bao thẳng trục | báo khe 0,5 mm ở nơi thật là 50 mm; bỏ sót chỗ cột P1 xuyên dây W06a |
| 6 | `qa8TroughBrackets.test.ts:84` | bài kiểm tra bắt buộc phải có va chạm mới đạt | in "PASS QA8: status=CLASH clashes=16" |
| 7 | `qa9.test.ts:104` | bài kiểm tra bắt buộc khe P1 là 0,5 mm | khóa báo động giả ở dòng 5, sửa đúng thì bài này hỏng |
| 8 | mô phỏng S3 | tốc độ 540°/s của MG90S, loại không được dùng | SG90 chậm hơn thì có thể nhả hai quả |
| 9 | `qa6Electrical.ts`, BOM | còn UBEC, driver cầu H | trái luật RE03 |
| 10 | mô phỏng M3 | tốc độ đai cố định | không thể phát hiện động cơ kẹt |

## Câu hỏi cho Mỹ và đội phản biện

1. Chụp cứng ở miệng máng S1 (VIEC-6) có giữ được bóng trong ô 600 mm khi thử thật không?
2. Hạ trục S3 7 mm có vướng gá servo và sàn máng không?
3. Trụ P1 ống nhôm Ø10 dài 252 mm có đủ cứng không? Phần này chưa được tính.
4. Mô-men TT thật là bao nhiêu? Mọi tỉ lệ mô-men phụ thuộc số này.
5. Ai dừng M3 khi đủ 9 quả? Xe chưa có cơ cấu chặn quả thứ 10.

## Thứ tự thử thật

1. Cửa S3: 9 bóng, 20 lượt, ghi số lần ra 0, 1, 2 quả.
2. Độ nảy bóng: thả từ 30 cm xuống sàn sân.
3. Mô-men TT ở 6 V.
4. Điện áp chân servo ThingBot khi 3 servo cùng chạy.
5. Cân từng nhóm chi tiết.

## Bảng số liệu

| Mã | Đại lượng | Giá trị | Nguồn | Mốc so | Đánh giá |
|---|---|---|---|---|---|
| L01 | Giới hạn khối lượng | không có  | luật R01 |  | mốc 2.400 g trong mã không phải luật |
| L02 | Loại servo cho phép | chỉ SG90, MG996R, tối đa 5  | luật RE02 |  | CHƯA ĐẠT: mã và BOM còn MG90S |
| L03 | Nối pin, động cơ | thẳng vào ThingBot, không driver, không hạ áp  | luật RE03 |  | CHƯA ĐẠT: mô hình còn UBEC, cầu H |
| L04 | Động cơ TT loại xanh | dùng được  | người dùng xác nhận 28/12/2026 | luật RE02 ghi TT vàng | đạt theo xác nhận, chưa rõ có văn bản BTC không |
| L05 | Lò xo trợ duỗi cột leo | dùng được  | người dùng xác nhận 28/12/2026 | RC04 cấm lò xo bật, phóng robot lên xà | đạt theo xác nhận, chưa rõ có văn bản BTC không |
| L06 | Khu vực Chữa Cháy | ô 600 × 600, không thành chắn mm | luật 2.2.2 |  | CHƯA ĐẠT: mô phỏng dùng khay có thành |
| P01 | Khe trụ P1 Ø10 mới với cánh nâng, đủ vòng đai: đế / ống / đầu | 4,0 / 13,4 / 26,8 mm | đo lưới CAD | ≥ 2 [mốc đề nghị] | đạt |
| P02 | Đế P1A với thanh ngang K4 / đệm động cơ BX2 | 1,5 / 1,5 mm | đo lưới CAD | ≥ 1 [mốc đề nghị] | đạt |
| P03 | Đế P1A với đai 610 phải | 26,5 mm | đo lưới CAD | ≥ 2 [mốc đề nghị] | đạt |
| P04 | Đầu trụ P1B với cán cờ khi tay cờ ở 133,5°, trước / sau khi vát X −72 | 1,7 / 2,9 mm | đo lưới CAD, bước 0,5° | ≥ 2,5 [mốc đề nghị] | phải sửa trước khi in |
| P05 | Dây W02b tuyến cũ với đế P1A và ống Ø10 | 0 (đâm xuyên) mm | đo lưới CAD | ≥ 3 [mốc đề nghị] | KHÔNG ĐẠT, phải đi dây lại |
| P06 | Vị trí trụ P1 Ø10 | X −65, Z −48 mm | bản nháp CHE-TAO-QA9 |  | thay (−63, −43,3) của trụ vuông cũ |
| T01 | Mô-men kẹt TT ở 6 V, động cơ yếu / khỏe | 0,118 / 0,245 N·m | yếu: 0,145 trong mã quy từ 7,4 V, khỏe: Adafruit × 0,65 |  | CHƯA ĐO, ảnh hưởng mọi dòng T02 đến T05 |
| T02 | Mô-men bánh xe ở 2,45 / 3,0 kg | 0,069 / 0,085 N·m | tính | ≤ 70% của 0,118 | 58% đạt / 72% VƯỢT |
| T03 | Mô-men M3, gốc / cải tiến | 0,026 / 0,033 N·m | tính | ≤ 70% của 0,118 | 22% / 28%, đạt |
| T04 | Mô-men M4 bán kính 12,6, ở 2,45 / 3,0 kg | 0,028 / 0,035 N·m | tính | ≤ 70% của 0,118 | 24% / 29%, đạt |
| T05 | Nâng 260 mm, xe 2,45 kg, động cơ khỏe / yếu | 30 / 46 s | tính, 6 V |  | cần tính vào chiến thuật |
| T06 | Ứng suất bánh răng POM M4, 3,0 kg, bán kính 12,6 | 13,1 MPa | tính, dự phòng 2 | ≤ 15 [giả định] | đạt sát |
| T07 | Trục bánh cắm vào moay-ơ | 3,5 mm | đo mô hình cũ | xuyên hết 25 | lỗi, dùng trục dài ≥ 50 mm |
| T08 | Căng đai 610 | 8 N mỗi nhánh | tính | 6 đến 11 | cần cơ cấu căng |
| T09 | Puly rulo | 20T / 50T, đai 300, tỉ số 0,4  | tính và đo CAD |  | chọn thay 16T/40T/290 |
| T10 | Khe nhỏ nhất của đai rulo với rãnh dầm | 4,2 mm | tính | ≥ 2 [mốc đề nghị] | đạt |
| T11 | Trục đảo chiều với đai 300 | Z 0,55, Y 67,99 mm | tính |  | rãnh cong 4° đến 9° quanh BSLO |
| K01 | Xe với 9 bóng, in nhẹ / in thường | 2.585 / 2.983 g | thể tích CAD + BOM ước lượng | không có mốc luật | CHƯA CÂN, chưa trừ UBEC, cầu H và đổi SG90 (khoảng −10 g) |
| K02 | Chênh 2.352 và 2.452 g | 99,4 g | đối chiếu BOM |  | hai số cũ đều thấp, không dùng |
| K03 | Trọng tâm X / Y / Z, in thường 9 bóng | 5,9 / 120,6 / −22,3 mm | tính |  | đạt |
| K04 | Tải caster | 30 đến 32 % | tính | 28 đến 30 [mốc nội bộ] | vượt nhẹ, chấp nhận |
| K05 | Gia tốc làm nhấc caster | 3,9 m/s² | tính | > 1 | đạt |
| F01 | Servo S3 chậm nhất vẫn nhả đúng một quả, thiết kế hiện tại | khoảng 420 °/s | mô phỏng | SG90 500 đến 600 không tải | dư ít |
| F02 | Như trên, khi hạ trục S3 7 mm (chạy lại đúng trục) | ≤ 200 °/s | mô phỏng |  | 0/20 ca sai, đã có trong bản nháp |
| F03 | Vùng không chốt nào chặn bóng, hiện tại / hạ 7 mm | 29,3 / chồng 7,8 ° | hình học | ≤ 0 | phải sửa |
| F04 | Đường kính bóng chạy đúng | 39,5 đến 41 mm | mô phỏng | bóng 40 | đạt |
| F05 | Giới hạn nạp ở 90 vòng/phút | 1 quả mỗi 1,13 s | bước cánh / tốc độ đai |  | người lái phải nhấp nhịp |
| F06 | Nạp khi bóng chen nhau | không kết luận được  | mô phỏng hỏng, bóng xuyên thành |  | CHƯA BIẾT |
| F07 | Bóng ở lại khay, có / không chặn tốc độ 1.100 mm/s, nảy 0,5 | 9/9 / 0/9 quả | mô phỏng | 9/9 | KHÔNG ĐẠT |
| F08 | Vận tốc ngang đúng miệng máng S1: cũ / mới 36° / mới 65° | 860 / 750 đến 880 / 580 đến 610 mm/s | mô phỏng | ≤ 300 [mốc đề nghị] | KHÔNG ĐẠT nếu không hãm |
| F09 | Hệ số nảy của bóng trong mã | 0,10  | giả định trong mã |  | gần như chắc chắn quá thấp |
| F10 | Miệng ống vải mở theo phương ngang ở 36° / 65° | 26 / 40 mm | hình học | > 46 (bóng 40) | KHÔNG ĐẠT, thay bằng chụp cứng |
| F11 | Chụp cứng dài 60, máng 70°: vận tốc ngang khi ra | −300 đến 140 mm/s | mô phỏng, dải giả định | trong ±300 | đạt sát |
| F12 | Dài xe khi vươn máng có chụp | 472 mm | tính từ CAD | ≤ 500 (R01) | đạt |
| F13 | Rãnh 3: máng 22° (đã thay bằng F18), mũi xe cách chân núi 0 đến 23 | trên 80, tốt nhất 100 ở 12 % nằm lại, một quả | mô phỏng 3D Codex, 2D Claude | ≥ 80 [mốc đề nghị] | đạt |
| F14 | Rãnh 2: máng 34°, cách 26 (14 đến 42) | 100 % nằm lại, một quả | mô phỏng 3D Codex, 2D Claude | ≥ 80 [mốc đề nghị] | đạt, không tì sát núi |
| F15 | Rãnh 1: máng 62°, cách 6 (6 đến 9) | 93 % nằm lại, một quả | mô phỏng 3D Codex, 2D Claude | > 40 (hòa điểm với Rãnh 2) | đạt, rất nhạy khoảng cách |
| F16 | Số quả thả liên tiếp khi xe đứng yên, Rãnh 3 / Rãnh 2 | 5 đến 6 / 4 quả | mô phỏng 3D Codex |  | chưa hội tụ từ quả 4 |
| F17 | Cao gờ so với đáy, Rãnh 1 / 2 / 3 | 10 / 16 / 15 mm | đo ảnh bản vẽ Onshape, ±2 |  | CHƯA ĐO núi thật |
| K06 | Bản nháp CHE-TAO-QA9 đủ caster, vít, dây, 9 bóng | khoảng 3.800 g | thể tích CAD + đồ mua ước | 3.000 [mốc nội bộ] | VƯỢT, CHƯA CÂN |
| K07 | Riêng cụm leo | 982 g | thể tích CAD |  | bỏ thì mất 0,10 × tổng điểm nhiệm vụ |
| T12 | Tăng tốc 1 m/s² ở 3,6 / 3,9 kg, động cơ yếu | 69 / 75 % kẹt ở 6 V | tính Codex và Claude | ≤ 70 | 3,9 kg VƯỢT nhẹ |
| T13 | Bắt đầu quay tại chỗ ở 3,9 kg, yếu / khỏe | 95 / 46 % kẹt ở 6 V | tính Codex, ma sát giả định | ≤ 70 | yếu KHÔNG ĐẠT |
| F18 | Rãnh 3 với 28°, d −12, quả 1 đến 4 | 100 / 88 / 86 / 75 % nằm lại | mô phỏng 3D, 101 ca | ≥ 80 [mốc đề nghị] | chưa hội tụ từ quả 2 |
| F19 | Dải d dùng được ở 28° | −14 đến +4 mm | mô phỏng 3D và 2D |  | nên dừng ở −7 thay −12 |
