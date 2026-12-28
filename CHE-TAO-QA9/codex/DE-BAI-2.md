Tính lại độc lập độ bền và cơ cấu cụm leo QA9 trên bản vẽ MỚI trong thư mục này (build123d, mm, x trước, y trái, z lên). Chỉ đọc, không sửa tệp. Trả lời tiếng Việt, ngắn, có số tính, tối đa 70 dòng.
Đọc src/leo_dien.py (hàm cheek, feet, straps, beam, strap, ratchet, pawl, s5_arm, climb_lock, hook_plate, climb_top, bought), src/khung.py (deck), src/thu_bong.py (tray), src/tay_co.py và src/xa_bong.py (drive_plate, arm_local, chute_local), kiem_tra/tinh_leo.py. Chi tiết nhãn KL_ là kim loại (nhôm 6061/6063 hoặc thép), còn lại in PETG.
Yêu cầu giữ nguyên: cụm treo hệ số 3 khi giật gấp 3 (xe 3,4 kg, hai nhánh cáp là sơ đồ cố định), các cụm khác hệ số 2. PETG 22,5 MPa trong lớp nhân 0,71 thành 16 MPa giữa lớp ở mức thấp; nhôm 120, thép thường 200, C45 350 MPa.
Việc:
1. Kiểm lại từng phép tính trong tinh_leo.py, nêu chỗ sai hoặc thiếu. Tính thêm W3 (PETG, gối trong của trục giữa và trục vào), sàn K3 quanh lỗ vít có dải nhôm dưới, chân W6 khi cột va xà ngang 54 N ở z=650, vít trong đầu dầm W4.
2. Chiều quay: tang cuốn cáp ở mép trước (x=-80,3). Xác nhận chốt cóc chặn đúng chiều nhả cáp, tự ăn vào răng, và S5 gạt lên thì nhả.
3. Cân bằng khi treo: xe chúi quanh thanh xà, móc có tuột không khi chúi 10 đến 13 độ và khi bị xô ngang. Móc có chạm được xà khi xe tiến tới không (miệng móc hở phía trước, mép môi z 459 khi cột thu, vươn tối đa 215).
4. Tấm thép truyền lực S1, S4 (mô-men kẹt 1100 Nmm), khay TB1 môi trước dày 1,2 mm ở x=125.
5. Vị trí nào còn dưới yêu cầu: nêu kích thước sửa cụ thể. Phân biệt điều tính được và điều phỏng đoán.
