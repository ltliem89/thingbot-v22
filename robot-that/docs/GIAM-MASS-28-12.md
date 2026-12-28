# Giảm mass tích hợp robot thật — 28/12/2026

> **Đính chính theo luật, 28/12/2026.** Nội dung bên dưới giữ nguyên để làm hồ sơ.
> S2/S3 dùng SG90, không dùng MG90S (RE02). Cột cờ phải dài 120–150 mm, không phải 300 mm (B.2.3.3). "Đất 430" là chiều dài đoạn xà, không phải độ cao, nên không có chuyện thiếu 176 mm (B.2.2.4). Số mass, lòng gá, chiều dài dây và mô-men tính theo linh kiện cũ phải đo và tính lại.

Trạng thái: PARTIAL/DRAFT, SIM_UNCALIBRATED. Không mua, không in, không push
theo file này. Căn cứ: `TONG-HOP-SUA-28-12.md`, `SUA-DIEN-MASS-CG.md`
(mô hình phân bổ 2.346 g), `SUA-GAM-CASTER.md` (−10,60 g, model r6),
`SUA-THU-XA-FIFO.md` (+42 g, khoảng +34…+50), `SUA-CO-LEO.md`
(+72…+113 g), `THAM-DINH-CHOT-NOI-VA-IN-350.md`, `KIEM-DOC-LAP-IN350-COMMIT.md`.
Mọi số dưới đây là ngân sách thiết kế chờ cổng cân mục 5, chưa phải số cân thật.

## 0. Kết luận

1. Dự báo tích hợp của `TONG-HOP-SUA-28-12.md` là **2.449…2.490 g**
   (2.346 − 10,6 + 42 + 72…113), cần giảm **74…115 g** để chạm ≤2.375 g.
   Sau khi khử trùng lặp (mục 1.2), các hiệu chỉnh gần như triệt tiêu nhau
   nhưng điểm quy hoạch dịch lên **≈2.484 g** (khoảng nhạy 2.463…2.504 g):
   không được hạ dự báo nhờ khử trùng lặp khi chưa có BOM-diff CAD.
2. Gói giảm đề xuất **124 g** (Tầng A 77 g + Tầng B 47 g, mục 2), không cắt
   gối/tensioner/cữ/pawl/pad/collar/gá servo/gá caster/gá TT. Kết quả trên
   số: **2.325…2.366 g** theo dải tổng hợp gốc, **≈2.360 g** tại điểm quy
   hoạch đã khử trùng lặp — còn biên ≈15 g. Tầng C dự phòng 24 g chỉ triển
   khai nếu cổng cân từng cụm vượt trần.
3. CGy sau gói giảm **119,6…120,8 mm** (mục tiêu ~120) với điều kiện trần
   cao độ trọng tâm từng hạng mục của vai điện đạt thật; chỉ đạt một nửa
   mức hạ thì CGy ≈132 mm, vẫn FAIL.
4. Caster phải tính trên **cơ sở dọc 154 mm** (trục lái z=−70, tiếp xúc
   caster z=+84 khi trục z=94, trail 10), không phải 220 mm như mô hình vai
   điện. Xe rỗng nhắm **28,2…28,7%** tùy khối lượng bóng thật; bóng ≥15 g thì
   không thể đồng thời đạt 28–30% cả rỗng lẫn 8 bóng với tâm chứa bóng
   z≈+25 hiện tại (mục 4.2) — cân bóng ở G0 là cổng quyết định.
5. Bao gập 290×454×289 mm và truyền động không bị gói giảm phá vỡ trên số
   (mục 4.3–4.4). Đất 430, MG90S/BTC, rail ThingBot vẫn BLOCKED như cũ.

## 1. Sổ mass tích hợp, khử trùng lặp

### 1.1 Cộng độc lập (số của TONG-HOP, kiểm lại)

| Dòng | Δ (g) | Tổng (g) | Nguồn |
|---|---:|---:|---|
| P17-F gốc, 420 chi tiết | — | 2.434,43 | README/TONG-HOP |
| Vai điện/mass: giảm gộp −120,43, gá servo hai má +32 | −88,43 | 2.346,00 | SUA-DIEN-MASS-CG mục 5 |
| Gầm/caster/TT lái (model r6, 426 chi tiết) | −10,60 | 2.335,40 | SUA-GAM-CASTER mục 6 |
| Thu–xả/FIFO | +42 (34…50) | 2.377,40 | SUA-THU-XA-FIFO mục 8 |
| Cờ/leo | +72…113 (giữa 92,5) | **2.449,4…2.490,4** | SUA-CO-LEO mục 5 |

Lưu ý nền: bảng vai điện là **mô hình phân bổ hiệu chuẩn** (tổng khớp
2.434,43 g, CGy mô hình 144,61 so với P17-F 144,58), cột "sau" là trần
mass + trần y từng hạng mục, không phải CAD đã đạt. Cộng delta cơ khí vào
trần đó chỉ đúng nếu các khoản giảm của vai điện không trùng với delta cơ
khí — mục 1.2 kiểm tra việc này.

### 1.2 Ba nhóm hiệu chỉnh trùng lặp/thiếu

**(a) Giảm của vai điện trùng với delta cơ khí — cộng trả lại ≈+20 g.**
Khoản giảm đã được tính một lần trong delta cơ khí thì không được tính lần
hai trong trần vai điện:

| Trùng lặp | Ước (g) | Căn cứ |
|---|---:|---|
| Khung −18 (khoét/infill/mica) vs bỏ gusset/bridge/CASTADJ, bracket liền của vai gầm | +5 | SUA-GAM mục 2, 6 |
| FIFO+máng −23 (thành/nắp PET thay in) vs nắp PET, stripper PET, rút kênh của vai thu–xả | +5 | SUA-THU-XA mục 4, 5, 8 |
| Intake −12 (trục ống rỗng, cánh TPU mỏng) vs ứng viên cánh/lưng đai của vai thu–xả | +3 | SUA-THU-XA mục 8 |
| Đai/puly/trục −12,43 (gồm tang r13) vs tang r15→r13, bỏ detent trong delta cờ/leo | +4 | SUA-CO-LEO mục 5 |
| Cột+tay −23 (bỏ gusset trùng) vs bracket gusset tời cộng thêm | +3 | SUA-CO-LEO mục 2, 5 |
| **Tổng cộng trả** | **+20** (nhạy 12…28) | |

**(b) Delta cờ/leo có thể cộng trùng chi tiết đã có trong P17-F — trừ ≈−18 g.**
`SUA-CO-LEO.md` tự ghi "một phần puly 80T/pawl cũ có thể đã nằm trong 420
chi tiết P17-F". PAW2 không chạm ratchet nghĩa là ratchet và ít nhất một
pawl đã tồn tại trong bản gốc; delta +14…20 g cho "ratchet + 2 pawl + lò
xo/pivot" tính như toàn bộ là mới. Tương tự bracket tời và collar/clamp cũ.

| Cộng trùng giả định | Ước (g) |
|---|---:|
| Ratchet + pawl cũ đã nằm trong 2.434,43 g | −10 |
| Bracket/gusset tời cũ | −6 |
| Collar/clamp cũ | −2 |
| **Tổng trừ** | **−18** (nhạy −8…−25) |

Đây là **giả định chờ BOM-diff**, không phải số đã chứng minh: chỉ được
ghi nhận khi đối chiếu danh sách 420 chi tiết P17-F với CAD sửa và chỉ ra
được mã chi tiết cũ bị thay.

**(c) Delta thu–xả thiếu lõi ống roller — cộng ≈+12 g.**
`SUA-THU-XA-FIFO.md` mục 2 bắt buộc lõi roller là ống cứng Ø20–24 thành
≥1,5 dán/khóa với trục D5, mút chỉ là lớp ngoài; nhưng bảng delta mục 8
không có dòng lõi ống. Ống PP Ø24 thành 2, L156: π(12²−10²)×156×0,90/1000
≈19,4 g, trừ phần mút lõi bị thay ≈7 g → net ≈+12 g (nhạy 0…+19 tùy
P17-F đã có lõi hay chưa và vật liệu ống; **cấm ống nhôm** Ø24 ≈45 g).
Chốt vật liệu ống PP/PVC nhẹ và cân lõi ở coupon C4.

### 1.3 Dự báo quy hoạch sau khử trùng lặp

| | Thấp | Giữa | Cao |
|---|---:|---:|---:|
| Cộng độc lập (1.1) | 2.449,4 | 2.469,9 | 2.490,4 |
| Hiệu chỉnh net (a)+(b)+(c) = +20−18+12 | +14 | +14 | +14 |
| **Quy hoạch** | **2.463** | **2.484** | **2.504** |
| Cần giảm tới ≤2.375 | 88 | 109 | 129 |

Dải nhạy của hiệu chỉnh net là −13…+39 g nếu cộng dồn cực trị, nên điểm
quy hoạch chỉ dùng để **định cỡ gói giảm**, không dùng để khóa CAD toàn xe.
Sai số thứ hai: mass model P17-F tự nó đã lệch thực tế ở vài món (vai gầm
sửa 625 từ 6 g xuống 3 g, hub 9→5,4 g; puly 36T ghi 10 g, đai 512 ghi
12 g chưa cân). Vì vậy mục tiêu thiết kế là **2.345…2.365 g**, không nhắm
sát 2.375 g. Trần 2.375 g là trần nội bộ; luật không giới hạn khối lượng
nếu không hư sân, nhưng dự trữ mô-men tời M4 cần mass thấp (mục 4.4).

## 2. Gói giảm 124 g + dự phòng 24 g

Nguyên tắc: chỉ khoét/thay tấm/giảm infill ở vùng không chịu lực và đổi
vật liệu ở tay/cột/trục phụ sau khi tính bền; **không** cắt mỏng gối bánh,
bracket caster, tensioner, cữ S1, pawl/ratchet, pad POM, collar, gá servo
hai má, gá TT, đế cột hopper. Cột "ghi nhận" là số bảo thủ đã trừ trùng lặp
với trần vai điện và ứng viên của vai thu–xả; khoảng trong ngoặc là dải
ước tính trước slicer/cân. y = cao độ trọng tâm phần giảm (mm từ mặt sân),
z = tọa độ dọc (trục lái z=−70, caster z=+94) để tính CG/caster mục 4.

### Tầng A — khoét/tấm/infill, không đổi kiến trúc: 77 g

| # | Hạng mục | Ghi nhận (g) | y / z | Cách tính / điều kiện |
|---|---|---:|---|---|
| A1 | Vỏ trên, vòm bánh, thành hopper ngoài FIFO: PET tấm 0,65–1,0 + gân in rời thay thành in cao | −20 (14…28) | 215 / +15 | Diện tích tấm hóa ≈0,07 m²; thành in 2,5 mm đặc ~55% ≈1,75 kg/m², PET 0,65 ≈0,90 kg/m². Giữ gân giữ hình, không che cửa công tắc, không vượt bao X=290 |
| A2 | Sàn + sườn dưới khoét cửa sổ ngoài đường lực caster/TT/tời, giữ rail và gân | −12 (8…16) | 55 / 0 | Mặt F1+F2 ước 160…215 g nhựa; khoét ≈25% vùng nhẹ. Không khoét tam giác tải bracket caster, boss gối, chân cột |
| A3 | Má intake, lưng đai BCK1, tường hopper khoét cửa sổ | −8 (6…11) | 150 / +55 | Ứng viên vai thu–xả −13,4 g, đã trừ 1/3 trùng trần khung/intake vai điện. Giữ mép quanh gối roller/jack/tensioner ≥8 mm |
| A4 | Cánh gạt + thanh kẹp đai khoét/thu mỏng | −4 (3…6) | 165 / +70 | Ứng viên −6 g trừ trùng "cánh TPU mỏng" vai điện. Không yếu chân cánh; kiểm thu 100 bóng C4 |
| A5 | Máng xả khoét + thành PET | −3 (2…4) | 185 / −20 | Ứng viên −4 g trừ trùng trần FIFO+máng. Giữ độ cứng miệng máng, lặp góc cữ S1 ≤0,5° |
| A6 | FIFO: sàn PLA+ 1,5 → PET 1,0 + gân dưới ngoài vệt bóng; vách ngăn PLA 1,5 → PET 0,65 uốn + gờ labyrinth | −9 (6…12) | 215 / +25 | Sàn ≈0,013 m²: 1,86→1,38 kg/m² ≈−6 g; vách ≈0,006 m²: 1,86→0,90 ≈−5 g; ghi nhận −9. Giữ lòng 44,0, dốc 3°, khe nắp 4,5; coupon C5 đo μ lăn và độ võng, FAIL thì trả sàn PLA và lấy Tầng C bù |
| A7 | Infill/thành vùng nhẹ: infill 25→12%, thành 3→2 lớp ở vỏ/khay/nắp không chịu lực | −14 (10…20) | 140 / +10 | Nhựa trên xe mục tiêu 650…750 g, vùng nhẹ ≈40%. Không áp cho gá/gối/tensioner/cữ/pawl seat/pad/collar (giữ infill 40…60%). Chốt bằng gram slicer A/B từng mặt |
| A8 | Vít/insert → ngàm PETG + liền khối ở vỏ, nắp FIFO, khay điện | −7 (5…10) | 130 / +10 | ≈16 điểm × ~1,4 g (M3+đai ốc/insert) trừ khối ngàm. Không bỏ vít gá servo/caster 4×M4/tensioner/cữ/pawl/collar/gối |

### Tầng B — vật liệu tay/cột/trục phụ, cần coupon: 47 g

| # | Hạng mục | Ghi nhận (g) | y / z | Cách tính / điều kiện |
|---|---|---:|---|---|
| B1 | Tay cờ 230: nhôm 10×10 thành 1 (≈22,4 g) → ống carbon Ø10/8 (≈10,1 g) | −10 (9…12) | 240 / −30 | π(5²−4²)×230×1,55/1000≈10,1 g. Đầu kẹp có bạc lót không nứt ống; đo võng đầu tay dưới cột+cờ thật, float ±8…10 và cữ sâu giữ nguyên. Giảm mô-men S4 ≈0,24 kgf·cm |
| B2 | Cột leo: thành nhôm 1,0 → 0,8 (15×15 L360×2: 54,4→44,2 g/cây; 12×12 L340×2: 40,4→32,9 g/cây) | −16 (0…32) | 205 / −40 | Gross −35,4 g, đã trừ trùng "cột trên nhẹ hóa" −23 g của vai điện nên ghi nhận −16. **Chỉ ghi nhận sau khi G0 đo thành cột thật**: nếu cột mua sẵn đã thành 0,8 thì khoản này = 0 và phải mở Tầng C. Giữ nguyên kích thước ngoài 15/12 nên khe pad 0,15, overlap ≥100, collar không đổi; kiểm móp tại pad/collar ở C6 |
| B3 | Tie ngang D4 L220 thép (≈21,7 g) → ống nhôm Ø6/4 (≈9,3 g) | −9 (8…11) | 80 / 0 | Đầu nối ren/bạc hai đầu tính trong số ghi nhận. Không thay trục lái/roller/jack/tời chịu uốn qua gối |
| B4 | Puly 80T/36T/20T khoét nan hoa ngoài vùng răng và hub | −6 (4…8) | 125 / +40 | Vai điện đã tính puly khoét trong −12,43 g; đây là phần khoét sâu thêm. Giữ hub vít chí, đồng phẳng ≤0,3 mm, tensioner giữ nguyên |
| B5 | Khay điện PLA in → PET uốn + gân, đế pin liền sàn giữ nguyên | −6 (4…8) | 60 / −10 | Diện tích ≈0,03 m². Giữ cách điện, rãnh trượt pin ±12, cửa công tắc, máng dây R≥30 |

**Tổng ghi nhận Tầng A+B = 124 g** (dải ước 92…150 g; B2 là khoản rủi ro
nhất). Kết quả: 2.449…2.490 − 124 = **2.325…2.366 g**; tại điểm quy hoạch
2.484 − 124 = **2.360 g**. Riêng dải thấp chỉ cần 74 g nên Tầng A (77 g) đã
đủ trên số; dải cao và điểm quy hoạch bắt buộc cả Tầng B.

### Tầng C — dự phòng 24 g, chỉ mở khi cổng cân vượt trần

| # | Hạng mục | Ước (g) | Điều kiện |
|---|---|---:|---|
| C1 | Bỏ hẳn vỏ trên, chỉ giữ PET 0,65 che bụi tháo nhanh | −8 | Không ảnh hưởng bypass bóng/nắp FIFO; kiểm va chạm bóng văng |
| C2 | Sàn khoét lớn + PET 0,65 che đáy (giữ gầm sau lún ≥3…4 mm) | −6 | Không cày thảm EVA, không yếu chân gá TT/caster |
| C3 | Trục roller D5 đặc → ống thép Ø6/4 + bạc adapter vào 625 | −4 | I uốn ống 50,9 > đặc 30,7 mm⁴ nhưng phải qua C4 võng ≤0,3 mm @20 N và đồng trục jack |
| C4 | Cột cờ carbon/mỏng hơn | −6 | Chỉ khi cờ là tự chế; nếu cờ BTC cấp cố định thì khoản này = 0. Giữ kẹp cách đầu 55…60, collar chống tuột |

Không dùng các cách sau để cứu mass: bỏ gối ngoài roller/jack/tời, bỏ
tensioner, bỏ cữ S1, một pawl thay hai pawl, mỏng pad/collar, gá servo một
má, giảm vít caster 4×M4, rút ngắn cột leo khi Đất 430 chưa rõ, giảm pin
xuống một cell, thêm UBEC/driver. Các mục này là chốt chịu lực/an toàn đã
chốt ở các vai trước.

## 3. Trần mass từng cụm sau gói giảm (cổng cân)

Phân bổ delta cơ khí vào hạng mục vai điện (gầm −10,6 chia khung −6 /
đai-gối −4,6; thu–xả +42 chia FIFO+máng +13 / intake +29; cờ/leo giữa
+92,5 vào cột+tay). Cột "trần" là số cân cụm hoàn chỉnh phải đạt; vượt
trần cụm nào dừng cụm đó, không bù trừ miệng sang cụm khác.

| Cụm | Trần vai điện (g) | + Delta cơ khí | − Gói giảm | **Trần cân cụm (g)** |
|---|---:|---:|---:|---:|
| Khung/sườn/sàn | 412 | −6 | 21 | **385** |
| FIFO + máng xả | 262 | +13 | 16 | **259** |
| Intake/băng/roller | 198 | +29 | 12 | **215** |
| Cột leo + tay cờ | 242 | +92,5 | 26 | **308,5** |
| Khay điện/máng dây/ThingBot/pin | 358 | 0 | 10 | **348** |
| Đai/puly/trục/vòng bi/vít | 174 | −4,6 | 15 | **154,4** |
| Vỏ/đệm/TPU còn lại | 162 | 0 | 24 | **138** |
| Kit cố định: TT 124 + bánh/caster 134 + MG996R 180 + MG90S 28 + gá servo 32 + cờ 40 | 538 | 0 | 0 | **538** |
| **Tổng (điểm giữa)** | **2.346** | **+123,9** | **124** | **2.345,9** |

Cụm cột+tay là nơi vượt trần vai điện nhiều nhất (242 → 308,5 g): gói giảm
chỉ lấy lại 26 g ở đó, phần còn lại phải gánh ở vỏ/khung/FIFO/intake. Nếu
delta cờ/leo ở đầu cao +113 g, trần cột+tay thành 329 g và tổng thành
2.366,4 g — vẫn dưới 2.375 g nhưng biên chỉ còn 8,6 g, phải mở một phần
Tầng C. Nếu B2 = 0 (cột đã thành 0,8), tổng cộng thêm 16 g → mở Tầng C
toàn bộ hoặc Liêm duyệt trần mới.

## 4. Kiểm CG, caster, bao, truyền động

### 4.1 CGy ≈ 120 mm

CGy tích hợp trước gói giảm: vai điện 118,32 mm tại 2.346 g, cộng gầm
−10,6 g tại y≈45, thu–xả +42 g tại y≈165, cờ/leo +72…113 g tại y≈190 →
**CGy 121,5…122,7 mm** tại 2.449…2.490 g. Gói giảm 124 g có trọng tâm
y≈159 mm (giảm ưu tiên phần cao: A1/A6/B1/B2) →

| Kịch bản | Mass sau giảm (g) | CGy sau giảm (mm) |
|---|---:|---:|
| Thấp | 2.325,4 | 119,6 |
| Giữa | 2.345,9 | 120,2 |
| Cao | 2.366,4 | 120,8 |

Đạt mục tiêu ~120 mm trên số. Điều kiện cứng: trần y từng hạng mục vai
điện (pin y≈54, mạch y≈62, FIFO y≤175, cột+tay y≤225) phải đạt trong CAD;
vai điện đã cảnh báo đạt một nửa mức hạ thì CGy ≈130,9 mm trước delta cơ
khí, tức sau gói giảm vẫn ≈132 mm — FAIL. Giảm mass thấp (A2/B5) làm CGy
tăng nhẹ và đã được bù bởi giảm mass cao trong cùng gói; không triển khai
A2/B5 đơn độc mà bỏ A1/A6/B1/B2. CGx giữ |CGx| ≤3 mm bằng pin/mạch đặt
giữa như vai điện; gói giảm đối xứng hai bên, riêng B4/A3 khoét đối xứng.

### 4.2 Caster 28–30% rỗng và 8 bóng — sửa cơ sở dọc

Mô hình vai điện dùng cơ sở 220 mm và CGz 64,3 mm từ trục lái; hình học vai
gầm cho trục lái z=−70, trục caster danh định z=94, trail 10 → tiếp xúc
z=84, **cơ sở 154 mm**. Trên cơ sở này P17-F (CGz=−26,14) cho caster
28,48%, model r6 (CGz=−25,10) cho 29,16% rỗng và 29,42% với 8 bóng 2,7 g
tại z=25 — khớp bảng vai gầm. Cửa sổ 28–30% tương ứng CGz −26,88…−23,80,
chỉ rộng **3,08 mm** (không phải 4,4 mm); rãnh pin ±12 mm dịch CGz
±0,54 mm ≈ ±0,35 điểm % (không phải 0,25).

Gói giảm có trọng tâm z≈+5 nên CGz dịch về sau: từ giả định tích hợp
CGz≈−25,0 (caster 29,2%) xuống **CGz≈−26,6, caster rỗng ≈28,2%** tại mọi
kịch bản mass. Trim pin về trước hết rãnh +12 mm đưa rỗng lên ≈28,55%.
Mục tiêu rỗng phải chọn theo khối lượng bóng thật (tâm 8 bóng z≈+25,
y≈228, xe 2.346 g sau giảm):

| Bóng thật | Caster 8 bóng khi rỗng 28,2% | Rỗng tối đa để 8 bóng ≤29,8% | Kết luận |
|---:|---:|---:|---|
| 2,7 g (sim) | 28,5% | 29,5% | Đạt cả hai, trim pin giữa rãnh |
| 10 g | 29,3% | 28,7% | Đạt cả hai nếu rỗng 28,2…28,7% |
| 13 g (kịch bản lực vai thu–xả dùng 20 g) | 29,6% | 28,4% | Đạt sát biên, rỗng nhắm 28,2…28,4% |
| 15 g | 29,8% | 28,2% | Chỉ đạt tại đúng điểm rỗng 28,2%, không biên |
| 20 g | 30,3% | 27,6% (<28) | **Không thể đạt cả hai** với tâm bóng z=+25 |

Nếu bóng thật ≥15 g, ba lựa chọn phải chốt trước khóa CAD: (i) dịch tâm
chứa bóng về sau (bóng 20 g cần tâm z≤+8 để rỗng 28,6% và 8 bóng ≤30%),
(ii) ghi riêng dải 8 bóng như đề xuất kiểm độc lập (PASS nguyên mẫu rỗng
28–30%, 8 bóng báo riêng) và chấp nhận lái nặng đầu khi đủ bóng, hoặc
(iii) đổi bộ lỗ trục caster theo trail đo thật (z=86/90/94/98) kết hợp
trim pin — lưu ý bộ lỗ không đổi được giữa trận. Không chốt mục tiêu rỗng
28,6…29,2% như vai điện nữa nếu bóng >10 g. Cân 4 điểm trên thảm EVA thật
(lún ~2 mm) là số chốt; trail/pitch caster vẫn BLOCKED chờ C1.

### 4.3 Bao gập 290×454×289 mm

Gói giảm không thêm chi tiết nào ra ngoài bao: PET tấm A1/A6/B5 nằm trong
mặt vỏ/sàn cũ, khoét A2/A3/A5 chỉ bỏ vật liệu, tay carbon Ø10 thay nhôm
10×10 cùng bao, cột B2 giữ kích thước ngoài 15/12 nên khe pad/collar/overlap
không đổi, tie ống Ø6 thay D4 kiểm khe máng dây ≥10 mm. Rộng X=290 (dư 10
so với 300), dài Z=289 (dư 11), cao gập Y=454 (dư 46 so với 500 xuất phát);
mở một chiều ≤500, cao mở ≤850 giữ nguyên vì không đổi hành trình tay/cột.
Vẫn phải đo thước pose gập gồm dây/horn/kẹp pin nhô ra và kiểm sweep caster
Ø56, vòng quét horn, flap FIFO trong CAD trước coupon.

### 4.4 Truyền động sau giảm mass

- **Tời M4:** tại 2.346…2.366 g, tang r13, cản quy đổi 0,15 kgf → dự trữ
  ≈1,55× theo bảng vai cờ/leo (2.375 g cho 1,55×); cản 0,30 kgf → ≈1,48×,
  FAIL mục tiêu 1,5×. Giảm mass không thay được pad POM khe 0,15, overlap
  ≥100 và thẳng hàng cáp qua CG; cổng C6 đo lực nâng − trọng lượng ≤1,5 N.
  Leo khi đã xả bóng; leo cùng 8 bóng 20 g cộng 160 g làm dự trữ tụt rõ.
- **Băng M3:** tỉ số 48:20, v_đai = 0,00288×rpm không đổi; cổng bench
  ≥76,4 rpm có tải cho trung vị 0,22 m/s, tổng lực tiếp tuyến ≤~7,8 N.
  A3/A4 khoét không được làm cánh lệch pitch 64 hay chạm stripper khe 32.
- **Lái M1/M2:** mass giảm ~5% so với tích hợp chưa giảm, cản lăn EVA và
  mô-men tăng tốc giảm tương ứng; ramp 0,3–0,4 m/s², trim cặp TT lệch
  rpm <3% giữ nguyên. Caster rỗng 28,2…28,7% nhẹ đầu hơn 29,2% nên quay
  đầu dễ hơn, kiểm lật ngửa khi tăng tốc ở CGy≈120 (xa ngưỡng hơn CGy 145).
- **Servo:** S4 nhẹ đi ≈0,24 kgf·cm nhờ tay carbon, dự trữ tĩnh ~4,2× giữ
  nguyên trên giấy; interlock pha điện, gá hai má, máng dây R≥30 không đổi.
  MG90S chờ BTC, SG90 dự phòng cùng gá như cũ.

## 5. Cổng cân — thứ tự và luật dừng

1. **G0 cân kit trước khóa CAD:** từng TT, MG996R, MG90S/SG90, caster, bánh
   Ø65, ThingBot+PS2, 2 cell 18650, **bóng thật (≥8 quả, lấy max/trung
   bình)**, cột nhôm 15/12 (đo thành + cân từng cây), tay, cột cờ+cờ, puly/
   đai/625/626. Số cân thay số model trong sổ mục 1; bóng ≥15 g kích hoạt
   quyết định mục 4.2, cột thành 0,8 sẵn kích hoạt Tầng C.
2. **BOM-diff CAD:** đối chiếu 420 chi tiết P17-F với CAD sửa, xác nhận
   khoản trừ −18 g mục 1.2(b) bằng mã chi tiết; xuất mass properties từng
   cụm so trần mục 3 và trần y vai điện. Cụm vượt trần → sửa cụm đó trước
   khi phát hành mặt in của cụm.
3. **Slicer từng mặt F1–F10:** gram slicer + cài đặt ghi vào phiếu; nhựa
   trên xe mục tiêu 650…750 g. Dự báo tích lũy (kit đã cân + mặt đã in +
   mặt còn lại theo slicer) vượt **2.360 g** thì mở Tầng C, vượt
   **2.375 g** thì dừng phát hành mặt tiếp theo.
4. **Cân từng mặt in và từng cụm lắp:** lệch cân thật vs slicer >10% dừng
   kiểm infill/thành. Cân cụm so trần mục 3; không bù trừ miệng.
5. **Cân toàn xe + 4 điểm:** xe hoàn thiện (gồm cờ, pin, dây) ≤2.375 g,
   mục tiêu ≤2.365 g; cân 4 điểm trên EVA rỗng và 8 bóng, chọn bộ lỗ trục
   caster theo trail đo + trim pin, chốt caster theo bảng mục 4.2.
6. **CGy thực đo:** nghiêng/treo đối chiếu ~120 mm (chấp nhận 115…125 mm
   nếu caster và lật đạt); |CGx| ≤3 mm. Lệch quá dải → dời pin/mạch theo
   chiều đứng/dọc, không thêm ballast.
7. Coupon liên quan phải PASS trước khi ghi nhận khoản giảm tương ứng:
   C4 (A3/A4/C3, lõi roller), C5 (A6), C6 (B2 pad/collar, tụt pawl ≤2 mm),
   C7 (A8 ngàm, nối PET/mica), C1/C2 (caster/gối không bị A2 khoét chạm),
   C3 (gá servo), C8 (điện). FAIL coupon nào, khoản giảm của coupon đó bị
   rút khỏi sổ và Tầng C/thiết kế lại phải bù đủ.

## 6. Giả định, BLOCKED, việc chờ chốt

- Giả định chính: delta thu–xả +42 và cờ/leo +72…113 đúng dải; trần y vai
  điện đạt thật; tâm delta cờ/leo y≈190, thu–xả y≈165; tâm 8 bóng z≈+25,
  y≈228; trail caster 10 mm; cột nhôm thành gốc 1,0 mm; cờ 40 g tự chế.
  Mỗi giả định có cổng đo ở mục 5, sai giả định nào sổ mass phải tính lại.
- BLOCKED giữ nguyên: định nghĩa Đất 430 (không rút cột/cáp để giảm mass),
  MG90S hợp lệ chờ BTC, giới hạn dòng rail ThingBot, dây MG996R/TT chưa đo,
  trail/pitch caster, hốc bánh vàng, rpm/mô-men TT 1:90 chưa bench.
- Chờ Mỹ/Liêm chốt: (i) chấp nhận tay carbon + cột thành 0,8 + FIFO sàn/
  vách PET (Tầng B/A6) hay giữ vật liệu cũ và duyệt trần mass mới;
  (ii) nếu bóng ≥15 g, chọn dịch tâm chứa bóng hay ghi riêng dải caster
  8 bóng; (iii) mở Tầng C ngay trong CAD hay chỉ khi cổng cân vượt.
- File này không mở cổng mua/in/push. Drive trước, GitHub sau; chỉ đưa vào
  commit `robot-that/` khi Liêm duyệt nội dung như các file staging khác.
