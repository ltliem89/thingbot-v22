# Coupon C0–C8 + bench — cổng mở chế tạo robot thật ThingBot HG-1 (bàn in 350 mm)

Trạng thái 28/12/2026: **PARTIAL/DRAFT, SIM_UNCALIBRATED.** Chưa coupon/bench/cân thật,
evidence vật lí 0/4 PASS, chưa hợp lệ thi. File này là phiếu làm việc để in coupon
từng cụm và ghi số đo thật; không phải lệnh in toàn xe, không phải bằng chứng PASS.
Căn cứ: `docs/THAM-DINH-CHOT-NOI-VA-IN-350.md`, `docs/KIEM-DOC-LAP-IN350-COMMIT.md`,
`docs/SUA-GAM-CASTER.md`, `docs/SUA-THU-XA-FIFO.md`, `docs/SUA-CO-LEO.md`,
`docs/SUA-DIEN-MASS-CG.md`, `docs/TONG-HOP-SUA-28-12.md`.
Ghi evidence theo `evidence/CHECKLIST-EVIDENCE.md`.
Chuẩn khớp/lắp ráp: `docs/CHUAN-KHOP-KET-NOI-LAP-RAP.md`; STL/STEP coupon khớp: `coupon/khop-coupon/`.

## 0. Quy tắc chung (áp cho mọi coupon)

- **Bàn in tối đa 350×350 mm, vùng bố trí dùng 330×330 mm** (chừa ≥10 mm/phía cho
  brim/skirt/kẹp). Khe giữa chi tiết ≥4 mm; brim 5–8 mm chỉ cho chi tiết cao/hẹp,
  không brim cho tấm phẳng lớn. Cao in nằm phẳng ưu tiên <70 mm. Chi tiết >330 mm
  phải tách nối (FIFO tâm tuyến ~337 mm) hoặc tự chế ngoài, không in.
  Khổ 256³ trong tài liệu cũ đã obsolete — không dùng để bố trí mặt in.
- **Thứ tự đợt:** Đợt 1 C0→C1→C2→C3 (sau khi CAD cụm tương ứng sửa xong + đo kit G0).
  Đợt 2 C4→C5→C6→C7→C8 (sau sửa FIFO/cờ/mass). **Không in cả 9 coupon một lượt.**
  Coupon FAIL → dừng cụm đó, sửa CAD, in lại coupon đó; không in toàn xe,
  không lấy PASS của cụm khác bù.
- **Một mặt in một vật liệu** (trừ máy đa vật liệu đã hiệu chuẩn ở C0).
  PETG ~80% khung/gá chịu lực; PLA+ FIFO/cam/vỏ/khay; TPU 95A cánh/đệm/lưỡi mềm.
  Không in: nhôm hộp, trục D5/D4/D6, đai/puly GT2, vòng bi 625/626, horn spline,
  pawl thép, PET lược/nắp, cột cờ/tay cờ.
- **Cài đặt khởi điểm, chờ C0 chốt theo máy/cuộn thật:** lớp 0,20 mm (0,28 chỉ cho
  tấm lớn không cần chi tiết); thành 3 lớp vùng chịu lực / 2 lớp vỏ;
  infill 15–25% vùng nhẹ, 40–60% gá caster/TT/servo/tời; top/bottom ≥4 lớp.
- **Dung sai khởi điểm, bù co ngót theo C0 từng cuộn:** M3 qua Ø3,4;
  insert M3 lỗ Ø4,0–4,2, boss ≥Ø7,5; pocket 625 Ø16,10–16,25 + nắp giữ;
  bạc D5 Ø5,10–5,20; hub TT lỗ Ø5,55 × phẳng 3,85 (trục TT Ø5,4, dẹt 3,7);
  ngàm PETG khe 0,25/bên. Không dùng số bù của máy/cuộn khác.
- **Mỗi coupon ghi raw bắt buộc** (thiếu raw = BLOCKED, không ghi PASS):
  revision CAD + hash STL, vật liệu + mã cuộn, cài đặt in, khối lượng slicer,
  khối lượng cân thật, thời gian in thật, số đo 3 lần, ảnh/video/log,
  verdict PASS/FAIL/BLOCKED, lỗi, sửa CAD, retest. Lệch cân thật vs slicer >10%
  → dừng, kiểm infill/thành trước mặt tiếp theo.
- Tổng coupon ước: **195–308 g nhựa, 12,5–21 h** ở lớp 0,20 mm PETG thường
  (chưa in hỏng). Dải 8–14 h chỉ khả thi máy nhanh/lớp 0,28/gộp mặt — không cam kết lịch.
- **Tiên quyết theo cụm:** đo kit thật G0 (ThingBot, PS2, TT, servo, caster, bóng,
  cân từng món) trước C1; định nghĩa Đất 430/xà từ BTC/sân trước khi khóa cột ở C6
  (C6 chỉ chứng minh tời/pawl ở hành trình ~254 mm, không chứng minh đạt Đất 430);
  MG90S chờ BTC nên C3 thử cả MG90S lẫn SG90 dự phòng.

## 1. Bảng tổng C0–C8

| Coupon | Cụm thử | Bố trí trong 330×330 (mm) | Vật liệu | Nhựa ước | Giờ ước | Cổng dừng |
|---|---|---|---|---:|---:|---|
| C0 | Hiệu chuẩn máy/vật liệu/dung sai | PETG 220×160 + PLA+ 160×120 (2 mặt riêng) | PETG + PLA+ | 30–45 g | 1,5–2,5 | Sai >0,3 mm/100 mm → hiệu chuẩn lại, STOP coupon sau |
| C1 | Caster: pitch/trail/quét/stack | 180×140 | PETG | 20–30 g | 1,0–2,0 | Sai pitch lỗ đế → STOP cụm caster |
| C2 | TT hub/gối bánh/coupling | 160×120 | PETG (+TPU spider) | 15–25 g | 1,0–1,5 | Kẹt/rơ >0,3 mm, nứt hub, rão pocket → sửa CAD |
| C3 | Servo horn/tai gá S1–S5 | 180×130 | PETG/PLA+ | 10–18 g | 0,75–1,25 | SG90 dự phòng không lắp được → sửa gá |
| C4 | Jack/stripper/tensioner/roller | 260×180 | PETG + TPU đệm | 25–40 g | 1,5–2,5 | Nêm bóng Ø40/Ø41 → STOP đường bóng |
| C5 | FIFO lòng/dốc/nắp/flap 7+1 | 320×200 (đoạn thử) | PLA+ (+PET nắp thật) | 35–55 g | 2,5–4,0 | Kẹt/bypass/bóng 9 ép kênh → sửa trước C8 |
| C6 | Tời tang/pawl/ratchet/neo cáp | 200×160 | PETG + pawl thép thật | 20–32 g | 1,5–2,5 | Tụt >2 mm → STOP leo, không khóa cột |
| C7 | Ngàm/nối mica-PET/nối FIFO/pad POM | 200×140 | PETG + mica/PET/POM thật | 10–18 g | 0,75–1,25 | Gờ nối >0,5 mm, ngàm nứt <50 lần → sửa |
| C8 | Cụm tích hợp nhỏ: escapement/máng/xả | 300×220 | PLA+ + PETG | 30–45 g | 2,0–3,5 | Xả không đúng-1 → quay lại C5, không in toàn xe |

## 2. Từng coupon — kích thước, hướng in, quy trình, PASS/FAIL, số đo ghi

### C0 — Hiệu chuẩn máy / vật liệu / dung sai
- **Chi tiết in:** thước co 100×100 (PETG và PLA+ riêng); thang lỗ Ø3,2/3,3/3,4/3,5/3,6;
  boss insert M3 Ø7,5 và Ø8,5 × lỗ 4,0/4,1/4,2; pocket 625 Ø16,00–16,30 bước 0,05
  (7 nấc) + nắp giữ; bạc D5 Ø5,05/5,10/5,15/5,20/5,25; ngàm khe 0,15/0,25/0,35/bên;
  cầu/overhang 30°/45°/60°; thành mẫu 1,5/2/3 mm; dưỡng R30 máng dây.
- **Hướng in:** tất cả nằm phẳng mặt lớn xuống bàn, đúng hướng chi tiết thật sẽ in
  (pocket/bạc trục đứng). Ghi hướng từng mẫu trên phiếu; không xoay mẫu giữa các lần đo.
- **Quy trình:** in PETG một mặt, PLA+ một mặt; để nguội hoàn toàn mới đo;
  caliper đo 3 lần/mẫu (2 đầu + giữa), ghi cả 3 số, không ghi trung bình thay raw;
  thử lắp thật: insert ép nhiệt, vòng bi 625 thật, trục D5 thật, vít M3 thật.
- **PASS:** sai số thước ≤0,3 mm/100 mm mỗi trục sau bù; chọn được 1 nấc pocket 625
  (vòng bi vào bằng tay/ép nhẹ, không rơ cảm nhận, nắp giữ không đẩy vòng bi lệch);
  1 nấc bạc D5 quay trơn không rơ >0,1 mm; insert không nứt boss, giữ vít siết tay;
  chốt bảng bù co + dung sai riêng cho PETG và PLA+ ghi vào phiếu.
- **FAIL/STOP:** sai >0,3 mm/100 mm, oval lỗ >0,15 mm, hoặc không nấc nào lắp được
  → hiệu chuẩn máy (steps/extrusion/nhiệt) rồi in lại C0; chưa qua C0 không in C1–C8.
- **Số đo ghi:** X/Y thước 100 (3 lần/trục/vật liệu), Ø từng nấc thang, nấc chọn cuối,
  nhiệt nozzle/bàn, tốc độ, mã cuộn, cân mặt in vs slicer, ảnh caliper từng mẫu chọn.

### C1 — Caster mini: pitch lỗ đế / trail / vòng quét / stack cao độ
- **Chi tiết in:** bracket caster 1 bên đúng tỉ lệ thật (tấm trên 44×4×59, mặt dưới
  gá caster, vách trong + gân tam giác liền khối), bộ lỗ trục caster z=86/90/94/98
  (danh định z=94), shim 0,5 và 1,0 mm; đế gá thử có vạch vòng quét.
- **Kích thước cần xác nhận trên caster thật (BLOCKED trước C1):** đế thép danh định
  37×32, tổng cao H danh định 35 (đế thép y32–35), bánh caster Ø24, trail danh định
  10 mm, bán kính quét keepout r28. Pitch lỗ đế thật chưa đo — đo caster thật trước,
  không tin số danh định.
- **Hướng in:** PETG, tấm bracket nằm phẳng mặt trên xuống bàn, vách/gân hướng lên,
  không support trong tam giác tải; shim nằm phẳng. Infill gá 40–60%.
- **Quy trình:** đo caster thật (pitch lỗ 2 chiều, H, trail, Ø bánh, r quét);
  bắt caster bằng 4×M4 through-bolt + nyloc + shim theo `t_shim = 35,5 − H_đo`;
  quay caster 360° chậm 10 vòng kiểm chạm sườn/công tắc/xà; đặt tải tĩnh ~3,5 N/caster
  đo võng tấm bracket; thử caster thay thế TPR Ø25/Ø32 (hốc lõm giữ cao độ) nếu có.
- **PASS:** pitch khớp caster thật không khoan rộng lỗ; quét 360° không chạm,
  khe tới xà trước/lược PET còn ≥3 mm; stack cao độ chốt **1 số duy nhất**
  (hết mâu thuẫn 34/35/38); điểm tiếp xúc caster đồng phẳng bánh lái Ø65
  sau shim (lệch ≤0,5 mm trên mặt phẳng); võng bracket dưới 3,5 N ≤0,5 mm,
  không nứt quanh lỗ M4 sau 10 lần tháo/lắp.
- **FAIL/STOP:** sai pitch, quét chạm, hoặc H thật làm shim âm/không còn gầm
  → STOP cụm caster, sửa CAD/đổi caster; không khoan chế lỗ để "vừa".
- **Số đo ghi:** pitch lỗ (3 lần), H, trail, r quét đo thật, t_shim chọn,
  bộ lỗ z chọn, võng dưới tải, ảnh quét 4 hướng, video quay 360°.

### C2 — TT 1:90 hub / gối bánh 1×625 / coupling jaw TPU
- **Chi tiết in:** hub coupling phía TT (lỗ Ø5,55 × phẳng 3,85, kẹp mặt dẹt 7,5 mm,
  vít trí M3 trên mặt dẹt), hub phía trục ngoài D5 (kẹp 7 mm), spider TPU95A Ø22,
  boss liền sườn dài 11 mm chứa 1×625ZZ (5×16×5) + nắp giữ + collar,
  hub bánh bích Ø38, 3×M3 PCD26, sleeve Ø18. In hub **cả đứng lẫn nằm** để so độ bền/rơ.
  Phương án dự phòng 2×625 vỏ ống Ø28 dài 18 chỉ mở khi C2 FAIL rão/rơ (xem dưới).
- **Hướng in:** PETG; boss/pocket trục đứng (lỗ tròn nhất); hub đứng trục dọc Z và
  hub nằm trục ngang, ghi rõ mẫu nào; spider TPU in phẳng, chậm, không brim cứng.
- **Quy trình:** lắp TT 1:90 trục đơn kim loại thật (thân 64,50×22,40×18,80,
  trục Ø5,4 dẹt 3,7 nhô 9,1, lỗ gá 2×Ø3 tâm 17,3 — đo lại con thật);
  siết vít trí, quay tay + chạy TT không tải/có tải bánh Ø65;
  tải hướng kính đầu trục mô phỏng va đập ~25 N, đo play/rão pocket;
  tháo/lắp TT và bánh riêng lẻ kiểm không phải tháo cụm kia.
- **PASS:** hub không nứt khi siết vít trí; trục quay trơn, rơ hướng kính đầu trục
  ≤0,3 mm; pocket 625 không rão >0,2 mm sau tải 25 N lặp 20 lần;
  không chồng thể tích hub/boss/vòng bi (kiểm lắp thật, không chỉ CAD);
  spider TPU không rách/trượt ở mô-men TT đo được; chọn hướng in hub cuối ghi phiếu.
- **FAIL:** rơ >0,3 mm, vành pocket >0,5 mm biến dạng, hub nứt, spider trượt
  → sửa CAD; nếu rão pocket là nguyên nhân thì mở phương án 2×625 vỏ ≥16 mm
  và in lại C2, không in khung F1/F2.
- **Số đo ghi:** Ø trục/dẹt/nhô TT thật, mô-men siết vít trí, play trước/sau tải,
  rpm TT không tải + dòng (bench TT), ảnh mặt dẹt sau siết, hướng in thắng.

### C3 — Servo: gá hai má MG996R 180° / MG90S / SG90 dự phòng, horn sweep
- **Chi tiết in:** gá hai má MG996R (má dày 2,5–3,0, lòng 20,4 cho thân rộng 19,9,
  thanh chặn tai 2×M3 cách nhau ≥40), gá hai má MG90S (lòng 12,7 cho thân rộng 12,2)
  + shim chêm lòng cho SG90, dưỡng quét horn + link, cữ index mẫu.
- **Hướng in:** PETG (gá chịu lực) / PLA+ (dưỡng); má gá in nằm phẳng mặt má xuống bàn
  để lỗ M3 tròn; không in gá đứng trên cạnh mỏng. Infill 40–60%.
- **Quy trình:** lắp MG996R thật (54,1×19,9×43,9, ~60 g), MG90S thật
  (thân 22,5, tai gá 32,5, rộng 12, đáy–horn 35,5, ~14 g) và SG90 thật vào cùng gá;
  quét horn toàn hành trình lệnh (MG996R ≤170°, MG90S ≤80° thiết kế, ~90° tối đa cơ khí)
  kiểm vùng trống horn/link +5 mm, dây ra đối diện horn đoạn thẳng ≥15 mm;
  giới hạn góc mềm cách cữ cứng 5–10°; tháo servo một phía sau khi tháo thanh chặn.
- **PASS:** cả MG90S lẫn SG90 lắp được cùng gá (shim ghi rõ) — phòng BTC không duyệt
  MG90S; tai gá không nứt khi siết; horn không quét trúng khay/dây/FIFO;
  lặp góc về cữ ≤0,5° đo 10 lần (S1/S3); dây thật đo chiều dài từng servo ghi phiếu
  (MG90S dây 25 cm đã biết; dây MG996R/TT BLOCKED chưa đo — đo ở C3/G0).
- **FAIL:** SG90 không vừa, horn chạm, gá nứt, dây ngắn hơn routed yêu cầu
  (S4 cần routed ~270 mm gồm dự trữ) → sửa gá/vị trí khay mạch, không nối dài dây
  khi BTC chưa xác nhận.
- **Số đo ghi:** kích thước thân/tai từng servo thật, chiều dài dây từng con,
  góc quét trống, độ lặp cữ 10 lần, shim SG90 dày bao nhiêu, ảnh lắp 3 loại servo.

### C4 — Jack 16:32 / stripper khe 32 / tensioner đai / roller
- **Chi tiết in:** đoạn má intake có khối gối tensioner đai 512 trượt rãnh + thanh
  đồng bộ + vít jack M3; khung jack xoay quanh trục roller (rãnh cung khóa M3,
  vít jack tiếp tuyến); stripper ray PET 0,65 trên lưng PETG 1,2, khe trong
  **32,0±0,4** (mép trong x±16), đầu vào taper 15° dài 20 bo R3, đoạn cuối cong
  R tâm ray ~26; ngón xả rộng **40** (phân biệt: khe stripper 32 ≠ ngón 40);
  đoạn roller mút Ø60 ngắn trên trục D5.
- **Truyền động thử thật:** đai GT2 512 (36:36, tâm 220), đai 220 jack (20:20, tâm 90),
  đai 190 M3 (48:20), đai 106 S1 (25:20, tâm 30,46); bánh răng jack 16:32 module 1,0
  khe hở răng 0,15–0,30; trục roller tới bánh răng 32T + gối ngoài 625ZZ;
  jack pinion/puly nằm giữa hai gối (nhịp gối 22), gối ngoài jack 625ZZ.
- **Hướng in:** PETG má/khung nằm phẳng mặt má xuống bàn; stripper lưng PETG nằm phẳng,
  ray PET cắt tấm thật không in; đệm/ngón đầu TPU in phẳng. Tensioner hành trình
  dùng ±2 mm, chặn cứng ±3 mm.
- **Quy trình:** lắp đai/puly thật, căng bằng dịch tâm khóa cứng (không idler ép lưng đai);
  đo tần số gảy đai 512 (mục tiêu căng 10–15 N; đai jack/S1 6–10 N);
  quay tay + chạy M3: bóng dưỡng Ø41 và bóng thật Ø40 qua stripper 30 lượt;
  đo đồng trục puly ≤0,3, đồng phẳng ≤0,3, trục song song ≤0,2°;
  đo võng tâm roller dưới 20 N; đánh dấu sơn vít tensioner, chạy 30 lượt kiểm trôi tâm.
- **PASS:** bóng qua không nêm/kẹt 30/30, khe ray–slot cánh còn ≥1,6 mm sau dung sai;
  mặt roller = 1,309× tốc độ băng (kiểm rpm); võng roller ≤0,3 mm dưới 20 N,
  quay không cọ má; tâm tensioner trôi ≤0,2 mm sau 30 lượt; đai không nhảy răng
  ở căng đã chọn; stripper shim 0,5 chỉnh được và khóa cứng.
- **FAIL/STOP:** nêm bóng, đai nhảy răng, khung jack xoay chạm má/đai 512,
  gối ngoài chạm bao puly/đai (<3 mm) → STOP đường bóng, sửa CAD trước C5/C8.
- **Số đo ghi:** tâm đai sau căng từng loại, tần số gảy + căng suy ra, khe stripper
  3 điểm, võng roller, rpm M3/v băng (v = 0,00288×rpm), dòng M3, video bóng qua stripper.

### C5 — FIFO lòng 44 / dốc 3° / nắp khe 4–5 / flap chặn bóng 9 / sức chứa 7+1
- **Chi tiết in:** đoạn thẳng + cua U thử 3 lòng **43,5 / 44,0 / 44,5** (chốt theo bóng
  thật lớn nhất +3 mm; danh định sửa 44,0±0,3), dốc thử 2,5°/3°/3,5° (danh định 3°,
  ramp liên tục không bậc, cua U bán kính tâm 22,75), sàn PLA+ 1,5 đặc dưới vệt bóng,
  nắp PET 0,65 mặt dưới cao 45,5 trên sàn (khe 4,5 trên bóng dưỡng Ø41; bóng Ø40 khe 5,5),
  flap một chiều cửa vào PETG 2 mm rộng 40 cao 38, tấm lệch hướng 30–45°,
  pocket xả 1 bóng, cờ báo đầy. Tâm đường dùng được 295±3 (7 FIFO + 1 pocket),
  hạ độ cao ~15,4 mm ở dốc 3°. Đoạn thử 320×200, không phải toàn kênh 337.
- **Hướng in:** PLA+ sàn/vách nằm phẳng, mặt sàn bóng lên trên (không support trong kênh,
  không cửa sổ dưới bóng); vách ngăn in liền sàn; nắp PET cắt tấm thật + gân đỡ ngoài kênh
  mỗi ≤44 mm; flap PETG nằm phẳng.
- **Quy trình:** dưỡng Ø41 lăn suốt kênh kiểm lòng; nạp 8 bóng thật đúng thứ tự màu
  30 lượt, chỉ tự cấp bằng dốc (không đẩy tay, không rung); thử bóng 9 ép cửa vào;
  thử bóng lớn nhất/nhỏ nhất trong bộ bóng thật; để hàng 7 bóng ép cổng xả đo lực ngón cần;
  kiểm nắp võng dưới lực bóng ép, mối nối đoạn lệch ≤0,3.
- **PASS:** 30/30 lượt 8 bóng đúng thứ tự tự cấp tới cổng; bóng 9 bị flap chặn,
  không ép kênh/không bypass qua vách/nắp; khe trên bóng 4–5 mm giữ sau võng nắp ≤0,5;
  chốt **1 lòng + 1 dốc duy nhất** cho CAD toàn xe ghi phiếu; sàn sạch/bẩn nhẹ vẫn tự cấp
  (ghi điều kiện vệ sinh sàn nếu μ lăn là yếu tố quyết định).
- **FAIL:** kẹt, bypass, leo chồng, phải đẩy tay, bóng 9 vào được → sửa lòng/dốc/nắp/flap
  và in lại C5; chưa qua C5 không làm C8, không in FIFO toàn xe F4.
- **Số đo ghi:** Ø bóng thật min/max (đo từng bóng), lòng/dốc chọn, thời gian tự cấp
  bóng cuối, số kẹt/lượt, khe nắp 3 điểm, video 1 lượt đủ 8 bóng + thử bóng 9.

### C6 — Tời tang r13 / ratchet 24T / 2 pawl thép / neo cáp (chỉ leo Đất, khóa Nước)
- **Chi tiết in:** gá tời + tang r13 (mặt quấn rộng ≥18, rãnh xoắn bước ≥2,2 cho cáp
  Ø1,5–2, gờ bên cao ≥4 trên lớp cáp) và tang r15 để so; seat ratchet 24T Ø36
  (bước răng vòng 4,71, cao răng ~2,8) gắn cứng cùng trục D6 với tang;
  trục tời D6, puly GT2 80T (pitch Ø~50,9) truyền 20:80 = 4:1, cáp 2:1;
  2×626ZZ hai gối, collar khe dọc trục 0,2–0,4; pawl **thép thật dày 3** ×2 lệch
  nửa bước 7,5°, ăn răng ≥2,5, lò xo ép; neo cáp trên khung, bán kính uốn cáp ≥5.
- **Hướng in:** PETG gá nằm phẳng; tang in trục đứng (rãnh xoắn không support trong lòng quấn)
  hoặc trục ngang có support ngoài mặt quấn — ghi hướng chọn, mặt quấn không được có
  vết support; ratchet nhôm/POM thật ưu tiên, bản in chỉ để thử hình học.
  Infill gá tời 40–60%.
- **Quy trình:** treo tải tương đương robot 2,375–2,434 kg qua cáp 2:1;
  nâng hành trình thử 254 mm (giữ ≥2 vòng cáp trên tang ở điểm thấp nhất,
  quấn một lớp); cắt điện giữa hành trình đo tụt; giữ tải 60 s;
  30 chu trình nâng/giữ/hạ có kiểm soát (nhấc pawl chỉ khi M4 đã căng cáp);
  kéo neo cáp tới ≥40 N; đo lực nâng trừ trọng lượng; đo thời gian nâng + rpm/dòng M4.
- **PASS:** tụt khi mất điện ≤2 mm (mục tiêu ≤1,15 với 2 pawl lệch nửa bước);
  30/30 chu trình không rơi; giữ 60 s không trượt; neo cáp ≥40 N không tuột/nứt gá;
  lực cản nâng (lực kéo − trọng lượng) ≤1,5 N; đồng trục puly–tang–ratchet ≤0,3;
  tang r13 chốt (dự trữ mô-men ~1,57× trên giấy) trừ khi bench chứng minh khác.
- **FAIL/STOP:** tụt >2 mm, pawl bật/trượt răng, cáp chồng lớp đổi bán kính,
  gá nứt → STOP leo, sửa trước khi khóa cột. **Đất 430 vẫn BLOCKED:** PASS C6 ở
  254 mm không chứng minh đạt Đất 430 (nếu Đất là cao độ điểm thấp nhất, còn thiếu
  ~176 mm hành trình) — không khóa chiều dài cột/tang cuối trước xác nhận BTC/sân.
- **Số đo ghi:** tải treo cân thật, tụt từng lần cắt điện (mm), thời gian nâng,
  rpm/dòng M4 có tải, lực neo tối đa, ảnh ăn răng pawl, video cắt điện giữ tải.

### C7 — Ngàm / nối mica-PET / mối nối tách FIFO / pad POM cột trượt
- **Chi tiết in:** ngàm PETG khe 0,15/0,25/0,35/bên; mối nối 2 đoạn FIFO (tách vì
  tâm tuyến 337 > vùng 330) + chốt định vị; kẹp nối mica/PET tấm thật;
  pad POM cột trượt khe **0,15/bên**, pad dài 20–25, chồng cột overlap ≥100,
  collar khóa cột; chốt cột ăn đủ hai thành.
- **Hướng in:** PETG ngàm nằm phẳng hướng đóng/mở trong mặt lớp (không để lớp in
  chịu kéo tách ngàm); mối nối FIFO in đúng hướng đoạn FIFO thật; pad POM cắt/gia công
  tấm thật, không in thay.
- **Quy trình:** đóng/mở ngàm 50 lần đo lực + kiểm nứt/trắng nhựa;
  lắp mối nối FIFO, dưỡng Ø41 + bóng thật lăn qua 30 lượt hai chiều dốc;
  trượt cột trong/ngoài đủ hành trình đo lực trượt, kiểm song song hai cột
  (lệch >0,5 trên overlap là tự kẹt); rung/lắc mối nối kiểm lỏng.
- **PASS:** ngàm 50/50 không nứt, lực đóng/mở ghi được và lặp lại; gờ mối nối FIFO
  ≤0,5 mm, bóng qua không khựng 30/30; cột trượt êm, khe pad 0,15/bên giữ,
  overlap ≥100 ở điểm nâng cao nhất, collar khóa không trượt dưới tải C6;
  mica/PET kẹp không nứt mép, tháo lắp được không phá tấm.
- **FAIL:** ngàm nứt <50 lần, gờ >0,5, cột kẹt/rơ → sửa khe/hình học, in lại C7;
  chưa qua C7 không tách in FIFO F4, không khóa cột leo.
- **Số đo ghi:** khe ngàm chọn, lực đóng/mở lần 1/25/50, gờ nối đo 3 điểm,
  lực trượt cột, overlap đo thật, ảnh mép mica/PET sau kẹp.

### C8 — Cụm tích hợp nhỏ: escapement A/B + máng + pocket xả + cữ S1
- **Chi tiết in:** cổng FIFO→máng, ngón xả A/B rộng 40 tâm cách 51, pocket hở 45,
  máng lòng 45, cữ index cứng R1/R2/R3 (3 vít cữ M4 chỉnh được + đai ốc khóa,
  đầu vít đệm TPU 1), phanh máng 0,035–0,055 N·m, lưỡi mềm TPU giảm tốc,
  gá S1 MG996R + S3 MG90S/SG90 hai má. Bố trí 300×220.
- **Hướng in:** PLA+ máng/pocket nằm phẳng mặt bóng lên; PETG gá servo/cữ nằm phẳng;
  ngón đầu TPU in phẳng; không support trong lòng máng/pocket.
- **Quy trình:** chạy state machine thật: S1 tới cữ → chờ 150–250 ms → A mở/B đóng
  nạp 1 → A đóng → dwell → B mở xả → B đóng; servo lái máng tỳ cữ cùng một chiều quay;
  xả 100 bóng đếm đúng-1/0/2/sai màu, mỗi đích R1/R2/R3 30 lượt;
  đo lặp góc cữ 10 lần/index; đo tốc độ bóng ra máng; thử SG90 thay S3 lặp lại 30 lượt.
- **PASS:** xả đúng-1 **≥98/100**, mỗi đích ≥29/30, **0 lần xả 0/2/sai màu**;
  lặp góc cữ max–min ≤0,5° mỗi index; rơ cam–ngón ≤0,2 tại đầu ngón;
  bóng ra không văng khỏi máng (lưỡi mềm/phanh đạt); SG90 dự phòng vẫn xả đúng-1
  ≥29/30 nếu phải thay MG90S.
- **FAIL:** xả 0/2, sai màu, lặp góc >0,5° → quay lại C5/C3 sửa cổng/cữ/gá,
  không in toàn xe. Ngưỡng ≥95/100 chỉ là sàn thi thử G4, không phải PASS coupon C8.
- **Số đo ghi:** bảng đếm 100 lượt theo đích, góc cữ 10 lần/index, dwell/state timing,
  dòng S1/S3, video xả chậm 1 chu trình + video 10 lượt liên tục.

## 3. Bench sau coupon (ngưỡng PASS nguyên mẫu)

Chỉ chạy khi coupon cụm tương ứng PASS. Mọi bench ghi raw như mục 0.

| Bench | Ngưỡng PASS | Ghi chú harmonize |
|---|---|---|
| Caster/cân 4 điểm | Xe rỗng caster **28–30%** (nhắm 28,6–29,2%); ghi riêng đủ 8 bóng (ước 30,3–32%); quét 360° không chạm; quay 360° ≤6 s 10/10; qua seam 2 mm 10/10; gầm sau lún thảm 2 mm ≥3–4 mm | 28–32% chỉ là dải khảo sát coupon, không phải PASS nguyên mẫu |
| Lái TT 1:90 Ø65 | 2 m EVA trung vị ≥0,30 m/s, thấp nhất ≥0,27; lệch <100 mm/2 m; lực kéo ổn định ≤1,5 N (>2,2 FAIL sửa caster); cặp TT lệch rpm <3%; ramp 0,3–0,4 m/s² | 90 rpm → 0,306 m/s; không dùng số 200 rpm cho 1:90 |
| M3/thu bóng | Băng 30 lượt mọi lượt ≥0,20, trung vị ≥0,22 m/s (v = 0,00288×rpm, cần ≥69,4/76,4 rpm tải); thu 100 bóng ≥95, mục tiêu ≥98, 0 kẹt phải can thiệp; tiếp cận cụm bóng 25–30 mm/s | Đai 512/C220, tăng tốc 48:20, jack 16:32 mặt roller 1,309× |
| FIFO/xả | 30 lượt 8 bóng đúng thứ tự; xả 100 ≥98 đúng một, mỗi đích 30 ≥29, 0 xả 0/2/sai màu | Một màu một lượt FIFO |
| Cờ | 30 lượt ≥27, mục tiêu ≥29; kẹp cách đầu cột 55–60, float ±8–10, hạ cắm sâu 35–40 trong lỗ sâu 45 mới nhả; đứng sau rút tay, lệch ≤±15 mm; sai số định vị ±10 vẫn cắm được | Không nhả ở vị trí nâng; đo cột/lỗ sân thật |
| Leo Đất | 30 chu trình không rơi, tụt ≤2 mm, giữ 60 s, mất điện giữ tải, leo giữ ≥5 s khi thi thử; Nước/traverse khóa firmware + viewer + chốt cơ khí | Đất 430 BLOCKED tới khi BTC/sân định nghĩa |
| Điện ThingBot trực tiếp | Tuần tự 2,0–3,5 A, đỉnh kiểm soát 4–6 A, cấm kẹt đồng loạt >8 A; 3 trận 2,5 phút 0 reset/rớt PS2; mất gói >150 ms dừng latch; ARM neutral ≥300 ms + Start; không tự chạy lại; pin cặp chênh <0,02 V, dừng pack <6,4–6,6 V có tải; ramp TT 200–300 ms, interlock pha | Không UBEC/driver; giới hạn dòng rail ThingBot chưa công bố — bench mới chốt |
| Mass/CG/bao | Mass cân thật ≤2.375 g; CG cao ~120 mm; bao gập 290×454×289 đo thước ở pose gập gồm dây/horn/kẹp pin, không tính cờ; mở một chiều ≤500, chiều còn lại ≤300, cao mở ≤850 | Mass tích hợp dự báo 2.449–2.490 g FAIL — cần giảm thêm 74–115 g không cắt gối/tensioner/cữ/pawl/pad/collar, hoặc Liêm duyệt trần mới |
| Thi thử G4 | 20 trận/chu trình ≥18 không DNF; thu/xả ≥95/100; cờ ≥9/10; cắt thu 2:10, về xà 2:30 | Chỉ sau G3 nguyên mẫu đạt mass/CG/caster/bao |

## 4. Cổng mở in toàn xe

Sửa P0 CAD + giảm mass về ≤2.375 g trong CAD/BOM-diff + định nghĩa Đất/xà + đo kit G0
→ C0–C3 PASS → sửa FIFO/cờ/mass → C4–C8 PASS → mới phát hành mặt in toàn xe F1–F11
(10–11 mặt, vùng 330, xem `docs/KIEM-DOC-LAP-IN350-COMMIT.md` mục 4).
Cân từng mặt in, dừng phát hành mặt tiếp theo nếu dự báo mass xe >2.375 g.
Chỉ khi **4/4 cổng vật lí PASS thật** (caster/FIFO/jack/điện) mới xét nguyên mẫu
nhân bản/hợp lệ thi. Chưa PASS thì giữ nhãn PARTIAL/DRAFT, SIM_UNCALIBRATED.

## 5. Mẫu phiếu ghi 1 coupon (copy cho từng lần in/retest)

```text
Coupon: C_  Lần: _  Ngày: ____  Người làm: ____  Người kiểm độc lập: ____
Revision CAD: ____  Hash STL: ____  Máy in: ____  Vật liệu/cuộn: ____
Cài đặt: lớp __ thành __ infill __% nhiệt __/__ tốc độ __ brim __ hướng in __
Bố trí mặt (mm): ____  Slicer: __ g / __ h   Cân thật: __ g   In thật: __ h
Dụng cụ đo: caliper ____ cân ____ đồng hồ dòng ____ thước ____
Số đo raw (3 lần/mục): ________________________________________________
Ảnh: ____  Video: ____  Log: ____   (đường dẫn theo CHECKLIST-EVIDENCE)
Lỗi quan sát: __________________________________________________________
Verdict: PASS / FAIL / BLOCKED   Lý do: ________________________________
Sửa CAD tiếp theo: __________________  Retest coupon/lần: ____
```
