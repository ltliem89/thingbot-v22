# Việc B: lực kéo bánh xe và leo xà ở xe 3,0 kg

Đọc `../CHUNG.md`. Xe 3,0 kg (chạy thêm 2,5 và 3,3), hai bánh chủ động Ø65 và hai caster. Động cơ TT 1:90 nối thẳng pin 2S qua ThingBot, điện áp pin 6,0 đến 8,4 V, có sụt áp trên cầu điều khiển (dải 0,3 đến 1,5 V).
Mô-men TT chưa đo. Dùng hai bộ: yếu (kẹt 0,145 N·m tại 7,4 V, 90 vòng/phút không tải) và khỏe (6 V: 120 vòng/phút không tải ở 0,10 A, kẹt 1,0 A, 0,245 N·m). Không trộn hai bộ. Quy đổi theo điện áp đúng cách.

Trả lời, mỗi mục cho cả hai bộ:
1. Chạy: tốc độ, gia tốc tối đa do mô-men và do bám bánh (hệ số bám 0,4 đến 0,9 trên thảm EVA), quay tại chỗ có kể lực cản caster, lên gờ 2 mm. Phần trăm mô-men kẹt, dòng, có nên giảm khối lượng không. Dùng mô phỏng theo thời gian.
2. Lật xe khi phanh, tăng tốc và khi tay cờ hay máng vươn: cần trọng tâm, dùng x 6, cao 120, lệch 20 mm về sau [GIẢ ĐỊNH] và chạy dải ±20 mm. Đọc vị trí bánh và caster trong `khung.py`, `truyen_dong.py`.
3. Leo (đọc `leo_dien.py`): thời gian nâng để xe rời sàn khoảng 260 mm và mức tối thiểu cần thiết để rời sàn, mô-men và dòng M4, lực cáp, độ lắc và góc nghiêng khi treo một điểm trên xà cao 650, lực lên cóc khi cắt điện, tụt bao nhiêu.
4. Thời điểm muộn nhất phải bắt đầu leo trong trận 150 giây (tele-op kết thúc 2:30) với dự phòng 30%.
5. Tỉ số truyền hoặc bán kính tang nên dùng để cả hai bộ động cơ đều đạt mô-men dưới 50% kẹt và nâng dưới 30 giây. Nếu không thể thì nói rõ.
6. Tổng dòng và sụt áp pin khi chạy cùng thu bóng, và khi 1 MG996R chạy cùng bánh xe. Nguy cơ mạch khởi động lại.
