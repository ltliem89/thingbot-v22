# Việc E: độ bền bản vẽ cuối của cụm leo

Đọc `../CHUNG.md` trước, nhưng việc này dùng bản vẽ MỚI trong `ban-ve/` (chụp 14:30 ngày 28/12/2026), không dùng `../ban-ve-chup-lai`. Chính: `ban-ve/leo_dien.py`, `khung.py`, `kich_thuoc.py`, `tay_co.py` (các hàm vẽ), hai tệp csv và README. Kết quả cũ `../C-ben-khop` tính trên bản CŨ, chỉ được xem cách tính, không được chép số.
Bên thiết kế nói hệ số thấp nhất là 3,6 khi giật gấp 3 với xe 3,9 kg. KHÔNG coi đó là đúng. Tự tính rồi nói khớp hay không.

Tải: xe 3,9 kg (chạy thêm 3,6 và 4,2), giật ×3 (thêm ×1 tĩnh, ×2). Cáp hai nhánh: xà, móc, puly móc, tang và mắt neo trên dầm W4. Kiểm lại lực từng nhánh khi đang cuốn, khi giữ bằng cóc, và khi cóc nhảy nửa răng (18 răng, hai chốt lệch nửa răng, tính quãng rơi và lực giật từ độ mềm của cáp và cột). Tính lệch tâm thật giữa puly móc y −37,5, tang, móc hai tấm và cột ở y 0. Xe chúi 0, 11 và 20 độ.

Phải tính hết, mỗi chỗ ghi dòng bản vẽ, tiết diện, lực, ứng suất, hệ số:
1. Hai tấm móc A/B: uốn cong quanh lòng móc (dầm cong), phần nối vào ống, hai bu lông M4 z 432 và 458, chia tải khi xà chỉ tì một tấm.
2. Ống trong 15×1,5 và ống ngoài 22×1,5: uốn, oằn khi vươn 201 (thử tới 208), chiều dài chồng còn lại, dập lỗ M4, khóa vươn.
3. Puly móc, bu lông M6 công xôn hay đỡ hai phía, ép lỗ trên tấm.
4. Cáp Ø1: bền phá hủy thường gặp của cáp thép và cáp bện khác, hệ số, mỏi uốn khi D/d của tang 30 và puly 27, đầu neo (mắt M4 trên W4, ống bấm, nút buộc), kẹp cáp trên tang.
5. Trục tang Ø8 hai gối F688ZZ: uốn cộng xoắn, độ võng, gối, má nhôm 3 mm.
6. Tang và 48T bắt với trục bằng vít hãm: mô men trượt của M3 và M4, một và hai vít, có và không có mặt vát trên trục; bánh cóc truyền mô men vào trục bằng gì trong bản vẽ? Nếu bản vẽ không ghi thì ghi THIẾU và đề nghị.
7. Bánh cóc 18 răng, chốt cóc 1,7 mm, vít vai M5: ép răng, cắt chân răng, uốn chốt, khi chỉ một chốt chịu tải; góc mặt răng có tự kéo chốt vào không, ở ma sát 0,05/0,15/0,3; gạt nhả bằng S5 khi còn tải cần mô men bao nhiêu so với MG996R.
8. W4, bốn vít CLP, W5, W6, chân L15, hai dải sàn KL A/B, vít xuống sàn in K3 và đường lực vào khung in PETG. Kiểm chỗ nhôm truyền sang nhựa.
9. Hai cấp bánh răng 18/48 và 16/48 module 0,75: uốn răng Lewis, POM, tải khi động cơ kẹt và khi giật; khoảng cách trục có khớp không.
10. Mỏi: 200, 1000 và 5000 lần leo. Nhôm và thép, có hệ số tập trung ứng suất ở lỗ và góc trong. PETG rão khi siết vít lâu ngày.
Với nhôm: tính cả 6061-T6 và loại mềm 5052-H32 hoặc 1050, vì chưa biết mua được loại nào. Ghi rõ loại tối thiểu cần mua.

Mục tiêu: 3,0 theo giới hạn chảy ở ca giật ×3 cho mọi chi tiết giữ xe. Cáp tính theo lực phá hủy, mục tiêu 5 so với tải tĩnh và 3 so với tải giật.
Kết luận phải có bảng xếp hạng từ yếu nhất, cột "đạt / chưa đạt / thiếu dữ liệu", và với mỗi chỗ chưa đạt một cách sửa có kích thước cụ thể đã tính lại. Nêu riêng thử tải tĩnh nào nên làm trước khi cho xe treo. Giả định quá bi quan thì nói ra và cho cả số ở giả định giữa.
