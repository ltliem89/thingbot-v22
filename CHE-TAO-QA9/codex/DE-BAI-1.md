Bạn phản biện độc lập thiết kế cơ khí robot QA9 trong thư mục CHE-TAO-QA9 (build123d, đơn vị mm, x trước, y trái, z lên). Chỉ đọc, không sửa tệp nào. Trả lời bằng tiếng Việt, ngắn, có số tính.
Đọc: src/kich_thuoc.py, khung.py, truyen_dong.py, nang_bong.py, thu_bong.py, xa_bong.py, leo_dien.py, tay_co.py, lap_rap.py. Kết quả cân: in đặc 1.857 g, hàng mua trong mô hình 1.586 g, tổng 3.443 g, chưa gồm caster, dây, vít, đai. Trọng tâm x -13, z 135; trục bánh chủ động x -70, caster x 80; mục tiêu 3.000 g vì động cơ TT dư ít mô-men.
Luật chính: tối đa 4 động cơ TT, 5 servo SG90/MG996R, pin nối thẳng ThingBot, không UBEC/cầu H, xuất phát 300x300x500, trong trận 500x300x850, tháo bóng được khi mất điện, không cạnh sắc.
Việc:
1. Tính độ bền sơ bộ (PETG, ứng suất cho phép 15 MPa, giữa lớp 8 MPa) cho 6 chỗ rủi ro nhất: tay cờ FA3 dài 228, trụ tay cờ FA1, mối nối giữa hai nửa má thang (4 vít M3 qua NB2), dầm trên W4 khi leo (cáp 2:1, xe 3,4 kg, hệ số động 2), lưỡi lược của máng NB7, chân cánh NB5 dán lên đai.
2. Tìm lỗi vật lý hoặc lắp ráp: vít không vặn tới được, chi tiết không lùa vào được, trục không bị chặn dọc, chiều quay sai, đai không lắp vào được, chỗ kẹt bóng. Mỗi lỗi nêu tệp, hàm, toạ độ và cách sửa.
3. Đề xuất bớt ít nhất 350 g mà không yếu khớp nối, xếp theo gam bớt được, mỗi dòng nêu chi tiết và thay đổi số cụ thể.
4. Phân biệt rõ điều đã tính với điều phỏng đoán.
