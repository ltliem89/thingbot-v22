# BOM mua thật Việt Nam — ThingBot HG-1 (giá tham khảo đã thấy, chưa xác nhận tồn kho)

Trạng thái 28/12/2026: PARTIAL/DRAFT, SIM_UNCALIBRATED. **Chưa đặt mua, chưa in.**
File này để Liêm duyệt danh mục + hỏi shop xác nhận mã/thông số trước khi mua.
Cấu hình chốt: M1–M4 TT vàng 1:90 trục đơn kim loại; S1/S4/S5 MG996R 180° nhông
kim loại; S2/S3 MG90S (**chờ BTC xác nhận hợp lệ**, SG90 mua sẵn dự phòng);
2 bánh vàng Ø65 + 2 caster mini trước; ThingBot đấu trực tiếp, không UBEC/driver;
chỉ leo Đất, khóa Nước. Coupon/bench: `coupon/BENCH-COUPON.md`.

## 0. Nguyên tắc mua theo cổng (không mua vượt cổng)

1. **Lấy danh mục kit ThingBot trước:** kit 2.999.000 đ có thể đã gồm PS2/pin/TT/servo.
   Đối chiếu từng món trong kit với bảng dưới, chỉ mua phần thiếu/trùng cần dự phòng,
   tránh mua trùng. Chưa có danh mục kit thì chưa chốt giỏ.
2. **Không đặt trước khi xác nhận:** MG90S số lượng (chờ BTC; chỉ mua 2 lắp thử +
   2 dự phòng như bảng, không mua thêm), kit toàn bộ (chờ danh mục), bánh răng
   M4/POM của thingbot-v22 (không dùng — jack dùng 16:32 module 1,0),
   caster số lượng (chờ C1 đo pitch/trail/H), puly/đai (chờ xác nhận số răng/bề rộng
   đai với shop + coupon C4), cột leo chiều dài cuối (Đất 430 BLOCKED).
3. **Mỗi món hỏi shop ảnh thước đo + ảnh nhãn/mã** trước khi chốt: thân/trục TT,
   nhông/góc MG996R, đế/pitch caster, số răng puly, vòng bi đúng mã 625ZZ/626ZZ.
   Giá trong bảng là giá đã thấy khi khảo sát; dòng ghi `CHƯA GIÁ` là chưa khảo sát
   VN trong gói này — không đoán giá, khảo sát rồi điền kèm ngày/link.
4. **Nhận hàng = đo G0:** cân từng món, đo kích thước/dây, bench rpm/dòng TT,
   ghi phiếu theo `evidence/CHECKLIST-EVIDENCE.md`. Sai mã/thông số thì đổi trả
   trước khi sửa CAD theo món sai.
5. Caka chưa có listing rõ lần kiểm này nên không khẳng định giá/nguồn Caka.

## 1. Lõi điện tử / động cơ / servo

| # | Hạng mục (thông số phải xác nhận) | Lắp | Dự phòng | Nguồn/giá đã thấy | Xác nhận với shop trước mua |
|---|---|---:|---:|---|---|
| 1.1 | ThingBot (bo điều khiển, đấu trực tiếp TT/servo) | 1 | 0–1 | ThingEdges 959.000 đ lẻ; kit 2.999.000 đ | Danh mục kit gồm gì; giới hạn dòng rail (chưa công bố — hỏi BTC/hãng, bench điện mới chốt); đầu nối dây TT/servo/pin/PS2 |
| 1.2 | PS2 + receiver | 1 bộ | 1 bộ nếu đủ ngân sách | Shopee 235–400k | Đúng loại receiver ThingBot nhận; pin tay cầm; thử ARM neutral ≥300 ms + Start, mất gói >150 ms dừng |
| 1.3 | Pin 18650 xả cao mới, cặp cố định | 2 | +2 đến +4 | Samsung 25R Shopee 55–95k/cell | Cell mới, xả cao thật, cùng lô; cặp chênh <0,02 V khi dùng; đế pin + dây đai giữ (mục 4) |
| 1.4 | **TT vàng 1:90 trục đơn kim loại** M1–M4: thân 64,50×22,40×18,80, trục Ø5,4 dẹt 3,7 nhô 9,1, lỗ gá 2×Ø3 tâm 17,3 | 4 | +2 | Shopee 75.808–97.350 đ/con | Thân vàng đúng 1:90 (không lấy 1:120/1:48), trục đơn kim loại (không trục đôi/nhựa), ảnh thước trục/dẹt/nhô; ghép cặp M1/M2 lệch rpm <3% sau bench; không dùng số 200 rpm cho 1:90 (bench rpm/dòng/mô-men từng con) |
| 1.5 | **MG996R 180° nhông kim loại** S1/S4/S5: 54,1×19,9×43,9, ~60 g, ~12 kg·cm/6V | 3 | +1 | Shopee 91.770–110k; bản kim loại 156–161k | Đúng bản 180° (không 360° quay liên tục), nhông kim loại thật (giá thấp có thể nhông nhựa — hỏi rõ), horn + vít kèm, chiều dài dây đo thật (S4 routed cần ~270 mm gồm dự trữ) |
| 1.6 | **MG90S** S2/S3: thân 22,5, tai gá 32,5, rộng 12, đáy–horn 35,5, ~14 g, dây 25 cm | 2 (chờ BTC) | +2 | Shopee khoảng 51–110k phân loại | Nhông kim loại, góc ~90° thiết kế; **hợp lệ thi chờ BTC** (luật gốc chỉ nêu SG90/MG996R) — không mua số lượng; gá C3 phải lắp được cả SG90 |
| 1.7 | **SG90 dự phòng** (fallback nếu BTC không duyệt MG90S) | 0 | mua sẵn 2 | Shopee 46–130k phân loại | Đúng SG90, horn/vít kèm; thử lắp gá S2/S3 bằng shim ở C3 và xả đúng-1 ở C8 trước khi cần |
| 1.8 | Bánh vàng Ø65 lái vi sai + hub | 2 | +1 cặp nếu mòn/nứt | CHƯA GIÁ — khảo sát VN | Ø65 thật, rộng bánh, hốc/mặt bích hub (BLOCKED chưa đo — đo bánh thật trước khóa hub C2), lỗ trục/dẹt nếu có |
| 1.9 | Sạc 18650, dây/đầu nối harness, công tắc, nhãn dây M1–M4/S1–S5 | 1 bộ | dây/đầu nối +20% | CHƯA GIÁ — khảo sát VN | Phụ kiện, tách khỏi giá robot; máng dây lòng chính ≥20×15, nhánh ≥15×15, cua R≥30 (in, mục 4) |

## 2. Caster / vòng bi / trục / puly-đai GT2 / bánh răng

| # | Hạng mục (thông số phải xác nhận) | Lắp | Dự phòng | Nguồn/giá đã thấy | Xác nhận / cổng |
|---|---|---:|---:|---|---|
| 2.1 | **Caster xoay mini** đế thép danh định 37×32, tổng cao H~35, bánh Ø24, trail ~10 | 2 | +2 | Đồ Sáng Tạo 9k/cái (đã thấy) | **Đo pitch lỗ đế + H + trail + r quét thật ở C1 trước mua số lượng**; 4×M4 through-bolt + nyloc mỗi caster; shim 0,5/1,0 theo `t_shim = 35,5 − H_đo` |
| 2.2 | Caster TPR Ø25 và Ø32 thử A/B (hốc lõm giữ cao độ) | thử | bộ 2 mỗi cỡ | TPR Shopee bộ 2 khoảng 38–45k | Chỉ mua thử so với caster mini ở C1/bench cân 4 điểm; không chốt lắp trước khi đo stack/gầm |
| 2.3 | **Vòng bi 625ZZ** 5×16×5 (gối bánh lái 1/bên, gối ngoài roller, gối ngoài jack, gối trục đai) | theo CAD chốt sau C2/C4 | +4 | CHƯA GIÁ — Shopee/Hshop/Nshop, hỏi ảnh thước đo | Đúng mã 625ZZ (không 625RS/608); đếm lại sau sửa gối bánh — model cũ có vị trí 625 chồng chéo, không mua theo đếm model cũ |
| 2.4 | **Vòng bi 626ZZ** trục tời D6 (2 gối puly 80T/tang/ratchet) | 2 | +2 | CHƯA GIÁ — khảo sát VN | Đúng mã 626ZZ cho trục D6; kèm collar khe dọc trục 0,2–0,4 |
| 2.5 | Trục thép D5: L240/190/160/136 (roller/bánh/đai), tie D4 L220 | 1 bộ | +1 trục D5 | CHƯA GIÁ — khảo sát VN | D5 thẳng, mặt phẳng khóa hub/bánh răng 32T; trục roller tới 32T + gối ngoài (không công-xôn); chiều dài chốt sau CAD/C4 |
| 2.6 | Trục tời D6 L~90 + collar nhôm | 1 | +1 | CHƯA GIÁ — khảo sát VN | Đồng trục puly–tang–ratchet ≤0,3 ở C6; flat/vít chí khóa quay |
| 2.7 | **Đai GT2 512** (36:36, tâm 220) băng thu bóng ×2 lượt L/R | 2 | +1 đai 512 | CHƯA GIÁ — khảo sát VN | Đúng dài 512, bề rộng đai khớp puly 36T; tensioner dịch tâm ±2 khóa cứng, căng 10–15 N ở C4 |
| 2.8 | **Đai GT2 220** jack (20:20, tâm 90) | 1 | +1 | CHƯA GIÁ — khảo sát VN | Khung jack xoay căng đai, không idler; căng 6–10 N |
| 2.9 | **Đai GT2 190** M3 tăng tốc 48:20 | 1 | +1 | CHƯA GIÁ — khảo sát VN | Puly 48T/20T đúng số răng; v băng = 0,00288×rpm M3 |
| 2.10 | **Đai GT2 106** S1 máng (25:20, tâm 30,46) | 1 | +1 | CHƯA GIÁ — khảo sát VN | Tâm đặt 30,46 cho đai 106 đúng dài; cữ index cứng R1/R2/R3 chịu va, servo chỉ định vị |
| 2.11 | **Puly GT2:** 36T (băng), 20T (jack/M3/S1), 25T (S1), 48T (M3), **80T tời** (pitch Ø~50,9, truyền 20:80) | theo cụm | 20T/36T +1 mỗi loại | CHƯA GIÁ — khảo sát VN | Đếm răng + lỗ trục D5/D6 + vít chí trên flat; sửa BOM cũ 36:36 và 16:32 cho đúng, không đặt puly theo số cũ chưa đối chiếu |
| 2.12 | Bánh răng jack **16:32 module 1,0** | 1 cặp | +1 cặp | CHƯA GIÁ — khảo sát VN | Khe hở răng 0,15–0,30 ở C4; **không đặt bánh răng M4/POM của v22** |
| 2.13 | Ratchet 24T nhôm Ø36 + **2 pawl thép dày 3** + lò xo/pivot | 1 bộ | +1 pawl | CHƯA GIÁ — khảo sát VN/gia công | Pawl bắt buộc thép, ăn răng ≥2,5, 2 pawl lệch nửa bước 7,5°, tụt mục tiêu ≤1,15 ở C6 |
| 2.14 | Cáp tời Ø1,5–2 + ferrule, neo cáp | 1 bộ | +1 đoạn cáp | CHƯA GIÁ — khảo sát VN | Tang r13 mặt quấn ≥18, rãnh bước ≥2,2, quấn một lớp, neo ≥40 N ở C6; uốn cáp R≥5 |

### 2b. Hộp số M4 hai tỷ số QA10 (đề xuất 01–02/01/2027, chưa duyệt mua)

Duỗi 1:1, đảo chiều nâng 8:1, chọn số bằng cần lắc theo chiều quay, chặn hai đầu hành trình
(`docs/HOP-SO-M4-1-8.md`). Nếu duyệt, nhóm này **thay** truyền 20T→80T (puly 80T ở 2.11) và **bỏ lò xo trợ
duỗi**. Ghi chú 2.12 "không đặt bánh răng M4/POM của v22" vẫn áp dụng cho tới khi Liêm duyệt phương án này.

| # | Hạng mục (thông số phải xác nhận) | Lắp | Dự phòng | Nguồn/giá đã thấy | Xác nhận / cổng |
|---|---|---:|---:|---|---|
| 2b.1 | Bánh răng thép m0,8 18T lỗ Ø5 (mặt trời trên trục M4) | 1 | +1 | CHƯA GIÁ — khảo sát VN | m=0,8 thật (không lấy 32DP), α=20°, vít trí M3 |
| 2b.2 | Bánh răng POM m0,8: 24T rộng 13 (hành tinh), 18T (A1), 36T ×2 (A2, tang A), 45T (B1) | 5 | +1 mỗi loại | CHƯA GIÁ — khảo sát VN | Lỗ Ø5 (hành tinh lỗ Ø4 có bạc), OD 45T = 37,6 |
| 2b.3 | Cặp m0,6: 20T thép (B2) + 64T POM rộng 8 (tang B) | 1 cặp | +1 cặp | CHƯA GIÁ — khảo sát VN | Cặp chịu tải nặng nhất (10,4 / 20 MPa), bắt buộc coupon ở SF2 |
| 2b.4 | Ổ bi 685ZZ 5×11×5 (2 trục bậc A, B) | 4 | +2 | CHƯA GIÁ — khảo sát VN | Đúng mã, ổ ngoài lắp trên gối post_left |
| 2b.5 | Trục thép Ø5 L30,5 (A), L44 (B); chốt Ø4 L16 (hành tinh) | 1 bộ | +1 bộ | CHƯA GIÁ — khảo sát VN | Thẳng, mặt phẳng khóa bánh răng |
| 2b.6 | Long đen sóng nhỏ hãm hành tinh (~10 N·mm) + bi chặn cần lắc | 1 bộ | +2 | CHƯA GIÁ — khảo sát VN | Đo mô-men hãm thật bằng lực kế trên coupon |
| 2b.7 | Puly 625ZZ đỉnh ống ngoài + khuyên dẫn POM cho dây E | 1 bộ | +1 | CHƯA GIÁ — khảo sát VN | Dây E không cọ mép ống, góc lệch dây ≤5° |
| 2b.8 | Công tắc hành trình mini cần lăn, loại **thường đóng (NC)**: đỉnh, đáy, báo trước 25 mm | 3 | +2 | CHƯA GIÁ — khảo sát VN | Tiếp điểm chịu dòng M4 (đo dòng kẹt TT); 30/30 lần cắt đúng, trôi ≤ 6 mm |
| 2b.9 | Diode Schottky SS34 (3 A, 40 V) song song công tắc đỉnh/đáy | 2 | +2 | CHƯA GIÁ — khảo sát VN | **CHỜ BTC** (có thể tính là mạch thêm); không được thì bỏ, dùng cổng cảm biến ThingBot |
| 2b.10 | Đệm TPU 95A dày 4 cho cữ cứng đỉnh/đáy cột | 2 | +2 | In TPU | Nén tối đa 2 mm, không nứt sau 30 lần chạm |

## 3. Vật liệu in / tấm / tự chế dài (bàn 350, vùng 330)

| # | Hạng mục | Lượng mua/gia công | Dự phòng | Ghi chú |
|---|---|---:|---:|---|
| 3.1 | Nhựa PETG (khung/gá chịu lực, ~80% nhựa trên xe) | **2 kg** (hoặc 1 kg + mốc đặt bổ sung khi còn <400 g) | — | Tổng tiêu thụ ước 0,98–1,28 kg gồm coupon/F11/hỏng; PETG 1 kg thiếu dự trữ |
| 3.2 | Nhựa PLA+ (FIFO/cam/vỏ/khay) | 0,5 kg | — | Coupon C5/C8 + mặt F4/F5/F8 |
| 3.3 | Nhựa TPU 95A (cánh/đệm/spider coupling/lưỡi mềm) | 0,25 kg | — | In chậm, không brim cứng |
| 3.4 | Nhôm hộp 15×15 L360 ×2, 12×12 L340 ×2, 10×10 L230 ×1 (cột/tay) | 1 bộ | +1 đoạn mỗi cỡ | Tự chế không in (>330); xác nhận thành 0,8–1,0; **chiều dài cột leo cuối chờ định nghĩa Đất 430** |
| 3.5 | Cột cờ 300 + tay cờ 230 + collar chặn cột | 1 bộ | +1 cột | Kẹp cách đầu cột 55–60, hàm kẹp ≥30 lót TPU/PET, lò xo kẹp 15–25 N; cân cột+cờ thật |
| 3.6 | PET tấm 160×67 / 176×88 (lược/nắp FIFO/ray stripper 0,65), mica tấm | 1 bộ | +1 tấm PET | PET lược/nắp không in; nắp FIFO khe trên bóng 4–5 |
| 3.7 | Roller mút Ø60 L156 (lõi trục D5) | 1 | +1 roller | Mặt roller 1,309× băng; ép bóng ~4 mm, đo lực kéo ở C4 |
| 3.8 | Pad POM cột trượt (khe 0,15/bên, dài 20–25), bạc POM | 1 bộ | +1 bộ pad | Overlap cột ≥100, collar khóa; thử ở C7 |
| 3.9 | Insert M3, vít M3/M4, nyloc M4, vít cữ M4, shim 0,5, vít trí M3 | theo cụm | +20% | Through-bolt caster 4×M4/caster; insert lỗ Ø4,0–4,2 boss ≥Ø7,5 theo C0 |
| 3.10 | Lò xo kẹp cờ, lò xo pawl, lò xo/counterweight flap FIFO, đệm xốp pin | 1 bộ | +1 mỗi loại | Lực lò xo ghi phiếu coupon tương ứng |

## 4. Thiết bị kiểm / bench (không tính vào mass/giá robot)

| Hạng mục | Dùng cho | Ghi chú |
|---|---|---|
| Bóng Ø40 đủ màu thử (đo từng bóng min/max) + bóng dưỡng Ø41 | C4/C5/C8, thu/xả 100 | FIFO lòng chốt theo bóng lớn nhất +3 mm |
| Thảm EVA thử + seam 2 mm | Lái 2 m, caster, gầm lún 2 mm | Gầm sau lún ≥3–4 mm |
| Cân (0,1 g) + cân 4 điểm, caliper, thước, dưỡng R30/R28 | G0, cân từng món/mặt in, caster 28–30% | Mass xe ≤2.375 g cân thật |
| Đồng hồ đo dòng/áp, đo rpm, lực kế kéo | Bench TT/M3/M4, điện tuần tự 2,0–3,5 A đỉnh 4–6 A | Cấm kẹt đồng loạt >8 A |
| Máy in bàn 350 (vùng 330) hoặc thuê in | Coupon C0–C8, mặt F1–F11 | Chưa có máy/thuê in thì coupon BLOCKED, không mua nhựa số lượng |

## 5. Tổng tiền — đọc đúng phạm vi

- **Lõi điện tử/cơ cấu lắp trên robot: khoảng 2,0–2,4 triệu đ.**
- **Thêm dự phòng hợp lý: 0,55–0,72 triệu đ.**
- **Dự trù lõi + dự phòng: 2,5–3,1 triệu đ — chưa gồm** ship, sạc 18650, nhựa in
  (PETG 2 kg + PLA+ 0,5 + TPU 0,25), nhôm/trục/đai/puly/vòng bi/vít/insert,
  PET/mica/roller/pawl/cáp, bóng/thảm/thiết bị kiểm. **Không trình bày 2,5–3,1
  triệu như tổng dự án.** Tổng dự án chốt sau khi khảo sát giá các dòng `CHƯA GIÁ`
  và có danh mục kit ThingBot.
- Kit ThingBot 2.999.000 đ có thể rẻ hơn mua lẻ nếu gồm đúng PS2/pin/TT/servo —
  so sánh theo danh mục kit thật, không so theo tên kit.
- Mass lưu ý khi mua: dự báo tích hợp 2.449–2.490 g FAIL ≤2.375 g (cần giảm thêm
  74–115 g). Ưu tiên món nhẹ đúng thông số (cân khi nhận), không mua bản nặng hơn
  (caster/servo/pin) chỉ vì rẻ mà chưa cân/đo.

## 6. Checklist hỏi shop (copy gửi từng shop, lưu câu trả lời vào evidence)

```text
Shop: ____  Ngày hỏi: ____  Link/mã: ____  Giá + ship: ____  Tồn kho: ____
[ ] Ảnh thật + ảnh thước đo kích thước chính (thân/trục/đế/số răng)
[ ] Đúng mã/bản: TT 1:90 trục đơn kim loại / MG996R 180 nhông kim loại /
    MG90S / SG90 / caster đế 37x32 / 625ZZ / 626ZZ / đai GT2 đúng dài / puly đúng răng
[ ] Phụ kiện kèm: horn, vít, receiver, đế pin, collar, vít chí
[ ] Chiều dài dây servo/TT đo thật: ____ mm
[ ] Đổi trả nếu sai mã/thông số: ____  Bảo hành: ____
Kết luận: ĐẶT / CHỜ COUPON / CHỜ BTC / BỎ — Lý do: ____
```
