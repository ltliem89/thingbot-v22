# Việc 2 · Truyền động M1–M4 (QA9 F1-610, nhánh share9)

Chạy lại: `bun viec2/a_goi.ts` (khe hình học), `bun viec2/b_tinh.ts` (tính), `bun viec2/c_dai.ts` (con lăn căng). Chưa có số nào đo trên robot thật.

## Kết luận

Động cơ đủ mô-men theo tính toán, trừ một trường hợp: động cơ yếu, xe 3,0 kg và tăng tốc 1 m/s² thì bánh cần 72% mô-men kẹt. Phần phải sửa là trục, gối và chỗ căng đai. Bốn lỗi dưới đây nằm trong mô hình:

| # | Lỗi | Số liệu | Hướng sửa |
|---|---|---|---|
| 1 | Trục bánh M1/M2 chỉ cắm vào moay-ơ **3,5 mm** | Trục tới X = 113, moay-ơ bắt đầu ở X = 109,5 và dài 25 mm | Trục Ø5 dài ít nhất 50 mm (hiện 30), xuyên hết moay-ơ, có vòng chặn ngoài |
| 2 | Puly 36T trái dưới (X = 7) **chồng lên khớp nối M3** | Khớp nối Ø11,4 ở X = 1…15; puly ở X = 3,7…10,3; khe 0 | Dời động cơ và khớp nối ra ngoài khoảng 10,5 mm, hoặc đổi kiểu nối. Phải quét va chạm lại |
| 3 | **Hai đai nâng 610 không có bộ căng** | Con lăn căng M3 cách đai gần nhất 12,5 mm | Làm gối trên (BSHI) trượt được ±2 mm dọc thang, chỉnh riêng hai bên |
| 4 | Trục BSLO không có ổ bi ở hai ray thang | Mô hình chỉ có hai gối M3 ở X = −3 và −14,5; puly phải ở X = −47 | Lắp ổ bi tại hai ray, X ≈ −55 và +15. Phản lực lớn nhất giảm từ 54 còn 17 N |

## Động cơ TT 1:90

- **Số của người bán** ([Adafruit 3802](https://www.adafruit.com/product/3802)): 6 V, không tải 120 rpm ở 0,10 A, kẹt 1,0 A. Trang này không ghi mô-men kẹt.
- **Suy ra**: mô-men kẹt ở 6 V tối đa 0,387 N·m nếu hộp số không tổn hao. Với hệ số 0,65 [giả định] còn khoảng 0,245 N·m.
- **Mã nguồn đang dùng** 0,145 N·m [giả định] ở khoảng 7,4 V. Quy về 6 V chỉ còn khoảng **0,118 N·m**.

**Đính chính 28/12, 13:20.** Bản đầu xét đủ sức bằng 0,145 nhưng tính tốc độ và dòng bằng 0,245, nên hai cột không cùng một động cơ. Dùng bảng này thay cho cột "So với kẹt 0,145" và cột tốc độ của M4 bên dưới:

| Ở 6 V | Động cơ yếu (mã nguồn: kẹt 0,118, không tải 90 rpm) | Động cơ khỏe (Adafruit × 0,65: kẹt 0,245, 120 rpm) |
|---|---:|---:|
| M1/M2, xe 2,45 / 3,0 kg | 58 / **72%** | 28 / 35% |
| M3 cải tiến | 28% | 13% |
| M4 bán kính 12,6, xe 2,45 / 3,0 kg | 24 / 29% | 12 / 14% |
| Nâng 260 mm, xe 2,45 / 3,0 kg | **46 / 50 giây** | 30 / 31 giây |

Với động cơ yếu, xe 3,0 kg vượt mốc 70% khi tăng tốc 1 m/s². Giữ gia tốc dưới khoảng 0,9 m/s² thì về lại dưới 70%. Phải đo mô-men và tốc độ của đúng động cơ sẽ mua.
- Các bản thông số TT của Trung Quốc tìm được không dùng được. Cùng một mã 1:90 nhưng hai bản ghi tải thử 0,28 N·m và 2,7 mN·m, tốc độ không tải 200 và 60 rpm.

| Động cơ | Tỉ số | Mô-men cần tại TT (N·m) | So với kẹt 0,145 | Tốc độ khi mang tải (ước, 6 V) |
|---|---|---:|---:|---|
| M1, M2 (mỗi bánh) | 1:1, bánh Ø65 | 0,066 / 0,069 / 0,074 | 46 / 48 / 51% | khoảng 88 rpm, 300 mm/s |
| M3 gốc | nâng 36:36; rulo 16:40 | 0,026 | 18% | khoảng 110 rpm |
| M3 cải tiến | thêm 38:16 cho rulo phụ | 0,033 | 22% | khoảng 107 rpm |
| M4, bán kính cuốn 12,6 | 8:1, cáp 2:1 | 0,027 / 0,028 / 0,030 | 19 / 20 / 21% | nâng 260 mm khoảng 29 s |
| M4, bán kính cuốn 18 | 8:1, cáp 2:1 | 0,039 / 0,041 / 0,043 | 27 / 28 / 30% | khoảng 21 s |

Ba số trong một ô ứng với 2,35 / 2,45 / 2,60 kg. **Bổ sung sau việc 3, xe 3,0 kg:** M1/M2 0,085 N·m (59%), M4 0,035 (24%) ở bán kính 12,6 và 0,050 (34%) ở bán kính 18. M4 chưa nhân dự phòng; nhân 2 thì ở bán kính 12,6 vẫn dưới 70% cả với mức 0,118 (59%); ở bán kính 18 thì vượt (85%).

M1/M2 là chỗ ít dư nhất. Nếu mô-men thật chỉ bằng 0,145 thì nên giảm gia tốc xuống dưới 1 m/s².

Chạy và thu cùng lúc khoảng 0,9 A. Kẹt cả ba động cơ ở 7,4 V khoảng 3,7 A. Chưa có giới hạn dòng từng kênh của ThingBot, cần tra trước khi chạy.

## Căng đai

| Đai | Lực khi chạy | Khi kẹt cứng, TT 0,145 / 0,245 | Đề xuất |
|---|---:|---:|---|
| 610 × 2 (36T) | 1,4 N mỗi nhánh là đủ | 12,7 / 21,3 N | **8 N mỗi nhánh** (khoảng 6–11) |
| 290 (16T → 40T) | nhỏ | **28,5 / 48,0 N** | Đổi 16T thành 20T, xem dưới |

- Mã nguồn giả định 1,2 N mỗi nhánh. Mức đó dễ nhảy răng khi bóng kẹt.
- Cách chỉnh 8 N: ấn giữa nhịp 269 mm, đai lõm 5 mm khi lực ấn khoảng 60 g. Hai đai phải bằng nhau.
- Mốc làm việc khoảng 28 N cho GT2 rộng 6 mm lấy từ [Handsontec](https://www.handsontec.com/dataspecs/gt2-belt-B.pdf), là nguồn người bán. Chưa đọc được bảng lực căng gốc của SDP/SI hay Gates.

## Chọn puly nhôm

- **Puly nâng: giữ 4 × 36T**, lỗ Ø5, đai 6 mm, hai vành, hai vít trí. Với đai 610, 36T cho đúng khoảng tâm 269,0 mm. Đổi sang 32T thành 273, sang 40T thành 265, nên phải dời thang.
- **Đã chốt 20T/50T với đai 300, xem `VIEC-4B-P1-DAI-RULO.md`.**
- **Rulo trước: nên đổi 16T/40T thành 20T/50T.** Tỉ số giữ nguyên 0,4, lực đai giảm 20%, số răng ăn khớp tăng từ 7,7 lên 9,5. Đai 304 mm khớp khoảng tâm hiện tại (lệch 0,14 mm); đai 300 mm thì dời gối 2,15 mm. Chưa kiểm tra hàng có sẵn và va chạm. Nếu giữ 16T/40T thì đừng để M3 kẹt lâu.
- **Đo puly thật trước khi mua.** Puly trong mô hình chỉ có vành răng, chưa có moay-ơ để bắt vít trí. Bên X = 7 gần như không còn chỗ cho moay-ơ.

## Tải lên trục và gối

| Trục Ø5 thép | Tải tính | Uốn | Phản lực gối lớn nhất |
|---|---|---:|---:|
| Bánh xe (gối X 93 và 102,5, bánh X 122) | 2,45 kg, tải động ×2 | 27 MPa | 53 N, gấp 3 lần tải bánh |
| BSLO, gối như mô hình | căng 8 N/nhánh | 47 MPa | 54 N, võng 0,11 mm ở bánh răng |
| BSLO, ổ bi tại hai ray | căng 8 N/nhánh | 10 MPa | 17 N |
| Tang M4 (nhịp 96) | tĩnh, 2,45 kg | 23 MPa (khoảng 68 khi giật ×3 [giả định]) | 11 N |

Thép đủ bền. Chỗ yếu là gối in: gối ngoài của bánh xe chịu 53 N chỉ qua hai vít nhỏ.

**Bánh răng POM 48T cấp 2 của M4**, dự phòng 2 lần, 2,45 kg: 10,7 MPa ở bán kính 12,6 và 15,3 MPa ở bán kính 18, so với mức cho phép giả định 15 MPa. Giữ tang rãnh 12,6 thì răng rộng 6 mm đạt theo giả định này. Dùng bán kính 18 thì cần răng rộng 8 mm. Với xe 3,0 kg là 13,1 và 18,7 MPa; răng 8 mm ở bán kính 18 còn 14,1 MPa.

## Đối chiếu luật

- RE02 ghi động cơ "TT vàng", hộp số nhựa hoặc kim loại, tỉ số tùy ý, tối đa 4. QA9-BAN-GIAO ghi "TT xanh 1:90": hỏi BTC hoặc mua loại vàng.
- RE03: pin nối thẳng ThingBot, động cơ nối thẳng ThingBot. UBEC và mạch cầu H còn trong mô hình phải bỏ.

## Phải đo trước khi chốt

1. Mô-men TT ở 6 V: tay đòn 50 mm, kéo cân tới khi còn 60 rpm, không giữ kẹt lâu.
2. Lực kéo đai nâng khi không có bóng và khi có 3 bóng. Giả định 1,2 N, cho phép tới 2,6 N.
3. Lực cản rulo khi ép bóng. Giả định 0,6 N cho rulo trước và 0,3 N cho rulo phụ.
4. Dòng kẹt và giới hạn dòng từng kênh ThingBot.

Chưa tính: mỏi, va đập khi đâm tường, lực quay xe tại chỗ, đai phụ 156.
