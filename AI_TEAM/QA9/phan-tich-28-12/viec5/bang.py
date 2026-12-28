import csv, os
H=os.path.dirname(os.path.abspath(__file__))
# mã; nhóm; đại lượng; giá trị; đơn vị; loại nguồn; mốc; đánh giá; cách kiểm thật
R='''L01;Luật;Giới hạn khối lượng;không có;;luật R01;;mốc 2.400 g trong mã không phải luật;
L02;Luật;Loại servo cho phép;chỉ SG90, MG996R, tối đa 5;;luật RE02;;CHƯA ĐẠT: mã và BOM còn MG90S;xem nhãn servo khi mua
L03;Luật;Nối pin, động cơ;thẳng vào ThingBot, không driver, không hạ áp;;luật RE03;;CHƯA ĐẠT: mô hình còn UBEC, cầu H;đo điện áp ra chân servo của ThingBot
L04;Luật;Động cơ TT loại xanh;dùng được;;người dùng xác nhận 28/12/2026;luật RE02 ghi TT vàng;đạt theo xác nhận, chưa rõ có văn bản BTC không;giữ lại câu trả lời của BTC nếu có
L05;Luật;Lò xo trợ duỗi cột leo;dùng được;;người dùng xác nhận 28/12/2026;RC04 cấm lò xo bật, phóng robot lên xà;đạt theo xác nhận, chưa rõ có văn bản BTC không;giữ lại câu trả lời của BTC nếu có
L06;Luật;Khu vực Chữa Cháy;ô 600 × 600, không thành chắn;mm;luật 2.2.2;;CHƯA ĐẠT: mô phỏng dùng khay có thành;
P01;P1;Khe trụ P1 Ø10 mới với cánh nâng, đủ vòng đai: đế / ống / đầu;4,0 / 13,4 / 26,8;mm;đo lưới CAD;≥ 2 [mốc đề nghị];đạt;quay tay đủ một vòng đai
P02;P1;Đế P1A với thanh ngang K4 / đệm động cơ BX2;1,5 / 1,5;mm;đo lưới CAD;≥ 1 [mốc đề nghị];đạt;lắp thử
P03;P1;Đế P1A với đai 610 phải;26,5;mm;đo lưới CAD;≥ 2 [mốc đề nghị];đạt;
P04;P1;Đầu trụ P1B với cán cờ khi tay cờ ở 133,5°, trước / sau khi vát X −72;1,7 / 2,9;mm;đo lưới CAD, bước 0,5°;≥ 2,5 [mốc đề nghị];phải sửa trước khi in;quay chậm S4 khi gắn cờ
P05;P1;Dây W02b tuyến cũ với đế P1A và ống Ø10;0 (đâm xuyên);mm;đo lưới CAD;≥ 3 [mốc đề nghị];KHÔNG ĐẠT, phải đi dây lại;
P06;P1;Vị trí trụ P1 Ø10;X −65, Z −48;mm;bản nháp CHE-TAO-QA9;;thay (−63, −43,3) của trụ vuông cũ;
T01;Truyền động;Mô-men kẹt TT ở 6 V, động cơ yếu / khỏe;0,118 / 0,245;N·m;yếu: 0,145 trong mã quy từ 7,4 V, khỏe: Adafruit × 0,65;;CHƯA ĐO, ảnh hưởng mọi dòng T02 đến T05;tay đòn 50 mm và cân, 6 V
T02;Truyền động;Mô-men bánh xe ở 2,45 / 3,0 kg;0,069 / 0,085;N·m;tính;≤ 70% của 0,118;58% đạt / 72% VƯỢT;
T03;Truyền động;Mô-men M3, gốc / cải tiến;0,026 / 0,033;N·m;tính;≤ 70% của 0,118;22% / 28%, đạt;kéo đai bằng cân
T04;Truyền động;Mô-men M4 bán kính 12,6, ở 2,45 / 3,0 kg;0,028 / 0,035;N·m;tính;≤ 70% của 0,118;24% / 29%, đạt;
T05;Truyền động;Nâng 260 mm, xe 2,45 kg, động cơ khỏe / yếu;30 / 46;s;tính, 6 V;;cần tính vào chiến thuật;bấm giờ
T06;Truyền động;Ứng suất bánh răng POM M4, 3,0 kg, bán kính 12,6;13,1;MPa;tính, dự phòng 2;≤ 15 [giả định];đạt sát;thử tải tĩnh gấp đôi
T07;Truyền động;Trục bánh cắm vào moay-ơ;3,5;mm;đo mô hình cũ;xuyên hết 25;lỗi, dùng trục dài ≥ 50 mm;
T08;Truyền động;Căng đai 610;8;N mỗi nhánh;tính;6 đến 11;cần cơ cấu căng;ấn 60 g giữa nhịp, lõm 5 mm
T09;Truyền động;Puly rulo;20T / 50T, đai 300, tỉ số 0,4;;tính và đo CAD;;chọn thay 16T/40T/290;
T10;Truyền động;Khe nhỏ nhất của đai rulo với rãnh dầm;4,2;mm;tính;≥ 2 [mốc đề nghị];đạt;
T11;Truyền động;Trục đảo chiều với đai 300;Z 0,55, Y 67,99;mm;tính;;rãnh cong 4° đến 9° quanh BSLO;
K01;Khối lượng;Xe với 9 bóng, in nhẹ / in thường;2.585 / 2.983;g;thể tích CAD + BOM ước lượng;không có mốc luật;CHƯA CÂN, chưa trừ UBEC, cầu H và đổi SG90 (khoảng −10 g);cân toàn xe
K02;Khối lượng;Chênh 2.352 và 2.452 g;99,4;g;đối chiếu BOM;;hai số cũ đều thấp, không dùng;
K03;Khối lượng;Trọng tâm X / Y / Z, in thường 9 bóng;5,9 / 120,6 / −22,3;mm;tính;;đạt;cân ba điểm tựa
K04;Khối lượng;Tải caster;30 đến 32;%;tính;28 đến 30 [mốc nội bộ];vượt nhẹ, chấp nhận;cân dưới caster
K05;Khối lượng;Gia tốc làm nhấc caster;3,9;m/s²;tính;> 1;đạt;
F01;FIFO;Servo S3 chậm nhất vẫn nhả đúng một quả, thiết kế hiện tại;khoảng 420;°/s;mô phỏng;SG90 500 đến 600 không tải;dư ít;quay chậm khi gắn đủ tay
F02;FIFO;Như trên, khi hạ trục S3 7 mm (chạy lại đúng trục);≤ 200;°/s;mô phỏng;;0/20 ca sai, đã có trong bản nháp;gá thử 9 bóng × 20 lượt
F03;FIFO;Vùng không chốt nào chặn bóng, hiện tại / hạ 7 mm;29,3 / chồng 7,8;°;hình học;≤ 0;phải sửa;
F04;FIFO;Đường kính bóng chạy đúng;39,5 đến 41;mm;mô phỏng;bóng 40;đạt;đo 10 quả
F05;FIFO;Giới hạn nạp ở 90 vòng/phút;1 quả mỗi 1,13;s;bước cánh / tốc độ đai;;người lái phải nhấp nhịp;thử với bóng dày
F06;FIFO;Nạp khi bóng chen nhau;không kết luận được;;mô phỏng hỏng, bóng xuyên thành;;CHƯA BIẾT;thử thật bắt buộc
F07;FIFO;Bóng ở lại khay, có / không chặn tốc độ 1.100 mm/s, nảy 0,5;9/9 / 0/9;quả;mô phỏng;9/9;KHÔNG ĐẠT;
F08;FIFO;Vận tốc ngang đúng miệng máng S1: cũ / mới 36° / mới 65°;860 / 750 đến 880 / 580 đến 610;mm/s;mô phỏng;≤ 300 [mốc đề nghị];KHÔNG ĐẠT nếu không hãm;quay video
F09;FIFO;Hệ số nảy của bóng trong mã;0,10;;giả định trong mã;;gần như chắc chắn quá thấp;thả từ 30 cm, đo độ cao nảy
F10;FIFO;Miệng ống vải mở theo phương ngang ở 36° / 65°;26 / 40;mm;hình học;> 46 (bóng 40);KHÔNG ĐẠT, thay bằng chụp cứng;
F11;FIFO;Chụp cứng dài 60, máng 70°: vận tốc ngang khi ra;−300 đến 140;mm/s;mô phỏng, dải giả định;trong ±300;đạt sát;thả 20 quả, đếm quả trong ô 600
F12;Luật;Dài xe khi vươn máng có chụp;472;mm;tính từ CAD;≤ 500 (R01);đạt;đo bằng khung 500
F13;Xả bóng;Rãnh 3: máng 22° (đã thay bằng F18), mũi xe cách chân núi 0 đến 23;trên 80, tốt nhất 100 ở 12;% nằm lại, một quả;mô phỏng 3D Codex, 2D Claude;≥ 80 [mốc đề nghị];đạt;thả 20 quả
F14;Xả bóng;Rãnh 2: máng 34°, cách 26 (14 đến 42);100;% nằm lại, một quả;mô phỏng 3D Codex, 2D Claude;≥ 80 [mốc đề nghị];đạt, không tì sát núi;thả 20 quả
F15;Xả bóng;Rãnh 1: máng 62°, cách 6 (6 đến 9);93;% nằm lại, một quả;mô phỏng 3D Codex, 2D Claude;> 40 (hòa điểm với Rãnh 2);đạt, rất nhạy khoảng cách;thả 20 quả
F16;Xả bóng;Số quả thả liên tiếp khi xe đứng yên, Rãnh 3 / Rãnh 2;5 đến 6 / 4;quả;mô phỏng 3D Codex;;chưa hội tụ từ quả 4;thả liên tiếp, đếm
F17;Sân;Cao gờ so với đáy, Rãnh 1 / 2 / 3;10 / 16 / 15;mm;đo ảnh bản vẽ Onshape, ±2;;CHƯA ĐO núi thật;thước kẹp
K06;Khối lượng;Bản nháp CHE-TAO-QA9 đủ caster, vít, dây, 9 bóng;khoảng 3.800;g;thể tích CAD + đồ mua ước;3.000 [mốc nội bộ];VƯỢT, CHƯA CÂN;cân toàn xe
K07;Khối lượng;Riêng cụm leo;982;g;thể tích CAD;;bỏ thì mất 0,10 × tổng điểm nhiệm vụ;cân cụm
T12;Truyền động;Tăng tốc 1 m/s² ở 3,6 / 3,9 kg, động cơ yếu;69 / 75;% kẹt ở 6 V;tính Codex và Claude;≤ 70;3,9 kg VƯỢT nhẹ;đo mô-men TT
T13;Truyền động;Bắt đầu quay tại chỗ ở 3,9 kg, yếu / khỏe;95 / 46;% kẹt ở 6 V;tính Codex, ma sát giả định;≤ 70;yếu KHÔNG ĐẠT;đo lực xoay xe trên thảm
F18;Xả bóng;Rãnh 3 với 28°, d −12, quả 1 đến 4;100 / 88 / 86 / 75;% nằm lại;mô phỏng 3D, 101 ca;≥ 80 [mốc đề nghị];chưa hội tụ từ quả 2;thả 4 quả × 10 lượt
F19;Xả bóng;Dải d dùng được ở 28°;−14 đến +4;mm;mô phỏng 3D và 2D;;nên dừng ở −7 thay −12;chỉnh vít cữ trên núi thật'''
rows=[r.split(';') for r in R.split('\n')]
for r in rows: assert len(r)==9,r
with open(H+'/../BANG-SO-LIEU-QA9.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f); w.writerow(['Mã','Nhóm','Đại lượng','Giá trị','Đơn vị','Nguồn','Mốc so','Đánh giá','Cách kiểm trên xe thật','Số đo thật','Ý kiến phản biện']); [w.writerow(r+['','']) for r in rows]
md='| '+' | '.join(['Mã','Đại lượng','Giá trị','Nguồn','Mốc so','Đánh giá'])+' |\n|---|---|---|---|---|---|\n'
g=''
for r in rows: md+=f"| {r[0]} | {r[2]} | {r[3]} {r[4]} | {r[5]} | {r[6]} | {r[7]} |\n"
open(H+'/bang.md','w',encoding='utf-8').write(md); print(len(rows))
