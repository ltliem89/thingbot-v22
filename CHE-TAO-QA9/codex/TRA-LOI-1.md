# Phản biện cơ khí QA9

**Kết luận: chưa nên gửi in toàn bộ.** Tôi đã đọc đủ 9 tệp nguồn, không sửa tệp nào. Ba vấn đề cần xử lý trước là cơ cấu chống tụt khi leo, liên kết horn tay cờ và khối lượng xe.

Quy ước: **[T]** tính từ kích thước CAD, **[G]** giả thiết tải hoặc dự báo cần thử nghiệm. Chưa chạy kiểm tra giao thoa toàn hành trình bằng CAD.

## 1. Độ bền sơ bộ

Dùng công thức uốn \(\sigma=6FL/(bh^2)\), PETG cho phép 15 MPa trong lớp, 8 MPa giữa lớp.

Giả thiết đầu tay cờ mang 120 g, hệ số động 3, lực kẹt bóng 5 N, tải ngang đỉnh thang 10 N.

| Vị trí | Phép tính sơ bộ [T+G] | Nhận xét |
|---|---|---|
| FA3 tay cờ | F=3,53 N, M=805 Nmm. Bụng 4,5×26, σ=1,59 MPa | Dư 9,4 lần khi uốn đứng. Uốn ngang cùng lực đạt 9,17 MPa nếu bỏ qua gân. |
| FA1 trụ | Tại z=84, lấy tiết diện hữu hiệu 9×18, M≈930 Nmm, σ≈1,91 MPa | Đủ tải đứng giả định. Cần kiểm tra xoắn do tay lệch mặt trụ. |
| NB2 nối má thang | M mỗi má=10×130/2=650 Nmm. Cặp vít cách 12,5 mm chịu 52 N/vít, ép mặt 52/(3×5)=3,47 MPa | Đạt sơ bộ, nhưng mép lỗ mỏng và dễ rơ. |
| W4 dầm leo | T=3,4×9,81×2/2=33,35 N. Nhịp 89,6, neo lệch tâm tại y=-26, M=495 Nmm. Tiết diện 9,5×16, σ=1,22 MPa | Thân dầm đủ sơ bộ. Chưa tính lực chốt cóc, lỗ và hốc đai ốc. |
| NB7 lưỡi lược | F=5 N, L=45, chân 12×9, σ=1,39 MPa | Đủ uốn danh nghĩa. Nên bo chân R2–3. |
| NB5 chân cánh | Diện tích dán 6×6,4=38,4 mm². F=5 N, M≈160 Nmm, cắt 0,13 MPa, bóc danh nghĩa 3,91 MPa | **Rủi ro cao nhất của đường bóng.** Chưa biết độ bền keo trên đai. |

**Hai điểm đáng lưu ý:**

- NB5 ôm puly bán kính 11,46 mm, chân phẳng dài 6,4 mm tạo độ vênh khoảng **0,46 mm** mỗi vòng. Keo chịu bóc lặp lại. Ưu tiên chân mềm hoặc đai có vấu đúc.
- W4 chịu uốn thấp nhưng tang Ø30 cần mô-men **0,500 Nm**. Tỷ số truyền \(48/18×48/16=8\). Với hiệu suất giả định 70%, M4 cần **0,089 Nm ≈ 0,91 kgf.cm** ở trục TT. Phải thử bằng nguồn ThingBot thực tế.

## 2. Lỗi vật lý và lắp ráp

Tọa độ theo mm. Các lỗi dưới đây phân biệt giữa sai lệch hình học đã thấy và nguy cơ chưa thử.

| Mức | Tệp, hàm, tọa độ | Phát hiện và cách sửa |
|---|---|---|
| **Đỏ [T]** | `tay_co.py / arm_local`, (80,-112,200) | Bốn lỗ horn có bán kính phân bố 7, nhỏ hơn bán kính ổ 625 là 8,05. Đường vít xuyên vùng ổ bi. Đổi horn PCD ≥20 hoặc bắt horn bằng vít chìm trước khi ép ổ, kiểm tra chiều sâu đầu vít. |
| **Đỏ [T]** | `leo_dien.py / bought`, DR=(-96,126), y=15,5–20,5 | Bánh cóc R10, đỉnh cao nhất z=136. Hai chốt thấp nhất z=137,5 và 138,5. **Không thể ăn cóc theo hình hiện tại.** Thiết kế lại biên dạng chốt, lò xo và cơ cấu nhả S5. |
| **Đỏ [T]** | `leo_dien.py / bought`, MID và INP | Khoảng tâm 25,65 mm, tổng bán kính hai khối bánh răng 25,4 mm. DR–MID cách 26,38 mm, tổng bán kính 26,2 mm. Khối bao đang hở. Xác nhận module, đường kính vòng chia và dựng răng thật trước gia công. |
| **Đỏ [T]** | `tay_co.py / flag_full`, `lap_rap.py / groups` | Khi gập 154°, đầu tay x=-124,9, lá cờ tới x=-190,9. Rulo trước tới x=145. Tổng dài **335,9 mm**, vượt 35,9 mm nếu tính cả lá cờ. Gập hoặc cuộn lá cờ. |
| **Đỏ [T]** | `nang_bong.py / trough`, P2=(-125,40,z≈289) | Lệnh trừ lỗ P2 chỉ áp dụng cho gân, chưa xuyên bản tai dày 5 mm. Trừ Ø3,4 xuyên toàn bộ tai sau khi hợp khối. |
| **Cam [T]** | `leo_dien.py / inner`, `bought`, y=14,7–19,7 | Hốc 625 sâu 4,8 mm, ổ rộng 5 mm, nhô 0,2 mm. Bổ sung vai hoặc vòng đệm, kiểm tra cạ bánh răng. |
| **Cam [T]** | `truyen_dong.py / th_bought`, (60,y,310,22) | Trục trên Ø5 dài 91, hai đầu chỉ dư khoảng 1,1 mm ngoài ổ. Chưa có chặn dọc rõ ràng. Dùng trục dài hơn, bố trí vòng chặn hoặc puly khóa trục với ống cách. |
| **Cam [T]** | `thu_bong.py / rollers`, (68,-60,55) | Ổ phụ rộng 5 mm nằm trong rãnh 5,2 mm, trục chỉ dư 1,1 mm phía âm y. Bổ sung nắp giữ ổ và chặn trục, vẫn cho trượt z=10. |
| **Cam [T]** | `xa_bong.py / bearing_arm`, (114,5,129,255) | Mô hình chưa có bulông M5, ống cách và chặn vòng trong. Nếu siết trực tiếp dễ khóa máng. Dùng bulông vai và đệm chỉ tỳ vòng trong. |
| **Cam [G]** | `khung.py / rail`, `tay_co.py / tower_body`, (45,-84,36) | Gân K2 tại z=31–35 sát lỗ vít FA1. Đầu vít/đai ốc Ø6 có thể cấn gân. Khoét hốc thao tác Ø8. |
| **Cam [G]** | `nang_bong.py / guide`, `back_wall`, u=60–262 | Khe dẫn 56,9−15,7=41,2, bóng Ø40 chỉ dư **1,2 mm**. Cong vênh mỗi phía 0,6 mm là hết khe. Tăng lên 42,5–43 mm, làm NB1 tháo nhanh khi mất điện. |
| **Cam [G]** | `xa_bong.py / chute_local`, `nang_bong.py / pins`, (87,100,297,3) | Chốt S3 chắn đường bóng, chưa thấy cơ cấu mở tay khi mất điện. Dùng chốt rút có giữ hoặc cửa mở bằng tay. |

### Kiểm tra chiều quay và đai

- **[T] Đai thang:** \(2×269+36×2=610\) mm. Đúng chiều dài danh nghĩa. Hành trình ±3 mm cho phép chỉnh tổng chiều dài ±6 mm.
- **[T] Đai rulo:** tâm REV–RF cách 114,61 mm. Với GT2 20T/50T, chiều dài tính gần **300,0 mm**. Hợp lý.
- **[T] Chiều quay:** nhánh nâng phía trước đi lên cần \(\omega_y<0\). Qua một cặp bánh răng đảo chiều, rulo trước có \(\omega_y>0\), mặt dưới kéo bóng về −x. **Đúng nguyên lý.**
- **[G] Đai tay cờ:** hai puly 20T cách 228 cần đai **496 mm**. Chưa thấy cơ cấu căng hoặc chỉnh khoảng tâm. Nên thêm con lăn căng chỉnh được 2–3 mm.
- **[G] Trình tự lắp:** lồng đai thang và puly trước khi đóng hai má, lắp đai tay cờ trước FA2. Cần kiểm tra thực tế khả năng thay đai khi đã lắp toàn xe.

## 3. Giảm khối lượng

PETG 1,27 g/cm³. Bảng dưới là **mục tiêu giảm dự kiến**, chưa xác nhận bằng slicer. Giữ đặc vùng ổ bi, chân trụ, lỗ vít trong bán kính 8–10 mm và toàn bộ W4.

| Ưu tiên | Chi tiết và thay đổi | Giảm dự kiến |
|---|---|---:|
| 1 | W1/W2, FA1, XA2, XA3, XA4, XA5, W8 dùng 4 perimeter 0,45 mm, infill 25–30%, đặc tại khớp | 105 g |
| 2 | K3 sàn 4→2,4 mm, giữ gân cao 4 mm và bệ vít, diện tích làm mỏng 24.000 mm² | 49 g |
| 3 | K1/K2 dầm 4→2,6 mm trên tổng 18.000 mm², thêm cửa sổ bo góc 3.000 mm² ở vùng ít tải | 42 g |
| 4 | TH1/TH2 giảm bụng 5,5→3,5 mm trên 11.000 mm², NB2 giảm 5→3,5 trên 6.000 mm² | 39 g |
| 5 | Hai ống leo nhôm 22 và 15, thành 1,5→1,2 mm, giữ ống lót tại chốt | 41 g trước khi thêm lót |
| 6 | NB7 đáy 2,5→1,7 mm, thành 1,5→1,2 mm, giữ nguyên lưỡi và tai | 27 g |
| 7 | FA6 đế cờ làm rỗng khoảng 19 cm³, thành 2 mm, giữ trụ cán | 24 g |
| 8 | NB1, NB6, XA1, XA6 khoét thêm tổng 8.000 mm² trên vùng dày trung bình 2,2 mm | 22 g |
| 9 | TB3, BX1, BX2, K6/K7 khoét rỗng tổng 14 cm³ ngoài vùng chịu lực | 18 g |
| | **Tổng mục tiêu** | **367 g** |

Riêng việc giảm thành ống leo phải kiểm tra lại chống oằn, ép mặt chốt và độ rơ trước khi áp dụng.

**367 g vẫn chưa đủ đạt 3 kg.**

- Hiện tại: 3.443 g.
- Sau giảm dự kiến: 3.076 g.
- Nếu caster, vít, dây, đai và móc thêm 200–300 g thì xe hoàn chỉnh khoảng **3.276–3.376 g**.
- Muốn đạt 3 kg thực tế cần giảm tổng **643–743 g**.

Một điểm cần cân lại là `kiem_tra/can_xe.py` đang quy ổ bi, một số trục và linh kiện chưa nhận dạng theo khối đặc 7,8 g/cm³. Khối lượng hàng mua có thể bị tính cao.

## 4. Ổn định và luật

**[T] Phân bố tải tĩnh**

- Bánh chủ động: \( (80+13)/150=62\% \), tương đương 2,135 kg.
- Caster: 38%, tương đương 1,308 kg.
- Ngưỡng gia tốc lật về sau: \(9,81×57/135=4,14\) m/s².
- Ngưỡng phanh lật về trước: \(9,81×93/135=6,76\) m/s².

Nên ưu tiên giảm khối lượng trên cao, tránh giảm quá nhiều ở sàn khiến trọng tâm tăng.

| Luật | Đánh giá |
|---|---|
| 4 TT, 5 servo | Đúng số lượng, hết dự phòng |
| Pin thẳng ThingBot | Đúng ý đồ thiết kế, chưa kiểm chứng dòng điện đồng thời |
| Xuất phát 300×300×500 | Có nguy cơ vi phạm do lá cờ |
| Trong trận 500×300×850 | Cần quét toàn hành trình, kể cả móc leo |
| Tháo bóng khi mất điện | Chưa chứng minh đạt |
| Không cạnh sắc | Cần bo R1–2 tại miệng thu, mép máng, đầu cánh và che đầu trục |

**Thứ tự xử lý tôi đề nghị:** sửa cóc chống tụt → sửa horn FA3 → sửa tai P2 → kiểm tra khổ xuất phát → thử NB5 và đường bóng → cân lại bằng slicer và linh kiện thật → mới quyết định in toàn bộ.

Giữ khóa chức năng leo cho đến khi thử tải có dây bảo hiểm.