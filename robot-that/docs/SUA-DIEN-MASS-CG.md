# Sửa điện / mass / CG — Vai 4 (28/12/2026)

> **Đính chính theo luật, 28/12/2026.** Nội dung bên dưới giữ nguyên để làm hồ sơ.
> S2/S3 dùng SG90, không dùng MG90S (RE02). Cột cờ phải dài 120–150 mm, không phải 300 mm (B.2.3.3). "Đất 430" là chiều dài đoạn xà, không phải độ cao, nên không có chuyện thiếu 176 mm (B.2.2.4). Số mass, lòng gá, chiều dài dây và mô-men tính theo linh kiện cũ phải đo và tính lại.

Trạng thái: PARTIAL/DRAFT, SIM_UNCALIBRATED. Không push, không mua, không in theo file này.
Căn cứ: `THAM-DINH-CHOT-NOI-VA-IN-350.md` mục P0-6 (điện) + P0 mass/CG/caster,
`PHUONG-AN-CAI-TIEN-THUC-TE.md`, P17-F: mass ước 2.434,43 g (FAIL trần nội bộ
2.400 g), CG ước [-0,43; 144,58; -26,14] mm, caster ước 29,24%, bao gập
290×454×289 mm, 420 chi tiết. Cấu hình giữ nguyên: M1/M2 lái Ø65, M3 băng,
M4 tời (TT 1:90 trục đơn), S1 máng xả / S4 tay cắm cờ / S5 khóa leo MG996R
180°, S2 kẹp cờ / S3 cửa xả MG90S (chờ BTC, SG90 dự phòng), ThingBot trực
tiếp, không UBEC/driver/nguồn riêng, chỉ leo Đất, khóa Nước.

## 0. Cách đọc số liệu (bắt buộc)

P17-F chưa có bảng mass từng hạng mục trích từ CAD và chưa cân thật. Bảng ở
mục 5 là **mô hình phân bổ hiệu chuẩn**: tổng trước khớp 2.434,43 g, CGy mô
hình 144,61 mm (P17-F 144,58), caster mô hình 29,20% (P17-F 29,24%, cơ sở
dọc giả định 220 mm, z đo từ trục bánh lái về phía caster). Cột "sau" là
**trần mass + trần cao độ trọng tâm từng hạng mục mà CAD phải đạt**, không
phải dự báo tự động thành hiện thực. Cổng kiểm: xuất mass properties từng
hạng mục từ CAD, gram slicer từng mặt in (nhựa trên xe mục tiêu 650–750 g
theo thẩm định), cân từng món kit + từng mặt in, cân 4 điểm. Hạng mục nào
vượt trần thì dừng cụm đó, không bù trừ miệng.

## 1. Gá servo S1–S5 hai má (sửa P0-6: S2 thiếu gá)

Nguyên tắc chung cho cả 5 servo, không ngoại lệ:

- Hai má PETG dày 2,5–3,0 mm kẹp hai mặt hông thân servo, lòng gá = bề rộng
  thân + 0,4–0,6 mm (MG996R thân rộng 19,9 → lòng 20,4 mm; MG90S rộng 12,2
  → lòng 12,7 mm). Không ép thân, không dựa vào vít vỏ servo.
- Tai gá servo bị kẹp bởi thanh chặn ngang bắt 2×M3 xuyên hai má + đai ốc
  nyloc (hoặc insert M3, boss ≥Ø7,5, lỗ insert Ø4,0–4,2 theo thẩm định).
  Khoảng cách hai vít ≥40 mm với MG996R để chống mô-men phản lực (stall
  12 kg·cm) bằng cặp lực, không bằng ma sát một mặt.
- Gân chống xoay tỳ mặt đáy thân; đường truyền lực: horn → trục servo →
  thân → hai má → khung/sườn chịu lực. Cấm gá servo lên thành FIFO mỏng
  1,5 mm hoặc nắp/vỏ trang trí.
- Vùng quét horn + link giữ trống toàn hành trình + 5 mm; giới hạn góc mềm
  cách cữ cứng 5–10° (firmware, mục 4).
- Dây ra phía đối diện horn, đoạn thẳng ≥15 mm trước khi vào máng, không
  kẹp dây giữa má gá và thân.
- Tháo servo từ một phía sau khi tháo thanh chặn, không tháo khung/FIFO;
  coupon C3 phải chứng minh tháo/lắp lại ≤5 phút, lặp góc horn ≤0,5°.

| Servo | Vai | Vị trí gá hai má | Điểm riêng |
|---|---|---|---|
| S1 MG996R | Máng xả | Hai má liền sườn tại trục pivot máng, trọng tâm cụm hạ theo máng (mục 5) | Phản lực khi máng chạm cữ đi vào sườn, không vào thành FIFO; vòng chùng dây qua pivot (mục 2) |
| S2 MG90S | Kẹp cờ | **Bổ sung gá mới** trên gốc tay cờ, hai má + thanh chặn tai; không dán/buộc dây rút làm gá chính | Cụm di chuyển theo tay cờ → vòng chùng dây R≥30 qua khớp tay; SG90 dự phòng dùng shim chêm lòng gá + kiểm lại góc kẹp/mô-men |
| S3 MG90S | Cửa xả escapement A/B | Hai má liền khung cổng FIFO→máng | Cữ index cơ khí chịu va, servo chỉ định vị; lặp góc ≤0,5° |
| S4 MG996R | Tay cắm cờ | Hai má tại gốc tay, hạ thấp nhất có thể mà vẫn đủ hành trình hạ cắm tới cữ sâu | Tải cờ + tay là tải lớn nhất của servo; má gá nối trực tiếp xà ngang khung, thêm tam giác đỡ; dây là ràng buộc cứng (mục 3) |
| S5 MG996R | Móc/cam khóa leo | Hai má cạnh tang tời, thấp gần sàn | Khóa cơ khí (pawl) giữ tải khi mất điện, S5 chỉ đóng/mở khóa; cấm S5 chạy đồng thời M4 (mục 4) |

Mass gá mới: 3 cụm MG996R ≈8 g/cụm + 2 cụm MG90S ≈4 g/cụm, gồm vít =
**+32 g**, đã tính vào bảng mục 5. Đây là mass tăng có chủ đích; giảm mass
phải lấy từ chỗ khác, không cắt mỏng má gá.

## 2. Máng dây liên tục R ≥ 30 mm (sửa P0-6: máng đứt đoạn)

- Một mạng máng liên tục: trục chính (trunk) chạy dọc sàn phía đối diện
  đường bóng, lòng ≥20×15 mm; nhánh tới từng servo/TT lòng ≥15×15 mm
  (bao điện trừ hao đã chốt). Không đoạn dây nào chạy tự do ngoài máng trừ
  vòng chùng qua khớp động và 20–30 mm chừa đầu nối.
- Mọi khúc cua bán kính tâm dây **R ≥ 30 mm**, kiểm bằng dưỡng R30 in giấy/
  coupon; cua gấp tại góc khung bị cấm — bo góc máng theo R30 ngay trong CAD.
- Tai luồn dây rút/móc C mỗi 80–100 mm, tại mỗi khúc cua và cách đầu nối
  20–30 mm. Nắp máng từng đoạn PET tháo được, không dán kín.
- Vòng chùng qua khớp động (pivot máng S1, gốc tay S4, tay cờ mang S2,
  slider leo): chùng đủ cho toàn hành trình + 20 mm, vòng luôn R≥30 ở cả
  hai đầu hành trình, không cọ cột/bóng/đai. Kiểm bằng quay tay đủ hành
  trình trước khi cấp điện.
- Cách đai GT2/puly ≥10 mm hoặc có vách ngăn; cách đường bóng hoàn toàn;
  không chạy dưới sàn nơi cày thảm khi lún 2 mm; cạnh máng bo ≥R2.
- Nhãn hai đầu mỗi dây (M1–M4, S1–S5, nguồn, PS2). Đầu nối có giảm căng
  (strain relief) tại mạch và tại servo; rút dây không truyền lực vào chân
  cắm ThingBot.
- Ăng-ten thu PS2 đặt xa TT/servo nhất có thể trong khay điện, dây thu
  không bó chung bó dây nguồn động cơ.

## 3. Gom pin gần mạch + ngân sách chiều dài dây

Sửa P0-6: pin tách xa, harness 600–800 mm; dây MG90S 25 cm và dây S4 routed
vượt.

- Hai cell 18650 nằm cạnh nhau trên sàn thấp, **sát khay ThingBot**, trọng
  tâm pin mục tiêu y≈54 mm; dây nguồn pin→mạch routed ≤180 mm. Đế pin liền
  sàn + dây đai giữ + đệm xốp, thay hộp pin cao; tháo pin không tháo khung.
- Khay điện hạ xuống sàn: ThingBot + thu PS2 + công tắc trong khay liền
  sàn, trọng tâm cụm y≈62 mm, nắp PET tháo được, công tắc thò ra ngoài
  thao tác được khi bao gập, cửa công tắc không bị sườn/caster che (liên
  quan sửa caster P0-2).
- Pin là khối trim dọc: đế pin có rãnh trượt ±12 mm theo chiều dọc để chỉnh
  caster (dịch pin 12 mm dịch CGz ≈0,54 mm ≈0,25 điểm % caster), khóa bằng
  vít sau khi cân 4 điểm. Ngang xe pin đặt giữa, giữ |CGx| ≤3 mm.
- Cặp cell cố định, chênh áp <0,02 V trước trận, dừng khi pack <6,4–6,6 V
  có tải, không sạc trên robot, cực tính có khóa cơ khí chống cắm ngược.
  Dùng harness của kit; không tự thêm UBEC/driver/tăng-hạ áp.

Ngân sách dây (đo theo tâm máng trong CAD bằng dây mềm trên nguyên mẫu;
routed + vòng chùng + chừa đầu nối ≤ dây thật − dự trữ):

| Dây | Routed tối đa | Chùng + đầu nối | Tổng cần | Ràng buộc |
|---|---:|---:|---:|---|
| S2 MG90S (kẹp cờ, theo tay) | 170 mm | 50 mm | 220 mm | Dây 250 mm, dự trữ 30 mm |
| S3 MG90S (cửa xả) | 150 mm | 50 mm | 200 mm | Dây 250 mm, dự trữ 50 mm |
| S4 MG996R (tay cờ) | 220 mm | 50 mm | 270 mm | **Đo dây thật trước khi khóa CAD**; ngắn hơn 270 mm thì dời khay mạch về phía S4 hoặc hạ/dời gốc tay, không nối dài dây khi BTC chưa xác nhận |
| S1 MG996R (máng xả) | 200 mm | 50 mm | 250 mm | Đo dây thật, cùng quy tắc S4 |
| S5 MG996R (khóa leo) | 180 mm | 40 mm | 220 mm | Đo dây thật, cùng quy tắc S4 |
| M1–M4 TT | 250 mm/con | 40 mm | 290 mm | Đo dây thật từng con |
| Pin → ThingBot | 180 mm | 30 mm | 210 mm | Từ 600–800 mm xuống ≤210 mm |
| Thu PS2 → ThingBot | 150 mm | 30 mm | 180 mm | Ăng-ten xa động cơ |

Nếu bất kỳ dây nào vượt ngân sách: ưu tiên dời khay điện/pin (đang hạ thấp
và gom cụm) trước, dời servo sau; cấm giải pháp kéo căng dây, cua R<30,
hoặc nối dây chưa được BTC xác nhận.

## 4. Interlock pha điện tuần tự

Mục tiêu: dòng vận hành tuần tự 2,0–3,5 A, đỉnh chuyển mạch kiểm soát
4–6 A, kẹt đồng loạt >8 A cấm xảy ra. Số dòng từng pha dưới đây là **ước
lượng thiết kế chưa bench** (giới hạn rail ThingBot chưa công bố); bench
điện C8/G2 phải đo bằng shunt/đồng hồ ngoài (không gắn thêm mạch đo lên
robot thi nếu luật không cho), ghi V sụt, reset, rớt PS2.

| Pha | Được chạy | Bị khóa | Dòng ước | Thoát pha / timeout |
|---|---|---|---:|---|
| 0 ARM | Không gì chạy | Tất cả | ~0,2 A | Cần neutral ≥300 ms + Start mới ARM; mất gói >150 ms → STOP_LATCH, không tự chạy lại |
| 1 DRIVE | M1+M2, ramp 200–300 ms từng bánh | M3, M4, mọi servo chỉ giữ vị trí | 1,2–2,2 A | Về neutral mới chuyển pha |
| 2 COLLECT | M3 (băng/con lăn) | M1/M2 dừng (tiếp cận bóng là pha DRIVE riêng, creep 25–30 mm/s), M4, S1 | 0,8–1,6 A | Timeout M3 theo lượt thu; kẹt → dừng, không tăng PWM ép |
| 3 DISCHARGE | S1 rồi S3, **tuần tự từng servo** (A mở/B đóng → dwell 150–250 ms → B mở → B đóng) | M1–M4, S2/S4/S5 | 0,9–1,8 A | Mỗi bước servo timeout 600–1.000 ms; chưa tới góc thì dừng pha, không chạy servo kế |
| 4 FLAG | S2 kẹp → S4 nâng → định vị → S4 hạ cắm tới cữ → dwell → S2 nhả → S4 rút/gập, tuần tự | M1–M4, S1/S3/S5 | 1,0–2,0 A | Cấm nhả cờ ở vị trí nâng; timeout từng bước 600–1.000 ms |
| 5 CLIMB | S5 mở/đóng khóa **riêng**, sau đó M4 tời riêng | M1/M2/M3, S1–S4 | 1,1–2,1 A | Pawl giữ tải khi mất điện; M4 không tiến 2 s → dừng, không ép; chỉ Đất, Nước/traverse khóa cứng firmware + chốt cơ khí |

Cặp cấm đồng thời (firmware enforce, không dựa kỷ luật lái):
M4×(M1,M2,M3,S5); S4×(M1,M2); S1×S3 chạy cùng lúc; M3×S1; hai MG996R
chuyển động cùng lúc trong mọi pha.

Quy tắc chung: giới hạn góc mềm cách cữ cứng 5–10°; ramp TT 200–300 ms;
servo tới góc rồi giảm giữ, không ép stall liên tục; sụt áp/reset/rớt PS2
trong bench 3 trận × 2,5 phút = FAIL pha điện. Logic này phải nằm trong
firmware thi thật (thingbot-v22 `control.ts` chỉ là tham khảo máy trạng
thái: deadband, ARM neutral ≥300 ms + Start, mất gói >150 ms STOP_LATCH,
loại trừ M3/M4 — không phải firmware nạp bo).

## 5. Bảng mass trước/sau + CG tính lại

y = cao độ trọng tâm hạng mục (mm từ mặt sân). Giảm mass ưu tiên phần cao;
không giảm gá caster/TT/servo/tời/cột chịu lực.

| Hạng mục | Trước (g) | y trước | Sau (g) | y sau | Δ (g) | Cách giảm / hạ |
|---|---:|---:|---:|---:|---:|---|
| Khung/sườn/sàn | 430,00 | 98 | 412,00 | 90 | −18,00 | Khoét vùng không chịu lực giữ gân, infill 15–25% vùng nhẹ, tấm phẳng mica/PET thay thành in cao |
| FIFO+máng xả | 285,00 | 202 | 262,00 | 175 | −23,00 | Thành trên PET tấm thay in 1,5 mm, hạ sàn FIFO/pivot máng, nắp chống bypass mỏng có gân |
| Intake/băng/con lăn | 210,00 | 145 | 198,00 | 125 | −12,00 | Trục con lăn ống rỗng, cánh gạt TPU mỏng, hạ trục băng |
| Cột leo+tay cờ | 265,00 | 255 | 242,00 | 225 | −23,00 | Tang/pawl/tời dời xuống thấp, phần cột trên giữa nhẹ hóa (không yếu vùng slider/chốt), bỏ gusset trùng |
| Khay điện+máng dây+vỏ | 95,00 | 125 | 92,00 | 68 | −3,00 | Khay liền sàn + máng liên tục mục 2, bỏ hộp điện cao, nắp PET đoạn |
| ThingBot+PS2+dây tín hiệu | 165,00 | 115 | 160,00 | 62 | −5,00 | Hạ khay xuống sàn, dây rút ngắn theo ngân sách mục 3 |
| Pin 2×18650+đế+dây nguồn | 112,00 | 135 | 106,00 | 54 | −6,00 | Gom sát mạch, đế liền sàn + đai giữ, dây nguồn ≤210 mm |
| TT M1–M4 | 124,00 | 55 | 124,00 | 55 | 0,00 | Không đổi; cân từng con khi đo kit |
| Bánh Ø65+caster | 134,00 | 33 | 134,00 | 33 | 0,00 | Không đổi; caster 32 g/cái đã biết |
| MG996R S1/S4/S5 | 180,00 | 180 | 180,00 | 145 | 0,00 | 60 g/con; hạ vị trí gốc S4/S5 và pivot S1 |
| MG90S S2/S3 | 28,00 | 215 | 28,00 | 175 | 0,00 | 14 g/con; hạ theo tay cờ/cổng xả |
| Gá servo hai má (mới, gồm vít) | 0,00 | — | 32,00 | 130 | +32,00 | Mục 1; mass tăng bắt buộc |
| Đai/puly/trục/vòng bi/vít | 186,43 | 135 | 174,00 | 118 | −12,43 | Trục ống rỗng, puly khoét, liền khối giảm vít, tang r13 thay r15 |
| Cờ mang theo | 40,00 | 275 | 40,00 | 240 | 0,00 | Kẹp thấp hơn trên cột cờ (cách đầu ≥55–60 mm theo P0-4) |
| Vỏ/đệm TPU/cánh gạt/phụ in còn lại | 180,00 | 125 | 162,00 | 105 | −18,00 | Cắt vỏ trang trí, đệm/cánh mỏng hơn, infill thấp vùng nhẹ |
| **Tổng** | **2.434,43** | **CGy 144,61** | **2.346,00** | **CGy 118,32** | **−88,43** | Giảm gộp −120,43, cộng gá servo +32,00 |

Kết quả mô hình sau sửa:

- **Mass 2.346,00 g ≤ 2.375 g**, giảm 88,43 g (≥60 g yêu cầu), còn biên
  29 g cho sai số cân thật. Vượt 2.375 g khi cân từng mặt in là dừng, theo
  cổng mở in của thẩm định.
- **CGy 118,32 mm ≈ mục tiêu ~120 mm** (từ 144,58). Đóng góp lớn nhất là
  dời mass xuống (pin/mạch/khay điện y 115–135 → 54–68; FIFO/cột/servo hạ
  27–40 mm), không chỉ cắt mass. **Độ nhạy:** nếu CAD chỉ đạt một nửa mức
  hạ trọng tâm từng hạng mục, CGy ≈130,9 mm — vẫn FAIL mục tiêu ~120.
  Vì vậy cột y sau là trần cứng từng hạng mục khi xuất CAD, không phải
  kỳ vọng.
- **Caster giữ nguyên 29,2%** (mô hình trước 29,20%, sau 29,21%; P17-F
  29,24%) vì mọi dời chuyển chủ yếu theo chiều đứng, CGz giữ ≈64,3 mm từ
  trục bánh lái trên cơ sở 220 mm. Cửa sổ 28–30% tương ứng CGz
  61,6–66,0 mm — chỉ rộng 4,4 mm, và trail caster làm tải tiến/lùi lệch
  (ước 30,6/28,0% với trail 10 mm). Chỉnh cuối bằng rãnh pin ±12 mm
  (±0,25 điểm %), vị trí trục caster 80/85/90/95 và shim 0,5 mm; chốt bằng
  cân 4 điểm xe rỗng **và** 8 bóng (8 bóng đẩy caster lên ước 30,3–32%
  theo thẩm định nên xe rỗng nhắm 28,6–29,2%, không nhắm sát 30%).
- CGx giữ gần 0 (|CGx| ≤3 mm) bằng pin/mạch đặt giữa; P17-F CGx −0,43 mm.
- Bao gập 290×454×289 mm không được phình do máng dây/gá servo: máng và
  gá nằm trong bao, kiểm va chạm CAD với đường bóng và vòng quét caster
  Ø56 trước coupon.

## 6. Cổng kiểm chứng (chưa PASS mục nào)

1. CAD: mass properties từng hạng mục ≤ trần mục 5, CGy/CGz/CGx xuất số,
   máng dây R≥30 mọi cua, ngân sách dây mục 3 đo theo tâm máng, gá S1–S5
   đủ hai má + vùng quét horn trống.
2. Coupon C3 gá servo: kẹp tai, chống xoay, tháo/lắp ≤5 phút, lặp góc
   ≤0,5°, SG90 dự phòng vừa lòng gá S2/S3 bằng shim.
3. Bench điện: dòng từng pha mục 4 đo thật, đỉnh 4–6 A, 3 trận × 2,5 phút
   0 reset/rớt PS2, mất gói >150 ms dừng, ARM neutral ≥300 ms + Start,
   cặp cấm đồng thời không kích hoạt được từ tay cầm.
4. Cân: từng món kit, từng mặt in, tổng ≤2.375 g; cân 4 điểm rỗng + 8 bóng
   caster 28–30% (rỗng nhắm 28,6–29,2%); CGy kiểm bằng nghiêng/treo đối
   chiếu ~120 mm.
5. Dây thật: đo dây MG90S (25 cm đã biết), dây S4/S1/S5 và TT trước khóa
   CAD; dây ngắn hơn ngân sách thì dời khay/servo, không nối dây khi BTC
   chưa trả lời (MG90S hợp lệ cũng còn chờ BTC).

Còn BLOCKED: giới hạn dòng rail ThingBot chưa công bố, dây MG996R/TT chưa
đo, mass/CG/caster chưa cân thật, MG90S chờ BTC, định nghĩa Đất 430 mm
(P0-7) chưa rõ. File này không mở cổng in/mua/push.
