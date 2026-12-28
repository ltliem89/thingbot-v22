# ThingBot HG-1 QA9 F1-610 — chốt bàn giao 28/12/2026

Trạng thái: **PARTIAL/DRAFT, SIM_UNCALIBRATED**. Đây là bản thử QA9 F1-610, tách riêng P17-F; không trộn BOM, đai hoặc khối lượng hai bản. Chưa hợp lệ thi, chưa nguyên mẫu thật, chưa cân/bench/coupon vật lí.

Mốc đối chiếu:

- Đầu vào: `main` `85d83866d3d351250197e6c155ca4b0c6b7ddbd0`.
- Đầu ra QA9 trước bản chốt này: nhánh `qa9-f1-610` `6eba29a025aa5ed3da4325dd7981e58b2c1569e7`.
- File nền: `STUDIO_V22/QA9-BAN-GIAO.md` và `STUDIO_V22/F1-610-MUA-IN.md`.

## 1. Quyết định chế tạo

**GO in coupon và cụm độc lập. NO-GO in toàn xe, mua loạt hoặc khóa thiết kế.**

| Nhóm | Cụm | Điều kiện |
|---|---|---|
| In ngay mẫu đầu | Máng FIFO/Pure-U rời, khay pin/bo, nẹp/máng dây, pát P2–P4 rời, gá thang M3 24×12×3 mm | In rời, bắt vít, không in liền khung. Dừng nếu bóng thật làm khe FIFO dưới 1 mm hoặc pát không tỳ phẳng/không tháo được. |
| Chỉ in coupon | Gá TT M1–M4, puly 36T/chỉnh căng đai, gá servo S1–S5, pát P1 tại X−63/Z−43,3 mm, tang tời/pawl M4, ngàm/vít insert, mẫu sàn | TT xanh chưa có kích thước trục/bench thật; P1 chỉ in dưỡng kiểm quét cánh. |
| Cấm in toàn xe | Khung liền tích hợp gá, trọn STL một lần, đai 512/tâm 220 mm của P17-F, P1 bản cuối, leo Nước, servo 360° cho cơ cấu vị trí | QA9 dùng đai 610/tâm 269 mm. Chưa bench TT xanh, chưa chốt MG90S, W06, P4, tháo servo và đường lực. |

## 2. Cấu hình thiết bị hiện hành

- M1–M4: TT xanh toàn bộ bánh răng kim loại loại tốt. Tỉ số, vòng tua và trục đơn/kép phải theo vị trí/bản vẽ và bằng chứng hàng thật; không tự chuyển kích thước thân/trục của TT vàng trong hồ sơ cũ sang TT xanh. Chưa chốt lỗ gá/khớp nối trước khi có ảnh/bằng chứng loại trục, đo thân, vị trí trục so mặt gá, đường kính trục, mặt dẹt, độ nhô, lỗ bắt, khối lượng và bench có tải.
- Pin: 2×18650 loại tốt, ngân sách từ khoảng 100.000 đ/cell. Chưa có model, dung lượng, dòng xả, kích thước và cân thật.
- Servo điều khiển vị trí: S1/S4/S5 MG996R 180°; S2/S3 MG90S hoặc SG90 dự phòng, hành trình khoảng 90–180° theo cơ cấu/mạch. Không dùng servo 360° quay liên tục cho máng xả, kẹp cờ, cửa xả, tay cờ hoặc khóa leo vì mất vị trí tuyệt đối. Quay liên tục do M3/M4 TT xanh đảm nhiệm.
- MG90S thay SG90 vẫn chờ BTC xác nhận hợp lệ; SG90 là phương án dự phòng.
- Puly: link Shopee Liêm gửi là dạng mẫu puly nhôm có rãnh giữa, không bắt dùng đúng số răng trong link. Tự chọn số răng theo tỉ lệ cần thiết. M3 ưu tiên puly nhôm GT2 36T, đai 6 mm, tâm đai 269 mm, lỗ trục và vít hãm theo trục TT xanh đã đo. M1/M2 giữ gắn trực tiếp. M4 chỉ dùng puly/đai nếu tỉ số và chống trượt dưới tải leo được chứng minh; nếu không, giữ bánh răng đúng tỉ số và pawl khóa độc lập.

## 3. Khối lượng và hai mã gá trùng

Hai mã gá cũ chênh đúng 99,4 g:

- `mounts_tt_4`: 63,2 g.
- `mounts_servo_5`: 36,2 g.
- Gá thay thế QA7 79,0 g đã tính trong sổ mới.

Cách xử lý duy nhất: giữ gá QA7 79,0 g, đưa hai mã cũ về 0 một lần, khóa công thức tổng và kiểm tổng giảm đúng 99,4 g. Không trừ 124 g của P17-F vào QA9, không trừ lại ở vòng sau.

Khối lượng giấy QA9 sau loại trùng: **2.355,6 g rỗng / 2.379,9 g đủ bóng**. Chưa cân thật. Mục tiêu rỗng tối đa 2.375 g là mục tiêu nội bộ, không phải giới hạn luật đã xác nhận.

## 4. P1, W06 và tháo servo

Tâm trụ P1: **X−63, Z−43,3 mm**. Quét hộp bao cho khe tới cánh gốc ít nhất 8 mm; cấu hình improved còn 3,5 mm. Đây là khe hộp bao, chưa phải khe hình học cánh thật. Quét hộp bao giao nhau không chứng minh vật thật xuyên nhau; phải quét cánh thật theo pha đai bằng SAT/mesh và ghi khe nhỏ nhất.

Số hiện có:

- Yên P1 cách mỗi đai 0,5 mm.
- Ngàm dưới cách kẹp dây M2 0,95 mm.
- Tâm S2 cách tâm P1 khoảng 45,5 mm; S4 khoảng 41,6 mm trên mặt XZ.
- Tuyến W06a gần tâm P1 khoảng 3,4 mm; W06b khoảng 5,4 mm tới đường tâm tuyến.

Nguy cơ: P1 ống Ø10 có bán kính 5 mm. Nếu W06 đồng phẳng Y, W06a nằm trong đĩa quét P1; W06b chỉ vượt mép 0,4 mm trước khi trừ bán kính dây. Vì vậy 3,4/5,4 mm chưa phải khe an toàn. Yên–đai 0,5 mm dễ cọ khi đai chùng/văng; ngàm–kẹp M2 0,95 mm dễ mất do dung sai in/lắp/đầu vít. Chưa chứng minh tháo S2/S4 độc lập.

Mẫu OD10/P1/vít chỉ để kiểm bao hình, khe và tháo lắp. Phải ghi datum, chiều trục, mặt chuẩn, OD thật, chiều dày, hai mặt Y, lỗ trục, độ đảo, bán kính quét, loại/đường kính/chiều dài vít, độ nhô đầu/đuôi, vòng đệm, ΔX/ΔY/ΔZ của S2/S4 và W06, OD dây, điểm gần nhất và cách đo tới tâm hay mép dây.

Ngưỡng kiểm nội bộ đề xuất: tĩnh–tĩnh ít nhất 1,0 mm, ưu tiên 1,5 mm; dây tới chi tiết quay/cạnh sắc ít nhất 2,0 mm; hành lang tháo servo ít nhất 2,0 mm; đai quay ưu tiên 2–3 mm.

Test bắt buộc: đo OD/đảo/độ nhô vít/ΔY; đẩy vòng chùng W06 về phía bất lợi nhất và quay P1; quay đai căng/chùng kiểm vết cọ; tháo/lắp S4 rồi S2, mỗi servo 3 lần, không tháo P1/đai, không bẻ hoặc mắc dây.

Ngàm vuông 5,4 mm chỉ dùng cho trụ 5 mm trong mô hình, không dùng cho ống Ø10.

## 5. Thu, chứa và xả bóng

- QA9 dùng đai GT2 610, puly 36T, tâm đai 269 mm. P17-F đai 512/tâm 220 mm, chênh 49 mm, không thay chéo.
- FIFO 9 bóng đạt hình học tĩnh: đường tâm chiếu 394,496 mm; 9 tâm bóng; khoảng Euclid nhỏ nhất 41,68 mm, lớn hơn Ø40; khe mặt bóng nhỏ nhất 1,68 mm. Không thiếu 23 mm trên đường cong QA9 này.
- Đạt tĩnh chưa phải đạt động. Phải thử bóng thứ 10 ép vào, ma sát cua, dốc, chặn đầu vào, S3 giữ bóng 1/bóng 2 và xả thật.
- Khoang thực có cánh phụ 60/62 mm, không chứa trọn hai bóng Ø40. Rủi ro chính là nạp nối tiếp khoảng 0,56 giây/khoang khi họng có hàng chờ, gây quá nhịp hoặc trộn màu. Không suy kết luận chỉ từ bước cánh chính 122 mm.
- Mục tiêu kiểm: thu không bóng đôi/kẹt trong 100 lần; xả đúng một ít nhất 95/100, mục tiêu chặt 98/100 và không xả đôi; thử khi đủ 9 bóng, gần cạn, pin thấp và họng có hàng chờ.

## 6. Cờ, tời và điện

- Cờ: cắm sâu mục tiêu 35–40 mm vào lỗ Ø45 sâu 45 mm, có cữ sâu, float căn chỉnh, mở kẹp rồi chờ 300–500 ms mới rút. Cán/cột/lỗ thật phải đo; còn mâu thuẫn số cột 300 mm với cán 120–150 mm trong các nguồn cũ. Mục tiêu ít nhất 19/20 lần.
- Tời M4: chỉ leo Đất, Nước khóa. Dự trữ lực đo thật mục tiêu ít nhất 1,5 lần tải leo xấu nhất; pawl/khóa cơ khí giữ khi mất điện, tụt mục tiêu nội bộ không quá 2 mm. Mô-men TT xanh, cáp/tang, đường lực và định nghĩa Đất 430 còn BLOCKED.
- Điện: đo rail ThingBot, dòng từng trạng thái, sụt áp và reset khi motor/servo khởi động. Mục tiêu vận hành nội bộ: dòng tuần tự 2,0–3,5 A, đỉnh kiểm soát 4–6 A. Không tự thêm driver/UBEC/tụ/mạch phụ khi luật/BTC chưa rõ.
- Failsafe thiết kế: mất gói PS2 trên 150 ms dừng và khóa, không tự chạy lại; ARM lại cần neutral ít nhất 300 ms + Start. Phải bench trên bo thật.

## 7. Tiêu chí robot hoàn thiện

Khó nhất, phải tính và bench thật kỹ:

1. Xả đúng một quả ở mọi mức bóng và pin thấp.
2. Thu bóng không nạp quá nhịp, không bóng đôi, không kẹt; đặc biệt P1 và hàng bóng chờ ở họng.
3. Tời leo Đất và pawl giữ mất điện.
4. Khối lượng–trọng tâm–caster: cân từng cụm/toàn xe, cân 4 điểm ở 0/6/9 bóng, caster mục tiêu 28–30% khi rỗng và kiểm lại khi đủ bóng.
5. Sụt áp/dòng đỉnh/nhiệt khi motor và servo khởi động.
6. Đóng gói P1–W06–tháo S2/S4 trong không gian hẹp.
7. Cắm cờ lệch tâm nhưng đủ sâu và nhả sạch.
8. Khung nhẹ mà cứng; đường lực P1–P4, caster, TT, servo và tời vào khung chính; ngàm âm–dương định vị, vít chịu lực.
9. Đi thẳng/quay lặp lại với caster và sàn mềm lún khoảng 2 mm.
10. FIFO động, dù hình học tĩnh đã đạt.

Truyền chuyển động mượt cần đồng thời: đúng tỉ số và mô-men dự trữ, trục/puly đồng tâm, hai trục song song, bore và vít hãm đúng mặt dẹt, căng đai tối thiểu mà không nhảy răng, góc ôm đai đủ, backlash không bó, gối đỡ không ép dọc/rơ ngang, trục không võng, khóa trục không trượt, khởi động có ramp và dây điện không kéo/cọ cơ cấu.

Dễ làm nhưng bắt buộc: mã chi tiết duy nhất, cân từng cụm, tách BOM QA9/P17-F, đánh dấu vít/dây/cực pin/hướng servo/datum, khay pin/bo thấp, kẹp dây, checklist trước trận và dự phòng đai, puly, cánh, caster, servo, vít.

Cấp kiểm thử: coupon → cụm độc lập có tải → toàn xe tĩnh bao/cân/CG/caster/dây/tháo servo → toàn xe động lái/thu/chứa/xả/cờ/leo → lặp lại và trường hợp xấu nhất → thi thử 20 trận, ít nhất 18 trận không DNF do robot → kiểm vít lỏng, mòn đai/răng, nứt gá, nhiệt và dây cọ sau thi thử.

## 8. Còn thiếu trước khi khóa thiết kế

- Bằng chứng TT xanh: loại trục, kích thước, cân và bench M1–M4.
- Quét P1 bằng hình học cánh thật; kiểm W06 ΔY/vòng chùng và tháo S2/S4.
- Mapping mã QA9↔P17-F và sổ khối lượng duy nhất từng mã.
- Coupon FIFO/xả/cờ/tời/điện/ngàm-vít; cân/CG/caster thật.
- Xác nhận BTC: MG90S, bao thi, điện/mạch phụ, Đất 430, sân/xà/lỗ cờ và phiếu kiểm tra hiện hành.
- Chỉ sau các bằng chứng trên mới xét mua loạt, in toàn xe, khóa thiết kế hoặc gọi robot hoàn thiện.

Không deploy Vercel trong bản cập nhật này. Liêm tự deploy khi cần.
