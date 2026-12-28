# Đo lại khe P1 với cụm S4 mới, và chốt cặp puly rulo

> **Bổ sung 28/12, 13:20.** Bản này bỏ sót khe 1,05 mm giữa bích P1 cũ và dầm phải (đã nêu ở VIEC-1). Bản nháp mới thay hẳn P1 bằng ống nhôm Ø10 với đế P1A áp sát dầm, nên khe đó không còn. Số đo trụ mới ở `VIEC-6-KIEM-BAN-NHAP.md`; phần P1 bên dưới chỉ đúng cho trụ cũ.

Đo bằng lưới thật giữa P1 trong `share9` (M3 cải tiến) và hình khối mới trong `CHE-TAO-QA9/src` (`tay_co.py` lúc 12:36, `truyen_dong.py` lúc 12:46 ngày 28/12/2026). Thư mục đó chỉ được đọc. Nếu hai tệp này đổi thì phải đo lại.

## Kết luận

- **P1: giữ cột tại X −63, Z −43,3.** Không cần dời cột sang (−65, −48) và không cần dời dây W02b nữa.
- **P1 hiện đâm vào má thang phải mới TH2.** Cắt ngắn cầu nối P1 tới X −59,5 và hạ tay nối trên 1 mm thì hết.
- **Puly rulo: đổi sang 20T/50T với đai 300 mm.** Rãnh né đai đang đề nghị trên dầm phải dùng được, không cần cắt sâu thêm.
- **Bỏ tay căng đai rulo.** Căng bằng cách xoay giá trục đảo chiều.

## P1

| Cặp đo | Trước khi sửa | Sau khi sửa |
|---|---|---|
| P1 với má thang phải TH2 | **0 (đâm nhau, 5 chỗ)** | 1,50 mm |
| P1 với cánh nâng, đủ vòng đai | 3,50 | **8,00** |
| P1 với đai 610 bên phải | 5,68 | 9,88 |
| Tay nối trên với máng U | 0,04 | 1,03 |
| Ngàm dưới với kẹp dây W02 / dây W02b | 1,67 / 3,07 | không đổi |
| P1 với tay cờ quét −6° đến 154° (bước 8°) | 10,66 (đế cờ) | không đổi |
| P1 với servo S4 mới | trên 15 | trên 15 |
| Dây W06 | tuyến cũ, bỏ | phải đi tuyến mới theo S4 |

Phần cần sửa:
- Ba thanh cầu nối `qa9_p1_bridge_*` và gân `bot_gusset`: mép trong từ X −55 / −56 lùi về **−59,5**.
- Hai bu lông dầm: đầu bu lông nằm trong X −62,5..−59,5, thân ngắn đi 4,5 mm.
- Tay nối trên `upper_link_x`: hạ 1 mm.

Khe 1,5 mm với TH2 là khe giữa hai chi tiết đứng yên, chấp nhận được khi in. Độ bền của cầu nối sau khi cắt chưa được tính. Chưa đo tay cờ ở các góc giữa hai bước 8°. Khe 10,66 mm đủ rộng để khó thành va chạm, nhưng đế cờ nên được quét lại khi chốt.

## Cặp puly rulo

| | 16T/40T, đai 290 | **20T/50T, đai 300** | 20T/50T, đai 304 |
|---|---|---|---|
| Tỉ số | 0,4 | 0,4 | 0,4 |
| Răng ăn khớp puly nhỏ | 7,7 | 9,5 | 9,5 |
| Lực đai so với 16T | 100% | 80% | 80% |
| Khoảng tâm | 116,75 | 114,60 | 116,61 |
| Xoay giá trục đảo chiều | 0,4° | 6,6° | 0,8° |
| Trục đảo chiều (Z, Y) | −1,60 / 67,94 | **0,55 / 67,99** | −1,46 / 67,95 |
| Đai đổi dài khi rulo nhấc 0 đến 10 mm | 0,30 mm | 0,31 mm | 0,30 mm |
| Đai có bán sẵn | không thấy | [có](https://www.digikey.de/en/products/detail/olimex-ltd/GT2-BELT300-6MM/22078288) | không thấy |

Puly 50T lỗ 5 mm có hàng thương mại ([Motedis](https://www.motedis.es/en/GT2-pulley-50-teeth-5-bore-for-6mm-belt), [Abra](https://abra-electronics.com/electromechanical/belts/gt2/mp-pg-50506.html)); chưa thấy nơi bán ở Việt Nam. Trục rulo trong mô hình là Ø6, nên phải khoan lại lỗ puly hoặc chọn loại lỗ 6.

**Đường đai với đai 300** (mặt lưng nhánh dưới, cao độ Y):

| Z | 0 | 20 | 40 | 52 | 60 | 80 | 95 |
|---|---|---|---|---|---|---|---|
| Lưng đai | 61,3 | 58,5 | 55,8 | 54,2 | 53,1 | 50,3 | 48,3 |
| Đáy rãnh trong `rail_ref()` | 52,7 | 50,9 | 49,1 | 48,0 | 47,3 | 45,5 | 44,1 |
| Khe | 8,6 | 7,6 | 6,7 | 6,2 | 5,8 | 4,8 | 4,2 |

- Đai chiếm X −86,5..−80,5, nên rãnh phải cắt hết bề dày dầm.
- Puly rulo có vành Ø36,8 (giả định vành rộng hơn răng 2,5 mm mỗi phía) nằm ở Z trên 96,6. Dầm kết thúc ở Z 95, nên còn 1,6 mm.
- Chân trụ cờ FA1 cao tới Y 42, đai thấp nhất phía trên nó là 54, nên không chạm.
- Trục đảo chiều xoay quanh trục BSLO với bán kính 20 mm nên hai bánh răng vẫn ăn khớp. Khoan rãnh cong từ 4° đến 9° để chỉnh căng.
- Đai chỉ đổi dài 0,3 mm khi rulo nhấc, nên không cần lò xo căng.

**Cần xử lý khi dựng:** mô hình có một tấm trong suốt 286 × 120 mm ở Z 133..135. Rulo Ø60 (tới Z 145) đã xuyên qua nó từ trước, và puly 50T cũng chạm 0,4 mm. Tấm này phải bỏ hoặc khoét, dù chọn cặp puly nào. Các chi tiết khác trong bán kính 3 mm quanh puly 50T cũng đã chạm puly 40T trong mô hình (tay đỡ, chặn, lò xo, ổ bi trên cùng trục): vùng X −87,8..−86 bị vành puly và tay đỡ rulo cùng chiếm, phải xê tay đỡ ra ngoài khoảng 2 mm.

Chạy lại: `viec4b/xuat.py` (Python của `cad`), `p1.ts`, `puly.ts`, `dai_rulo.ts`.
