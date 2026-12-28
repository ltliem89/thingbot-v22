# Việc D: đặt bóng lên núi thật, có bóng nằm sẵn

Đọc `../CHUNG.md`. Chỉ ghi trong thư mục này. Không đọc `../../phan-tich-28-12`. Được dùng lại mã của bạn ở `../A-chup-mang/tinh.ts`.

**Phát hiện mới.** Núi thật không phải bậc đặc, cũng không có tấm nhô như `field.ts`. Mỗi rãnh là máng lõm chạy vòng quanh núi, có gờ ngoài cao 10 đến 16 mm và lòng rộng khoảng 40 mm, vừa một hàng bóng. Đỉnh là ống Ø53 nhô lên, lỗ Ø45. Mặt cắt trong `nui.json` (sai số ±2 mm). Mặt bằng là hình vuông bo góc méo; coi đoạn trước xe là thẳng dài 200 (R1), 130 (R2), 70 mm (R3), hai đầu cong đi vòng ra sau với bán kính bo 40 mm.

Xe: mũi xe x=145, trục máng S1 (114,5; 255), máng 132, chụp 60 mm gập 25°, lòng 46 × 49 (bản vẽ `../ban-ve-chup-lai/xa_bong.py`). d = khoảng cách từ mũi xe tới chân núi (r=203). d không được âm vì mũi xe thấp hơn gờ. Chụp không được chạm núi.

Mô phỏng 3D, bóng cầu rỗng Ø40, 2,7 g, có quay, ma sát, nảy và va bóng với bóng. Dải hệ số như việc A. Trả lời:
1. Một bóng, rãnh trống: quét góc máng 0 đến 80° và d 0 đến 100 mm cho R1, R2, R3. Cho mỗi rãnh góc tốt nhất, dải d dùng được, tỉ lệ nằm lại. Nói rõ nếu không tới được.
2. Thả lần lượt 1 đến 6 quả, xe đứng yên, mỗi quả cách nhau 1,5 s: quả thứ 2, 3… nằm lại bao nhiêu phần trăm, có đẩy quả cũ rơi không, có kẹt trong chụp không.
3. Như câu 2 nhưng xoay xe tại chỗ quanh giữa trục sau (x=−70) 5°, 8°, 12° giữa hai quả. Miệng máng lệch ngang y=100 so với tim xe, phải tính điều đó. Góc xoay nhỏ nhất đạt.
4. Lệch d ±5 và ±10 mm, lệch góc máng ±2° ảnh hưởng thế nào.
Kiểm mô hình bằng bài giải tay và chia đôi bước thời gian. Báo số ca bóng xuyên thành; loại các ca đó khỏi tỉ lệ và nói rõ.
Nộp `sim.ts`, `ket-qua.csv` (dưới 2 MB) và `BAO-CAO.md` tối đa 60 dòng. Tổng thời gian dưới 20 phút.
