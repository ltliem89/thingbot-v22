# Chuẩn khớp kết nối — in xong lắp dễ, khung chắc, tháo sửa được

Trạng thái 28/12/2026: **PARTIAL/DRAFT, SIM_UNCALIBRATED.** Đây là chuẩn để vẽ CAD
tích hợp và in coupon khớp C0/C7; chưa phải bằng chứng lắp thật. Evidence vật lí
0/4 PASS. Không in toàn xe trước coupon cụm PASS.

## 1. Nguyên tắc chốt

1. **Mộng âm–dương và chốt chỉ định vị; vít mới giữ lực.** Mộng/vai/chốt chịu cắt
   và giữ hình học, vít tạo lực kẹp. Không để vít chịu cắt một mình ở khung chính.
2. **Mỗi mặt lắp lớn: 1 chốt tròn + 1 chốt rãnh.** Tự căn vị trí, không siêu tĩnh
   do co ngót in. Chốt thép/POM Ø4, pitch ≥40 mm (khung ≥50 mm).
3. **Khớp chịu lực/tháo nhiều: bu-lông xuyên + đai ốc kẹp/nyloc.** Insert nhiệt chỉ
   chỗ không xuyên được (nắp, gá servo, khay). Cấm vít tự ren vào nhựa ở khớp chịu
   lực, rung, tháo lặp. Cấm ngàm/mộng không vít làm đường tải caster/TT/servo/tời.
4. **PETG rão dưới lực kẹp:** bu-lông xuyên PETG chịu lực phải có washer lớn;
   caster/bracket thêm ống giới hạn nén kim loại ID4,2/OD6.
5. **Mọi khớp ghi đủ 6 mục trong CAD:** mặt chuẩn, chốt định vị, loại vít/đai ốc,
   mô-men siết, đường tháo, coupon kiểm. Không ghi chung chung “bắt vít M3”.
6. Chi tiết trái/phải, shim, puly, pawl có dấu hướng chống lắp ngược. Mọi vít chịu
   lực phải đưa được tua vít/lục giác thẳng trục khi xe đã lắp đủ cụm kề.

## 2. Chuẩn hình học khớp (số khởi điểm, bù co theo C0 từng cuộn)

| Khớp | Chuẩn |
|---|---|
| Mộng khung PETG–PETG | Lưỡi dày 3,0, rãnh rộng 3,40 (khe 0,20/bên), ăn sâu 6–8, khe đáy 0,40, bo đáy R≥1, vát dẫn 0,8×45°; đoạn mộng 25–40, cách 8–12. Mặt vai là chuẩn, không lấy đáy rãnh làm chuẩn. Không mộng đuôi én khung chính |
| Mộng nối FIFO PETG–PLA+ | Khe 0,20–0,25/bên, mộng ≥24 rộng ×3 dày ×10 sâu, 2 chốt thép Ø4 pitch 40 (tròn+rãnh), 2×M3 insert kẹp mặt nối ngoài lòng kênh; gờ lòng kênh ≤0,3 (cứng ≤0,5 là FAIL sửa) |
| Chốt định vị | Thép/POM Ø4: phía tháo lỗ Ø4,10–4,20, phía cố định Ø3,90–4,00 ép/bạc; ăn sâu ≥6/phía, khe đáy 0,5, chamfer 0,5×45°; boss quanh lỗ Ø≥9 |
| Ngàm tháo nhanh PETG | Dầm L12–18 × dày1,6–2,2 × rộng6–10, móc 0,8–1,2, góc dẫn 30°, góc giữ 45–60°, khe bên 0,25/bên, bo chân R≥0,8, uốn trong mặt XY. Chỉ vỏ/nắp/khay/máng dây; nắp lớn 2 ngàm + 1–2 vít M3 chống bật. PLA+ không ngàm uốn lặp |
| M3 xuyên + đai ốc kẹp | Lỗ qua Ø3,4; hốc đai ốc AF 5,70–5,85 PETG, sâu 2,6–2,8, có gờ giữ đai ốc không rơi; washer Ø7–8 |
| M4 xuyên + nyloc | Lỗ qua Ø4,5; washer Ø9–10; caster/bracket thêm ống giới hạn nén. Caster 4×M4×14 xuyên + nyloc |
| Insert nhiệt M3 | Lỗ Ø4,0–4,2 (đúng khi OD insert ~4,5–4,7; đo insert thật G0), boss ≥Ø7,5, chịu lực Ø8,5, thành quanh ≥1,8 PETG/2,2 PLA+, sâu lỗ = dài insert +0,8–1,2, ép chìm 0–0,2, vuông góc ≤1° |
| Insert nhiệt M4 | Lỗ 5,4–5,7 (OD ~6,0–6,3), boss ≥Ø10,5 ưu tiên 11,5 |
| Vít tự ren (chỉ nhẹ, ≤10 lần tháo) | M3 lỗ mồi 2,5–2,6 PETG boss ≥Ø8; M4 lỗ 3,3–3,5 boss ≥Ø9,5. Chốt loại vít thật G0 |
| Pocket 625ZZ | Ø16,10–16,25 + vai chặn + nắp giữ 3×M3; không ép chết, không keo vòng bi |
| Bạc/pivot D5 | Lỗ Ø5,10–5,20, trục thép qua hai má, khe dọc 0,2–0,4, collar vít chí trên mặt phẳng + e-clip/washer. Cấm pivot một má/công-xôn |
| Hub puly/bánh răng trục D5 | Lỗ Ø5,05–5,10 + mặt phẳng trục, vít chí M3 chống xoay, collar hai mặt hub giữ dọc trục chính |
| Kẹp tấm PET/mica | Rãnh rộng = dày tấm đo thật +0,2, sâu ≥8, thanh kẹp + M3 insert mỗi ≤60. Không dán làm khớp chính |
| Pad POM cột leo | Khe 0,15/bên, pad dài 20–25, overlap ≥100, hai cột lệch song song ≤0,5 trên overlap |

Mô-men siết khởi điểm, chốt bằng coupon: M3 insert PETG 0,35–0,50 N·m; M3 xuyên
+ đai ốc 0,60–0,80; M4 caster/bracket 1,0–1,4. Siết theo mô-men, đánh dấu sơn
witness mark; không siết “cứng tay”. Threadlock chỉ khi coupon chứng minh không
nứt nhựa; mặc định nyloc/đai ốc kẹp.

Dung sai in: PETG khe trượt 0,20–0,25/bên, PLA+ 0,15–0,20/bên; lỗ ngang cộng
0,2–0,3 hoặc lỗ giọt nước; chamfer mép đáy 0,4×45° chống elephant-foot.
Thành chịu lực ≥2,4 mm, boss vít/insert modifier đặc 100%, khung 4–5 wall.

## 3. Bảng khớp toàn xe

### Khung/gầm (FJ)
| Mã | Khớp | Định vị + khóa lực | Tháo |
|---|---|---|---|
| FJ-01 | Sườn↔sàn | Mộng đoạn 3×sâu7 + chốt Ø4/rãnh mỗi đầu; M3 xuyên+đai ốc kẹp bước 60–80 so le | Hạ sàn từ dưới sau tháo điện/pin |
| FJ-02 | Sườn↔xà trước/sau | Lưỡi mộng đầu xà ăn sâu 7 vào túi sườn + chốt; mỗi đầu 2×M3 xuyên, vít cách ≥18, mép lỗ ≥6 | Tháo xà không tháo caster |
| FJ-03 | Sườn↔xà giữa/gusset | Mộng+vai, 2×M3 xuyên/đầu, gusset liền khối bo R≥2 | Chỉ sửa khung |
| FJ-04 | Bracket caster↔sườn | Lap + gờ vai/mộng nông 5–6 + chốt Ø4/rãnh; 2×M4 xuyên+nyloc+washer+ống nén | Nguyên cụm bracket |
| FJ-05 | Bracket caster↔xà trước | Lưỡi bậc tỳ rail + rãnh chống trượt; 2×M3 xuyên+đai ốc kẹp | Từ trên |
| FJ-06 | Caster↔shim↔bracket | Mặt chuẩn y35,5, shim chọn theo H đo, không chồng shim >3; 4×M4×14 xuyên+nyloc. Pitch/trail/H đo G0, không khoan theo pitch giả định | Caster độc lập |
| FJ-07 | Đế cột hopper↔chân cột | Socket/vai ôm chân + chốt chống xoay; 2×M3 xuyên | Cột/hopper riêng |
| FJ-08 | Boss gối↔625 | Boss liền sườn Ø27 dài11, pocket Ø16,10–16,25, nắp Ø27×2 bắt 3×M3 | Nắp→rút trục, không tháo TT |
| FJ-09 | Trục D5↔625↔collar/hub | Vai hub tỳ vòng trong, collar Ø12×3,5, play dọc 0,1–0,3 | Rút trục ra ngoài |
| FJ-10 | Hub↔bánh Ø65 | Sleeve định tâm vào hốc bánh + mặt bích; 3×M3. Hốc bánh đo G0 trước khóa PCD/sleeve | Bánh/hub riêng |
| FJ-11 | TT M1/M2↔gá↔sàn | Yên đỡ + vai chống trượt; 2×M3 vào TT tâm 17,3, chân gá 2×M3 xuyên+đai ốc kẹp | TT độc lập |
| FJ-12 | Trục TT↔coupling↔trục D5 | Hub kẹp mặt dẹt + spider TPU95A Ø22, vít chí M3, float dọc ±1; tải bánh không qua trục TT | TT/trục riêng, spider thay nhanh |
| FJ-13 | Vòm bánh/vỏ↔sườn | Gờ dẫn + 2 ngàm PETG + 1–2×M3 chống bật | Tháo nhanh kiểm bánh |
| FJ-14 | Khay điện/pin/máng dây↔sàn | Ray/gờ vai; khay ngàm+2×M3 insert; pin đai/khóa cơ khí + cữ hai đầu | Pin/mạch không tháo khung |

Kiểm khung: hai đường chéo lệch ≤1,0; hở vai ≤0,3; đẩy ngang xà trước 30 N/10 s
không trượt khớp, dấu sơn không đổi.

### Thu–xả (TX)
| Cụm | Chuẩn khớp | Kiểm |
|---|---|---|
| Má intake↔khung | Mỗi má 2 chốt Ø3/Ø4 + 3–4×M3 insert; má một phía tháo được để luồn đai 512 vòng kín | Thay đai không tháo FIFO |
| Đai 512 + tensioner | Khối gối trượt rãnh hướng đai, thanh đồng bộ hai bên lệch ≤0,2, 2 vít jack M3 + khóa through-bolt nyloc, hành trình ±2 chặn ±3; cấm insert ở khối trượt. Căng 10–15 N/lượt | Tâm trôi ≤0,2 sau 30 lượt |
| Cánh đẩy↔đai 512 | Kẹp cánh 2 mảnh ôm lưng đai 2×M3 qua khe đai, lắp sau khi luồn đai, pitch 64, tháo riêng khi mòn | 8 cánh qua stripper hai cực trị |
| Đai 190 M3 / 220 jack / 106 máng | Đế trượt + vít jack + vít khóa; căng 8–12 / 6–10 / 6–10 N; thứ tự căng 512→220→190→106 rồi kiểm lại 512 | Đồng phẳng puly ≤0,3, trục song song ≤0,2° |
| Roller | Trục thép D5 L186 xuyên hai gối + gối ngoài 625, lõi ống cứng, 32T hub vít chí + 2 collar, rơ dọc 0,2–0,4 | Võng tâm ≤0,3 @20 N |
| Jack 16:32 | Trục D5 L28 hai gối, pinion/puly giữa hai gối, khung pivot đồng trục roller ±6°, rãnh cung khóa M3 + vít jack; backlash 0,15–0,30 | Sweep ±6° không chạm má/đai |
| Stripper | Khe 32,0±0,4, ray PET trên lưng PETG, taper 15° R3, shim 0,5 khóa cứng; khe ray–slot cánh ≥1,6 sau dung sai | Bóng Ø40/Ø41 không nêm |
| FIFO 3 làn + cua U | Lòng 44,0±0,3, dốc 3,0°±0,3° liên tục, mối nối mộng+2 chốt+2×M3 gờ ≤0,3, nắp PET mặt dưới 45,5 trên sàn vít/ngàm ngoài kênh, flap bản lề pin Ø3 tháo được | Dưỡng Ø41 lăn hết kênh 30/30; bóng 9 bị flap chặn |
| Ngón xả A/B + cam S3 | Ngón rộng 40 đầu TPU 38, trục pin D3–D5 + bạc tháo từ trên, cữ cứng riêng từng ngón, rơ đầu ngón ≤0,2 | Xả đúng-1 ≥98/100 |
| Máng xả + cữ S1 | Trục máng 2×625 rơ dọc 0,2–0,4, đĩa cữ R30, 3 vít cữ M4 + đai ốc khóa đệm TPU, phanh máng | Lặp góc ≤0,5°, 30 lần/đích |

### Cờ/leo/điện (CL)
| Cụm | Chuẩn khớp | Kiểm |
|---|---|---|
| Pivot tay cờ | Hai má PETG 3 cách nhau = tay 20 + khe 0,3/bên, 1×625 mỗi má, trục D5 + collar hai đầu | Rơ đầu tay ≤0,5 |
| Thanh song song + hàm kẹp | Tie mắt trâu + bạc POM, chốt D4 hai má + e-clip; kẹp cách đầu cột 55–60, hàm ≥30 lót TPU, lò xo 15–25 N, float ngang ±8–10/dọc ±5 rãnh POM khe 0,15/bên | Cờ ≥27/30, cột ≤5° khi cắm, nhả sau cữ sâu 35–40 |
| Chân cột cờ | Mộng sâu 5 vào đế + 2×M3 xuyên+nyloc; brace collar 2 nửa M3 | Rơ đầu cột ≤1 |
| Cột leo trượt | Pad POM hai đầu khe 0,15/bên, overlap ≥100, collar kẹp vít hai đầu, chốt khóa ăn hai thành + bạc; đế cột liền gusset, mộng sâu 5 + 4×M4 xuyên/cột | Cản trượt ≤1,5 N; chờ đo xà thật, không khóa dài cột |
| Móc/xà + latch | Tai hai má 3 + gusset, roller trục D5+625 seat riêng, chốt khóa thép D5 + lò xo + retainer, S5 chỉ đóng/mở mất điện vẫn khóa; finger pivot D4 hai má lò xo ép đóng | Giữ tải 60 s mất điện không tuột |
| Tời + pawl | Một trục thép D6: 626–puly 80T–tang r13–ratchet 24T–626, khóa quay flat+vít chí/chốt ngang, collar hai đầu; 2 pawl thép dày 3 lệch nửa bước 7,5°, pivot D5 hai tai + bạc, ăn răng ≥2,5 | Tụt ≤2, neo cáp ≥40 N, 30 chu trình |
| Gá servo S1–S5 | Hai má 2,5–3, MG996R lòng 20,4 / SG90 lòng theo thân đo thật + 0,4–0,6, thanh chặn tai 2×M3 cách ≥40, horn trống +5, tháo một phía | Tháo/lắp ≤5 phút/con, lặp góc ≤0,5° |
| Khay ThingBot/PS2/pin/công tắc | Khay liền sàn hạ thấp, mộng + 4×M3 insert boss ≥Ø7,5, nắp PET bắt vít; pin hai cell cạnh nhau đế liền sàn + đai giữ + rãnh trim ±12 khóa vít; PS2 hai thành + đai giữ; công tắc thò ngoài pose gập | Tháo mạch/pin ≤5 phút không tháo khung |
| Máng dây | Liên tục trunk lòng ≥20×15, nhánh ≥15×15, cua R≥30 dưỡng kiểm, tai dây rút mỗi 80–100 + tại cua + cách đầu nối 20–30, vòng chùng qua khớp động +20, nhãn hai đầu | Quay tay đủ hành trình mọi khớp trước cấp điện |

## 4. Thứ tự lắp toàn xe (tháo = ngược, từng cụm tháo riêng)

0. Chuẩn bị: đối chiếu mã/revision/hash, cân từng mặt in + kit, dừng nếu dự báo
   >2.375 g; dưỡng Ø41, thước lòng FIFO 43,7/44,3, dưỡng R30, căn lá, lực kế.
1. Khung đáy khô bằng mộng/chốt → căn vuông hai đường chéo → siết chéo tăng dần.
2. Bracket caster vào sườn + xà trước → caster + shim tạm → quay 360° kiểm chạm.
3. Gối bánh 625/trục/hub/bánh → TT + coupling căn đồng trục → play dọc 0,1–0,3.
4. Điện thấp trước khi bị che: khay mạch/PS2/pin/công tắc, máng dây, nhãn dây,
   vòng chùng khớp động, chưa bó cứng.
5. Thu bóng: má intake một phía, đai 512 + cánh pitch 64, roller, jack + đai 220,
   M3 + đai 190, stripper. Căng đai 512→220→190→106, kiểm lại 512, dấu sơn.
6. FIFO: sàn/vách/cua U mối nối chốt+vít, flap/overflow/cờ đầy, dưỡng Ø41,
   nắp PET, ngón A/B + cam, máng + cữ S1, servo S1/S3.
7. Cờ/leo: cột pad POM, trục tời D6/pawl/cáp một lớp, M4/S5, tay cờ/float/S2/S4.
8. Servo đủ S1–S5, cố định dây, quay tay mọi khớp, vỏ/ngàm lắp cuối không che
   công tắc/cửa lấy bóng kẹt/vít tensioner. Đo bao gập gồm dây/horn.
9. Nghiệm thu: cân tổng ≤2.375 g, cân 4 điểm caster 28–30% (nhắm 28,6–29,2%),
   lái/thu 100/xả 100/cờ 30/leo 30/điện 3 trận; sau bench kiểm dấu sơn toàn bộ
   vít chịu lực — vít trôi dấu là FAIL, không siết lại ghi PASS lặng lẽ.

Tháo sửa nhanh: caster 4×M4; bánh/625 tháo vòm→hub→nắp boss; TT tháo coupling→gá;
servo một phía; nắp FIFO mở không tháo kênh; má intake một phía thay đai 512;
pin/mạch không tháo khung; pawl/cáp/pad/collar thay không tháo cột khỏi khung.
Sau 10 lần tháo/lắp cụm chịu lực: không nứt boss, không chờn ren, play không
vượt ngưỡng coupon.

## 5. Coupon khớp C0+/C7/C8

File CAD coupon: `coupon/khop-coupon/` (script sinh + STL + STEP + phiếu đo).
C0+ mẫu phá hủy n=3/variant lấy giá trị nhỏ nhất: insert M3/M4 thang lỗ/boss,
tự ren M3/M4, đai ốc kẹp M3/M4, chốt Ø4/Ø5, mộng khe 0,15/0,22/0,30, ngàm
3 variant PETG + 1 PLA+. C7 chu kỳ: mộng nối FIFO + 2 chốt pitch 40, ngàm
50 lần (mục tiêu 100), kẹp mica/PET, pad POM/collar; đo lực lắp/giữ/rơ mốc
1/25/50/100. C8 kiểm lỏng khớp sau 100 xả: dấu sơn dịch ≤0,2, mô-men còn ≥70%.

PASS chính: mộng FIFO lực lắp ≤20 N, rơ ngang ≤0,3, gờ ≤0,3, bóng qua 30/30;
ngàm PETG 50/50 không nứt/trắng, lực đóng 5–15 N/ngàm, giữ 15–35 N, lần 50
≥75% lần 1; insert M3 kéo tuột ≥200 N, quay ≥0,7 N·m; đai ốc kẹp M3 không quay
ở 0,8 N·m; chốt lực lắp ≤15 N, lặp vị trí ±0,15 qua 30 chu kỳ.

## 6. BLOCKED trước khóa CAD toàn xe

CAD tích hợp một bản hiện hành + STL/STEP F1–F11 chưa có; đo G0 caster
pitch/trail/H, hốc bánh Ø65, bóng max, dây servo/TT, insert/vít/đai ốc thật;
xà 650 chưa rõ tâm hay mặt trên; S2/S3 dùng SG90, phải qua C3/C8 thật;
mass/CG/caster tích hợp chưa cân. Thứ tự: khóa CAD theo chuẩn này → G0 →
C0/C7 khớp → C1–C6/C8 cụm → hướng dẫn lắp từ coupon thật → in/lắp toàn xe.
