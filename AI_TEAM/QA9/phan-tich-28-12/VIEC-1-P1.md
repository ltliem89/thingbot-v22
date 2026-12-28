# Việc 1 · Khe hở thật của P1 (QA9 F1-610)

**Cập nhật cuối ngày 28/12:** đề nghị dời cột sang (−65, −48) đã được thay. Sau khi S4 đổi chỗ, giữ cột ở (−63, −43,3). Xem `VIEC-4B-P1-DAI-RULO.md`.

**Kết luận:** không in bản nào nguyên trạng. Lấy bản share9 (6eba29a) làm gốc, dời cột sang X −65, Z −48, dời dây W02b và kéo dài dây W06b. Bỏ P1 của main.

Đo khoảng cách tam giác với tam giác trên lưới mô hình, không dùng hộp bao. Cánh đi hết vòng đai 610 mm, bước 0,25 mm. Tay cờ quay 0–90°, bước 1°. Đã tự kiểm hàm đo bằng 5 cặp khối biết trước đáp số.

| Khe nhỏ nhất (mm) | main | share9 | share9, cột dời (−65, −48) |
|---|---:|---:|---:|
| Cánh M3 gốc | **0, chạm ở mọi pha** | 8,0 (pha 14,75) | chưa chạy riêng |
| Cánh M3 cải tiến | **0, chạm ở mọi pha** | 3,5 (pha 80,25) | 3,5 |
| Đai phải | **0, cột xuyên đai** | 5,68 | không đổi, chi tiết gần nhất là vít bích |
| Dây W06a | 23,3 | **0, cột xuyên dây** | 4,53 (nhỏ nhất của W06) |
| Dây W06b | 21,2 | **0,41** | ≥ 4,53 |
| Servo S4 (MG996R) | thân 3,5; gối đỡ tỳ vào cột | **0,45** | 2,93 |
| Servo S2, tay cờ 0–90° | 11,0 | 14,5 | chưa quét lại |
| Dây W02b | xa | 1,67 (kẹp dây) | **0,04, phải dời dây này** |

## Điều cần sửa
1. **Khe 0,5 mm giữa yên P1 và đai là báo động giả.** Đai nghiêng nên hộp bao của nó phình ra. Khe thật là 50,2 mm. Lỗi thật của main là cột P1 nằm trong đường đai và đường cánh.
2. **share9 làm S4 mất gối tựa.** Ở main, gối đối diện của S4 tỳ vào cột P1. Khi cột dời đi, gối này không chạm chi tiết nào khác, cách cột 27,4 mm. Cần giá đỡ riêng.
3. **Bích P1 của share9 không áp vào dầm phải**, hở 1,05 mm. Cần đệm 1 mm hoặc bích dày thêm, nếu không vít sẽ bẻ cong bích.
4. **Dây W06b quá ngắn ở cả hai bản.** Sau kẹp cuối có 28,7 mm, khi tay cờ lên 90° cần ít nhất 219,9 mm theo đường thẳng. Thiếu ngay từ khoảng 1°. Nên đi dây dọc tay cờ, có vòng chùng ở trục S4.
5. Thanh nối trên của share9 gần như chạm đáy máng (0,04 mm). Hạ 1 mm thì còn 1,03 mm.

## MG90S đổi sang SG90
S2 cách P1 14,5 mm ở share9. Hai loại có thân gần như nhau (theo số danh nghĩa, chưa đo), nên đổi loại không quyết định khe P1. S4 vẫn là MG996R.

## Giới hạn
Toàn bộ là số từ mô hình CAD. Chưa tính võng, rung, sai số in và độ lệch ngang của đai. Dây trong mô hình là đường vẽ cố định, dây thật sẽ khác. Vị trí (−65, −48) mới kiểm khe hở, chưa kiểm độ bền tay nối dài thêm. Số chi tiết: `viec1/quet.log`, `viec1/d_dexuat.log`, `viec1/pha_dai_*.csv`.
