# F1-610 · Kiểm tra M3 thu và nâng bóng · 27/12/2026

**Chưa duyệt in cả cụm.** Giữ cấu hình thử 90 vòng/phút ở đầu ra M3 có tải. Ưu tiên sửa môi hứng, lá chặn, gối nhún, tải trọng trục và đường đai trước khi tăng tốc.

Đọc kích thước từ [Google AI Studio](https://aistudio.google.com/apps/e765b043-58c6-4fe8-bed7-bef058ebd253?showAssistant=true&showPreview=true), buildF1FullRobot.ts, m3Physics2D.ts và bảng Thử M3. Số dưới đây thuộc bản thử M3 Cải tiến. Chưa đo mẫu vật. Đơn vị mm, g, N. Y lên, Z phía trước, X sang trái, sân Y=0. Dùng bóng 2,7 g, Ø40 danh nghĩa. Hai cỡ biên là tình huống thử.

## Đo lại trên mô hình

| Chi tiết | Kích thước và vị trí | Nhận xét lắp ráp |
|---|---|---|
| M3 TT vàng 1:90 | 64,50 × 22,40 × 18,80, mặt hông 22,30. Trục đơn Ø5,40 dẹt 3,70 nhô 9,10. Hai lỗ Ø3 cách 17,30 | Theo số người dùng cung cấp. Gá hai vít và đai ôm thân, khớp nối sang trục đỡ riêng. Chưa đo mô-men |
| Rulo trước | Ø60 × 160, Y62 Z115, nhún 10, mút cho phép nén 4,5. Trục Ø6 × 194, X −104…90 | Trước cùng Z145. Muốn dài ≤295 thì mọi chi tiết phía sau phải ở Z≥−150 và không có chi tiết khác nhô thêm phía trước |
| Rulo phụ | Ø32 × 52, X−20 Y55 Z68, nhún 14, mút 3,5. Trục Ø5 × 136, X −120…16 | Gối X−52 và 12. Puly X−97 cách gối gần nhất 45. Hai mặt rulo cách tối thiểu 1 khi ngang tâm |
| Môi và dốc | Z132→108 cao 0→2,5 góc 5,95°. Đoạn phẳng tới Z104. Dốc rộng 54, Z104→34 cao 2,5→19,5 góc 13,65° | Mô hình 2D chia dốc thành 4 đoạn, sai khác cao độ danh nghĩa tới 0,05. Tâm bóng Ø40,5 chỉ được lệch ±6,75 tại họng nếu hai bên là vách đứng |
| Lá chặn | X−20, rộng 38, Z64, Y14…42. Mô hình dày 0,8, dự kiến PET 0,15 | 2D cho đi một chiều lý tưởng |
| Truyền thu | Đảo chiều 1:1 rồi GT2 16T→40T ở X−83,5. Tâm cố định Y67,92 Z−1,74. Nhánh phụ 38T→16T ở X−97 | Bề rộng 6. Phải kiểm tra cả bầu puly, vít và vành |
| Thang | 2 GT2 610×6, 4 puly 36T, tâm dưới Y48 Z0, trên Y310,22 Z60. 5 cánh L chẻ, mỗi 61 răng | C=(610−36×2)/2=269. Độ cao trục tăng 262,22. Chỉnh đồng pha hai đai |
| Cầu đỉnh | Z57→44→28, mặt Y≈324,38→321,10→317,73. Lược 13 trong khe 16, cầu sau rộng 50, dày 2,5 | Dốc khoảng 14,2° và 11,9°. Dư 1,5 mỗi bên trước sai số, cần thử độ đảo cánh và võng lược |

Bản gốc dùng Y67 cho rulo trước, phụ Ø22 thụ động Y51,5 Z72,5 và 10 cánh. Với Ø40 trên kệ Y5, từ lúc rời rulo phụ tới biên quét cánh còn khoảng 3,17 mm không có lực kéo chủ động. Biên quét chỉ cho biết vị trí có thể gặp cánh.

## Đối chứng trong Studio

3D Studio → F1 toàn xe → 610×6 → Thử M3 → Đa pha × 3Ø. Mỗi dòng gồm 3 cỡ 39,5 / 40 / 40,5 × 8 pha. Bản mới bắt đầu ở Z156 với vận tốc −80 mm/s, pha hiển thị 0, 15, 31, 46, 61, 76, 92, 107 mm.

| Bản và vòng/phút | Vào vùng U | Thời gian một bóng (s) | Đỉnh tâm Y | Xuyên số lớn nhất |
|---|---:|---:|---:|---:|
| Gốc 90 | 0/24 | 8 kẹt, 16 quá giờ | — | — |
| Mới 60 | 0/24 | 24 kẹt thu | — | — |
| Mới 90 | 24/24 | 5,13–6,25 | 346–352 | 1,74 |
| Mới 120 | 24/24 | 3,75–4,49 | 365 | 1,44 |
| Mới 183,33 | 24/24 | 2,43–2,98 | 375–376 | 2,12 |

Thành công khi tâm tới Z≤10 trong khoảng Y từ mặt đầu U−25 đến +45. Hết giờ ở 7,5 s. Báo kẹt khi tích lũy hơn 1,5 s tốc độ dưới 6 mm/s sau 0,35 s. Độ xuyên là sai lệch tiếp xúc của mô hình mềm. Cần chừa tới Y≈372,25 / 385,25 / 396,25 tương ứng ba mức đạt, cộng dự phòng. Đối chiếu chiều cao hợp lệ theo luật và vật cản thực. Không coi vùng nhận là bằng chứng bóng đã nằm yên. Chưa kiểm tra chín bóng đồng thời, lệch ngang, tải động cơ, độ trượt đai hay hành trình xả. Cảnh 9 bóng chạy theo quỹ đạo riêng.

## Cân bằng lực và tốc độ

- Với n vòng/phút, v thang = 72n/60. Ở 90, thang 108 mm/s, rulo trước 36 vòng/phút và 113,1 mm/s, phụ 85,5 vòng/phút và 143,3 mm/s. Phụ nhanh hơn 26,7%. Nếu không trượt giữa nền cố định và rulo, tâm bóng đi xấp xỉ nửa tốc độ mặt rulo. Theo dõi trượt khi đổi tiếp xúc. Thử 32T→16T nếu bị mài hoặc bắn bóng, khi ấy phụ 120,6 mm/s và phải tính lại đai.
- Khoảng cánh 122 mm cho 1,13 s/cánh, trần lý tưởng 53,1 bóng/phút. Chín bóng chạm nhau đi tới ở 80 mm/s cách nhau 0,50 s. Nếu không có hàng chờ, giới hạn tiếp cận khoảng 35,4 mm/s ở 90 vòng/phút, tương đương bánh Ø65 khoảng 10,4 vòng/phút. Đề xuất thử 25–30 mm/s khi gặp cụm bóng hoặc dừng chờ cảm biến. Cần chạy lại vì mô phỏng hiện khởi đầu 80 mm/s. Không chạy xe 306 mm/s vào hàng bóng liên tục.
- Trọng lượng một bóng 0,02649 N, thành phần xuống dốc thu 0,00625 N. Nâng tâm từ 20 lên 337,73 cần tối thiểu 0,00842 J/bóng, 9 bóng 0,0757 J. Ba bóng cùng đi lên đoạn thẳng cần khoảng 0,00089 N·m trên trục 36T, chưa tính đai, gối, ép mút, quán tính và kẹt. Chín bóng thêm 24,3 g.
- Tại 90, tính mô-men quy về M3 lý tưởng bằng 0,01146 F_thang + 0,012 F_trước + 0,0152 F_phụ (lực tiếp tuyến N, kết quả N·m). Chia từng nhánh cho hiệu suất tương ứng và cộng ma sát, mô-men tăng tốc. Đo lực kéo và vòng tua khi mang tải. Không suy mô-men từ tốc độ không tải.
- Với chiều cao mặt dốc h(u), tâm trục Z,Y, bán kính rulo r và đường kính bóng D, độ nâng cần nếu mút cứng là max theo u của h(u)+√((r+D)²−(u−Z)²)−Y. Kết quả trước 9,65 / 10,15 / 10,65 và phụ 13,36 / 13,87 / 14,39. Ở Ø40,5 phải có mút hoặc tăng hành trình, kể cả khi chưa cộng dung sai.
- Studio giả định μ=0,98, k lò xo 0,025 N/mm, nén trước 0,8, k mút 0,085 N/mm. Mô hình cộng lực mút và lực lò xo trong tiếp xúc. Với gối di động, phải giải cân bằng lực theo trục trượt, tính cả trọng lực và lực căng đai. Không dùng tổng lực đó để đặt mua lò xo.
- Giả sử trục thép đặc 7,85 g/cm³, hai trục nặng 43,06 và 20,96 g, tổng 64,02 g, tăng 13,18 g so với Ø6×186 và Ø5×62. Riêng trọng lực trục 0,422 và 0,206 N đã vượt tiền tải mô phỏng 0,020 N mỗi cụm nếu trục cùng nhún. Thử ống Ø6/4 và Ø5/3 có đầu đặc tại gối, khối lượng phần ống lý tưởng giảm 26,7 g trước khi thêm đầu trục. Kiểm tra võng, vít hãm và cân cụm thật trước khi chọn lò xo bù. Chưa đủ số liệu cập nhật tổng cân toàn xe.

## Sửa trước khi chế tạo

1. Môi 3D đang là tấm 2,5 nghiêng với mặt trên bắt đầu ở Y0. Đáy thấp nhất ≈−2,49. Thay bằng nêm vát đáy phẳng, lưỡi mỏng thay được. Thử khe sân 0,5 và 1,0 dưới tải, kiểm tra cả khi phanh. Thiết kế lại góc nối sau khi đổi khe.
2. Ở Z64, đáy rulo phụ lúc nghỉ Y=55−√(16²−4²)=39,51. Lá cao tới 42 chồng 2,49. Thử hạ mép trên tới Y38, kiểm quỹ đạo uốn và chống lùi. Gối phụ đang vẽ rãnh 14 × 4 bằng khối đặc. Với trục Ø5 chạy 14 phải khoét lỗ dài tối thiểu 19 × 5 trước dung sai hoặc dùng con trượt mang ổ riêng. Kiểm tra cả gối trước Ø6 hành trình 10.
3. Đai hở hai puly GT2 có d=|T1−T2|/π, L=2√(C²−d²)+T1+T2+2d asin(d/C). Đai chính cần 289,98–290,28. Bố trí chỉnh tâm về gần hơn trước khi thêm tăng đai. Đai phụ C=47…49,98, L=149,05…154,94, nghỉ 150,07. Không chốt 150 cố định. Thử đường đai 156 với tăng đai bù 1,06…6,95 chiều dài đường chạy, không đồng nhất với hành trình con lăn tăng đai. Kiểm tra lực tác động lên gối nhún và góc ôm trước khi mua.
4. Làm mẫu riêng cụm thu và chân thang. Cân từng cụm nhún, đo lực theo hành trình và lực bắt đầu trượt. Đo rpm, điện áp tại M3 và dòng khi không bóng, khi qua dốc và lúc 2 bóng vào sát nhau. Thử giữa, hai mép và bóng xiên. Sau đó thử 10 chu kỳ nạp 9 và xả từng quả, ghi thời gian, số kẹt, rơi, xả đôi và nhiệt độ. Chỉ chọn 120 nếu còn đủ khoảng trống và không tăng lỗi. Đây là kế hoạch thử, chưa có số đo thật.
