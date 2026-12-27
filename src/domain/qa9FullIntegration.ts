/**
 * QA9 · Thông số tích hợp toàn xe (mặc định bật trên 3D Studio):
 *  1. Dời trụ P2 từ (40.75, -72) (14 cấn qua M4/S5/PCB/dây) về hành lang sạch (32, -138)
 *     trên dầm chassis_cross_rear (quét bước 2 mm thật theo đỉnh dây + vật rắn, né ≥ 9 mm).
 *  2. Dẫn lại W01b_sw_to_ubec và W05b_s3 đi sát khung sườn, tránh P3/P4 ≥ 2 mm.
 *  3. Cả 4 yên P1–P4 đều có pát dưới đáy bắt thật vào trụ/cầu đỡ bên dưới bằng tai liền ngoài,
 *     gân 3 mm, 2×M2 lỗ thông Ø2.4 cách 8 mm mép tâm ≥ 3 mm + đai ốc hãm, không xâm phạm lòng 44.
 *  4. Mặt trước máng đưa bóng lên M3 (f1_elev_front_guide — khác máng xả S1): 4 điểm giữ
 *     trái/phải × trên/dưới (pát L dày 3, gân tam giác 3, tay ≥15, mặt 2 lỗ 24×12 ≥ 20×10,
 *     2×M3 Ø3.4 cách 12 ≥ 10, mép tâm ≥ 5, khóa chống xoay) + 2 thanh giằng chéo ngoài đường bóng.
 *  5. Khoét xuyên THẬT hình thoi cạnh 15 mm góc 60/120° bo R2 (vùng hẹp 10–12 mm), gân còn ≥ 4 mm,
 *     viền ≥ 8 mm, cách vùng đỡ & lỗ vít ≥ 8 mm trên sàn đáy 4 mm PETG 1.27 g/cm³.
 *  6. Cân bằng tải KHÔNG chia đều cho 3 chế độ: 1g tĩnh, 1g ngang giả định, 3g đứng (~5.26 N từ
 *     máng QA8 178.61 g, cập nhật trực tiếp theo khối lượng thực tế mới).
 */
import type { Qa8BracketId } from './qa8TroughBrackets';

export type Qa9CameraPreset =
  | 'overview'
  | 'bottom'
  | 'm3'
  | 'P1'
  | 'P2'
  | 'P3'
  | 'P4';

export const QA9_DIAMOND_THEORY = {
  stdSideMm: 15.0,
  acuteDeg: 60,
  obtuseDeg: 120,
  filletRMm: 2.0,
  deckThickMm: 4.0,
  petgDensityGcm3: 1.27,
  // d1 = 15*√3 = 25.9808 mm, d2 = 15.0 mm
  stdDiagLongMm: Number((15.0 * Math.sqrt(3)).toFixed(2)),
  stdDiagShortMm: 15.0,
  // A_raw = 25.9808 * 15 / 2 = 194.856 mm²
  stdAreaRawMm2: Number(((15.0 * 15.0 * Math.sqrt(3)) / 2).toFixed(2)),
  // Giảm diện tích do bo 4 góc R2: 2*(60°) + 2*(120°)
  stdAreaFilletLossMm2: Number(
    (
      2 * 4 * (Math.sqrt(3) - Math.PI / 3) +
      2 * 4 * (1 / Math.sqrt(3) - Math.PI / 6)
    ).toFixed(2)
  ),
  stdAreaRoundedMm2: Number(
    (
      (15.0 * 15.0 * Math.sqrt(3)) / 2 -
      (2 * 4 * (Math.sqrt(3) - Math.PI / 3) + 2 * 4 * (1 / Math.sqrt(3) - Math.PI / 6))
    ).toFixed(2)
  ),
  stdMaxMassRawPerHoleG: Number(
    ((((15.0 * 15.0 * Math.sqrt(3)) / 2) * 4.0) / 1000 * 1.27).toFixed(3)
  ),
  stdMaxMassRoundedPerHoleG: Number(
    (
      (((15.0 * 15.0 * Math.sqrt(3)) / 2 -
        (2 * 4 * (Math.sqrt(3) - Math.PI / 3) + 2 * 4 * (1 / Math.sqrt(3) - Math.PI / 6))) *
        4.0) /
      1000 *
      1.27
    ).toFixed(3)
  ),
  minRibMm: 4.0,
  minBorderMm: 8.0,
  minKeepoutMm: 8.0,
} as const;

export const QA9_SPEC = {
  // P2 dời từ (40.75, -72) về (32, -138) trên dầm sau chassis_cross_rear (quét bước 2 mm thật)
  p2: {
    oldTubeXZ: [40.75, -72.0] as const,
    tubeCenterX: 32.0,
    tubeCenterZ: -138.0,
    tubeOuterDiaMm: 10.0,
    tubeInnerDiaMm: 8.0,
    tubeYMin: 64.0,
    tubeYMax: 282.0, // L = 218 mm
    socketBoreDiaMm: 10.3,
    socketOuterDiaMm: 16.3,
    socketDepthMm: 24.0,
    botSocketYMin: 62.0,
    botSocketYMax: 86.0,
    botCrossPinY: 74.0,
    topSocketYMin: 260.0,
    topSocketYMax: 284.0,
    topCrossPinY: 272.0,
    crossRearBoltX: [28.0, 36.0] as const, // cách 8.0 mm
    crossRearBoltY: 56.0,
    crossRearZMin: -143.0,
    crossRearZMax: -133.0,
    saddleCenterX: 40.75,
    saddleCenterZ: -92.0,
    saddleFloorBotY: 290.68,
    // Cầu lệch trên dày 8×6 mm có gân 3 mm nối đỉnh đầu âm (32, 284, -138) -> đáy yên s155 (40.75, 290.68, -92)
    upperOffsetWidthMm: 8.0,
    upperOffsetHeightMm: 6.0,
    gussetThickMm: 3.0,
    corridorMinMeasuredMm: 9.23, // tới f1_m4_gear_48t (bước 2 mm gồm cổ Ø16.3)
  },
  // Dẫn lại dây W01b & W05b theo khung trong QA9 (tránh P3 & P4 ≥ 2.0 mm, không làm hỏng test QA6 gốc)
  wires: {
    w01bPoints: [
      [60, 76, -120],
      [73, 52, -110],
      [73, 18, -96],
      [66, 17, -64],
      [38, 17, -46],
      [6, 28, -46],
    ] as const,
    w01bClips: [
      [73, 52, -110],
      [73, 18, -96],
      [66, 17, -64],
      [38, 17, -46],
    ] as const,
    w05bPoints: [
      [24, 78, -47],
      [58, 84, -30],
      [79, 118, 12],
      [79, 198, 44],
      [79, 240, 76], // luồn thấp dưới yên P4 (Y_bot=258.88) để né ≥ 12 mm!
      [74, 276, 86], // đi phía trước P4 (Z_max=66.5) né ≥ 15 mm!
      [64, 303.68, 86], // s3PivotY - 2 (cập nhật động theo s3PivotY khi dựng)
    ] as const,
    w05bClips: [
      [79, 118, 12],
      [79, 198, 44],
      [79, 240, 76],
    ] as const,
  },
  // Mặt trước máng đưa bóng lên M3 (f1_elev_front_guide — khác máng xả S1)
  m3Guide: {
    plateThickMm: 3.0,
    gussetThickMm: 3.0,
    armLenMm: 15.0, // tay đòn L vươn ngoài mép vách/đai
    flangeWidthMm: 24.0, // ≥ 20 mm
    flangeHeightMm: 12.0, // ≥ 10 mm
    boltDiaMm: 3.4, // M3 xuyên Ø3.4
    boltSpacingMm: 12.0, // ≥ 10 mm (tâm ±6.0 -> mép 6.0 ≥ 5.0 mm!)
    edgeMarginMm: 6.0, // ≥ 5.0 mm
    lowerFrac: 0.22, // 22% dọc chiều cao frontGuide
    upperFrac: 0.78, // 78% dọc chiều cao frontGuide
    guideWidthXMm: 44.0,
    guideCenterXMm: -20.0,
    railRightCenterX: -55.0, // X[-58, -52]
    railLeftCenterX: 15.0, // X[12, 18]
    crossBraceThickMm: 3.0,
    crossBraceWidthMm: 6.0,
  },
  // Tải tham chiếu từ bài toán QA8 (178.61 g ≈ 1.75 N; 3g ≈ 5.26 N) — sẽ cập nhật theo khối lượng mới!
  qa8RefMassG: 178.61,
  gravityMs2: 9.80665,
} as const;

export interface Qa9LoadCaseResult {
  label: string;
  forceVertN: number;
  forceLatXN: number;
  forceLatZN: number;
  r1N: number;
  r2N: number;
  r3N: number;
  r4N: number;
  hasLiftOff: boolean;
  maxAbsReactionN: number;
  note: string;
}

export interface Qa9DiamondHoleSpec {
  id: string;
  deck: 'chassis_deck_rear' | 'chassis_deck_front_right';
  cx: number; // world X
  cz: number; // world Z
  sideMm: number; // 15 (chuẩn) hoặc 10..12 (vùng hẹp)
  orientation: 'H' | 'V'; // H: đường chéo dài dọc X; V: đường chéo dài dọc Z
  filletRMm: number;
  reason: string;
}

export interface Qa9DiamondDeckReport {
  holesApplied: number;
  holesSkippedFrontLeft: number;
  frontLeftSkipReason: string;
  rearVolBeforeMm3: number;
  rearVolAfterMm3: number;
  frontRVolBeforeMm3: number;
  frontRVolAfterMm3: number;
  frontLVolBeforeMm3: number;
  frontLVolAfterMm3: number;
  totalRemovedVolMm3: number;
  totalSavedMassG: number;
  minEdgeToEdgeRibMm: number;
  minBorderMarginMm: number;
  minKeepoutMarginMm: number;
  xRibPreserved: boolean;
  holes: {
    id: string;
    deck: string;
    sideMm: number;
    diagLongMm: number;
    diagShortMm: number;
    areaRoundedMm2: number;
    savedMassG: number;
    orientation: 'H' | 'V';
    reason: string;
  }[];
}

export interface Qa9M3BracketReport {
  id: 'M3_UR' | 'M3_UL' | 'M3_LR' | 'M3_LL';
  flangeSizeMm: string;
  boltSpacingMm: number;
  edgeMarginMm: number;
  holesOpen: boolean;
  minClearanceMm: number;
  closestObstacle: string;
  status: 'CLEAR' | 'TIGHT' | 'CLASH';
}

export interface Qa9BallSweepRow {
  group: 'TROUGH_9' | 'M3_ELEV_3' | 'DISCHARGE_SINGLE' | 'CLIMB_HOOK' | 'BELT_PADDLES' | 'S1' | 'S3' | 'S4';
  step: string;
  minGapMm: number;
  closestPair: string;
  status: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa9AuditReport {
  status: 'CLASH' | 'TIGHT' | 'CLEAR';
  clashCount: number;
  tightCount: number;
  vibrationStatus: 'CHUA_DUYET_RUNG';
  p2CorridorNote: string;
  wireRerouteNote: string;
  holeRaycasts: { id: string; open: boolean; detail: string }[];
  ballCorridorClear: boolean;
  brackets: {
    id: Qa8BracketId;
    saddleBottomFastened: boolean;
    earHolesOpen: boolean;
    beltGapMm: number | null;
    minClearanceMm: number;
    closestObstacle: string;
    massG: number;
    status: 'CLEAR' | 'TIGHT' | 'CLASH';
  }[];
  m3Brackets: Qa9M3BracketReport[];
  m3CrossBraceMassG: number;
  m3FastenersG: number;
  deckReport: Qa9DiamondDeckReport;
  massSummary: {
    troughAndBallsG: number;
    bracketsAndP2TubeG: number;
    bracketsFastenersG: number;
    m3BracketsAndBracesG: number;
    m3FastenersG: number;
    deckDiamondSavedG: number;
    netDeltaVsQa77G: number;
    loadedTroughAndQa9G: number;
    combinedCgMm: [number, number, number];
  };
  loadCases: Qa9LoadCaseResult[];
  sweeps: Qa9BallSweepRow[];
  findings: {
    id: string;
    severity: 'CLASH' | 'TIGHT' | 'INFO';
    scope: string;
    pair: string;
    measuredMm: number;
    note: string;
  }[];
  missingData: string[];
}

function solve3x3(m: number[][], b: number[]): [number, number, number] {
  const A = m.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < 3; col++) {
    let piv = col;
    for (let r = col + 1; r < 3; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
    }
    [A[col], A[piv]] = [A[piv], A[col]];
    const d = Math.abs(A[col][col]) < 1e-9 ? 1e-9 : A[col][col];
    for (let c = col; c < 4; c++) A[col][c] /= d;
    for (let r = 0; r < 3; r++) {
      if (r === col) continue;
      const f = A[r][col];
      for (let c = col; c < 4; c++) A[r][c] -= f * A[col][c];
    }
  }
  return [A[0][3], A[1][3], A[2][3]];
}

/**
 * Cân bằng tĩnh 3 chế độ tải KHÔNG chia đều (dựa trên tọa độ yên P1..P4 thực tế):
 *  - 1g đứng (theo khối lượng máng + pát thực tế mới)
 *  - 1g ngang X + 1g đứng (phanh/đổi hướng gắt)
 *  - 3g đứng (va đập tiếp đất giả định; QA8 178.61 g -> 5.26 N, cập nhật theo khối lượng mới)
 */
export function computeQa9LoadCases(
  loadedMassG: number,
  cgMm: readonly [number, number, number]
): Qa9LoadCaseResult[] {
  const pts: [Qa8BracketId, number, number][] = [
    ['P1', -20.0, -12.0],
    ['P2', 40.75, -92.0], // điểm tựa yên s=155
    ['P3', 73.67, -81.66],
    ['P4', 100.0, 59.5],
  ];
  const A = [
    pts.map(() => 1),
    pts.map((p) => p[1]),
    pts.map((p) => p[2]),
  ];
  const AAT = [0, 1, 2].map((i) =>
    [0, 1, 2].map((j) => [0, 1, 2, 3].reduce((s, k) => s + A[i][k] * A[j][k], 0))
  );
  const g = QA9_SPEC.gravityMs2;
  const f1g = (loadedMassG / 1000) * g;
  const leverY = Math.max(20, cgMm[1] - 62); // tay đòn dọc đứng từ mặt dầm khung Y=62 mm tới CG thực tế

  const solveCase = (
    label: string,
    fv: number,
    fx: number,
    fz: number,
    note: string
  ): Qa9LoadCaseResult => {
    // Mô-men bổ sung do tải ngang ở cao độ CG so với mặt phẳng tựa yên
    const mx = fv * cgMm[0] + fx * leverY;
    const mz = fv * cgMm[2] + fz * leverY;
    const lam = solve3x3(AAT, [fv, mx, mz]);
    const r = [0, 1, 2, 3].map((k) => A[0][k] * lam[0] + A[1][k] * lam[1] + A[2][k] * lam[2]);
    const rn = (n: number) => Number(n.toFixed(3));
    return {
      label,
      forceVertN: rn(fv),
      forceLatXN: rn(fx),
      forceLatZN: rn(fz),
      r1N: rn(r[0]),
      r2N: rn(r[1]),
      r3N: rn(r[2]),
      r4N: rn(r[3]),
      hasLiftOff: r.some((v) => v < -1e-4),
      maxAbsReactionN: rn(Math.max(...r.map((v) => Math.abs(v)))),
      note,
    };
  };

  return [
    solveCase(
      '1g tĩnh (khối lượng mới)',
      f1g,
      0,
      0,
      'Nghiệm min-norm không chia đều; chưa xét độ cứng từng trụ.'
    ),
    solveCase(
      '1g đứng + 1g ngang X (phanh/cua)',
      f1g,
      f1g,
      0,
      'Cộng mô-men lật ngang ở tay đòn CG−280 mm; kiểm kéo nhổ vít M2.'
    ),
    solveCase(
      '1g đứng + 1g ngang Z (tăng tốc)',
      f1g,
      0,
      f1g,
      'Cộng mô-men dọc xe; kiểm kéo nhổ vít M2 & uốn cầu P2.'
    ),
    solveCase(
      '3g đứng (giả định xung rơi)',
      3 * f1g,
      0,
      0,
      `Tham chiếu QA8 178.61g×3g=${(3 * 0.17861 * g).toFixed(2)}N; đây là giá trị mới thực tế.`
    ),
  ];
}
