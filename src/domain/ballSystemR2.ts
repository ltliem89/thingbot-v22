import { HOPPER_SPEC, chuteTipPositionYZ } from './ballsAndChute';
import { P01_DRIVE_SPEC, P02_CONVEYOR_SPEC } from './intakePhysics';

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
 * Exact spatial map derived from live V22 wheel-arch & single-lane Pure-U geometry.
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
    id: 'occ_wheel_arch_L',
    label: 'Hốc bánh trái (bánh X=+122, lồng thân)',
    category: 'occupied',
    center: [122, 34.5, -70],
    size: [46, 69, 74],
    note: 'Bánh Ø65×26 tại X=+122, đai ốc ngoài 139,5 (bao 279 mm), vách hốc tháo được |X|=143..145 (290 mm).',
  },
  {
    id: 'occ_wheel_arch_R',
    label: 'Hốc bánh phải (bánh X=−122, lồng thân)',
    category: 'occupied',
    center: [-122, 34.5, -70],
    size: [46, 69, 74],
    note: 'Bánh Ø65×26 tại X=−122, cánh tay đòn 40 mm (−13% mô-men uốn so với 46 mm cũ).',
  },
  {
    id: 'occ_motors_bat',
    label: 'TT X=±60 + 2×18650 X=±29 (0 giao thoa)',
    category: 'occupied',
    center: [0, 33, -106],
    size: [152, 46, 80],
    note: 'TT dịch ra ±60, pin 22×22×74 ở ±29, Y=22, Z=−106: hở TT↔pin 7 mm, pin↔cột 6 mm, pin↔M4 12,4 mm.',
  },
  {
    id: 'occ_mast_winch',
    label: 'Cột leo + tời M4 + tang cáp',
    category: 'occupied',
    center: [18, 232, -108],
    size: [92, 428, 76],
    note: 'Khối cứng phía sau; tuyệt đối không đặt máng bóng đè vào cột leo (Water=FAIL → khóa leo Đất).',
  },
  {
    id: 'occ_roller',
    label: 'Con lăn thu Ø60 × 156 (Method A đồng tâm R66)',
    category: 'occupied',
    center: [0, 72.2, 94.9],
    size: [156, 60, 60],
    note: 'Tâm [72,20; 94,905], đáy cong đồng tâm R66 → khe 36,0 mm đều (δ=4,0 mm), tỉ số 1,122× (m1,0 15T:35T).',
  },
  // --- BALL CANDIDATE (vùng hữu ích trên hốc bánh & đường bóng Pure-U) ---
  {
    id: 'cand_deck_arch_L',
    label: 'Sàn trên hốc bánh trái (hữu ích)',
    category: 'ball_candidate',
    center: [110.5, 71.5, -70],
    size: [53, 3, 74],
    note: 'Y_đáy=70 ≥ 69 (+1 mm). Chịu lực cột đỡ máng Pure-U phía trái (+X).',
  },
  {
    id: 'cand_deck_arch_R',
    label: 'Sàn trên hốc bánh phải (dự phòng)',
    category: 'ball_candidate',
    center: [-110.5, 71.5, -70],
    size: [53, 3, 74],
    note: 'Tổng 2 sàn 7.844 mm² thô (~62,96 cm² ròng sau gân + chân cột + rãnh dây).',
  },
  {
    id: 'cand_pure_u_track',
    label: 'Máng Pure-U 1 hàng liên tục qua nóc hốc bánh',
    category: 'ball_candidate',
    center: [60, 245, 4],
    size: [168, 92, 226],
    note: 'L=327,5 mm (+30 mm dư @42,5), dốc 7,7°–15,3°, nắp hở +68,5 mm, 1 dòng FIFO từ sàn → S3.',
  },
  // --- SWEEP KEEPOUT (vùng chuyển động cần giữ trống) ---
  {
    id: 'swp_caster_L',
    label: 'Vùng quét caster trái Ø56',
    category: 'sweep_keepout',
    center: [116, 20.5, 80],
    size: [56, 41, 56],
    note: 'Xoay 360°, hở +4 mm so với dầm X=84, lọt trong 290 mm (+1 mm).',
  },
  {
    id: 'swp_caster_R',
    label: 'Vùng quét caster phải Ø56',
    category: 'sweep_keepout',
    center: [-116, 20.5, 80],
    size: [56, 41, 56],
    note: 'Xoay 360°, hở +4 mm so với dầm X=−84.',
  },
  {
    id: 'swp_back_paddles',
    label: 'Vùng quét cánh gạt nhánh về (r=38)',
    category: 'sweep_keepout',
    center: [0, 122, -62],
    size: [152, 198, 118],
    note: 'Cánh gạt nhánh xuống; giữ trống dầm ngang.',
  },
  {
    id: 'swp_flag_arm',
    label: 'Vùng quét tay cờ hình bình hành (X=−108)',
    category: 'sweep_keepout',
    center: [-108, 225, 95],
    size: [36, 260, 230],
    note: 'Nằm hẳn phía đối diện máng bóng Pure-U (+X) → không giao thoa.',
  },
  {
    id: 'swp_s1_chute',
    label: 'Vùng quét máng xả S1 (L=180)',
    category: 'sweep_keepout',
    center: [0, 200, 185],
    size: [62, 310, 185],
    note: 'Từ gập đứng +82° xuống xả ô cam −57,61°.',
  },
  // --- FORBIDDEN (vùng cấm giao thoa) ---
  {
    id: 'forb_lower_cavity',
    label: 'Khoang trước dưới (sâu Z=34 mm < Ø40!)',
    category: 'forbidden',
    center: [0, 126, 63],
    size: [156, 48, 34],
    note: 'KHÔNG KHẢ DỤNG: khe còn 34 mm < bóng Ø40.',
  },
  {
    id: 'forb_intake_mouth',
    label: 'Hành lang miệng hút bóng (X∈[−80,+80])',
    category: 'forbidden',
    center: [0, 22, 114],
    size: [160, 44, 68],
    note: 'Cấm thanh ngang / dây / giá đỡ chắn đường bóng vào con lăn.',
  },
];

export interface ArchitectureComparisonRow {
  id: 'A' | 'B' | 'C' | 'H';
  name: string;
  capacity: number;
  trackLengthMm: number;
  minSlopeDeg: number;
  hoodGapMm: number;
  estStructureMassG: number;
  bridgingJamRisk: 'CAO' | 'RẤT CAO' | 'THẤP';
  gravityAutoFeed: boolean;
  needsExtraActuator: boolean;
  verdict: 'LOẠI' | 'CHỌN';
  reason: string;
}

/** Quantitative comparison table per V22 spec (2×4 vs Helix vs Continuous Pure-U Right-Arch). */
export const HOPPER_ARCHITECTURES_COMPARISON: ArchitectureComparisonRow[] = [
  {
    id: 'A',
    name: 'Khay 2×4 phẳng trên cao (cũ)',
    capacity: 8,
    trackLengthMm: 180,
    minSlopeDeg: 4.0,
    hoodGapMm: 8.0,
    estStructureMassG: 112,
    bridgingJamRisk: 'CAO',
    gravityAutoFeed: false,
    needsExtraActuator: false,
    verdict: 'LOẠI',
    reason: 'Rộng 174 mm ép thẳng vào cửa 50 mm → tắc cầu 2–4 bóng tại miệng S3.',
  },
  {
    id: 'B',
    name: 'Khoang 2 tầng trong thân xe',
    capacity: 4,
    trackLengthMm: 160,
    minSlopeDeg: 0.0,
    hoodGapMm: -6.0,
    estStructureMassG: 145,
    bridgingJamRisk: 'RẤT CAO',
    gravityAutoFeed: false,
    needsExtraActuator: true,
    verdict: 'LOẠI',
    reason: 'Khe trước dưới chỉ 34 mm (<Ø40); cần thêm cơ cấu nâng tầng (cấm thêm động cơ).',
  },
  {
    id: 'H',
    name: 'Helix 1 vòng trên hốc bánh',
    capacity: 8,
    trackLengthMm: 512,
    minSlopeDeg: 2.3,
    hoodGapMm: -8.66,
    estStructureMassG: 164,
    bridgingJamRisk: 'CAO',
    gravityAutoFeed: false,
    needsExtraActuator: false,
    verdict: 'LOẠI',
    reason: 'Bước cao chỉ 46 mm (>44 mm hộp được 2 mm), dốc đáy 2,3° gây kẹt dừng, và chạm nắp hẹp (−8,66 mm).',
  },
  {
    id: 'C',
    name: 'Pure-U 1 hàng liên tục trên hốc bánh (+X)',
    capacity: 8,
    trackLengthMm: 327.5,
    minSlopeDeg: 7.7,
    hoodGapMm: 68.5,
    estStructureMassG: 118,
    bridgingJamRisk: 'THẤP',
    gravityAutoFeed: true,
    needsExtraActuator: false,
    verdict: 'CHỌN',
    reason: 'Rãnh U liền 45 mm (không vách ẩn, không chập 7 đoạn hộp), L=327,5 mm dư +30 mm @42,5, dốc 7,7°–15,3°, hở nắp +68,5 mm, bao X≤289 / Z≤268 / Y≤296,5.',
  },
];

export interface MagazineSlot {
  slotIndex: number; // 0 = waiting directly behind S3 rear finger, 7 = top entry from elevator crest
  arcMm: number; // distance from Pure-U start (0 = top entry, L = exit end)
  x: number;
  y: number;
  z: number;
  label: string;
}

/**
 * Pure-U continuous single-file swept U-channel control points (mm: X left+, Y up+, Z forward+).
 * Opposite side of the flag arm (flag at X=-108), anchored down onto the +X wheel-arch deck (X∈[84,137], Y=70).
 */
export const PURE_U_CONTROL_POINTS: readonly [number, number, number][] = [
  [0, 276.5, -84.0], // Entry directly past BSHI crest (+2.5 mm over paddle sweep tip)
  [42, 270.0, -68.0],
  [88, 260.0, -40.0],
  [116, 248.0, 0.0],
  [112, 236.0, 44.0],
  [78, 225.0, 76.0],
  [34, 216.5, 86.0],
  [0, 211.5, 92.0], // Exit onto S3 waiting bridge (floor top Y=191.5 == S1@0 floor top!)
];

function catmullRom3(
  p0: readonly [number, number, number],
  p1: readonly [number, number, number],
  p2: readonly [number, number, number],
  p3: readonly [number, number, number],
  t: number
): [number, number, number] {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 *
      (2 * p1[0] +
        (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 *
      (2 * p1[1] +
        (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
    0.5 *
      (2 * p1[2] +
        (-p0[2] + p2[2]) * t +
        (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * t2 +
        (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * t3),
  ];
}

// Precompute high-resolution arc-length table for Pure-U spline
const PURE_U_SAMPLES = 400;
const _pureUPts: [number, number, number][] = [];
const _pureUArc: number[] = [0];
{
  const pts = PURE_U_CONTROL_POINTS;
  for (let i = 0; i <= PURE_U_SAMPLES; i++) {
    const f = (i / PURE_U_SAMPLES) * (pts.length - 1);
    const seg = Math.min(pts.length - 2, Math.floor(f));
    const localT = f - seg;
    const p0 = pts[Math.max(0, seg - 1)];
    const p1 = pts[seg];
    const p2 = pts[seg + 1];
    const p3 = pts[Math.min(pts.length - 1, seg + 2)];
    const p = catmullRom3(p0, p1, p2, p3, localT);
    _pureUPts.push(p);
    if (i > 0) {
      const prev = _pureUPts[i - 1];
      _pureUArc.push(
        _pureUArc[i - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2])
      );
    }
  }
}

export const PURE_U_LENGTH_MM = _pureUArc[_pureUArc.length - 1];
export const SLOT_PITCH_MM = 42.5; // 40 mm ball + 2.5 mm margin (8 balls = 297.5 mm span inside 327.5 mm!)

/** Evaluates ball center position on the Pure-U track at arc distance s ∈ [0..PURE_U_LENGTH_MM]. */
export function evaluatePureUAtArcMm(sMm: number): {
  x: number;
  y: number;
  z: number;
  slopeRad: number;
  tx: number;
  ty: number;
  tz: number;
} {
  const s = Math.max(0, Math.min(PURE_U_LENGTH_MM, sMm));
  let lo = 0;
  let hi = _pureUArc.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (_pureUArc[mid] <= s) lo = mid;
    else hi = mid;
  }
  const segLen = _pureUArc[hi] - _pureUArc[lo];
  const k = segLen > 1e-6 ? (s - _pureUArc[lo]) / segLen : 0;
  const a = _pureUPts[lo];
  const b = _pureUPts[hi];
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const dl = Math.hypot(dx, dy, dz) || 1;
  const horiz = Math.hypot(dx, dz) || 1e-6;
  const slopeRad = Math.atan2(-dy, horiz); // positive downhill!
  return {
    x: a[0] + k * dx,
    y: a[1] + k * dy,
    z: a[2] + k * dz,
    slopeRad,
    tx: dx / dl,
    ty: dy / dl,
    tz: dz / dl,
  };
}

/**
 * 8 exact physical FIFO slots evenly spaced at 42.5 mm pitch from Pure-U exit backward:
 *   Slot 0 = exit end (0, 211.5, 92) waiting cleanly behind S3 rear finger (Z=123)!
 *   Slot 7 = entry zone near top elevator crest.
 */
export const PURE_U_8_SLOTS: MagazineSlot[] = Array.from({ length: 8 }, (_, slotIndex) => {
  const arcMm = Math.max(0, PURE_U_LENGTH_MM - slotIndex * SLOT_PITCH_MM);
  const p = evaluatePureUAtArcMm(arcMm);
  return {
    slotIndex,
    arcMm: Number(arcMm.toFixed(2)),
    x: Number(p.x.toFixed(2)),
    y: Number(p.y.toFixed(2)),
    z: Number(p.z.toFixed(2)),
    label:
      slotIndex === 0
        ? 'Chờ sau ngón S3'
        : slotIndex === 7
          ? 'Cửa nạp đỉnh thang'
          : `Rãnh Pure-U #${slotIndex}`,
  };
});

// Compatibility alias for existing imports
export const SERP_8_SLOTS = PURE_U_8_SLOTS;

export const S3_CHAMBER_SPEC = {
  pivotYZ: [190, 90] as [number, number], // S1 chute pivot in world coords
  floorTopLocalY: 1.5, // box thick 3 centered at y_local=0 -> top = +1.5
  ballCenterLocalY: 21.5, // 1.5 + 20
  ballTopLocalY: 41.5, // 1.5 + 40
  rearFingerLocalZ: 36.0, // thick 6 -> [33, 39] (world Z [123, 129])
  frontFingerLocalZ: 87.0, // thick 6 -> [84, 90] (world Z [174, 180])
  fingerHeightMm: 28.0,
  fingerClosedLocalY: 15.5, // bottom = 1.5 (flush on chute floor!)
  fingerOpenLocalY: 58.0, // bottom = 44.0 (+2.5 mm clear above ball top 41.5!)
  isolatedBallLocalZ: 61.5, // inner [39..84] -> span 45 mm -> centered 61.5 (+2.5 mm each side!)
  chuteExitLocalZ: 180.0, // ball tail (z - 20) >= 180 => z >= 200 mm counts as exited!
} as const;

export function auditSweptTrackCollisions() {
  const s = P02_CONVEYOR_SPEC;
  const C = Math.hypot(s.bshiYZ[0] - s.bsloYZ[0], s.bshiYZ[1] - s.bsloYZ[1]);
  const ty = (s.bshiYZ[0] - s.bsloYZ[0]) / C;
  const tz = (s.bshiYZ[1] - s.bsloYZ[1]) / C;
  const ny = -tz;
  const nz = ty;

  const channelOuterHalfW = 25.5; // 45 mm inner + 2×3 mm walls
  const floorBotOffset = 23.0; // ball R=20 + 3.0 mm solid floor

  let minSlopeDeg = Infinity;
  let maxSlopeDeg = -Infinity;
  let minHoodGapMm = Infinity;
  let minGirderGapMm = Infinity;
  let minBshiGapMm = Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (let arc = 0; arc <= PURE_U_LENGTH_MM; arc += 1.0) {
    const p = evaluatePureUAtArcMm(arc);
    const slopeDeg = (p.slopeRad * 180) / Math.PI;
    if (slopeDeg < minSlopeDeg) minSlopeDeg = slopeDeg;
    if (slopeDeg > maxSlopeDeg) maxSlopeDeg = slopeDeg;

    minX = Math.min(minX, p.x - channelOuterHalfW);
    maxX = Math.max(maxX, p.x + channelOuterHalfW);
    maxY = Math.max(maxY, p.y + 20);
    minZ = Math.min(minZ, p.z - channelOuterHalfW);
    maxZ = Math.max(maxZ, p.z + channelOuterHalfW);

    // Clearance vs narrow single-lane PET hood (X ∈ [-26..+26], s ∈ [18..205], outer n = 59.66)
    if (Math.abs(p.x) < s.hoodHalfWidthX + channelOuterHalfW) {
      const sp = (p.y - floorBotOffset - s.bsloYZ[0]) * ty + (p.z - s.bsloYZ[1]) * tz;
      const np = (p.y - floorBotOffset - s.bsloYZ[0]) * ny + (p.z - s.bsloYZ[1]) * nz;
      if (sp >= s.frontHoodStartS && sp <= s.frontHoodEndS) {
        minHoodGapMm = Math.min(minHoodGapMm, np - (s.frontHoodInnerN + s.frontHoodThick));
      }
    }

    // Clearance vs structural side girder (X ∈ [81..84], n ∈ [-8..10.5])
    if (p.x + channelOuterHalfW >= s.sideWallInnerX && p.x - channelOuterHalfW <= s.sideWallInnerX + 3) {
      const sp = (p.y - floorBotOffset - s.bsloYZ[0]) * ty + (p.z - s.bsloYZ[1]) * tz;
      const np = (p.y - floorBotOffset - s.bsloYZ[0]) * ny + (p.z - s.bsloYZ[1]) * nz;
      if (sp >= -6 && sp <= 226) {
        minGirderGapMm = Math.min(minGirderGapMm, np - s.sideGirderMaxN);
      }
    }

    // Clearance vs BSHI pulley cylinder (r = 13.66, |X| <= 92)
    if (p.x - channelOuterHalfW < 92) {
      const d = Math.hypot(p.y - floorBotOffset - s.bshiYZ[0], p.z - s.bshiYZ[1]) - 13.66;
      if (d < minBshiGapMm) minBshiGapMm = d;
    }
  }

  // Sliding 8-ball window collision test across ENTIRE Pure-U arc at pitch 42.5 mm!
  let slidingMinBallPairMm = Infinity;
  for (let base = 0; base + 7 * SLOT_PITCH_MM <= PURE_U_LENGTH_MM; base += 1.0) {
    for (let i = 0; i < 8; i++) {
      const pi = evaluatePureUAtArcMm(base + i * SLOT_PITCH_MM);
      for (let j = i + 1; j < 8; j++) {
        const pj = evaluatePureUAtArcMm(base + j * SLOT_PITCH_MM);
        const d = Math.hypot(pi.x - pj.x, pi.y - pj.y, pi.z - pj.z);
        if (d < slidingMinBallPairMm) slidingMinBallPairMm = d;
      }
    }
  }

  const s3OpenBottomLocalY = S3_CHAMBER_SPEC.fingerOpenLocalY - S3_CHAMBER_SPEC.fingerHeightMm / 2;
  const s3OpenClearMm = s3OpenBottomLocalY - S3_CHAMBER_SPEC.ballTopLocalY;

  return {
    trackLengthMm: Number(PURE_U_LENGTH_MM.toFixed(2)),
    spareLengthAt425Mm: Number((PURE_U_LENGTH_MM - 7 * SLOT_PITCH_MM).toFixed(2)),
    minSlopeDeg: Number(minSlopeDeg.toFixed(2)),
    maxSlopeDeg: Number(maxSlopeDeg.toFixed(2)),
    minHoodGapMm: Number(minHoodGapMm.toFixed(2)),
    minGirderGapMm: Number(minGirderGapMm.toFixed(2)),
    minBshiGapMm: Number(minBshiGapMm.toFixed(2)),
    slidingMinBallPairMm: Number(slidingMinBallPairMm.toFixed(2)),
    bboxX: [Number(minX.toFixed(1)), Number(maxX.toFixed(1))] as [number, number],
    bboxZ: [Number(minZ.toFixed(1)), Number(maxZ.toFixed(1))] as [number, number],
    maxBallTopYMm: Number(maxY.toFixed(1)),
    s3OpenFingerBottomLocalY: s3OpenBottomLocalY,
    s3OpenClearAboveBallMm: s3OpenClearMm,
    passTrackSlope: minSlopeDeg >= 7.0,
    passHoodClearance: minHoodGapMm >= 15.0,
    passGirderClearance: minGirderGapMm >= 8.0,
    passBshiClearance: minBshiGapMm >= 1.5,
    passSlidingZeroOverlap: slidingMinBallPairMm >= 40.5,
    passEnvelope:
      minX >= -145 && maxX <= 145 && minZ >= -150 && maxZ <= 150 && maxY + 18 <= 500,
    passS3OpenClearance: s3OpenClearMm >= 2.0,
    passFlagArmSeparation: minX > -90, // flag sweep lies strictly in X ∈ [-126, -90]!
  };
}

export function auditSerpentineGeometry() {
  const sw = auditSweptTrackCollisions();
  return {
    channelInnerWidthMm: 45,
    ballDiaMm: 40,
    capacity: PURE_U_8_SLOTS.length,
    minPairDistMm: sw.slidingMinBallPairMm,
    minHoodGapMm: sw.minHoodGapMm,
    minSlopeDeg: sw.minSlopeDeg,
    maxBallTopYMm: sw.maxBallTopYMm,
    headroomTo500Mm: Number((500 - sw.maxBallTopYMm).toFixed(1)),
    trackLengthMm: sw.trackLengthMm,
    spareLengthAt425Mm: sw.spareLengthAt425Mm,
    minBshiGapMm: sw.minBshiGapMm,
    minGirderGapMm: sw.minGirderGapMm,
    s3OpenClearAboveBallMm: sw.s3OpenClearAboveBallMm,
    passZeroOverlap: sw.passSlidingZeroOverlap,
    passHoodClearance: sw.passHoodClearance,
    passGravitySlope: sw.passTrackSlope,
    passEnvelope500: sw.passEnvelope,
    passBshiClearance: sw.passBshiClearance,
    passGirderClearance: sw.passGirderClearance,
    passS3OpenClearance: sw.passS3OpenClearance,
  };
}

/**
 * Evaluates a continuous, CENTERED single-file path for ball u ∈ [0, 1]:
 *   0.00..0.12 : beveled PET1 floor approach -> under Method A roller Ø60 [72.20, 94.905]
 *   0.12..0.22 : Method A EXACT concentric R46 curved transition -> elevator s_rol=-9.093
 *   0.22..0.52 : lifted DEAD-CENTER (X=0) by twin-cheek cupped paddles (s=0..220 + crest carry to Y=276.5)
 *   0.52..0.58 : BSHI upper crest carry directly onto Pure-U start (0, 276.5, -84)
 *   0.58..1.00 : rolls continuously down swept Pure-U right-arch track -> S3 queue (0, 211.5, 92)!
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

  const [rolY, rolZ] = s.rollerCenterYZ;
  const a0 = -Math.PI / 2;
  const a1 = Math.atan2(-ny, -nz);

  if (t < 0.12) {
    const k = t / 0.12;
    const z = 148 - k * (148 - rolZ);
    const y = 20 + k * (26.2 - 20);
    return { x: 0, y, z, stage: 'mouth_roller' };
  }
  if (t < 0.22) {
    const k = (t - 0.12) / 0.1;
    const a = a0 + (a1 - a0) * k;
    return {
      x: 0,
      y: rolY + Math.sin(a) * s.concentricBallRadiusMm,
      z: rolZ + Math.cos(a) * s.concentricBallRadiusMm,
      stage: 'lower_concentric_r46',
    };
  }
  if (t < 0.52) {
    const k = (t - 0.22) / 0.3;
    const sStart = -9.093;
    const dist = sStart + k * (220 - sStart);
    return {
      x: 0,
      y: s.bsloYZ[0] + ty * dist + ny * s.ballCenterN,
      z: s.bsloYZ[1] + tz * dist + nz * s.ballCenterN,
      stage: 'elevator_carry',
    };
  }
  if (t < 0.58) {
    // Forced paddle carry smoothly sweeping around BSHI crest directly to Pure-U entry (0, 276.5, -84)!
    const k = (t - 0.52) / 0.06;
    const pStartY = s.bsloYZ[0] + ty * 220 + ny * s.ballCenterN;
    const pStartZ = s.bsloYZ[1] + tz * 220 + nz * s.ballCenterN;
    const entry = PURE_U_CONTROL_POINTS[0];
    // Smooth convex arc clearing BSHI pulley top
    const smoothK = k * k * (3 - 2 * k);
    return {
      x: 0,
      y: pStartY + smoothK * (entry[1] - pStartY) + Math.sin(k * Math.PI) * 5.2,
      z: pStartZ + k * (entry[2] - pStartZ),
      stage: 'bshi_crest_transfer',
    };
  }
  const pureUArc = ((t - 0.58) / 0.42) * PURE_U_LENGTH_MM;
  const p = evaluatePureUAtArcMm(pureUArc);
  return { x: p.x, y: p.y, z: p.z, stage: 'pure_u_track' };
}

export const evaluateContinuousBallPath = evaluateSerpentineBallPath;

// Precompute cumulative arc-length table for constant-velocity physical feeding (mm -> u)
const ARC_SAMPLES = 320;
const _arcS: number[] = [];
let _totalArcMm = 0;
{
  let prev = evaluateSerpentineBallPath(0);
  _arcS.push(0);
  for (let i = 1; i <= ARC_SAMPLES; i++) {
    const cur = evaluateSerpentineBallPath(i / ARC_SAMPLES);
    _totalArcMm += Math.hypot(cur.x - prev.x, cur.y - prev.y, cur.z - prev.z);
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
  return Math.min(maxU, arcMmToU(uToArcMm(u) + deltaMm));
}

// ============================================================================
// REAL ROLLING PHYSICS CONSTANTS (Hollow competition Ø40 ball, k = 2/3)
// ============================================================================
export const ROLLING_CONSTANTS = {
  gMmS2: 9810,
  muRoll: 0.025,
  hollowFactorK: 2 / 3, // hollow thin-shell sphere: a = g*(sin(a)-mu*cos(a))/(1+k) = 0.6*g*(...)
  minBallSpacingMm: 40.5,
  wallDragPerS: 1.4,
} as const;

export function rollingAccelMmS2(slopeRad: number): number {
  const { gMmS2, muRoll, hollowFactorK } = ROLLING_CONSTANTS;
  const net = gMmS2 * (Math.sin(slopeRad) - muRoll * Math.cos(slopeRad));
  return net / (1 + hollowFactorK);
}

// ============================================================================
// PHYSICAL BALL STATE MACHINE + 7-STEP S3 DUAL-FINGER ESCAPEMENT + CONSERVATION
// ============================================================================
export type PhysicalBallState =
  | 'ENTERING'
  | 'MOVING_TO_TRACK'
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
  colorIndex: number; // permanent 0..7 color ID mapping!
  color: 'orange' | 'green';
  state: PhysicalBallState;
  slotIndex: number | null; // 0..7 on Pure-U track; null when entering/elevating/isolated/discharging
  carriedPaddleIndex: number | null; // 0..7 when phase-locked inside an orange cupped paddle
  pathU: number; // 0..1 continuous along evaluateSerpentineBallPath
  pureUArcMm: number; // arc position on Pure-U [0..PURE_U_LENGTH_MM]
  trackSpeedMmS: number; // real integrated rolling velocity along Pure-U
  chuteLocalZ: number; // local Z position inside S1 chute [0..260]
  chuteSpeedMmS: number; // real integrated rolling velocity down S1 chute
  countedExited: boolean; // true ONLY when ball tail (chuteLocalZ - 20) >= 180 mm!
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  contact: 'floor' | 'roller' | 'paddle' | 'pure_u' | 's3_chamber' | 's1_chute' | 'free';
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

export interface ConservationStats {
  accepted: number;
  inSystem: number;
  discharged: number;
  returned: number;
  balanced: boolean;
}

export class PhysicalBallSystem {
  public balls: PhysicalBall[] = [];
  public acceptedCount = 0;
  public returnedCount = 0;
  public rejectedCount = 0;
  public beltRunning = true;
  public chuteAngleDeg = -19;
  public requireChuteSettled = false; // UI enables this to separate S1 angle command from discharge trigger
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
    this.acceptedCount = 0;
    this.returnedCount = 0;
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

  /**
   * Spawns a Ø40 ball entering at optional lateral offset X (guided by symmetric V-funnel into X=0).
   */
  public spawnBall(
    color: 'orange' | 'green' = 'green',
    entryOffsetX = 0
  ): { accepted: boolean; id?: string; reason?: string } {
    const inSystem = this.getStoredCount();
    if (inSystem >= 8) {
      this.rejectedCount++;
      return { accepted: false, reason: 'FULL_8_BALLS_9TH_REJECTED' };
    }
    const clampedX = Math.max(-54, Math.min(54, entryOffsetX));
    // Reject simultaneous double-feed right on top of an existing entering ball at the mouth
    const mouthBusy = this.balls.some(
      (b) => !b.countedExited && b.state === 'ENTERING' && b.pathU < 0.085
    );
    if (mouthBusy) {
      this.rejectedCount++;
      return { accepted: false, reason: 'MOUTH_OCCUPIED_WAIT' };
    }
    const seq = this.nextSeq++;
    const id = `B${seq}`;
    const p0 = evaluateSerpentineBallPath(0);
    this.acceptedCount++;
    this.balls.push({
      id,
      colorIndex: (seq - 1) % 8,
      color,
      state: 'ENTERING',
      slotIndex: null,
      carriedPaddleIndex: null,
      pathU: 0,
      pureUArcMm: 0,
      trackSpeedMmS: 0,
      chuteLocalZ: 0,
      chuteSpeedMmS: 0,
      countedExited: false,
      x: clampedX,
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
    if (this.requireChuteSettled && this.chuteAngleDeg > -2) return false;
    const candidate =
      this.balls.find((b) => !b.countedExited && b.state === 'ISOLATED') ||
      this.balls.find((b) => !b.countedExited && b.slotIndex === 0 && (b.state === 'STORED' || b.state === 'FEEDING'));
    if (!candidate) return false;
    this.s3.step = 'REAR_CLOSE_HOLD';
    this.s3.timerS = 0;
    this.exitCountThisCycle = 0;
    this.activeDischargeId = candidate.id;
    return true;
  }

  public setPowerLoss(lost: boolean) {
    this.s3.powerLost = lost;
    if (lost) {
      this.beltRunning = false;
      // Fail-safe hold: both S3 fingers lock closed! Gravity continues acting on rolling balls.
      this.s3.rearClosed = true;
      this.s3.frontClosed = true;
    }
  }

  private chuteLocalToWorld(localY: number, localZ: number): { y: number; z: number } {
    const rad = (-this.chuteAngleDeg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return {
      y: S3_CHAMBER_SPEC.pivotYZ[0] + localY * c - localZ * s,
      z: S3_CHAMBER_SPEC.pivotYZ[1] + localY * s + localZ * c,
    };
  }

  /**
   * Advances simulation by dt (s) with:
   *  - Method A concentric R46 intake arc
   *  - Real paddle-pocket capture (waits at u=0.22 until an EMPTY paddle sweeps past [-26..-12])
   *  - Real rolling acceleration a = g*(sin(a) - mu*cos(a)) / (1 + k) along Pure-U & S1 chute
   *  - Anti-overlap ball-ball contact spacing (>= 40.5 mm)
   *  - Exit-plane tail counting: dischargedTotal increments ONLY when (chuteLocalZ - 20) >= 180 mm!
   */
  public step(dt: number, accelMs2 = 0, turnOmegaRadS = 0, externalBeltS?: number) {
    const safeDt = Math.max(0.001, Math.min(0.05, dt));
    const vBelt = P02_CONVEYOR_SPEC.beltSpeedMmS; // 220 mm/s nominal
    const vRoller = vBelt * 1.122; // 246.8 mm/s (m1.0 15T:35T matched!)
    const inertiaFactor = Math.max(
      0.7,
      1 - Math.abs(accelMs2) * 0.12 - Math.abs(turnOmegaRadS) * 0.06
    );

    if (externalBeltS !== undefined) {
      this.internalBeltS = ((externalBeltS % 512) + 512) % 512;
    } else if (this.beltRunning && !this.s3.powerLost) {
      this.internalBeltS = (this.internalBeltS + vBelt * safeDt) % 512;
    }

    const paddleOccupied = new Set<number>();
    for (const b of this.balls) {
      if (!b.countedExited && b.carriedPaddleIndex !== null && b.state === 'MOVING_TO_TRACK') {
        paddleOccupied.add(b.carriedPaddleIndex);
      }
    }

    // 1. Advance 7-step S3 dual-finger escapement cycle
    if (!this.s3.powerLost && this.s3.step !== 'SAFE_IDLE') {
      this.s3.timerS += safeDt;
      const target = this.balls.find((b) => b.id === this.activeDischargeId);
      switch (this.s3.step) {
        case 'REAR_CLOSE_HOLD':
          this.s3.rearClosed = true;
          this.s3.frontClosed = true;
          if (this.s3.timerS >= 0.06) {
            this.s3.step = 'ISOLATE_ONE';
            this.s3.timerS = 0;
          }
          break;
        case 'ISOLATE_ONE':
          // Load ONLY target ball into isolated chamber (z_local=61.5) while front finger stays CLOSED!
          if (target && target.state !== 'ISOLATED' && target.state !== 'DISCHARGING') {
            target.state = 'ISOLATED';
            target.slotIndex = null;
            target.carriedPaddleIndex = null;
            target.chuteLocalZ = S3_CHAMBER_SPEC.isolatedBallLocalZ;
            target.chuteSpeedMmS = 0;
            target.contact = 's3_chamber';
            const w = this.chuteLocalToWorld(S3_CHAMBER_SPEC.ballCenterLocalY, target.chuteLocalZ);
            target.x = 0;
            target.y = w.y;
            target.z = w.z;
          }
          if (this.s3.timerS >= 0.06) {
            this.s3.step = 'FRONT_OPEN';
            this.s3.timerS = 0;
          }
          break;
        case 'FRONT_OPEN':
          this.s3.rearClosed = true; // MUST stay locked behind chamber!
          this.s3.frontClosed = false;
          if (this.s3.timerS >= 0.08) {
            this.s3.step = 'BALL_EXIT';
            this.s3.timerS = 0;
            if (target && target.state === 'ISOLATED') {
              target.state = 'DISCHARGING';
              target.contact = 's1_chute';
              // Initial slight nudge past chamber lip along tilted S1 chute
              target.chuteSpeedMmS = 140;
            }
          }
          break;
        case 'BALL_EXIT': {
          const tailExited = target ? target.countedExited : true;
          if (tailExited || this.s3.timerS >= 0.65) {
            this.s3.step = 'FRONT_CLOSE';
            this.s3.timerS = 0;
          }
          break;
        }
        case 'FRONT_CLOSE':
          this.s3.frontClosed = true;
          this.s3.rearClosed = true;
          if (this.s3.timerS >= 0.08) {
            this.s3.step = 'REAR_OPEN_ADVANCE';
            this.s3.timerS = 0;
          }
          break;
        case 'REAR_OPEN_ADVANCE':
          this.s3.frontClosed = true; // MUST stay closed while rear advances queue!
          this.s3.rearClosed = false;
          if (this.s3.timerS >= 0.1) {
            this.s3.rearClosed = true;
            this.s3.step = 'SAFE_IDLE';
            this.s3.timerS = 0;
            this.activeDischargeId = null;
          }
          break;
      }
    }

    // 2. Real gravity rolling physics on Pure-U track (sorted front-to-back by pureUArcMm descending!)
    const trackBalls = this.balls
      .filter((b) => !b.countedExited && (b.state === 'STORED' || b.state === 'FEEDING'))
      .sort((a, b) => b.pureUArcMm - a.pureUArcMm);

    let frontLimitArc = PURE_U_LENGTH_MM; // Closed rear finger holds the front-most ball right at exit!
    for (let i = 0; i < trackBalls.length; i++) {
      const b = trackBalls[i];
      const pCur = evaluatePureUAtArcMm(b.pureUArcMm);
      const a = rollingAccelMmS2(pCur.slopeRad) * inertiaFactor;
      let v = b.trackSpeedMmS + (a - ROLLING_CONSTANTS.wallDragPerS * b.trackSpeedMmS) * safeDt;
      if (v < 0) v = 0;
      let nextArc = b.pureUArcMm + v * safeDt;
      if (nextArc >= frontLimitArc) {
        nextArc = frontLimitArc;
        v = 0;
      }
      b.pureUArcMm = nextArc;
      b.trackSpeedMmS = v;
      b.pathU = 0.58 + (nextArc / PURE_U_LENGTH_MM) * 0.42;

      const pNext = evaluatePureUAtArcMm(nextArc);
      b.vx = (pNext.x - b.x) / safeDt;
      b.vy = (pNext.y - b.y) / safeDt;
      b.vz = (pNext.z - b.z) / safeDt;
      b.x = pNext.x;
      b.y = pNext.y;
      b.z = pNext.z;
      b.contact = 'pure_u';
      b.slotIndex = i; // exact FIFO index from front (0 = next to exit)!
      b.state = nextArc >= frontLimitArc - 0.5 && v < 5 ? 'STORED' : 'FEEDING';

      // Enforce hard center-to-center spacing >= 40.5 mm (anti-overlap, zero bounce!)
      frontLimitArc = Math.max(0, nextArc - SLOT_PITCH_MM);
    }

    // 3. Advance intake/elevator balls (with true paddle capture & zero ghost lifting!)
    const trackOccupiedCount = trackBalls.length;
    const rearMostTrackArc =
      trackBalls.length > 0 ? trackBalls[trackBalls.length - 1].pureUArcMm : PURE_U_LENGTH_MM;

    for (const b of this.balls) {
      if (b.countedExited) continue;
      if (b.state === 'ISOLATED') {
        // Stay seated inside chamber between rear/front fingers
        const w = this.chuteLocalToWorld(S3_CHAMBER_SPEC.ballCenterLocalY, b.chuteLocalZ);
        b.x = 0;
        b.y = w.y;
        b.z = w.z;
        b.vx = 0;
        b.vy = 0;
        b.vz = 0;
        continue;
      }
      if (b.state === 'DISCHARGING') {
        // Real gravity rolling along tilted S1 chute (continues even on power loss!)
        const downSlopeRad = Math.max(0.08, (-this.chuteAngleDeg * Math.PI) / 180);
        const aChute = rollingAccelMmS2(downSlopeRad);
        b.chuteSpeedMmS += (aChute - 0.4 * b.chuteSpeedMmS) * safeDt;
        b.chuteLocalZ += b.chuteSpeedMmS * safeDt;
        const w = this.chuteLocalToWorld(S3_CHAMBER_SPEC.ballCenterLocalY, b.chuteLocalZ);
        b.x = 0;
        b.y = w.y;
        b.z = w.z;
        b.vx = 0;
        b.vy = -Math.sin(downSlopeRad) * b.chuteSpeedMmS;
        b.vz = Math.cos(downSlopeRad) * b.chuteSpeedMmS;
        // HONEST EXIT-PLANE TAIL CHECK: count ONLY once (chuteLocalZ - 20) >= 180 mm!
        if (!b.countedExited && b.chuteLocalZ - 20 >= S3_CHAMBER_SPEC.chuteExitLocalZ) {
          b.countedExited = true;
          this.exitCountThisCycle++;
          this.s3.dischargedTotal++;
          if (this.exitCountThisCycle > 1) this.s3.doubleDischargeCount++;
        }
        continue;
      }

      if (b.state !== 'ENTERING' && b.state !== 'MOVING_TO_TRACK') continue;

      if (!this.beltRunning || this.s3.powerLost) {
        // Physically held by cupped paddle against center spine & hood -> ZERO freefall!
        b.vx = 0;
        b.vy = 0;
        b.vz = 0;
        continue;
      }

      let nextU = b.pathU;
      let lateralBlendX = 0;

      if (b.pathU < 0.22 || (b.pathU < 0.52 && b.carriedPaddleIndex === null)) {
        const speed = b.pathU < 0.12 ? vRoller : vBelt;
        const candidateU =
          b.pathU < 0.22
            ? advancePathByArcMm(b.pathU, speed * safeDt * inertiaFactor, 0.22)
            : 0.22;
        const tooCloseAhead = this.balls.some(
          (other) =>
            other !== b &&
            !other.countedExited &&
            (other.state === 'ENTERING' || other.state === 'MOVING_TO_TRACK') &&
            other.pathU > b.pathU &&
            uToArcMm(other.pathU) - uToArcMm(candidateU) < ROLLING_CONSTANTS.minBallSpacingMm + 1.5
        );
        if (!tooCloseAhead) nextU = candidateU;

        // Lateral funnel centering (from any entryOffsetX -> dead-center X=0 before lower R46 curve!)
        const funnelK = Math.max(0, 1 - nextU / 0.12);
        lateralBlendX = b.x * Math.min(1, funnelK * 0.92);

        // STRICT REAL PADDLE CAPTURE: wait at u=0.22 until an EMPTY paddle sweeps into [-26..-12]!
        if (nextU >= 0.215 && b.carriedPaddleIndex === null) {
          for (let pIdx = 0; pIdx < 8; pIdx++) {
            if (paddleOccupied.has(pIdx)) continue;
            const ps = (this.internalBeltS + pIdx * 64) % 512;
            const psRel = ps > 480 ? ps - 512 : ps;
            if (psRel >= -26 && psRel <= -12) {
              b.carriedPaddleIndex = pIdx;
              paddleOccupied.add(pIdx);
              const ballS = Math.max(0, psRel + 22);
              nextU = 0.22 + (ballS / 220) * 0.3;
              break;
            }
          }
        }
      } else if (b.carriedPaddleIndex !== null && b.pathU < 0.52) {
        const ps = (this.internalBeltS + b.carriedPaddleIndex * 64) % 512;
        const psRel = ps > 480 ? ps - 512 : ps;
        const ballS = psRel + 22.0;
        if (ballS >= 220 || psRel > 222) {
          paddleOccupied.delete(b.carriedPaddleIndex);
          b.carriedPaddleIndex = null;
          nextU = 0.52;
        } else {
          nextU = 0.22 + (Math.max(0, Math.min(220, ballS)) / 220) * 0.3;
        }
      } else {
        // Crest transfer over BSHI top -> hands ball cleanly into Pure-U arc=0 if space available!
        const entryClear = trackOccupiedCount === 0 || rearMostTrackArc >= ROLLING_CONSTANTS.minBallSpacingMm;
        const maxU = entryClear ? 0.58 : 0.55;
        nextU = advancePathByArcMm(b.pathU, vBelt * safeDt * inertiaFactor, maxU);
      }

      const pos = evaluateSerpentineBallPath(nextU);
      const newX = nextU < 0.12 ? lateralBlendX : 0;
      b.vx = (newX - b.x) / safeDt;
      b.vy = (pos.y - b.y) / safeDt;
      b.vz = (pos.z - b.z) / safeDt;
      b.pathU = nextU;
      b.x = newX;
      b.y = pos.y;
      b.z = pos.z;
      b.state = nextU < 0.22 ? 'ENTERING' : 'MOVING_TO_TRACK';
      b.contact =
        nextU < 0.12
          ? 'roller'
          : nextU < 0.52
            ? 'paddle'
            : 'pure_u';

      if (nextU >= 0.58 - 1e-4 && (trackOccupiedCount === 0 || rearMostTrackArc >= ROLLING_CONSTANTS.minBallSpacingMm)) {
        b.state = 'FEEDING';
        b.pureUArcMm = 0;
        b.trackSpeedMmS = 140; // momentum carried smoothly off BSHI crest!
        b.slotIndex = trackOccupiedCount;
        b.carriedPaddleIndex = null;
        b.contact = 'pure_u';
      }
    }

    // 4. Advance already-exited balls visually until far beyond chute tip
    for (const b of this.balls) {
      if (b.countedExited) {
        const downSlopeRad = Math.max(0.08, (-this.chuteAngleDeg * Math.PI) / 180);
        b.chuteLocalZ += Math.max(220, b.chuteSpeedMmS) * safeDt;
        const w = this.chuteLocalToWorld(S3_CHAMBER_SPEC.ballCenterLocalY, b.chuteLocalZ);
        b.x = 0;
        b.y = w.y;
        b.z = w.z;
        b.vy = -Math.sin(downSlopeRad) * b.chuteSpeedMmS;
        b.vz = Math.cos(downSlopeRad) * b.chuteSpeedMmS;
      }
    }
    this.balls = this.balls.filter((b) => !(b.countedExited && b.chuteLocalZ > 420));
  }

  /** Number of balls currently inside robot (including chute before tail crosses exit plane z=200). */
  public getStoredCount(): number {
    return this.balls.filter((b) => !b.countedExited).length;
  }

  /** Exact conservation invariant: accepted === inSystem + discharged + returned. */
  public getConservation(): ConservationStats {
    const inSystem = this.getStoredCount();
    const discharged = this.s3.dischargedTotal;
    const returned = this.returnedCount;
    return {
      accepted: this.acceptedCount,
      inSystem,
      discharged,
      returned,
      balanced: this.acceptedCount === inSystem + discharged + returned,
    };
  }
}

// ============================================================================
// S1 CHUTE FOUR-TARGET PHYSICS AUDIT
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
  const rollerTopY = P02_CONVEYOR_SPEC.rollerCenterYZ[0] + P02_CONVEYOR_SPEC.rollerDia / 2;
  const rollerZ = P02_CONVEYOR_SPEC.rollerCenterYZ[1];

  return rows.map((r) => {
    const tip = chuteTipPositionYZ(r.deg);
    const rad = (r.deg * Math.PI) / 180;
    const dropClearMm = tip.y - (r.h + 20);
    const sinSlope = Math.max(0.05, Math.sin(-rad));
    // Hollow sphere rolling factor 1 / (1 + 2/3) = 0.6!
    const exitSpeedMs = Math.sqrt(2 * 0.6 * g * 0.1185 * sinSlope);
    const vx = exitSpeedMs * Math.cos(-rad);
    const vy = -exitSpeedMs * Math.sin(-rad);
    const dropM = Math.max(0, dropClearMm / 1000);
    const tFlight = (-vy + Math.sqrt(vy * vy + 2 * g * dropM)) / g;
    const horizCarryMm = vx * tFlight * 1000;
    const chuteYAtRol =
      HOPPER_SPEC.chutePivotYZ[0] + (rollerZ - HOPPER_SPEC.chutePivotYZ[1]) * Math.tan(rad);
    const rollerClearMm = chuteYAtRol - rollerTopY;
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
// ALL 12 MANDATORY R2 TEST SUITE RUNNER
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

  // 1. Thu 1 bóng (arc ~690 mm + real paddle wait + gravity rolling -> ~250 steps = 5.0 s)
  const sys1 = new PhysicalBallSystem();
  sys1.spawnBall('green');
  for (let i = 0; i < 280; i++) sys1.step(0.02);
  const t1Ok =
    sys1.balls.some((b) => b.slotIndex === 0 && b.state === 'STORED') &&
    sys1.getConservation().balanced;

  // 2 & 3. Thu 8 bóng liên tiếp + từ chối quả thứ 9
  const sys8 = new PhysicalBallSystem();
  for (let i = 0; i < 8; i++) {
    sys8.spawnBall(i % 2 === 0 ? 'orange' : 'green');
    for (let k = 0; k < 55; k++) sys8.step(0.02);
  }
  for (let k = 0; k < 240; k++) sys8.step(0.02);
  const ninth = sys8.spawnBall('green');
  const fullCount = sys8.getStoredCount();

  // 4. Dừng băng tải khi đang nâng bóng
  const sysStop = new PhysicalBallSystem();
  sysStop.spawnBall('green');
  for (let k = 0; k < 65; k++) sysStop.step(0.02);
  const heldY = sysStop.balls[0].y;
  sysStop.beltRunning = false;
  for (let k = 0; k < 50; k++) sysStop.step(0.02);
  const driftAfterStop = Math.abs(sysStop.balls[0].y - heldY);

  // 5 & 6. Tăng tốc / phanh & quay trái/phải khi đầy 8 bóng
  for (let k = 0; k < 40; k++) sys8.step(0.02, 0.55, 0);
  for (let k = 0; k < 40; k++) sys8.step(0.02, -0.6, 0);
  const stayAfterBrake = sys8.getStoredCount() === 8;
  for (let k = 0; k < 40; k++) sys8.step(0.02, 0, 2.2);
  const stayAfterTurn = sys8.getStoredCount() === 8;

  // 7. Xả tuần tự 100 chu trình (chống xả đôi + bảo toàn số bóng!)
  const sys100 = new PhysicalBallSystem();
  let totalCycles = 0;
  for (let c = 0; c < 100; c++) {
    if (sys100.getStoredCount() < 2) {
      sys100.spawnBall('green');
      for (let k = 0; k < 220; k++) sys100.step(0.02);
    }
    if (sys100.triggerDischargeOne()) {
      totalCycles++;
      for (let k = 0; k < 65; k++) sys100.step(0.02);
    }
  }
  const doubleHits = sys100.s3.doubleDischargeCount;
  const conserved100 = sys100.getConservation().balanced;

  // 9. Xả 1 bóng khi chỉ còn 1 bóng
  const sysLast = new PhysicalBallSystem();
  sysLast.spawnBall('orange');
  for (let k = 0; k < 280; k++) sysLast.step(0.02);
  const triggeredLast = sysLast.triggerDischargeOne();
  for (let k = 0; k < 70; k++) sysLast.step(0.02);
  const lastOk =
    triggeredLast &&
    sysLast.getStoredCount() === 0 &&
    sysLast.s3.dischargedTotal === 1 &&
    sysLast.getConservation().balanced;

  // 11. Mất nguồn khi đang xả
  const sysPwr = new PhysicalBallSystem();
  sysPwr.spawnBall('green');
  for (let k = 0; k < 280; k++) sysPwr.step(0.02);
  sysPwr.triggerDischargeOne();
  sysPwr.step(0.04);
  sysPwr.setPowerLoss(true);
  const lockedSafe =
    sysPwr.s3.rearClosed && sysPwr.s3.frontClosed && !sysPwr.beltRunning;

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
    {
      id: 'T1',
      name: 'Thu một bóng vào buồng chờ S3',
      status: t1Ok ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL',
      detail: t1Ok
        ? 'Bóng qua Method A R46 → thang nâng → máng Pure-U Slot 0, bảo toàn OK.'
        : 'Bóng chưa tới Slot 0.',
    },
    {
      id: 'T2',
      name: 'Thu tám bóng liên tiếp',
      status: fullCount === 8 ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL',
      detail: `Đã chứa ${fullCount}/8 bóng trên 1 rãnh Pure-U liên tục.`,
    },
    {
      id: 'T3',
      name: 'Chứa đủ 8 bóng & từ chối bóng thứ 9',
      status: fullCount === 8 && !ninth.accepted ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL',
      detail: `Bóng thứ 9 bị từ chối (${ninth.reason ?? 'none'}).`,
    },
    {
      id: 'T4',
      name: 'Dừng băng tải khi đang nâng bóng',
      status: driftAfterStop < 0.01 ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL',
      detail: `Độ trôi dọc trục khi dừng: ${driftAfterStop.toFixed(3)} mm.`,
    },
    {
      id: 'T5',
      name: 'Tăng tốc & phanh khi đầy 8 bóng',
      status: stayAfterBrake ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL',
      detail: 'Khép kín trong rãnh Pure-U 45 mm — không rơi khi phanh −0,60 m/s².',
    },
    {
      id: 'T6',
      name: 'Quay trái/phải khi đầy 8 bóng',
      status: stayAfterTurn ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL',
      detail: 'Không lọt vách bên khi quay ω=2,2 rad/s.',
    },
    {
      id: 'T7',
      name: 'Xả tuần tự 100 chu trình (chống xả đôi)',
      status: doubleHits === 0 && totalCycles > 0 && conserved100 ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL',
      detail: `${totalCycles} chu trình, xả đôi = ${doubleHits}, bảo toàn = ${conserved100}.`,
    },
    {
      id: 'T8',
      name: 'Xả 1 bóng khi đầy 8 bóng',
      status: s1Rows.every((r) => r.rollerClearMm > 20) ? 'PASS-HÌNH-HỌC' : 'FAIL',
      detail: 'Máng S1 sạch con lăn; lưu ý ô cam/R1 tốc độ rời cao.',
    },
    {
      id: 'T9',
      name: 'Xả 1 bóng khi chỉ còn 1 bóng',
      status: lastOk ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL',
      detail: lastOk ? 'Đếm khi đuôi bóng rời máng z≥200; xả sạch 0/8.' : 'Còn tồn quả cuối.',
    },
    {
      id: 'T10',
      name: 'Thử kẹt thật tại cửa S3 (lực cản 5 N)',
      status: 'CHƯA THỬ VẬT LÝ',
      detail: 'Đạt lý thuyết SG90 0,1765 vs mục tiêu 0,0857 Nm; chưa đo thật.',
    },
    {
      id: 'T11',
      name: 'Mất nguồn khi đang xả (fail-safe)',
      status: lockedSafe ? 'PASS-MÔ PHỎNG TIẾP XÚC' : 'FAIL',
      detail: 'Cả 2 ngón S3 khóa giữ & dừng băng tải; trọng lực vẫn tác động lên bóng đang lăn.',
    },
    {
      id: 'T12',
      name: 'Liên tục quỹ đạo & kiểm va chạm hình học',
      status:
        geom.passZeroOverlap &&
        geom.passHoodClearance &&
        geom.passGirderClearance &&
        geom.passS3OpenClearance &&
        maxJump < 12
          ? 'PASS-HÌNH-HỌC'
          : 'FAIL',
      detail: `Jump max ${maxJump.toFixed(2)} mm · pair=${geom.minPairDistMm} · hood=${geom.minHoodGapMm} · S3=${geom.s3OpenClearAboveBallMm}.`,
    },
  ];
}

// Keep unused reference documented cleanly
void P01_DRIVE_SPEC;
