# Việc C: độ bền các khớp in chịu lực lớn nhất

Đọc `../CHUNG.md`. Vật liệu in PETG: bền kéo theo lớp 40 đến 50 MPa, giữa các lớp chỉ 40 đến 60% số đó, E 1,8 đến 2,1 GPa [GIẢ ĐỊNH]. Ống nhôm Ø10×1 và cột ống vuông theo bản vẽ. Xe 3,0 kg.

1. Tự đọc toàn bộ bản vẽ, liệt kê các khớp chịu lực và xếp hạng: móc và đầu cột leo, gối tang M4, cóc hãm và chốt, chân cột bắt khung, gối bánh xe, trụ S1/S3, gá S4 và gốc tay cờ, đế P1, gối đai nâng.
2. Với 8 khớp nguy hiểm nhất: đường truyền lực, lực tính (treo tĩnh ×3 khi giật, xe đâm tường ở 300 mm/s dừng trong 5 đến 10 mm, servo MG996R kẹt 1,1 N·m, đai căng 8 N mỗi nhánh), ứng suất uốn, cắt, ép mặt lỗ vít, xé mép lỗ, kéo tách lớp theo hướng in ghi trong hàm `*_in()`. Ghi phép tính, tiết diện lấy từ dòng nào.
3. Hệ số an toàn mục tiêu: 2,0 tĩnh theo giới hạn giữa lớp, 3,0 với chỗ giữ xe khi treo. Đánh giá đạt hay không.
4. Độ võng: đầu cột leo, trụ S1, trục bánh.
5. Mỗi chỗ không đạt: sửa kích thước cụ thể (dày, bo góc, thêm vít, đổi hướng in), rồi tính lại sau sửa.
6. Chỗ nào nên mua hoặc làm bằng kim loại thay vì in.
Nếu bản vẽ thiếu chi tiết (chưa có gối hay móc) thì ghi THIẾU, không tự bịa.
