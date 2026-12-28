# QA9 F1-610 · bản nháp chế tạo (28/12/2026) · CHƯA GỬI IN

- `STL/`, `STEP/`: 53 loại, 65 cái in 3D PETG (số lượng trong `bang_chi_tiet_in.csv`). Dài nhất 256 mm.
- `KIM-LOAI/`: 12 bản cắt phẳng DXF tỉ lệ 1:1 và 2 chi tiết phay STEP. Tên tệp ghi vật liệu và chiều dày. Thêm 4 đoạn nhôm góc L15x15x3 (hai đoạn dài 27, hai đoạn dài 22), lấy lỗ theo hàm `feet()`.
- `bang_mua_va_kim_loai.csv`: số lượng đồ mua có trong mô hình. Chưa có: caster, vít, đai, dây điện, dây thun kéo cột.
- Ảnh: `../anh/robot-truoc.png`, `../anh/robot-sau.png`. Mọi số trong tệp này là tính trên máy, chưa thử trên xe thật.

## Đo trước khi gửi in
Sửa số ở `../src/kich_thuoc.py` rồi chạy lại các tệp trong `src/`.

| Linh kiện | Cần đo | Đang giả định (mm) |
|---|---|---|
| Động cơ TT 1:90 | dày hộp số, hai lỗ bắt, trục dẹt | 18,8; lỗ cách nhau 17,3 và cách trục 18,5; trục 5,4 x 3,7 |
| MG996R | thân, tâm lỗ tai, độ lệch trục | 40,7 x 19,9; 49,5 x 10; 10,2 |
| SG90 | thân, tâm lỗ tai, độ lệch trục | 22,8 x 12,2; 27,8; 5,6 |
| Đĩa horn 25T, tay horn S5 | đường kính, vòng lỗ; lỗ cách trục | 26; 14; 20 |
| Khớp nối TT sang trục 5 | đường kính, dài | 11,4; 14 |
| Caster | lỗ đế, chiều cao | 28 x 22; 35 |
| Bo ThingBot | tâm bốn lỗ | 50 x 68 |
| Ổ có vành F688ZZ, F625ZZ | đường kính, vành | 16 x 5, vành 18 x 1 |
| Puly móc, xốp rulo | đường kính | đáy rãnh 26 đến 27; 60 và 32 |
| Thanh xà của sân | hình dạng, đường kính, 650 là mặt trên hay tâm | tròn, tối đa 34, mặt trên 650 |

## Số cho chương trình điều khiển
**Máng S1** (0° là nằm ngang ra trước, dương là chúc xuống). Lắp đĩa horn khi servo ở 90° và máng ở -10°. Khi đó góc servo = góc máng + 100, còn dư 10° ở mỗi đầu.

| Việc | Góc máng | Góc servo | Cách căn |
|---|---:|---:|---|
| Gập | -90 | 10 | |
| Rãnh 3 | 28 | 128 | tiến tới khi hai vít đỏ trên khay thu tì chân núi (d = -12) |
| Rãnh 2 | 36 | 136 | từ chỗ tì đó lùi khoảng 36 mm (được từ 24 đến 42) |
| Rãnh 1 | 62 | 162 | hạ máng trước, tiến chậm tới khi hai vít đỏ ở chụp chạm vách Rãnh 2 (d = 6) |
| Ô Chữa Cháy | 68 | 168 | mũi xe vào trong ô khoảng 100 mm |

d là khoảng cách từ mặt trước rulo tới chân núi; số âm là rulo đã nhô qua chân núi. Các vít cữ chỉnh ra vào khoảng 5 mm. Phải chỉnh lại trên núi thật vì mặt cắt núi mới đo trên ảnh, sai số khoảng 2 mm.
**Không dùng 22° khi tì núi:** khay thu thấp hơn rulo nên xe tiến sâu thêm được khoảng 18 mm so với giả thiết cũ, và ở đó 22° không vào quả nào trong mô phỏng.

Mô phỏng thả 6 quả liên tiếp, xe đứng yên, 41 ca (bộ mô phỏng của Codex), tỉ lệ nằm lại từng quả:
- Rãnh 3, 28°, d -12: 95, 98, 95, 88, 78, 54%. Khoảng d dùng được là -15 đến -8.
- Rãnh 2, 36°, d 24: 100, 85, 85, 90, 73, 2%. Thả tối đa 4 quả mỗi chỗ.
- Rãnh 1, 62°, d 6: 95, 93, 93, 98, 76, 76%. Lệch 3 mm vẫn được, xa hơn thì kém dần.

**Tay cờ S4** (0° là nằm ngang ra trước, dương là lên): gập 154, đưa tới 6,5, cắm -6,2. Tâm cán khi cắm ở x = 330,7. Khi vít cữ tì núi thì tâm lỗ ở khoảng 336, lệch 5 mm. Đế cờ côn nên có thể tự vào, chưa thử.

**Cóc S5:** 0° là khóa, 14,5° là nhả. Cuốn cáp lên vài mm cho hết tải rồi mới gạt. Mỗi chốt cần một lò xo nhỏ kéo về răng.

**Leo:** vươn cột 201 mm (từ 194 đến 208), tiến tới khi xà chạm cột, rồi cuốn cáp. Nâng 80 đến 100 mm là đủ; xe chúi khoảng 11°, điểm thấp nhất cách sàn khoảng 52 đến 71 mm. Thời gian cuốn 100 mm khoảng 9 đến 21 giây tùy động cơ. **Giữ khóa phần leo cho tới khi thử tải có dây bảo hiểm.**

## Đối chiếu tiêu chí
| Tiêu chí | Tình trạng |
|---|---|
| Xuất phát 300 x 300 x 500 (không tính cờ) | Mô hình đạt: 292 x 281 x 496 |
| Trong trận dài tối đa 500, cao 850 | Mô hình đạt: dài nhất khoảng 495 khi hạ tay cờ, móc cao nhất 704 |
| 4 động cơ TT, 5 servo, pin nối thẳng ThingBot | Đạt theo thiết kế |
| Các khối không chồng nhau, 53 chi tiết qua kiểm tra khả năng in | Đạt trên máy (còn cảnh báo cần đỡ khi in) |
| Bền cụm leo khi giật gấp 3 | Các tiết diện đã tính có hệ số từ 3,6 trở lên. Chưa tính mỏi, neo cáp, vít hãm tang |
| Khối lượng | Chưa đạt mục tiêu 3,0 kg: ước tính 3,6 kg, chưa gồm caster, dây, vít, đai |
| Thu, nâng, nhả từng bóng; đặt bóng; cắm cờ; leo | Chưa chứng minh, phải thử thật |

## In thử trước
XA6 và XA1 (chụp và máng, thử 20 bóng), TB1 với rulo (khay đã nâng lên 3 mm nên phải xem bóng còn vào không), NB5 dán lên đai (kéo bóc thử).

## Chưa có trong mô hình
Dây điện, caster, vít, đai răng, dây thun kéo cột vươn (dự kiến chạy trong khe 2 mm giữa hai ống), lỗ khoan trên ống cột, con lăn căng đai tay cờ. Chỉ chứa 9 bóng, người lái phải dừng thu ở quả thứ 9.
Dây servo S3 đi dưới đế P1, tránh vùng x -69 đến -27, y -83 đến -48, z 44 đến 75.
Bỏ cạnh sắc: vê mép mọi tấm kim loại, bọc cao su ở lòng móc và đầu vít cữ.
