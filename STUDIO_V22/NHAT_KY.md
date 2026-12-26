# Nhật ký tiếp tục công việc

## Mốc bàn giao 26/12/2026

| Bước | Đã thực hiện | Giới hạn |
|---|---|---|
| 01 | Đọc hai tài liệu đội và đối chiếu PDF 08/12 cùng phụ lục 24 mục, chọn mốc dự kiến Hậu Giang. | Chưa xác nhận luật đúng vòng tại địa điểm. |
| 02 | Đọc V22 b2fa3f6 và tài liệu kỹ thuật dẫn chiếu. Tách P16 khỏi P17-D. | Chưa có dữ liệu hình học P17-D đầy đủ trong V22. |
| 03 | Tính lại bao, khối lượng, tải tĩnh, băng, tầm cờ, trục tời và răng cóc. | Kết luận sàng lọc, chưa đo trên robot. |
| 04 | Lập timeline, 6 thẻ việc, 43 bài kiểm, danh mục 45 món, 24 mục tự kiểm và biểu ghi thử. | Chưa viết mã, không thay đổi GitHub, không mở khóa leo. |

**Phiên tiếp theo T00** — Xác nhận HEAD, nguồn hình học và hạn vòng loại. Cho phép song song khảo sát tầm cờ, phương chiều băng và đường tải tời. Chưa cho phép động cơ chạy. Chưa duyệt chế tạo hoặc thi đấu.

## Mẫu nối tiếp sau từng bước

Sao chép mục dưới vào nhật ký của bản làm việc, không xóa lịch sử. Mỗi lần dừng ghi đường dẫn đủ tìm từ gốc repo.

- Ngày giờ, mã phiên, người thực hiện, nhánh, SHA trước/sau, phiên bản thiết bị và luật
- Mã K, mục tiêu, phản ví dụ, số ban đầu, giả thiết và biến vừa đổi
- Tệp sửa, lệnh đã chạy, số mẫu, kết quả, đơn vị, độ không đảm bảo, đường dẫn log/ảnh và mã kiểm
- Ảnh hưởng khối lượng, CG, tải caster, bao, điện, đường bóng, điều khiển và nguy cơ mới
- PASS-SỐ / ĐẠT THỬ / FAIL / BLOCKED, người kiểm, lý do và điều kiện mở lại
- Việc tiếp theo cụ thể, lệnh kiểm kế tiếp, tệp phải đọc và điểm phục hồi khi hết phiên

---

## Checkpoint 2026-12-25 · Triển khai số T00–T11 từ repo thingbot-v22 (main @ cc7ede27)

- **Người thực hiện:** Kỹ sư tích hợp (Google AI Studio Build · không dùng Antigravity)
- **Nguồn gốc:** `https://github.com/ltliem89/thingbot-v22`, nhánh `main`, HEAD `cc7ede272610824cb81472d2422df6618a4929c9`. `SHA256SUMS.txt` gốc giữ nguyên 17/17 khớp. `public/repo/model.json` giữ chỉ đọc (SHA256 `e1ea2aca7c55e06dc10778376eece576a1cc2f34cc41fbe65793b059f3a89a3a`).
- **Tệp đã tạo/cập nhật:**
  - `src/domain/revisions.ts` (T00: kiểm schema, tách partial-16 / P17-D / V22-CANDIDATE, danh mục V01–V14)
  - `src/domain/rules.ts` (T01: bộ chấm thuần FANROC 08/12/2026, ca A1–A8 + pha trận + R07 ±25 mm)
  - `src/scene/field.ts` (T01: sân 2400×2400 mm, 4 núi A–D phân tầng 15/50/95/130/160 mm + lỗ cờ Ø45, 2 ô cam, vùng nạp, 2 xà chéo Đất 430 / Nước 870 mm, hàm dịch R07)
  - `src/domain/mechanics.ts` (T02: bao gập/mở, CG, caster Ø56, lún EVA 2 mm, biên coupon E07a)
  - `src/domain/control.ts` (T03: máy trạng thái PS2 µs nguyên, sửa dứt điểm ramp M1/M2 độc lập, deadband hysteresis không đảo dấu, creep ≤0,15 sau trộn & ramp, timeout >150 ms STOP_LATCH, **khóa cứng leo Đất khi Nước ≠ PASS**)
  - `src/domain/drive.ts` (T04: động học vi sai, cung quay 90°=201,06 mm, phanh 86,4 mm, mô-men, dời tải 5,43 đpt)
  - `src/domain/transmission.ts` (T05: giải chính xác 8 nhánh GT2 bước 2 mm, sửa `paddlePoseV22` cho C=220,000 mm / 36T:36T / đai 512, kiểm liên tục nối, nén con lăn, phát hiện m0,6 đụng ổ 625ZZ)
  - `src/domain/ballsAndChute.ts` (T06: khay FIFO 2×4 từ chối quả thứ 9, khe cửa S3=45 mm, 4 đích xả S1 + sai số ±2°→±2,5°=7,85 mm @ R180)
  - `src/domain/flagArm.ts` (T07: chứng minh tay cờ P16 thiếu ≥114,54 mm nếu lỗ sâu 200 mm; khung hình bình hành giữ cờ thẳng 0°)
  - `src/domain/winch.ts` (T08: tải tời 20→80 & 20→60, tụt cóc 18T 2,62→1,31 mm với 2 lẫy lệch nửa bước, chồng ống 60 mm @260, mô-men lệch tâm, quét xà R07, khóa leo Đất)
  - `src/domain/candidateV22.ts` (T09: tạo `V22-CANDIDATE` tách biệt khỏi `partial-16`, **phát hiện giao thoa AABB thật**: dời caster Ø56 vào X=±116 cạ vách `A01L`/`A01R` tại X=±100!)
  - `src/domain/acceptance.ts` (T09–T11: bảng 43 phép kiểm K01–K43 trung thực, `realStatus = 43/43 BLOCKED`)
  - `src/domain/matchSim.ts` (T10–T11: ngân sách 165 s, Median & P90 dùng `ceil(0,9n)` với DNF=`+∞`)
  - `src/components/V22View.tsx` + `src/App.tsx` + `src/scene/loadPartial16.ts` + `src/components/Viewport3D.tsx`
  - `tests/v22.test.ts` (18/18 ca kiểm tự động T00–T11)
- **Phát hiện P0 quan trọng mới:**
  - `V22-CANDIDATE` khi dời caster `Ø56` vào `X=±116` (lọt bao 288 mm) bị **giao thoa với vách gầm `A01L/A01R` tại `X=±100`** (`K09`, `K34` = FAIL). Phải khoét/dời vách gầm hoặc đo keepout thật của caster trước khi in.
- **Trạng thái nghiệm thu:**
  - Phần số (`PASS-SỐ`): K01, K03, K04, K07, K08, K12, K13, K15–K20, K24–K26, K30, K32, K36, K38.
  - Phần số (`FAIL`): K02 (BOM lệch), K05 (Z=296>292), K06 (mass TB1 vượt 2.400 g), K09/K34 (caster Ø56 cạ A01L/R), K10 (E07a biên 0,30 mm), K29 (tay cờ thiếu ≥114,54 mm), K31 (TT chưa đạt dự trữ ×2).
  - Phần vật lý / đo thật (`ĐẠT THỬ`): **0/43** — **43/43 `BLOCKED`** (chưa có kit/cân/bench/sân/BTC). Nước vẫn `FAIL` → khóa cứng leo Đất.
- **Điểm tiếp tục:** Xử lý 2 va chạm `CENV1↔A01L` / `CENV2↔A01R` (T02/T09), sửa biên rãnh E07a (≥2,0 mm), hợp nhất BOM_45 trước khi in mặt 1 & đặt kit; chạy bench vật lý theo `STUDIO_V22/phien/B–F`.

---

## Checkpoint 2026-12-25 (bổ sung) · Kiểm toán chi tiết rời/dư/sai nguyên lý & Dựng mô hình V22 Sạch

- **Phát hiện kiểm toán trên `public/repo/model.json` (`partial-16`, 345 chi tiết):**
  - Chi tiết rác / giả / trùng khít: `FAST1–6` (cục vít giả, `FAST6` bay cách vỏ 8,25 mm), `CENV1/2` (0 g), `CAB1D` (0 g), 27 cặp trùng tâm 0,0 mm (đế pin đè cell, vòng bi đè trục đặc, chốt đè tay).
  - 7 cụm lơ lửng không nối (tol 1,5 mm): `PET1` (hở 5,35 mm), `WPBD1` (hở 7,40 mm), `FAST6` (hở 8,25 mm), `DEP_GBR` (hở 6,00 mm), `DEP_GBR2` (hở 4,00 mm), cụm `A09L/LB/LT` tách rời, `DRSH–WP2` (hở 14,50 mm).
  - Sai nguyên lý / vật lý ở bản cũ: băng cánh dùng bán kính 34T (10,823) thay vì 36T (11,459); con lăn thiếu đảo chiều (đẩy bóng ra thay vì kéo vào); tay cờ lật ngang cờ & thiếu `S2TIE` nối động; `S3` không có chu trình 2 ngón tuần tự; cáp tời đứng yên không quấn tang; caster không có càng xoay đứng và cạ vách `A01L/R` khi dời `X=±116`.
- **Đã triển khai `src/scene/buildV22Mechanical.ts` (đặt làm mặc định `V22 Sạch` trong `3D Studio`, giữ nguyên `Repo cũ (345)` để đối chứng):**
  - Dời 2 dầm chính gầm vào `X=±82 mm` (không cạ caster `Ø56` tại `X=±116`), caster có trục đứng + càng chữ U + trail 10 mm quay 360° thật.
  - 4 vòng đai GT2 **khép kín** (`ExtrudeGeometry`): `512` (`C=220,000`), `190` (`M3 48:20`), `200` (jack), `106` (`S1 25:20`), `194` (`S4 20:30`), `216` (`M4 20:80`).
  - Cặp bánh răng ngoài `m1,0 20T:28T` (`C=24,0 mm`, dư +8 mm cho ổ `625ZZ`) **đảo chiều con lăn quay đúng hướng kéo bóng vào (`-Z`)**.
  - `PET1`, khay `2×4` FIFO, `M3`, `S1`, `S3`, `S4`, `M4`, cột leo đều có giá đỡ/trục/vòng bi nối liền 0 hở.
  - Tay cờ hình bình hành giữ lá cờ **thẳng đứng 0°** mọi góc `0°..95°`.
  - Cửa `S3` 2 ngón tuần tự chạy chu trình **Xả 1 bóng** trực quan.
  - Trục tời `DRSH` liền suốt `X=-34..+64`, tang quay đồng bộ `80T`/`20T`/cóc `18T` **2 lẫy lệch nửa bước**, cáp 2 nhánh cập nhật chiều dài động theo hành trình `0..260 mm` (ống ngoài `380 mm` → chồng `120 mm`).
- **Lưu ý trung thực:** Đây là mô hình nguyên lý 3D **chưa phải CAD STEP xuất in**; các phép kiểm vật lý `43/43` vẫn giữ **BLOCKED** và khóa leo Đất (`Nước = FAIL`) vẫn giữ hiệu lực.

---

## Checkpoint 2026-12-25 (P0-01 → P0-04) · Sửa lỗi bố trí bánh xe & thiết kế lại cơ cấu cuốn bóng Ø40

- **Lỗi thật phát hiện trong `buildV22Mechanical.ts` trước khi sửa:**
  - **P0-01a:** TT vàng (`X∈[43,69]`) hở **11 mm** tới dầm khung (`X∈[80,84]`), thiếu gá bắt vít.
  - **P0-01b/c:** Trục `Ø5` thiếu bạc chặn trong (`X=±76`), ê-cu khóa ngoài (`X=±143,5`) và gối đỡ mặt bích ổ `625ZZ` (`X=±82`).
  - **P0-01d (NGHIÊM TRỌNG):** Thanh ngang caster `Box(268,6,36)` tại `Y=38` chắn ngang **100% miệng hút bóng (`X∈[-80,+80]`)**.
  - **P0-02a (NGHIÊM TRỌNG):** Dấu góc `plate.rotation.x` bị đảo (`+61,73°` thay vì căn hệ tọa độ cục bộ `rot.x = -28,271°`).
  - **P0-02b:** Thiếu tấm tựa bóng liên tục dọc dốc `61,73°` và nắp chắn trước giữ bóng Ø40.
  - **P0-02c (NGHIÊM TRỌNG):** Khi quét cực quanh `BSLO`, cánh gạt `r=48 mm` **đâm xuống âm sàn `Y=-5,7 mm`** và **đâm vào con lăn `Ø60` (`-3,7 mm`)**! Đã sửa còn **`rTip = 38,0 mm`** (vẫn giữ **59,6%** đường kính bóng Ø40, vượt tâm bóng; dư sàn **`+4,24 mm`**, dư con lăn **`+6,1 mm`**).
  - **P0-02d/e/f:** Dây đai tách ra `X=±89` ngoài vách (`X=±81..84`) có tai kẹp nối cánh gạt; máng chuyển tiếp cong dưới từ `PET1` (`Y=6,2, Z=92`) qua con lăn (khe `34,45 mm`, ép `5,55 mm`) lên dải đỡ giữa (`n=14,16`); phễu `2×4` nâng & căn lại `[260, -28] → [220, +78]` (**20,67°**, dư **`+7,7 mm`** trên nắp PET tại `s=205`).
- **Tệp đã sửa / thêm:** `src/domain/intakePhysics.ts`, `src/scene/buildV22Mechanical.ts`, `src/components/Viewport3D.tsx` (`Cắt dọc`, `Cắt ngang`, `Thả 1 bóng`, `Thả 8 bóng`), `tests/v22.test.ts` (thêm test P0-01 & P0-02 + quét 201 điểm liên tục).
- **Ghi chú trung thực:** Toàn bộ kiểm chứng hiện tại là **`PASS-SỐ` hình học / mô phỏng**. **43/43** bài kiểm vật lý trên phần cứng thật vẫn là **`BLOCKED`**; khóa leo Đất (`Nước = FAIL`) vẫn giữ nguyên. Chưa push lên GitHub vì môi trường không có quyền ghi/token GitHub.

---

## Checkpoint 2026-12-25 (R2) · Thiết kế lại toàn diện hệ thống thu – nâng – chứa – cấp – thả bóng Ø40

- **SPACE AUDIT (trích trực tiếp từ `buildV22Mechanical.ts`):**
  - Khoang trước dưới (`Y=120`) chỉ còn sâu **34 mm** phía trước nắp nghiêng PET (`Z≤46 mm`) → **KHÔNG khả dụng** cho bóng Ø40.
  - Khay `2×4` phẳng cũ rộng **174 mm** ép thẳng vào cửa `S3` rộng **50 mm** không có phễu gom → tắc cầu 2–4 bóng.
  - Khoang khả dụng thực sự duy nhất chứa đủ 8 bóng tự trôi mà không thêm động cơ: `X∈[-68,+68], Y∈[204,302], Z∈[-32,+96]`.
- **So sánh & quyết định 3 phương án:**
  - **A (2×4 phẳng trên cao):** LOẠI (nguy cơ tắc cầu cao, không tự dồn 1 hàng vào `S3`).
  - **B (2 tầng trong thân):** LOẠI (tầng dưới sâu 34 mm < Ø40 và cần thêm cơ cấu nâng tầng).
  - **C (Đường dẫn 1 hàng zíc zắc dốc liên tục — Serpentine 8 slot):** **CHỌN** (rãnh **45 mm**, dốc **10,3°–19,6°**, khoảng cách tâm cặp bóng `≥42,94 mm`, hở nắp PET `≥8,5 mm`, đỉnh bóng `296 mm` — dư **186 mm** dưới trần `500 mm`, không cần thêm motor/servo).
- **S1 & S3:**
  - `S3`: Chu trình 7 bước 2 ngón tuần tự (`SAFE_IDLE → REAR_CLOSE_HOLD → ISOLATE_ONE → FRONT_OPEN → BALL_EXIT → FRONT_CLOSE → REAR_OPEN_ADVANCE`), **0 lần xả đôi trong 100 chu trình mô phỏng**; mất nguồn tự khóa 2 ngón & dừng băng.
  - `S1` (4 đích): sạch con lăn (`+45 mm`). **Cảnh báo thật:** ô `cam` (`-57,61°`, `v_exit = 1,05 m/s`, bay xa `111,9 mm`) và `R1` (`-48°`, `v_exit = 0,98 m/s`) có nguy cơ **nảy vọt đích**, cần gờ/tấm hãm tốc đầu máng.
- **Tệp đã sửa / thêm:** `src/domain/ballSystemR2.ts`, `src/scene/buildV22Mechanical.ts` (thay khay `2×4` bằng Serpentine 3 đoạn + overlay `SPACE AUDIT`, `Xuyên thân`, `Quỹ đạo`, `Va chạm`, 8 bóng màu theo ID chạy động thật), `src/components/Viewport3D.tsx`, `tests/v22.test.ts` (thêm 12 bài kiểm bắt buộc R2).
- **Ghi chú trung thực:** **11/12 PASS mô phỏng/hình học**, **T10 (thử kẹt thật 5 N tại S3) = `CHƯA THỬ VẬT LÝ`**, **43/43 kiểm phần cứng = `BLOCKED`**. Chưa push GitHub vì không có quyền ghi/token.

---

## Checkpoint 2026-12-25 (Cải tiến cuốn đồng nhất) · Đồng bộ tốc độ, kẹp tâm, phễu chữ V & khóa pha cánh gạt

- **4 lỗi gốc khiến lấy bóng thiếu đồng nhất (tìm trực tiếp từ mã nguồn):**
  1. **Lệch tốc độ nghiêm trọng:** `m1,0 20T:28T` với con lăn `Ø60` kéo bóng ở **`v_roller / v_belt = 1,870×`** (gần gấp đôi tốc độ băng) → dội, văng và dồn bóng tại `s=0`.
  2. **Lỗi kẹp hụt ở giữa (`X=0`):** Dải đỡ giữa cũ rộng `40 mm` (`X∈[-20,+20]`), trong khi cánh gạt tách ra `X∈[±24..±76]` → **bóng Ø40 nằm giữa lọt qua khe trống 4 mm mỗi bên không chạm cánh gạt!** Ngược lại bóng lệch `X=±50` lại mất tấm tựa phía sau.
  3. **Thiếu phễu gom & thanh dẫn tâm:** Miệng rộng `160 mm` nhưng không có hàm chữ V trước con lăn, không có vách dẫn 45 mm trong thang nâng và không có gạt chéo vào `Slot 7`; quỹ đạo cũ tự trượt `x: k*24` ảo.
  4. **Lệch vận tốc theo đoạn & mất pha cánh gạt:** Tiến theo `du/dt` hằng gây giật tốc độ qua các mối nối, không khóa pha vào hốc cánh gạt cam `beltS`; ngoài ra `ballSystemR2.ts` có 2 sửa đổi hồi quy làm hỏng `Slot 5↔4` và điều kiện nạp buồng `S3`.
- **Giải pháp đã triển khai trực tiếp (không thêm motor/servo):**
  - Đổi cặp bánh răng đảo chiều sang **`m1,0 15T:35T`** (`C=25,000 mm`, dư `+9,0 mm` cho `625ZZ`, `jack=[95,712; 79,505]` giữ nguyên đai `GT2 200 20:20 C=80,000`) → **`v_roller / v_belt = 1,122×`** (kéo dương êm `+12,2%`, giảm từ `1,870×`).
  - Nâng tâm con lăn lên `Y=72,20 mm` (khe `36,00 mm`) → **độ ép đều `δ=4,00 mm`** (giảm từ `5,55 mm` quá cứng); thêm mũi vát `PET1` dẫn bóng mượt từ sàn.
  - Thu dải tựa giữa thành **sống lưng `14 mm` (`X∈[-7,+7]`)** + mở rộng **cánh gạt 2 má `X∈[±10..±76]` có gân tăng cứng** → ôm đối xứng cả 2 má bóng (`|X|∈[10..20]`, dây cung `34,6 mm = 86,6%`), vẫn dư `+4,24 mm` sàn và `+6,31 mm` con lăn.
  - Thêm **phễu gom chữ V phía trước (`X=±78 → ±22,5`, `Y=4..34`)**, **2 thanh định tâm 45 mm phía trên đầu cánh gạt (`n=40..56,5`)**, **máng chuyển tiếp cong tiếp tuyến Bezier** tại `s=0` và **vách gạt chéo thực vào `Slot 7 (44,276,-12)`**.
  - Chuyển sang tích phân **độ dài cung đều (mm/s)** và **khóa pha bóng liền mạch vào hốc cánh gạt cam (`psRel∈[-24..-12]` → `s_bóng=psRel+22 mm`)**; khôi phục `SERP_8_SLOTS[0..4]` (`d_min=42,95 mm`, `hở nắp=9,4 mm`, `dốc≥10,3°`) và điều kiện nạp buồng `S3`.
- **Tệp đã sửa:** `src/domain/intakePhysics.ts`, `src/domain/ballSystemR2.ts`, `src/scene/buildV22Mechanical.ts`, `src/components/Viewport3D.tsx`, `tests/v22.test.ts`.
- **Ghi chú trung thực:** Kiểm chứng bằng số/mô phỏng (`PASS-SỐ` / `PASS-HÌNH-HỌC` / `PASS-MÔ PHỎNG TIẾP XÚC`); **`T10` = `CHƯA THỬ VẬT LÝ`**, **`43/43` kiểm phần cứng thật = `BLOCKED`**, khóa leo Đất (`Nước = FAIL`) giữ nguyên.


