## 1. Kiểm tra độc lập cụm leo QA9 mới

Đã đọc các hàm được yêu cầu và `tinh_leo.py`, không sửa tệp. Tính theo hình học mã nguồn, chưa xét dung sai chế tạo và mô phỏng phần tử hữu hạn.

**Kết luận: Chưa đủ cơ sở mở khóa leo.** Đặc biệt cần xử lý chân W6, cơ cấu nhả cóc và đường tiếp cận xà.

### 2. Kiểm tra lại `tinh_leo.py`

Tải tĩnh 33,35 N, giật 100,06 N, lực mỗi nhánh 50,03 N, mô-men tang 775,5 Nmm, lực cóc 64,6 N. Đúng với sơ đồ hai nhánh.

| Chi tiết | MPa khi giật | Hệ số | Nhận xét |
|---|---:|---:|---|
| Trục tang C45 Ø8 | 34,84 | 10,05 | Đạt, cộng mô-men bảo thủ |
| Sống móc 3×18 | 19,15 | 6,27 | Đạt theo tiết diện giả định |
| Vành móc 3×11 | 38,04 | 3,15 | Sát yêu cầu |
| Trục puly M5 | 53,0 | 3,77 | Theo thép 200 MPa |
| Ép mặt răng cóc | 21,12 | 9,47 | Chưa kiểm uốn chân răng |
| Vít vai cóc M5 | 21,06 | 9,50 | Theo thép 200 MPa |
| W4 tại neo cáp | 3,08 | 38,9 | Đạt |
| Dải nhôm A | 17,44 | 6,88 | Giả định chia đều |
| Chân L15 sau | 7,43 | 16,15 | Giả định chia đều |

- Tải tĩnh bằng ⅓ ứng suất bảng, hệ số tương ứng gấp ba.
- Script dùng 640 MPa cho M5 và 150 MPa cho ống nhôm, không phù hợp mức thấp đã yêu cầu.
- M5 puly từ giữa tấm A tới tâm puly là **8 mm**, tính lại 65,2 MPa, hệ số **3,07**. Nếu ren nằm tại mặt chịu uốn sẽ thiếu.
- Tâm ổ tang thực tế khoảng y=±46, nhịp 92 mm, lực cáp cách gối 8,5 mm. Các cánh tay đòn trong script chưa khớp CAD.
- Tải cáp lệch phải, hai nhánh tại y=−37,5 và −26. Phản lực tổng gần 84,6 N bên phải và 15,5 N bên trái nếu lấy gối ±46. Không thể mặc nhiên chia F/4.
- Tốc độ TT yếu/khỏe tính đúng theo giả thiết hiệu suất 70% và đặc tuyến tuyến tính, lần lượt 5,11/10,89 mm/s, nâng 100 mm mất 19,6/9,2 s.

### 3. Các tiết diện còn thiếu

- **W3 PETG:** Giả sử góc áp lực 20°, lực ăn khớp hai cấp khoảng 43,4 và 16,3 N. Phản lực gối trong trục giữa ≤33 N, trục vào khoảng 5,8 N.
- Ép ổ Ø16 sâu 4,8 mm tương ứng ≤0,43 và 0,08 MPa. Vành dày 3,95 mm, ứng suất kéo danh nghĩa qua hai bên ≤0,87 MPa. Đạt cục bộ, chưa xác nhận uốn các nhánh nối trụ SO.
- **K3 dày 3 mm:** Nếu một vít M3 nhận 42,3 N theo phương ngang, ép lỗ 4,70 MPa, hệ số 3,40 theo PETG 16. Tải đứng truyền qua dải nhôm phải kiểm ép mặt và chọc thủng riêng.
- Nếu cả 84,6 N dồn một vít thì ép lỗ 9,4 MPa, hệ số 1,70. Nên dùng ống lót kim loại Ø6 ngoài, Ø3,4 trong, dài 3 mm tại các chân chịu tải.
- **Va xà 54 N:** M=26.298 Nmm tại z=163, phản lực W6=203,9 N, kẹp trên=257,9 N. Đúng.
- Ống ngoài 22×1,5 có Z=787 mm³, ứng suất 33,4 MPa, hệ số **3,59**. W5 theo giả thiết tải phân bố của script 24,9 MPa, hệ số 4,82.
- W6 bản chân 30×5 tính nguyên tiết diện 37,5 MPa, hệ số 3,20. Trừ hai lỗ còn rộng 23,2 mm thì 48,5 MPa, hệ số 2,47.
- **Thiếu kiểm liên kết W6:** Mô-men lật khoảng 4.690 Nmm, hai vít cùng x=−103 phải dựa vào phản lực tỳ đáy. Nếu tay đòn chỉ 5,5 mm, lực kéo mỗi vít tới 426 N. Cần kiểm cả hai chiều va.
- W6 nên thêm hàng M3 thứ hai cách hàng hiện tại ≥20 mm, bản chân dày 6 mm, dải nhôm đỡ liên tục. Ống ngoài hiện chưa vẽ lỗ ngang tương ứng vít z=34.
- **Bốn vít đầu W4:** Khi va, mỗi M4 chịu cắt khoảng 64,5 N, ứng suất 7,35 MPa theo diện tích ren 8,78 mm², hệ số von Mises 15,7. Taro sâu 12 mm đủ theo tải cắt danh nghĩa.

### 4. Chiều cóc và S5

- Cáp đi lên tại mép trước tang tạo mô-men **−y**, tức góc cực trong mặt xz tăng. Mặt đứng răng 35° chặn đúng chiều nhả.
- Mô-men lực răng quanh PIV có dấu ép chốt A và B xuống, đúng chiều tự ăn. Cần lò xo hồi từng chốt để bảo đảm bắt răng khi rung.
- S5 quay +20° đưa tâm chốt từ (−82,146) tới (−80,79,152,84), đúng chiều nâng.
- **Sai đồng bộ hình học:** Khi chốt cóc nâng 16°, tâm M3 trong hệ tai cóc ở cao độ tương đối −3,18 mm, trong khi để tiếp xúc đáy tai cần −5 mm. Chồng khoảng 1,82 mm.
- Sửa lệnh S5 xuống khoảng **14,5°** cho góc nâng 16°, hoặc cho phép cóc nâng khoảng 22,6° khi S5=20°. Cần quét tiếp xúc liên tục và nhả tải trước khi gạt.

### 5. Treo và tiếp cận xà

- Hành trình nâng cực đại 165 mm nếu mặt trên xà z=650. Đúng.
- Nâng 40/60/80/100/120/160 mm cho góc chúi 9,75/10,17/10,63/11,14/11,69/12,97°. Khoảng sáng theo danh sách script 14/33/52/71/89/126 mm.
- TB1 còn có vách tới x=129, z=3. Khoảng sáng thực theo điểm này ở mức nâng 160 giảm còn 125,3 mm.
- Với xà tròn Ø34, độ sâu giữ theo phương đứng khi chúi 10–13° khoảng 28,9–29,7 mm. **Không tự tuột chỉ vì chúi** trong mô hình tĩnh.
- Hai móc cách tâm nhau 54,5 mm, trọng tâm y=−2 nằm giữa hai móc. Xô ngang vẫn có thể trượt dọc xà hoặc mất một điểm tựa. Chưa có lực xô, ma sát và chiều dài xà để kết luận an toàn.
- Tiến tới xà Ø34 có đỉnh 650 cần vươn **trên 191 mm** để môi vượt đỉnh. Ở 215 mm, môi cao 674, đỉnh puly 626,5, vượt đáy xà 616.
- **Cửa tiếp cận thực khoảng 191–204,5 mm**, nên đặt 198 mm, có dư 7 mm phía môi và 6,5 mm phía puly, sau đó tiến vào rồi thu cột. Chưa kiểm toàn xe trên đường tiến.

### 6. S1, S4 và TB1

- Tấm thép S1 rộng 14, S4 rộng 13, dày 2. Uốn trong mặt tấm tại 1.100 Nmm cho 16,8/19,5 MPa, hệ số 11,9/10,2 trước khi trừ lỗ.
- Hai vít truyền ngẫu lực cách 32/28 mm chịu 34,4/39,3 N. Ép PETG S1 dày 2 và S4 còn 2,5 mm lần lượt 5,73/5,24 MPa, hệ số 2,79/3,05.
- TB1 môi 1,2 mm, giả sử tải tập trung trên dải rộng 20 mm, công-xôn 21 mm, kiểm bảo thủ tiết diện đều cho phép chỉ **1,83 N** với hệ số 2 và PETG 16. Nêm thực dày dần nên khỏe hơn.
- Nên tăng môi lên 2 mm, bo R1, thêm gân dưới phía sau môi. Chưa có tải va môi để xác nhận đạt.

**Ưu tiên sửa:** đồng bộ S5–cóc, bổ sung liên kết W6, dùng M5 vai trơn hoặc Ø6 cho puly, tăng vành móc lên 13 mm và đặt hành trình tiếp cận 198 mm. Chưa thể chứng nhận hệ số 3 toàn đường treo khi thiếu kiểm chân răng, neo cáp, liên kết tang–trục và tải lệch thực tế.