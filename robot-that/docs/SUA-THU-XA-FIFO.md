# Sửa thu–xả bóng + FIFO — Vai 2, 28/12/2026

> **Đính chính theo luật, 28/12/2026.** Nội dung bên dưới giữ nguyên để làm hồ sơ.
> S2/S3 dùng SG90, không dùng MG90S (RE02). Số mass, lòng gá, chiều dài dây và mô-men tính theo linh kiện cũ phải đo và tính lại.

Trạng thái: **PARTIAL/DRAFT, SIM_UNCALIBRATED**. Đây là đặc tả sửa CAD từ thẩm định
`THAM-DINH-CHOT-NOI-VA-IN-350.md` đối chiếu model P17-F (420 chi tiết, mass ước
2.434,43 g). Chưa áp vào `model_p17f.json`/CAD, chưa coupon/bench/cân thật,
chưa in/mua/push. Mọi số “kịch bản” dưới đây phải đo lại ở coupon C4/C5.

Quy ước: x ngang, y cao, z dọc (trước +z). Bóng danh định Ø40, **bóng dưỡng
kiểm Ø41,0** (lòng 44 = bóng lớn nhất +3). Nếu bóng thật đo >41,0 thì lòng/nắp
phải cộng đúng phần vượt, không ép kênh.

## 0. Lỗi gốc trong P17-F phải sửa (bằng chứng từ model)

| Cụm | P17-F hiện tại | Lỗi |
|---|---|---|
| Đai 512×2 | 36T:36T, tâm 220, cánh pitch 64 | Không tensioner; hai đai phải căng đồng bộ, lệch tâm hai bên làm cánh xiên |
| Đai 190 | M3 48T:20T, tâm 60,34 | Không tensioner; ghi chú model tự nhận “tension slot BLOCKED” |
| Đai 220 jack | 20T:20T, tâm 90,0 | Không tensioner |
| Đai 106 S1 | 25T:20T, tâm 30,5 (dài đai tính 106,08) | Không tensioner, tâm danh định lệch ~0,04 mm khỏi đai 106 |
| Roller | ROL2 D5 L160, x −82…78; bánh răng 32T (GR2, tên model còn ghi 28T) ở x 82…90 | **Trục không tới bánh răng**, khe 78→82; đầu trái cũng chỉ tới mặt trong gối |
| Jack | JSH1 D5 L20 x 80…100, một gối BRG_JACK x80; pinion 16T x86, puly x93 | Cả pinion lẫn puly công-xôn ngoài một gối |
| Stripper | TOP1L/R x ±24, rộng 16, khe trong 32, dày 1,5, phẳng L72 | Khe 32 đúng nhưng đầu phẳng, không taper/curved lead-in, chưa chứng minh khe với slot cánh khi đai lệch |
| FIFO | Lòng 42,8 (tâm làn cách 44, vách ngăn 1,2), sàn phẳng bậc 5 mm/làn, nắp y250 khe 0,675, tâm đường ~337 | Bóng Ø41 kẹt/cọ, không tự cấp, bóng leo qua vách ngăn, chứa 8 trong kênh +1 pocket = 9 |
| Ngón xả | S3FA/FB rộng 44 trong máng lòng 45 | Khe 0,5 mm/bên, cọ khi in lệch/bụi |
| Cữ S1 | Servo + đai 25:20 + phanh 0,035–0,055 N·m, không cữ cứng index | Lặp góc phụ thuộc servo/backlash đai, không bảo đảm ≤0,5° |

Tên GR1/GR2 trong model phải sửa thành **16T/32T module 1,0** (note đã đúng,
name còn 20T/28T) để BOM không đặt nhầm.

## 1. Tensioner 4 loại đai (5 lượt đai thu–xả)

Nguyên tắc: căng bằng **dịch tâm có khóa cứng** (vít jack + đai ốc khóa +
rãnh trượt), không lò xo căng thường trực (lò xo làm tâm dao động khi cánh
chạm bóng, phá pitch và cữ). Hành trình dùng ±2 mm, chặn cứng ±3 mm.
Độ lấy đai ΔL ≈ 1,98–2,00 × Δtâm cho cả 4 loại, nên ±2 mm tâm lấy được
~±4 mm dài đai — thừa cho dung sai đai/puly, giới hạn ±2 để không phá bao
FIFO/vệt cánh. Đồng phẳng hai puly ≤0,3 mm, trục song song ≤0,2°.

| Đai | Cơ cấu căng | Tâm danh định | Lực căng khởi điểm/lượt* |
|---|---|---|---|
| 512 L/R (36:36) | Hai khối gối trục trên (BSHI) trượt trong rãnh má B05L/R theo hướng đai (62° so ngang), nối bằng thanh đồng bộ ngang + 2 vít jack M3 hai bên, chỉnh lệch hai bên ≤0,2 mm rồi khóa. Trục dưới BSLO cố định (giữ tâm đai jack). | 220,0 | 10–15 N |
| 190 (48:20) | Đế M3 trượt rãnh dọc đường tâm (gần thẳng đứng, z=−83,272), 2 vít khóa + 1 vít jack M3. Chỉnh **sau** khi đã căng 512 vì dịch trục trên làm đổi tâm 190. | 60,34 | 8–12 N |
| 220 jack (20:20) | **Khung jack xoay quanh trục roller** (xem §3): tâm jack đi trên cung R24 quanh trục roller nên tâm bánh răng 16:32 giữ đúng 24,0, còn tâm đai jack đổi 88,3…91,5 khi xoay ∓6° (lấy đai −3,4…+3,1 mm). Rãnh cung khóa M3 ở bán kính 40 từ trục roller + vít jack tiếp tuyến. Không thêm puly idler. | 90,0 (góc 0°) | 6–10 N |
| 106 S1 (25:20) | Đế servo S1 trượt rãnh dọc đường tâm ±2, vít jack M3 + khóa. Đặt tâm **30,46** cho đai 106 đúng dài (không phải 30,5). | 30,46 | 6–10 N |

\* Lực căng là điểm khởi đầu bench, chưa phải số chốt: chỉnh theo tần số
nhịp đai tự do và thử nhảy răng. Nhịp đai 512: khối lượng dài ~0,023 kg/m
(12 g/512 mm theo model), nhịp 220 mm: f = (1/2L)√(T/μ) = 33/47/58 Hz tại
T = 5/10/15 N — đo bằng gảy đai + app tần số, ghi vào phiếu C4.
Góc ôm: 512 và 220 ôm 180°; 190 ôm 163° ở puly 20T; 106 ôm 174° ở puly 20T.
Thứ tự căng: 512 → 220 (khung jack) → 190 → 106, rồi kiểm lại 512.
Sau khóa, đánh dấu sơn vị trí vít; chạy 30 lượt thu, tâm không trôi >0,2 mm.

## 2. Trục roller tới bánh răng 32T + gối ngoài

- Trục roller mới **D5 thép L186, x −88…98** (cũ L160 x −82…78): xuyên qua
  gối trái BRG_ROLLER_L (x−84), lõi roller mút Ø60 L156 (x −78…78), gối phải
  BRG_ROLLER_R (x80), bánh răng 32T (x 82…90, hub bắt vít chí lên mặt phẳng
  trục + 2 collar kẹp hai mặt hub), tới **gối ngoài mới 625ZZ tại x96**
  trên tấm đỡ ngoài x 94…98.
- Tấm gối ngoài: nhôm/PETG 3 mm, khoét cửa sổ, có **khoét tránh puly jack**
  (tâm jack y94,0/z92,0, puly Ø12,73 tại x 90…96): mép khoét cách bao puly
  + đai ≥3 mm; chân tấm bắt về má intake bằng 2 tai tam giác, không cắt qua
  lượt đai jack (mặt phẳng đai x 90…96, tấm ở x ≥94 chỉ được nằm ngoài bao
  quét đai — kiểm sweep CAD, nếu chạm thì dời gối ngoài ra x100 và trục L190).
- Collar trái x −88…−86,5 chống tuột; độ rơ dọc trục toàn trục 0,2–0,4 mm.
- Nhịp gối trái–gối ngoài 180 mm, bánh răng cách gối ngoài 6–10 mm (không
  còn công-xôn). Trục trần D5 nhịp 180 chịu 20 N giữa nhịp võng ~0,40 mm —
  **bắt buộc lõi roller là ống cứng** (PVC/nhôm Ø20–24, thành ≥1,5) dán/khóa
  với trục để composite chịu uốn; mút chỉ là lớp ngoài. Coupon C4 đo võng
  tại tâm roller dưới 20 N: PASS ≤0,3 mm, quay không cọ má (khe mút–má
  2,75 mm/bên hiện tại giữ nguyên).

## 3. Jack hai gối (khung xoay căng đai)

- Trục jack mới **D5 L28, x 78…106**: gối trong BRG_JACK x80 (giữ), pinion
  16T x86, puly 20T x93, collar x 96…98, **gối ngoài mới 625ZZ x102** trên
  tấm ngoài x 100…104 (ngoài mặt phẳng đai jack 90…96, khe ≥4 mm tới đai).
  Pinion và puly nằm **giữa hai gối**, nhịp gối 22 mm.
- Hai tấm trong/ngoài nối bằng 2 spacer dọc x, tạo khung jack; khung pivôt
  đồng trục trục roller (bạc trượt trên boss gối roller hai phía), xoay
  ±6° để căng đai 220 (§1), khóa bằng rãnh cung + vít jack tiếp tuyến.
  Khi xoay, tâm bánh răng giữ 24,0 ±0,05 (kiểm bằng dưỡng tâm), backlash
  cặp 16:32 module 1,0 đặt 0,15–0,30 mm.
- Bao ngoài x106 < bao bánh/arch 128, không phá bao gập. Kiểm sweep khung
  xoay ±6° với má intake, đai 512 lượt phải và puly BPLOJ.

## 4. Stripper

Giữ khe trong **32,0 ±0,4 mm** (mép trong x ±16,0, ray rộng 16 → x 16…32 và
−32…−16): bóng Ø40 tỳ hai ray, tâm bóng cao hơn mặt ray
√(20²−16²)=12,0 mm (Ø41: 12,8 mm) — bóng không lọt khe, cánh qua slot.
Slot cánh hiện tại x 14…34 (rộng 20) cho khe ray–slot 2,0 mm/bên danh định,
tối thiểu 1,6 sau dung sai in + lệch đai 0,3 — PASS nếu coupon quay tay
8 cánh qua stripper không chạm ở cả hai cực trị tensioner 512.

Sửa hình: ray PET 0,65 mm trên lưng PETG 1,2 mm khoét cửa sổ (thay tấm đặc
1,5), đầu vào taper 15° dài 20 mm bo R3, đoạn cuối uốn cong đồng tâm puly
trên 36T (R tâm ray ~26) dài cung ~35 mm để bóng rời cánh êm, mặt trên ray
thấp hơn quỹ đạo đầu cánh ≥1,5 mm. Cuối stripper nối tấm lệch hướng
30–45° đổ vào cửa FIFO, độ rơi tự do của bóng ≤25 mm, không rơi lên flap.
Chỉnh cao độ ray bằng shim 0,5 mm hai bên, khóa cứng sau bench.

## 5. FIFO lòng 44 / dốc 3° / nắp khe 4–5 / flap chặn bóng 9 / 7+1

### Hình học kênh
- **Lòng trong 44,0 ±0,3 mm** mọi đoạn thẳng và cua U (kiểm bằng dưỡng
  Ø41 lăn tự do + thước lòng 43,7/44,3). Tâm làn cách nhau 45,5 (vách ngăn
  1,5), tâm làn z = −18,0 / 27,5 / 73,0; vách nam trong z=−40 (ngoài −41,5,
  né vệt cánh), vách bắc trong z=95 (ngoài 96,5 → dời tường hopper trước
  z92→97,5, kiểm bao gập/caster). Cua U bán kính tâm 22,75, mép ngoài R44,75.
- **Dốc liên tục 3,0° ±0,3°** theo chiều xả trên toàn tâm đường, kể cả cua U
  (sàn ramp xoắn liên tục, không bậc; mối nối đoạn lệch ≤0,3 mm). Bỏ sàn
  phẳng bậc 5 mm/làn. Tâm đường dùng được **295 ±3 mm** giữa mặt flap cửa
  vào và mặt cổng xả → hạ độ cao 295·sin3° ≈ **15,4 mm** từ cửa vào tới cổng
  xả. Đặt sàn cổng xả y≈202 (giữ cao độ pocket hiện tại) thì sàn cửa vào
  y≈217,4; stripper/tấm lệch hướng phải đổ bóng ở cao độ này, kiểm lại
  khoảng trống dưới vỏ trên.
- Sàn PLA+ 1,5 mm đặc dưới vệt bóng (không cửa sổ dưới bóng), gân dưới sàn
  ngoài vệt bóng; vách ngăn cao 28 trên sàn; mép trên vách ngăn có gờ nắp
  hạ xuống còn 32 trên sàn (labyrinth chống leo qua làn).

### Nắp
- Mặt dưới nắp song song sàn, cao **45,5 mm trên sàn** = khe **4,5 mm trên
  bóng dưỡng Ø41** (bóng Ø40: khe 5,5). Nắp PET 0,65 có gân đỡ mỗi ≤44 mm
  ngoài kênh, võng dưới lực bóng ép ≤0,5 mm (khe còn ≥4,0). Nắp phủ cả
  3 làn + cua U + phễu ra, chỉ hở cửa vào có flap; vít nắp ngoài lòng kênh.
  Khe 4–5 mm đủ chống bóng leo chồng/bypass nhưng không kẹt bóng Ø41.

### Sức chứa 7+1 và flap chặn bóng 9
- Rút tâm đường dùng được từ ~337 xuống **295 mm** (dời flap/cửa vào xuôi
  dòng ~41,5 mm = đúng một pitch bóng Ø41+0,5; phần kênh thừa phía cửa vào
  thành họng vào + túi overflow, không còn là kho chứa). 7 bóng Ø41 xếp
  pitch 41,5 chiếm 7×41,5 = 290,5 ≤ 295; bóng thứ 8 trong kênh không có chỗ.
- **Pocket = 1 bóng** tại escapement A/B cuối phễu ra (giữ pocket hở 45,
  tâm ngón cách 51). Tổng hệ **7 FIFO + 1 pocket = 8**; bóng 9 bị chặn.
- Flap một chiều tại cửa vào: bản lề trên, mở xuôi dòng, mặt flap khi đóng
  là cữ của bóng 7. Khi kênh đủ 7, bóng 7 tỳ flap nên flap **không mở được**
  — bóng 9 không ép vào kênh được bằng cơ học, không cần cảm biến. Flap
  PETG 2 mm rộng 40, cao 38, lò xo/counterweight đóng nhẹ (mô-men đóng tại
  mép dưới 0,002–0,004 N·m: bóng lăn tới mở được, flap tự đóng sau bóng),
  đệm TPU mặt tỳ, chặn mở tối đa 55°.
- Túi overflow cạnh họng vào chứa đúng 1 bóng 9 rơi lệch khi flap khóa
  (sàn họng nghiêng ngang 5° về phía túi khi flap đóng), kèm cờ báo đầy cơ
  khí (giữ FIFOFULLFLAG, liên động tay gạt từ flap). Overflow đầy mà còn thu
  tiếp thì vẫn kẹt họng — quy tắc vận hành: cờ đầy = dừng M3, xả bớt mới thu.
  Đây là giới hạn thật, không khẳng định chống kẹt vô hạn.
- Phễu ra: từ cuối làn 3 thu về cổng pocket rộng 44→45, cong R≥44, dốc giữ
  3°, tấm lệch hướng cửa vào 30–45° và chặn ngõ cụt hai đầu cua U như
  phương án cải tiến đã nêu.

### Lực tự cấp (kịch bản, chờ bench)
Bóng 20 g (chưa cân thật — cân ở G0): lực dọc dốc 3° = 10,3 mN/bóng.
Gia tốc lăn ròng g(sin3°−μcos3°): μ=0,01→0,42; 0,02→0,32; 0,03→0,22;
0,05→0,02 m/s². Dốc 3° chỉ tự cấp chắc khi μ lăn ≤0,03 (sàn sạch, bóng
không móp) — coupon C5 đo μ thật bằng nghiêng sàn tới góc bóng tự lăn.
Lực hàng 7 bóng ép cổng xả (μ=0,03) ≈ 7×4,4 ≈ 31 mN, ngón xả phải thắng
lực này + ma sát ngón, xem §6.

## 6. Ngón xả 40 + cữ S1 lặp ≤0,5°

- Ngón A/B: tấm **rộng 40** (cũ 44), đầu TPU rộng 38, trong máng lòng 45 →
  khe 2,5 mm/bên (đầu TPU 3,5). Giữ tâm ngón cách 51, pocket hở 45
  (bóng Ø41 còn dư 4). Ngón hồi đóng tỳ **cữ cứng** riêng từng ngón, cam S3
  chỉ mở; rơ liên kết cam–ngón ≤0,2 mm tại đầu ngón; dwell cả hai đóng
  −10°…+10° cam giữ nguyên. Trình tự: S1 tới cữ → chờ 150–250 ms → A mở/B
  đóng nạp 1 → A đóng → dwell → B mở xả → B đóng.
- Cữ index S1: đĩa cữ gắn trục máng S1SH (R30, sửa từ đĩa phanh S1BRAKE
  hiện tại), 3 vít cữ M4 chỉnh được tại R1/R2/R3 + đai ốc khóa, đầu vít đệm
  TPU 1 mm; tay cữ trên khung cố định. Servo lái máng **tới tỳ cữ** với
  endpoint đặt quá cữ 2–3° phía servo, qua khớp lò xo nối tiếp giới hạn
  mô-men tỳ 0,08–0,12 N·m tại trục máng (phanh máng 0,035–0,055 N·m giữ
  vị trí khi xả, servo không gồng cứng vào cữ). Luôn tiếp cận mỗi index từ
  cùng một chiều quay (quá đà rồi quay lại nếu cần) để backlash đai 106
  luôn nằm một phía.
- Ngân sách lặp góc tại máng: tỳ cữ 0,10° + rơ gối trục máng (0,05 mm trên
  nhịp gối ~124 mm ≈ 0,02°) + võng máng khi bóng va 0,20° + dung sai in/nhiệt
  0,10° + rơ khớp lò xo 0,05° → RSS ≈ **0,25°**, cộng dồn xấu nhất 0,47°,
  đều ≤0,5°. So sánh: không cữ, backlash đai tại puly 20T chỉ cần 0,056 mm
  cung đã ăn hết 0,5° — servo/đai đơn thuần không đạt, cữ cứng là bắt buộc.
  Tại R30, 0,5° = 0,26 mm cung: chỉnh vít cữ M4×0,7 bằng vòng 1/8 ≈ 0,09 mm
  ≈ 0,17°/bước, đủ mịn. Đo lặp bằng dưỡng góc/encoder tạm ở C5: 30 lần tới
  mỗi index, độ lệch max–min ≤0,5° mới PASS.

## 7. Tốc độ / mô-men (số tính, bench mới chốt)

Tỉ số: M3 48:20 = 2,4× trục đai; đai 36T chu vi pitch 72 mm →
**v_đai = 0,00288 × rpm_M3** (m/s). Roller: đai jack 20:20 rồi bánh răng
16:32 → roller quay 1,2×rpm_M3, mặt roller Ø60 →
v_roller = 0,00377 × rpm_M3 = **1,309 × v_đai**.

| rpm M3 có tải | v đai (m/s) | v mặt roller (m/s) | Chu kỳ cánh pitch 64 (s) |
|---:|---:|---:|---:|
| 60 | 0,173 | 0,226 | 0,37 |
| 69,4 | 0,200 | 0,262 | 0,32 |
| 76,4 | 0,220 | 0,288 | 0,29 |
| 90 | 0,259 | 0,339 | 0,25 |
| 110,7 | 0,319 | 0,417 | 0,20 |

Cổng bench giữ nguyên: mọi lượt ≥0,20, trung vị ≥0,22 m/s → M3 phải giữ
≥76,4 rpm **có tải thu bóng**; rpm không tải danh định 1:90 chưa chắc
(BLOCKED đo kit), không dùng số 200 rpm.

Mô-men quy về trục M3 (η truyền 0,85 kịch bản; định mức TT ~0,6 kgf·cm
chưa bench, đặt trần làm việc 0,45):
- Nâng bóng dốc đai 62°: bóng 20 g → lực dọc đai 0,173 N/bóng, quy M3
  0,020 kgf·cm/bóng; 3 bóng trên đai ≈ 0,06.
- Tổng lực tiếp tuyến đai F: quy M3 = F×11,46 mm /2,4/0,85 →
  F=2/4/6/8 N ứng 0,12/0,23/0,34/0,46 kgf·cm. Trần 0,45 → **F tổng ≤ ~7,8 N**.
- Roller: lực ma sát mặt roller 2/4/6 N → mô-men roller 0,06/0,12/0,18 N·m
  (0,61/1,22/1,84 kgf·cm tại roller), lực răng 16:32 = 3,8/7,5/11,2 N,
  quy về M3 = 0,15/0,30/0,45 kgf·cm. Riêng roller ăn hết trần nếu ma sát
  mặt ≥6 N → ép roller giữ mức 4 mm đã chọn, đo lực kéo roller ở C4;
  PASS khi tổng quy M3 (đai + roller, đo dòng + tốc độ có tải) ≤0,45
  kgf·cm tương đương và v đai vẫn ≥0,22 trung vị. Nếu vượt: giảm ép
  roller 4→2 mm trước, không tăng điện áp/đổi tỉ số khi chưa có số đo.

## 8. Mass delta (ước tính, cân coupon mới chốt)

Mật độ dùng: PETG 1,27 / PLA+ 1,24 / thép 7,85 / nhôm 2,70 g/cm³, chi tiết
in tính hệ số đặc 0,4–0,6. Delta so P17-F:

| Hạng mục | Δ (g) |
|---|---:|
| Tensioner 512: 2 khối trượt + thanh đồng bộ + 2 vít jack, trừ boss/gá cũ | +4 |
| Tensioner 190: đế trượt M3 + vít jack | +1,5 |
| Tensioner 106: rãnh đế S1 + vít jack | +1 |
| Trục roller L160→186 thép (+4,0) + gối ngoài 625 (+3) + tấm đỡ khoét (+5) + collar (+1,5) | +13,5 |
| Jack: gối ngoài 625 (+3) + tấm ngoài/spacer khung xoay (+6) + collar (+0,7) + trục L20→28 (model tính 6 g, thép thật 4,3 → −1,7) + rãnh cung/vít jack (+2) | +10 |
| Stripper PET/PETG khoét cửa sổ thay tấm đặc | −1,5 |
| FIFO: sàn ramp + gân, vách ngăn cao 28 + gờ labyrinth, trụ nắp cao, flap + liên động cờ, trừ kênh rút ngắn/túi overflow cũ | +7 |
| Ngón 44→40 + đầu TPU 38 | −0,8 |
| Đĩa cữ S1 R30 + 3 vít cữ/gá + khớp lò xo nối tiếp | +7,2 |
| **Tổng Δ cụm thu–xả** | **≈ +42 (khoảng +34…+50)** |

Mass dự báo toàn xe: 2.434 + 42 ≈ **2.476 g**, tức thiếu **~101 g** so mục
tiêu ≤2.375 (60 g cũ + 42 g sửa cụm này). Sửa đúng cơ học làm mass tệ đi —
không được bỏ gối/tensioner/cữ để cứu mass. Nguồn giảm ứng viên trong cụm
(chưa tính vào delta, chỉ tính khi cân thật): cánh + thanh kẹp khoét/thu
mỏng −6, lưng đai BCK1 cửa sổ lớn −3,4, má intake khoét −4, tường hopper
khoét −6, máng xả khoét −4, và rà soát mass ước puly/đai trong model
(36T ghi 10 g, đai 512 ghi 12 g — cân thật có thể thấp hơn). Phần còn lại
phải giảm ở cụm khác (vai khung/leo/cờ) hoặc chấp nhận mass cao hơn có
chủ đích — quyết định của Mỹ/Liêm, không tự cắt cơ cấu.

## 9. Coupon kiểm chứng (C4/C5, FAIL dừng cụm)

C4 jack/stripper/roller: dưỡng tâm bánh răng 24,0±0,05, backlash
0,15–0,30; võng tâm roller ≤0,3 mm @20 N; 8 cánh qua stripper không chạm
ở hai cực trị tensioner; tần số nhịp 4 loại đai ghi phiếu; thu 100 bóng
≥95 (mục tiêu ≥98), 0 kẹt phải can thiệp; v đai 30 lượt mọi lượt ≥0,20,
trung vị ≥0,22.
C5 FIFO/xả: dưỡng Ø41 lăn hết kênh không đẩy; dốc đo 3,0±0,3° ba đoạn;
khe nắp 4–5 trên bóng dưỡng; nạp 7+1 đúng thứ tự 30 lượt, bóng 9 bị flap
chặn 30/30 và rơi overflow không kẹt họng; xả đúng một ≥98/100, mỗi đích
30 lượt ≥29; lặp góc S1 mỗi index 30 lần max–min ≤0,5°; ngón 40 không cọ
máng sau 100 chu kỳ (kiểm vết cọ).
Chỉ khi C4+C5 PASS mới áp các sửa này vào model/CAD toàn xe và phát hành
mặt in cụm thu–xả. MG90S cho S3 vẫn chờ BTC (SG90 dự phòng cùng gá).
