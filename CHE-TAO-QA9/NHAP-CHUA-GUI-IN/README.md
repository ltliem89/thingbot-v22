# QA9 F1-610 · bản nháp chế tạo (28/12/2026) · CHƯA GỬI IN

**CỤM LEO CHƯA ĐẠT, CHƯA ĐƯỢC ĐẶT LÀM.** Mọi bản vẽ của cụm này đã tách sang `CUM-LEO-CHUA-DUOC-DAT-LAM/`. Đồ mua của cụm leo cũng được đánh dấu "CHƯA ĐẶT" trong danh sách mua.

- `STL/`, `STEP/`: 50 loại, 62 cái in 3D PETG (số lượng trong `bang_chi_tiet_in.csv`). Dài nhất 256 mm.
- **Chờ quyết định giữ hay bỏ cụm leo rồi mới in K1, K2, K3**, vì nếu giữ thì dầm và sàn có thể phải thêm lỗ cho nẹp nhôm.
- Trong danh sách mua, 2 trong 15 ổ bi 625ZZ và 1 trong 3 khớp nối là của cụm leo.
- `KIM-LOAI/`: hai tấm thép 2 mm truyền lực cho servo S1 và S4, DXF tỉ lệ 1:1.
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
| Rãnh 3 | 28 | 128 | ngắm rãnh giữa máng vào tâm núi, tiến chậm tới khi vít đỏ bên trái khay chạm chân núi (d = -7) rồi dừng ngay |
| Rãnh 2 | 36 | 136 | từ chỗ tì đó lùi khoảng 31 mm (được từ 19 đến 37) |
| Rãnh 1 | 62 | 162 | hạ máng trước, tiến chậm tới khi hai vít đỏ ở chụp chạm vách Rãnh 2 (d = 6) |
| Ô Chữa Cháy | 68 | 168 | mũi xe vào trong ô khoảng 100 mm |

d là khoảng cách từ mặt trước rulo tới chân núi; số âm là rulo đã nhô qua chân núi. Chỉ vít trái chạm khi xả, vì máng lệch trái 100 mm nên vít phải nằm ngoài mặt phẳng của núi; đẩy mạnh sẽ làm xe xoay. Muốn hai vít cùng chạm thì phải đặt cữ giữa miệng thu, sẽ cản bóng. Vít phải ngắn hơn 10 mm, dùng làm cữ khi cắm cờ (d = -17). Các vít cữ chỉnh ra vào vài mm. Phải chỉnh lại trên núi thật vì mặt cắt núi mới đo trên ảnh, sai số khoảng 2 mm.
**Không dùng 22° khi tì núi:** khay thu thấp hơn rulo nên xe tiến sâu thêm được khoảng 18 mm so với giả thiết cũ, và ở đó 22° không vào quả nào trong mô phỏng.

Mô phỏng thả 6 quả liên tiếp, xe đứng yên, 41 ca (bộ mô phỏng của Codex), tỉ lệ nằm lại từng quả:
- Rãnh 3, 28°, d -7: 93, 90, 93, 78, 78, 76%. Khoảng d dùng được cho quả đầu là -14 đến 4. Lượt kiểm riêng ở d -12 với bước tính nhỏ hơn cho các quả sau thấp hơn (100, 76, 62, 54%), nên chỉ quả đầu là chắc. Thả tối đa 4 quả mỗi chỗ.
- Rãnh 2, 36°, d 24: 100, 85, 85, 90, 73, 2%. Thả tối đa 4 quả mỗi chỗ.
- Rãnh 1, 62°, d 6: 95, 93, 93, 98, 76, 76%. Xa thêm 3 mm còn khoảng 83%, nhưng gần thêm 3 mm chỉ còn khoảng 25%. Thà dừng hơi xa.

**Tay cờ S4** (0° là nằm ngang ra trước, dương là lên): gập 154, đưa tới 6,5, cắm -6,2. Tâm cán khi cắm ở x = 330,7. Khi vít cữ phải tì chân núi (tâm núi ở y = -87) thì tâm lỗ ở khoảng 331, thẳng với cán. Chưa thử thật.

**Cóc S5:** 0° là khóa, 14,5° là nhả. Cuốn cáp lên vài mm cho hết tải rồi mới gạt. Mỗi chốt cần một lò xo nhỏ kéo về răng.

**Leo:** vươn cột 201 mm (từ 194 đến 208), tiến tới khi xà chạm cột, rồi cuốn cáp. Nâng 80 đến 100 mm là đủ; xe chúi khoảng 11°, điểm thấp nhất cách sàn khoảng 52 đến 71 mm. Thời gian cuốn 100 mm khoảng 9 đến 21 giây tùy động cơ. **Các số leo này chỉ để tham khảo. Khóa phần leo, không treo xe: cụm leo chưa đạt độ bền.**

## Đối chiếu tiêu chí
| Tiêu chí | Tình trạng |
|---|---|
| Xuất phát 300 x 300 x 500 (không tính cờ) | Mô hình đạt: 292 x 281 x 496 |
| Trong trận dài tối đa 500, cao 850 | Mô hình đạt: dài nhất khoảng 495 khi hạ tay cờ, móc cao nhất 704 |
| 4 động cơ TT, 5 servo, pin nối thẳng ThingBot | Đạt theo thiết kế |
| Các khối không chồng nhau, 53 loại chi tiết (gồm 3 loại của cụm leo) qua kiểm tra khả năng in | Đạt trên máy (còn cảnh báo cần đỡ khi in) |
| Bền cụm leo khi giật gấp 3 | **Chưa đạt.** Hệ số 3,6 ghi trước đây sai cho cả cụm: dải sàn B, vít hãm tang và bánh răng 48 răng chỉ khoảng 1, bánh cóc chưa khóa với trục. Xem `CUM-LEO-CHUA-DUOC-DAT-LAM/DOC-TRUOC.md` |
| Khối lượng | Chưa đạt mục tiêu 3,0 kg: ước tính khoảng 3,5 kg, chưa gồm caster, dây, vít, đai; xe hoàn chỉnh khoảng 3,7 đến 3,8 kg |
| Thu, nâng, nhả từng bóng; đặt bóng; cắm cờ; leo | Chưa chứng minh, phải thử thật |

## In thử trước
XA6 và XA1 (chụp và máng, thử 20 bóng), TB1 với rulo (khay đã nâng lên 3 mm nên phải xem bóng còn vào không), NB5 dán lên đai (kéo bóc thử).

## Chưa có trong mô hình
Dây điện, caster, vít, đai răng, dây thun kéo cột vươn (dự kiến chạy trong khe 2 mm giữa hai ống), lỗ khoan trên ống cột, con lăn căng đai tay cờ. Chỉ chứa 9 bóng, người lái phải dừng thu ở quả thứ 9.
Dây servo S3 đi dưới đế P1, tránh vùng x -69 đến -27, y -83 đến -48, z 44 đến 75.
Bỏ cạnh sắc: vê mép mọi tấm kim loại, bọc cao su ở lòng móc và đầu vít cữ.

## Cách in để nhẹ mà không yếu khớp
- In 3 vách, ruột 15%: NB1, NB3, NB4, NB6, NB7, TB1, K4, K5, FA6, E1, E2, E3, FA1. Riêng FA1 đặc quanh ổ bi và lỗ vít.
- Các chi tiết còn lại: 4 vách, ruột 30%, đặc quanh ổ bi và lỗ vít.
- Trục rulo Ø6 và Ø5 và hai ống cách ở móc dùng nhôm. Trục thang, trục bánh và trục tang vẫn là thép.

## Tháo cụm leo mà không in lại khung
Toàn bộ cụm leo bắt vào sàn K3 bằng vít M3: bốn chân nhôm góc, chân cột W6 và hai dải nhôm dưới sàn. Có thể tháo hai má, cột, móc, tang, động cơ M4, W3, W7, W8 và servo S5. Khay ThingBot E1 vẫn giữ được bằng hai vít vào thanh ngang K4. Các lỗ thừa trên sàn để trống. Khi tháo, tải dồn ra bánh trước nhiều hơn, nên phải xem lại vị trí pin.
