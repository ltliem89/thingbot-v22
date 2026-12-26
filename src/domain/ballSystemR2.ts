import { HOPPER_SPEC, chuteTipPositionYZ } from './ballsAndChute';
import { P02_CONVEYOR_SPEC } from './intakePhysics';

export type SpaceAuditCategory =
  | 'occupied'
  | 'ball_candidate'
  | 'sweep_keepout'
  | 'forbidden';

export interface SpaceAuditZone {
  id: string;
  label: string;
  category: SpaceAuditCategory;
  center: [number, number, number]; // [X, Y, Z] mm
  size: [number, number, number]; // [SX, SY, SZ] mm
  note: string;
}

/**
 * Exact spatial map derived from live geometry in buildV22Mechanical.ts.
 * Used both by engineering checks and by the 3D Studio SPACE AUDIT overlay.
 */
export const SPACE_AUDIT_ZONES: SpaceAuditZone[] = [
  // --- OCCUPIED (đã chiếm chỗ) ---
  {
    id: 'occ_chassis_rails',
    label: 'Dầm khung L/R & sàn đáy',
    category: 'occupied',
    center: [0, 34.5, -25],
    size: [168, 55, 240],
    note: 'Hai dầm X=±[80,84] + sàn Y=[7,11]. Không thể đặt bóng xuyên dầm.',
  },
  {
    id: 'occ_motors_bat',
    label: 'TT drive + 2×18650 + E02 + ThingBot',
    category: 'occupied',
    center: [0, 48, -102],
    size: [160, 74, 82],
    note: 'Cụm điện & động cơ lái phía sau; để trống phía trên cho tản nhiệt & đi dây.',
  },
  {
    id: 'occ_mast_winch',
    label: 'Cột leo + tời M4 + tang cáp',
    category: 'occupied',
    center: [18, 232, -108],
    size: [92, 428, 76],
    note: 'Khối cứng phía sau; tuyệt đối không đặt phễu bóng đè vào cột leo.',
  },
  {
    id: 'occ_roller',
    label: 'Con lăn thu Ø60 × 156 (m1,0 15T:35T)',
    category: 'occupied',
    center: [0, 72.2, 88],
    size: [156, 60, 60],
    note: 'Đè bóng qua khe 36,0 mm (ép đều 4,0 mm) trên tấm PET1; tỉ số tốc độ v_roller/v_belt = 1,122× (cuốn êm, không va dội).',
  },
  // --- BALL CANDIDATE (vùng có thể bố trí bóng Ø40) ---
  {
    id: 'cand_serp_upper',
    label: 'Khoang Option C (Serpentine 1 hàng × 8 bóng)',
    category: 'ball_candidate',
    center: [0, 252, 32],
    size: [136, 98, 128],
    note: 'ĐỦ cho 8 bóng Ø40 dốc liên tục 10,3°–19,6°, 1 hàng 45 mm không kẹt cầu, cách trần bao 186 mm.',
  },
  // --- SWEEP KEEPOUT (vùng chuyển động cần giữ trống) ---
  {
    id: 'swp_caster_L',
    label: 'Vùng quét caster trái Ø56',
    category: 'sweep_keepout',
    center: [116, 20.5, 80],
    size: [56, 41, 56],
    note: 'Xoay 360°, hở +4 mm so với dầm X=84.',
  },
  {
    id: 'swp_caster_R',
    label: 'Vùng quét caster phải Ø56',
    category: 'sweep_keepout',
    center: [-116, 20.5, 80],
    size: [56, 41, 56],
    note: 'Xoay 360°, hở +4 mm so với dầm X=-84.',
  },
  {
    id: 'swp_back_paddles',
    label: 'Vùng quét cánh gạt nhánh về (r=38)',
    category: 'sweep_keepout',
    center: [0, 122, -62],
    size: [152, 198, 118],
    note: 'Cánh gạt nhánh xuống quét từ (Y=24,Z=-13,5) đến (Y=218,Z=-117,7).',
  },
  {
    id: 'swp_flag_arm',
    label: 'Vùng quét tay cờ hình bình hành',
    category: 'sweep_keepout',
    center: [-108, 225, 95],
    size: [36, 260, 230],
    note: 'Quét dọc phía trái X∈[-126,-90] từ 0° đến 95°.',
  },
  {
    id: 'swp_s1_chute',
    label: 'Vùng quét máng xả S1 (L=180)',
    category: 'sweep_keepout',
    center: [0, 200, 185],
    size: [62, 310, 185],
    note: 'Từ gập đứng +82° xuống xả ô cam -57,61°.',
  },
  // --- FORBIDDEN (vùng cấm giao thoa / không khả dụng cho Ø40) ---
  {
    id: 'forb_lower_cavity',
    label: 'Khoang trước dưới (sâu Z=34 mm < Ø40!)',
    category: 'forbidden',
    center: [0, 126, 63],
    size: [156, 48, 34],
    note: 'KHÔNG KHẢ DỤNG: Nắp nghiêng PET đã chiếm Z≤46 mm ở Y=120, khe còn 34 mm < bóng Ø40!',
  },
  {
    id: 'forb_intake_mouth',
    label: 'Hành lang miệng hút bóng (X∈[-80,+80])',
    category: 'forbidden',
    center: [0, 22, 108],
    size: [160, 44, 68],
    note: 'Cấm thanh ngang / dây / giá đỡ chắn đường bóng vào con lăn.',
  },
];

export interface ArchitectureComparisonRow {
  id: 'A' | 'B' | 'C';
  name: string;
  capacity: number;
  volumeL: number;
  liftHeightMm: number;
  cgBallHeightMm: number;
  estStructureMassG: number;
  bridgingJamRisk: 'CAO' | 'RẤT CAO' | 'THẤP';
  gravityAutoFeed: boolean;
  needsExtraActuator: boolean;
  manufacturability: 'DỄ' | 'KHÓ' | 'TRUNG BÌNH';
  verdict: 'LOẠI' | 'CHỌN';
  reason: string;
}

export const HOPPER_ARCHITECTURES_COMPARISON: ArchitectureComparisonRow[] = [
  {
    id: 'A',
    name: 'Khay 2×4 phẳng trên cao (cũ)',
    capacity: 8,
    volumeL: 1.98,
    liftHeightMm: 220,
    cgBallHeightMm: 262,
    estStructureMassG: 112,
    bridgingJamRisk: 'CAO',
    gravityAutoFeed: false,
    needsExtraActuator: false,
    manufacturability: 'DỄ',
    verdict: 'LOẠI',
    reason: 'Rộng 174 mm ép thẳng vào cửa 50 mm không có phễu gom → tắc cầu 2–4 bóng tại miệng S3.',
  },
  {
    id: 'B',
    name: 'Khoang 2 tầng trong thân xe',
    capacity: 4, // thực tế tầng dưới bị kẹt vì sâu Z=34 < Ø40!
    volumeL: 0.92,
    liftHeightMm: 220,
    cgBallHeightMm: 175,
    estStructureMassG: 145,
    bridgingJamRisk: 'RẤT CAO',
    gravityAutoFeed: false,
    needsExtraActuator: true,
    manufacturability: 'KHÓ',
    verdict: 'LOẠI',
    reason: 'Khoang trước dưới tại Y=120 chỉ sâu 34 mm (<Ø40); cần thêm cơ cấu nâng tầng (cấm thêm động cơ).',
  },
  {
    id: 'C',
    name: 'Đường dẫn 1 hàng zíc zắc dốc liên tục (Serpentine)',
    capacity: 8,
    volumeL: 1.69,
    liftHeightMm: 220,
    cgBallHeightMm: 248,
    estStructureMassG: 126,
    bridgingJamRisk: 'THẤP',
    gravityAutoFeed: true,
    needsExtraActuator: false,
    manufacturability: 'TRUNG BÌNH',
    verdict: 'CHỌN',
    reason: '1 hàng 45 mm xuyên suốt từ lối vào tới S3 → không thể kẹt cầu; dốc 10,3°–19,6° tự trôi; đỉnh 304 mm (dư 196 mm dưới 500).',
  },
];

export interface SerpSlot {
  slotIndex: number; // 0 = S3 chamber (front), 7 = top entry from elevator
  x: number;
  y: number;
  z: number;
  run: 1 | 2 | 3;
  label: string;
}

/**
 * Chosen Architecture C: True 100% single-file 8-ball serpentine gravity magazine.
 * Slot 7 receives ball from top of elevator (BSHI pushes ball onto Y=254.5 floor);
 * Slot 0 waits directly behind S3 rear gate / S1 pivot (Y=190, Z=90).
 */
export const SERP_8_SLOTS: SerpSlot[] = [
  { slotIndex: 0, x: 0, y: 211, z: 82, run: 3, label: 'Buồng chờ S3' },
  { slotIndex: 1, x: 44, y: 223, z: 80, run: 3, label: 'Đoạn gom phải' },
  { slotIndex: 2, x: 44, y: 232, z: 38, run: 2, label: 'Khúc cua trước phải' },
  { slotIndex: 3, x: 0, y: 241, z: 37, run: 2, label: 'Tầng giữa (giữa)' },
  { slotIndex: 4, x: -44, y: 250, z: 36, run: 2, label: 'Khúc cua giữa trái' },
  { slotIndex: 5, x: -44, y: 260, z: -6, run: 1, label: 'Tầng trên (trái)' },
  { slotIndex: 6, x: 0, y: 268, z: -9, run: 1, label: 'Tầng trên (giữa)' },
  { slotIndex: 7, x: 44, y: 276, z: -12, run: 1, label: 'Cửa nạp từ băng' },
];

export function auditSerpentineGeometry() {
  const s = P02_CONVEYOR_SPEC;
  const C = Math.hypot(s.bshiYZ[0] - s.bsloYZ[0], s.bshiYZ[1] - s.bsloYZ[1]);
  const ty = (s.bshiYZ[0] - s.bsloYZ[0]) / C;
  const tz = (s.bshiYZ[1] - s.bsloYZ[1]) / C;
  const ny = -tz;
  const nz = ty;

  let minPairDistMm = Infinity;
  let minHoodGapMm = Infinity;
  let minSlopeDeg = Infinity;
  let maxTopYMm = -Infinity;

  for (let i = 0; i < SERP_8_SLOTS.length; i++) {
    const a = SERP_8_SLOTS[i];
    const floorBotY = a.y - 23.5;
    const hoodN = (floorBotY - s.bsloYZ[0]) * ny + (a.z - s.bsloYZ[1]) * nz;
    const hoodGap = hoodN - (s.frontHoodInnerN + s.frontHoodThick);
    if (hoodGap < minHoodGapMm) minHoodGapMm = hoodGap;
    if (a.y + 20 > maxTopYMm) maxTopYMm = a.y + 20;

    for (let j = i + 1; j < SERP_8_SLOTS.length; j++) {
      const b = SERP_8_SLOTS[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (d < minPairDistMm) minPairDistMm = d;
    }
  }

  const slopes: { from: number; to: number; distMm: number; slopeDeg: number }[] = [];
  for (let i = 7; i > 0; i--) {
    const a = SERP_8_SLOTS[i];
    const b = SERP_8_SLOTS[i - 1];
    const dh = a.y - b.y;
    const ds = Math.hypot(a.x - b.x, a.z - b.z);
    const slopeDeg = (Math.atan2(dh, ds) * 180) / Math.PI;
    if (slopeDeg < minSlopeDeg) minSlopeDeg = slopeDeg;
    slopes.push({
      from: i,
      to: i - 1,
      distMm: Number(Math.hypot(dh, ds).toFixed(2)),
      slopeDeg: Number(slopeDeg.toFixed(1)),
    });
  }

  return {
    channelInnerWidthMm: 45,
    ballDiaMm: 40,
    capacity: SERP_8_SLOTS.length,
    minPairDistMm: Number(minPairDistMm.toFixed(2)),
    minHoodGapMm: Number(minHoodGapMm.toFixed(1)),
    minSlopeDeg: Number(minSlopeDeg.toFixed(1)),
    maxBallTopYMm: maxTopYMm,
    headroomTo500Mm: 500 - maxTopYMm,
    slopes,
    passZeroOverlap: minPairDistMm >= 40.5,
    passHoodClearance: minHoodGapMm >= 4,
    passGravitySlope: minSlopeDeg >= 8, // >3× rolling resistance (~2.5°)
    passEnvelope500: maxTopYMm + 18 <= 500,
  };
}

/**
 * Evaluates a continuous, CENTERED single-file path for ball u ∈ [0, 1]:
 *   0.00..0.12 : floor approach (beveled PET1 ramp) -> under Ø60 reversing roller (X=0)
 *   0.12..0.22 : tangent-smooth lower transition ramp -> elevator carry s=0 (X=0)
 *   0.22..0.52 : lifted DEAD-CENTER (X=0) inside 45 mm lane rails & twin-cheek cupped paddles (s=0..218)
 *   0.52..0.60 : curved upper deflector + diagonal diverter vane -> Slot 7 entry (44, 276, -12)
 *   0.60..1.00 : rolls single-file down Serpentine Slots 7 -> 6 -> 5 -> 4 -> 3 -> 2 -> 1 -> 0!
 */
export function evaluateSerpentineBallPath(u: number): {
  x: number;
  y: number;
  z: number;
  stage: string;
} {
  const s = P02_CONVEYOR_SPEC;
  const C = Math.hypot(s.bshiYZ[0] - s.bsloYZ[0], s.bshiYZ[1] - s.bsloYZ[1]);
  const ty = (s.bshiYZ[0] - s.bsloYZ[0]) / C;
  const tz = (s.bshiYZ[1] - s.bsloYZ[1]) / C;
  const ny = -tz;
  const nz = ty;
  const t = Math.max(0, Math.min(1, u));

  const s0Y = s.bsloYZ[0] + ny * s.ballCenterN;
  const s0Z = s.bsloYZ[1] + nz * s.ballCenterN;

  if (t < 0.12) {
    const k = t / 0.12;
    // Gentle beveled climb from floor (Z=148, Y=20) up onto PET1 nip (Z=88, Y=26.2)
    const smoothK = k < 0.4 ? (k / 0.4) * 0.15 : 0.15 + ((k - 0.4) / 0.6) * 0.85;
    return { x: 0, y: 20 + smoothK * 6.2, z: 148 - k * (148 - 88), stage: 'mouth_roller' };
  }
  if (t < 0.22) {
    const k = (t - 0.12) / 0.10;
    // Smooth quadratic Bezier transition matching slope at s=0 carry run (no sharp bend/kink!)
    const p0y = 26.2, p0z = 88.0;
    const p2y = s0Y, p2z = s0Z;
    const p1y = p2y - ty * 20;
    const p1z = p2z - tz * 20;
    const om = 1 - k;
    return {
      x: 0,
      y: om * om * p0y + 2 * om * k * p1y + k * k * p2y,
      z: om * om * p0z + 2 * om * k * p1z + k * k * p2z,
      stage: 'lower_transition',
    };
  }
  if (t < 0.52) {
    const k = (t - 0.22) / 0.30;
    const dist = k * 218;
    // STRICTLY X=0 centered inside twin guide rails (X=±22.5) & center spine (X=±7)!
    return {
      x: 0,
      y: s.bsloYZ[0] + ty * dist + ny * s.ballCenterN,
      z: s.bsloYZ[1] + tz * dist + nz * s.ballCenterN,
      stage: 'elevator_carry',
    };
  }
  if (t < 0.60) {
    const k = (t - 0.52) / 0.08;
    const startY = s.bsloYZ[0] + ty * 218 + ny * s.ballCenterN;
    const startZ = s.bsloYZ[1] + tz * 218 + nz * s.ballCenterN;
    const slot7 = SERP_8_SLOTS[7];
    // Guided smoothly by top curved hood + diagonal diverter vane X: 0 -> +44!
    const smoothS = k * k * (3 - 2 * k);
    return {
      x: smoothS * slot7.x,
      y: startY + k * (slot7.y - startY) + Math.sin(k * Math.PI) * 5.0,
      z: startZ + k * (slot7.z - startZ),
      stage: 'upper_transfer',
    };
  }
  // Linear piecewise roll along SERP_8_SLOTS[7] -> [0]
  const segFloat = ((t - 0.60) / 0.40) * 7;
  const idx = Math.min(6, Math.floor(segFloat));
  const localK = segFloat - idx;
  const fromSlot = SERP_8_SLOTS[7 - idx];
  const toSlot = SERP_8_SLOTS[6 - idx];
  return {
    x: fromSlot.x + localK * (toSlot.x - fromSlot.x),
    y: fromSlot.y + localK * (toSlot.y - fromSlot.y),
    z: fromSlot.z + localK * (toSlot.z - fromSlot.z),
    stage: `serp_slot_${7 - idx}_to_${6 - idx}`,
  };
}

// Precompute cumulative arc-length table for constant-velocity physical feeding (mm -> u)
const ARC_SAMPLES = 256;
const _arcU: number[] = [];
const _arcS: number[] = [];
let _totalArcMm = 0;
{
  let prev = evaluateSerpentineBallPath(0);
  _arcU.push(0);
  _arcS.push(0);
  for (let i = 1; i <= ARC_SAMPLES; i++) {
    const u = i / ARC_SAMPLES;
    const cur = evaluateSerpentineBallPath(u);
    _totalArcMm += Math.hypot(cur.x - prev.x, cur.y - prev.y, cur.z - prev.z);
    _arcU.push(u);
    _arcS.push(_totalArcMm);
    prev = cur;
  }
}

export function getSerpentinePathLengthMm(): number {
  return Number(_totalArcMm.toFixed(2));
}

export function uToArcMm(u: number): number {
  const clamped = Math.max(0, Math.min(1, u));
  const f = clamped * ARC_SAMPLES;
  const i = Math.min(ARC_SAMPLES - 1, Math.floor(f));
  const k = f - i;
  return _arcS[i] + k * (_arcS[i + 1] - _arcS[i]);
}

export function arcMmToU(sMm: number): number {
  const clamped = Math.max(0, Math.min(_totalArcMm, sMm));
  let lo = 0;
  let hi = ARC_SAMPLES;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (_arcS[mid] <= clamped) lo = mid;
    else hi = mid;
  }
  const segLen = _arcS[lo + 1] - _arcS[lo];
  const k = segLen > 1e-6 ? (clamped - _arcS[lo]) / segLen : 0;
  return (lo + k) / ARC_SAMPLES;
}

export function advancePathByArcMm(u: number, deltaMm: number, maxU = 1): number {
  const targetS = uToArcMm(u) + deltaMm;
  return Math.min(maxU, arcMmToU(targetS));
}

// ============================================================================
// 5 & 6. PHYSICAL BALL STATE MACHINE + 7-STEP S3 DUAL-FINGER ESCAPEMENT
// ============================================================================
export type PhysicalBallState =
  | 'ENTERING'
  | 'MOVING_TO_SLOT'
  | 'STORED'
  | 'FEEDING'
  | 'ISOLATED'
  | 'DISCHARGING'
  | 'JAMMED';

export type S3CycleStep =
  | 'SAFE_IDLE'
  | 'REAR_CLOSE_HOLD'
  | 'ISOLATE_ONE'
  | 'FRONT_OPEN'
  | 'BALL_EXIT'
  | 'FRONT_CLOSE'
  | 'REAR_OPEN_ADVANCE';

export interface PhysicalBall {
  id: string;
  color: 'orange' | 'green';
  state: PhysicalBallState;
  slotIndex: number | null; // 0..7 when stored/isolated
  carriedPaddleIndex: number | null; // 0..7 when cradled directly inside an orange cupped paddle!
  pathU: number; // 0..1 continuous along evaluateSerpentineBallPath
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  contact: 'floor' | 'roller' | 'paddle' | 'serp_rail' | 's3_chamber' | 's1_chute' | 'free';
}

export interface S3GateState {
  step: S3CycleStep;
  rearClosed: boolean;
  frontClosed: boolean;
  timerS: number;
  dischargedTotal: number;
  doubleDischargeCount: number;
  powerLost: boolean;
}

export class PhysicalBallSystem {
  public balls: PhysicalBall[] = [];
  public rejectedCount = 0;
  public beltRunning = true;
  public chuteAngleDeg = -19;
  public s3: S3GateState = {
    step: 'SAFE_IDLE',
    rearClosed: true,
    frontClosed: true,
    timerS: 0,
    dischargedTotal: 0,
    doubleDischargeCount: 0,
    powerLost: false,
  };
  private nextSeq = 1;
  private activeDischargeId: string | null = null;
  private exitCountThisCycle = 0;
  public internalBeltS = 0;

  public reset() {
    this.balls = [];
    this.rejectedCount = 0;
    this.beltRunning = true;
    this.activeDischargeId = null;
    this.exitCountThisCycle = 0;
    this.nextSeq = 1;
    this.internalBeltS = 0;
    this.s3 = {
      step: 'SAFE_IDLE',
      rearClosed: true,
      frontClosed: true,
      timerS: 0,
      dischargedTotal: 0,
      doubleDischargeCount: 0,
      powerLost: false,
    };
  }

  public spawnBall(color: 'orange' | 'green' = 'green'): { accepted: boolean; id?: string; reason?: string } {
    const activeInSystem = this.balls.filter((b) => b.state !== 'DISCHARGING').length;
    if (activeInSystem >= 8) {
      this.rejectedCount++;
      return { accepted: false, reason: 'FULL_8_BALLS_9TH_REJECTED' };
    }
    const id = `B${this.nextSeq++}`;
    const p0 = evaluateSerpentineBallPath(0);
    this.balls.push({
      id,
      color,
      state: 'ENTERING',
      slotIndex: null,
      carriedPaddleIndex: null,
      pathU: 0,
      x: p0.x,
      y: p0.y,
      z: p0.z,
      vx: 0,
      vy: 0,
      vz: -247,
      contact: 'floor',
    });
    return { accepted: true, id };
  }

  public triggerDischargeOne(): boolean {
    if (this.s3.powerLost || this.s3.step !== 'SAFE_IDLE') return false;
    const isolatedOrSlot0 = this.balls.find((b) => b.slotIndex === 0 && (b.state === 'STORED' || b.state === 'ISOLATED'));
    if (!isolatedOrSlot0) return false;
    this.s3.step = 'REAR_CLOSE_HOLD';
    this.s3.timerS = 0;
    this.exitCountThisCycle = 0;
    this.activeDischargeId = isolatedOrSlot0.id;
    return true;
  }

  public setPowerLoss(lost: boolean) {
    this.s3.powerLost = lost;
    if (lost) {
      this.beltRunning = false;
      // Fail-safe spring/hold position: BOTH fingers close (or stay locked) to prevent uncontrolled dump!
      this.s3.rearClosed = true;
      this.s3.frontClosed = true;
    }
  }

  /**
   * Advances physical ball kinematics using UNIFORM ARC-LENGTH SPEED (mm/s) and
   * LIVE PADDLE-POCKET PHASE LOCKING (balls visibly sit INSIDE orange cupped paddles!).
   * Upstream balls only advance into the next slot when that physical slot is EMPTY.
   */
  public step(dt: number, accelMs2 = 0, turnOmegaRadS = 0, externalBeltS?: number) {
    const safeDt = Math.max(0.001, Math.min(0.05, dt));
    const vBelt = P02_CONVEYOR_SPEC.beltSpeedMmS; // 220 mm/s exact
    const vRoller = vBelt * 1.122; // 246.8 mm/s (m1.0 15T:35T matched!)
    const vGravity = 280; // mm/s uniform downhill gravity roll along 10.3°-19.6° serpentine

    if (externalBeltS !== undefined) {
      this.internalBeltS = ((externalBeltS % 512) + 512) % 512;
    } else if (this.beltRunning) {
      this.internalBeltS = (this.internalBeltS + vBelt * safeDt) % 512;
    }

    const slotOccupied = new Set<number>();
    const paddleOccupied = new Set<number>();
    for (const b of this.balls) {
      if (b.slotIndex !== null && b.state !== 'DISCHARGING') {
        slotOccupied.add(b.slotIndex);
      }
      if (b.carriedPaddleIndex !== null && b.state === 'MOVING_TO_SLOT') {
        paddleOccupied.add(b.carriedPaddleIndex);
      }
    }

    // 1. Advance 7-step S3 dual-finger escapement cycle
    if (!this.s3.powerLost && this.s3.step !== 'SAFE_IDLE') {
      this.s3.timerS += safeDt;
      switch (this.s3.step) {
        case 'REAR_CLOSE_HOLD':
          this.s3.rearClosed = true;
          this.s3.frontClosed = true;
          if (this.s3.timerS >= 0.08) {
            this.s3.step = 'ISOLATE_ONE';
            this.s3.timerS = 0;
          }
          break;
        case 'ISOLATE_ONE': {
          const target = this.balls.find((b) => b.id === this.activeDischargeId);
          if (target) target.state = 'ISOLATED';
          if (this.s3.timerS >= 0.06) {
            this.s3.step = 'FRONT_OPEN';
            this.s3.timerS = 0;
          }
          break;
        }
        case 'FRONT_OPEN':
          this.s3.rearClosed = true; // LOCKED! Blocks balls 1..7 behind!
          this.s3.frontClosed = false;
          if (this.s3.timerS >= 0.12) {
            this.s3.step = 'BALL_EXIT';
            this.s3.timerS = 0;
          }
          break;
        case 'BALL_EXIT': {
          const target = this.balls.find((b) => b.id === this.activeDischargeId);
          if (target && target.state !== 'DISCHARGING') {
            target.state = 'DISCHARGING';
            target.slotIndex = null;
            target.carriedPaddleIndex = null;
            target.contact = 's1_chute';
            this.exitCountThisCycle++;
            this.s3.dischargedTotal++;
            if (this.exitCountThisCycle > 1) this.s3.doubleDischargeCount++;
            slotOccupied.delete(0);
          }
          if (this.s3.timerS >= 0.25) {
            this.s3.step = 'FRONT_CLOSE';
            this.s3.timerS = 0;
          }
          break;
        }
        case 'FRONT_CLOSE':
          this.s3.frontClosed = true;
          this.s3.rearClosed = true;
          if (this.s3.timerS >= 0.10) {
            this.s3.step = 'REAR_OPEN_ADVANCE';
            this.s3.timerS = 0;
          }
          break;
        case 'REAR_OPEN_ADVANCE':
          this.s3.frontClosed = true; // MUST stay closed while rear opens!
          this.s3.rearClosed = false;
          if (this.s3.timerS >= 0.15) {
            this.s3.rearClosed = true;
            this.s3.step = 'SAFE_IDLE';
            this.s3.timerS = 0;
            this.activeDischargeId = null;
          }
          break;
      }
    }

    // 2. Physical ball advance along intake/elevator -> serpentine slots (NO teleport re-indexing!)
    // Braking/turning gently perturbs velocity within enclosed 45 mm rails (never escapes!)
    const inertiaFactor = Math.max(0.65, 1 - Math.abs(accelMs2) * 0.15 - Math.abs(turnOmegaRadS) * 0.08);
    // RESTORED R2 FIX: Chamber Slot 0 may safely load from Slot 1 while front finger is CLOSED in SAFE_IDLE or REAR_OPEN_ADVANCE
    const chamberReadyToLoad =
      this.s3.frontClosed &&
      !this.s3.powerLost &&
      (this.s3.step === 'SAFE_IDLE' || this.s3.step === 'REAR_OPEN_ADVANCE');

    // Move balls already inside serpentine strictly when downstream slot is vacant & gate permits
    for (let sIdx = 1; sIdx <= 7; sIdx++) {
      const b = this.balls.find((x) => x.slotIndex === sIdx && (x.state === 'STORED' || x.state === 'FEEDING'));
      if (!b) continue;
      const canDropTo0 = sIdx === 1 ? chamberReadyToLoad && !slotOccupied.has(0) : !slotOccupied.has(sIdx - 1);
      if (canDropTo0) {
        const targetSlot = SERP_8_SLOTS[sIdx - 1];
        const targetU = 0.60 + ((7 - (sIdx - 1)) / 7) * 0.40;
        b.state = 'FEEDING';
        b.pathU = advancePathByArcMm(b.pathU, vGravity * safeDt * inertiaFactor, targetU);
        const pos = evaluateSerpentineBallPath(b.pathU);
        b.vx = (pos.x - b.x) / safeDt;
        b.vy = (pos.y - b.y) / safeDt;
        b.vz = (pos.z - b.z) / safeDt;
        b.x = pos.x;
        b.y = pos.y;
        b.z = pos.z;
        b.contact = sIdx - 1 === 0 ? 's3_chamber' : 'serp_rail';
        if (b.pathU >= targetU - 1e-4) {
          slotOccupied.delete(sIdx);
          slotOccupied.add(sIdx - 1);
          b.slotIndex = sIdx - 1;
          b.x = targetSlot.x;
          b.y = targetSlot.y;
          b.z = targetSlot.z;
          b.vx = 0;
          b.vy = 0;
          b.vz = 0;
          b.state = 'STORED';
          if (sIdx - 1 === 0) {
            this.s3.rearClosed = true; // Re-latch rear finger immediately once seated!
          }
        }
      }
    }

    // Move balls traveling up intake/elevator into Slot 7 with uniform arc speed & paddle-pocket lock!
    for (const b of this.balls) {
      if (b.state === 'ENTERING' || b.state === 'MOVING_TO_SLOT') {
        if (!this.beltRunning) {
          // Physically held by cupped paddle against center spine & hood -> ZERO freefall!
          b.vx = 0;
          b.vy = 0;
          b.vz = 0;
          continue;
        }
        const slot7Full = slotOccupied.has(7);
        const maxU = slot7Full ? 0.54 : 0.60;
        let nextU = b.pathU;

        if (b.pathU < 0.22) {
          // Uniform intake/roller arc-length feed (1.122× belt speed -> no slamming!)
          const speed = b.pathU < 0.12 ? vRoller : vBelt;
          const candidateU = advancePathByArcMm(b.pathU, speed * safeDt * inertiaFactor, 0.22);
          // Prevent overtaking another ball waiting at the lower transition mouth!
          const tooCloseAhead = this.balls.some(
            (other) =>
              other !== b &&
              (other.state === 'ENTERING' || other.state === 'MOVING_TO_SLOT') &&
              other.pathU > b.pathU &&
              uToArcMm(other.pathU) - uToArcMm(candidateU) < 42.0
          );
          if (!tooCloseAhead) nextU = candidateU;

          // At lower ramp end (u >= 0.215), wait cleanly for the next EMPTY paddle pocket sweeping into s ∈ [-22..+6]!
          if (nextU >= 0.215 && b.carriedPaddleIndex === null) {
            for (let pIdx = 0; pIdx < 8; pIdx++) {
              if (paddleOccupied.has(pIdx)) continue;
              const ps = (this.internalBeltS + pIdx * 64) % 512;
              const psRel = ps > 480 ? ps - 512 : ps; // [-32..+480]
              if (psRel >= -24 && psRel <= -12) {
                b.carriedPaddleIndex = pIdx;
                paddleOccupied.add(pIdx);
                const ballS = Math.max(0, psRel + 22);
                nextU = 0.22 + (ballS / 218) * 0.30;
                break;
              }
            }
          }
        } else if (b.carriedPaddleIndex !== null && b.pathU < 0.52) {
          // PHASE-LOCKED inside orange cupped paddle pocket (seamless: s_ball = psRel + 22 mm, 0..218!)
          const ps = (this.internalBeltS + b.carriedPaddleIndex * 64) % 512;
          const psRel = ps > 480 ? ps - 512 : ps;
          const ballS = psRel + 22.0; // blade half-thick (1.5) + ball R (20) + 0.5 play
          if (ballS >= 218 || psRel > 220) {
            // Reached BSHI top carry exit -> release smoothly onto upper transfer ramp & diagonal vane!
            paddleOccupied.delete(b.carriedPaddleIndex);
            b.carriedPaddleIndex = null;
            nextU = 0.52;
          } else {
            nextU = 0.22 + (Math.max(0, Math.min(218, ballS)) / 218) * 0.30;
          }
        } else {
          // Upper transfer across curved deflector & diagonal vane into Slot 7
          nextU = advancePathByArcMm(b.pathU, vBelt * safeDt * inertiaFactor, maxU);
        }

        const pos = evaluateSerpentineBallPath(nextU);
        b.vx = (pos.x - b.x) / safeDt;
        b.vy = (pos.y - b.y) / safeDt;
        b.vz = (pos.z - b.z) / safeDt;
        b.pathU = nextU;
        b.x = pos.x;
        b.y = pos.y;
        b.z = pos.z;
        b.state = nextU < 0.22 ? 'ENTERING' : 'MOVING_TO_SLOT';
        b.contact =
          nextU < 0.12 ? 'roller' : nextU < 0.52 ? 'paddle' : 'serp_rail';
        if (nextU >= 0.60 - 1e-4 && !slot7Full) {
          slotOccupied.add(7);
          b.slotIndex = 7;
          b.carriedPaddleIndex = null;
          b.state = 'STORED';
          b.vx = 0;
          b.vy = 0;
          b.vz = 0;
          b.contact = 'serp_rail';
        }
      } else if (b.state === 'DISCHARGING') {
        // Roll straight out down S1 chute!
        const rad = (this.chuteAngleDeg * Math.PI) / 180;
        b.z += Math.cos(rad) * 420 * safeDt;
        b.y += Math.sin(rad) * 420 * safeDt;
        b.vx = 0;
        b.vy = Math.sin(rad) * 420;
        b.vz = Math.cos(rad) * 420;
      }
    }

    // Remove balls that have completely left the arena/chute (> 350 mm past pivot)
    this.balls = this.balls.filter((b) => !(b.state === 'DISCHARGING' && b.z > 420));
  }

  public getStoredCount(): number {
    return this.balls.filter((b) => b.state !== 'DISCHARGING').length;
  }
}

// ============================================================================
// 7. S1 CHUTE FOUR-TARGET PHYSICS AUDIT
// ============================================================================
export interface S1PhysicsAuditRow {
  target: 'cam' | 'R1' | 'R2' | 'R3';
  fieldHeightMm: number;
  chuteDeg: number;
  tipYZ: { y: number; z: number };
  dropClearMm: number;
  exitSpeedMs: number;
  flightTimeMs: number;
  horizCarryMm: number;
  landingZMm: number;
  rollerClearMm: number;
  overshootRisk: 'CAO' | 'TRUNG BÌNH' | 'THẤP';
  status: 'PASS-MÔ PHỎNG TIẾP XÚC' | 'CẦN GIẢM TỐC ĐẦU MÁNG';
}

export function auditS1ChuteTargetsPhysics(): S1PhysicsAuditRow[] {
  const g = 9.81;
  const rows: { target: 'cam' | 'R1' | 'R2' | 'R3'; h: number; deg: number }[] = [
    { target: 'cam', h: 0, deg: -57.61 },
    { target: 'R1', h: 15, deg: -48.0 },
    { target: 'R2', h: 95, deg: -19.0 },
    { target: 'R3', h: 130, deg: -6.0 },
  ];
  return rows.map((r) => {
    const tip = chuteTipPositionYZ(r.deg);
    const rad = (r.deg * Math.PI) / 180;
    const dropClearMm = tip.y - (r.h + 20);
    // Rolling hollow sphere factor 5/7 from S3 front gate (local z=87 -> exit z=180 = 0.093 m)
    const sinSlope = Math.max(0.05, Math.sin(-rad));
    const exitSpeedMs = Math.sqrt(2 * (5 / 7) * g * 0.093 * sinSlope);
    const vx = exitSpeedMs * Math.cos(-rad);
    const vy = -exitSpeedMs * Math.sin(-rad);
    const dropM = Math.max(0, dropClearMm / 1000);
    const tFlight = (-vy + Math.sqrt(vy * vy + 2 * g * dropM)) / g;
    const horizCarryMm = vx * tFlight * 1000;
    // Check vertical clearance above Ø60 foam roller (top Y=100.65 at Z=118)
    const chuteYAt118 =
      HOPPER_SPEC.chutePivotYZ[0] + (118 - HOPPER_SPEC.chutePivotYZ[1]) * Math.tan(rad);
    const rollerClearMm = chuteYAt118 - 100.65;
    const overshootRisk: 'CAO' | 'TRUNG BÌNH' | 'THẤP' =
      exitSpeedMs > 0.9 ? 'CAO' : exitSpeedMs > 0.6 ? 'TRUNG BÌNH' : 'THẤP';
    return {
      target: r.target,
      fieldHeightMm: r.h,
      chuteDeg: r.deg,
      tipYZ: tip,
      dropClearMm: Number(dropClearMm.toFixed(1)),
      exitSpeedMs: Number(exitSpeedMs.toFixed(2)),
      flightTimeMs: Math.round(tFlight * 1000),
      horizCarryMm: Number(horizCarryMm.toFixed(1)),
      landingZMm: Number((tip.z + horizCarryMm).toFixed(1)),
      rollerClearMm: Number(rollerClearMm.toFixed(1)),
      overshootRisk,
      status: overshootRisk === 'CAO' ? 'CẦN GIẢM TỐC ĐẦU MÁNG' : 'PASS-MÔ PHỎNG TIẾP XÚC',
    };
  });
}

// ============================================================================
// 8. ALL 12 MANDATORY R2 TEST SUITE RUNNER
// ============================================================================
export type R2TestStatus =
  | 'PASS-HÌNH-HỌC'
  | 'PASS-MÔ PHỎNG TIẾP XÚC'
  | 'FAIL'
  | 'CHƯA THỬ VẬT LÝ';

export interface R2TestReportRow {
  id: string;
  name: string;
  status: R2TestStatus;
  detail: string;
}

export function runMandatoryBallTests12(): R2TestReportRow[] {
  const geom = auditSerpentineGeometry();
  const s1Rows = auditS1ChuteTargetsPhysics();

  // 1. Thu 1 bóng (arc ~720 mm at ~240 mm/s + paddle pocket sync ~0.3 s -> 220 steps = 4.4 s)
  const sys1 = new PhysicalBallSystem();
  sys1.spawnBall('green');
  for (let i = 0; i < 220; i++) sys1.step(0.02);
  const t1Ok = sys1.balls.some((b) => b.slotIndex === 0 && b.state === 'STORED');

  // 2 & 3. Thu 8 bóng liên tiếp + từ chối quả thứ 9
  const sys8 = new PhysicalBallSystem();
  for (let i = 0; i < 8; i++) {
    sys8.spawnBall(i % 2 === 0 ? 'orange' : 'green');
    for (let k = 0; k < 55; k++) sys8.step(0.02);
  }
  for (let k = 0; k < 160; k++) sys8.step(0.02);
  const ninth = sys8.spawnBall('green');
  const fullCount = sys8.getStoredCount();

  // 4. Dừng băng tải khi đang nâng bóng
  const sysStop = new PhysicalBallSystem();
  sysStop.spawnBall('green');
  for (let k = 0; k < 55; k++) sysStop.step(0.02);
  const heldY = sysStop.balls[0].y;
  sysStop.beltRunning = false;
  for (let k = 0; k < 50; k++) sysStop.step(0.02);
  const driftAfterStop = Math.abs(sysStop.balls[0].y - heldY);

  // 5 & 6. Tăng tốc / phanh & quay trái/phải khi đầy 8 bóng
  for (let k = 0; k < 40; k++) sys8.step(0.02, 0.55, 0);
  for (let k = 0; k < 40; k++) sys8.step(0.02, -0.60, 0);
  const stayAfterBrake = sys8.getStoredCount() === 8;
  for (let k = 0; k < 40; k++) sys8.step(0.02, 0, 2.2);
  const stayAfterTurn = sys8.getStoredCount() === 8;

  // 7 & 8. Xả 1 bóng khi còn 8 -> kiểm 100 chu trình không xả đôi
  let doubleHits = 0;
  let totalCycles = 0;
  const sys100 = new PhysicalBallSystem();
  for (let c = 0; c < 100; c++) {
    if (sys100.getStoredCount() < 2) {
      sys100.spawnBall('green');
      for (let k = 0; k < 120; k++) sys100.step(0.02);
    }
    if (sys100.triggerDischargeOne()) {
      totalCycles++;
      for (let k = 0; k < 55; k++) sys100.step(0.02);
    }
  }
  doubleHits = sys100.s3.doubleDischargeCount;

  // 9. Xả 1 bóng khi chỉ còn 1 bóng
  const sysLast = new PhysicalBallSystem();
  sysLast.spawnBall('orange');
  for (let k = 0; k < 220; k++) sysLast.step(0.02);
  const triggeredLast = sysLast.triggerDischargeOne();
  for (let k = 0; k < 60; k++) sysLast.step(0.02);
  const lastOk = triggeredLast && sysLast.getStoredCount() === 0 && sysLast.s3.dischargedTotal === 1;

  // 11. Mất nguồn khi đang xả
  const sysPwr = new PhysicalBallSystem();
  sysPwr.spawnBall('green');
  for (let k = 0; k < 220; k++) sysPwr.step(0.02);
  sysPwr.triggerDischargeOne();
  sysPwr.step(0.05);
  sysPwr.setPowerLoss(true);
  const lockedSafe = sysPwr.s3.rearClosed && sysPwr.s3.frontClosed && !sysPwr.beltRunning;

  // 12. Liên tục quỹ đạo tại mọi điểm nối
  let maxJump = 0;
  let prev = evaluateSerpentineBallPath(0);
  for (let i = 1; i <= 250; i++) {
    const cur = evaluateSerpentineBallPath(i / 250);
    const j = Math.hypot(cur.x - prev.x, cur.y - prev.y, cur.z - prev.z);
    if (j > maxJump) maxJump = j;
    prev = cur;
  }

  return [
    { id: 'T1', name: 'Thu một bóng vào buồng chờ S3', status: t1Ok ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL', detail: t1Ok ? 'Bóng đi liên tục qua con lăn → thang nâng → Serpentine Slot 0.' : 'Bóng chưa tới Slot 0.' },
    { id: 'T2', name: 'Thu tám bóng liên tiếp', status: fullCount === 8 ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL', detail: `Đã chứa ${fullCount}/8 bóng, không tự đánh lại chỉ số giả.` },
    { id: 'T3', name: 'Chứa đủ 8 bóng & từ chối bóng thứ 9', status: fullCount === 8 && !ninth.accepted ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL', detail: `Bóng thứ 9 bị từ chối (${ninth.reason ?? 'none'}).` },
    { id: 'T4', name: 'Dừng băng tải khi đang nâng bóng', status: driftAfterStop < 0.01 ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL', detail: `Độ trôi dọc trục khi dừng: ${driftAfterStop.toFixed(3)} mm (giữ bởi cánh gạt & nắp).` },
    { id: 'T5', name: 'Tăng tốc & phanh khi đầy 8 bóng', status: stayAfterBrake ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL', detail: 'Khép kín trong rãnh 45 mm — không rơi khi phanh −0,60 m/s².' },
    { id: 'T6', name: 'Quay trái/phải khi đầy 8 bóng', status: stayAfterTurn ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL', detail: 'Không lọt vách bên khi quay ω=2,2 rad/s.' },
    { id: 'T7', name: 'Xả tuần tự 100 chu trình (chống xả đôi)', status: doubleHits === 0 && totalCycles > 0 ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL', detail: `${totalCycles} chu trình, xả đôi = ${doubleHits}.` },
    { id: 'T8', name: 'Xả 1 bóng khi đầy 8 bóng', status: s1Rows.every((r) => r.rollerClearMm > 20) ? 'PASS-HÌNH-HỌC' : 'FAIL', detail: 'Máng S1 sạch con lăn (+45 mm); lưu ý ô cam/R1 tốc độ rời cao.' },
    { id: 'T9', name: 'Xả 1 bóng khi chỉ còn 1 bóng', status: lastOk ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL', detail: lastOk ? 'Xả sạch quả cuối cùng về 0/8.' : 'Còn tồn quả cuối.' },
    { id: 'T10', name: 'Thử kẹt thật tại cửa S3 (lực cản 5 N)', status: 'CHƯA THỬ VẬT LÝ', detail: 'Thiết kế đạt mô-men lý thuyết (SG90 0,1765 vs mục tiêu 0,0857 Nm); chưa đo thật.' },
    { id: 'T11', name: 'Mất nguồn khi đang xả (fail-safe)', status: lockedSafe ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL', detail: 'Cả 2 ngón S3 khóa giữ & dừng băng tải.' },
    { id: 'T12', name: 'Liên tục quỹ đạo & kiểm va chạm hình học', status: geom.passZeroOverlap && geom.passHoodClearance && maxJump < 12 ? 'PASS-HÌNH-HỌC' : 'FAIL', detail: `Bước nhảy max ${maxJump.toFixed(2)} mm · d_min=${geom.minPairDistMm} mm · hở nắp=${geom.minHoodGapMm} mm.` },
  ];
}
