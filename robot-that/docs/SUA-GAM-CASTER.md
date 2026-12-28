# Sửa gầm / caster / TT lái — Vai 1 (28/12/2026)

Trạng thái: PARTIAL/DRAFT, SIM_UNCALIBRATED. Không push, không mua, không in
theo file này. Căn cứ: `THAM-DINH-CHOT-NOI-VA-IN-350.md` P0-1/P0-2 + số
caster/TT; model P17-F r5 (420 chi tiết, 2.434,43 g, CG [-0,43; 144,58;
-26,14]) → đã áp patch r6 vào `model_p17f.json` + hàm `apply_chassis_fix()`
trong `build_p17f.py` (thư mục `thingbot-hg1-sim-cai-tien-26-12/`).
Hệ tọa độ model: X trái (+X = trái), Y lên, Z tiến; đơn vị mm, g.
Tọa độ ghi cho phía L (+X); phía R đối xứng x → −x, trừ gân/đế cột caster
ghi riêng. Mọi số chưa đo thật đều ghi BLOCKED.

## 0. Kết luận chốt

1. **Gối bánh: 1×625 trong boss liền sườn dài 11 mm** (không dùng 2×625 —
   lý do + phương án dự phòng vỏ 18 mm ở mục 1.3). Bỏ BR12/BR22 không vỏ,
   hết chồng thể tích hub/boss/bạc đạn.
2. **Coupling mềm jaw + spider TPU95A Ø22**, TT M1/M2 dịch vào trong 6 mm
   để đủ chiều dài kẹp trục; tải bánh đi qua trục ngoài D5 + 625, không qua
   trục TT, không siêu tĩnh.
3. **Bracket caster liền một khối tam giác** (tấm trên + vách trong + gân
   tam giác + đế cột hopper + lưỡi bắt xà ngang), thay cụm CBR + CASTADJ +
   bridge công-xôn + gusset rời. Caster bắt **4×M4 through-bolt + nyloc**.
4. **Stack cao độ thống nhất** một datum y=0 mặt sàn (mục 3), hết mâu thuẫn
   34/35/38; shim chọn theo chiều cao caster đo thật.
5. **Caster 28–30% cả 0/8 bóng** bằng 4 bộ lỗ trục xoay z=86/90/94/98 chọn
   theo trail đo thật (danh định z=94): 29,16% rỗng / 29,45% đủ 8 bóng tại
   trail 10 mm trên số. Mass delta cụm này **−10,60 g**; toàn xe ước
   **2.423,83 g vẫn FAIL** trần 2.400 / mục tiêu ≤2.375 — còn phải giảm
   ≥48,83 g ở các cụm khác (vai khác), không cắt mỏng gối/bracket.

## 1. Gối bánh lái + coupling TT (sửa P0-1)

### 1.1 Stack trục X phía L (tâm trục y=32,5; z=−70; bánh Ø65 tâm x=128)

| Đoạn | x (mm) | Thông số |
|---|---|---|
| Gá TT M1BR | 34,4–36,6 | tấm 2,2 + yên đỡ hộp số y17–21,3; 2×M3 vào TT (tâm lỗ 17,3) + 2×M3 chân vào sàn |
| Thân TT M1 | 36,6–55,4 | 64,50×22,40×18,80, tâm x=46 (dịch −6 so r5) |
| Trục TT Ø5,4 dẹt 3,7 | 55,4–64,5 | nhô 9,1, mặt dẹt dùng được ~8 |
| Hub coupling phía TT | 57–66 | kẹp mặt dẹt 57–64,5 (7,5 mm), vít trí M3 trên mặt dẹt |
| Spider TPU95A | 66–71 | jaw 3 chấu, lệch trục ≤0,5, lệch góc ≤1°, float dọc ±1 |
| Hub coupling phía trục ngoài | 71–80 | kẹp trục D5 đoạn 73–80 (7 mm), vít trí M3 |
| Trục ngoài thép D5 | 73–128 | dài 55, mass 8,5 g |
| Collar Ø12×3,5 | 92,5–96 | tỳ lip boss, shim Ø5,2/Ø10 đặt play dọc 0,1–0,3 |
| Boss liền sườn Ø27 | 96–107 | dài 11, pocket Ø16,15 sâu x100–107, lip vai lỗ Ø12,5 x96–100, 4 gân tam giác vào sườn x98,5–101,5 |
| Bạc đạn 625ZZ 5×16×5 | 100,5–105,5 | tâm x=103; vòng ngoài kẹp giữa vai x100 và nắp |
| Nắp giữ Ø27×2 | 107–109 | hốc Ø16,15 sâu 1,5, lỗ Ø13, 3×M3 PCD20,5 vào boss |
| Hub bánh | 105,5–122 | mặt bích Ø38 x109–115, 3×M3 PCD26 vào bánh; sleeve Ø18 x105,5–122 vào hốc bánh, mặt sleeve tỳ vòng trong 625 |
| Bánh vàng Ø65×26 | 115–141 | mặt ngoài x=141, trong bao 290 (vỏ vòm bánh tới 145) |

- Dung sai khởi điểm theo thẩm định: pocket 625 Ø16,10–16,25 + nắp; lỗ
  bạc D5 Ø5,10–5,20; hub TT Ø5,55 × phẳng 3,85; bù co ngót coupon C0 bắt
  buộc trước khi khóa số.
- Đường tải: bánh → hub → trục D5 → 625 → boss liền sườn → sườn/sàn.
  Coupling chỉ truyền mô-men, spider hấp thụ lệch tâm TT↔trục ngoài; tháo
  bánh/hub không tháo TT, tháo TT không tháo gối bánh.
- **BLOCKED:** hốc/mặt bích bánh vàng thật chưa đo (rộng/hub PROVISIONAL từ
  r5) — coupon C2 đo hốc bánh rồi mới khóa PCD26/sleeve Ø18; nếu bánh chỉ
  có lỗ dẹt TT thì đổi hub sang sleeve lỗ dẹt kẹp trục D5 bằng vít trí,
  giữ nguyên stack còn lại.

### 1.2 Kiểm tải gối 1×625 (trên số)

- Tải tĩnh mỗi bánh lái ≈ 8,42 N (mục 4); va đập 3g ≈ 25 N = ~2% tải động
  danh định của 625 (~1,2 kN) — dư bền hướng kính lớn.
- Mô-men lật tại bạc đạn: tâm bánh x128 cách tâm bạc đạn x103 là 25 mm →
  25 N × 25 mm = 625 N·mm khi va đập 3g; trục D5 ứng suất uốn ≈ 51 MPa
  (thép, đạt), võng đầu trục ≈ 0,02 mm. Rủi ro chính là **rão pocket PETG**
  và play góc, không phải gãy trục/bạc đạn → coupon C2 đo play tại vành
  bánh sau 500 vòng + tải ngang 25 N giữ 60 s.

### 1.3 Dự phòng 2×625 vỏ ≥16 (chỉ mở khi C2 FAIL)

Vỏ ống Ø28 x90–108 (18 mm) bích bắt sườn; 2×625 tại x92–97 và 102–107
(tâm 94,5/104,5, nhịp 10), ống đệm giữa hai vòng trong x97–102, hub/nắp
giữ nguyên. Giá: +3 g bạc đạn +~2 g vỏ mỗi bên, phải dời máng dây WIRE7
thêm (vỏ x90 chạm vùng máng cũ) và coupling rút ngắn — chỉ làm nếu play
vành >0,5 mm hoặc pocket rão >0,2 mm ở C2. Mặc định **không** dùng để giữ
mass và khoảng trống coupling.

## 2. Bracket caster liền tam giác (sửa P0-2)

Một khối PETG in liền mỗi bên (không bridge công-xôn, đầu ngoài không lơ
lửng: tấm bracket được đỡ bởi vách trong + gân tam giác + lưỡi xà ngang
trước, tạo tam giác cả mặt đứng lẫn mặt bằng):

| Phần khối | Bao (L) | Ghi chú |
|---|---|---|
| Tấm trên CBRK1P | x95–139, y35,5–39,5, z62–121 (44×4×59) | cửa sổ nhẹ ngoài đường tải; mặt dưới y35,5 là mặt gá caster |
| Vách trong CBRK1W | x94–98,5, y35,5–59, z70–114 | lap sườn trước (x98,5–101,5, z55–85) đoạn z70–85 bằng 2×M4; thay gusset A01LF/RF cũ |
| Gân tam giác CBRK1R | đỉnh (x98,y57)–(98,39,5)–(122,39,5), dày 4 | L: z96–100 (tránh cột SUPHL z86–94); R: z88–92 (tránh SUPHR z74–82) |
| Đế cột hopper CBRK1D | x102–114, y39,5–50, z84–96 (L) / z72–84 (R) | chân cột SUPHL/SUPHR bắt 2×M3, tải cột đi vào bracket |
| Lưỡi xà ngang CBRK1T | x102–132, y40–43, z121–128 | bậc lên trên rail xà trước (y35–40, z121–131), 2×M3 dọc tại (x110/124, z124,5) |

- **4×M4 through-bolt:** xuyên đế thép caster (3) + shim (0,5 danh định) +
  tấm bracket (4) + washer (1), nyloc phía trên tấm; M4×14 đủ ren ăn nyloc
  + nhô ≥2. Pitch giả định 22×27 (x106/128, z = trục ±13,5) theo đế
  37×32 — **pitch lỗ thật chưa đo BLOCKED**: coupon C1 đo pitch/trail/quét
  rồi khoan bracket theo pitch thật; không khoan theo số giả định này.
- **4 bộ lỗ trục xoay z=86/90/94/98** trên cùng tấm (mỗi bộ 4 lỗ M4);
  danh định lắp z=94. Bộ z=98 chỉ dùng khi trail đo ≥14 mm và bán kính
  quét đo ≤28 (khe tới xà trước còn 2, mục 5).
- Công tắc SW1 giữ nguyên vị trí (x−110…−80, y44–64, z42,5–67,5): vách
  bracket R bắt đầu z70 → khe 2,5, hết bị sườn/caster che như lỗi cũ;
  cửa công tắc quay ra ngoài vẫn phải kiểm trên nguyên mẫu (vai điện).
- Vật liệu/in: PETG, tấm trên in nằm phẳng, vách/gân liền khối; không
  khoét cửa sổ trong tam giác tải vách–gân–lỗ M4. Coupon C1 trước, FAIL
  dừng cụm (kế hoạch in 350: mặt sàn/xà/gá caster/shim cùng một mặt).

## 3. Stack cao độ thống nhất (datum y=0 = mặt sàn, chưa lún)

| Cao độ y | Hạng mục |
|---|---|
| 0 | điểm tiếp xúc bánh lái Ø65 và bánh caster Ø24 (đồng phẳng danh định) |
| 2 (sau lún EVA ~2) | gầm hiệu dụng: rail đáy sườn y6 còn khe 4 |
| 4–4,7 | lược PET miệng thu (giữ nguyên, không thuộc cụm này) |
| 6 | mặt dưới rail đáy sườn A01LB/RB |
| 12 | tâm bánh caster; 15–17 sàn sau; 17 chân gá TT |
| 19 | đáy boss gối bánh Ø27 (khe sàn 2, khe rail đáy 7) |
| 21,3–43,7 | thân TT M1/M2; tâm trục lái 32,5 |
| 12–32 | càng/race caster (envelope CSK) |
| 32–35 | đế thép caster 37×32 (tổng cao caster danh định H=35) |
| 35–35,5 | shim danh định 0,5 |
| 35,5–39,5 | tấm bracket caster; 39,5–50 đế cột; 40–43 lưỡi xà ngang |
| 46 | đỉnh boss gối bánh; máng dây WIRE7 nâng lên y48,5–63,5 (khe 2,5) |
| 59 | đỉnh vách bracket; 65 đỉnh bánh lái; 67,2 vỏ vòm bánh (khe 2,2) |

Quy tắc shim: **t_shim = 35,5 − H_caster_đo** (H = mặt trên đế thép tới
điểm tiếp xúc), chọn shim 0/0,5/1/1,5/2/3; H đo ngoài khoảng 32,5–35,5
thì in lại variant bracket lệch mặt gá, không chồng shim >3. Chốt shim
cuối bằng cân 4 điểm trên thảm EVA thật (lún bánh lái và caster khác
nhau), mục tiêu caster 28–30% và gầm sau lún ≥3–4 theo cổng coupon.

## 4. CG / tải caster 0 và 8 bóng (trên số, r6)

Model r6: 426 chi tiết, mass **2.423,83 g** (Δ −10,60), CG
**[−0,43; 145,08; −25,10]**. CGy tăng +0,50 so r5 (bỏ gusset/bridge thấp,
thêm bu-lông M4) và CGz tiến +1,04 — vai mass/CG phải bù ở cụm cao, cụm
này không tự hạ CG. Trục bánh lái z=−70; tiếp xúc caster z = trục − trail
khi tiến. % caster = (CGz+70)/(z_tiếp_xúc+70).

| Trail (mm) | trục z86 | z90 | **z94** | z98 | Chọn bộ lỗ |
|---|---:|---:|---:|---:|---|
| 0 | 28,78% | 28,06% | 27,38% | 26,73% | z86–90 |
| 5 | 29,74% | 28,97% | 28,24% | 27,55% | z90 |
| 10 | 30,75% | 29,93% | **29,16%** | 28,42% | **z94** |
| 15 | 31,84% | 30,97% | 30,13% | 29,35% | z98 |
| 20 | 33,01% | 32,07% | 31,18% | 30,34% | ngoài dải — xem dưới |

- Quy tắc chọn: z_trục ≈ 84,8 + trail_đo (mục tiêu 29%), lấy bộ lỗ gần
  nhất; trail >18 thì dải 28–30% không đạt bằng lỗ nữa → phải dịch CGz
  về sau (trim pin ±12 của vai điện dịch CGz ≈0,54) hoặc đổi caster
  trail nhỏ hơn. Trail thật **BLOCKED** đo C1.
- **8 bóng** (2,7 g/bóng theo sim nhánh B, tâm cụm FIFO giả định z=25,
  y=228): CG → [−0,43; 145,84; −24,70], caster z94/trail10 =
  **29,42%** (+0,29 điểm) — vẫn trong 28–30% cùng bộ lỗ với rỗng 29,16%.
  Nhạy: nếu bóng thật 10 g/bóng thì 30,17% (vượt nhẹ) → cân bóng thật ở
  G0; khi đó chọn bộ lỗ z98 hoặc trim pin về sau.
- Tải tĩnh danh định (z94, trail10, rỗng): mỗi caster **3,47 N**, mỗi
  bánh lái **8,42 N**. Lùi: tiếp xúc z=104 → caster 25,78% (nhẹ đầu,
  quay đầu dễ hơn, không lật).
- Động lực học: tăng tốc 0,4 m/s² → caster 25,3%; phanh 0,4 → 33,0%.
  Ngưỡng lật: tăng tốc lật ngửa ≈3,03 m/s², phanh lật úp ≈7,38 m/s² —
  ramp 0,3–0,4 m/s² bắt buộc như thẩm định là đủ xa ngưỡng; CGy 145 vẫn
  cao, hạ CG là việc vai mass/CG, không đổi kết luận caster tại đây.

## 5. Kiểm khe (AABB model r6, mm)

| Cặp | Khe | Nhận xét |
|---|---|---|
| Boss Ø27 ↔ máng dây WIRE7 (đã nâng y48,5–63,5) | 2,5 (Y) | hết chồng như stack cũ |
| Boss ↔ sàn sau A08 / rail đáy | 2,0 / 7,0 (Y) | boss đáy y19 |
| Coupling Ø22 ↔ má che băng B05L / sàn | 10,4 (Z) / 4,5 (Y) | spider tháo được từ phía trong |
| TT M1 (dịch vào) ↔ TT tời M4 | 15,2 (X) | không chạm cụm tời |
| Hub flange Ø38 (x109–115) ↔ sàn A08 (x≤106) | 3,0 (X) | envelope model Ø38 x105,5–122 là bao sleeve+flange, không phải khối đặc |
| Bánh lái ↔ vỏ vòm bánh | 2,2 (Y) | giữ nguyên r5, kiểm võng in |
| Vách bracket R ↔ công tắc SW1 / gá SUPSW | 2,5 (Z) | hết cắt qua gối/công tắc |
| Gân bracket L/R ↔ cột SUPHL/SUPHR | 2,0 / 6,0 (Z) | lý do gân hai bên lệch z |
| Tấm bracket ↔ rail xà trước | 0 (butt z121) + lưỡi bậc bắt 2×M3 | mối nối chủ đích, không phải va chạm |
| Vách bracket ↔ sườn trước A01LFT | 0 (lap x98,5) + 2×M4 | mối nối chủ đích |
| Keepout quét caster r28 (trục z94: z66–122, x89–145) ↔ xà trước z128 / lược PET x≤80 | 6,0 (Z) / 9,0 (X) | mọi kết cấu bracket trên y35,5, càng caster dưới y32, khe 3,5 |
| Tấm bracket ↔ máng dây WIRE3 | 15,5 (Y) | dây không bị kẹp dưới bracket |

Chưa kiểm được trên số: quét caster thật (trail + càng), hốc bánh, pitch
lỗ đế caster, độ võng tấm bracket dưới tải cột hopper — đều thuộc coupon
C1/C2, không suy từ AABB.

## 6. Mass delta (model, g)

| Hạng mục | r5 | r6 | Δ |
|---|---:|---:|---:|
| Cụm lái/bên: gá TT 3→4,5; coupling 3,5→6; trục 10→8,5; 625: 2×6→1×3; boss 5→3,6; hub 9→5,4; +nắp 1,2 +collar 1,0 | 42,5 | 33,2 | **−9,3/bên** |
| Cụm caster/bên: bỏ CBR 11 + CASTADJ 3 + bridge 3,687 + gusset 3,315; thêm bracket liền 7,8 (tấm 4 + vách 2 + gân 0,7 + đế 0,8 + lưỡi 0,3) + shim 0,4 + 4×M4/nyloc 10,8 + bu-lông lap/xà 6,0 | 21,0 | 25,0 | **+4,0/bên** |
| **Tổng cụm gầm/caster/TT** | | | **−10,60** |
| Toàn xe ước | 2.434,43 | **2.423,83** | FAIL trần 2.400, còn ≥48,83 tới ≤2.375 |

Lưu ý trung thực mass: một phần Δ lái là sửa mass model (625 ghi 6 g ở r5
→ 3 g đúng thực tế; hub 9→5,4), và bu-lông M4/nyloc nay được tính đủ
(r5 chỉ có cụm FAST 3 g). Không dùng Δ này để tuyên bố đạt mass; cân thật
từng mặt in/món kit theo cổng G0–G1.

## 7. Đã sửa ở đâu / còn BLOCKED

- `model_p17f.json`: revision `P17-F-sim-improvement-r6-gam-caster-vai1-…`,
  426 chi tiết; bỏ BR12/BR22, CBR1/2, CASTADJ1/2, CBRG* (6), A01LF/RF;
  thêm CAP/COL/CSHIM/CBRK*P/W/R/D/T/FASTCAST/FASTBRK mỗi bên; dời
  M1/M2/trục/gá vào trong 6, restack CAST/CSK/CPL theo mục 3, trục caster
  danh định z94, nâng WIRE7. `build_p17f.py`: hàm `apply_chassis_fix()`
  gọi trong `main()` — lưu ý build gốc dựng từ P17-D (r1) nên **không chạy
  lại build để ghi đè model r6**; hàm patch là nguồn tái lập phần gầm.
  `viewer-p17f/model.json` chưa đồng bộ r6 (ngoài phạm vi vai này).
- BLOCKED trước coupon/toàn xe: đo trail + pitch lỗ + tổng cao H + bán
  kính quét caster (C1); hốc bánh + play/rão pocket 625 + độ cứng spider
  TPU theo mô-men TT thật (C2); cân 4 điểm trên EVA chốt bộ lỗ trục +
  shim; cân bóng thật; TT 1:90 rpm/mô-men/dòng bench. Chưa in, chưa mua,
  chưa push.
