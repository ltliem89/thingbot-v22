# Việc 6: kiểm trụ P1 mới và máng xả S1 mới (bản nháp CHE-TAO-QA9)

Ngày 28/12/2026. Hình học lấy từ `khung.py` lúc 13:00 và `xa_bong.py` lúc 13:02. `xa_bong.py` được sửa lại lúc 13:15; các kích thước máng tôi dùng (trục, dài, khung đầu máng) vẫn như cũ. **Chưa có gì được đo trên xe thật.**

> **Đã thay:** mục "Đặt lên núi" tính với núi bậc phẳng, không đúng núi thật. Dùng số trong `VIEC-7-NUI-THAT.md`.

## Kết luận

1. **Trụ P1 mới đạt với cánh nâng và đai.** Còn hai chỗ phải sửa: dây W02b đi xuyên qua đế, và cán cờ chỉ cách đầu trụ 1,7 mm.
2. **Ống vải như bản nháp không đạt.** Ở 36°, miệng khung chỉ mở 26 mm theo phương ngang trong khi bóng Ø40, nên vải buông thẳng sẽ chắn đường bóng.
3. **Đề xuất thay ống vải bằng chụp cứng dài 60 mm**, lót xốp mặt trước. Theo mô phỏng, chụp này dùng được cho cả ô Chữa Cháy và Rãnh 2, Rãnh 3.

## 1. Trụ P1 (ống Ø10 tại X −65, Z −48)

| Cặp đo | Khe nhỏ nhất (mm) | Đánh giá |
|---|---:|---|
| Đế P1A với cánh nâng cải tiến, cả vòng đai 610 (bước 0,5 mm) | 4,00 | đạt |
| Ống / đầu P1B với cánh nâng | 13,4 / 26,8 | đạt |
| Đế P1A với đai phải | 26,5 | đạt |
| Đế P1A với thanh ngang K4, với đệm động cơ BX2 | 1,50 / 1,50 | đạt, hai chi tiết đứng yên |
| Đầu P1B với đáy máng U | 0,72 | đúng ý bản vẽ, chêm đệm khi lắp |
| **Đế P1A và ống với dây W02b tuyến cũ** | **0, dây đâm xuyên** | **phải đi dây lại** |
| Đế P1A với dây W06 tuyến cũ | 2,7 | tuyến này sẽ bỏ, đi theo S4 mới |
| **Đầu P1B với cán cờ, tay cờ ở 133,5°** | **1,71** | **phải sửa** |

**Cách sửa**
- **Dây W02b, W06 và các dây khác:** không đi vào vùng X −83..−48, Y 44..75, Z −69..−27. Đây là khối đế P1A cộng thêm 3 mm. Đưa W02b vòng dưới đế rồi lên ở X khoảng −46. Tuyến cuối chốt khi có khay điện mới, vì đầu dây nằm ở khay cũ.
- **Đầu P1B:** cắt phẳng mặt ngoài tại X −72 (hiện là −74). Khe với cán cờ tăng lên 2,9 mm, thành quanh ống còn 1,9 mm. Không cắt sâu tới −71 vì thành chỉ còn 0,9 mm.
- Đầu vít khóa ống ở cao độ 290 cách cán cờ 5,0 mm, giữ nguyên được.

Độ cứng của trụ chưa được tính.

## 2. Tốc độ bóng ở miệng máng

Bóng vào máng ở 150 đến 300 mm/s, ma sát máng 0,15 đến 0,3, nảy 0,45 đến 0,75. Tất cả là giả định.

| Dốc | Ngang (mm/s) | Đứng (mm/s) | Nếu không hãm |
|---|---:|---:|---|
| 36° | 750 đến 880 | 780 đến 850 | lăn thêm 2,3 đến 3,2 m trên sàn phẳng |
| 65° | 580 đến 610 | 1.300 đến 1.370 | lăn thêm 1,0 đến 1,5 m |

Quãng lăn tính với cản lăn 0,02. Dốc 65° cũng chưa dưới 300 mm/s, nên phải có bộ hãm.

## 3. Ống vải Ø46, dài 90

Bốn vấn đề hình học, không phụ thuộc ma sát:
- **Kẹt ở miệng.** Khung cao 44,5 mm. Khi nghiêng, phần mở theo phương ngang chỉ còn 26 mm ở 36° và 40 mm ở 65°. Bóng nặng 2,7 g, khó đẩy được vải ra.
- **Ống không tròng được vào khung.** Chu vi khung khoảng 204 mm, ống Ø46 chỉ có 145 mm.
- **Quá dài khi lên núi.** Ở 36°, đáy ống cao khoảng 104 mm, thấp hơn Rãnh 3 (130 mm) và chỉ cao hơn Rãnh 2 (95 mm) 9 mm. Bóng nằm lại trong ống.
- **Hai độ dài khác nhau.** Tư thế 65° trong mã vẽ ống dài 109 mm, đáy cách sàn 35 mm, thấp hơn đỉnh bóng.

Tôi có mô phỏng ống vải với ma sát 0,2 đến 0,7 và vải 100 đến 400 g/m². Phần lớn ca ra dưới 380 mm/s theo phương ngang, nhưng có ca tới 720 và vài ca mô hình tự sinh năng lượng. **Không dùng các số này để kết luận ống vải đạt.** Mô hình cũng chưa tính chỗ vải gập ở miệng.

## 4. Đề xuất: chụp cứng

| Kích thước | Giá trị |
|---|---|
| Lòng chụp | 46 mm trước sau, 49 mm ngang (bằng lòng máng) |
| Dài | 60 mm tính từ mép đáy máng |
| Hướng | thẳng đứng khi máng dốc 65°, tức gập xuống 25° so với đáy máng |
| Mặt trước | lót xốp mềm khoảng 3 mm; lòng 46 tính sau khi lót |
| Dài xe khi vươn xa nhất | 472 mm, dưới 500 của R01 |
| Khi gấp −90° | cao 461, mép trước x 141, lọt khối xuất phát 300 × 500 |

Chụp là vật cứng nên không được hưởng phần vượt 10 mm dành cho vật liệu mềm.

### Thả vào ô Chữa Cháy

Tâm miệng chụp đặt giữa ô. Mỗi ô là số ca bóng dừng trong ±300 mm trên 24 ca.

| Dốc | Ngang khi ra (mm/s) | Cản lăn 0,01 | 0,02 | 0,05 |
|---|---:|---:|---:|---:|
| 65° | −60 đến 260 | 9 | 20 | 24 |
| **70°** | −300 đến 140 | **22** | **24** | **24** |
| 75° | −450 đến 40 | 18 | 24 | 24 |

Nên dùng **70°** thay cho 65°. Mô phỏng này chưa xét lệch ngang trái phải và bóng va nhau trong ô.

### Đặt lên núi (đã thay bằng VIEC-7)

Kích thước bậc núi lấy theo mô hình của đội, vì hình vẽ trong luật không đọc được bằng máy. Mỗi vị trí 8 ca, thử cả rãnh phẳng và rãnh có gờ 8 mm.

| Đích | Dốc | Mũi xe cách mép núi | Kết quả |
|---|---|---|---|
| Rãnh 3 | 20° | 35 đến 45 mm | 14/16 rãnh phẳng (2 ca chưa dừng hẳn), 16/16 có gờ |
| Rãnh 2 | 36° | 45 đến 55 mm | 14/16 rãnh phẳng (2 ca chưa dừng hẳn), 16/16 có gờ |
| Không có chụp | 16° đến 36° | mọi vị trí | phần lớn rơi xuống sàn |

Đến gần hơn khoảng 35 mm thì bóng tì lên bậc khi còn trong chụp, phải lùi xe mới nhả ra. Vì vậy cần cữ chặn hoặc vạch ngắm để dừng đúng khoảng cách. Rãnh 1 chưa có vị trí đạt.

## 5. Thử thật trước khi in

1. **Ma sát:** đặt bóng (dán hai quả với nhau để không lăn) lên tấm vải hoặc nhựa in, nghiêng dần. Ma sát bằng tan của góc bắt đầu trượt.
2. **Cản lăn:** cho bóng lăn từ dốc cao 20 mm ra sàn thi, đo quãng lăn. Cản lăn xấp xỉ 20 chia cho quãng lăn (mm), nếu dốc trơn và không nảy.
3. **Chụp:** cắt bìa cứng đúng kích thước trên, dán vào máng bìa dốc 70°, miệng cao đúng như xe. Thả 20 quả vào ô 600 × 600 kẻ băng dính. Đạt khi ít nhất 18 quả nằm lại.
4. **Kẹt:** thả liền 9 quả ở 20°, 36° và 70°. Không được kẹt quả nào.
5. **Núi:** đo cao và rộng từng rãnh, xem có gờ không, rồi thử lại khoảng cách dừng xe.

## 6. Góp ý phản biện đã xử lý

| # | Kết quả kiểm lại | Đã sửa ở |
|---|---|---|
| 1. S3 chưa hạ đúng trục | Đúng. Chạy lại: 0 mm sai 12/20, 3 mm 9/20, 5 mm 3/20, 7 và 9 mm 0/20 | VIEC-4 |
| 2. Lẫn hai mức mô-men | Đúng. Quy về 6 V còn 0,118; xe 3,0 kg cần 72% | VIEC-2 |
| 3. Thời gian tời | Đúng. 30 giây với động cơ khỏe, 46 giây với số trong mã | VIEC-2 |
| 4. Sót khe 1,05 mm ở bích P1 | Đúng. Đế P1A mới áp sát dầm nên khe này không còn | VIEC-4B |
| 5. Tốc độ miệng S1 | Đúng. Tại miệng là 860; số 912 đo khi bóng đã qua miệng khoảng 10 mm | VIEC-4 |
| 6. Khối lượng 2.983 g | Đúng là chưa trừ. Đổi hai servo bớt khoảng 10 g; UBEC và cầu H chưa có số riêng | VIEC-3 |

Chạy lại: `viec6/xuat.py`, `p1_moi.ts`, `p1_co.ts`, `p1_co2.ts`, `ong.ts`, `chup.ts`, `nui.ts`, `chot.ts`, và `viec4/s3_ha_truc.ts`.
