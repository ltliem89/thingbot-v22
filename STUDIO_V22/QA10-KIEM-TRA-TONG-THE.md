# QA10 · Hộp số M4 1/8, chặn hai đầu hành trình và kiểm tra tổng thể mô phỏng (01–02/01/2027)

Nhánh `claude/hop-so-leo-4-nang-11-ha3u9x`, gốc `main` @ 85d8386. SIM_UNCALIBRATED, chưa thay đổi bản mặc định
của các bài kiểm 3D cũ. Không sửa `SHA256SUMS.txt`, `public/repo/model.json` và các tệp có trong SHA256SUMS.

## 1. Đã làm

| Phần | Tệp |
|---|---|
| Tính toán, bố trí bánh răng giải số, kiểm va chạm, tự ép ăn khớp, dây liên tục, mô-men/tốc độ/răng/cóc, khối lượng Δ, chứng minh 2 ổ một chiều không làm được, chặn hai đầu hành trình (2 phương án), trình tự firmware, mất điện, mô phỏng một lượt leo | `src/domain/m4DualRatioGearbox.ts` |
| Mô hình 3D hộp số (mặt trời, cần lắc + hành tinh, 2 trục bậc, tang hai bậc, cóc + 2 lẫy, tấm) | `src/scene/m4DualGearboxBuilder.ts` |
| Gắn vào toàn xe F1, ẩn mặc định; `setM4DualVisible(true)` ẩn các chi tiết 8:1 cũ bị thay, thêm thanh giằng nâng, thanh khóa cơ và liên kết S5 mới | `src/scene/buildF1FullRobot.ts` |
| Tab mới "Hộp số M4 1/8": 3D (chỉ hộp số hoặc trong toàn xe), mặt phẳng bánh răng, chạy lượt leo, bảng kiểm | `src/components/M4DualRatioView.tsx`, `src/App.tsx` |
| 10 nhóm kiểm tự động (tỷ số, bố trí, ăn khớp, dây, mô-men, lò xo, ổ một chiều, mô phỏng, báo cáo, chặn hai đầu) + kiểm gắn trong toàn xe | `tests/m4DualRatio.test.ts`, `tests/m4DualInRobot.test.ts` |
| Lệnh `npm test` chạy mọi `tests/*.test.ts` | `tests/runAll.mjs`, `package.json` |
| Tài liệu thiết kế, BOM, ghi chú cụm leo | `robot-that/docs/HOP-SO-M4-1-8.md`, `robot-that/bom/BOM-MUA-VN.md` (mục 2b), `robot-that/docs/SUA-CO-LEO.md`, `robot-that/README.md` |

Bản đầu (01/01) là 4/11: cơ cấu 28,8 s ở 90 rpm, vượt ngân sách leo 35 s khi cộng chạy tới xà. Chủ xe chốt
**duỗi 1:1, nâng 8:1** và **chặn hai đầu hành trình** (cữ đệm + công tắc NC nối tiếp M4 kèm diode, chờ BTC;
dự phòng công tắc/cảm biến vào cổng ThingBot).

Kết quả chính (2,434 kg, 90 rpm): duỗi 220 mm trong 4,3 s (dư lực 2,1×, sát SF2); hạ móc 33 mm + nâng xe
50 mm trong 10,4 s (dư lực 2,25×); cả lượt cơ cấu ≈ 15,5 s (19,8 s ở 70 rpm); trôi sau công tắc ≤ 3,9 mm
trong khe 6 mm; khối lượng +71,7 g so với tời 8:1 (B). 19/19 mục kiểm QA10 đạt trên giấy.

## 2. Kiểm tra tổng thể (02/01/2027, sau khi cài gói theo `bun.lock`)

| Kiểm | Kết quả |
|---|---|
| `npm test` (13 tệp kiểm, gồm 2 tệp QA10 mới) | **13/13 ĐẠT** |
| `npm run lint` (`tsc --noEmit`, TypeScript 7.1) | **ĐẠT**, 0 lỗi |
| `vite build` | **ĐẠT** (cảnh báo gói JS 1,77 MB > 500 kB, có từ trước) |
| QA10 bật trong toàn xe (`tests/m4DualInRobot.test.ts`) | ĐẠT: 13 dây cách khối QA10 ≥ 1 mm, không va chạm ngoài chỗ lắp chủ đích |
| `STUDIO_V22/SHA256SUMS.txt` | 16/17 khớp. `NHAT_KY.md` **lệch** (đã bị sửa ở các commit trước, tệp tổng kiểm chưa cập nhật) |

Ghi chú: `npm install` báo xung đột phiên bản (vite 8.4 cần esbuild khác bản ^0.25 khai trong package.json),
nên phiên này cài bằng `bun install --frozen-lockfile` theo `bun.lock` có sẵn. Kiểm va chạm bằng hộp bao của
dây điện cho báo sai (hộp bao của cả đường dây rất to), nên dây được kiểm bằng khoảng cách từng đỉnh lưới.

## 3. Điểm không nhất quán tìm thấy (chưa sửa, cần chốt một nguồn)

1. **Bán kính tang 3 nơi 3 số:** F1 (`f1MassAndWinch`, `buildF1FullRobot`) lõi R15; QA5/QA6 lõi r12 (hiệu dụng 12,6);
   `robot-that` chốt r13. QA10 dùng r13.
2. **"8:1" hiểu hai kiểu:** F1 là 8:1 bánh răng cộng cáp 2:1 (tổng 16:1); `robot-that` là đai 4:1 × cáp 2:1 = tổng 8:1.
3. **Mô-men khả dụng M4:** 0,0981 N·m (`winch.ts`, K31 trong `acceptance.ts`) và 0,75 kgf·cm = 0,0736 N·m (`robot-that`).
   QA10 dùng 0,0736 N·m (chặt hơn). Cả hai chưa bench.
4. **Cóc:** 18T + 2 lẫy lệch 10° (F1, QA5) và 24T + 2 lẫy lệch 7,5° (`robot-that`). QA10 giữ 18T (tụt 1,19 mm); 24T cho 0,89 mm.
5. **Lò xo trợ duỗi QA5 6,8 N** trái quy tắc phiên E ("không dùng lò xo phóng cơ cấu lên xà"). QA10 bỏ lò xo vì dây E kéo chủ động.
6. **Dây tời:** Ø1,2 (F1) và Ø1,5–2 (`robot-that`). Với Ø1,5, rãnh E QA10 cần rộng ~13,2 mm thay vì 11,5.
7. **Hành trình nâng:** 260 mm (F1) và 254 mm (`robot-that`); Đất 430 vẫn BLOCKED nên cả hai chưa khóa.
8. **Cóc dời chỗ:** QA10 cần cóc ở X[−3; 2]. Khi bật QA10 đã có thanh khóa cơ và liên kết S5 mới; cụm QA5 riêng
   (tang rỗng, lẫy QA5) vẫn theo bố trí cũ.
10. **`npm install` lỗi ERESOLVE** (vite 8.4 ↔ esbuild ^0.25 trong devDependencies); `bun install` theo `bun.lock` chạy được.
9. **Chưa có lệnh test** trong `package.json` trước phiên này (đã thêm `npm test`).

## 4. Việc tiếp theo

- Chủ xe duyệt PR; sau đó mới đặt QA10 làm mặc định và chỉnh các bài kiểm QA5–QA9 theo bố trí mới.
- Chốt một bộ số cho tang, dây, cóc, mô-men M4 rồi đồng bộ F1, QA5/QA6 và `robot-that`.
- Quyết định tỷ số nâng theo thời gian trận: 11:1 an toàn mô-men nhưng chậm; 8:1 nhanh hơn và vẫn đạt SF2 trên giấy.
