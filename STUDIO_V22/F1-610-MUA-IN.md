# ThingBot HG-1 · F1-610 · Danh sách mua và in

Phiên kiểm tra 27/12/2026 · M4 · Bản đối chiếu cho 3D Studio, chưa duyệt đặt hàng hay leo tải. Giá VND trên kết quả Shopee được lập chỉ mục, chưa gồm vận chuyển. Chưa xác nhận tồn kho, giá của từng tùy chọn hay mẫu thật. Chưa đặt mua. Cập nhật ngay tệp này bằng commit khi đổi mã, ưu tiên lưu ảnh thước đo và khối lượng mẫu.

## M4 · mua bánh răng, không in bánh chịu tải

Bản 3D hiện hành dùng bánh trụ răng thẳng module 0,8 mm, góc áp lực 20°, bề rộng răng dự kiến 6 mm và trục ngoài Ø5. Ưu tiên bánh nhựa POM mua sẵn. Chưa xác nhận được cả bộ nhựa lắp thẳng trên Shopee. Số răng là số yêu cầu, chưa phải tồn kho.

| Vị trí | Mua | SL | Đường kính chia / đỉnh mm | Tình trạng |
|---|---|---:|---:|---|
| A1 dẫn trên trục vào | 18T | 1 | 14,4 / 16 | Chưa xác minh bản nhựa |
| A2 bị dẫn trên trục giữa | 54T | 1 | 43,2 / 44,8 | Chưa xác minh bản nhựa |
| A3 dẫn trên cùng trục giữa | 18T | 1 | 14,4 / 16 | Khóa đồng trục với 54T, khác mặt phẳng |
| A4 trên trục tang | 48T | 1 | 38,4 / 40 | Ứng viên HSP 11188, chưa xác nhận lỗ và khóa trục |

Tỷ số A = (54/18) × (48/18) = 8. Khoảng tâm tiêu chuẩn C = m(z1+z2)/2 lần lượt 28,8 và 26,4 mm. Đường kính đỉnh theo răng tiêu chuẩn không dịch chỉnh.

### Nguồn mua và đối chiếu

- [Shopee · Rc Acc.vn · 11188 nhựa 48T, ghi 0.8m](https://shopee.vn/product/420009801/21895205655) — 147.489 đ/chiếc. Chưa rõ cấp nhựa, đừng mặc định là POM. [BSP Spares](https://www.bspspares.co.uk/collections/spares/products/11188-1-10-scale-rc-car-drive-main-gear-cog-48t-48-teeth-hsp-plastic) ghi 3 mm, [Modelarnia](https://modelarnia.pl/pl/products/zebatka-odbiorcza-48t-0-8m-5mm-11188-himoto-1003555.html) ghi 5 mm và đỉnh 39,9 mm. Phải kiểm từng mẫu.
- [Shopee · Meetoy.vn · thép 13–21T lỗ 5 mm](https://shopee.vn/product/697505555/28183514560) — giá hiển thị sau voucher 89.496 đ, chỉ dự phòng, chưa xác nhận phân loại 16T/18T. Tiêu đề ghi cả 32P và 0.8. 32 DP tương đương m = 25,4/32 = 0,79375. Không ghép theo tên quảng cáo.
- Tìm bổ sung trên Shopee [18T nhựa](https://shopee.vn/search?keyword=18T%200.8M%20POM%205mm) và [54T nhựa](https://shopee.vn/search?keyword=54T%200.8M%20POM%205mm). Đây là liên kết tìm kiếm. Không thay bằng bộ đồ chơi m0,5, bánh xích hoặc puly GT2.

### B · phương án dự phòng nếu thiếu 54T

Mua 2 × 48T nhựa cùng loại (294.978 đ riêng hai bánh theo giá trên), 1 × 16T và 1 × 18T. Cấp 1 dùng 16→48, cấp 2 dùng 18→48. Tỷ số 3 × 8/3 = 8. C1 giảm từ 28,8 xuống 25,6 mm, C2 giữ 26,4 mm. Phải dựng lại vị trí trục và hai má hộp, kiểm tra góc lắp, khe hở, độ bền và ăn khớp. Pinion 16T có nguy cơ lẹm chân ở răng chuẩn 20°, cần bản vẽ dịch chỉnh và tâm làm việc do hãng xác nhận. Không lắp B vào gá A. Không cộng SL A và B.

### Câu hỏi gửi shop trước khi đặt

Xin ảnh thước kẹp đo lỗ xuyên, đường kính ngoài, bề rộng răng, đường kính và chiều dài moay-ơ, ảnh hai mặt và cách khóa trục. Xác nhận số răng, module hệ mét 0,8, góc áp lực 20°, vật liệu, khối lượng, tải/mô-men cho phép và giá từng mã. Lỗ tròn trơn không tự giữ mô-men. Không khoan rộng trước khi kiểm tra chiều dày bầu và độ đồng tâm.

## Danh mục mua và in theo cụm

| Cụm | Mua hoặc gia công ngoài | In 3D tại xưởng |
|---|---|---|
| M4 hộp giảm tốc | 1 bộ A hoặc B, 3 trục thép Ø5 (vào, giữa, tang), 2 ổ mỗi trục theo thiết kế đỡ hai đầu, vòng chặn, khớp TT dẹt Ø5,4 dày 3,7 sang Ø5, vít xuyên M3 và trụ cách | 2 má giữ ổ, gân và đế tháo rời, nắp che, dưỡng kiểm khoảng tâm. In thử trước khi chốt ổ và độ ép |
| M4 tời và cột | TT vàng 1:90 trục đơn, tang lõi Ø30 rộng 16 mm có khóa trục, bánh cóc 18T và 2 chốt kim loại lệch 10°, lò xo, cáp Ø1,2 dự trù 1,6 m, puly móc, neo, móc, 2 ống ngoài 400 và 2 trong 410 mm | Dẫn dây, che chắn và mẫu kiểm tang. Không dùng mẫu in giữ tải treo |
| M1–M2 | 2 TT cùng loại, 2 bánh Ø65, caster, khớp nối, trục ngoài, ổ và chặn | Nôi, đai kẹp, gân, gá bánh |
| M3 | 1 TT, 4 puly GT2 36T, 2 đai 610×6, puly 16T và 40T, 1 đai 290×6, cặp đảo chiều theo bản lắp, ổ, trục, lò xo, mút con lăn Ø60 và Ø22 | Gá M3, gối chỉnh căng, lõi lăn, 10 vị trí cánh chẻ đôi bước 60/62 xen kẽ, ray và cầu chuyển |
| S1–S5 | 3 MG996R 180° cho máng, tay cờ và nhả cóc. 2 MG90S cho kẹp và định lượng, cần BTC chấp thuận. Mua vít, tay servo, bản lề và trục | Gá servo, máng U, cửa xả, kẹp cờ, tay liên kết, cữ |
| Khung và điện | ThingBot, PS2, 2 pin 18650, công tắc, dây, đầu nối, ốc và đai ốc | Dầm khoét lỗ, sàn, vòm bánh, khay pin, đế mạch và kẹp dây |

Nguồn tham khảo M3: [puly 36T/40T](https://shopee.vn/product/319188722/28306255342), [16T](https://shopee.vn/product/33866900/9193971205), [đai 610](https://shopee.vn/product/971933543/42029469519), [đai 290](https://shopee.vn/product/1680615979/54265378664). Chọn đúng bản 6 mm và kiểm tra trục, vành và moay-ơ. Puly 16T M3 khác bánh răng 16T M4.

## Điều kiện cập nhật bản lắp

- 3D Studio dùng cấu hình A. Mô hình hỗn hợp cộng 9 bóng ước 2.366,9 g, dư danh nghĩa 33,1 g so với 2.400 g. Bốn bánh giả định 23,8 g. Thay bằng khối lượng thực gồm moay-ơ, vít và thay đổi gá rồi cân toàn xe.
- M4 tạm khóa leo. Với 2,4 kg, a = 0,5 m/s², cáp 2:1, R18, η = 0,70, dự phòng ×2, yêu cầu tại TT khoảng 0,0795 N·m và tại tang 0,4454 N·m. Kiểm tra mô-men có tải, lực giữ cóc độc lập, độ võng má, độ rơ và thử trên bệ có giữ tải phụ trước khi duyệt. Không coi khớp tỷ số là đạt tải.
- Khi chốt mã, ghi ngày, shop, SKU, số lượng, giá thực trả, ảnh đo, cân từng món, bản vẽ tâm trục và kết quả thử. Danh mục này chưa phải lệnh đặt hàng hoặc bản chế tạo.
