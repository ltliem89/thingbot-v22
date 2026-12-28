# Đặt bóng lên núi thật
**Thử xe đứng yên trước.** Cả ba rãnh đều tới được. R1 cần căn d rất sát. R2 nên dừng sau bốn quả. R3 triển vọng nhất cho sáu quả, nhưng chưa đủ tin để cam kết. Không có bước xoay nào trong 5°, 8°, 12° giữ tốt cả sáu lượt.
## Một bóng, rãnh trống
Điểm tốt trong lưới đã thử, không khẳng định tối ưu liên tục. [GIẢ ĐỊNH] Dùng được nếu ≥80% ở từng mm và không vướng. Bảng dùng bước 0,5 ms, 101 bộ điều kiện.
|Rãnh|Góc|d chọn (mm)|Dải d (mm)|Giữ tại điểm chọn|
|---|---:|---:|---:|---:|
|R1|62°|6|6–9|94/101 = 93,1%|
|R2|34°|26|14–42|101/101|
|R3|22°|12|0–23|101/101|
R2 có nhiều điểm đồng hạng, chọn gần giữa dải. R3 cũng đạt 101/101 tại d 13 và 14. Ngưỡng 80% chỉ để so sánh, không phải luật.
Quét 0–80° bước 2°, d 0–100 bước 5 mm, 21 bộ/điểm. Tinh chỉnh ±1°, ±3 mm bước 1 quanh điểm ≥12/21 không vướng, 51 bộ. Kiểm lại vùng chọn với 101 bộ.
## Sáu lần thả cách 1,5 s
Tỉ lệ % quả mới ở đúng rãnh cuối từng lượt, làm tròn. Cột cuối là số bóng còn trong rãnh trung bình sau lượt 6. Bước 0,5 ms.
|Rãnh|Đứng yên, quả 1 → 6|Bóng cũ ra khỏi rãnh|Nghi kẹt từng lượt (số ca)|Còn|
|---|---|---|---|---:|
|R1|93, 95, 90, 91, 68, 72|0|0, 0, 1, 1, 1, 1|5,17|
|R2|100, 96, 97, 97, 79, 0|1 ở lượt 6|0, 0, 1, 1, 2, 9|4,86|
|R3|100, 93, 98, 94, 88, 86|0|0, 0, 0, 0, 0, 2|5,68|
Mẫu số 101, riêng R2 lượt 5 và 6 còn 100 và 91. Nghi kẹt khi tâm chưa qua cửa và còn ở cao độ chụp sau 1,5 s. Có thể thoát muộn. Bóng cũ mất tính theo trạng thái trước và sau lượt, có thể sang rãnh khác.
## Xoay tích lũy cùng chiều sau mỗi quả, không chỉnh lại d
Mỗi ô là % giữ quả 2 → 6, mẫu 101. Quả đầu như đứng yên nếu không vướng. Dấu + là quay trái. V là vướng ngay lần xoay đầu, loại cả lượt.
|Rãnh|+5°|+8°|+12°|−5°|−8°|−12°|
|---|---|---|---|---|---|---|
|R1|23/46/30/17/16|60/29/7/0/0|24/3/0/0/0|V|V|V|
|R2|69/52/1/0/0|58/0/0/0/0|29/0/0/0/0|96/67/13/0/0|87/3/0/0/0|81/0/0/0/0|
|R3|34/0/2/0/0|15/0/0/0/0|0/0/0/0/0|33/23/0/0/0|47/0/0/0/0|0/0/0/0/0|
Xoay không ghi nhận nghi kẹt ở lượt hợp lệ. Mất bóng cũ R1 +5° và +8° mỗi kiểu 1 quả, R2 +5° mất 6, còn lại 0. Riêng hai quả R2, −5° là bước nhỏ nhất thử đạt 80%.
[GIẢ ĐỊNH] Ban đầu tim máng hướng tâm núi. Điểm (x,y) trên xe thành (−418−d,−100) + Rot(θ)·(x+70,y) theo tâm núi. Cửa lệch y=100. Quay đều trong 0,3 s cuối, thử thêm 0,2 và 0,4 s.
Kiểm mũi tại (145,0). Nếu mũi trải ngang ±50 hoặc ±100 mm, kết quả thay đổi. Với ±100, cả R1 và R3 vướng khi xoay đủ chuỗi mọi góc. Kiểm chụp theo hai mép và giữa, cách dọc 2 mm, dự phòng 1 mm, chưa gồm tai vít và ổ dò.
## Sai lệch một bóng
Số giữ trên 101, từng hàng theo Δd = −10, −5, 0, +5, +10 mm. X là d âm. V là vướng toàn bộ.
|Rãnh|Góc −2°|Đúng góc|Góc +2°|
|---|---|---|---|
|R1|X/V/19/76/71|X/6/94/59/27|X/90/55/39/50|
|R2|0/101/101/98/97|101/101/101/100/97|101/101/101/101/99|
|R3|96/98/98/91/85|96/99/101/96/88|97/99/98/91/68|
## Mô hình và kiểm tra
[ĐO] nui.json từ ảnh ±2 mm, gờ R3 dùng 130 theo luật. Theo đề và bản nháp, bóng rỗng Ø40, 2,7 g, I=2mR²/3, máng 132, chụp 60 gập 25°, lòng 46,1 × 49 sau lót. Không có số [NHÀ SẢN XUẤT] về tiếp xúc.
[GIẢ ĐỊNH] Mặt cắt nối đoạn thẳng, khoảng cách có dấu tới từng đường bo R40, đoạn trước 200/130/70, ống tròn Ø53/45. Nội suy giữa các đường, mặt sau đối xứng. Dịch cao độ chung −2/0/+2 mm, chưa biến thiên từng gờ độc lập.
[GIẢ ĐỊNH] Xung 3D Coulomb, quay ba trục, hai bóng cùng khối lượng nên m triệt tiêu. Ma sát 0,1–0,5, cản lăn 0,01–0,05, nảy nhựa và bóng–bóng 0,45–0,8, xốp 0,1–0,4, núi và sàn 0,5–0,8.
Vào 100–350 mm/s, Rω/v 0–1, lệch ngang ±3 mm. Mỗi biến lấy thấp/giữa/cao theo mẫu xác định, không phải xác suất thực địa. Xấp xỉ lỗ đáy bằng các đoạn hở, bỏ qua rung và biến dạng.
Đếm khi tâm trong biên rãnh, cao độ cách đáy +20 không quá 6 mm, |vz|≤50 mm/s. Có thể còn lăn. Dưới 15 mm/s suốt 50 ms cho nghỉ, va bóng có thể đánh thức. Bỏ nảy dưới 20 mm/s.
Giải tay dốc 30° sau 0,2 s, lăn thuần v=588,6 mm/s, s=58,86 mm. Bước 1/0,5 ms sai v <10⁻⁸, s +0,687/+0,343 mm, hụt năng lượng 1,15/0,58%. Trượt μ=0,1 cho v=1962(0,5−0,1 cos30°), sai <10⁻⁸ mm/s.
Giảm bước 1 → 0,5 → 0,25 ms, giữ quả 6 đứng yên R1 88→72→69%, R2 0→0→0%, R3 95→86→77%. R3 lượt 4 từ 94 xuống 80% khi chia đôi lần cuối. Chuỗi chưa hội tụ, nhất là khi nhiều bóng ép nhau.
Coi chồng sâu >3 mm là nghi xuyên, loại từ lượt lỗi trở đi. Có 3 ca nghi xuyên thành ở R2 (32°/18 mm hai ca, 36°/9 mm một ca), 89 chuỗi lỗi bóng–bóng (15/71/3). Không xác nhận xuyên hẳn. Bước 0,25 ms đứng yên không còn lỗi, R2 lượt 6 vẫn 0/101, 23 nghi kẹt.
## Sửa bản vẽ và thử thật
Ghi thêm vạch S1 62°, 34°, 22° và thước căn d 6/26/12 mm từ mũi, chia 1 mm. Giữ chụp 60 mm để thử, chưa chốt chế tạo. Đo bao mũi, khe chụp khi xoay, độ rơ S1, vận tốc ra và độ nảy. Quay chậm các lượt 5–6 trước khi chọn số bóng.
Chạy C:/3D/AI_TEAM/runs/bun.exe sim.ts tại đây. CSV dùng giu/(thu−xuyen−vuong), loi_cap nằm trong xuyen. quet/min/d/day dùng 1 ms, phan_tu 0,25 ms, còn lại 0,5 ms. tong_con cộng mọi ca hợp lệ. Không cộng lặp các lượt trong chuỗi.
