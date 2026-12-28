# Bàn giao chung ThingBot HG-1 · QA9

Nguồn chung là nhánh main của ltliem89/thingbot-v22. Mốc đối chiếu ban đầu [5380398](https://github.com/ltliem89/thingbot-v22/tree/5380398163242ea2fadf3514b21c24eead16d766). Mỗi lần giao việc ghi SHA đầu vào, đường dẫn tệp, cấu hình, kết quả kiểm và SHA đầu ra nếu có.

- Muse đối chiếu luật, phép tính và dữ liệu còn thiếu. OpenCode tích hợp mã và chạy thử. Studio làm trên bản robot đầy đủ cùng SHA. Codex đối chiếu kết quả trước khi duyệt.
- QA9 F1-610 B là bản thử. Giữ riêng [robot thật P17-F](../robot-that/README.md) và [danh mục mua/in](F1-610-MUA-IN.md). Không cộng chéo khối lượng.
- Nhánh qa9-f1-610 là bản thử P1, chưa duyệt chế tạo. Tâm trụ P1 ở X −63 và Z −43,3 mm khi bật QA9. Ngàm vuông 5,4 mm dùng cho trụ 5 mm trong mô hình. Không dùng ngàm này cho ống Ø10.
- Chạy Bun với tests/qa9.test.ts, tests/qa9Motion.ts và tests/weight9.ts. Quét 6100 vị trí bước 0,1 mm. Hộp bao P1 cách cánh gốc ít nhất 8 mm. Chạy riêng cấu hình improved được 3,5 mm. Thông 14 nhóm lỗ. Còn 3 khe hẹp gồm yên P1 cách mỗi đai 0,5 mm và ngàm dưới cách kẹp dây M2 0,95 mm. Phải thử dây W06, độ võng, chống tuột, tỳ bích và rung.
- Muse báo TT xanh 1:90. Chờ xác nhận trục, kích thước và tải. Tách số đo TT vàng.
- Sau chỉnh P1 dự báo 2455,0 g rỗng và 2479,3 g đủ bóng. Nếu thay toàn bộ 9 gá cũ, trừ 99,4 g còn 2355,6 g và 2379,9 g. Chưa cân thực.

## Đối chiếu chế tạo ngày 28/12/2026

Mẫu kiểm tra là QA9 F1-610 B. Đối chứng với [BOM P17-F](https://github.com/ltliem89/thingbot-v22/blob/5380398/robot-that/bom/BOM-MUA-VN.md) và [bộ khớp thử P17-F](https://github.com/ltliem89/thingbot-v22/tree/5380398/robot-that/coupon/khop-coupon). Chưa phát hành in toàn xe.

| Cụm | Mua hoặc tận dụng | In và lắp thử | Chặn chốt |
|---|---|---|---|
| M1–M2 | 2 TT 1:90 trục đơn kim loại, bánh Ø65, gối trục | Hai gá có chặn xoay, kiểm trục Ø5,4 dẹt 3,7 nhô 9,1 và cặp lỗ Ø3 tâm 17,3 | Đo vị trí trục so với mặt gá và rpm khi có tải |
| M3 | 1 TT 1:90, 2 đai kín GT2 610×6 và 4 puly 36T đúng lỗ trục và gờ chặn | 4 gá thang 24×12×3, khoét 2 lỗ Ø3,4 mỗi gá. Kiểm đường vít hai mặt, song song trục và chỗ chỉnh căng | Không lấy đai 512 hoặc bộ gá tâm 220 sang bản này |
| P1–P4 | Ống nhôm Ø10×1 danh nghĩa, vít M3 ở chân, M2 ở tai | Mỗi pát 2 lỗ chân Ø3,4 và 2 lỗ tai Ø2,4. P2 có chốt chống xoay. Kiểm mặt tỳ xuống khung và đường tháo từ dưới | Chưa chốt chiều dài vít trước khi cộng chiều dày, long đen và đai ốc thực. P1 vướng cánh, P4 cần kiểm đường lực |
| S1/S4/S5 | 3 MG996R vị trí 180° | Gá tháo được, chống xoay, không để servo treo trên tay đòn | Đo tâm lỗ, tâm trục, quét horn và dây. Khóa cơ M4 độc lập nguồn |
| S2/S3 | 2 MG90S dự kiến, SG90 là phương án dự phòng | Mẫu gá rời và thử kẹp cờ, cửa định lượng | Chờ xác nhận loại hợp lệ. Không coi cán cờ và cột đỡ là cùng chi tiết |
| M4 | TT thứ 4, gối đỡ tang, khóa chống trả tải | Thử xà trên giá có chặn, tách tải khỏi trục TT | Cần bán kính tang đầy, hiệu suất, mô-men liên tục và dòng đo |
| Khung | Cân riêng pin, bo, dây, bu lông và đai ốc | Sàn 7 lỗ thoi thử giảm khoảng 4,9 g theo PETG đặc, giữ nguyên vùng gối và chân trụ | Thử võng và rung, cân sau cắt lớp trước khi tăng số lỗ |

## Kiểm chéo độc lập

Kiểm tra máng bằng hàm evalUTrackForVariant của bản 610, đơn vị mm. Đường tâm chiếu bằng dài 394,496. Tâm đầu cách cửa 25. Khoảng cách theo đường chiếu giữa hai vị trí liên tiếp 42. Tâm cuối cách đầu vào 33,496. Khoảng dư chiếu theo đường đi sau khi trừ bán kính 20 là 5 ở phía xả và 13,496 ở phía nạp, chưa trừ phần cữ lấn vào. Không thấy thiếu 23 mm trong cấu hình tĩnh này. Cần kiểm riêng trạng thái nạp và xả.

| Bóng từ cửa xả | X | Y | Z | Tâm gần nhất |
|---|---:|---:|---:|---:|
|1|100|279,21|89|42,52|
|2|100|285,86|47|42,52|
|3|100|292,52|5|42,52|
|4|99,79|299,17|−36,99|41,68|
|5|82,51|305,82|−74,34|41,68|
|6|45,24|312,47|−91,77|41,68|
|7|5,50|319,12|−81,09|41,68|
|8|−18,01|325,78|−47,32|41,68|
|9|−20|332,43|−5,50|42,40|

Khe danh nghĩa nhỏ nhất giữa hai quả Ø40 là 1,68 mm. Độ dốc danh nghĩa arctan(6,65/42) xấp xỉ 9°. Đo lại với đường ray sau in, bụi, võng và đường kính bóng thực. Không dùng riêng bước cánh 122 mm để kết luận nạp đơn.

- Hai puly bằng nhau, truyền hở, chưa có con lăn đổi đường đi. Với bước 2 mm và 36 răng, vòng chia dài 72 mm. Khoảng tâm danh nghĩa C = (L − 72)/2. QA9 269 mm, P17-F 220 mm. Chênh 49 mm, không bù được bằng hành trình chỉnh ±2 mm của P17-F.
- Ống Ø10×1 có tiết diện 9π mm². Nếu nhôm 2,70 g/cm³ thì 0,07634 g/mm. Đoạn P2 dài danh nghĩa 218 mm nặng 16,64 g trước khoan, đoạn trước 230,33 mm nặng 17,58 g. Kiểm tra chiều sâu hai đầu âm và mẫu lắp trước cắt. Chỉ tính mỗi đoạn một lần.
- Với giả thiết bánh quay 90 vòng/phút, xe lý tưởng 0,306 m/s. Nếu puly 36T cũng quay 90 vòng/phút thì đai 108 mm/s. Hai giá trị phải đo độc lập. Bài mô phỏng 90 rpm báo bóng đầu 4,97 s, bóng thứ 9 lúc 16,26 s, thoát 3 và xả 9. Không dùng mô phỏng này để kết luận P1 hết va chạm.
- Hai sổ mass riêng. P17-F dự báo sau giảm 2325–2366 g trong [hồ sơ](https://github.com/ltliem89/thingbot-v22/blob/5380398/robot-that/README.md). Không khấu trừ 124 g đó khỏi QA9. QA9 trước chỉnh P1 dự báo 2352,2 hoặc 2451,6 g rỗng. Cần đối chiếu 9 gá cũ có tổng khối lượng 99,4 g. Mục tiêu 2375 g và trần 2400 g là nội bộ P17-F.