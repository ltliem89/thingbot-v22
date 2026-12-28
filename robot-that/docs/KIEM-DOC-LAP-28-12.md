# Kiểm độc lập gói robot-that thingbot-v22 trước push — 28/12/2026

> **Đính chính theo luật, 28/12/2026.** Nội dung bên dưới giữ nguyên để làm hồ sơ.
> S2/S3 dùng SG90, không dùng MG90S (RE02). Cột cờ phải dài 120–150 mm, không phải 300 mm (B.2.3.3). "Đất 430" là chiều dài đoạn xà, không phải độ cao, nên không có chuyện thiếu 176 mm (B.2.2.4).

Phạm vi: đọc toàn bộ staging `robot-that/` (13 file Markdown, 1.256 dòng;
`bench/`, `evidence/` rỗng) và tính lại độc lập các số then chốt.
Không sửa file nào khác, không push, không mua, không in.

## Verdict tổng: FAIL — chưa push

Gói trung thực ở nhãn PARTIAL/DRAFT, SIM_UNCALIBRATED và không khẳng định
hợp lệ thi. Nhưng chưa push được vì còn lỗi chặn ở mục L1–L6 dưới đây:
số tích hợp mass/CG/caster chưa nhất quán, README và file kiểm Vai 5 đã cũ
so với chính gói, ngưỡng coupon mâu thuẫn giữa các file, BOM/coupon bản
gốc chưa áp đề xuất đã biết là thiếu, và chưa có bằng chứng Drive-trước
cùng xác nhận phạm vi push vào repo v22. Đây là FAIL về sẵn sàng push
tài liệu, không phải phán quyết kiến trúc robot sai.

## Bảng verdict từng mục

| # | Mục kiểm | Verdict | Căn cứ ngắn |
|---|---|---|---|
| 1 | Nhất quán mass | **FAIL** | Từng vai cộng đúng, tích hợp chưa đạt và có nguy cơ cộng trùng/bỏ sót (L1) |
| 2 | Nhất quán CG | **FAIL** | Chỉ có CG từng mô hình riêng, không có CG tích hợp sau 4 vai sửa (L1) |
| 3 | Nhất quán caster | **FAIL** | 29,24/29,21/29,16% cùng tồn tại; 8 bóng phụ thuộc khối lượng bóng mâu thuẫn 2,7 g vs 20 g (L2) |
| 4 | Bao gập 290×454×289 | **FAIL** (chưa chứng minh) | Số cũ P17-F, chưa kiểm lại sau sửa FIFO/bracket/float/máng dây; vỏ bánh chạm đúng biên 145 mm/bên (L2) |
| 5 | Mâu thuẫn TT | **FAIL** một phần | 1:90 trục đơn nhất quán, nhưng mô-men khả dụng dùng 3 mốc 0,6 / 0,75 / cần ≥0,8 kgf·cm (L3) |
| 6 | Mâu thuẫn servo | **FAIL** một phần | Mapping S1–S5 nhất quán, MG90S chờ BTC ghi đúng; cữ index bị gán nhầm cho S3, SG90 dự phòng chưa kiểm mô-men/vừa gá (L3) |
| 7 | Claim vượt bằng chứng | **FAIL** | "Đã sửa", "đạt 2.346 g", "hiệu quả cao" vượt mức đặc tả/mô hình phân bổ (L4) |
| 8 | Coupon | **FAIL** | File gốc chỉ có ngưỡng, ngưỡng mâu thuẫn; chi tiết C0–C8 nằm ở đề xuất chưa áp (L5) |
| 9 | BOM | **FAIL** | Thiếu nhựa/nhôm/trục D6/626/ratchet/insert/số lượng đai-puly; tổng tiền chưa gồm các dòng đó (L5) |
| 10 | Evidence | **FAIL** | 0/4 cổng vật lí PASS, `bench/`+`evidence/` rỗng, không STL/STEP/slice/raw nào trong gói |
| 11 | Link nội bộ / provenance | **FAIL** | Không một link Markdown nội bộ; tham chiếu file ngoài gói không truy được từ repo (L6) |
| 12 | Sẵn sàng Drive | **FAIL** | Gói không ghi đường dẫn/ID Drive, không bằng chứng bản hiện hành đã lên Drive trước |
| 13 | Sẵn sàng GitHub | **FAIL** | HEAD hai số, cây commit + manifest SHA đã cũ, message hai bản, phạm vi push mâu thuẫn "read-only" (L6) |
| 14 | Nhãn trạng thái / an toàn claim thi | **PASS** | Mọi file giữ PARTIAL/DRAFT, SIM_UNCALIBRATED, chưa hợp lệ thi, Nước khóa, MG90S/Đất 430 BLOCKED |
| 15 | Số học từng vai (tính lại) | **PASS** | Xem mục "Số đã tính lại khớp" |

## Lỗi chặn

### L1. Mass/CG tích hợp chưa phải một con số khóa được

- README vẫn là bản số cũ: 420 chi tiết, 2.434,43 g, caster 29,24%
  (`README.md:5`), trong khi `TONG-HOP-SUA-28-12.md:6` đã là model r6
  426 chi tiết. Người đọc repo gặp hai "bản hiện hành".
- Dự báo tích hợp 2.449–2.490 g trong TONG-HOP cộng đúng số học
  (2.346 − 10,6 + 42 + 72…113 = 2.449,4…2.490,4; còn thiếu 74–115 g tới
  ≤2.375 g) nhưng là phép cộng độc lập trên các mô hình chồng lấn:
  vai điện/mass đã tính giảm FIFO −23 g, intake −12 g, cột/tay −23 g,
  đai/trục/vít −12,43 g (gồm tang r13) và cộng gá servo +32 g; vai
  thu-xả cộng trục roller thép dài hơn, jack hai gối, đĩa cữ S1; vai
  cờ/leo cộng trục D6, gối ngoài, pawl, float và trừ tang r13 lần nữa.
  Chưa có BOM-diff từng chi tiết nên không biết phần nào cộng trùng,
  phần giảm nào còn khả thi khi cơ cấu mới chiếm đúng không gian đó.
  TONG-HOP tự ghi "nếu cộng độc lập" — trung thực, nhưng chưa khóa số.
- CG tích hợp không tồn tại: CGy 118,32 mm là của mô hình phân bổ vai
  điện (trần từng hạng mục phải đạt, `SUA-DIEN-MASS-CG.md` mục 0/5),
  CG r6 là 145,08 mm, và khối cộng thêm của cờ/leo/thu-xả nằm phần lớn
  ở cao độ trung–cao. Không file nào tính CGx/CGy/CGz sau tích hợp,
  nên mọi câu "CG ~120" trong gói hiện là mục tiêu, không phải kết quả.
- Hệ quả: chưa quyết được trần mass mới hay vòng giảm 74–115 g, chưa mở
  CAD/in toàn xe. Push nguyên trạng sẽ đóng băng một bộ số tự mâu thuẫn.

### L2. Caster 8 bóng và bao gập dựa trên giả định chưa thống nhất

- Khối lượng bóng dùng hai số không tương thích: `SUA-GAM-CASTER.md:154`
  lấy 2,7 g/bóng cho caster 8 bóng 29,42% (mục 0 cùng file ghi 29,45% —
  lệch nội bộ 0,03 điểm), còn `SUA-THU-XA-FIFO.md:153,206` tính lực với
  bóng 20 g. Tính lại trên r6 (trục z94, trail 10): bóng 10 g → 30,20%,
  bóng 20 g → 31,17% — vượt dải 28–30%. Chưa cân bóng thật (G0) thì
  claim "28–30% cả 0/8 bóng" chưa đứng được.
- Ngưỡng caster mâu thuẫn: `coupon/BENCH-COUPON.md` ghi cân 4 điểm
  28–32% rỗng là PASS, `KE-HOACH-CONG.md` G3 và phương án ghi 28–30%.
  File kiểm Vai 5 đã đề xuất phân biệt PASS nguyên mẫu 28–30% với dải
  khảo sát 28–32% nhưng chưa áp vào file gốc.
- Bao 290×454×289 là số P17-F cũ. Các sửa sau đó dời tường hopper
  z92→97,5 (FIFO), bracket caster tới x139, vỏ vòm bánh tới x145 =
  đúng nửa bao 290 (dư 0 mm cho dung sai in/dây/horn), thêm float cờ và
  máng dây liên tục — chưa file nào xuất lại bao sau tích hợp, trục
  kích thước cũng chỉ được định nghĩa trong checklist Vai 5. Bao hiện
  là số thừa hưởng, không phải số đã kiểm của bản sửa.

### L3. TT/servo: cấu hình nhất quán, mốc mô-men và dự phòng chưa

- Nhất quán tốt: M1–M4 TT vàng 1:90 trục đơn kim loại, S1/S4/S5
  MG996R 180°, S2/S3 MG90S chờ BTC + SG90 dự phòng, ThingBot trực tiếp
  không UBEC/driver — khớp README, BOM, SUA-DIEN. Mâu thuẫn 1:120/SG90
  của v22 gốc đã được ghi rõ là không sao chép.
- Mô-men TT dùng ba mốc không hòa giải: định mức ~0,6 kgf·cm và trần
  làm việc 0,45 (`SUA-THU-XA-FIFO.md:204-205`); mô-men khả dụng
  0,75 kgf·cm làm mẫu số dự trữ tời 1,57× (`SUA-CO-LEO.md:110,123`);
  TT lái "cần ≥0,8 kgf·cm tải" (`THAM-DINH-CHOT-NOI-VA-IN-350.md:20`).
  Nếu khả dụng thật là 0,6 thì dự trữ tời r13 chỉ ~1,25× và lái thiếu
  mô-men; nếu 0,75–0,8 thì trần M3 0,45 đang quá chặt. Phải chốt một
  mốc kèm điều kiện đo (điện áp, rpm) trước khi các dự trữ được trích dẫn.
- `SUA-DIEN-MASS-CG.md:49` gán "cữ index cơ khí, lặp góc ≤0,5°" cho S3,
  trong khi cữ index R1/R2/R3 thuộc trục máng S1 theo
  `SUA-THU-XA-FIFO.md` mục 6; S3 là escapement A/B. Gán nhầm này sẽ
  dẫn sai gá/coupon C3/C5 nếu làm theo.
- SG90 dự phòng: lòng gá thiết kế cho MG90S 12,7 mm, claim "shim chêm
  vừa" chưa có số thân/tai SG90 và chưa kiểm mô-men SG90 cho kẹp cờ
  (S2) / cửa xả (S3) nếu BTC không duyệt MG90S. Giới hạn lệnh góc
  ≤170°/≤80° chỉ xuất hiện trong checklist Vai 5, không có trong đặc
  tả servo/firmware của gói.

### L4. Claim vượt bằng chứng

- `TONG-HOP-SUA-28-12.md:5` "Đã sửa đặc tả/model": chỉ gầm/caster đã áp
  vào model r6 (và model đó không nằm trong gói); thu-xả, cờ/leo,
  điện/mass đều tự ghi chưa áp CAD/model. Đúng mức là "đã viết đặc tả
  sửa, 1/4 cụm đã áp model ngoài gói".
- "Vai điện/mass riêng đạt 2.346 g/CGy118,32" (TONG-HOP) đọc như kết
  quả, trong khi file gốc nói rõ đó là trần phân bổ CAD phải đạt.
- Tiêu đề "hiệu quả cao, chế tạo thật" (`PHUONG-AN-CAI-TIEN-THUC-TE.md:1`)
  và các dự trữ mô-men/dòng điện trình bày cạnh số đo mà chưa bench:
  nội dung bên trong có ghi SIM_UNCALIBRATED/BLOCKED đầy đủ, nhưng
  tiêu đề và câu tóm tắt là phần bị trích dẫn khi push/báo cáo.
- Điểm đạt: không file nào claim PASS vật lí, hợp lệ thi, sẵn sàng
  in/mua; Đất 430, rail ThingBot, trail/pitch caster, dây servo đều
  ghi BLOCKED rõ. Sửa L4 chỉ cần hạ wording tóm tắt xuống đúng mức.

### L5. Coupon/BOM/evidence chưa đủ để người khác thực thi từ repo

- `coupon/BENCH-COUPON.md` chỉ có bảng ngưỡng; chi tiết C0–C8, bố trí
  330×330, vật liệu, nhựa/giờ, mẫu ghi raw nằm trong
  `KIEM-DOC-LAP-IN350-COMMIT.md` mục 3/7 dưới dạng đề xuất "chưa áp".
  Ngưỡng xả cũng lệch: KE-HOACH-CONG G2 ≥95/100 vs BENCH ≥98/100.
- `bom/BOM-MUA-VN.md` thiếu các dòng Vai 5 đã liệt kê (nhựa PETG/PLA+/
  TPU, nhôm cột, trục D6 + 2×626ZZ, ratchet/pawl, insert/vít/nyloc số
  lượng, đai 512/220/190/106 và puly/bánh răng theo mã, sạc, bóng/thảm/
  cân bench) và dòng "vòng bi 625ZZ, shim, vít M4, đai/puly GT2… theo
  cụm" không đặt hàng được. Tổng 2,5–3,1 triệu vì thế là lõi điện tử/
  cơ cấu, chưa phải tổng dự án — file BOM chưa ghi rõ điều này.
- Caster trong BOM gồm cả TPR Ø25/Ø32 để thử, nhưng stack cao độ
  SUA-GAM khóa theo caster mini H=35/Ø24; đổi caster là đổi stack,
  trail, shim — BOM chưa ghi điều kiện đó.
- Evidence: không raw, không ảnh/video/log, không STL/STEP/slice,
  `bench/` và `evidence/` rỗng (Git cũng không commit thư mục rỗng,
  chưa có `.gitkeep`). Gói hiện là tài liệu đặc tả, không phải gói chế tạo.

### L6. Link nội bộ, provenance và sẵn sàng Drive/GitHub

- Toàn gói không có một link Markdown nội bộ nào; README không có mục
  lục trỏ tới `docs/`, `bom/`, `coupon/`. Tham chiếu chéo là tên file
  trần trong văn bản — đọc được, nhưng không bấm được trên GitHub.
- Provenance đứt: `model_p17f.json`, `build_p17f.py`,
  `viewer-p17f/model.json`, `KIEM-DINH-P17F.json` được trích làm căn cứ
  số r6/420 chi tiết nhưng không có trong gói, không đường dẫn/Drive ID/
  hash. Người nhận repo không kiểm lại được số mass/CG/caster gốc.
- HEAD v22 hai số: README `ee02dca` (28/12) vs DOI-CHIEU `40c95e4…`
  (27/12). `DOI-CHIEU-THINGBOT-V22.md:3` còn ghi "chỉ tham khảo, không
  sửa/push repo đó", trong khi TONG-HOP và Vai 5 đề xuất push thư mục
  `robot-that/` vào chính repo ltliem89/thingbot-v22 — phạm vi ủy quyền
  push phải được Liêm xác nhận tường minh (thêm thư mục mới, không sửa
  code gốc) trước khi push.
- File kiểm Vai 5 đã cũ so với gói: ghi staging 7 file/121 dòng, cây
  commit mục 8.1 thiếu SUA-GAM/SUA-THU/SUA-DIEN/TONG-HOP (và file kiểm
  này), manifest SHA256 chỉ của 7 file gốc, commit message khác bản
  trong TONG-HOP. Dùng nguyên mục 8 để push sẽ thiếu file và sai manifest.
- Drive trước, GitHub sau: gói không ghi thư mục/ID Drive của bản hiện
  hành, không có xác nhận Liêm đã duyệt nội dung/nhánh
  `robot-that-hg1-staging-28-12`. Chưa đủ điều kiện theo quy tắc đã chốt.
- Quét bí mật: không thấy mật khẩu/token/khóa API trong gói (chỉ một
  dòng nhắc "không đưa vào commit"). Mục này PASS.

## Số đã tính lại khớp (độc lập)

- Bảng mass vai điện: trước 2.434,43 g / CGy 144,61 mm; sau 2.346,00 g /
  CGy 118,32 mm — cộng và trọng tâm khớp từng dòng.
- Bảng caster r6 theo trail × bộ lỗ z86/90/94/98 khớp công thức
  (CGz+70)/(z−trail+70) mọi ô; tải tĩnh 3,47 N/caster, 8,42 N/bánh lái khớp.
- Tích hợp mass 2.449,4–2.490,4 g và thiếu 74–115 g tới ≤2.375 g khớp.
- Đai v = 0,00288×rpm → 69,4 rpm cho 0,20 m/s, 76,4 rpm cho 0,22 m/s;
  bánh Ø65 ở 90 rpm = 0,306 m/s; mặt roller 1,309× băng khớp.
- Tời tang r13: cần 0,465 kgf·cm chưa cản ở 2,434 kg (η=0,85), khớp
  neo 0,478 đã gồm cản; tụt pawl một/hai pawl 1,70/0,85 mm khớp;
  hạ FIFO 295·sin3° = 15,4 mm khớp; caster 29,24% → 3,49 N/cái khớp.
- BOM: 2,0–2,4 + 0,55–0,72 = 2,55–3,12 ≈ 2,5–3,1 triệu, làm tròn được.

## Điều kiện mở lại push (tối thiểu, theo thứ tự)

1. Liêm xác nhận: push `robot-that/` vào ltliem89/thingbot-v22 là thêm
   thư mục mới trên nhánh staging, không sửa code gốc; và bản hiện hành
   đã lên đúng thư mục Drive trước (ghi đường dẫn/ID vào README).
2. Đồng bộ một bộ số hiện hành trong README/TONG-HOP: 426 chi tiết r6
   hay 420 P17-F, mass tích hợp kèm ghi chú cộng độc lập, CG tích hợp
   "chưa tính", caster kèm giả định khối lượng bóng; sửa 29,45/29,42.
3. Chốt ngưỡng một lần rồi áp vào file gốc: caster PASS 28–30% (khảo
   sát 28–32% ghi riêng), xả ≥98/100; áp đề xuất BOM/coupon Vai 5
   mục 6–7 hoặc ghi rõ trong BOM/coupon là bản chưa đầy đủ.
4. Chốt mốc mô-men TT khả dụng kèm điều kiện đo; sửa gán cữ index
   S3→S1; ghi điều kiện SG90 dự phòng chưa kiểm.
5. Cập nhật DOI-CHIEU theo HEAD mới, cây commit + manifest SHA256 cho
   toàn bộ file thật sẽ push (gồm file kiểm này), một commit message
   duy nhất, `.gitkeep` cho `bench/`/`evidence/` nếu giữ hai thư mục.
6. Thêm mục lục link nội bộ trong README và provenance (đường dẫn/ID/
   hash) cho model/build ngoài gói, hoặc ghi rõ chúng không thuộc gói.

Chưa cần chờ coupon/bench thật mới push tài liệu staging — nhưng các
mục 1–6 là sửa tài liệu trong tầm tay và là điều kiện để bản push
không tự mâu thuẫn. In toàn xe, mua số lượng, nhân bản và claim hợp lệ
thi vẫn đóng cho tới khi 4/4 cổng vật lí PASS bằng evidence thật.
