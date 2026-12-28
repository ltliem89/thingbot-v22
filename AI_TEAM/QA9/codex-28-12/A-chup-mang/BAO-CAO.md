# XA1–XA6 | Kết luận thử mẫu
Giữ chụp 60 mm, gập 25°, lòng danh nghĩa 46 × 49. Thử từng bóng. Sau mỗi quả phải đổi điểm thả dọc mép.
Nếu sân có tấm nhô như field.ts, thử R2 ở 36° cách 74 ± 2 mm, R3 ở 20° cách 46 ± 4 mm.
Nếu chỉ có bậc đặc, phải đổi cữ. Chưa chốt R1. Chưa đủ cơ sở cho xả liên tục tại chỗ hoặc bảo đảm điểm thi.
## Kết quả tính cho chụp nháp
d đo vuông góc từ tiếp tuyến trước mút rulo x=115+30=145 tới chân núi. Theo khung x=95 thì cộng 50 mm.
Canh tâm máng y=100 vào giữa mặt có tấm. Xe đứng yên. Vận tốc mm/s tại lần tâm qua mặt t=60, trung vị [P5 tới P95].
|Đích|S1|d mm|vx về trước|vz lên|Dừng đúng / 1009|Tỉ lệ|
|---|---:|---:|---:|---:|---:|---:|
|Chữa Cháy|70°|mũi sát mép gần|−158 [−298,62]|−1554 [−1789,−1182]|611|60,6%|
|R2|36°|74|551 [367,790]|−1102 [−1396,−739]|1009|100%|
|R3|20°|46|718 [607,885]|−733 [−1008,−561]|996|98,7%|
|R1|65°|35|−44 [−200,176]|−1525 [−1800,−1050]|288|28,5%|
Tỉ lệ là phần mẫu mô phỏng, chưa phải xác suất thực. Ô 600 × 600 đòi cả bóng trong ô. 273/976 quả dừng trên sàn có tâm sau mũi xe.
Chưa dựng va chạm với K6, rulo, dây và bánh. Bóng bật về xe có thể gặp các chi tiết này, nhất là ở 70°.
Rãnh tính khi tâm đã qua cửa và bóng đứng trên đúng mặt, kể cả khi còn nhô vào chụp. Không dùng vận tốc lần chạm đất.
Chỉ 110/1009 quả R2 và 793/1009 quả R3 dừng đúng và đã ra trọn quả theo trục chụp.
Bỏ chụp tức thời rồi tính tiếp 1 s vẫn giữ 1009 và 996 quả. Chưa xét va quệt khi robot thực sự lùi hoặc gập.
## Khoảng cách và mặt sân
[GIẢ ĐỊNH theo bản dựng] C:/3D/src/scene/field.ts dòng 136–181. Từ mép vào tâm, các bậc bắt đầu 0/35/70/105/140, cao 15/50/95/130/160 mm.
R1 là bậc 15. Bậc 50 trang trí. Mặt phía tọa độ âm của sân có tấm dài 44, dày 8, rộng 360/260/190.
Theo BoxGeometry, tấm bắt đầu 3/43/80, đỉnh 19/99/134. Mô hình chính giữ cả phần chìa và mặt dưới. Chưa rõ tấm có thật.
Quét tinh 303 mẫu mỗi cữ, bước 2 mm. Dải đề nghị lấy quanh điểm kiểm tra, chưa nội suy bảo đảm giữa hai cữ.
|Mặt|R2, số đúng theo d tăng|R3, số đúng theo d tăng|
|---|---|---|
|Có tấm|72/74/76 mm đều 303. Tại 68 còn 203|42/44/46/48/50 mm được 301/299/299/302/296|
|Bậc đặc|46/48/50 mm được 303/303/294|38/40/42 mm được 261/270/274|
Không tấm thử R2 48 ± 2, R3 40 ± 2 mm. Ở tâm cữ đạt 1009/1009 và 926/1009. Không áp cữ này cho mặt có tấm.
R1 có tấm quét 40–80° bước 5°, d 0–200 bước 5. Bổ sung 15–35°, d 80–360 bước 10. Bỏ tư thế chạm bậc theo đáy chụp.
Có quả đạt nhưng chưa tìm thấy cữ ổn định. Không tấm, 70° và 25 mm chỉ đạt 31/80 ở lưới thô. Chưa loại trừ mọi góc khác.
## Khe và dòng bóng
[GIẢ ĐỊNH theo bản nháp] xa_bong.py đặt trục (114,5 độc lập theo x, z=255), đáy u=5..132 ở n=−1,5. Chụp bắt đầu u=132,3.
Lòng nhựa 49, xốp vẽ từ n=46,1 tới 48,9 và t=2..59, dày 2,8 thay vì 3. Dùng 46,1. Khe nối đáy 0,3.
Chỗ hẹp song song còn dư 6,6/6,1/5,5 mm cho Ø39,5/40/40,6. Ngang dư 9,5/9/8,4. Xốp đủ 3 còn dư nhỏ nhất 5,4.
Giới hạn hình học phải lớn hơn 40,6 cả hai chiều. Giữ thông thủy ít nhất 46 × 49 sau dán, đo cả vít và mép keo.
Không thấy kẹt riêng trong chụp thoáng. 3 góc × 3 cỡ × 3 khe cấp × 3 hệ số nảy × 45 mẫu = 3645 chuỗi đều qua đủ 9 trong 6 s.
[GIẢ ĐỊNH] Cấp cách thời gian (D+khe)/v, khe 0/2/4 mm, đợi cửa vào trống. Va bóng trơn e=0,45/0,625/0,8. Bỏ bóng khi tâm qua cửa thêm D.
Đây là cấp nối đuôi tự do. Chín quả Ø40,6 chạm nhau dài 365,4 mm, vượt 132+60. Chưa mô phỏng lực ép từ S3 hay hàng bị dồn.
Trong mặt cắt, mọi quả đạt R2 và R3 ở cữ chính đều chắn quả Ø39,5 tiếp theo nếu đứng yên. Khoảng tới cả hai biên tâm ở cửa đều dưới tổng bán kính.
Đổi vị trí ngang hơn 40,6 mm giữa hai tâm nếu bóng cũ đứng yên. Không thể đặt 9 quả cùng hàng trên tấm rộng 260 hay 190.
## Mô hình và kiểm tra
[ĐO] Chưa có. [NHÀ SẢN XUẤT] Chưa có số đã xác nhận. Mọi kích thước trên là đầu vào thiết kế, không phải số đo máy thật.
[GIẢ ĐỊNH theo đề] Vỏ cầu 2,7 g, I=2mr²/3. g=9810 mm/s². Lấy ba cỡ đã nêu, v=100/225/350 mm/s, sai góc −2/0/+2°.
[GIẢ ĐỊNH] μ=0,1/0,3/0,5. e nhựa 0,45/0,625/0,8, xốp 0,1/0,25/0,4, sàn và núi 0,5/0,65/0,8. Cản lăn 0,01/0,03/0,05.
Tâm vào u=5 tiếp xúc đáy, vận tốc dọc máng, rω/v=0/0,5/1. Lấy mẫu xác định theo modulo 1009, gồm điểm giữa, không vét hết tích các mức.
Tích phân bán ẩn, xung pháp tuyến Newton, tiếp tuyến Coulomb có quay, mômen cản lăn bằng hệ số nhân lực ép và r khi tiếp xúc chậm.
Bỏ nảy dưới 20 mm/s. Dừng nếu |vx|+|vz|+|rω| dưới 3 mm/s trong 40 ms. Hết 6 s chưa dừng tính trượt đích. Loại sớm bóng ra xa.
Đáy có 4 lỗ 12 × 30 tâm u=24/46/68/90. Cắt giữa lỗ. Đáy liền thay thế cho 303/303 R2, 302/303 R3, 201/303 sàn trên 303 mẫu.
Kiểm tra dốc 30° trong 0,2 s. μ=0,1 trượt so v=gt(sinθ−μcosθ) sai tương đối <3×10⁻¹⁴. μ=0,5 lăn không cản so động năng với mgh.
Bước 1/0,5/0,25 ms sai năng lượng 1,153/0,580/0,291%. Dầm công xôn tích phân điểm giữa P(L−x)²/EI so PL³/(3EI) sai ≤0,000025%.
Cùng ba bước, số đạt R2 1009/1009/1009, R3 1002/996/1004, R1 304/288/277, sàn 609/611/621. Bảng dùng bước giữa.
Ngang dùng biên hình học. Độ lệch tâm trong lòng tối đa 4,75. Với Ø40,6, tâm trên R3 phải trong ±74,7 để cả quả lọt bề ngang.
Trừ 4,75 còn 69,95 mm cho tổng lệch lái và trôi ngang, R2 còn 104,95. Lệch trái/phải 0/35/70 mm thì biên R3 còn 69,95/34,95/−0,05.
Nếu canh tâm xe thay tâm máng, lệch 100 mm đã vượt biên R3. Không mô phỏng xoáy ngang, va vách bên hoặc trôi sau nảy.
## Sửa gì trên bản vẽ và đo thật
Giữ XA6 60 × 25° và ghi rõ lòng sau dán ≥46 × 49 mm. Thêm vạch tâm y=100 và hai cữ tháo được 74/46 mm tính từ x=145 sau khi xác nhận sân.
Nếu ưu tiên ô sàn, thử riêng 60 mm gập 20°, lòng 46,1 × 49. Sàn tăng lên 706/1009, R2 giữ 1009, R3 tại 48 mm còn 962. Không tốt hơn toàn diện.
Hai mẫu 60 mm có bán kính bao quanh S1 dưới 211 mm. Mở x≤325,5 so với đuôi khung −145 dài ≤470,5. Gập −90° đỉnh dưới 466, x trước chụp <145.
Chụp nằm trong y=71,3..128,7. Với khung và mũi ±145 đạt giới hạn cục bộ 300 × 300 × 500 gập và 500 × 300 × 850 mở. Chưa chứng nhận toàn xe và que dò.
Đo lại mép và độ dày tấm, góc khi có tải, cữ từ rulo, lòng nhỏ nhất. Quay chậm đo v, xoáy, độ nảy và quãng lăn. Thử rút thật rồi xả chuỗi có bóng cũ.
## Chạy lại trong thư mục này
PowerShell dùng lệnh dưới. Mỗi chế độ là một lượt riêng. ket-qua.csv gộp các lưới. day.csv và rut.csv kiểm tra chuỗi và rút chụp.
`foreach ($m in 'test','grid','fine','check','alt','extra','tune','train','withdraw','sum') { & C:/3D/AI_TEAM/runs/bun.exe tinh.ts $m }`
CSV d=−1 là ô sàn, dich=1 khác ô sàn là R1. tam và lo là cờ có tấm và có lỗ. ra đếm tâm qua cửa, dung đếm dừng bất kỳ, dat đếm đúng đích.
