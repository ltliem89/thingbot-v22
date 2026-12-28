# Tổng hợp sửa robot thật 28/12/2026

> **Đính chính theo luật, 28/12/2026.** Nội dung bên dưới giữ nguyên để làm hồ sơ.
> S2/S3 dùng SG90, không dùng MG90S (RE02). "Đất 430" là chiều dài đoạn xà, không phải độ cao, nên không có chuyện thiếu 176 mm (B.2.2.4).

Trạng thái: PARTIAL/DRAFT, SIM_UNCALIBRATED. Liêm duyệt thực hiện quy trình 06:49 28/12/2026: Drive trước, push GitHub robot-that/ sau. Chưa mua/in thật.

## Đã sửa đặc tả/model
- Gầm/caster: model_p17f.json r6, 426 chi tiết; gối 1x625 boss11, coupling jaw TPU, bracket caster liền tam giác 4xM4, stack cao độ thống nhất, caster danh định 29,16% rỗng/29,42% 8 bóng. SUA-GAM-CASTER.md
- Thu-xả: tensioner 4 đai, roller trục L186 tới 32T+gối ngoài, jack 2 gối, stripper khe32, FIFO lòng44/dốc3/nắp khe4,5/flap bóng9, ngón40/cữ S1 lặp <=0,5°. SUA-THU-XA-FIFO.md
- Cờ/leo: kẹp cách đầu cột55-60/float, hạ cắm cữ sâu mới nhả, tời tang r13 trục D6/626ZZ, 2 pawl lệch nửa bước tụt~1,15mm, cột POM khe0,15/overlap>=100/collar. SUA-CO-LEO.md
- Điện/mass: gá servo hai má, máng dây liên tục R30, pin gom gần mạch, interlock 6 pha. SUA-DIEN-MASS-CG.md
- Kiểm/in: coupon C0-C8 bàn350 vùng330, mặt F1-F11, checklist22, commit chờ duyệt. KIEM-DOC-LAP-IN350-COMMIT.md

## Mass tích hợp — CHƯA ĐẠT
Vai điện/mass riêng đạt 2.346g/CGy118,32/caster29,21% trên mô hình phân bổ.
Cộng sửa cơ khí thật: gầm -10,6g, thu-xả +42g, cờ/leo +72..113g.
Dự báo tích hợp khoảng 2.449..2.490g nếu cộng độc lập, FAIL <=2.375g.
Vòng giảm mass 28/12 (GIAM-MASS-28-12.md): sổ khử trùng lặp điểm quy hoạch ≈2.484g; gói giảm 124g không cắt gối/tensioner/cữ/pawl/pad/collar/gá đưa dự báo 2.325–2.366g, ≈2.360g tại điểm quy hoạch ≤2.375g trên giấy. CGy 119,6–120,8mm nếu trần y đạt; caster rỗng ≈28,2% trim pin 28,55%, bóng ≥15g cần cân G0/chốt tâm chứa bóng. Chưa khóa CAD/in toàn xe tới cổng cân/coupon.

## BLOCKED
Đất430 định nghĩa, MG90S BTC, rail ThingBot, dây MG996R/TT bench, trail/pitch caster, cân 4 điểm, coupon C0-C8, STL/slice thật.

## Commit
Repo ltliem89/thingbot-v22, thư mục robot-that/, nhánh main.
Message: docs(robot-that): add P17-F joint-fix specs, mass reduction, coupon and print-350 plan
Drive trước GitHub sau theo quy tắc đã chốt.
