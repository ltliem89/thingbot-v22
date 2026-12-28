# Claude kiểm lại báo cáo E (28/12/2026)

Mọi số là tính toán, chưa đo.

**Bác bỏ: "hai cặp bánh răng sai khoảng tâm".** Đề bài tôi giao ghi nhầm module 0,75. Hồ sơ gốc `src/domain/qa5ClimbPhysics.ts` dòng 106 dùng module 0,8. Với 0,8, khoảng tâm cần 26,40 và 25,60 mm, bản vẽ có 26,38 và 25,65 mm, tức là khớp. KHÔNG dời MID, INP như báo cáo đề nghị. Hệ số răng POM cấp cuối đổi từ 1,91 thành khoảng 2,2, lúc kẹt từ 1,15 thành khoảng 1,3.

**Xác nhận bằng tính tay (3,9 kg, giật ×3):**
- Dải sàn B: khi treo tự do, xe tự chúi 9 đến 10° để trọng tâm nằm dưới móc. Đường lực đi qua sàn ở x ≈ 6 đến 10, trong khi hai hàng chân ở x −97,5 và −52,5. Nếu chỉ hai hàng chân chịu mô men thì hàng B kéo khoảng 265 N, hàng A ép khoảng 150 N. Dải B chịu khoảng 260 MPa ở chỗ khoét, bằng giới hạn chảy 6061-T6, tức hệ số khoảng 1. `tinh_leo.py` chỉ tính F/4 nên bỏ sót mô men này. Số 0,24 của Codex là do nhân thêm tập trung ứng suất.
- Vít hãm tang: một vít M3 giữ khoảng 900 N·mm, cần 890 N·mm, tức hệ số khoảng 1.
- Bánh cóc trong `ratchet()` chỉ có lỗ tròn Ø8, chưa có gì truyền mô men vào trục.

**Hiểu lại:**
- Không cần khóa cứng cột ở độ vươn. Khi cuốn, cột phải thu vào được. Cần cữ chặn hành trình để cột không vươn quá.
- Hệ số 1,34 của hai bu lông M4 ở móc là khi ống cách không được siết chặt. Siết chặt với ống cách kim loại thì tốt hơn nhiều, phải thử.

**Chưa tự kiểm:** mũi chốt cóc 0,99, L15 2,03, W5 2,68, gờ K1/K2 0,30, tuổi mỏi.
