# Checklist evidence robot thật ThingBot HG-1 — ảnh / video / log / cân

Trạng thái 28/12/2026: PARTIAL/DRAFT, SIM_UNCALIBRATED, evidence vật lí **0/4 PASS**
(caster/FIFO/jack/điện đều BLOCKED). File này quy định bằng chứng tối thiểu để một
cổng/coupon được ghi PASS. **Không có raw = BLOCKED. Ảnh đẹp không thay số đo.
Số mô phỏng không thay số thật.** Coupon/bench: `coupon/BENCH-COUPON.md`;
mua/nhận hàng: `bom/BOM-MUA-VN.md`; cổng G0–G4: `docs/KE-HOACH-CONG.md`.

## 0. Quy tắc chung

- **Một bản hiện hành:** mỗi cổng/coupon có 1 thư mục evidence hiện hành; lần retest
  tạo thư mục lần mới, thư mục cũ giữ nguyên và đánh dấu `superseded` trong phiếu
  tóm tắt, không xóa raw cũ, không ghi đè ảnh/video/log.
- **Đặt tên:** `evidence/<cổng-hoặc-coupon>_<YYYY-MM-DD>_lan<N>/` chứa
  `phieu.md` (phiếu tóm tắt + verdict), `anh/`, `video/`, `log/`, `can.csv`.
  File: `<mục>_<nội-dung>_<số-thứ-tự>.<đuôi>`, ví dụ
  `C1_caster-pitch-caliper_01.jpg`, `C6_cat-dien-tut_01.mp4`, `dien_3-tran-dong.csv`.
  Raw dung lượng lớn để Drive đúng thư mục dự án, repo/gói staging chỉ giữ
  `phieu.md` + đường dẫn Drive + hash file; ghi rõ phạm vi một bản hiện hành.
- **Mọi phiếu ghi:** ngày/giờ, người làm, **người kiểm độc lập** (không tự duyệt
  việc của mình), revision CAD + hash STL, vật liệu/cuộn, cài đặt in, dụng cụ đo
  (caliper/cân/đồng hồ dòng/thước + độ chia), điều kiện thử (thảm EVA, pin, bóng),
  verdict **PASS / FAIL / BLOCKED** kèm ngưỡng đối chiếu, lỗi, sửa CAD, retest.
- **Ảnh đạt chuẩn:** rõ nét, có thước/caliper/cân trong khung khi là ảnh đo,
  chụp thẳng góc mặt đo (không xiên gây sai số), thấy nhãn mục/coupon,
  đủ 6 mặt khi là cụm lắp (trước/sau/trái/phải/trên/dưới) + ảnh chi tiết khe/mối nối.
  Không cắt mất số trên cân/caliper/đồng hồ.
- **Video đạt chuẩn:** quay liên tục không cắt đoạn quyết định (đếm lượt, cắt điện,
  xả bóng), thấy toàn cụm + tay người thao tác, có tiếng đếm/ghi chú hoặc bảng đếm
  đi kèm; video chậm chỉ bổ sung, không thay video tốc độ thật.
- **Log đạt chuẩn:** file gốc xuất từ thiết bị/firmware (CSV/TXT), kèm ghi chú
  cột/đơn vị/tần số lấy mẫu; không chỉ chụp màn hình số cuối. Log điện ghi dòng/áp
  theo thời gian; log điều khiển ghi trạng thái ARM/STOP_LATCH/pha interlock.
- **Cân đạt chuẩn:** cân 0,1 g, tare trước mỗi món, ảnh mặt cân từng món/mặt in,
  ghi vào `can.csv` (mẫu mục 4); lệch cân thật vs slicer >10% dừng kiểm tra.
- **Trung thực nhãn:** chưa đo ghi `CHƯA ĐO`, mô phỏng ghi `SIM_UNCALIBRATED`,
  chờ BTC/sân ghi `BLOCKED` kèm câu hỏi đã gửi/chưa gửi. Không ghi PASS dự kiến.

## 1. Evidence theo cổng G0–G4

### G0 — Đo kit / sân (tiên quyết trước C1)
- [ ] Ảnh + cân từng món nhận hàng: ThingBot, PS2+receiver, 18650 từng cell,
      TT 1:90 ×4+2, MG996R 180° ×3+1, MG90S ×2+2, SG90 ×2, bánh Ø65, caster.
- [ ] Đo kích thước thật: thân/trục/dẹt/nhô TT; thân/tai/dây từng servo
      (MG90S dây 25 cm; dây MG996R/TT đo thật); pitch lỗ đế/H/trail/r quét caster;
      hốc/mặt bích bánh Ø65; Ø từng bóng min/max; cột cờ/cờ cân + kích thước.
- [ ] Bench TT từng con: rpm không tải/có tải, dòng, mô-men; ghép cặp M1/M2 lệch <3%.
- [ ] Đo sân/BTC: núi/rãnh, lỗ cờ Ø/sâu (danh định Ø45 sâu 45), xà 650 tâm hay mặt trên,
      **định nghĩa Đất 430**, MG90S hợp lệ, giới hạn dòng rail ThingBot,
      thảm lún ~2 mm. Chưa có trả lời thì ghi BLOCKED + ngày gửi câu hỏi.
- [ ] Phiếu G0 verdict: đủ số để khóa CAD cụm nào / còn thiếu số nào.

### G1 — Coupon C0–C8 (mỗi coupon 1 thư mục/lần, theo BENCH-COUPON mục 2)
- [ ] C0: ảnh caliper thước 100 + từng nấc thang chọn, bảng bù co PETG/PLA+,
      cân mặt in vs slicer, cài đặt máy/cuộn.
- [ ] C1: pitch/H/trail/r quét caster đo thật, shim + bộ lỗ z chọn, ảnh quét 4 hướng,
      video quay 360°, võng bracket dưới ~3,5 N.
- [ ] C2: play đầu trục trước/sau tải 25 N ×20, ảnh mặt dẹt sau siết vít trí,
      rpm/dòng TT, hướng in hub thắng, pocket 625 rão hay không.
- [ ] C3: ảnh lắp MG996R/MG90S/SG90 cùng gá, shim SG90, quét horn trống +5 mm,
      lặp cữ 10 lần, chiều dài dây từng servo.
- [ ] C4: tâm đai sau căng + tần số gảy từng đai, khe stripper 32±0,4 ba điểm,
      võng roller dưới 20 N, video bóng Ø40/Ø41 qua stripper 30 lượt, trôi tâm tensioner.
- [ ] C5: lòng/dốc chốt 1 số, Ø bóng min/max, video 8 bóng tự cấp + bóng 9 bị chặn,
      khe nắp 4–5 ba điểm, số kẹt/30 lượt.
- [ ] C6: tải treo cân thật, tụt từng lần cắt điện, giữ 60 s, neo cáp ≥40 N,
      thời gian nâng/rpm/dòng M4, ảnh pawl ăn răng ≥2,5, video cắt điện giữ tải.
      Ghi rõ: PASS C6 ở 254 mm ≠ đạt Đất 430.
- [ ] C7: lực ngàm lần 1/25/50, gờ nối FIFO 3 điểm, lực trượt cột, overlap ≥100,
      ảnh mép mica/PET sau kẹp.
- [ ] C8: bảng đếm xả 100 lượt theo đích R1/R2/R3 (đúng-1/0/2/sai màu),
      lặp góc cữ 10 lần/index, video xả chậm 1 chu trình + 10 lượt liên tục,
      thử SG90 thay S3 30 lượt.
- [ ] Mỗi coupon: verdict + lỗi + sửa CAD + retest; FAIL dừng cụm, không in toàn xe.

### G2 — Bench cụm trên nguyên mẫu/bàn thử
- [ ] Lái: video 2 m EVA có vạch đo, thời gian từng lượt (trung vị ≥0,30,
      thấp nhất ≥0,27 m/s), lệch <100 mm/2 m, lực kéo ≤1,5 N, quay 360° ≤6 s 10/10,
      seam 2 mm 10/10.
- [ ] Thu: log rpm/dòng M3, v băng 30 lượt (mọi lượt ≥0,20, trung vị ≥0,22),
      đếm thu 100 bóng ≥95 (mục tiêu ≥98), 0 kẹt can thiệp, video thu cụm bóng
      tiếp cận 25–30 mm/s.
- [ ] FIFO/xả: 30 lượt 8 bóng đúng thứ tự, xả 100 ≥98 đúng một, mỗi đích ≥29/30,
      0 xả 0/2/sai màu — bảng đếm raw từng lượt, không chỉ tổng.
- [ ] Cờ: 30 lượt ≥27 (mục tiêu ≥29), độ sâu cắm 35–40, lệch ≤±15 mm,
      ảnh cờ đứng sau rút tay, thử sai số định vị ±10 mm float.
- [ ] Leo Đất: 30 chu trình, tụt ≤2 mm, giữ 60 s, mất điện giữ tải, video đủ chu trình;
      bằng chứng khóa Nước (firmware + viewer + chốt cơ khí).
- [ ] Điện: log dòng/áp 3 trận 2,5 phút (tuần tự 2,0–3,5 A, đỉnh 4–6 A, 0 reset/rớt PS2),
      mất gói >150 ms dừng latch, ARM neutral ≥300 ms + Start, không tự chạy lại,
      áp pin đầu/cuối trận, cặp cell chênh <0,02 V.

### G3 — Nguyên mẫu 1 xe
- [ ] Cân toàn xe ≤2.375 g (ảnh mặt cân + `can.csv` từng mặt in/món kit),
      CG cao ~120 mm (phương pháp đo nghiêng/treo + ảnh), |CGx| ≤3 mm.
- [ ] Cân 4 điểm: xe rỗng caster 28–30%, ghi riêng đủ 8 bóng; trail/shim/bộ lỗ z cuối;
      gầm sau lún thảm ≥3–4 mm, quét caster 360° không chạm.
- [ ] Bao gập 290×454×289 đo thước pose gập gồm dây/horn/kẹp pin (không tính cờ),
      ảnh 6 mặt pose gập + pose mở (mở một chiều ≤500, còn lại ≤300, cao ≤850).
- [ ] Máng dây R≥30 liên tục, nhãn dây hai đầu, pin gần mạch (dây nguồn ≤210 mm),
      gá servo hai má S1–S5, ảnh tháo servo/pin không tháo khung.
- [ ] Danh sách tồn đọng + điều kiện mở lại; chưa đạt mục nào ghi FAIL/BLOCKED rõ.

### G4 — Thi thử 20 trận
- [ ] Bảng 20 trận/chu trình: ≥18 không DNF, thu/xả ≥95/100, cờ ≥9/10,
      cắt thu 2:10 / về xà 2:30, leo Đất giữ ≥5 s; lỗi từng trận + nguyên nhân.
- [ ] Video ít nhất 3 trận đủ (2 vòng + cờ + leo Đất) không cắt đoạn quyết định,
      log điện/điều khiển kèm theo; ảnh sân/bố trí bóng/đích R1/R2/R3.
- [ ] Chỉ khi G0–G4 + 4/4 cổng vật lí PASS thật mới xét nhân bản/hợp lệ thi.

## 2. Checklist ảnh / video / log / cân cho 1 lần thử (tick trước khi ghi PASS)

```text
Mục thử: ______  Cổng/coupon: ____  Lần: __  Ngày/giờ: __________  Revision: ______
Người làm: __________  Người kiểm độc lập: __________
[ ] Ảnh đo có thước/caliper/cân/đồng hồ trong khung, thẳng góc, rõ số
[ ] Ảnh 6 mặt cụm lắp + chi tiết khe/mối nối/horn/pawl/caster quét
[ ] Video liên tục đoạn quyết định, tốc độ thật (+ chậm bổ sung nếu có)
[ ] Log gốc CSV/TXT + ghi chú cột/đơn vị, không chỉ ảnh màn hình
[ ] can.csv cập nhật + ảnh mặt cân từng món/mặt in liên quan
[ ] Bảng đếm raw từng lượt (thu/xả/cờ/leo) — không chỉ ghi tổng
[ ] Điều kiện thử: thảm __ pin __V bóng Ø__ nhiệt độ/phòng __
[ ] Ngưỡng PASS đối chiếu: __________________  Số đo đạt: __________________
[ ] Lỗi quan sát + ảnh/video lỗi: ________________________________________
Verdict: PASS / FAIL / BLOCKED   Sửa CAD: ____________  Retest lần: ____
Đường dẫn evidence hiện hành: ____________________________________________
```

## 3. Việc còn BLOCKED phải có evidence riêng khi mở lại

| Mục BLOCKED | Evidence mở lại tối thiểu |
|---|---|
| Định nghĩa Đất 430 / xà | Văn bản BTC hoặc đo sân có ảnh thước; hành trình leo tính lại |
| MG90S hợp lệ thi | Văn bản BTC; nếu không duyệt: evidence SG90 lắp gá + C8 xả ≥29/30 |
| Giới hạn dòng rail ThingBot | Tài liệu hãng/BTC + log bench điện đỉnh 4–6 A không reset |
| Trail/pitch/H caster | Phiếu C1 đo caster thật + cân 4 điểm trên EVA |
| Dây MG996R/TT | Đo chiều dài từng con ở G0/C3, routed ≤ dây thật gồm dự trữ |
| Mass tích hợp 2.449–2.490 g FAIL | BOM-diff giảm 74–115 g + cân từng mặt/món, tổng ≤2.375 g |
| STL/slice thật mặt F1–F11 | File slice + gram/giờ slicer từng mặt, cân thật sau in |

## 4. Mẫu `can.csv` (cân từng món / mặt in / toàn xe)

```csv
ngay,muc,loai,revision,slicer_g,can_that_g,chenh_pct,anh_can,nguoi_can,ghi_chu
2026-__-__,TT-M1,kit,,,,,anh/TT-M1_can_01.jpg,,
2026-__-__,F2-san-xa-ga-caster,mat-in,,__,__,__,anh/F2_can_01.jpg,,
2026-__-__,XE-RONG,toan-xe,,,__, ,anh/xe-rong_can_01.jpg,,caster-4-diem=__%
2026-__-__,XE-8-BONG,toan-xe,,,__, ,anh/xe-8bong_can_01.jpg,,caster-4-diem=__%
```

Quy tắc: chênh cân thật vs slicer >10% → dừng mặt tiếp theo kiểm infill/thành;
dự báo tổng >2.375 g → dừng phát hành mặt in tiếp theo; cân 4 điểm ghi cả
4 số raw từng bánh/caster, không chỉ ghi %.
