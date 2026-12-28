# Việc A: bóng qua máng S1 và chụp cứng

Đọc `../CHUNG.md`. Bóng rỗng Ø40, 2,7 g (I = 2/3 m r²), thử thêm Ø39,5 và 40,6. Bóng vào đầu máng ở 100 đến 350 mm/s.
Máng: trục (114,5; 255), dài 132, lòng 49 (xem `xa_bong.py`). Chụp cứng: lòng 46 trước sau × 49 ngang, dài 60 từ mép đáy máng, gập xuống 25° so với đáy máng, mặt trước lót xốp 3 mm. Nếu bản vẽ khác số này thì dùng bản vẽ và ghi rõ.
Ba góc: 70° (ô Chữa Cháy 600×600 trên sàn), 36° (Rãnh 2 cao 95), 20° (Rãnh 3 cao 130). Núi 400×400 cao 160, năm bậc 15/50/95/130/160, lấy mặt cắt bậc từ `C:/3D/src/scene/field.ts`.

Mô phỏng 2D có quay và ma sát trượt/lăn, cộng thêm một bản 3D đơn giản hoặc phân tích để xét lệch ngang trái phải. Dải: ma sát 0,1 đến 0,5; nảy bóng với nhựa 0,45 đến 0,8, với xốp 0,1 đến 0,4, với sàn 0,5 đến 0,8; cản lăn 0,01 đến 0,05; dốc sai ±2° do servo.
Trả lời:
1. Vận tốc ra ở mỗi góc (ngang, đứng), và tỉ lệ bóng dừng lại trong đích.
2. Khoảng cách mũi xe tới mép núi nên dùng cho Rãnh 2, Rãnh 3 và độ sai cho phép.
3. Có góc và khoảng cách nào đạt cho Rãnh 1 (cao 15 hoặc 50, tự tra) không.
4. Chụp có kẹt bóng không, gồm bóng 40,6 và 9 bóng nối đuôi. Khe tối thiểu.
5. Kích thước chụp tốt hơn (dài, góc gập, lòng) nếu có, vẫn giữ luật dài 500 và gập 300×500.
