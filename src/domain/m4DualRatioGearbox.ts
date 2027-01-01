/**
 * M4 · HỘP SỐ HAI TỶ SỐ CHỌN THEO CHIỀU QUAY (QA10 · 01/01/2027)
 *
 * Yêu cầu chủ xe (chốt 01/01/2027, thay bản 4/11 chậm): M4 quay một chiều để DUỖI CỘT (móc leo lên xà)
 * với tỷ số hộp 1:1, đảo chiều để NÂNG XE với tỷ số hộp 8:1. Cáp nâng vẫn là hệ lợi lực 2:1 thật.
 * Chặn hai đầu hành trình: cữ cứng có đệm + công tắc hành trình nối tiếp M4 kèm diode (chờ BTC),
 * dự phòng công tắc/cảm biến vào cổng cảm biến ThingBot để code cắt M4 (xem computeM4EndStops).
 *
 * Cơ cấu chọn (thuần cơ khí, không thêm servo):
 *   - Bánh răng mặt trời 18T (thép, m0.8) trên trục nối M4.
 *   - Cần lắc (swing arm) xoay đồng trục với bánh mặt trời, mang bánh hành tinh 24T POM.
 *     Hành tinh có long đen hãm ma sát nhẹ nên cần lắc bị kéo theo CHIỀU QUAY của bánh mặt trời:
 *       · M4 chiều DUỖI  → cần lắc sang nhánh A → 18→24→18 × 36→36 = 1,000:1
 *       · M4 chiều NÂNG  → cần lắc sang nhánh B → 18→24→45 × 20→64(m0.6) = 8,000:1
 *   - Hai nhánh cùng số cặp ăn khớp (3 cặp) nên tang ĐẢO CHIỀU theo M4 (tang quay được cả hai chiều).
 *   - Tang hai bậc dây liên tục: rãnh L (dây nâng 2:1, r_eff 13,6) và rãnh E (dây duỗi 1:1, r_eff 6,8),
 *     quấn ngược chiều nhau, r_L = 2·r_E nên hai dây luôn căng, không chùng, ở cả hai pha.
 *     Dây E kéo ống trong đi lên (duỗi chủ động bằng motor, BỎ lò xo trợ duỗi).
 *   - Cóc 18T + 2 lẫy lệch 10° (S5 nhấc lẫy) giữ nguyên trên trục tang.
 *
 * Vì sao KHÔNG dùng 2 ổ một chiều song song: tải cáp luôn kéo tang về phía nhả, nên trục tang luôn
 * chạy theo nhánh có bánh răng "đi trước" theo chiều cuốn: cuốn luôn ở nhánh NHANH, nhả luôn ở nhánh CHẬM
 * (ngược yêu cầu), còn kiểu có bánh đảo chiều thì trục ra chỉ quay MỘT chiều. Hàm
 * `enumerateParallelOneWayOptions()` duyệt đủ 16 tổ hợp để chứng minh.
 *
 * NGUYÊN TẮC TRUNG THỰC: mọi số là SIM_UNCALIBRATED (trên giấy). Mô-men TT 1:90, rpm có tải,
 * ma sát má trượt, hiệu suất ăn khớp, mô-men hãm hành tinh đều phải bench. Giữ KHÓA LEO (Nước = FAIL).
 */

export type M4DualPathId = 'A' | 'B';
export type M4MotorDir = 'DUOI' | 'NANG' | 'DUNG';
export type GearMaterial = 'STEEL' | 'POM';

export interface M4DualGear {
  id: string;
  label: string;
  teeth: number;
  module: number;
  faceWidthMm: number;
  material: GearMaterial;
  /** Lớp dọc trục [Xmin, Xmax] trong hệ tọa độ robot F1 (mm) */
  layerX: [number, number];
}

export const M4_DUAL_SPEC = {
  /** Tâm trục M4 nối dài (giữ nguyên vị trí gá M4 hiện hành) */
  motorYZ: [104.0, -50.848] as [number, number],
  /** Tâm trục tang (giữ nguyên) */
  drumYZ: [126.0, -96.0] as [number, number],
  pressureAngleDeg: 20,
  gears: {
    sun: { id: 'SUN18', label: 'Mặt trời 18T thép (trục M4)', teeth: 18, module: 0.8, faceWidthMm: 6, material: 'STEEL', layerX: [34.5, 40.5] },
    planet: { id: 'PL24', label: 'Hành tinh 24T POM (trên cần lắc, rộng 12,5)', teeth: 24, module: 0.8, faceWidthMm: 12.5, material: 'POM', layerX: [28, 40.5] },
    a1: { id: 'A1_18', label: 'Nhánh A · 18T POM (ăn hành tinh)', teeth: 18, module: 0.8, faceWidthMm: 6, material: 'POM', layerX: [34.5, 40.5] },
    a2: { id: 'A2_36', label: 'Nhánh A · 36T POM (liền A1)', teeth: 36, module: 0.8, faceWidthMm: 6, material: 'POM', layerX: [18, 24] },
    gDA: { id: 'GDA36', label: 'Tang · 36T POM (nhánh A)', teeth: 36, module: 0.8, faceWidthMm: 6, material: 'POM', layerX: [18, 24] },
    b1: { id: 'B1_45', label: 'Nhánh B · 45T POM (ăn hành tinh)', teeth: 45, module: 0.8, faceWidthMm: 6, material: 'POM', layerX: [28, 34] },
    b2: { id: 'B2_20', label: 'Nhánh B · 20T thép m0.6 (liền B1)', teeth: 20, module: 0.6, faceWidthMm: 6, material: 'STEEL', layerX: [9, 15] },
    gDB: { id: 'GDB64', label: 'Tang · 64T POM m0.6 rộng 8 (nhánh B)', teeth: 64, module: 0.6, faceWidthMm: 8, material: 'POM', layerX: [8, 16] },
  } as { sun: M4DualGear; planet: M4DualGear; a1: M4DualGear; a2: M4DualGear; gDA: M4DualGear; b1: M4DualGear; b2: M4DualGear; gDB: M4DualGear },
  /** Góc tiến (lead) của tâm nhánh so với hướng kính tại vị trí cần lắc ăn khớp — bảo đảm tự ép vào ăn khớp */
  leadAngleDegA: 10,
  leadAngleDegB: 10,
  /** Khe đỉnh răng tối thiểu (mm) giữa các bánh không ăn khớp */
  minTipClearanceMm: 1.0,
  /** Bán kính moay-ơ/trục để kiểm va (mm) */
  shaftHubR: 4.0,
  motorBossR: 6.0,
  // --- Tang hai bậc dây liên tục ---
  cableDiaMm: 1.2,
  liftSpoolCoreR: 13.0,
  extendSpoolCoreR: 6.2,
  liftSpoolX: [-28, -15] as [number, number],
  extendSpoolX: [-43, -31.5] as [number, number],
  /** Vành tang cao hơn lõi (mm): rãnh L 5; rãnh E 3,5 để hở mặt bích neo chết X≈−43,75 */
  liftFlangeExtraR: 5,
  extendFlangeExtraR: 3.5,
  cablePitchFactor: 1.1,
  deadTurns: 2,
  // --- Cóc/lẫy giữ nguyên, dời mặt phẳng để nhường lớp B ---
  ratchetTeeth: 18,
  ratchetX: [-3, 2] as [number, number],
  /** Tấm giữa (ổ trục A, B) và tấm trong (ổ trục B); ổ ngoài nằm trên gối f1_m4_post_left X[45,51] */
  midPlateX: [25, 27] as [number, number],
  innerPlateX: [4, 7] as [number, number],
  armCheekX: [41, 42.4] as [number, number], // nhôm 1,4 mm; vòng chặn ổ M4 bắt đầu X=42,5
  /** Thanh giằng đỉnh gối tời nâng cao (đỉnh răng B1 ≤ Y159,5) */
  raisedBridgeY: 167,
  raisedBridgeZ: -56,
  shaftAX: [17.5, 48] as [number, number],
  shaftBX: [4, 48] as [number, number],
  drumShaftX: [-50, 24.5] as [number, number],
  pawlCount: 2,
  // --- Cần lắc ---
  planetBrakeTorqueNmm: 10.0, // long đen sóng hãm hành tinh (kéo cần lắc theo chiều mặt trời)
  armDetentTorqueNmm: 3.0, // bi chặn giữ cần lắc khỏi rung
  armPivotFrictionNmm: 1.0,
  // --- Tải & động cơ (SIM_UNCALIBRATED) ---
  g: 9.81,
  ttAvailableTorqueNm: 0.07355, // 0,75 kgf·cm khả dụng (chưa bench TT 1:90 thật)
  ttNoLoadRpm: 110.7,
  meshEfficiency: 0.95,
  cableEfficiency: 0.9,
  /** Cụm ống trong + móc + puly + ma sát má trượt khi duỗi (QA5: 3,25 N) */
  extendLoadN: 3.25,
  /** Lực căng giữ dây L khi nhả ở pha duỗi (mỗi nhánh) */
  liftCablePreloadN: 0.5,
  /** Ngân sách cản trượt cột khi nâng (cổng coupon ≤1,5 N) */
  mastDragN: 1.5,
  requiredSafetyFactor: 2.0,
  allowBendingMPa: { STEEL: 150, POM: 20 } as Record<GearMaterial, number>,
  s5PawlDropSec: 0.3,
  /** Tỷ số chủ xe chốt */
  targetRatioExtend: 1,
  targetRatioLift: 8,
};

export interface M4DualInputs {
  robotMassKg: number;
  motorRpmExtend: number;
  motorRpmLift: number;
  /** Hành trình cột tối đa (định cỡ rãnh tang) */
  strokeMm: number;
  /** Duỗi từ thu gọn tới khi móc vượt trên xà (QA5: 187 + 15 + 18 với xà vuông 30) */
  extendToBarMm: number;
  /** Móc hạ xuống tựa xà (chiều nâng, xe còn trên sàn) */
  hookSettleMm: number;
  /** Nâng xe tới khi mọi phần hở sàn (đích QA5 50 mm; phiên E: ≥20 mm) */
  liftClearanceMm: number;
  /** Đoạn chạy chậm cuối khi duỗi (sau công tắc báo trước) */
  slowZoneMm: number;
  /** Hệ số tốc độ trong đoạn chậm (PWM giảm) */
  slowZoneFactor: number;
  accelMS2: number;
  availableTorqueNm: number;
  meshEfficiency: number;
  cableEfficiency: number;
  /** Có giữ lò xo trợ duỗi QA5 (6,8 N) không — phải TẮT với hộp số này */
  keepExtensionSpring: boolean;
}

export const DEFAULT_M4_DUAL_INPUTS: M4DualInputs = {
  robotMassKg: 2.434,
  motorRpmExtend: 90,
  motorRpmLift: 90,
  strokeMm: 254,
  extendToBarMm: 220,
  hookSettleMm: 33,
  liftClearanceMm: 50,
  slowZoneMm: 25,
  slowZoneFactor: 0.3,
  accelMS2: 0.5,
  availableTorqueNm: M4_DUAL_SPEC.ttAvailableTorqueNm,
  meshEfficiency: M4_DUAL_SPEC.meshEfficiency,
  cableEfficiency: M4_DUAL_SPEC.cableEfficiency,
  keepExtensionSpring: false,
};

const round = (v: number, d = 3) => {
  const f = 10 ** d;
  return Math.round(v * f) / f;
};
const DEG = Math.PI / 180;
type V2 = [number, number];
const dist = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const polar = (o: V2, r: number, t: number): V2 => [o[0] + r * Math.cos(t), o[1] + r * Math.sin(t)];

export const pitchR = (g: Pick<M4DualGear, 'teeth' | 'module'>) => (g.teeth * g.module) / 2;
export const tipR = (g: Pick<M4DualGear, 'teeth' | 'module'>) => pitchR(g) + g.module;
const centerDist = (a: M4DualGear, b: M4DualGear) => {
  if (a.module !== b.module) throw new Error(`Module lệch ${a.id}/${b.id}`);
  return pitchR(a) + pitchR(b);
};

// =========================================================================
// 1. TỶ SỐ TỪNG NHÁNH
// =========================================================================
export interface M4DualPathRatio {
  path: M4DualPathId;
  stages: { drive: string; driven: string; ratio: number }[];
  ratio: number;
  meshCount: number;
  /** Chiều quay tang so với chiều mặt trời: (−1)^số cặp ăn khớp ngoài */
  drumSenseVsSun: 1 | -1;
}

export function computeM4DualRatios(): Record<M4DualPathId, M4DualPathRatio> {
  const G = M4_DUAL_SPEC.gears;
  const mk = (path: M4DualPathId, x1: M4DualGear, x2: M4DualGear, gd: M4DualGear): M4DualPathRatio => {
    const stages = [
      { drive: G.sun.id, driven: G.planet.id, ratio: G.planet.teeth / G.sun.teeth },
      { drive: G.planet.id, driven: x1.id, ratio: x1.teeth / G.planet.teeth },
      { drive: x2.id, driven: gd.id, ratio: gd.teeth / x2.teeth },
    ];
    const ratio = stages.reduce((p, s) => p * s.ratio, 1);
    const meshCount = stages.length;
    return { path, stages, ratio: round(ratio, 6), meshCount, drumSenseVsSun: meshCount % 2 === 0 ? 1 : -1 };
  };
  return { A: mk('A', G.a1, G.a2, G.gDA), B: mk('B', G.b1, G.b2, G.gDB) };
}

// =========================================================================
// 2. BỐ TRÍ HÌNH HỌC (mặt phẳng Y–Z, nhìn từ +X) — giải số, không gõ tay tọa độ
//    Quy ước: góc θ đo từ +Y sang +Z. Tang quay +θ = cuốn dây E (duỗi) = nhả dây L.
//    Chiều DUỖI: tang +θ ⇒ mặt trời −θ (3 cặp) ⇒ cần lắc đi −θ ⇒ nhánh A nằm ở đầu −θ.
// =========================================================================
export interface M4DualLayout {
  O: V2;
  D: V2;
  rSunPlanet: number;
  armAngleA: number; // rad
  armAngleB: number;
  armSwingDeg: number;
  planetAtA: V2;
  planetAtB: V2;
  A: V2; // tâm trục bậc A1/A2
  B: V2; // tâm trục bậc B1/B2
  centerDistances: { name: string; target: number; actual: number }[];
}

function solvePathCenter(
  O: V2,
  D: V2,
  rSP: number,
  rPX: number,
  rXD: number,
  leadRad: number,
  sign: 1 | -1,
  pickFirst: (a: number, b: number) => boolean
) {
  // Quét góc cần lắc, tìm nghiệm |X − D| = rXD, rồi tinh chỉnh bằng chia đôi
  const f = (t: number) => {
    const Q = polar(O, rSP, t);
    const X = polar(Q, rPX, t + sign * leadRad);
    return dist(X, D) - rXD;
  };
  const roots: number[] = [];
  const step = 0.1 * DEG;
  let t0 = -Math.PI;
  let f0 = f(t0);
  for (let t = t0 + step; t <= Math.PI; t += step) {
    const f1 = f(t);
    if (Math.sign(f0) !== Math.sign(f1)) {
      let lo = t - step;
      let hi = t;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (Math.sign(f(mid)) === Math.sign(f(lo))) lo = mid;
        else hi = mid;
      }
      roots.push((lo + hi) / 2);
    }
    t0 = t;
    f0 = f1;
  }
  if (!roots.length) throw new Error('Không có nghiệm bố trí nhánh');
  const t = roots.reduce((best, r) => (pickFirst(r, best) ? r : best));
  const Q = polar(O, rSP, t);
  const X = polar(Q, rPX, t + sign * leadRad);
  return { t, Q, X };
}

export function solveM4DualLayout(): M4DualLayout {
  const S = M4_DUAL_SPEC;
  const G = S.gears;
  const O = S.motorYZ;
  const D = S.drumYZ;
  const rSP = centerDist(G.sun, G.planet);
  const rPA = centerDist(G.planet, G.a1);
  const rPB = centerDist(G.planet, G.b1);
  const rAD = centerDist(G.a2, G.gDA);
  const rBD = centerDist(G.b2, G.gDB);
  // Nhánh A ở phía −θ của đường O→D, nhánh B ở phía +θ; chọn nghiệm gần đường O→D nhất
  const thOD = Math.atan2(D[1] - O[1], D[0] - O[0]);
  const near = (r: number, best: number) => Math.abs(r - thOD) < Math.abs(best - thOD);
  const solA = solvePathCenter(O, D, rSP, rPA, rAD, S.leadAngleDegA * DEG, -1, (r, best) => r < thOD + 0.05 && (best >= thOD + 0.05 || near(r, best)));
  const solB = solvePathCenter(O, D, rSP, rPB, rBD, S.leadAngleDegB * DEG, 1, (r, best) => r > thOD - 0.05 && (best <= thOD - 0.05 || near(r, best)));
  return {
    O,
    D,
    rSunPlanet: rSP,
    armAngleA: solA.t,
    armAngleB: solB.t,
    armSwingDeg: round((solB.t - solA.t) / DEG, 2),
    planetAtA: solA.Q,
    planetAtB: solB.Q,
    A: solA.X,
    B: solB.X,
    centerDistances: [
      { name: 'Mặt trời–Hành tinh', target: rSP, actual: round(dist(O, solA.Q), 4) },
      { name: 'Hành tinh–A1 (tại A)', target: rPA, actual: round(dist(solA.Q, solA.X), 4) },
      { name: 'Hành tinh–B1 (tại B)', target: rPB, actual: round(dist(solB.Q, solB.X), 4) },
      { name: 'A2–Tang 36T', target: rAD, actual: round(dist(solA.X, D), 4) },
      { name: 'B2–Tang 66T', target: rBD, actual: round(dist(solB.X, D), 4) },
    ],
  };
}

export interface M4DualClearanceCheck {
  id: string;
  label: string;
  clearanceMm: number;
  requiredMm: number;
  pass: boolean;
}

const overlaps = (a: [number, number], b: [number, number]) => a[0] < b[1] && b[0] < a[1];

export function checkM4DualLayout(layout: M4DualLayout = solveM4DualLayout()): M4DualClearanceCheck[] {
  const S = M4_DUAL_SPEC;
  const G = S.gears;
  const req = S.minTipClearanceMm;
  const { O, D, A, B } = layout;
  const out: M4DualClearanceCheck[] = [];
  const push = (id: string, label: string, c: number, r = req) =>
    out.push({ id, label, clearanceMm: round(c, 2), requiredMm: r, pass: c >= r });

  // Hành tinh ở vị trí giữa hành trình: khe lớn nhất có được tới A1 và B1 (không ăn khớp đồng thời)
  let neutralBest = -1e9;
  let neutralAngle = layout.armAngleA;
  for (let t = layout.armAngleA; t <= layout.armAngleB; t += 0.1 * DEG) {
    const Q = polar(O, layout.rSunPlanet, t);
    const c = Math.min(dist(Q, A) - (tipR(G.planet) + tipR(G.a1)), dist(Q, B) - (tipR(G.planet) + tipR(G.b1)));
    if (c > neutralBest) {
      neutralBest = c;
      neutralAngle = t;
    }
  }
  push('neutral', `Cần lắc ở vùng trung gian (${round(neutralAngle / DEG, 1)}°): hành tinh hở cả A1 và B1`, neutralBest);
  // Khi ăn khớp A, hành tinh phải hở B1 và ngược lại
  push('atA_vs_B1', 'Ăn khớp A: hành tinh hở B1', dist(layout.planetAtA, B) - (tipR(G.planet) + tipR(G.b1)));
  push('atB_vs_A1', 'Ăn khớp B: hành tinh hở A1', dist(layout.planetAtB, A) - (tipR(G.planet) + tipR(G.a1)));
  // Lớp L1a [34.5,40.5]: mặt trời, A1, (trục B)
  push('L1a_sun_A1', 'L1a: mặt trời ↔ A1', dist(O, A) - (tipR(G.sun) + tipR(G.a1)));
  push('L1a_A1_Bshaft', 'L1a: A1 ↔ trục B', dist(A, B) - (tipR(G.a1) + S.shaftHubR));
  // Lớp L1b [28,34]: B1, trục A, trục M4
  push('L1b_B1_Ashaft', 'L1b: B1 ↔ trục A', dist(A, B) - (tipR(G.b1) + S.shaftHubR));
  push('L1b_B1_motor', 'L1b: B1 ↔ trục/ổ M4', dist(O, B) - (tipR(G.b1) + S.motorBossR));
  // Lớp L2 [18,24]: A2, tang 36T, trục B, trục M4
  push('L2_GDA_Bshaft', 'L2: tang 36T ↔ trục B', dist(D, B) - (tipR(G.gDA) + S.shaftHubR));
  push('L2_A2_Bshaft', 'L2: A2 ↔ trục B', dist(A, B) - (tipR(G.a2) + S.shaftHubR));
  push('L2_A2_motor', 'L2: A2 ↔ trục M4', dist(O, A) - (tipR(G.a2) + S.motorBossR));
  push('L2_GDA_motor', 'L2: tang 36T ↔ trục M4', dist(O, D) - (tipR(G.gDA) + S.motorBossR));
  // Lớp L3 [8,16]: B2, tang 66T, trục M4 (trục A dừng ở X=17,5)
  push('L3_GDB_motor', 'L3: tang 66T ↔ trục M4', dist(O, D) - (tipR(G.gDB) + S.motorBossR));
  push('L3_B2_motor', 'L3: B2 ↔ trục M4', dist(O, B) - (tipR(G.b2) + S.motorBossR));
  // Dọc trục: không lớp nào chồng nhau giữa các bánh khác trục cùng vùng
  const axial: [string, [number, number], string, [number, number]][] = [
    ['A1', G.a1.layerX, 'B1', G.b1.layerX],
    ['A2', G.a2.layerX, 'B2', G.b2.layerX],
    ['tang 36T', G.gDA.layerX, 'tang 66T', G.gDB.layerX],
    ['tang 66T', G.gDB.layerX, 'cóc 18T', S.ratchetX],
    ['hành tinh', G.planet.layerX, 'tấm giữa', S.midPlateX],
    ['tấm giữa', S.midPlateX, 'A2/tang 36T', G.a2.layerX],
    ['tang 66T', G.gDB.layerX, 'tấm trong', S.innerPlateX],
    ['tấm trong', S.innerPlateX, 'cóc 18T', S.ratchetX],
    ['hành tinh', G.planet.layerX, 'má cần lắc', S.armCheekX],
    ['má cần lắc', S.armCheekX, 'gối post_left', [45, 51]],
    ['trục A', S.shaftAX, 'lớp L3 (tang 66T)', G.gDB.layerX],
    ['trục tang', S.drumShaftX, 'tấm giữa', S.midPlateX],
  ];
  axial.forEach(([pn, p, qn, q], i) => {
    const gap = Math.max(q[0] - p[1], p[0] - q[1]);
    push(`axial_${i}`, `Dọc trục: ${pn} ↔ ${qn}`, overlaps(p, q) ? -1 : gap, 0.5);
  });
  // Hành tinh phải phủ cả L1a (mặt trời, A1) và L1b (B1)
  const pl = G.planet.layerX;
  const coversAll = [G.sun, G.a1, G.b1].every((g) => pl[0] <= g.layerX[0] && pl[1] >= g.layerX[1]);
  push('planet_span', 'Hành tinh 24T phủ đủ bề rộng mặt trời, A1 và B1', coversAll ? 1 : -1, 0);
  return out;
}

/** Điều kiện tự ép vào ăn khớp: khi đẩy tiếp cần lắc theo chiều quay, khoảng cách tâm phải GIẢM */
export function checkM4DualSelfEngagement(layout: M4DualLayout = solveM4DualLayout()) {
  const G = M4_DUAL_SPEC.gears;
  const h = 0.2 * DEG;
  const dA = (t: number) => dist(polar(layout.O, layout.rSunPlanet, t), layout.A);
  const dB = (t: number) => dist(polar(layout.O, layout.rSunPlanet, t), layout.B);
  // DUỖI: cần lắc đi −θ; NÂNG: cần lắc đi +θ
  const slopeA = (dA(layout.armAngleA - h) - dA(layout.armAngleA)) / (h / DEG); // mm/độ theo chiều đẩy
  const slopeB = (dB(layout.armAngleB + h) - dB(layout.armAngleB)) / (h / DEG);
  const rS = pitchR(G.sun);
  const rP = pitchR(G.planet);
  const S = M4_DUAL_SPEC;
  // Mô-men kéo cần lắc khi quay không tải: T_f·r_S/r_P (suy từ cân bằng hành tinh)
  const armDragMomentNmm = (S.planetBrakeTorqueNmm * rS) / rP;
  const armResistNmm = S.armDetentTorqueNmm + S.armPivotFrictionNmm;
  // Tổn hao ở mặt trời do long đen hãm trượt liên tục: T_f·r_S/r_P (N·mm)
  const sunLossNm = (S.planetBrakeTorqueNmm * rS) / rP / 1000;
  return {
    slopeAMmPerDeg: round(slopeA, 4),
    slopeBMmPerDeg: round(slopeB, 4),
    selfEngageA: slopeA < 0,
    selfEngageB: slopeB < 0,
    armDragMomentNmm: round(armDragMomentNmm, 2),
    armResistNmm,
    armSwingsReliably: armDragMomentNmm >= 1.5 * armResistNmm,
    sunBrakeLossNm: round(sunLossNm, 5),
  };
}

// =========================================================================
// 3. VÌ SAO KHÔNG DÙNG 2 Ổ MỘT CHIỀU SONG SONG (chứng minh bằng duyệt tổ hợp)
// =========================================================================
export interface OneWayOption {
  senseA: 1 | -1;
  senseB: 1 | -1;
  lockA: 1 | -1;
  lockB: 1 | -1;
  /** Tỷ số khi tang cuốn (nâng xe), null = không cuốn được */
  windRatio: number | null;
  /** Tỷ số khi tang nhả (duỗi cột), null = không nhả có kiểm soát */
  payoutRatio: number | null;
  meetsRequirement: boolean;
}

/**
 * Mô hình: tải cáp luôn kéo tang về chiều NHẢ (−). Ổ một chiều i khóa khi (g_i − ω)·d_i > 0
 * và chỉ đẩy trục theo chiều d_i, nên nhánh giữ tải phải có d_i = +1.
 * Trục chạy theo nhánh có d = +1 mà mọi ổ khác đều ở trạng thái tự do.
 */
export function enumerateParallelOneWayOptions(iA = M4_DUAL_SPEC.targetRatioExtend, iB = M4_DUAL_SPEC.targetRatioLift): OneWayOption[] {
  const res: OneWayOption[] = [];
  const signs: (1 | -1)[] = [1, -1];
  const solve = (gA: number, gB: number, dA: number, dB: number): number | null => {
    const gs = [gA, gB];
    const ds = [dA, dB];
    let best: number | null = null;
    for (let k = 0; k < 2; k++) {
      if (ds[k] !== 1) continue;
      const w = gs[k];
      const ok = gs.every((g, i) => i === k || (g - w) * ds[i] <= 1e-12);
      if (ok) best = best === null ? w : Math.max(best, w);
    }
    return best; // null = không ổ nào giữ được tải → tang tự xả tự do
  };
  for (const sA of signs)
    for (const sB of signs)
      for (const dA of signs)
        for (const dB of signs) {
          const speeds = [1, -1].map((wm) => solve((sA * wm) / iA, (sB * wm) / iB, dA, dB));
          let windRatio: number | null = null;
          let payoutRatio: number | null = null;
          for (const w of speeds) {
            if (w === null) continue;
            if (w > 0) windRatio = round(1 / w, 3);
            if (w < 0) payoutRatio = round(-1 / w, 3);
          }
          res.push({
            senseA: sA,
            senseB: sB,
            lockA: dA,
            lockB: dB,
            windRatio,
            payoutRatio,
            meetsRequirement: windRatio === iB && payoutRatio === iA,
          });
        }
  return res;
}

// =========================================================================
// 4. CHỌN SỐ THEO CHIỀU & DÂY LIÊN TỤC
// =========================================================================
export interface M4DualSelectorState {
  dir: M4MotorDir;
  engagedPath: M4DualPathId | null;
  ratio: number | null;
  sunSense: 1 | -1 | 0;
  drumSense: 1 | -1 | 0;
  extendString: 'CUỐN' | 'NHẢ' | 'ĐỨNG';
  liftString: 'CUỐN' | 'NHẢ' | 'ĐỨNG';
  pawls: 'NHẤC (S5)' | 'ĂN RĂNG';
  note: string;
}

export function selectM4DualPath(dir: M4MotorDir): M4DualSelectorState {
  const r = computeM4DualRatios();
  if (dir === 'DUNG') {
    return { dir, engagedPath: null, ratio: null, sunSense: 0, drumSense: 0, extendString: 'ĐỨNG', liftString: 'ĐỨNG', pawls: 'ĂN RĂNG', note: 'Dừng: lẫy kép ăn cóc 18T giữ tải, cần lắc nằm theo chiều chạy cuối.' };
  }
  // Tang +1 = cuốn E / nhả L. DUỖI cần tang +1 ⇒ mặt trời = tang × (drumSenseVsSun)
  const drumSense: 1 | -1 = dir === 'DUOI' ? 1 : -1;
  const path: M4DualPathId = dir === 'DUOI' ? 'A' : 'B';
  const sunSense = (drumSense * r[path].drumSenseVsSun) as 1 | -1;
  return {
    dir,
    engagedPath: path,
    ratio: r[path].ratio,
    sunSense,
    drumSense,
    extendString: dir === 'DUOI' ? 'CUỐN' : 'NHẢ',
    liftString: dir === 'DUOI' ? 'NHẢ' : 'CUỐN',
    pawls: dir === 'DUOI' ? 'NHẤC (S5)' : 'ĂN RĂNG',
    note:
      dir === 'DUOI'
        ? 'Mặt trời quay −θ kéo cần lắc sang A (1:1). Dây E kéo ống trong lên, dây L nhả đúng 2× hành trình.'
        : 'Mặt trời quay +θ kéo cần lắc sang B (8:1). Dây L cuốn 2:1 nâng xe, dây E nhả đúng bằng độ co cột; cóc kêu tách khi cuốn.',
  };
}

export function spoolEffectiveRadii(cableDiaMm: number = M4_DUAL_SPEC.cableDiaMm) {
  const S = M4_DUAL_SPEC;
  return {
    rLiftMm: S.liftSpoolCoreR + cableDiaMm / 2,
    rExtendMm: S.extendSpoolCoreR + cableDiaMm / 2,
  };
}

/**
 * Kiểm dây liên tục: duỗi cột v ⇒ dây E cuốn v (1:1), dây L phải nhả 2v (2:1).
 * Nâng xe u ⇒ dây L cuốn 2u, dây E nhả u. Cả hai đòi r_L = 2·r_E.
 */
export function checkContinuousString(cableDiaMm: number = M4_DUAL_SPEC.cableDiaMm) {
  const { rLiftMm, rExtendMm } = spoolEffectiveRadii(cableDiaMm);
  const perDrumRad = { extendCableMm: rExtendMm, liftCableMm: rLiftMm };
  const mismatchExtendPhase = perDrumRad.liftCableMm - 2 * perDrumRad.extendCableMm; // mm/rad
  const mismatchLiftPhase = perDrumRad.liftCableMm / 2 - perDrumRad.extendCableMm;
  return {
    rLiftMm,
    rExtendMm,
    radiusRatio: round(rLiftMm / rExtendMm, 4),
    slackPerRadExtendMm: round(mismatchExtendPhase, 4),
    slackPerRadLiftMm: round(mismatchLiftPhase, 4),
    pass: Math.abs(mismatchExtendPhase) < 0.05 && Math.abs(mismatchLiftPhase) < 0.05,
  };
}

// =========================================================================
// 5. MÔ-MEN, TỐC ĐỘ, THỜI GIAN, ỨNG SUẤT
// =========================================================================
export interface M4DualPhaseResult {
  phase: 'DUOI' | 'NANG';
  path: M4DualPathId;
  ratio: number;
  gearEfficiency: number;
  drumTorqueNm: number;
  motorTorqueStaticNm: number;
  motorTorqueDynamicNm: number;
  motorTorqueWithSfNm: number;
  availableNetNm: number;
  reserve: number;
  passSf: boolean;
  drumRpm: number;
  speedMmS: number;
  timeSec: number;
  drivingLoad: boolean;
  drivingNote: string;
}

export interface M4DualToothCheck {
  gear: string;
  material: GearMaterial;
  tangentialForceN: number;
  bendingMPa: number;
  allowMPa: number;
  ratio: number;
  pass: boolean;
}

function lewisY20(teeth: number): number {
  if (teeth <= 14) return 0.276;
  if (teeth <= 16) return 0.296;
  if (teeth <= 18) return 0.308;
  if (teeth <= 20) return 0.32;
  if (teeth <= 24) return 0.337;
  if (teeth <= 30) return 0.358;
  if (teeth <= 36) return 0.377;
  if (teeth <= 42) return 0.394;
  if (teeth <= 48) return 0.405;
  if (teeth <= 54) return 0.413;
  return 0.421;
}

export function gearMassG(g: Pick<M4DualGear, 'teeth' | 'module' | 'faceWidthMm' | 'material'>) {
  // Cùng công thức với f1MassAndWinch.gearPartsMassG (mặt răng + moay-ơ + vít trí M3)
  const rho = g.material === 'STEEL' ? 7.85 : 1.41;
  const rp = pitchR(g);
  const boreR = 2.5;
  const face = ((Math.PI * (rp * rp - boreR * boreR) * g.faceWidthMm) / 1000) * rho;
  const hubR = g.material === 'STEEL' ? 5.0 : 6.0;
  const hubL = g.material === 'STEEL' ? 5.0 : 4.0;
  const hub = ((Math.PI * (hubR * hubR - boreR * boreR) * hubL) / 1000) * rho;
  return round(face + hub + 0.5, 2);
}

export function computeM4DualPerformance(inputs: M4DualInputs = DEFAULT_M4_DUAL_INPUTS) {
  const S = M4_DUAL_SPEC;
  const G = S.gears;
  const ratios = computeM4DualRatios();
  const layout = solveM4DualLayout();
  const eng = checkM4DualSelfEngagement(layout);
  const { rLiftMm, rExtendMm } = spoolEffectiveRadii();
  const rL = rLiftMm / 1000;
  const rE = rExtendMm / 1000;
  const availableNet = inputs.availableTorqueNm - eng.sunBrakeLossNm;

  // --- Pha DUỖI (nhánh A, 1:1) ---
  const springPushN = inputs.keepExtensionSpring ? 6.8 : 0;
  const tensionE = S.extendLoadN + 2 * S.liftCablePreloadN - springPushN; // N trên dây E
  const drumTorqueExtend = (tensionE * rE - S.liftCablePreloadN * rL) / inputs.cableEfficiency;
  const effA = inputs.meshEfficiency ** ratios.A.meshCount;
  const motorExtendStatic = drumTorqueExtend / (ratios.A.ratio * effA);
  const motorExtendDyn = motorExtendStatic * 1.1; // gia tốc cụm nhẹ
  const drivingExtend = drumTorqueExtend > 0;
  const drumRpmExtend = inputs.motorRpmExtend / ratios.A.ratio;
  const hookSpeed = ((drumRpmExtend * 2 * Math.PI) / 60) * rExtendMm;
  const extend: M4DualPhaseResult = {
    phase: 'DUOI',
    path: 'A',
    ratio: ratios.A.ratio,
    gearEfficiency: round(effA, 4),
    drumTorqueNm: round(drumTorqueExtend, 5),
    motorTorqueStaticNm: round(motorExtendStatic, 5),
    motorTorqueDynamicNm: round(motorExtendDyn, 5),
    motorTorqueWithSfNm: round(motorExtendDyn * S.requiredSafetyFactor, 5),
    availableNetNm: round(availableNet, 5),
    reserve: round(availableNet / Math.max(1e-9, motorExtendDyn), 2),
    passSf: drivingExtend && motorExtendDyn * S.requiredSafetyFactor <= availableNet,
    drumRpm: round(drumRpmExtend, 3),
    speedMmS: round(hookSpeed, 2),
    timeSec: round(
      Math.max(0, inputs.extendToBarMm - inputs.slowZoneMm) / hookSpeed +
        Math.min(inputs.slowZoneMm, inputs.extendToBarMm) / (hookSpeed * inputs.slowZoneFactor),
      2
    ),
    drivingLoad: drivingExtend,
    drivingNote: drivingExtend
      ? 'Motor KÉO tải (dây E căng) → cần lắc tự ép vào nhánh A.'
      : 'Lò xo đẩy mạnh hơn tải: tang bị kéo ngược, cần lắc bật khỏi nhánh A → PHẢI bỏ lò xo trợ duỗi.',
  };

  // --- Pha NÂNG (nhánh B, 8:1) — SF2 trên tải động m(g+a) ---
  const loadStaticN = inputs.robotMassKg * S.g + S.mastDragN;
  const loadDynN = inputs.robotMassKg * (S.g + inputs.accelMS2) + S.mastDragN;
  const branchStatic = loadStaticN / 2;
  const branchDyn = loadDynN / 2;
  const drumTorqueLiftStatic = (branchStatic * rL) / inputs.cableEfficiency;
  const drumTorqueLiftDyn = (branchDyn * rL) / inputs.cableEfficiency;
  const effB = inputs.meshEfficiency ** ratios.B.meshCount;
  const motorLiftStatic = drumTorqueLiftStatic / (ratios.B.ratio * effB);
  const motorLiftDyn = drumTorqueLiftDyn / (ratios.B.ratio * effB);
  const drumRpmLift = inputs.motorRpmLift / ratios.B.ratio;
  const cableSpeed = ((drumRpmLift * 2 * Math.PI) / 60) * rLiftMm;
  const liftSpeed = cableSpeed / 2;
  const lift: M4DualPhaseResult = {
    phase: 'NANG',
    path: 'B',
    ratio: ratios.B.ratio,
    gearEfficiency: round(effB, 4),
    drumTorqueNm: round(drumTorqueLiftDyn, 5),
    motorTorqueStaticNm: round(motorLiftStatic, 5),
    motorTorqueDynamicNm: round(motorLiftDyn, 5),
    motorTorqueWithSfNm: round(motorLiftDyn * S.requiredSafetyFactor, 5),
    availableNetNm: round(availableNet, 5),
    reserve: round(availableNet / motorLiftDyn, 2),
    passSf: motorLiftDyn * S.requiredSafetyFactor <= availableNet,
    drumRpm: round(drumRpmLift, 3),
    speedMmS: round(liftSpeed, 2),
    timeSec: round((inputs.hookSettleMm + inputs.liftClearanceMm) / liftSpeed, 2),
    drivingLoad: true,
    drivingNote: 'Tải xe luôn cản chiều cuốn → motor KÉO tải → cần lắc tự ép vào nhánh B.',
  };

  // Đối chứng: nếu nâng bằng chính tỷ số duỗi (một tỷ số cho cả hai pha)
  const motorLiftDynAtExtend = drumTorqueLiftDyn / (ratios.A.ratio * effA);
  const compareAtExtendRatio = {
    ratio: ratios.A.ratio,
    motorTorqueDynamicNm: round(motorLiftDynAtExtend, 5),
    reserve: round(availableNet / motorLiftDynAtExtend, 2),
    passSf: motorLiftDynAtExtend * S.requiredSafetyFactor <= availableNet,
  };

  // --- Ứng suất uốn Lewis ở pha nâng (nặng nhất), SF2 trên tải động ---
  const tMotorSf = motorLiftDyn * S.requiredSafetyFactor; // N·m
  const tB1 = tMotorSf * (G.b1.teeth / G.sun.teeth) * effB ** (2 / 3);
  const tooth = (g: M4DualGear, torqueNm: number): M4DualToothCheck => {
    const ft = torqueNm / (pitchR(g) / 1000);
    const sigma = ft / (g.faceWidthMm * g.module * lewisY20(g.teeth));
    const allow = S.allowBendingMPa[g.material];
    return { gear: g.label, material: g.material, tangentialForceN: round(ft, 2), bendingMPa: round(sigma, 2), allowMPa: allow, ratio: round(allow / sigma, 2), pass: sigma <= allow };
  };
  const planetEngagedFace = G.b1.faceWidthMm; // nửa dưới hành tinh ăn B1
  const toothChecks: M4DualToothCheck[] = [
    tooth(G.sun, tMotorSf),
    { ...tooth({ ...G.planet, faceWidthMm: planetEngagedFace }, tMotorSf * (G.planet.teeth / G.sun.teeth)), gear: G.planet.label },
    tooth(G.b1, tB1),
    tooth(G.b2, tB1),
    tooth(G.gDB, drumTorqueLiftDyn * S.requiredSafetyFactor),
  ];

  // --- Cóc & tụt ---
  const ratchetStepRad = (2 * Math.PI) / (S.ratchetTeeth * S.pawlCount);
  const dropMm = (rLiftMm * ratchetStepRad) / 2;
  const pawlLoadN = (branchStatic * rL) / 0.018;

  // --- Số vòng tang, bề rộng rãnh ---
  const pitch = S.cableDiaMm * S.cablePitchFactor;
  const liftTurns = (2 * inputs.strokeMm) / (2 * Math.PI * rLiftMm);
  const extendTurns = inputs.strokeMm / (2 * Math.PI * rExtendMm);
  const spool = {
    liftTurns: round(liftTurns, 2),
    extendTurns: round(extendTurns, 2),
    liftWidthNeedMm: round((liftTurns + S.deadTurns) * pitch, 2),
    extendWidthNeedMm: round((extendTurns + S.deadTurns) * pitch, 2),
    liftWidthMm: S.liftSpoolX[1] - S.liftSpoolX[0],
    extendWidthMm: S.extendSpoolX[1] - S.extendSpoolX[0],
  };

  // --- Chuyển số ---
  const armSwingRad = layout.armSwingDeg * DEG;
  // cần lắc quay ≈ ω_mặt trời · r_S/(r_S + r_P) khi hành tinh lăn có hãm
  const armRateRadS = ((inputs.motorRpmLift * 2 * Math.PI) / 60) * (pitchR(G.sun) / (pitchR(G.sun) + pitchR(G.planet)));
  const shiftSec = round(armSwingRad / armRateRadS, 3);

  return {
    inputs,
    ratios,
    layout,
    engagement: eng,
    extend,
    lift,
    compareLiftAtExtendRatio: compareAtExtendRatio,
    toothChecks,
    ratchet: { dropMm: round(dropMm, 2), passDrop2mm: dropMm <= 2, pawlLoadStaticN: round(pawlLoadN, 1) },
    spool: { ...spool, pass: spool.liftWidthNeedMm <= spool.liftWidthMm && spool.extendWidthNeedMm <= spool.extendWidthMm },
    shift: { armSwingDeg: layout.armSwingDeg, shiftSec, s5PawlDropSec: S.s5PawlDropSec },
    cycleSec: round(S.s5PawlDropSec + extend.timeSec + S.s5PawlDropSec + shiftSec + lift.timeSec, 1),
  };
}

// =========================================================================
// 6. KHỐI LƯỢNG Δ SO VỚI TỜI 8:1 CẤU HÌNH B
// =========================================================================
export interface M4DualMassLine {
  name: string;
  qty: number;
  massEachG: number;
  totalG: number;
  source: 'CALC' | 'EST';
}

export function computeM4DualMassDelta() {
  const G = M4_DUAL_SPEC.gears;
  const shaftG = (lenMm: number, d = 5) => round((Math.PI * (d / 2) ** 2 * lenMm * 7.85) / 1000, 2);
  const add: M4DualMassLine[] = [
    ...Object.values(G).map((g) => ({ name: g.label, qty: 1, massEachG: gearMassG(g), totalG: gearMassG(g), source: 'CALC' as const })),
    { name: 'Trục thép Ø5 bậc A L=30,5 (X 17,5→48)', qty: 1, massEachG: shaftG(30.5), totalG: shaftG(30.5), source: 'CALC' },
    { name: 'Trục thép Ø5 bậc B L=44 (X 4→48)', qty: 1, massEachG: shaftG(44), totalG: shaftG(44), source: 'CALC' },
    { name: 'Chốt hành tinh thép Ø4 L=16', qty: 1, massEachG: shaftG(16, 4), totalG: shaftG(16, 4), source: 'CALC' },
    { name: 'Ổ bi 685ZZ (5×11×5) cho 2 trục bậc', qty: 4, massEachG: 1.9, totalG: 7.6, source: 'EST' },
    { name: 'Cần lắc POM in + bạc lót đồng tâm trục M4 + 2 cữ chặn vít chỉnh', qty: 1, massEachG: 4.5, totalG: 4.5, source: 'EST' },
    { name: 'Long đen sóng hãm hành tinh + bi chặn cần lắc', qty: 1, massEachG: 1.0, totalG: 1.0, source: 'EST' },
    { name: 'Tấm giữa X[25,27] + tấm trong X[4,7] (PETG 52%), ổ ngoài dùng gối post_left', qty: 2, massEachG: 5.5, totalG: 11.0, source: 'EST' },
    { name: 'Rãnh E r6,2 in liền tang (phần thêm)', qty: 1, massEachG: 2.5, totalG: 2.5, source: 'EST' },
    { name: 'Puly E đỉnh ống ngoài (625ZZ + bánh in) + giá', qty: 1, massEachG: 6.0, totalG: 6.0, source: 'EST' },
    { name: 'Khuyên dẫn dây E (POM) + dây E Ø1,2 ~0,75 m', qty: 1, massEachG: 1.0, totalG: 1.0, source: 'EST' },
    { name: 'Công tắc hành trình mini cần lăn NC (đỉnh, đáy, báo trước)', qty: 3, massEachG: 2.0, totalG: 6.0, source: 'EST' },
    { name: 'Diode Schottky SS34 + co nhiệt (chỉ phương án nối tiếp, chờ BTC)', qty: 2, massEachG: 0.2, totalG: 0.4, source: 'EST' },
    { name: 'Đệm TPU cữ cứng đỉnh + đáy cột', qty: 2, massEachG: 1.0, totalG: 2.0, source: 'EST' },
    { name: 'Dây + đầu nối công tắc về M4/cổng cảm biến', qty: 1, massEachG: 3.0, totalG: 3.0, source: 'EST' },
  ];
  const oldGears: [number, GearMaterial][] = [
    [16, 'STEEL'],
    [48, 'POM'],
    [18, 'STEEL'],
    [48, 'POM'],
  ];
  const remove: M4DualMassLine[] = [
    ...oldGears.map(([z, mat]) => {
      const m = gearMassG({ teeth: z, module: 0.8, faceWidthMm: 6, material: mat });
      return { name: `Bỏ bánh ${z}T ${mat === 'STEEL' ? 'thép' : 'POM'} của hộp 8:1 cũ (B)`, qty: 1, massEachG: -m, totalG: -m, source: 'CALC' as const };
    }),
    { name: 'Bỏ trục giữa Ø5 L=30 của hộp cũ', qty: 1, massEachG: -shaftG(30), totalG: -shaftG(30), source: 'CALC' },
    { name: 'Bỏ lò xo trợ duỗi QA5 + giá lò xo', qty: 1, massEachG: -4.0, totalG: -4.0, source: 'EST' },
  ];
  const addG = round(add.reduce((s, l) => s + l.totalG, 0), 1);
  const removeG = round(remove.reduce((s, l) => s + l.totalG, 0), 1);
  return { add, remove, addG, removeG, netG: round(addG + removeG, 1) };
}

// =========================================================================
// 7. TRÌNH TỰ FIRMWARE & MẤT ĐIỆN
// =========================================================================
export const M4_DUAL_SEQUENCE: { step: number; title: string; detail: string }[] = [
  { step: 1, title: 'ARM leo', detail: 'Chỉ khi khóa leo mở (Nước PASS, thử tải bệ, ký an toàn). Xe đứng yên dưới xà.' },
  { step: 2, title: 'S5 nhấc 2 lẫy', detail: 'Cam S5 nhấc lẫy khỏi cóc 18T, xác nhận góc S5 ≥ ngưỡng, chờ 300 ms.' },
  { step: 3, title: 'M4 chiều DUỖI (1:1)', detail: 'Cần lắc tự sang nhánh A. Dây E kéo ống trong lên, dây L nhả 2×. Chạm công tắc báo trước (25 mm trước đỉnh) thì giảm PWM còn 30%. Dừng khi móc vượt xà, khi công tắc đỉnh cắt, hoặc quá thời gian.' },
  { step: 4, title: 'S5 thả lẫy', detail: 'Lẫy lò xo ép vào cóc. Từ đây tang chỉ quay được chiều cuốn dây L.' },
  { step: 5, title: 'M4 đảo chiều NÂNG (8:1)', detail: 'Cần lắc qua vùng trung gian sang nhánh B trong ~0,2 s. Dây L cuốn nâng xe, dây E nhả đúng bằng độ co cột, cóc kêu tách.' },
  { step: 6, title: 'Dừng & giữ', detail: 'Dừng M4 khi xe hở sàn đủ (đích 50 mm) hoặc khi công tắc đáy cắt, lẫy kép giữ tải, tụt ≤ 1,2 mm. Cấm nhả lẫy khi đang treo.' },
];

export const M4_DUAL_POWER_CUT: { phase: string; result: string; safe: boolean }[] = [
  { phase: 'Đang DUỖI', result: 'S5 mất điện → lẫy tự ăn răng, chặn chiều nhả L = chiều cuốn E: cột ngừng duỗi. Ống trong có thể tụt về (chiều cuốn L vẫn mở) — an toàn vì xe còn trên sàn.', safe: true },
  { phase: 'Đang chuyển số', result: 'Lẫy đã ăn răng từ bước 4, móc đang tựa xà, xe chưa rời sàn.', safe: true },
  { phase: 'Đang NÂNG', result: 'Tải xe kéo tang chiều nhả, lẫy kép 10° bắt ngay: tụt ≤ 1,2 mm. Cần lắc có thể bật khỏi B nhưng không còn chịu tải.', safe: true },
  { phase: 'Đang treo', result: 'Lẫy kép giữ tải độc lập nguồn. Cứu hộ: đỡ tải độc lập rồi mới nhả lẫy.', safe: true },
];

// =========================================================================
// 8. CHẶN HAI ĐẦU HÀNH TRÌNH (chủ xe chốt 01/01/2027)
//    Lớp 1: cữ cứng có đệm TPU ở cả hai đầu cột (không cần điện, không cần code).
//    Lớp 2A (ưu tiên, CHỜ BTC): công tắc thường đóng (NC) nối tiếp dây M4 + diode Schottky song song:
//           công tắc mở thì chỉ cắt đúng chiều đang đi tới đầu đó, chiều ngược vẫn chạy qua diode.
//    Lớp 2B (dự phòng nếu BTC không cho diode/mạch thêm): cùng công tắc (hoặc cảm biến hành trình)
//           vào cổng cảm biến ThingBot, code cắt chiều tương ứng.
//    Lớp 3: công tắc báo trước 25 mm trước đỉnh → code giảm PWM; giới hạn thời gian từng pha.
// =========================================================================
export type M4EndStopVariant = 'DIODE_NOI_TIEP' | 'CAM_BIEN_CODE';

export interface M4EndStopResult {
  variant: M4EndStopVariant;
  label: string;
  rulesStatus: string;
  hardwareIndependentOfCode: boolean;
  latencySec: number;
  overrunTopFullSpeedMm: number;
  overrunTopSlowMm: number;
  overrunBottomMm: number;
  switchGapToStopMm: number;
  passOverrun: boolean;
}

export const M4_END_STOP_SPEC = {
  /** Công tắc đỉnh tác động trước cữ cứng (mm hành trình ống trong) */
  switchGapToStopMm: 6,
  /** Đệm TPU 95A dày 4, nén tối đa */
  bumperCompressMm: 2,
  /** Thời gian trôi của motor + hộp sau khi mất điện (GIẢ ĐỊNH, phải đo) */
  coastSec: 0.04,
  /** Vòng lặp firmware đọc cổng cảm biến */
  firmwareLoopSec: 0.02,
  /** Mô-men kẹt TT 1:90 (GIẢ ĐỊNH 1,5 kgf·cm, chưa bench) */
  ttStallTorqueNm: 0.147,
  /** Cổng coupon neo cáp */
  anchorTestN: 40,
  diode: 'Schottky SS34 (3 A, 40 V), rơi áp ~0,4 V chỉ khi công tắc đang mở',
  switchType: 'Công tắc hành trình mini cần lăn, loại thường đóng (NC) — đứt dây thì M4 dừng chiều đó (an toàn khi hỏng)',
};

export function computeM4EndStops(inputs: M4DualInputs = DEFAULT_M4_DUAL_INPUTS) {
  const perf = computeM4DualPerformance(inputs);
  const E = M4_END_STOP_SPEC;
  const { rLiftMm, rExtendMm } = spoolEffectiveRadii();
  const vTop = perf.extend.speedMmS;
  const vTopSlow = vTop * inputs.slowZoneFactor;
  // Khi xe đã treo, tốc độ co cột = tốc độ xe lên
  const vBottom = perf.lift.speedMmS;
  const mk = (variant: M4EndStopVariant): M4EndStopResult => {
    const latency = variant === 'DIODE_NOI_TIEP' ? 0 : E.firmwareLoopSec;
    const t = latency + E.coastSec;
    const overrunTopFullSpeedMm = round(vTop * t, 2);
    const overrunTopSlowMm = round(vTopSlow * t, 2);
    const overrunBottomMm = round(vBottom * t, 2);
    return {
      variant,
      label: variant === 'DIODE_NOI_TIEP' ? 'Công tắc NC nối tiếp M4 + diode (cắt bằng phần cứng)' : 'Công tắc/cảm biến vào cổng ThingBot, code cắt M4',
      rulesStatus: variant === 'DIODE_NOI_TIEP' ? 'CHỜ BTC: diode có thể bị tính là mạch thêm (luật chỉ 5 món điện)' : 'Dùng cổng cảm biến có sẵn của ThingBot, cần xác nhận loại cảm biến được phép',
      hardwareIndependentOfCode: variant === 'DIODE_NOI_TIEP',
      latencySec: latency,
      overrunTopFullSpeedMm,
      overrunTopSlowMm,
      overrunBottomMm,
      switchGapToStopMm: E.switchGapToStopMm,
      passOverrun: overrunTopFullSpeedMm <= E.switchGapToStopMm && overrunBottomMm <= E.switchGapToStopMm,
    };
  };
  const effA = perf.extend.gearEfficiency;
  const effB = perf.lift.gearEfficiency;
  // Nếu mọi lớp điện đều hỏng và M4 kẹt ở cữ cứng: lực trên dây
  const stallTopCableN = round((E.ttStallTorqueNm * perf.ratios.A.ratio * effA) / (rExtendMm / 1000), 1);
  const stallBottomBranchN = round((E.ttStallTorqueNm * perf.ratios.B.ratio * effB) / (rLiftMm / 1000), 1);
  return {
    spec: E,
    variants: [mk('DIODE_NOI_TIEP'), mk('CAM_BIEN_CODE')],
    stallTopCableN,
    stallTopPass: stallTopCableN <= E.anchorTestN,
    stallBottomBranchN,
    stallBottomPass: stallBottomBranchN <= E.anchorTestN,
    slowZoneMm: inputs.slowZoneMm,
    topSpeedMmS: round(vTop, 2),
    topSlowSpeedMmS: round(vTopSlow, 2),
    notes: [
      `Kẹt ở đỉnh (duỗi 1:1) nếu mọi lớp điện hỏng: dây E kéo ~${stallTopCableN} N, dưới mức thử neo ${E.anchorTestN} N.`,
      `Kẹt ở đáy (nâng 8:1) nếu không có công tắc đáy: mỗi nhánh dây L ~${stallBottomBranchN} N, vượt mức thử neo ${E.anchorTestN} N → công tắc đáy là bắt buộc.`,
      'Đầu đáy (cột co hết khi xe lên cao nhất) là chỗ nguy hiểm hơn đầu đỉnh vì tỷ số 8:1 nhân lực kẹt.',
    ],
  };
}

// =========================================================================
// 9. MÔ PHỎNG THỜI GIAN MỘT LƯỢT LEO
// =========================================================================
export interface M4DualSimFrame {
  t: number;
  phase: 'S5_NHAC' | 'DUOI' | 'DUOI_CHAM' | 'S5_THA' | 'CHUYEN_SO' | 'HA_MOC' | 'NANG' | 'GIU';
  motorDir: M4MotorDir;
  armAngleDeg: number;
  engagedPath: M4DualPathId | null;
  drumAngleDeg: number;
  extensionMm: number; // ống trong so với ống ngoài
  robotRiseMm: number;
  pawlsEngaged: boolean;
}

export function simulateM4DualClimb(inputs: M4DualInputs = DEFAULT_M4_DUAL_INPUTS, dt = 0.05): M4DualSimFrame[] {
  const perf = computeM4DualPerformance(inputs);
  const L = perf.layout;
  const { rLiftMm, rExtendMm } = spoolEffectiveRadii();
  const frames: M4DualSimFrame[] = [];
  const armA = L.armAngleA / DEG;
  const armB = L.armAngleB / DEG;
  let t = 0;
  let arm = armB; // lượt leo trước kết thúc ở B
  let drum = 0;
  let ext = 0;
  let rise = 0;
  const push = (phase: M4DualSimFrame['phase'], motorDir: M4MotorDir, engaged: M4DualPathId | null, pawls: boolean) =>
    frames.push({ t: round(t, 3), phase, motorDir, armAngleDeg: round(arm, 2), engagedPath: engaged, drumAngleDeg: round(drum, 2), extensionMm: round(ext, 2), robotRiseMm: round(rise, 2), pawlsEngaged: pawls });
  const armRate = perf.layout.armSwingDeg / Math.max(1e-6, perf.shift.shiftSec);
  const wait = (sec: number, phase: M4DualSimFrame['phase'], pawls: boolean) => {
    for (let k = 0; k < Math.round(sec / dt); k++) {
      push(phase, 'DUNG', null, pawls);
      t += dt;
    }
  };
  // 1. S5 nhấc lẫy
  wait(M4_DUAL_SPEC.s5PawlDropSec, 'S5_NHAC', true);
  // 2. Duỗi: cần lắc về A trước rồi tang mới quay; 25 mm cuối chạy chậm
  const drumRateExt = (perf.extend.drumRpm * 360) / 60;
  const slowStart = inputs.extendToBarMm - inputs.slowZoneMm;
  while (ext < inputs.extendToBarMm) {
    if (arm > armA + 1e-6) {
      arm = Math.max(armA, arm - armRate * dt);
      push('DUOI', 'DUOI', null, false);
    } else {
      const slow = ext >= slowStart;
      drum += drumRateExt * (slow ? inputs.slowZoneFactor : 1) * dt;
      ext = Math.min(inputs.extendToBarMm, drum * DEG * rExtendMm);
      push(slow ? 'DUOI_CHAM' : 'DUOI', 'DUOI', 'A', false);
    }
    t += dt;
  }
  // 3. S5 thả lẫy
  wait(M4_DUAL_SPEC.s5PawlDropSec, 'S5_THA', true);
  // 4. Chuyển số A → B
  while (arm < armB - 1e-6) {
    arm = Math.min(armB, arm + armRate * dt);
    push('CHUYEN_SO', 'NANG', null, true);
    t += dt;
  }
  // 5. Hạ móc tựa xà rồi nâng xe: tang quay ngược, dây L cuốn 2u, ống co lại u
  const drum0 = drum;
  const ext0 = ext;
  const drumRateLift = (perf.lift.drumRpm * 360) / 60;
  const target = inputs.hookSettleMm + inputs.liftClearanceMm;
  let travel = 0;
  while (travel < target) {
    drum -= drumRateLift * dt;
    travel = Math.min(target, ((drum0 - drum) * DEG * rLiftMm) / 2);
    ext = ext0 - travel;
    rise = Math.max(0, travel - inputs.hookSettleMm);
    push(travel <= inputs.hookSettleMm ? 'HA_MOC' : 'NANG', 'NANG', 'B', true);
    t += dt;
  }
  push('GIU', 'DUNG', null, true);
  return frames;
}

// =========================================================================
// 10. BÁO CÁO TỔNG
// =========================================================================
export interface M4DualCheckRow {
  id: string;
  label: string;
  value: string;
  pass: boolean;
}

/** Ngân sách đội: 35 s từ lúc rời bóng tới khi khóa tải, gồm chạy tới xà (ước ~10 s, chưa đo) */
export const M4_CLIMB_BUDGET = { totalSec: 35, approachSecEstimate: 10 };

export function computeM4DualReport(inputs: M4DualInputs = DEFAULT_M4_DUAL_INPUTS) {
  const perf = computeM4DualPerformance(inputs);
  const clearances = checkM4DualLayout(perf.layout);
  const stringCheck = checkContinuousString();
  const oneWay = enumerateParallelOneWayOptions();
  const mass = computeM4DualMassDelta();
  const endStops = computeM4EndStops(inputs);
  const sel = { DUOI: selectM4DualPath('DUOI'), NANG: selectM4DualPath('NANG'), DUNG: selectM4DualPath('DUNG') };
  const cdOk = perf.layout.centerDistances.every((c) => Math.abs(c.actual - c.target) < 0.01);
  const S = M4_DUAL_SPEC;
  const budgetMechSec = M4_CLIMB_BUDGET.totalSec - M4_CLIMB_BUDGET.approachSecEstimate;
  const slowRpmCycle = computeM4DualPerformance({ ...inputs, motorRpmExtend: 70, motorRpmLift: 70 }).cycleSec;

  const checks: M4DualCheckRow[] = [
    { id: 'ratioA', label: 'Tỷ số duỗi (nhánh A)', value: `${perf.ratios.A.ratio.toFixed(3)}:1`, pass: perf.ratios.A.ratio === S.targetRatioExtend },
    { id: 'ratioB', label: 'Tỷ số nâng (nhánh B)', value: `${perf.ratios.B.ratio.toFixed(3)}:1`, pass: perf.ratios.B.ratio === S.targetRatioLift },
    { id: 'reverse', label: 'Tang đảo chiều theo M4 (cùng số cặp ăn khớp)', value: `${perf.ratios.A.meshCount}/${perf.ratios.B.meshCount} cặp`, pass: perf.ratios.A.drumSenseVsSun === perf.ratios.B.drumSenseVsSun && sel.DUOI.drumSense !== sel.NANG.drumSense },
    { id: 'centers', label: 'Khoảng cách tâm đúng (5 cặp)', value: cdOk ? 'sai lệch < 0,01 mm' : 'LỆCH', pass: cdOk },
    { id: 'clear', label: 'Khe va chạm & dọc trục', value: `${clearances.filter((c) => c.pass).length}/${clearances.length} đạt, nhỏ nhất ${Math.min(...clearances.map((c) => c.clearanceMm)).toFixed(2)} mm`, pass: clearances.every((c) => c.pass) },
    { id: 'selfA', label: 'Cần lắc tự ép vào A khi duỗi', value: `${perf.engagement.slopeAMmPerDeg} mm/°`, pass: perf.engagement.selfEngageA },
    { id: 'selfB', label: 'Cần lắc tự ép vào B khi nâng', value: `${perf.engagement.slopeBMmPerDeg} mm/°`, pass: perf.engagement.selfEngageB },
    { id: 'swing', label: 'Mô-men kéo cần lắc ≥ 1,5× cản (bi chặn + ma sát)', value: `${perf.engagement.armDragMomentNmm} / ${perf.engagement.armResistNmm} N·mm`, pass: perf.engagement.armSwingsReliably },
    { id: 'drive', label: 'Pha duỗi: motor kéo tải (không bị tải kéo ngược)', value: `${perf.extend.drumTorqueNm} N·m ở tang`, pass: perf.extend.drivingLoad },
    { id: 'string', label: 'Dây liên tục r_L = 2·r_E (không chùng)', value: `${stringCheck.rLiftMm}/${stringCheck.rExtendMm} = ${stringCheck.radiusRatio}`, pass: stringCheck.pass },
    { id: 'sfLift', label: 'Nâng: SF2 trên tải động m(g+a)', value: `cần ${perf.lift.motorTorqueWithSfNm} ≤ ${perf.lift.availableNetNm} N·m (dự trữ ${perf.lift.reserve}×)`, pass: perf.lift.passSf },
    { id: 'sfExt', label: 'Duỗi: SF2', value: `cần ${perf.extend.motorTorqueWithSfNm} ≤ ${perf.extend.availableNetNm} N·m (dự trữ ${perf.extend.reserve}×)`, pass: perf.extend.passSf },
    { id: 'teeth', label: 'Ứng suất uốn răng (Lewis, SF2)', value: perf.toothChecks.map((c) => `${c.bendingMPa}/${c.allowMPa}`).join(' · ') + ' MPa', pass: perf.toothChecks.every((c) => c.pass) },
    { id: 'drop', label: 'Tụt cóc kép ≤ 2 mm', value: `${perf.ratchet.dropMm} mm`, pass: perf.ratchet.passDrop2mm },
    { id: 'spool', label: 'Rãnh tang một lớp đủ rộng (L / E)', value: `${perf.spool.liftWidthNeedMm}/${perf.spool.liftWidthMm} · ${perf.spool.extendWidthNeedMm}/${perf.spool.extendWidthMm} mm`, pass: perf.spool.pass },
    { id: 'oneway', label: 'Đối chứng: 2 ổ một chiều song song đạt yêu cầu?', value: `${oneWay.filter((o) => o.meetsRequirement).length}/16 tổ hợp đạt`, pass: oneWay.every((o) => !o.meetsRequirement) },
    { id: 'time', label: `Cơ cấu leo ≤ ${budgetMechSec} s (ngân sách ${M4_CLIMB_BUDGET.totalSec} s trừ ~${M4_CLIMB_BUDGET.approachSecEstimate} s chạy tới xà)`, value: `${perf.cycleSec} s ở ${inputs.motorRpmLift} rpm · ${slowRpmCycle} s ở 70 rpm`, pass: perf.cycleSec <= budgetMechSec && slowRpmCycle <= budgetMechSec },
    { id: 'overrun', label: 'Trôi sau công tắc ≤ khe tới cữ cứng (cả 2 phương án)', value: endStops.variants.map((v) => `${v.overrunTopFullSpeedMm}/${v.switchGapToStopMm} mm`).join(' · '), pass: endStops.variants.every((v) => v.passOverrun) },
    { id: 'stallTop', label: 'Kẹt ở đỉnh khi mọi lớp điện hỏng: dây E ≤ mức thử neo', value: `${endStops.stallTopCableN} / ${endStops.spec.anchorTestN} N`, pass: endStops.stallTopPass },
  ];

  const warnings: string[] = [
    `Duỗi 1:1 dư lực chỉ ${perf.extend.reserve}× (sát SF2): nếu cụm ống trong + móc nặng hơn hoặc má trượt cản hơn 3,25 N thì duỗi không đạt SF2. Đo lực kéo cột ở coupon trước khi chốt.`,
    `Đáy hành trình: nếu thiếu công tắc đáy, M4 kẹt qua 8:1 kéo mỗi nhánh dây L ~${endStops.stallBottomBranchN} N, vượt mức thử neo ${endStops.spec.anchorTestN} N.`,
    'Phương án diode nối tiếp M4 CHỜ BTC (có thể bị tính là mạch thêm). Nếu không được, dùng công tắc/cảm biến vào cổng ThingBot (phần mềm cắt).',
    `Khối lượng ${mass.netG > 0 ? '+' : ''}${mass.netG} g so với tời 8:1 (B), đã gồm công tắc, diode, đệm và dây; xe đang FAIL trần nội bộ 2.400 g.`,
    'Mô-men khả dụng và mô-men kẹt TT 1:90, rpm có tải, hiệu suất 0,95/cặp, mô-men hãm hành tinh 10 N·mm, thời gian trôi 40 ms đều là GIẢ ĐỊNH — phải bench.',
    'Bỏ lò xo trợ duỗi QA5 (6,8 N): nếu giữ, pha duỗi thành tải kéo ngược và cần lắc bật khỏi nhánh A.',
    'Cóc 18T dời từ X=18 sang X[−3,2] để nhường lớp bánh 64T và tấm trong; tay cam S5 và thanh khóa cơ phải dời theo.',
    'Giữ KHÓA LEO: Nước = FAIL, Đất 430 còn BLOCKED (định nghĩa cao độ).',
  ];

  return { inputs, perf, clearances, stringCheck, oneWay, mass, endStops, selector: sel, checks, warnings, allPass: checks.every((c) => c.pass) };
}
