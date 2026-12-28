# Chưa cho treo xe. Chưa duyệt in chịu lực.
Móc, puly, liên kết đầu cột, đường cáp và khóa ống lồng THIẾU. Hai khối chốt chưa chạm bánh cóc. Không có đường giữ xe đã khép kín.
Ngay cả nếu có ăn khớp, nhiều tiết diện trượt mục tiêu. Nguy nhất là dầm W4, sàn tại chân cột, trục tang và đầu má. Ngoài cụm leo, ưu tiên hai đĩa horn và môi thu.
Đây là sàng lọc bản nháp 13:35 ngày 28/12/2026. HSAT là giá trị nhỏ nhất theo từng mô hình. Yêu cầu ≥3 cả khi giật ở cụm treo, ≥2 ở các cụm khác.
## Xếp hạng theo hậu quả rồi theo HSAT và độ bất định
|Hạng|Đường lực và điểm yếu|HSAT gốc → sửa|Nhận định|
|---|---|---:|---|
|0|Xà → móc → đầu ống 15 → khóa lồng|THIẾU|Dừng, không gán lực cho một móc tưởng tượng|
|1|Chốt → tai → ngang W4, neo cáp|0,84 / 0,27 / 2,55 → 10,44 / 4,75 / 19,15|Không đạt, trục chốt Ø3 giả định 0,85 → 3,93|
|2|Cột → W6 → hai M3 → K3|0,57 và 0,28 → 4,27 và 4,76|Không đạt uốn|
|3|Cáp → tang → trục DR → ổ W1/W2|0,34 → 4,64|Không đạt uốn và xoắn|
|4|W4 → vít CLP → đầu má W1/W2|0,35 → 5,21|Không đạt uốn, vít mới 3,26|
|5|Ổ DR → vành → chân má → K3|W1 1,38 / 0,65 → 10,35 / 4,86|W2 1,87 / 0,88 → 14,03 / 6,59|
|6|Cột → kẹp W5 → W4|1,09 → 8,20|Không đạt uốn|
|7|MG996R S1 → horn → má XA1|0,18 → 12,22|Không đạt cả ép lỗ|
|8|Tường → môi TB1 → tai → K3|0,37 → 11,11|Không đạt khi chạm hẹp|
|9|S4 → horn → FA3, phản lực về FA1|0,46 → 15,27|Bụng 6,09 và gá 4,48 đạt cục bộ|
|10|Chốt bóng → S3R → SG90 → XA2|1,61 → 12,05|Không đạt nếu chặn 10 N|
|11|XA2 → ống T1 → XA3 → sàn|4,24 / 6,32 / 2,04|Đạt sát ngưỡng ở bích, nhánh XA5 đạt 7,31|
|12|Bánh → Ø5 → BX1 → BX2 và dầm|2,16 / 2,77|Đạt cục bộ, chưa tính rơ và mỏi|
|13|Máng U → P1B → ống → P1A → K2|2,93|Đạt trong dải khối lượng quy đổi|
|14|Hai đai → BSHI → TH3 → TH1/2|4,69 / 5,80|Đạt tải căng, chưa tính kẹt|
Hạng 15, chưa đủ tải để chấm riêng. Leo còn W3 và trụ cách, W7, W8/S5, cặp răng và khớp nối. Khung còn K1/2–K3, K4/5, K6/7–caster, E1–E3 và giữ pin.
Cùng hạng còn FA2 và bốn trụ, trục đầu tay, FA4–6/S2, XA4, XA6, P2/3, tai NB7, NB1–4/6, keo NB5, BSLO, chân thang, TB2–4, RV1/2, puly và vít hãm. Chưa coi là đạt.
## Dữ liệu và phép tính
Không có số [ĐO] hoặc [NHÀ SẢN XUẤT] đã xác nhận. Mọi kích thước sau là mm danh nghĩa [GIẢ ĐỊNH theo CAD], kể cả linh kiện (kich_thuoc.py 1–27). Giữ nguyên hình học, số luật và tải đề bài. Các kích thước sửa là chỉ định thiết kế.
[GIẢ ĐỊNH] PETG kéo 40/45/50 MPa × 40/50/60% cho 16/22,5/30 MPa giữa lớp. Dùng mức này cho cả uốn và ép. Cắt, xé lấy R/√3 để sàng lọc. Chưa có thử ép, cắt, rão hoặc hệ số tập trung ứng suất.
[GIẢ ĐỊNH] Giới hạn chảy nhôm 120/200/280, thép 200/350/500, vít tôi 700/850/1000 MPa. E tương ứng nhôm 65/69/73, thép 190/200/210, PETG 1,8/1,95/2,1 GPa. Quét độc lập theo từng bài. Tiết diện đặc lý tưởng.
Xe 3 kg, g=9,81. P=29,43 N tĩnh hoặc 88,29 N giật. Đâm 0,3 m/s có 0,135 J. Dừng 5/7,5/10 mm cho 27/18/13,5 N trung bình. [GIẢ ĐỊNH] hệ số đỉnh 1/1,5/2 cho tối đa 54 N, chưa phải giới hạn va đập.
Uốn M/Z, cắt 1,5F/A, ép Q/(dt), xé Q/(2et). Q là lực mỗi lỗ, d là thân vít hoặc đường kính tiếp xúc, t là chiều dày, e là mép còn lại. Z=bh²/6 hoặc I/c. HSAT=R/max(uốn,√3 cắt,ép,√3 xé,tách,phụ).
Tách lấy kéo pháp tuyến lớp từ uốn hoặc lực nhổ chia vành đệm. Dùng trị tuyệt đối làm bao. 0 là không có thành phần trong mô hình hoặc không áp dụng. Cột phụ gồm ứng suất kết hợp, dập đệm, chọc thủng hoặc kéo tiết diện hẹp. Không cộng các ca độc lập.
Đệm Ø7/8/9 là bộ kích thước chỉ định tại từng vị trí. Không tính sức bền tăng do bo góc. Hướng sau là pháp tuyến lớp, bỏ dấu. L=leo_dien.py 163–177, K=khung.py 143–157, T=truyen_dong.py 205–227, X=xa_bong.py 167–177, C=tay_co.py 272–298, N=nang_bong.py 235–263, B=thu_bong.py 98–108. lap_rap.py 7–14 đối xứng bánh.
### Cụm treo
L9–16,128–137. [GIẢ ĐỊNH] lực cáp D=P/(1/1,5/2 nhánh hiệu dụng). Tang r=15/17,5/20, cóc r'=8/9/10, góc lực 0/15/30°. Một chốt nhận U=Dr/(r' cosα) ≤254,87 N. Ca một nhánh bao bất lợi, chưa xác định sơ đồ luồn.
L134,137. Đỉnh vành z=136, đáy hai khối z=137,5 và 138,5. Khe đứng ≥1,5 và 2,5. THIẾU răng thật, mặt tỳ, trục chốt, truyền động nhả và khóa tang với trục. Không suy khả năng tự hãm từ hình trụ.
L20–36,130–135. Gối y=±49,3. Cộng trị tuyệt đối phản lực D tại −23 và U tại +18 theo quy tắc đòn bẩy. W1 ≤197,51 N, W2 ≤145,65 N. M trục ≤ΣFab/98,6=7147,73 Nmm, a,b tới hai gối. Phụ=√(σ²+3τ²), τ=16Dr/(πd³).
W1/2 in Y. Vành Ø22/16,1, tay đòn từ y=45 đến 49,3. Xé qua hai mép 2,95 dày 5. Chân sau rộng 27 trừ hai gân 3, dày 4, vươn 7 từ mặt má. Bao cả phản lực lên chân này. M3 chia đôi, đệm Ø7. Uốn chân kéo tách 24,69 MPa ở W1.
L49–60. W4 in Z. Hai tai 3,2×23,8, e=150,6−147,2−1,6=1,8. M mỗi tai=U×16,2/2. Trục chốt tựa hai tâm tai cách 9,8, M=9,8U/4. Neo Ø2,4 trừ khỏi rộng 9,5, M≤21,5D, đệm Ø8.
Dầm nhịp 95 giữa má. B≤(65,5U+73,5D)/95. M≤(65,5×29,5U+73,5×21,5D)/95. Dùng trục yếu 16×9,5. Phụ gộp uốn và xoắn 21U/(ct×16×9,5²), [GIẢ ĐỊNH] ct=0,20/0,22/0,24.
L58. Qua lỗ ngang Ø4,4 lấy chữ nhật quy đổi cao 11,6, rộng 9,5 → 18. Z theo trục yếu. Mô hình xoắn trên dải ghép chỉ để cảnh báo vì lỗ chia tiết diện. Cần thử hoặc mô phỏng 3D trước khi duyệt.
L14,22–24,36,55–56. CLP cách 8. Q≤B/2+21U×65,5/(95×8)=583,30 N. W4 còn 6 tới hốc, e=2,3. Đầu má rộng 10 dày 5 trừ lỗ 3,4, Z=5(10³−3,4³)/60. Chưa tính đồng thời lực kẹp cột.
L63–77,145–146. W5 in X, 16×4,3 tựa cách 32,95. W6 in Z, cánh 30×5, thành 3,8. [GIẢ ĐỊNH] đầu cao H=440/600/760, lệch 0/5/10°. V=P tanθ, phản lực chân J=V(H−163)/129. W5 chịu V+J, W6 chịu M=21P+23J.
L72–75, K18,58–66. Hai M3 ở x=−103 chịu nhổ mỗi vít (P+M/5,5)/2 ≤363,35 N, đệm Ø9. K3 in Z, dải dưới chân (30−2×3,4)×4. Tính uốn cùng M, kiểm chọc thủng quanh đệm. Đây là mô hình dải, chưa tính phân bố toàn sàn.
### Truyền động, thu và xả
X27–40, C115–128, kich_thuoc.py 12. XA1 in X, FA3 in Y. MG996R kẹt 1100 Nmm, [GIẢ ĐỊNH] 1/2/4 vít chịu tải. Q=1100/(7n). Cầu hẹp e=7−4,5−1,6=0,9, dày 2 hoặc 10−5=5. Phụ Q/(et) là bao kéo qua cầu, không phải hướng xé tiếp tuyến chính xác.
Ở n=4 riêng XA1 vẫn ép 6,55 và kéo cầu 21,83 MPa. Lấy cổ XA1 cao 13, FA3 cao 25 sát bầu. FA3 tại x=36 trừ lỗ Ø11 khỏi bụng 4,5×24,74, bỏ gân. Lực đầu tương đương 1100/132 hoặc 1100/228.
X78–109, C63–80. XA2/FA1 in Y, rãnh tai Ø3,4 dài thêm 2. Q=1100/(n√(24,75²+5²)). Mép 1,25/1,30. Dải chân tai 8×6 và 9×5,7, vươn 4. XA3 in Z, cổ Ø19/10,2 chịu ngẫu lực cách 33. Bích dày 4, dải hữu hiệu 12−3,4, M=(1100/52)×8,5.
X112–150, N211–224. [GIẢ ĐỊNH] thử riêng tải 2/5/10 N. XA5 in Z, nhánh 6×16 dài 56, ổ Ø16. S3R in Y, tay 4,5×6,4 dài 30,58, chốt Ø4 vươn tới tâm 17. Chưa biết mômen SG90, không dùng 1,1 Nm cho S3.
B16–25. TB1 in Z. Môi x≈133 lấy cận mỏng 0,5, [GIẢ ĐỊNH] chạm rộng 10/40/100. Lực lệch h/2, phụ=F/A+M/Z. Hai vít gần phía va chia lực, tai dày 3, e=2,3. Chưa tính mất ổn định môi.
T18–38,53–66. BX1 in Y, cổ Ø26/16,1, cánh 5. [GIẢ ĐỊNH] mỗi bánh nhận 25/50/100% hợp lực trọng lượng và đâm. Tâm bánh y=122, ổ 92,5/103,5. Ổ ngoài nhận 29,5F/11. Nhổ mỗi vít hàng kéo 38F/(2×17,3), đệm Ø8.
K21,90–98, N129–134,165–179. P1A in Z. [GIẢ ĐỊNH] tải quy đổi 0,10/0,25/0,50 kg tại tai cao 305,13. M=F ngang×250,63+mg×24. Hai M3 cách 26, Q≤M/26+(F ngang+mg)/2. Cánh 6×(15−3,4), vươn 4. Chưa biết ma sát kẹp.
T75–80,104,125–134,158–179. Mỗi đai 2×8=16 N, hai đai đối xứng nên mỗi gối trên 16 N. TH3 in Y, hai dải 6,5×(11,5−8,05), M=16×11/4. TH1/2 in Y còn 5,5−2,6=2,9 dưới hốc. Quét 1/2/4 vít tỳ. Chưa thử trượt rãnh.
Ví dụ W1 khi giật, Z=21×4²/6=56 mm³. Uốn=197,51×7/56=24,69 MPa. HSAT=16/24,69=0,65. Khi tĩnh cùng sơ đồ được 1,94, vẫn dưới 3. Nhôm khi giật cho 120/24,69=4,86.
## Độ võng và kiểm tra
Công xôn tích phân (Fx+M)x/EI theo khoảng cách tới đầu. Cột ngàm lý tưởng tại W4 z=163, 22×1,5 tới 420 rồi 15 thành [GIẢ ĐỊNH] 1/1,25/1,5 vì L146 vẽ đặc. Võng ngang 0–3,31 mm. Chưa tính rơ, lún kẹp, chiều dài chồng và móc.
X101–108,140. S1 Ø10×1, ngẫu lực kẹt, chiều dài hữu hiệu 178/207/242 từ hai mép kẹp đến giới hạn ngàm. Võng 0,824–1,710 mm. Trục bánh Ø5 hai gối có đoạn thừa a=18,5, δ=Fa²(11+a)/(3EI)=0,0042–0,0355 mm.
Trước khi tính, kiểm công 9 J, dốc trơn 30° g=10 cho 5 m/s², công xôn 12 N dài 100 E=2000 I=1000 cho 2 mm. Sai số tương đối lần lượt 0, 2,22×10⁻¹⁶, 2,50×10⁻⁷.
## Sửa gì trên bản vẽ
1. W6 nhôm giữ cánh 30×5, thành 3,8, bo R2. Thay dải K3 bằng nhôm dày 6 rộng tối thiểu 30 liên kết tới dầm. Giữ mặt trên z=11. W5 nhôm 4,3. Phải vẽ lỗ chốt xuyên ống và tránh chặn hành trình ống 15.
2. Trục DR thép Ø12, ổ lỗ 12 ngoài 24 rộng 5 theo yêu cầu thiết kế, vành nhôm Ø30/24,1. Làm lại tang, moay-ơ, bánh cóc và 48T theo trục mới. Kiểm lại khoảng cách MID, khả năng mua ổ và khóa xoắn.
3. W1/W2 nhôm dày 5, chân 4, đầu CLP dày 10. W4 nhôm 18×16, bỏ hốc, chiều sâu chịu ép 14,8, vít vai trơn Ø3 thép tôi. Tai giữ dày 3,2, khoan Ø5,2, hạ mép dưới tới z=145, trục thép Ø5. Thiết kế lại biên dạng cóc trước khi thử.
4. XA1 và FA3 dùng bản truyền lực thép liền cổ dày 4 và 5, PCD14, lỗ tâm Ø6, 4 lỗ Ø3,2. Kiểm tra đầu vít FA3 chồng ổ và khoảng hở horn. S3R nhôm 4,5×6,4. TB1 thêm môi nhôm dày 2 thay mép mỏng, nối tới hai tai 3.
Các sửa đổi chỉ đạt tại tiết diện đã tính. Chưa kiểm va chạm, khối lượng mới, ren, mỏi, độ bền đường nối, kích thước gập/mở và tải đồng thời. Không đổi luật điện, servo hay dùng lò xo bật xe.
## Phải đo thật
Cân lại xe và từng cụm. Đo đường cáp, bán kính cuốn, góc răng, nhánh chịu lực, lệch tâm, lực giật, phân tải bánh, đỉnh va, độ rơ, lực chặn bóng và lực kẹt. Thử mẫu cùng hướng in, lỗ và thông số in. Xác minh mác kim loại, ổ và vít. Thử có chặn rơi độc lập, không có người bên dưới.
Chạy tại đây bằng `C:/3D/AI_TEAM/runs/bun.exe tinh.ts`. Xem [bảng ứng suất](bao-tiet-dien.md) và [toàn bộ lưới](ket-qua.csv). Các phương án sửa cho điểm vốn đạt chỉ là so sánh tùy chọn.
