# Robot thật ThingBot HG-1 — gói làm việc trên thingbot-v22

Trạng thái 28/12/2026: PARTIAL/DRAFT, SIM_UNCALIBRATED. Chưa nguyên mẫu, chưa coupon/bench/cân thật, chưa hợp lệ thi.
Repo v22 HEAD kiểm 06:22 28/12: ee02dca (18 commit), gốc STUDIO_V22/public/src/tests — phần mềm/mô phỏng, chưa STL/STEP/BOM gốc robot thật.
Bản số hiện hành: P17-F TT1-90, 420 chi tiết (model sửa gầm/caster r6: 426 chi tiết), bao gập 290×454×289 mm, mass ước 2.434,43 g (FAIL trần nội bộ 2.400 g, mục tiêu ≤2.375 g); mass tích hợp sau sửa cụm dự báo 2.449–2.490 g; vòng giảm mass 124 g (không cắt chốt chịu lực) đưa dự báo xuống 2.325–2.366 g, điểm quy hoạch ≈2.360 g ≤2.375 g trên giấy, chờ cổng cân (xem `docs/GIAM-MASS-28-12.md`). Caster ~29,24% trên số, PASS nguyên mẫu 28–30% cân 4 điểm.
Cấu hình: 2 bánh vàng Ø65 + 2 caster mini trước, M1-M4 TT 1:90 trục đơn kim loại, S1/S4/S5 MG996R 180°, S2/S3 SG90 180° (luật RE02 chỉ cho SG90 hoặc MG996R, không dùng MG90S), ThingBot trực tiếp, không UBEC/driver, chỉ leo Đất, khóa Nước.
Liêm duyệt thực hiện quy trình 06:49 28/12/2026: đưa Drive trước rồi push GitHub ltliem89/thingbot-v22 thư mục robot-that/. Chưa mua, chưa in thật khi chưa có máy/kit.

**Sửa theo luật 28/12/2026:** S2/S3 đổi MG90S sang SG90 (RE02). Cột cờ 120–150 mm, không phải 300 mm (B.2.3.3). "Đất 430" là chiều dài đoạn xà, không phải độ cao (B.2.2.4). Các số mass, mô-men và góc cắm cờ tính theo MG90S hoặc cột 300 mm trong `docs/` phải tính lại.

## File dùng được ngay
- `docs/CHUAN-KHOP-KET-NOI-LAP-RAP.md` — chuẩn khớp âm dương/chốt/vít/insert/đai ốc kẹp, bảng khớp toàn xe, thứ tự lắp/tháo sửa.
- `coupon/khop-coupon/` — STL/STEP coupon khớp C0+/C7 + script sinh.
- `coupon/BENCH-COUPON.md` — coupon C0–C8 bàn in 350/vùng 330: từng cụm kích thước, vật liệu, hướng in, quy trình, PASS/FAIL/STOP, số đo ghi + bench nguyên mẫu + mẫu phiếu coupon.
- `bom/BOM-MUA-VN.md` — BOM mua VN theo cổng: TT 1:90, MG996R 180°, SG90 180°, caster, puly/đai GT2, vòng bi 625ZZ/626ZZ, nhựa/nhôm/trục/tấm, thiết bị kiểm; giá đã thấy vs `CHƯA GIÁ`, checklist hỏi shop.
- `evidence/CHECKLIST-EVIDENCE.md` — checklist evidence ảnh/video/log/cân theo cổng G0–G4 và coupon C0–C8, quy tắc đặt tên/một bản hiện hành, mẫu `can.csv`.
- `docs/` — thẩm định chốt nối/in 350, sửa từng cụm (gầm/caster, thu-xả FIFO, cờ/leo, điện/mass/CG), kiểm độc lập, kế hoạch cổng, đối chiếu thingbot-v22.
