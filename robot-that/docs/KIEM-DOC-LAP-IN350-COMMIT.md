# Kiểm độc lập Vai 5 — in 350, coupon C0–C8, BOM, commit robot-that

> **Đính chính theo luật, 28/12/2026.** Nội dung bên dưới giữ nguyên để làm hồ sơ.
> S2/S3 dùng SG90, không dùng MG90S (RE02). Cột cờ phải dài 120–150 mm, không phải 300 mm (B.2.3.3). "Đất 430" là chiều dài đoạn xà, không phải độ cao, nên không có chuyện thiếu 176 mm (B.2.2.4).

Ngày kiểm: 28/12/2026. Trạng thái: PARTIAL/DRAFT, SIM_UNCALIBRATED.
Phạm vi Vai 5: kiểm độc lập + lập kế hoạch coupon/mặt in + đề xuất cập nhật BOM/BENCH + chuẩn bị nội dung commit.
Không push, không mua, không in. Không ghi đè `bom/BOM-MUA-VN.md` và `coupon/BENCH-COUPON.md` (vai khác có thể đang sửa) — mọi cập nhật ở mục 6–7 là **đề xuất chờ Mỹ/Liêm chốt rồi mới áp vào file gốc**.

## 0. Kết luận độc lập

**Chưa mở in toàn xe, chưa mở mua số lượng, chưa push.** Lý do cứng:

1. Staging `robot-that/` chỉ có 7 file Markdown (121 dòng) + 2 thư mục rỗng `bench/`, `evidence/`. **Không có STL/STEP/3MF, không có file slice, không có CAD đã sửa P0.** Mọi số nhựa/giờ in dưới đây là ước tính quy hoạch, chưa phải số slicer — phải slice thật mới chốt được.
2. Evidence vật lí 0/4 PASS (caster/FIFO/jack/điện đều BLOCKED), mass ước 2.434,43 g FAIL trần nội bộ 2.400 g và mục tiêu ≤2.375 g (cần giảm ≥59,43 g, làm tròn ≥60 g).
3. 7 lỗi P0 trong `THAM-DINH-CHOT-NOI-VA-IN-350.md` chưa có bằng chứng đã sửa trong CAD (gối bánh chồng thể tích, caster stack 34/35/38, đường bóng/FIFO, cờ, leo/pawl, điện, định nghĩa Đất 430).
4. MG90S thay SG90 chờ BTC; giới hạn dòng ThingBot chưa công bố; định nghĩa Đất/xà chưa đo sân.

Được phép chuẩn bị ngay (không cần chờ): coupon C0–C3 sau khi CAD cụm tương ứng sửa xong, phiếu đo kit G0, và nội dung commit ở mục 8 chờ Liêm duyệt.

## 1. Đã đọc / đối chiếu

Staging toàn bộ: `README.md`, `docs/KE-HOACH-CONG.md`, `docs/DOI-CHIEU-THINGBOT-V22.md`, `docs/PHUONG-AN-CAI-TIEN-THUC-TE.md`, `docs/THAM-DINH-CHOT-NOI-VA-IN-350.md`, `bom/BOM-MUA-VN.md`, `coupon/BENCH-COUPON.md`; `bench/` và `evidence/` rỗng. Trong lúc kiểm, Vai 3 thêm `docs/SUA-CO-LEO.md` — đã đọc bổ sung: trục tời D6 + 2×626ZZ, tang r13, 2 pawl lệch nửa bước tụt ước ~1,15 mm, pad POM khe 0,15, và **cụm cờ/leo sửa cộng net +72–113 g**, nên tổng giảm cần để chạm ≤2.375 g là **131–172 g** (không chỉ 60 g) nếu số cộng này chưa nằm trong 420 chi tiết P17-F — phải BOM-diff khi sửa CAD để không cộng trùng.
Đối chiếu số gốc P17-F: `model_p17f.json` (420 chi tiết, tổng mass tính lại = 2.434,43 g khớp), `KIEM-DINH-P17F.json` (bao 290×454×289, caster, đai 512/C220, jack 16:32, stripper 32, FIFO lane 43).

### 1.1 Mâu thuẫn / điểm phải chốt trước khi áp vào file gốc

| # | Mâu thuẫn | Đề xuất Vai 5 |
|---|---|---|
| 1 | HEAD v22: README ghi `ee02dca` (06:22 28/12, 18 commit), DOI-CHIEU ghi `40c95e4…` (27/12) | Cập nhật DOI-CHIEU theo HEAD mới nhất khi commit; ghi rõ ngày kiểm, không để 2 HEAD cùng tồn tại |
| 2 | Caster: KE-HOACH-CONG G3 và PHUONG-AN ghi 28–30%; BENCH-COUPON ghi cân 4 điểm 28–32% rỗng | Chốt: **PASS nguyên mẫu 28–30%**; 28–32% chỉ là dải khảo sát coupon, không phải PASS. Với 8 bóng ước 30,3–32% phải ghi riêng, không trộn với xe rỗng |
| 3 | Xả bóng: KE-HOACH-CONG G2 ghi đúng-1 ≥95/100; BENCH-COUPON ghi ≥98/100, mỗi đích 30 lượt ≥29 | Lấy ngưỡng chặt hơn của BENCH (≥98) làm PASS, ≥95 là mức sàn thi thử G4; sửa KE-HOACH-CONG cho khớp |
| 4 | Giảm mass: KIEM-DINH ghi giảm ≥55 g (về ≤2.380); staging ghi ≥60 g về ≤2.375 | Giữ ≥60 g / ≤2.375 g (chặt hơn, có dự trữ cân thật); ghi rõ đây là trần nội bộ, luật không giới hạn khối lượng nếu không hư sân |
| 5 | FIFO lòng: model P17-F lane 43 mm; phương án sửa 43,5–44,5 mm, thẩm định chốt 44,0/dốc 3° | Coupon C5 thử 43,5 / 44,0 / 44,5, chốt theo bóng thật lớn nhất +3 mm; CAD toàn xe chỉ dùng 1 số đã qua coupon |
| 6 | Stripper khe 32 mm (KIEM-DINH) vs ngón 44/45 cọ → sửa ngón 40 (thẩm định) | Phân biệt: khe stripper 32 ≠ chiều dài ngón 40; ghi cả hai trong bản vẽ C4, tránh sửa nhầm |
| 7 | Nhựa/giờ coupon staging: 180–300 g / 8–14 h | Ước độc lập mục 3: 195–308 g / 12,5–21 h ở lớp 0,20 mm PETG thường. 8–14 h chỉ khả thi máy nhanh/lớp 0,28/gộp mặt — ghi điều kiện, đừng dùng làm cam kết lịch |
| 8 | Mua nhựa staging: PETG 1 kg + PLA+ 0,5 + TPU 0,25 | Thiếu dự trữ: tổng tiêu thụ ước 0,98–1,28 kg, PETG ~80% ≈ 0,80–1,02 kg chưa kể in hỏng. Đề xuất PETG 2 kg (hoặc 1 kg + mốc đặt bổ sung khi còn <400 g), PLA+ 0,5, TPU 0,25 |
| 9 | BOM tổng 2,5–3,1 triệu | Đó là lõi điện tử/cơ cấu; **chưa gồm** nhựa in, nhôm/trục/đai/puly/vít/insert, sạc 18650, ship. Không trình bày như tổng dự án |
| 10 | Đất 430 BLOCKED, nâng tối đa ~254 mm | Không khóa cột leo/tang trước khi BTC/sân xác nhận định nghĩa; C6 chỉ thử tời/pawl, không chốt chiều dài cột |

Số kiểm lại khớp: đai v = 0,00288 × rpm M3 → 69,4 rpm cho 0,20 m/s, 76,4 rpm cho 0,22 m/s; bánh Ø65 ở 90 rpm = 0,306 m/s, 110,7 rpm = 0,377 m/s; BOM 2,0–2,4 + dự phòng 0,55–0,72 = 2,55–3,12 ≈ 2,5–3,1 triệu (làm tròn chấp nhận được).

## 2. Quy tắc bàn 350 / vùng 330

- Bàn tối đa 350×350 mm; **vùng bố trí dùng 330×330 mm**, chừa ≥10 mm mỗi phía cho brim/skirt/kẹp bàn. Khe giữa chi tiết ≥4 mm, brim 5–8 mm chỉ cho chi tiết cao/hẹp, không brim cho tấm phẳng lớn (cong vênh + khó gỡ).
- Cao in nằm phẳng ưu tiên <70 mm; chi tiết dài nhất in được trong vùng 330 là 330 mm — mọi chi tiết >330 phải tách nối (FIFO tâm tuyến 337 mm bắt buộc tách 2 đoạn + mối nối thử ở C7) hoặc tự chế ngoài (cột nhôm 360/340, cột cờ 300, tay 230, trục D5, đai GT2 — không in).
- Một mặt in một vật liệu (trừ máy đa vật liệu đã hiệu chuẩn ở C0). PETG ~80% (khung/gá chịu lực), PLA+ (FIFO/cam/vỏ/khay — cứng, ít co), TPU 95A (cánh/đệm). Không in: nhôm, trục D5/D4, đai/puly GT2, vòng bi 625, horn spline, pawl thép, PET lược/nắp.
- Cài đặt khởi điểm chờ C0 chốt: lớp 0,20 mm (0,28 cho tấm lớn không cần chi tiết), thành 3 lớp vùng chịu lực / 2 lớp vỏ, infill 15–25% vùng nhẹ, 40–60% gá caster/TT/servo/tời, top/bottom ≥4 lớp. Dung sai khởi điểm: M3 qua Ø3,4; insert M3 lỗ Ø4,0–4,2 boss ≥Ø7,5; pocket 625 Ø16,10–16,25 + nắp giữ; bạc D5 Ø5,10–5,20; hub TT D5,55 × phẳng 3,85; ngàm PETG khe 0,25/bên. **Bù co ngót theo C0 từng cuộn nhựa, không dùng số của máy khác.**
- Mỗi mặt in ghi: revision CAD + hash STL, vật liệu/cuộn, cài đặt, khối lượng slicer, khối lượng cân thật, thời gian thật, ảnh mặt in. Lệch cân thật vs slicer >10% thì dừng kiểm tra infill/thành trước mặt tiếp theo.

## 3. Coupon C0–C8 (in theo đợt, FAIL dừng cụm)

Đợt 1: C0→C1→C2→C3 (sau sửa CAD cụm). Đợt 2: C4→C5→C6→C7→C8 (sau sửa FIFO/cờ/mass). Không in cả 9 coupon một lượt.

| Coupon | Nội dung thử | Bố trí trong 330×330 | Vật liệu | Nhựa ước | Giờ ước | PASS / STOP |
|---|---|---|---|---:|---:|---|
| C0 Hiệu chuẩn | Thước co 100×100, thang lỗ Ø3,2–3,6, boss insert Ø7,5/8,5 × lỗ 4,0/4,1/4,2, pocket 625 Ø16,00–16,30 bước 0,05, bạc D5 Ø5,05–5,25, ngàm khe 0,15/0,25/0,35, cầu/overhang, thành 1,5/2/3 | PETG 220×160 + PLA+ 160×120 (2 mặt riêng) | PETG + PLA+ | 30–45 g | 1,5–2,5 | Đo 3 lần ghi số; chốt bù co + dung sai từng vật liệu. Sai >0,3 mm/100 mm → hiệu chuẩn lại máy, STOP các coupon sau |
| C1 Caster | Gá caster 1 bên đúng tỉ lệ thật, pitch lỗ đế 37×32, shim 0,5/1,0, vòng quét trail | 180×140 | PETG | 20–30 g | 1,0–2,0 | Pitch khớp caster thật, quét 360° không chạm, stack cao độ chốt 1 số (hết 34/35/38). Sai pitch → STOP cụm caster |
| C2 TT hub/gối | Hub trục đơn D5,4 phẳng 3,7, boss 625 (1×625 boss 10–12 hoặc 2×625 vỏ ≥16), coupling mềm/trượt | 160×120, hub in đứng + nằm để so | PETG | 15–25 g | 1,0–1,5 | Hub không nứt khi siết, trục quay trơn, không chồng thể tích hub/boss/vòng bi. Kẹt/rơ >0,3 mm → sửa CAD |
| C3 Servo | Gá tai MG996R, MG90S và SG90 dự phòng, horn sweep, giới hạn góc cách cữ 5–10° | 180×130 | PETG/PLA+ | 10–18 g | 0,75–1,25 | Tai gá khớp cả MG90S lẫn SG90 (phòng BTC không duyệt MG90S), horn không quét trúng khay/dây |
| C4 Jack/stripper | Đoạn jack 16:32, roller Ø60 đoạn ngắn, stripper khe 32, ngón 40, tensioner ±3 khóa cứng | 260×180 | PETG + TPU đệm | 25–40 g | 1,5–2,5 | Bóng Ø40 qua không nêm, mặt roller 1,309× băng, đồng trục ≤0,3 mm. Nêm bóng → STOP đường bóng |
| C5 FIFO | Đoạn thẳng + cua U lòng 43,5/44,0/44,5, dốc 2,5/3/3,5°, nắp khe trên bóng 4–5, flap chặn bóng 9, sức chứa 7+1 | 320×200 (đoạn thử, không phải toàn kênh 337) | PLA+ | 35–55 g | 2,5–4,0 | 30 lượt 8 bóng đúng thứ tự, tự cấp không đẩy, bóng 9 không ép kênh. Kẹt/bypass → sửa trước C8 |
| C6 Tời/pawl | Tang r13 và r15, ratchet 24T, pawl thép ăn ≥2,5, 2 pawl lệch nửa bước, neo cáp | 200×160 | PETG (pawl thép thật) | 20–32 g | 1,5–2,5 | Tụt ≤2 mm (mục tiêu ≤1,31), giữ tải mất điện, neo cáp ≥40 N. Tụt >2 → STOP leo, không khóa cột |
| C7 Ngàm/nối | Ngàm PETG, nối mica/PET, mối nối tách FIFO, chốt cột chồng ≥100, pad POM khe 0,15 | 200×140 | PETG + mica/PET thật | 10–18 g | 0,75–1,25 | Ngàm đóng/mở 50 lần không nứt, mối nối FIFO bóng qua không gờ >0,5 mm |
| C8 Cụm nhỏ | Escapement A/B + máng + pocket xả, state machine S1/S3, phanh máng 0,035–0,055 N·m | 300×220 | PLA+ + PETG | 30–45 g | 2,0–3,5 | Xả đúng 1 ≥98/100 trên cụm, 0 xả 0/2, lặp góc cữ ≤0,5°. FAIL → quay lại C5, không in toàn xe |

Tổng coupon ước độc lập: **195–308 g, 12,5–21 h** (chưa in hỏng). Đối chiếu staging 180–300 g / 8–14 h: khối lượng khớp, thời gian staging lạc quan — dùng dải độc lập để xếp lịch, chốt lại bằng slicer khi có STL.
Mỗi coupon ghi raw: revision/hash, số đo 3 lần, ảnh/video/log, verdict PASS/FAIL/BLOCKED, lỗi, sửa CAD, retest. Không có raw = chưa PASS.

## 4. Mặt in toàn xe 10–11 mặt (chỉ mở khi C0–C8 qua + giảm ≥60 g trong CAD)

| Mặt | Cụm | Vật liệu | Nhựa trên xe ước | Giờ ước | Lưu ý bố trí 330 |
|---|---|---|---:|---:|---|
| F1 | Sườn/rail/gusset trái-phải | PETG | 90–120 g | 3,5–5,0 | Sườn dài ~196, rail ~192 — nằm phẳng, khoét nhẹ không cắt đường lực caster/TT |
| F2 | Sàn/xà/gá caster/shim | PETG | 70–95 g | 3,0–4,5 | Gá caster liền khối + tam giác đỡ, 4×M4 through-bolt nyloc |
| F3 | Má intake/lưng băng | PETG | 70–100 g | 3,0–4,5 | Má dài 248 vừa vùng 330; giữ tensioner đai, trục roller tới bánh răng 32T |
| F4 | FIFO 2 đoạn + nắp/flap | PLA+ | 80–110 g | 3,5–5,0 | Tâm tuyến 337 >330: tách 2 đoạn, mối nối đã qua C7; lòng/dốc theo số chốt C5 |
| F5 | Máng/escapement/pocket | PLA+ | 55–80 g | 2,5–4,0 | Cữ index, lưỡi mềm giảm tốc; kiểm khe ngón 40/stripper 32 |
| F6 | Gá leo/tang/pawl seat | PETG | 60–85 g | 2,5–4,0 | Không gồm cột nhôm/pawl thép; tang r13 ưu tiên (dự trữ 1,57×) |
| F7 | Cụm cờ: kẹp/tay gá/cữ sâu | PETG | 35–55 g | 1,5–2,5 | Kẹp cách đầu cột ≥55–60, float ±8–10; cột cờ 300/tay 230 tự chế |
| F8 | Khay điện/máng dây/vỏ | PLA+/PETG | 55–80 g | 2,5–4,0 | Máng dây liên tục R30, pin gom gần mạch, gá S2 hai má |
| F9 | Hub/gá TT/servo nhỏ | PETG | 40–60 g | 2,0–3,0 | Theo dung sai chốt C2/C3; in kèm shim dự phòng |
| F10 | Cánh/đệm/lưỡi mềm | TPU 95A | 25–40 g | 1,5–2,5 | In chậm, không brim cứng; cánh bước 122 lược 13/khe 16 nếu theo v22 |
| F11 | Dự phòng hao mòn: ngón, stripper, shim, hub, flap | PETG/PLA+/TPU | 60–100 g | 3,0–5,0 | Không tính vào mass xe; chỉ in sau khi xe chạy, tránh dự phòng cho CAD chưa chốt |

Tổng F1–F10 trên xe ước **580–825 g** (dải rộng vì chưa slice; mục tiêu quy hoạch 650–750 g như staging). Tổng giờ F1–F11 ước **28–48 h**, khớp dải staging 30–45 h. Tổng tiêu thụ gồm coupon + F11 + purge/brim/in hỏng 8–12%: **~0,98–1,28 kg**. Cân từng mặt, dừng phát hành mặt tiếp theo nếu dự báo mass xe >2.375 g.
Thứ tự in: khung (F1–F2) → intake (F3) → FIFO/xả (F4–F5) → cờ (F7) → leo (F6) → điện/vỏ (F8) → hub/gá (F9) → TPU (F10) → dự phòng (F11).

## 5. Checklist kiểm độc lập (ký từng mục, ghi số đo thật)

### 5.1 Bao gập 290×454×289 và luật kích cỡ
- [ ] Rộng X = 290 mm ≤300 (dư 10), dài Z = 289 mm ≤300 (dư 11), cao Y = 454 mm ≤500 xuất phát (dư 46); đo bằng thước/caliper ở pose gập, không tính cờ, có tính dây/horn/kẹp pin nhô ra.
- [ ] Mở một chiều ≤500, chiều còn lại ≤300, cao mở ≤850; cơ cấu mở một chiều, không tự bung khi va chạm.
- [ ] Cờ gập không vượt bao; cột leo gập khóa cơ khí, không dựa servo giữ.
- [ ] Gầm sau lún thảm 2 mm còn ≥3–4 mm; caster quét 360° không chạm sườn/công tắc.

### 5.2 Hình học / khe
- [ ] FIFO lòng chốt từ C5 (43,5–44,5), dốc liên tục 2,5–3,5°, nắp khe trên bóng 4–5 mm (hết 0,675), sức chứa 7 FIFO + 1 pocket, bóng 9 bị flap chặn.
- [ ] Stripper khe 32, ngón 40, máng lòng 45, pocket xả đúng 1 bóng Ø40 mọi pha.
- [ ] Hub/boss/625 không chồng thể tích; caster stack 1 số duy nhất; bridge caster có tam giác đỡ, không công-xôn lơ lửng; sườn không cắt qua gối bánh.
- [ ] Kẹp cờ cách đầu cột ≥55–60, float ±8–10, đáy cột tới lỗ sàn, detent chạm thật.
- [ ] Chốt cột leo chồng ≥100, khe trượt pad POM 0,15/bên (hết 0,7), collar khóa, WP2 có trục nối tang D6 + gối ngoài.
- [ ] Gá S2 hai má, máng dây liên tục R30, dây servo không routed vượt chiều dài thật, pin gần mạch (harness không 600–800 mm).

### 5.3 Truyền động
- [ ] Lái: TT 1:90 cặp lệch rpm <3%, ramp 0,3–0,4 m/s², 2 m EVA trung vị ≥0,30 / thấp nhất ≥0,27 m/s, lệch <100 mm/2 m, lực kéo ≤1,5 N (>2,2 FAIL sửa caster).
- [ ] M3: đai 512/C220 (36T), tăng tốc 48:20, v = 0,00288×rpm; bench 30 lượt mọi lượt ≥0,20, trung vị ≥0,22 m/s; tensioner ±3 khóa cứng, đồng trục ≤0,3.
- [ ] Jack 16:32 mặt roller 1,309× băng, trục roller tới bánh răng 32T, jack đủ 2 gối; thu ≥95/100 (mục tiêu ≥98), 0 kẹt phải can thiệp.
- [ ] Tời 20:80 + cáp 2:1, tang r13 (dự trữ ~1,57×) ưu tiên hơn r15 (1,36×); pawl ăn ≥2,5, tụt ≤2 mm, 30 chu trình không rơi, giữ 60 s, mất điện giữ tải, neo cáp ≥40 N.
- [ ] Servo: S1/S4/S5 MG996R 180° lệnh ≤170°, S2/S3 MG90S lệnh ≤80° (SG90 dự phòng lắp được), cữ index lặp ≤0,5°, phanh máng 0,035–0,055 N·m.
- [ ] Điện: tuần tự 2,0–3,5 A, đỉnh kiểm soát 4–6 A, cấm kẹt đồng loạt >8 A; ARM neutral ≥300 ms + Start, mất gói >150 ms dừng latch, không tự chạy lại; 3 trận 2,5 phút 0 reset/rớt PS2; pin cặp chênh <0,02 V, dừng pack <6,4–6,6 V có tải.

### 5.4 Mass / CG / caster
- [ ] Cân từng món kit + từng mặt in; tổng dự báo ≤2.375 g trước khi in F4 trở đi; xe hoàn thiện cân thật ≤2.375 g. Lưu ý cụm cờ/leo sửa cộng net +72–113 g (Vai 3): phương án giảm tổng phải đạt 131–172 g sau BOM-diff, không cắt gá tời/pawl/pad/collar.
- [ ] CG cao ~120 mm (từ 144,6), giảm mass ưu tiên phần cao; không giảm gá caster/TT/servo/tời/cột.
- [ ] Cân 4 điểm xe rỗng caster 28–30% PASS (28–32% chỉ khảo sát); ghi riêng khi đủ 8 bóng; trail đo thật, chọn nấc trục theo trail, shim 0,5.
- [ ] Quay 360° ≤6 s 10/10, qua seam 2 mm 10/10.

### 5.5 Cổng tổng
- [ ] G0 phiếu đo kit/sân + ảnh; G1 C0–C8 raw đầy đủ; G2 bench đạt ngưỡng mục 5.3; G3 nguyên mẫu đạt 5.1/5.4; G4 thi thử 20 trận ≥18 không DNF, cắt thu 2:10 / về xà 2:30, leo Đất giữ ≥5 s, khóa Nước trong firmware + viewer + chốt cơ khí.
- [ ] Chỉ khi 4/4 cổng vật lí PASS thật mới xét nhân bản/hợp lệ thi. Chưa PASS thì mọi tài liệu giữ nhãn PARTIAL/DRAFT, SIM_UNCALIBRATED.

Người kiểm: __________  Ngày: ______  Revision CAD: __________  Verdict: PASS / FAIL / BLOCKED

## 6. Đề xuất cập nhật BOM-MUA-VN (chưa áp, chờ chốt)

Giữ nguyên bảng lõi hiện tại (ThingBot, PS2, 18650, TT 1:90 ×4+2, MG996R ×3+1, MG90S ×2 chờ BTC, SG90 dự phòng ×2, caster) và **thêm các dòng sau**, giá để `CHƯA GIÁ — khảo sát VN` thay vì đoán:

| Hạng mục thêm | Lắp | Dự phòng | Ghi chú |
|---|---:|---:|---|
| Nhựa PETG | 2 kg | — | Mục 1.1#8; PLA+ 0,5 kg, TPU 95A 0,25 kg |
| Nhôm hộp 15×15 L360 / 12×12 L340 / 10×10 L230, cột cờ 300 | 2/2/1/1 | +1 đoạn mỗi cỡ | Tự chế, không in; xác nhận độ dày thành 0,8–1,0 |
| Trục D5 L240/190/160/136, tie D4 L220, **trục tời D6 L~90 + 2×626ZZ** (Vai 3) | 1 bộ | +1 trục D5, +2 626ZZ | Kèm bạc/pad POM, collar nhôm, ratchet 24T nhôm Ø36 + 2 pawl thép |
| Đai GT2 512/220/190/106, puly 36T/20T, bánh răng jack 16:32 module 1 | 1 bộ | +1 đai 512 | Sửa BOM cũ 36:36 và 16:32 cho đúng; không đặt bánh răng M4/POM của v22 |
| Vòng bi 625ZZ | theo CAD chốt | +4 | Đếm lại sau sửa gối bánh, model hiện có nhiều vị trí 625 chồng chéo |
| Insert M3, vít M3/M4, nyloc M4, shim 0,5 | theo cụm | +20% | Through-bolt caster 4×M4 |
| PET tấm 160×67 / 176×88, mica tấm, roller mút Ø60 L156, pawl thép, cáp tời + ferrule | 1 bộ | +1 roller/pawl | PET lược/nắp không in |
| Sạc 18650, dây/đầu nối harness, công tắc | 1 bộ | — | Tách khỏi giá robot, ghi là phụ kiện |
| Bóng Ø40 đủ màu thử, thảm EVA thử, cân/caliper/đồng hồ dòng | bench | — | Thiết bị kiểm, **không tính vào mass/giá robot** |

Ghi chú tổng tiền đề xuất: “2,5–3,1 triệu là lõi điện tử/cơ cấu chưa ship/sạc/nhựa/nhôm/phụ kiện; tổng dự án chốt sau khi có giá các dòng thêm.” Không đặt MG90S số lượng, kit toàn bộ, hay bánh răng M4 trước xác nhận BTC/mã/coupon. Lấy danh mục kit ThingBot trước tránh mua trùng PS2/pin/TT/servo.

## 7. Đề xuất cập nhật BENCH-COUPON (chưa áp, chờ chốt)

1. Thêm bảng coupon C0–C8 chi tiết (mục 3) và quy tắc đợt 1/đợt 2, FAIL dừng cụm.
2. Harmonize ngưỡng: xả đúng-1 ≥98/100 (mỗi đích ≥29/30), thu ≥95/100 mục tiêu ≥98, cờ ≥27/30 mục tiêu ≥29, caster PASS nguyên mẫu 28–30% (khảo sát 28–32%), mass ≤2.375 g, CG ~120 mm.
3. Thêm điều kiện tiên quyết: sửa P0 CAD + đo kit G0 trước C1; định nghĩa Đất/xà trước khóa cột C6; MG90S/SG90 thử cả hai ở C3.
4. Thêm mẫu ghi raw bắt buộc: revision/hash STL, vật liệu/cuộn, cài đặt in, số đo 3 lần, ảnh/video/log, verdict, lỗi, sửa CAD, retest; thiếu raw = BLOCKED.
5. Ghi rõ bàn 350/vùng 330 thay khổ 256 cũ ở mọi bản sao (bản 27/12 còn ghi 256³ — đánh dấu obsolete, không dùng để bố trí mặt in).

## 8. Chuẩn bị commit thingbot-v22 thư mục `robot-that/` (chờ Liêm duyệt, chưa push)

### 8.1 Nội dung dự kiến đưa vào repo

```text
robot-that/
  README.md
  bom/BOM-MUA-VN.md
  coupon/BENCH-COUPON.md
  docs/DOI-CHIEU-THINGBOT-V22.md
  docs/KE-HOACH-CONG.md
  docs/KIEM-DOC-LAP-IN350-COMMIT.md   (file này)
  docs/PHUONG-AN-CAI-TIEN-THUC-TE.md
  docs/SUA-CO-LEO.md                  (Vai 3, thêm trong lúc kiểm)
  docs/THAM-DINH-CHOT-NOI-VA-IN-350.md
  bench/.gitkeep        (đề xuất, thư mục rỗng không commit được)
  evidence/.gitkeep     (đề xuất; raw lớn để Drive, repo chỉ giữ phiếu tóm tắt)
```

Không đưa vào commit: mật khẩu/token/khóa API, STL/STEP chưa qua coupon, file slice máy riêng, ảnh/video raw dung lượng lớn, bản sao khổ 256 cũ, số đo chưa có raw. Drive trước, GitHub sau: bản hiện hành lên đúng thư mục Drive dự án, Liêm xác nhận ổn định mới push — commit này là **nội dung chờ duyệt**, không phải xác nhận freeze/hợp lệ thi.

SHA256 staging lúc kiểm (7 file gốc, trước file này): README `612b20cc…`, BOM `99831afe…`, BENCH `15b3f6d5…`, DOI-CHIEU `afd1a4a8…`, KE-HOACH `e7654b4d…`, PHUONG-AN `4b207960…`, THAM-DINH `2d2e2b8f…`. Khi chốt commit phải tạo `MANIFEST-SHA256.txt` mới cho toàn bộ file đưa lên và kiểm lại sau push.

### 8.2 Commit message dự kiến

```text
docs(robot-that): add HG-1 real-build staging, print-350 coupon plan and independent check

PARTIAL/DRAFT, SIM_UNCALIBRATED. P17-F 420 parts, folded envelope
290x454x289 mm, mass estimate 2434.43 g (FAIL internal 2400 g cap,
target <=2375 g). Physical evidence 0/4 PASS; no print/buy/freeze.
Coupon C0-C8 on 350 mm bed / 330 mm layout zone, 10-11 print faces,
VN BOM proposal and gates G0-G4. MG90S legality and Dat definition
pending BTC/field measurement. Water climb locked, Dat only.
```

Nhánh đề xuất: `robot-that-hg1-staging-28-12` (không push thẳng main khi chưa duyệt). Sau khi Liêm duyệt: cập nhật HEAD v22 trong DOI-CHIEU, áp đề xuất mục 6–7 vào BOM/BENCH nếu được chốt, tạo manifest, commit, push, rồi báo lại commit hash + đường dẫn + phạm vi một bản hiện hành.

### 8.3 Việc chờ quyết định

1. Liêm duyệt nội dung commit + nhánh, hay chỉ lưu Drive trước.
2. Mỹ/Liêm chốt mâu thuẫn mục 1.1 (caster %, xả 95 hay 98, PETG 1 hay 2 kg) để áp vào BOM/BENCH/KE-HOACH.
3. BTC/sân: MG90S hợp lệ, định nghĩa Đất 430/xà, giới hạn dòng ThingBot.
4. CAD sửa P0 + STL để slice chốt nhựa/giờ thật thay ước tính mục 3–4.
