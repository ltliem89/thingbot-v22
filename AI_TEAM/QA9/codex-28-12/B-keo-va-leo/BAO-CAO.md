# QA9 B — Giữ khóa leo. Chưa cho xe tiến qua gờ 2 mm.
**Không có tỉ số hay tang nào bảo đảm cả hai TT dưới 50% kẹt và nâng 260 mm dưới 30 s.** Cột thiếu hành trình. Chốt cóc trên hình chưa chạm vành. Khay thu đụng gờ trước bánh.
Nên giảm còn 2,5 kg nếu giữ độ cứng và tải bánh sau. Lực nâng giảm 16,7% so với 3 kg. Tốc độ đều tăng ít. Giảm cân riêng lẻ vẫn không giải quyết leo.
## Cơ sở
Không có [ĐO] hay [NHÀ SẢN XUẤT] xác minh. Ngoài điều kiện đề, kích thước CAD nháp và g=9,81 m/s², đầu vào đều là [GIẢ ĐỊNH]. Kết quả là dự báo.
Chạy trong thư mục B bằng & C:/3D/AI_TEAM/runs/bun.exe sim.ts. CSV lọc theo group. q, frac là phần kẹt. Thời gian s, −1 ở t/t90 là không đạt. latest âm khi t dương là quá trận.
Tách hai TT sau hộp 1:90. Yếu 0,145 N·m, 90 rpm tại 7,4 V. Khỏe 0,245 N·m, 120 rpm tại 6 V. B=6/7,4/8,4 V, sụt cầu D=0,3/0,9/1,5 V. Ngoài power, B là áp có tải.
U=B−D. Mô-men kẹt Ts, tốc độ tự do ω0 và dòng kẹt Is cùng nhân U/Uref. ω=ω0(1−q), I=I0+(Is−I0)q. Bỏ sụt chổi than, giữ I0 gần cố định.
Khỏe I0/Is gốc 0,10/1 A. Yếu chưa biết, thử cặp 0,05/0,6 · 0,12/1,2 · 0,20/1,8 A. Mốc bảng 3 kg, U=7,4−0,9=6,5 V. Dải thấp/giữa/cao lấy giữa trừ khi ghi riêng. j hoặc p ghép cùng chỉ số.
Kiểm tra trước quét, sai số |số/tay−1|. Công nâng 3 kg lên 1 m = 29,43 J (6,7×10⁻¹⁶). Trượt 1 s trên dốc 30°, μ=0,2, s=g(sin30°−μcos30°)/2 (1,01×10⁻¹³).
Dầm công xôn F=10 N, L=1 m, EI=200 N·m², tích phân tải đơn vị so FL³/(3EI) sai 2,5×10⁻⁹. Vận tốc đều so nghiệm và khi chia đôi bước sai <4×10⁻¹⁵. Chỉ kiểm số học.
## Chạy trên EVA
truyen_dong.py và lap_rap.py cho tâm bánh (−70,±122,32,5) mm. khung.py cho tâm gá (80,±109,35), thiếu caster. Lấy tiếp xúc dưới gá, dịch x và |y| cùng −10/0/+10 mm khi xét lật.
R=32,5 mm. Phần tải sau f=(80−x)/150=49,33%. Cản lăn c=0,02/0,04/0,08 lần trọng lượng. μ=0,4/0,65/0,9. Bỏ quán tính rôto, giới hạn dòng và biến dạng lốp.
Tích phân 2 ms trong 10 s. F=2Ts(1−v/Rω0)/R. a nhỏ nhất trong F/m−cg, g(μf−c)/(1−μz/150), ngưỡng nhấc caster. Chạm ngưỡng phải hạ ga. trace ghi mỗi 0,1 s.
| Đại lượng | Yếu | Khỏe |
|---|---:|---:|
| v đều m/s ở 2,5 / 3 / 3,3 kg | 0,235 / 0,229 / 0,225 | 0,416 / 0,411 / 0,407 |
| a đầu m/s² cùng thứ tự | 2,74 / 2,22 / 1,98 | 5,74 / 5,05 / 4,56 |
| 1 m từ nghỉ, s | 4,48 | 2,52 |
| v khi U=4,5…8,1 V, m/s | 0,146–0,295 | 0,274–0,519 |
| a do mô-men cùng dải, m/s² | 1,42–2,86 | 3,38–6,39 |
| a sau giới hạn bám và lật, quét cả μ | 1,42–2,86 | 2,27–6,21 |
| Mỗi TT đều, % kẹt và A | 15,0% · 0,26 (0,12–0,41) | 7,2% · 0,17 |
| Cấp hết áp lúc đứng, % và A tức thời | 100% · 1,05 | 100% · 1,08 |
| Quay 90° từ nghỉ, s và tốc độ đều rad/s | 1,15 · 1,53 | 0,63 · 3,10 |
| Mỗi TT khi quay đều, % và A | 30,5% · 0,41 | 14,7% · 0,24 |
Trần bám dọc trước lật là 2,27/5,74/14,15 m/s². Quay quanh giữa trục sau, hai bánh ngược chiều. Cản caster 0,03/0,08/0,18 lần tải trước, tay đòn 185 mm. Cộng cản bánh sau được 0,292 N·m ở giữa.
Tích phân Jα=0,122F−Mcản, F giới hạn bám tĩnh. Bán kính quán tính quanh trọng tâm 90/110/130 mm. Cản lớn, pin thấp có thể chặn bộ yếu. Chưa tính cọ ngang lốp và đổi hướng càng.
**Gờ 2 mm**. thu_bong.py đặt đáy TB1 z=0,5 tới x≈133. Va trước caster. Nếu đã nâng khay, thử caster r=10/13/16 mm, cả cặp chạm vuông, từ nghỉ.
Xấp xỉ lực ngang = tải trục × √(4r−4)/(r−2) + cmg, r tính mm. Cập nhật độ dốc theo cung mỗi 0,1 ms. Tải trục cố định, không tính xung va hay đà. Bánh sau quy đổi lực vành gần đúng.
Ở r=13 cần 10,57 N trước và 6,52 N sau. Khả dụng yếu/khỏe 7,84/9,44 N. Cả hai dừng ở caster. Yêu cầu trước 135%/65%, dòng theo tải chặn tại kẹt 1,05/0,74 A nếu đủ bám.
Riêng trục sau cần 83%/40%, 0,90/0,49 A, qua cung trong 0,228/0,134 s. Khi trượt dòng thực phụ thuộc tốc độ bánh. Không dùng kết quả này để lao lấy đà.
## Lật, chung cho hai bộ
Xét x=6 và lùi 20 thành −14, quét ±20 quanh cả hai. Thêm y=−20/0/20 để bao lệch ngang, z=100/120/140 mm. Trọng tâm gập đã gồm tải. Thay đổi bằng tổng mᵢΔrᵢ/m.
tay_co.py quay 154° tới 90/6,5/−6,2°, khối lượng quy về đầu 228 mm là 80/160/240 g. xa_bong.py từ −90° tới 20/36/70°, 50/100/150 g tại 66/90/114 mm. Bỏ gia tốc khớp.
Ngưỡng tăng/phanh = g nhân khoảng cách tới trục sau/trước chia z. Ngang dùng nửa rộng nội suy trừ |y|. Gập mốc 6,21/6,05/9,44 m/s². Phanh bánh sau giới hạn bám g(μf+c)/(1+μz/L)=2,33 m/s² ở giữa.
Vươn cờ/máng/cả hai, ngưỡng phanh thấp nhất ở mốc 4,31/6,02/4,22 m/s². Quét hết, gập có thể nhấc trước từ 2,52 m/s². Cả hai mở có trường hợp X≈74 vượt caster x=70, tự chúi.
Bộ khỏe có thể nhấc trước ngay ở x=6 khi pin đầy. Bộ yếu cũng có rủi ro khi tải lùi. Giới hạn gia tốc theo tư thế, tránh phanh gấp khi mở. Đo lại trước khi chọn giới hạn.
## Leo một điểm trên xà 650 mm
leo_dien.py cho G=(48/16)(48/18)=8, tang Ø30 rộng 16, neo W4 (−108,−26,171). Thiếu móc, puly và tuyến cáp. Xét n=2 nhánh chịu lực và đối chứng n=1. r hữu hiệu 15,5/16/17 mm, η tổng 0,55/0,70/0,85.
T=mg r/(nGη), q=T/Ts. Tích phân 20 ms với dH/dt=rω/(nG), tải đều. H là độ thu theo cột. Bỏ kẹt ống, quán tính khởi động, cáp chùng và trợ lực lò xo. Cáp lý tưởng mg/n, quy hết tổn thất vào cáp mg/(nη).
| H=260 lý thuyết | Yếu | Khỏe |
|---|---:|---:|
| 2 nhánh, T=0,0420 N·m, cáp 14,7–21,0 N | 33,0% · 0,43 A (0,21–0,66) | 15,8% · 0,26 A |
| Thời gian 2,5 / 3 / 3,3 kg, s | 43,3 / 46,9 / 49,3 | 22,0 / 22,7 / 23,1 |
| 1 nhánh, T=0,0841 N·m, cáp 29,4–42,0 N | 66,0% · 0,74 A · 46,2 s | 31,7% · 0,41 A · 14,0 s |
| Cận dưới mgH/(ηTsω0/4), mốc / góc xấu, s | 41,47 / 121,13 | 12,10 / 35,35 |
Công suất cực đại ở 50%, yêu cầu nhỏ hơn 50% còn chậm hơn cận. Góc xấu 3,3 kg, 4,5 V, η=0,55, r=17. Với n=2 cần G>11,35 yếu và >5,45 khỏe. G=12 giới hạn 47,3%/22,7% nhưng mốc mất 60,4/32,0 s.
**Hành trình**. Cột ngoài z20…420, trong z30…440. Móc cao hơn đầu 0/20/40 mm cần vươn 210/190/170 mm. Tới đáy z20 chỉ thu tối đa 220/200/180 mm, còn phải tránh chốt z34. H=260 đòi đáy z≤−20. Không có lịch khả thi hiện tại.
**Treo**. Điểm treo cứng trên x=−124, y=0. D là lệch ngang tới trọng tâm, h=650−H. Góc cân bằng atan[D/(h−z)]. Con lắc chất điểm thả từ thân ngang, không tắt dần, biên quanh cân bằng bằng góc này.
H=260 cho 25,7° (17,2–31,2°), cực trị từ thân ngang 51,4°, trọng tâm quét 260 mm, chu kỳ nhỏ 1,10 s, phản lực đáy cung 35,3 N. Mô hình tự do chỉ là kịch bản, sàn chặn lắc lúc đầu.
Bao đáy gập tới x=133, |y|=133, z=0. Chiếu góc xa nhất theo hướng nghiêng được e. Hở ≥650−√(h²+e²). H=260 còn ít nhất 170 mm trong quét. Muốn hở 260 theo bao cần H≈357–379 mm, chọn thử 380.
Nếu giữ ngang chỉ cần H>0 trên nền cứng. Treo tự do cần vượt 53–63,3 mm theo bao trước tụt. H=70/80/90 cho hở tối thiểu 6,5/15,4/24,3 mm. Chọn thử 80, chưa chứng nhận rời sàn.
**Đồng hồ**. Giây từ đầu trận = 150−1,30×(chuẩn bị+nâng). Chuẩn bị 3/6/10 s. Với 6 s, n=2, H=80 mất 14,43/6,98 s, bắt đầu chậm nhất 2:03/2:13 (yếu/khỏe, làm tròn xuống).
Góc xấu H=80 mất 45,18/12,11 s, chuẩn bị 10 s thì bắt đầu trước 1:18/2:01. Nếu sửa đủ hành trình, mốc H=260 bắt đầu 1:21/1:52, H=380 bắt đầu 0:53/1:39. Chưa gồm lỗi móc phải làm lại.
**Mất điện**. Vành cóc Ø20 đỉnh z136, hai khối chốt thấp nhất z138,5 và 137,5. Chưa thấy răng thật hay hành trình gài. Có thể tuột hết. Không coi hai chốt chia tải.
Nếu gài chắc, bán kính ăn 8/9/10 mm, tải tiếp tuyến một chốt mgr/(nρ). Mốc 2 nhánh 26,2 N. Rơ 0/0,5/1 bước trong 18 răng tụt 0/1,40/2,79 mm. Một nhánh 52,3 N và tối đa 5,59 mm.
Hãm trong 0,2/0,5/1 mm quy về xe, lực trung bình bằng tải tĩnh nhân (1+tụt/quãng hãm), tới 391 N ở mốc hai nhánh. Chưa biết đỉnh, góc răng, độ giãn và độ bền.
## Điện 2S qua ThingBot
power giải lặp U=B hở mạch−IRp−D. Rp cả pin, dây, công tắc 0,08/0,18/0,35 Ω. j=0/1/2 ghép c, dòng yếu, nền 0,10/0,20/0,35 A, tải M3 20/50/100% hoặc một MG996R quy về pin 0,5/1,2/2,5 A.
M3 kéo chung thang và thu qua đảo chiều 20T. roule chạy đều, depart hai bánh khởi động, bloc thêm kẹt M3 nếu có. Mỗi ô dưới là tổng A / sụt V lúc đều rồi lúc khởi động.
| Tải | Yếu | Khỏe |
|---|---:|---:|
| Bánh + M3 | 1,29 / 0,23 → 2,70 / 0,49 | 1,12 / 0,20 → 2,75 / 0,50 |
| Bánh + MG996R | 1,92 / 0,35 → 3,31 / 0,60 | 1,74 / 0,31 → 3,36 / 0,61 |
B=6 V, D=0,3 V, Rp=0,35 Ω, j=2 lúc đề, điện áp vào bo với M3 còn 4,74/5,05 V, với MG còn 4,32/4,51 V. Nguy cơ reset cao. Chưa có ngưỡng bo, dòng giới hạn, đặc tính nguồn servo và xung PWM. Khởi động lệch nhau.
## Sửa gì trên bản vẽ và đo thật
- Nâng toàn bộ mép và đáy TB1 từ 0,5 lên ≥3 mm, kiểm lại thu bóng. Bổ sung caster Ø26 tại (80,±109), mặt gá z35. Đo vệt tiếp xúc khi xoay, lực kéo, μ, cân từng bánh ở mọi tư thế.
- Vẽ đường cáp 2 nhánh, móc và chặn hành trình. Nếu giữ mục tiêu hở 260, thiết kế lại cột nhiều tầng có hành trình hữu dụng ≥380 mm, khoảng móc–sàn xe thu còn 270 mm. Kiểm gập 300×300×500, mở 500×300×850.
- Vẽ răng cóc bước 20°, đưa mũi chốt tới bán kính 9 mm quanh (−96,126), y=18. Kiểm quét nhả, chống bật và thử cắt điện có dây giữ độc lập. Đo tụt, lắc, ma sát cột, bán kính từng lớp và thời gian móc.
- Đo riêng từng TT trên bàn tải, rpm, dòng, mô-men theo áp, nhiệt và sụt cầu. Ghi đồng thời áp pin, bo và ray servo bằng máy hiện sóng. Giữ nối thẳng ThingBot và chỉ dùng lò xo vươn cột.
