# Hộp số M4 hai tỷ số: duỗi 4:1, đảo chiều nâng xe 11:1 (QA10 · 01/01/2027)

Trạng thái: PARTIAL/DRAFT, SIM_UNCALIBRATED. Thiết kế trên giấy + mô hình số/3D trong repo.
Chưa coupon, chưa bench, chưa cân, chưa mua, chưa in. Giữ KHÓA LEO (Nước = FAIL, Đất 430 BLOCKED).

Mã nguồn: `src/domain/m4DualRatioGearbox.ts` (tính toán, bố trí, mô phỏng), `src/scene/m4DualGearboxBuilder.ts`
(3D), `src/components/M4DualRatioView.tsx` (tab "Hộp số M4 4/11"), `tests/m4DualRatio.test.ts`.
Trong mô hình toàn xe F1, cụm này ẩn mặc định (`setM4DualVisible(true)` để bật) cho tới khi chạy lại
bộ kiểm va chạm QA7–QA9 với cụm bật.

## 1. Yêu cầu và cách hiểu

- M4 quay một chiều: **duỗi cột, móc đi lên xà**, tỷ số hộp **4:1**.
- M4 đảo chiều: **nâng xe**, tỷ số hộp **11:1**.
- Tỷ số hộp tính **không gồm** cáp 2:1 (giống cách ghi 20T→80T = 4:1 trong `SUA-CO-LEO.md`).
  Tổng khi nâng = 11 × 2 = 22:1.
- "V4" được hiểu là phần tời/hộp số **M4** đang có trên GitHub (hộp 8:1 của F1 và bản 4:1 của
  `robot-that`). Nếu V4 là thứ khác, báo lại để đối chiếu.

## 2. Vì sao không dùng 2 ổ một chiều song song

Cáp luôn kéo tang về chiều nhả. Với hai nhánh nối qua ổ một chiều, trục tang luôn chạy theo nhánh có
bánh răng "đi trước" theo chiều cuốn, nên **cuốn luôn theo nhánh nhanh (4) và nhả luôn theo nhánh chậm
(11)**, ngược yêu cầu. Thêm bánh đảo chiều thì trục ra chỉ quay một chiều, không nhả được dây.
`enumerateParallelOneWayOptions()` duyệt đủ 16 tổ hợp chiều quay và chiều khóa: **0/16 đạt**.

## 3. Cơ cấu chọn số theo chiều quay (cần lắc)

- Bánh **mặt trời 18T thép m0,8** trên trục nối M4 (giữ vị trí gá M4, tâm Y104, Z−50,848).
- **Cần lắc** xoay đồng trục mặt trời, mang **hành tinh 24T POM** rộng 13. Long đen sóng hãm hành tinh
  ~10 N·mm nên cần lắc bị kéo theo chiều quay của mặt trời (mô-men kéo 7,5 N·mm > 1,5× cản 4 N·mm).
- Chiều DUỖI: cần lắc sang **nhánh A** (xanh). Chiều NÂNG: sang **nhánh B** (đỏ). Góc lắc **42,0°**,
  chuyển số ~0,18 s ở 90 rpm. Giữa hành trình hành tinh hở cả A1 và B1 **1,09 mm** (không ăn khớp đồng thời).
- Tâm A, B đặt **tiến 10°** so với hướng kính nên khi motor kéo tải, lực răng tự ép hành tinh vào ăn khớp.
  Cữ chặn cần lắc (vít chỉnh) định đúng khoảng cách tâm.
- Hai nhánh cùng 3 cặp ăn khớp, nên **tang đảo chiều theo M4**.

| Nhánh | Cặp 1 | Cặp 2 | Cặp 3 | Tỷ số |
|---|---|---|---|---|
| A · duỗi | 18T → 24T (hành tinh) | 24T → 36T POM (A1) | 18T thép → 36T POM trên tang | **4,000:1** |
| B · nâng | 18T → 24T (hành tinh) | 24T → 54T POM (B1) | 18T thép m0,6 → 66T POM m0,6 rộng 8 trên tang | **11,000:1** |

Tâm trục (mặt Y–Z, giải số trong code): M4 (104,00; −50,85) · trục A (104,88; −91,49) ·
trục B (143,48; −77,85) · tang (126,00; −96,00). Khoảng cách tâm 16,8 / 24,0 / 31,2 / 21,6 / 25,2 mm khớp
sai lệch < 0,01 mm. Đường kính đỉnh lớn nhất Ø44,8 (54T), bằng cấu hình A cũ.

Xếp lớp dọc trục X (mm): má cần lắc [41,5; 43] · L1a [35; 41] mặt trời + A1 · L1b [28; 34] B1 ·
hành tinh [28; 41] · tấm giữa [25; 27] · L2 [18; 24] A2 + tang 36T · L3 [8; 16] B2 + tang 66T ·
tấm trong [4; 7] · cóc 18T [−3; 2]. Ổ ngoài trục A, B nằm trên gối `f1_m4_post_left` X[45; 51].
18/18 khe va chạm và dọc trục đạt, nhỏ nhất 1,0 mm (đo trên vòng tròn đỉnh răng).

## 4. Tang hai bậc dây liên tục (bỏ lò xo trợ duỗi)

- Rãnh **L** (dây nâng 2:1) lõi r13, r hiệu dụng 13,6 · rãnh **E** (dây duỗi 1:1) lõi r6,2, r hiệu dụng 6,8.
  Hai rãnh quấn ngược chiều, **r_L = 2·r_E** nên: duỗi v ⇒ E cuốn v, L nhả 2v; nâng u ⇒ L cuốn 2u, E nhả u.
  Hai dây luôn căng, không chùng.
- Dây E: rãnh E → khuyên dẫn POM → puly 625ZZ ở đỉnh ống ngoài → xuống neo chân ống trong.
  Motor **kéo** ống trong lên, không cần lò xo phóng (đúng quy tắc phiên E: không dùng lò xo phóng cơ cấu lên xà).
- **Phải bỏ lò xo trợ duỗi QA5 6,8 N**: nếu giữ, lò xo đẩy mạnh hơn tải 3,25 N, tang bị kéo ngược và
  cần lắc bật khỏi nhánh A (bài kiểm `keepExtensionSpring` ghi FAIL).
- Dây Ø1,2: mỗi rãnh cần 10,5 mm cho 5,9 vòng + 2 vòng chết (L rộng 16, E rộng 11,5). Nếu dùng dây Ø1,5 như
  BOM `robot-that`, rãnh E cần ~13,2 mm và lõi E đổi thành r6,125 để giữ r_L = 2·r_E.

## 5. Số chính (2,434 kg, 90 rpm, hành trình 254 mm, SF2 trên tải động m(g+0,5))

| | Duỗi (A, 4:1) | Nâng (B, 11:1) |
|---|---|---|
| Mô-men M4 cần (động) | 0,0079 N·m | 0,0213 N·m |
| Dự trữ so với 0,0661 N·m khả dụng* | 8,4× | **3,1×** (đạt SF2) |
| Tốc độ | 16,0 mm/s (móc) | **5,8 mm/s** (xe) |
| Thời gian 254 mm | 15,9 s | **43,6 s** |

\* 0,75 kgf·cm = 0,0736 N·m trừ 0,0075 N·m tổn hao long đen hãm hành tinh (chưa bench).

- Đối chứng: nâng bằng 4:1 chỉ dự trữ **1,13×**, không đạt SF2. 11:1 gần gấp ba dự trữ.
- Cả lượt (S5 nhấc, duỗi, S5 thả, chuyển số, nâng) ≈ **59,9 s**. Đây là điểm yếu lớn: mốc về xà cần leo
  ≤ ~20 s thì 11:1 ở 90 rpm không kịp. Cần đo rpm có tải thật, hoặc chọn tỷ số nâng thấp hơn
  (ví dụ 8:1 cho dự trữ ~2,25×, vẫn đạt SF2), hoặc rút hành trình nâng khi Đất 430 được định nghĩa.
- Răng (Lewis, SF2, pha nâng): nặng nhất là tang 66T POM m0,6: 10,0/20 MPa (2,0×). Cặp m0,6 là điểm
  cần coupon C6 nhất. Tụt cóc kép 18T lệch 10°: **1,19 mm ≤ 2 mm**.

## 6. Khối lượng

Thêm 118,7 g, bỏ 47,4 g (4 bánh răng 8:1 cấu hình B, trục giữa, lò xo trợ duỗi) ⇒ **+71,3 g**. Xe đang FAIL
trần nội bộ 2.400 g nên phải bù ở cụm khác. Khoét lỗ nan trên 54T, 66T, 36T POM có thể bớt khoảng 10–15 g
(chưa tính, cần coupon độ bền).

## 7. Trình tự firmware và mất điện

1. ARM leo (khóa leo mở). 2. S5 nhấc 2 lẫy. 3. M4 chiều DUỖI tới công tắc móc/xà, ngưỡng dòng hoặc quá giờ.
4. S5 thả lẫy. 5. M4 đảo chiều NÂNG. 6. Dừng, lẫy kép giữ. Cấm nhả lẫy khi đang treo.

Mất điện khi duỗi: lẫy tự ăn răng, cột ngừng; ống trong có thể tụt về (an toàn, xe còn trên sàn).
Khi nâng/treo: lẫy kép bắt, tụt ≤ 1,2 mm. Cần lắc có thể bật khỏi nhánh B khi motor dừng nhưng không còn
chịu tải, vì cóc giữ tang.

## 8. Việc còn lại trước khi mua/in

- Đo bench TT 1:90: mô-men khả dụng, rpm có tải ở điện áp rail thật.
- Coupon C6 bổ sung: cần lắc chuyển số 50 lần mỗi chiều không kẹt, không nhảy răng; đo mô-men hãm hành tinh;
  cặp m0,6 18/66 chạy tải SF2; dây liên tục không chùng trên toàn hành trình.
- Dời cóc 18T sang X[−3; 2]: tay cam S5 và thanh khóa cơ phải dời theo (chưa sửa trong mô hình cũ).
- Chạy lại toàn bộ bài kiểm 3D (cần cài gói của dự án) với `setM4DualVisible(true)` trước khi đặt làm mặc định.
- Khảo sát mua bánh răng m0,8 (18T thép ×2, 24T, 36T ×2, 54T POM) và m0,6 (18T thép, 66T POM): **CHƯA GIÁ**.
