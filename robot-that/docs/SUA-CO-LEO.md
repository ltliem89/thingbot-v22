# Sửa cụm cờ + leo — Vai 3, 28/12/2026

Trạng thái: PARTIAL/DRAFT, SIM_UNCALIBRATED. Chỉ sửa thiết kế trên giấy theo
`THAM-DINH-CHOT-NOI-VA-IN-350.md` mục P0-4/P0-5/P0-7. Chưa sửa CAD, chưa
coupon/bench/cân thật, chưa hợp lệ thi. Không push, không mua, không in.

## 0. BLOCKED — định nghĩa Đất 430 (ghi rõ, không tự đoán)

- Hành trình nâng hiện tại tối đa **~254 mm**. Nếu "Đất 430" là cao độ
  **điểm thấp nhất của robot** phải đạt, thiếu **176 mm** — không sửa bằng
  chỉnh nhỏ: phải tăng hành trình ≥176 mm + dự trữ, kéo theo cột dài hơn,
  cáp/tang quấn nhiều vòng hơn, thời gian leo dài hơn, mass tăng, bao gập
  290×454×289 và giới hạn xuất phát/mở rộng phải kiểm lại toàn bộ.
- **Chưa khóa**: chiều dài cắt cột nhôm 15×15/12×12, hành trình cuối, chiều
  dài cáp, số vòng quấn tang. Coupon C6 (tời/pawl/pad) được làm ở hành trình
  254 mm để kiểm cơ cấu, nhưng kết quả đó **không** chứng minh đạt Đất 430.
- Câu hỏi bắt buộc cho BTC/đo sân trước khi khóa cột: 430 đo tới đâu — tâm
  xà, mặt trên xà, điểm móc, CG hay điểm thấp nhất của robot? Xà 650 là tâm
  hay mặt trên? Giữ ≥5 s tính từ mốc nào? Chưa có trả lời thì mục leo ghi
  **BLOCKED**, không ghi PASS.

## 1. Cờ — kẹp cách đầu cột, float, hạ cắm tới cữ sâu mới nhả

Lỗi cũ: kẹp tại đầu mút cột, đáy cột y=100 không tới lỗ sàn, firmware nhả
ở 65°, detent không chạm.

### 1.1 Kẹp cách đầu cột 55–60 mm

- Điểm kẹp nằm **55–60 mm dưới đầu trên** cột cờ (cột 300 mm), tức đoạn cột
  dưới kẹp dài 240–245 mm. Không kẹp tại đầu mút: đoạn trên kẹp là tay đòn
  chống lật cột trong hàm và là chỗ đặt collar/cữ chống tuột.
- Hàm kẹp dài ≥30 mm dọc cột, lót TPU/PET hai mặt, lò xo kẹp 15–25 N.
  Kiểm tra giữ: cột+cờ ước 0,08–0,12 kg (phải cân thật), trọng lượng
  0,8–1,2 N; ma sát hai mặt μ≈0,4 với lực kẹp 15 N cho ~12 N giữ — dự trữ
  ~10× trọng lượng, đủ chống tuột khi tăng tốc tay. Nếu cân thật >0,15 kg
  phải tính lại S4 (mục 1.4).
- Collar chặn trên cột ngay trên hàm kẹp (hoặc gờ in liền hàm) để cột không
  tụt xuyên hàm kể cả khi lò xo yếu; collar không được làm tăng bao gập.

### 1.2 Float ±8–10 mm

- Float là **xe trượt của cả hàm kẹp** trên rãnh ngang của đầu tay, không
  phải kẹp lỏng trên cột: hàm vẫn kẹp chặt cột, xe trượt ±8–10 mm ngang
  (vuông góc mặt phẳng tay) và ±5 mm dọc tay, lò xo định tâm nhẹ hai phía
  (lực định tâm ở biên ≤2 N để đầu cột tự trượt vào lỗ, không đẩy robot).
- Tuân thủ dọc (vertical compliance) 10–15 mm lò xo ở xe trượt/hàm: khi đáy
  cột chạm đáy lỗ hoặc cữ sâu, tay đi thêm được 10–15 mm mà không kẹt servo
  S4 và không bẻ cột. Đây là điều kiện để "hạ tới cữ" không thành "ép cứng".
- Mục đích float: hấp thụ sai số định vị robot ±8–10 mm so với tâm lỗ
  (lỗ Ø45 sâu 45 theo gói luật — **chưa đo sân thật**). Float không thay
  việc lái robot vào vùng bắt: sai số >10 mm vẫn cắm trượt, phải lùi làm lại.

### 1.3 Trình tự hạ cắm — nhả chỉ sau cữ sâu

Máy trạng thái firmware, không nhả ở vị trí nâng 65° như cũ:

1. Kẹp (dwell ≥300 ms, góc servo đạt vùng kẹp) → nâng tránh va.
2. Định vị trên lỗ, cột gần thẳng đứng: góc cột so với phương đứng **≤5°**
   (mục tiêu ≤3°) trong suốt pha cắm; ở 5°, đầu cột lệch ngang trên độ sâu
   cắm 40 mm là ~3,5 mm — còn trong float; lớn hơn sẽ cọ thành lỗ, kẹt.
3. Hạ cắm tới **cữ sâu**: độ sâu cắm mục tiêu 35–40 mm trong lỗ sâu 45
   (chừa 5–10 mm không đập đáy), xác nhận bằng góc tay đạt vùng cữ +
   compliance đã nén, dwell 300–500 ms.
4. **Chỉ khi đạt cữ sâu mới nhả** kẹp → rút tay rỗng thẳng lên khỏi cột
   (không quét ngang qua cột) → gập tay.
5. Hết thời gian hạ mà chưa tới cữ (cắm trượt/chạm miệng lỗ): **không nhả**,
   nâng lên, cho lái lại vị trí; tối đa 2 lần thử rồi bỏ cờ, không ép.

Hành trình đầu cột yêu cầu: từ cao độ mang cờ (đáy cột trên mặt sàn/miệng lỗ
≥60 mm) xuống độ sâu cắm 40 mm ⇒ hành trình đứng của đầu cột **≥100 mm**
trong pha cắm, cột giữ ≤5°. CAD phải chứng minh quỹ đạo đầu cột đạt số này
với tay 230 mm; chưa có quỹ đạo CAD thì mục này chưa PASS.

### 1.4 Mô-men S4 và dự trữ

- Số neo thẩm định: S4 cần **2,87 kgf·cm**, MG996R danh định 12 kgf·cm
  ⇒ dự trữ **4,2×** trên giấy. Tương đương 0,12 kg ở tay đòn hiệu dụng
  ~240 mm — khớp cột+cờ ~0,12 kg kẹp cách đầu 55–60 mm.
- Độ nhạy: mỗi +10 g ở đầu cột/tay đòn 240 mm cộng ~0,24 kgf·cm; cột+cờ
  0,15 kg ⇒ ~3,6 kgf·cm, dự trữ còn 3,3× — vẫn đạt. Rủi ro chính không phải
  mô-men tĩnh mà là kẹt khi cắm (compliance mục 1.2 xử lý) và sụt áp rail khi
  S4 giữ tải đồng thời cơ cấu khác — cấm chạy đồng thời theo interlock pha.
- Cân thật cột+cờ+hàm và đo dòng S4 khi nâng/giữ/hạ ở coupon; số 12 kgf·cm
  là danh định nhà sản xuất, chưa bench ở điện áp rail thật.

## 2. Leo — tời tang r13, trục D6, puly 80T, gối ngoài

Lỗi cũ: WP2 không trục nối tang, tang r15 dự trữ 1,36×.

> **Cập nhật 01–02/01/2027 (QA10):** đề xuất thay truyền 20T→80T 4:1 bằng hộp số hai tỷ số chọn theo
> chiều quay: duỗi 1:1, đảo chiều nâng xe 8:1, tang hai bậc dây liên tục, bỏ lò xo trợ duỗi, chặn hai đầu
> hành trình bằng cữ đệm + công tắc. Cơ cấu leo ~15,5 s ở 90 rpm, dự trữ nâng 2,25×. Xem `HOP-SO-M4-1-8.md`.

### 2.1 Bố trí trục (không chi tiết lơ lửng)

Một trục thép **D6** duy nhất nối cứng toàn cụm, thứ tự dọc trục:

`gối trong 626ZZ | puly GT2 80T | tang r13 | ratchet 24T | gối ngoài 626ZZ`

- Gối ngoài nằm trong bracket có tam giác/gusset đỡ về khung, không công-xôn
  đầu trục tự do. Puly/tang/ratchet khóa quay bằng mặt phẳng (flat) + vít
  chí hoặc chốt ngang; collar hai đầu chặn dọc, khe dọc trục 0,2–0,4 mm.
- Puly 80T GT2: đường kính pitch 80×2/π ≈ **50,9 mm**. Truyền 20T→80T = 4:1,
  cáp 2:1 ⇒ tổng 8:1 như phương án đã chốt.
- Tang r13: mặt quấn rộng ≥18 mm, rãnh xoắn bước ≥2,2 mm cho cáp Ø1,5–2,
  gờ hai bên cao ≥4 mm trên lớp cáp; quấn **một lớp** (mục 2.3) để bán kính
  hiệu dụng không lớn dần làm mất dự trữ mô-men.
- Neo cáp trên khung (không neo vào thành in mỏng), bán kính uốn cáp ≥5 mm,
  thử kéo neo ≥40 N ở coupon. Lực căng cáp tĩnh ~12 N (mục 2.2).

### 2.2 Mô-men M4 và dự trữ — mỏng, phải đo cản

Neo thẩm định: tang r15 cần 0,551 kgf·cm dự trữ 1,36×; **tang r13 cần
0,478 kgf·cm, dự trữ 1,57×** so với mô-men khả dụng 0,75 kgf·cm mà thẩm
định đã dùng (chưa bench TT 1:90 thật — số này phải đo, không coi là chắc).

Kiểm tra độc lập: mass 2,434 kg, cáp 2:1 ⇒ căng cáp 1,217 kgf; mô-men tang
1,217×1,3 = 1,58 kgf·cm; qua 4:1 hiệu suất đai 0,85 ⇒ M4 cần 0,465 kgf·cm
chưa cản trượt cột. Số neo 0,478 tương đương đã gồm cản quy đổi ~0,07 kgf.
Trần để giữ dự trữ ≥1,5× là 0,50 kgf·cm ⇒ **ngân sách cản trượt còn lại chỉ
~0,11 kgf (~1,1 N)** ở mass hiện tại; giảm mass xuống 2,375 kg nới thêm
~0,06 kgf. Kết luận: r13 đạt 1,5× trên giấy nhưng **không có dư cho cột
kẹt** — pad POM và thẳng hàng CG (mục 3) là điều kiện sống còn, và cổng
coupon phải đo lực nâng thực tế (lực kéo − trọng lượng ≤1,5 N) chứ không
chỉ nhìn robot leo được.

| Mass | Cản quy đổi | M4 cần (kgf·cm) | Dự trữ /0,75 |
|---|---|---|---|
| 2,434 kg | 0,07 kgf (neo thẩm định) | 0,478 | 1,57× |
| 2,434 kg | 0,15 kgf | 0,494 | 1,52× |
| 2,434 kg | 0,30 kgf | 0,523 | 1,43× — FAIL mục tiêu |
| 2,375 kg | 0,15 kgf | 0,483 | 1,55× |
| 2,375 kg | 0,30 kgf | 0,511 | 1,47× — FAIL mục tiêu |

Trục D6: mô-men xoắn tang 0,155 N·m ⇒ ứng suất cắt ~3,7 MPa; lực hướng kính
đai (căng trước + lực vòng ~6 N) ước ≤40 N trên nhịp gối ~45 mm ⇒ ứng suất
uốn ~21 MPa — thép D6 thừa bền; rủi ro là lệch tâm/đồng trục gây kẹt đai,
không phải gãy trục. Đồng trục puly–tang–ratchet ≤0,3 mm, kiểm bằng quay tay
trước khi lắp motor.

### 2.3 Hành trình và thời gian leo

- Hành trình 254 mm (chưa kể BLOCKED 430): cáp quấn 2×254 = 508 mm; chu vi
  tang r13 = 81,7 mm/vòng ⇒ tang 6,2 vòng, M4 24,9 vòng. Một lớp cáp bước
  2,2 mm cần bề rộng quấn ≥14 mm ⇒ mặt tang ≥18 mm ở mục 2.1 là đủ, còn dư
  ~2 vòng dự trữ không bao giờ xả hết (giữ ≥2 vòng trên tang ở điểm thấp nhất).
- Tốc độ nâng = rpm M4 có tải × 81,7 / (4×2×60) mm/s:

| M4 có tải | Tốc độ nâng | Thời gian 254 mm |
|---|---|---|
| 60 rpm | 10,2 mm/s | 24,9 s |
| 75 rpm | 12,8 mm/s | 19,9 s |
| 90 rpm | 15,3 mm/s | 16,6 s |
| 110,7 rpm (không tải) | 18,8 mm/s | 13,5 s — không dùng để cam kết |

  Rpm có tải của TT 1:90 chưa bench; mốc cắt thu 2:10/về xà 2:30 chỉ khả thi
  nếu leo thật ≤~20 s gồm móc/căn chỉnh. Đo ở coupon C6: thời gian, dòng M4,
  sụt áp. Nếu Đất 430 là thật, thời gian leo nhân ~1,7× — chiến thuật phải
  tính lại, đây là hệ quả nữa của BLOCKED mục 0.

## 3. Ratchet 24T thẳng hàng pawl — tụt ≤2 mm

Lỗi cũ: PAW2 không chạm ratchet, tụt 2,62 > 2 mm.

- Ratchet **24T gắn cứng trên cùng trục D6 với tang** (không qua đai), pawl
  nằm **thẳng hàng cùng mặt phẳng** với ratchet — trục pivot pawl song song
  trục D6, đầu pawl ăn răng sâu ≥2,5 mm, lò xo ép pawl luôn chạm; kiểm ăn
  răng bằng ảnh/quay chậm ở coupon, không suy từ CAD.
- Bước góc 15° ⇒ tụt tối đa một bước răng quy về robot (cáp 2:1):
  13 × (15° rad) / 2 = **1,70 mm ≤ 2 mm** với một pawl — đạt nhưng dư mỏng
  (cộng rơ trục/cáp giãn ~0,3 mm là chạm trần). **Chốt hai pawl lệch nửa
  bước (7,5°)**: tụt tối đa 0,85 + 0,3 ≈ **1,15 mm**, dự trữ rõ ràng; hai
  pawl thép, pivot riêng, một pawl hỏng vẫn giữ tải ở 1,70 mm.
- Kích thước gợi ý: ratchet Ø36 (r pitch 18), bước răng vòng 4,71 mm, cao
  răng ~2,8 mm; lực răng tĩnh = mô-men tang 0,155 N·m / 0,018 ≈ 8,6 N,
  sốc 3× ≈ 26 N — pawl thép dày 3 mm thừa bền; ratchet nhôm hoặc POM, pawl
  bắt buộc thép. Mặt răng khóa gần hướng kính để không tự đẩy pawl bật ra
  khi mất điện; mất điện phải giữ tải (tiêu chí coupon: giữ 60 s, tụt ≤2).
- Hạ robot có kiểm soát: cơ cấu nhấc pawl chỉ mở khi M4 đã căng cáp giữ tải
  (interlock trình tự), cấm nhả pawl tự do khi đang treo.

## 4. Cột trượt — pad POM khe 0,15, chồng ≥100, collar

Lỗi cũ: chốt cột ăn 2 mm một thành, khe trượt 0,7 mm/bên cản nâng 14–28 N.

- Thay chốt một thành bằng **pad POM** trên các mặt trượt: pad ở đầu trên
  cột ngoài và đầu dưới cột trong, mỗi pad dài 20–25 mm, khe **0,15 mm/bên**
  sau khi bù co ngót C0 (khe đo bằng căn lá ở coupon, không lấy số CAD).
- **Chồng cột (overlap) ≥100 mm ở mọi vị trí**, kể cả điểm nâng cao nhất;
  khoảng cách tâm hai pad càng lớn càng tốt trong overlap đó (mục tiêu
  ≥75 mm) để giảm lực ép pad do mô-men lệch CG.
- **Collar** chặn hành trình hai đầu: collar trên cột trong chặn không rút
  quá overlap 100, collar/cữ dưới chặn không tụt qua điểm thấp nhất; collar
  kẹp bằng vít, không dán, chỉnh được khi định nghĩa Đất 430 được giải.
- Thẳng hàng: đường cáp/móc phải qua gần CG, lệch tâm hiệu dụng mục tiêu
  **≤15–30 mm**. Độ nhạy: mô-men lệch W×e với e=100 mm là 2,39 N·m, lực cặp
  pad trên nhịp 80 mm ~30 N, ma sát hai mặt μ=0,2 ⇒ cản ~12 N — vượt xa
  ngân sách 1,1 N ở mục 2.2 và là nguyên nhân cản 14–28 N của bản cũ. Pad
  POM khe 0,15 chỉ phát huy khi e nhỏ và cột song song; hai cột lệch song
  song >0,5 mm trên overlap sẽ tự kẹt bất kể vật liệu pad.
- Cổng đo: kéo cột trượt bằng lực kế ở coupon, cản trượt toàn cụm ≤1,5 N
  (mục 2.2); không đạt thì sửa thẳng hàng/pad, không tăng lực tời để ép qua.

## 5. Mass — cụm sửa cộng thêm, phải bù ở nơi khác

Ước lượng thay đổi so với P17-F (2.434,43 g, đã FAIL trần 2.400, mục tiêu
≤2.375 g). Số dưới là ước kỹ thuật, cân thật từng món ở coupon:

| Hạng mục | Δ ước |
|---|---|
| Trục thép D6 L~90 (trước đây không có) | +20 g |
| Gối ngoài 626ZZ + bracket gusset PETG | +22–34 g |
| Ratchet 24T nhôm Ø36 + 2 pawl thép + lò xo/pivot | +14–20 g |
| Collar trục/cột (nhôm) | +6–10 g |
| Pad POM 8 miếng + vít | +8–12 g |
| Xe float cờ + lò xo định tâm/compliance + hàm lót | +15–25 g |
| Tang r15→r13, bỏ detent/clamp cũ | −8–13 g |
| **Net cụm cờ/leo** | **+72–113 g** |

Một phần puly 80T/pawl cũ có thể đã nằm trong 420 chi tiết P17-F — phải đối
chiếu BOM diff khi sửa CAD để không cộng trùng; nhưng trục D6/gối ngoài/
float là cộng thật. Hệ quả: để chạm ≤2.375 g cần giảm **tổng 131–172 g** ở
nơi khác (ưu tiên phần cao, hạ CG 144,6→~120), **không** cắt vào gá tời/
pawl/pad/collar. Chưa có phương án giảm tương ứng thì mass vẫn FAIL và không
mở in toàn xe, dù cơ cấu cờ/leo đúng.

## 6. Cổng kiểm chứng (coupon C6 + cờ)

- Cờ: 30 lượt cắm ≥27 đạt, mục tiêu ≥29; đứng vững sau rút tay, lệch tâm
  ≤±15 mm; thử sai số định vị ±10 mm float vẫn cắm được; không lần nào nhả
  trước cữ sâu.
- Leo: 30 chu trình không rơi, tụt đo thật ≤2 mm (mục tiêu ≤1,15 với hai
  pawl), giữ 60 s, mất điện giữ tải; lực nâng − trọng lượng ≤1,5 N; thời
  gian leo và dòng M4 ghi phiếu; overlap ≥100 và khe pad 0,15 đo căn lá.
- Mọi số mô-men/dự trữ ở trên là trên giấy (SIM_UNCALIBRATED): mô-men khả
  dụng M4 0,75 và S4 12 kgf·cm, rpm có tải, μ pad, mass cột cờ đều chờ bench.
- Đất 430 BLOCKED (mục 0) chặn khóa cột/hành trình cuối; Nước vẫn khóa,
  chỉ leo Đất.
