# Thẩm định chốt nối + kế hoạch in 350 mm — 28/12/2026

> **Đính chính theo luật, 28/12/2026.** Nội dung bên dưới giữ nguyên để làm hồ sơ.
> S2/S3 dùng SG90, không dùng MG90S (RE02). Cột cờ phải dài 120–150 mm, không phải 300 mm (B.2.3.3). "Đất 430" là chiều dài đoạn xà, không phải độ cao, nên không có chuyện thiếu 176 mm (B.2.2.4). Số mass, lòng gá, chiều dài dây và mô-men tính theo linh kiện cũ phải đo và tính lại.

Trạng thái: PARTIAL/DRAFT, SIM_UNCALIBRATED. Chưa in toàn xe, chưa push, chờ Liêm duyệt.
Bàn in tối đa 350 mm, vùng bố trí 330×330 mm chừa brim/khe.

## Kết luận
Kiến trúc đúng hướng nhưng chưa đạt in/lắp nguyên trạng. P17-F 420 chi tiết, bao 290×454×289, mass ước 2.434,43 g FAIL trần 2.400, mục tiêu ≤2.375 g. Evidence thật 0/4 PASS.

## Lỗi P0 phải sửa CAD trước coupon/toàn xe
1. Gối bánh: hub/boss/2×625 chồng thể tích, BR12 không vỏ; coupling siêu tĩnh. Sửa 1×625 boss dài10–12 hoặc 2×625 vỏ ≥16, coupling mềm/trượt.
2. Caster: stack 34/35/38 mâu thuẫn, bridge công-xôn đầu ngoài lơ lửng, sườn phải cắt qua gối bánh. Gộp bracket liền, tam giác đỡ, 4×M4 through-bolt nyloc, dời cửa công tắc.
3. Đường bóng: 4 đai không tensioner; trục roller không tới bánh răng 32T; jack một gối; FIFO sàn phẳng, lòng42,8, nắp khe0,675, chứa 9 bóng; ngón44/45 cọ. Sửa tensioner, trục/gối, FIFO44,0/dốc3°/nắp4–5/flap chặn bóng9, ngón40.
4. Cờ: kẹp tại đầu mút cột, đáy cột y=100 không tới lỗ sàn, firmware nhả ở65°, detent không chạm. Dời kẹp cách đầu ≥55–60, float±8–10, hạ cắm tới cữ mới nhả.
5. Leo: WP2 không trục nối tang; PAW2 không chạm ratchet, tụt2,62>2; chốt cột ăn2mm một thành; khe trượt0,7/bên cản nâng14–28N; tang r15 dự trữ1,36×. Sửa trục D6+gối ngoài, ratchet24T/thẳng hàng, pad POM khe0,15, chồng≥100, collar, tang r13.
6. Điện: S2 thiếu gá, máng dây đứt đoạn, dây MG90S25cm/S4 routed vượt, pin tách xa harness600–800mm, rail chưa bench. Gá hai má, mạng máng liên tục R30, gom pin gần mạch, interlock pha.
7. Định nghĩa Đất430 BLOCKED: nâng tối đa ~254mm; nếu Đất là cao độ điểm thấp nhất thì thiếu176mm, phải hỏi BTC/đo sân trước khóa cột.

## Số chính
- Caster trail10: 29,24% ước, cửa sổ CGz chỉ3,0mm; 8 bóng 30,3–32%. CG144,6, lật ngửa2,98m/s², ramp0,3–0,4 bắt buộc.
- TT lái cần ≥0,8kgf·cm tải; kịch bản110,7rpm PWM75 cho0,283m/s sát biên.
- Băng v=0,00288×rpm M3; ≥0,20 cần69,4rpm tải, ≥0,22 cần76,4. Jack mặt roller1,309×.
- S4 cần2,87/12kgf·cm dự trữ4,2×. M4 tangr15 cần0,551 dự trữ1,36×; r13 cần0,478 dự trữ1,57×.
- Điện tuần tự2,0–3,5A khả thi trên giấy; đỉnh4–6A chưa PASS.

## Kế hoạch in 350
Vùng330×330, khe≥4mm, cao in<70mm nằm phẳng. 10–11 mặt/xe: sườn/rail/gusset; sàn/xà/gá caster/shim; má intake/lưng băng; FIFO; máng/escapement; gá leo/tang/pawl; cờ; khay điện/máng dây/vỏ; hub/gá servo; TPU cánh/đệm; dự phòng hao mòn.
Vật liệu PETG~80%, PLA+ FIFO/cam/vỏ/khay, TPU95A cánh/đệm. Không in cột nhôm360/340, cột cờ300, trục D5, đai/puly GT2, 625, horn spline, pawl thép, PET lược/nắp.
Coupon C0 hiệu chuẩn→C1 caster→C2 TT hub/gối→C3 servo→C4 jack/stripper→C5 FIFO→C6 tời/pawl→C7 ngàm→C8 cụm nhỏ; FAIL dừng cụm. Qua coupon mới in khung→intake→FIFO/xả→cờ→leo→điện/vỏ.
Nhựa trên xe650–750g; coupon180–300g/8–14h; toàn xe800–950g tiêu thụ/30–45h; dự phòng60–100g/3–5h. Mua PETG1kg+PLA+0,5kg+TPU0,25kg.
Dung sai khởi điểm: M3 quaØ3,4, insertM3 lỗØ4,0–4,2 boss≥Ø7,5, pocket625 Ø16,10–16,25+nắp, bạc D5 Ø5,10–5,20, hub TT D5,55×phẳng3,85, ngàm PETG khe0,25/bên. Bù co ngót C0 bắt buộc.
Chi tiết dài tự chế: nhôm15×15 L360×2, 12×12 L340×2, cột cờ300, tay230, trục D5 240/190/160/136, tie D4 220, đai512/220/190/106, cáp tời, PET160×67/176×88, roller mútØ60 L156.

## Cổng mở in
Sửa P0 CAD + giảm≥60g + định nghĩa Đất/xà + đo kit → C0–C3 → sửa FIFO/cờ/mass → C4–C8 → phát hành mặt in toàn xe. Cân từng mặt, dừng nếu dự báo >2.375g.
