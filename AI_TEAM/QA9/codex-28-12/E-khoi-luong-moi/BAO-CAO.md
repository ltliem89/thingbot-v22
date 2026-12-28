# QA9 — Sức kéo và tời
**Chọn TT khỏe nếu cần tự vượt gờ 2 mm.** Ở kịch bản giữa, cả năm tải đều qua với Ø26 ngay từ nghỉ ở cả bốn áp. TT yếu trượt hoặc dừng trước gờ này từ nghỉ với Ø26, kể cả 6,5 V. Ø40 vẫn không đủ ở 3,9 kg tại 6,5 V.
**Quay là điểm yếu khi sụt áp.** Ở mức giữa, TT yếu không khởi quay ở 4,5 V với mọi tải và ở 5,1 V với 3,6–3,9 kg. TT khỏe quay được. Khi cọ lớn và bám kém, cả hai đều có thể đứng yên ở mọi áp.
**Tời 8:1, hai nhánh** nâng được cả năm tải trong mô hình. Ở 3,9 kg, 4,5 V và η=0,55, TT yếu cần 76,4% kẹt, vượt ngưỡng 70%. TT khỏe cần 36,7%. Chưa xác nhận dòng cho phép của ThingBot.

## Chạy thẳng trên nền phẳng
Mỗi ô ghi yếu / khỏe, kịch bản giữa. Cột % theo thứ tự đều · 0,5 · 1 m/s². Các cột còn lại ở 6,5 V. Gia tốc đầu khi giới hạn 70% và cấp hết áp, tốc độ cuối, thời gian từ nghỉ và tổng dòng hai TT.
|kg|% 6,0 V|% 6,5 V|a70·a100 m/s²|m/s|1 m (s)|A đều·0,5·1|
|---|---|---|---|---|---|---|
|2.6|14.1·32.1·50.0 / 6.8·15.4·24.0|13.0·29.6·46.2 / 6.2·14.2·22.2|1.72·2.62 / 4.01·4.29|0.234 / 0.415|4.36 / 2.48|0.48·0.79·1.10 / 0.32·0.48·0.64|
|3|16.3·37.0·57.7 / 7.8·17.8·27.7|15.0·34.2·53.3 / 7.2·16.4·25.6|1.44·2.22 / 3.42·3.79|0.229 / 0.411|4.48 / 2.52|0.52·0.88·1.24 / 0.34·0.52·0.70|
|3.3|17.9·40.7·63.5 / 8.6·19.5·30.5|16.5·37.6·58.6 / 7.9·18.0·28.1|1.27·1.98 / 3.07·3.67|0.225 / 0.407|4.57 / 2.55|0.55·0.94·1.34 / 0.36·0.55·0.75|
|3.6|19.5·44.4·69.3 / 9.4·21.3·33.2|18.0·41.0·64.0 / 8.6·19.7·30.7|1.13·1.78 / 2.78·3.52|0.221 / 0.404|4.66 / 2.57|0.58·1.01·1.43 / 0.37·0.59·0.80|
|3.9|21.2·48.1·75.1 / 10.2·23.1·36.0|19.5·44.4·69.3 / 9.4·21.3·33.2|1.01·1.62 / 2.54·3.59|0.217 / 0.401|4.75 / 2.60|0.60·1.07·1.53 / 0.38·0.62·0.85|

## Quay 90° và vượt gờ
Yếu / khỏe, mức giữa. % quay đều · ngưỡng phá tĩnh. Thời gian và gờ ở 6,5 V. Mỗi cặp ký tự ghi nghỉ rồi đà 0,2 m/s. ✓ qua cả xe, × kẹt trước, S kẹt sau.
|kg|% 6,0 V|% 6,5 V|90° (s)|Ø26 1 mm|Ø26 2 mm|Ø40 1 mm|Ø40 2 mm|
|---|---|---|---|---|---|---|---|
|2.6|33.6·78.1 / 16.1·37.5|31.0·72.1 / 14.9·34.6|1.25 / 0.66|✓✓ / ✓✓|×✓ / ✓✓|✓✓ / ✓✓|✓✓ / ✓✓|
|3|36.4·78.9 / 17.5·37.9|33.6·72.9 / 16.1·35.0|1.30 / 0.63|✓✓ / ✓✓|×✓ / ✓✓|✓✓ / ✓✓|✓✓ / ✓✓|
|3.3|39.4·83.8 / 18.9·40.2|36.3·77.3 / 17.4·37.1|1.38 / 0.64|✓✓ / ✓✓|×✓ / ✓✓|✓✓ / ✓✓|✓✓ / ✓✓|
|3.6|42.2·88.0 / 20.3·42.2|39.0·81.2 / 18.7·39.0|1.46 / 0.65|✓✓ / ✓✓|×✓ / ✓✓|✓✓ / ✓✓|✓✓ / ✓✓|
|3.9|45.8·95.4 / 22.0·45.8|42.2·88.0 / 20.3·42.2|1.61 / 0.68|✓✓ / ✓✓|×✓ / ✓✓|✓✓ / ✓✓|×✓ / ✓✓|

## Tời
Yếu / khỏe. Mỗi bộ ba theo η=0,55 · 0,70 · 0,85. Dòng và thời gian ở 6,5 V. Riêng hai cột cuối theo chiều dài 60 · 80 · 100 mm tại η=0,70.
|kg|% 6,0 V|% 6,5 V|A tời|Cuốn cáp (s)|Nâng xe (s)|
|---|---|---|---|---|---|
|2.6|38.2·30.0·24.7 / 18.3·14.4·11.9|35.3·27.7·22.8 / 16.9·13.3·11.0|0.45·0.38·0.33 / 0.27·0.23·0.21|5.17·6.90·8.62 / 2.62·3.50·4.37|10.35·13.80·17.25 / 5.25·7.00·8.75|
|3|44.1·34.6·28.5 / 21.2·16.6·13.7|40.7·32.0·26.3 / 19.5·15.3·12.6|0.50·0.42·0.37 / 0.29·0.25·0.22|5.50·7.33·9.17 / 2.69·3.58·4.48|11.00·14.66·18.33 / 5.37·7.17·8.96|
|3.3|48.5·38.1·31.4 / 23.3·18.3·15.1|44.8·35.2·29.0 / 21.5·16.9·13.9|0.54·0.45·0.39 / 0.31·0.27·0.24|5.77·7.69·9.62 / 2.74·3.65·4.56|11.54·15.39·19.24 / 5.47·7.30·9.12|
|3.6|52.9·41.6·34.2 / 25.4·19.9·16.4|48.8·38.4·31.6 / 23.4·18.4·15.2|0.58·0.48·0.42 / 0.33·0.28·0.25|6.07·8.09·10.12 / 2.79·3.72·4.65|12.14·16.19·20.23 / 5.58·7.44·9.29|
|3.9|57.3·45.0·37.1 / 27.5·21.6·17.8|52.9·41.6·34.2 / 25.4·19.9·16.4|0.61·0.51·0.44 / 0.35·0.30·0.26|6.40·8.54·10.67 / 2.84·3.79·4.74|12.80·17.07·21.34 / 5.68·7.58·9.47|

Tải giới hạn lý thuyết (kg) ở 6 V theo cùng thứ tự η. Yếu 50% 3.40·4.33·5.26, 70% 4.76·6.06·7.36. Khỏe 50% 7.09·9.02·10.96, 70% 9.93·12.63·15.34.  
Tải giới hạn lý thuyết (kg) ở 6.5 V theo cùng thứ tự η. Yếu 50% 3.69·4.69·5.70, 70% 5.16·6.57·7.97. Khỏe 50% 7.68·9.77·11.87, 70% 10.75·13.68·16.62.  

## Cơ sở và giới hạn
[ĐO trên CAD nháp, mm] truyen_dong.py cho Ø65×22 tại x=−70, |y|=122. khung.py cho gá (80, ±109). thu_bong.py cho đáy z=3, dư tĩnh 1 mm trên gờ 2. leo_dien.py có tang Ø30 và hai nhánh. Theo đề dùng bán kính cáp 15,5 và caster Ø26.
[GIẢ ĐỊNH theo đề] x/z (mm) lần lượt 0/160, −12/150, −15/147, −18/145, −18/142. Chưa có cân từng cụm để thay số. Không xác định được vị trí gờ 2 mm nào của sân từ tài liệu đã cho. Cả hai gờ vuông là [GIẢ ĐỊNH].
[Thông số đề, chưa xác minh NHÀ SẢN XUẤT] yếu 0,145 N·m và 90 rpm ở 7,4 V, khỏe 0,245 và 120 ở 6 V. Mô-men kẹt và rpm không tải tỉ lệ áp. Mô-men giảm tuyến tính theo tốc độ. Bỏ qua quán tính rôto và tổn thất truyền động bánh ngoài cản lăn.
[GIẢ ĐỊNH] j=0/1/2 thuận lợi/giữa/bất lợi, ghép theo thứ tự. Cản lăn 0,02/0,04/0,08, bám 0,9/0,65/0,4. Tải trước p=(x+70)/150, tải sau khi tăng tốc bằng mg(1−p)+maz/150. Giới hạn bởi bám, mô-men và nhấc đầu. % yêu cầu có thể vượt khả năng, a100 là trần tránh nhấc bánh.
Quay quanh giữa trục sau. Cọ ngang caster nhân tải trước và tay đòn 150 mm, hệ số đầu 0,12/0,30/0,55 giảm theo hàm mũ về 0,03/0,08/0,18 với góc đặc trưng 0,04/0,10/0,20 rad. Cọ lốp bằng tải sau × bám × cánh tay 2/4/7 mm. Bán kính quán tính tại trọng tâm 90/110/130 mm. Thời gian đến đích chưa tính hãm.
Gờ chạm hai bên cùng lúc. Giữ 95/80/55% tốc độ sau mỗi va chạm, tích phân công qua cạnh và đoạn lấy lại đà. Dùng tải tĩnh, bánh cứng, bỏ qua dao động chúi và trượt biến dạng. Đà 0,2 là điều kiện đầu áp đặt. Ở mức giữa 6,5 V mọi tải đều qua cả hai gờ khi có đà, kể cả TT yếu.
[GIẢ ĐỊNH] dòng nội suy từ không tải đến kẹt. Yếu 0,05/0,12/0,20 đến 0,6/1,2/1,8 A, khỏe 0,06/0,10/0,16 đến 0,7/1/1,5 A. Chỉ dòng kẹt nhân tỉ lệ áp. Dòng lúc đóng hết áp ban đầu có thể tới dòng kẹt. Tải tời chỉ xét mô-men, chưa xét bền hoặc nhiệt.
Kiểm tay trước khảo sát. Công nâng 3 kg lên 1 m = 29,43 J, trượt 30° với μ=0,2 sau 1 s đi 1,603 m, dầm PL³/(3EI)=1/60 m. Sai số tương đối tối đa 2,51×10⁻⁹. Tời 3 kg ở η=0,70 cần 3×9,81×0,0155/16/0,70=0,04073 N·m. Sai số cân bằng công suất dưới 5×10⁻¹⁶.
Bước 1 xuống 0,5 ms lệch tối đa 0.2500 ms. Chia mỗi đoạn gờ 512 rồi 1024 phần, 0 trường hợp đổi kết quả. Tời tính trực tiếp, tốc độ nâng bằng nửa tốc độ cáp.
**Sửa bản vẽ nếu dùng Ø40**. Đặt tâm bánh z=20 thay 13 mm, nâng mặt gá 7 mm nếu giữ nguyên khoảng cách tâm–gá. Kiểm tra vùng quét và giữ đáy khay z≥3. Đo tải từng trục, lực kéo và phá tĩnh, áp và dòng M4 khi nâng, thử gờ 1/2 mm với hai hướng caster trước khi chốt.
Chạy lại bằng C:/3D/AI_TEAM/runs/bun.exe sim.ts. CSV có đủ 4,5/5,1/6/6,5 V tại TT. pct theo áp dòng dữ liệu, hậu tố 6V và 6.5V quy về áp tương ứng. A0–A2 là dải dòng độc lập. t90_s=−1 là không quay. ket_qua=0/1/2 là kẹt trước/sau/qua. dat_02=0 nghĩa là tốc độ đều dưới 0,2 m/s.
