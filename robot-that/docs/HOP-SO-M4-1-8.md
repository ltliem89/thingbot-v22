# Hộp số M4 hai tỷ số: duỗi 1:1, đảo chiều nâng xe 8:1, chặn hai đầu hành trình (QA10 · 01–02/01/2027)

Trạng thái: PARTIAL/DRAFT, SIM_UNCALIBRATED. Thiết kế trên giấy + mô hình số/3D trong repo.
Chưa coupon, chưa bench, chưa cân, chưa mua, chưa in. Giữ KHÓA LEO (Nước = FAIL, Đất 430 BLOCKED).

Mã nguồn: `src/domain/m4DualRatioGearbox.ts` (tính toán, bố trí, chặn hai đầu, mô phỏng),
`src/scene/m4DualGearboxBuilder.ts` (3D), `src/components/M4DualRatioView.tsx` (tab "Hộp số M4 1/8"),
`tests/m4DualRatio.test.ts`, `tests/m4DualInRobot.test.ts`. Trong mô hình toàn xe F1, cụm này ẩn mặc định để giữ
nguyên các bài kiểm cũ; `setM4DualVisible(true)` bật nó và ẩn các chi tiết của tời 8:1 cũ bị thay thế.

## 0. Lịch sử chọn tỷ số

- Yêu cầu ban đầu 4/11. Tính lại tốc độ: cơ cấu mất 28,8 s ở 90 rpm (36,8 s ở 70 rpm), cộng ~10 s chạy tới
  xà thì vượt ngân sách đội 35 s (rời bóng → khóa tải). Chủ xe chốt **duỗi 1:1, nâng 8:1** ngày 01/01/2027.
- Tỷ số hộp tính **không gồm** cáp 2:1. Tổng khi nâng = 8 × 2 = 16:1.
- "V4" được hiểu là phần tời/hộp số **M4** đang có trên GitHub.

## 1. Vì sao không dùng 2 ổ một chiều song song

Cáp luôn kéo tang về chiều nhả. Với hai nhánh nối qua ổ một chiều, trục tang luôn chạy theo nhánh có bánh
răng "đi trước" theo chiều cuốn, nên **cuốn luôn theo nhánh nhanh và nhả luôn theo nhánh chậm**, ngược yêu
cầu. Thêm bánh đảo chiều thì trục ra chỉ quay một chiều. `enumerateParallelOneWayOptions()` duyệt đủ 16 tổ hợp:
0/16 đạt (cả cho 1/8 lẫn 4/11).

## 2. Cơ cấu chọn số theo chiều quay (cần lắc)

- Bánh **mặt trời 18T thép m0,8** trên trục nối M4 (giữ vị trí gá M4, tâm Y104, Z−50,848).
- **Cần lắc** (má nhôm 1,4 mm) xoay đồng trục mặt trời, mang **hành tinh 24T POM** rộng 12,5. Long đen sóng hãm hành tinh ~10 N·mm
  kéo cần lắc theo chiều quay (7,5 N·mm > 1,5× cản 4 N·mm).
- Chiều DUỖI: cần lắc sang **nhánh A**. Chiều NÂNG: sang **nhánh B**. Góc lắc **52,1°**, chuyển số ~0,2 s.
  Giữa hành trình hành tinh hở cả hai nhánh **2,33 mm**.
- Tâm nhánh đặt tiến 10° so với hướng kính: khi motor kéo tải, lực răng tự ép hành tinh vào ăn khớp.
  Cữ chặn cần lắc (vít chỉnh) định đúng khoảng cách tâm. Hai nhánh cùng 3 cặp ăn khớp nên tang đảo chiều theo M4.

| Nhánh | Cặp 1 | Cặp 2 | Cặp 3 | Tỷ số |
|---|---|---|---|---|
| A · duỗi | 18T → 24T (hành tinh) | 24T → 18T POM (A1) | 36T POM (A2) → 36T POM trên tang | **1,000:1** |
| B · nâng | 18T → 24T (hành tinh) | 24T → 45T POM (B1) | 20T thép m0,6 → 64T POM m0,6 rộng 8 trên tang | **8,000:1** |

Tâm trục (mặt Y–Z, giải số trong code): M4 (104,00; −50,85) · trục A (99,79; −84,05) · trục B (140,71; −75,54) ·
tang (126,00; −96,00). Khoảng cách tâm 16,8 / 16,8 / 27,6 / 28,8 / 25,2 mm. Đường kính đỉnh lớn nhất Ø39,6.

Xếp lớp dọc trục X (mm): má cần lắc [41; 42,4] · L1a [34,5; 40,5] mặt trời + A1 · L1b [28; 34] B1 ·
hành tinh [28; 40,5] · tấm giữa [25; 27] · L2 [18; 24] A2 + tang 36T · L3 [8; 16] B2 + tang 64T ·
tấm trong [4; 7] · cóc 18T [−3; 2] · rãnh L [−28; −15] · rãnh E [−43; −31,5]. Ổ ngoài trục A, B trên gối
`f1_m4_post_left` X[45; 51].
26/26 khe va chạm và dọc trục đạt (đo trên vòng tròn đỉnh răng).

## 3. Tang hai bậc dây liên tục (bỏ lò xo trợ duỗi)

- Rãnh **L** (dây nâng 2:1) r hiệu dụng 13,6 · rãnh **E** (dây duỗi 1:1) r hiệu dụng 6,8, quấn ngược chiều,
  **r_L = 2·r_E**: duỗi v ⇒ E cuốn v, L nhả 2v; nâng u ⇒ L cuốn 2u, E nhả u. Hai dây luôn căng.
- Dây E: rãnh E → khuyên dẫn POM → puly 625ZZ đỉnh ống ngoài → neo chân ống trong. Motor kéo ống trong lên.
- **Bỏ lò xo trợ duỗi QA5 6,8 N**, nếu giữ thì tang bị kéo ngược và cần lắc bật khỏi nhánh A.
- Dây Ø1,2: mỗi rãnh cần 10,5 mm (L rộng 13, E rộng 11,5). Vành rãnh E chỉ cao 3,5 mm để hở mặt bích neo chết.
  Dây Ø1,5 cần rãnh ~13,2 mm và lõi E r6,125.

## 4. Chặn hai đầu hành trình

Không phương án nào an toàn tuyệt đối, nên dùng ba lớp, lớp sau bắt được khi lớp trước hỏng:

1. **Cữ cứng có đệm TPU** ở đỉnh và đáy cột, nén tối đa 2 mm. Không cần điện, không cần code.
2. **Công tắc hành trình NC** (cần lăn, thường đóng: đứt dây là dừng) ở đỉnh và đáy, đặt **6 mm trước cữ**.
   - **Phương án A, ưu tiên, CHỜ BTC:** công tắc nối tiếp dây M4, diode Schottky SS34 song song với công tắc.
     Công tắc đỉnh mở thì chỉ cắt chiều duỗi; chiều nâng vẫn chạy qua diode (rơi ~0,4 V chỉ lúc công tắc mở).
     Công tắc đáy cắt chiều nâng, chiều duỗi đi qua diode. Cắt bằng phần cứng, không phụ thuộc code.
     Diode có thể bị BTC tính là mạch thêm (luật giới hạn 5 món điện), phải hỏi trước.
   - **Phương án B, dự phòng:** cùng công tắc (hoặc cảm biến hành trình) vào cổng cảm biến ThingBot, code cắt
     chiều tương ứng. Trễ thêm ~20 ms vòng lặp.
3. **Công tắc báo trước 25 mm dưới đỉnh** vào cổng cảm biến: code giảm PWM còn 30%, móc đi 64 → 19 mm/s.
   Mỗi pha có giới hạn thời gian.

| Phương án | Trôi ở đỉnh, tốc độ đầy / chậm | Trôi ở đáy | Khe tới cữ |
|---|---|---|---|
| A · diode nối tiếp | 2,6 / 0,8 mm | 0,3 mm | 6 mm |
| B · cổng cảm biến | 3,9 / 1,2 mm | 0,5 mm | 6 mm |

Nếu mọi lớp điện đều hỏng và M4 kẹt: ở đỉnh (1:1) dây E kéo ~18,5 N, dưới mức thử neo 40 N. Ở **đáy (8:1)**
mỗi nhánh dây L ~74 N, **vượt 40 N**, nên công tắc đáy là bắt buộc. Mô-men kẹt TT 1:90 1,5 kgf·cm và thời
gian trôi 40 ms là giả định, phải đo.

## 5. Số chính (2,434 kg, 90 rpm, SF2 trên tải động m(g+0,5))

Quãng: duỗi 220 mm tới vượt xà (QA5, xà vuông 30), hạ móc tựa xà 33 mm, nâng xe hở sàn 50 mm.

| | Duỗi (A, 1:1) | Nâng (B, 8:1) |
|---|---|---|
| Mô-men M4 cần (động) | 0,0315 N·m | 0,0293 N·m |
| Dự trữ so với 0,0661 N·m khả dụng* | **2,1×** (sát SF2) | **2,25×** (đạt SF2) |
| Tốc độ | 64,1 mm/s (móc), 19,2 mm/s đoạn cuối | 8,0 mm/s (xe) |
| Thời gian | 4,3 s | 10,4 s |

\* 0,75 kgf·cm = 0,0736 N·m trừ 0,0075 N·m tổn hao long đen hãm hành tinh (chưa bench).

- Cả lượt cơ cấu ≈ **15,5 s** ở 90 rpm, **19,8 s** ở 70 rpm. Cộng ~10 s chạy tới xà vẫn trong 35 s.
- Duỗi 1:1 dư lực mỏng: nếu cụm ống trong + móc nặng hơn hoặc má trượt cản hơn 3,25 N thì duỗi không đạt SF2.
  Đo lực kéo cột ở coupon trước khi chốt.
- Răng (Lewis, SF2): nặng nhất là tang 64T POM m0,6: 10,4/20 MPa (1,93×). Tụt cóc kép 18T lệch 10°: 1,19 mm.

## 6. Khối lượng

Thêm 119,1 g (gồm công tắc, diode, đệm, dây), bỏ 47,4 g (4 bánh 8:1 cũ, trục giữa, lò xo trợ duỗi) ⇒
**+71,7 g**. Xe đang FAIL trần nội bộ 2.400 g, phải bù ở cụm khác.

## 7. Trình tự firmware và mất điện

1. ARM leo (khóa leo mở). 2. S5 nhấc 2 lẫy. 3. M4 chiều DUỖI; chạm công tắc báo trước thì giảm PWM; dừng khi
móc vượt xà, khi công tắc đỉnh cắt, hoặc quá giờ. 4. S5 thả lẫy. 5. M4 đảo chiều NÂNG: móc hạ tựa xà rồi xe lên.
6. Dừng khi xe hở sàn đủ hoặc công tắc đáy cắt; lẫy kép giữ. Cấm nhả lẫy khi đang treo.

Mất điện khi duỗi: lẫy tự ăn răng, cột ngừng, ống trong có thể tụt về (xe còn trên sàn). Khi nâng hoặc treo:
lẫy kép bắt, tụt ≤ 1,2 mm.

## 8. Gắn vào toàn xe F1 (đã kiểm 02/01/2027)

Khi bật QA10, mô hình ẩn các chi tiết bị thay thế: 4 bánh răng 8:1, tang R15 và trục tang dài, trục giữa, cóc + lẫy
X=18, thanh khóa cơ X=18, thanh giằng đỉnh Y149 (cắt qua bánh 45T) và liên kết S5 cũ. Thêm vào:
- thanh giằng đỉnh nâng lên Y[163; 171], Z −56, với 2 trụ nối trên đỉnh gối;
- thanh khóa cơ dời về trên cóc mới;
- liên kết nhả lẫy S5 đi vòng trên bánh 45T (Y165), xuống cạnh tấm trong (X5), tay quay ngang tới lẫy.

`tests/m4DualInRobot.test.ts`: 13 đường dây QA6 cách mọi khối QA10 ≥ 1 mm; liên kết S5 mới và thanh giằng cách
≥ 0,5 mm; không va chạm hộp bao nào ngoài chỗ lắp chủ đích (trục vào gối/ổ, đầu liên kết vào tay S5).
Hình tấm giữa/tấm trong là thanh nối tâm ổ rộng 14 mm, cần vẽ CAD thật.

## 9. Việc còn lại trước khi mua/in

- Hỏi BTC: diode nối tiếp M4 có được tính là mạch thêm không; loại cảm biến nào được vào cổng ThingBot.
- Bench TT 1:90: mô-men khả dụng, mô-men kẹt, rpm có tải, thời gian trôi sau khi ngắt.
- Coupon: lực kéo cột khi duỗi (≤ 3,25 N để giữ SF2 ở 1:1); cần lắc chuyển số 50 lần mỗi chiều; cặp m0,6 20/64
  chạy tải SF2; công tắc đỉnh/đáy cắt đúng 30/30 lần, trôi ≤ 6 mm.
- Dời cóc 18T sang X[−3; 2]: tay cam S5 và thanh khóa cơ phải dời theo (chưa sửa trong mô hình cũ).
- Vẽ CAD thật cho tấm giữa, tấm trong, cam S5 và tay quay lẫy ở vị trí cóc mới; kiểm lại hành trình cam.
- Đặt QA10 làm mặc định của mô hình toàn xe sau khi chủ xe duyệt, rồi cập nhật các bài kiểm QA5–QA9 theo.
