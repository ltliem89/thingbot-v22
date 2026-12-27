/**
 * QA8 · Thông số & bài toán cân bằng tĩnh cho 4 pát máng chứa 9 bóng cố định (P1–P4) trên toàn xe QA7.7.
 *
 * NGUYÊN TẮC TRUNG THỰC:
 *  - Tải tĩnh máng đầy: F = 1.005 N (102.50 g × 9.80665), CG = (51.75, 317.17, -43.54) mm.
 *    CHƯA tính khối lượng trụ, tải riêng S5 và xung lực động; KHÔNG chia đều 4 chân!
 *  - Hệ 4 điểm tựa siêu tĩnh bậc 1 trong mặt phẳng XZ: xuất CẢ nghiệm cân bằng chuẩn nhỏ nhất
 *    (min-norm Moore-Penrose) LẪN 4 trường hợp xấu nhất khi bỏ từng chân (hệ tĩnh định 3 điểm).
 *  - KHÔNG che cấn, KHÔNG gán PASS giả nếu cầu/ống/tai còn va chạm hoặc thiếu khoảng tuýp OD8.
 */

export const QA8_LOAD_SPEC = {
  forceN: 1.005, // 102.50 g máng + 9 bóng (chưa tính trụ, S5, xung lực)
  troughAndBallsMassG: 102.5,
  troughOnlyMassG: 78.2,
  balls9MassG: 24.3,
  cgMm: [51.75, 317.17, -43.54] as readonly [number, number, number],
  petgDensityGcm3: 1.27, // [GIẢ ĐỊNH IN ĐẶC 100%]
  aluDensityGcm3: 2.7,
  gravityMs2: 9.80665,
} as const;

export const QA8_SADDLE_SPEC = {
  lengthAlongMm: 14.0, // yên ôm dọc máng 14 mm (s0 ± 7)
  thickMm: 2.5, // dày thành & đáy yên 2.5 mm, ôm khít 0 khe
  sideLipHeightMm: 16.0, // vươn lên vách ngoài từ đáy v=-22.5 -> v=-6.5
  gussetThickMm: 3.0, // gân tam giác dày 3.0 mm
  earHoleDiaMm: 2.4, // lỗ xuyên Ø2.4 bắt M2 + đai ốc
  earHoleSpacingMm: 8.0, // tâm cách 8.0 mm (±4.0)
  earMinEdgeMm: 3.0, // mép ≥ 3.0 mm
  earWidthMm: 14.0, // 4 + 3 = 7 -> 14 mm
  earDepthMm: 8.0, // nhô ngoài từ vách ngoài 23.5 -> 31.5 (tâm lỗ ở 27.5, cách mép 4.0)
  earThickMm: 2.5,
  ballCorridorHalfWMm: 22.0, // lòng bóng 44 mm -> cấm xâm phạm |u| < 22.0
  outerWallHalfWMm: 23.5, // mặt ngoài vách = 22.0 + 1.5
  floorBotOffsetFromBallCtrMm: 22.5, // R=20 + floorThick=2.5
} as const;

export const QA8_SPEC = {
  p1: {
    id: 'P1' as const,
    sMm: 40.0,
    saddleFloorBotY: 308.9,
    postCenterX: -44.0,
    postCenterZ: -12.0,
    postBoundsX: [-46.5, -41.5] as const,
    postBoundsZ: [-14.5, -9.5] as const,
    postYMin: 62.0,
    postYMax: 308.4,
    // Cầu PETG lệch sau né đai f1_belt_right (Z>=-12.55) & puly f1_pulley_r_lo (Z>=-14.06)
    // và nằm trên M2_cradle_plate (Y<=46.7) -> cao thực 14.6 mm (thay vì 16.0 danh nghĩa)
    bridgeXMin: -80.0,
    bridgeXMax: -40.0,
    bridgeYMin: 47.2,
    bridgeYMax: 61.8, // 14.6 mm (báo rõ hụt 1.4 mm so với 16.0 để né M2_cradle_plate & qa7_s4_rail_foot)
    bridgeZMin: -21.0,
    bridgeZMax: -14.5, // dày 6.5 mm
    railBoltY: [50.5, 58.5] as const, // cách 8.0 mm
    railBoltZ: -17.75,
    railHoleDiaMm: 3.4,
    railBoltLenMm: 44.0, // xuyên dầm X[-84,-80] -> X[-40]
  },
  p2: {
    id: 'P2' as const,
    sMm: 155.0,
    saddleCenterX: 40.75,
    saddleCenterZ: -92.0,
    saddleFloorBotY: 290.68,
    tubeCenterX: 40.75,
    tubeCenterZ: -72.0, // ngay trên chassis_cross_mid Z[-77,-67] Y[50,62]
    tubeOuterDiaMm: 10.0,
    tubeInnerDiaMm: 8.0,
    tubeWallMm: 1.0,
    tubeYMin: 64.0, // ngồi trên vai chặn đáy của đế ôm dầm cross_mid
    tubeYMax: 282.0, // L = 218.0 mm, ngậm 22 mm trong đầu âm đáy & 22 mm trong đầu âm đỉnh
    socketBoreDiaMm: 10.3,
    socketOuterDiaMm: 16.3,
    socketDepthMm: 24.0,
    botSocketYMin: 62.0,
    botSocketYMax: 86.0,
    botCrossPinY: 74.0, // chốt ngang M3 chống xoay ống + chống tụt
    topSocketYMin: 260.0,
    topSocketYMax: 284.0,
    topCrossPinY: 272.0, // chốt ngang M3 chống xoay
    crossMidBoltX: [36.75, 44.75] as const, // cách 8.0 mm
    crossMidBoltY: 56.0,
    crossMidHoleDiaMm: 3.4,
  },
  p3: {
    id: 'P3' as const,
    sMm: 190.0,
    saddleCenterX: 73.67,
    saddleCenterZ: -81.66,
    saddleFloorBotY: 285.14,
    postCenterX: 99.67,
    postCenterZ: -81.66,
    postBoundsX: [97.17, 102.17] as const,
    postBoundsZ: [-84.16, -79.16] as const,
    postYMin: 62.0,
    postYMax: 284.64,
    // Cầu PETG 6.5×16 từ dầm chassis_rail_left X=84 -> ôm trụ X[97.17,102.17]
    bridgeXMin: 84.0,
    bridgeXMax: 102.5,
    bridgeYMin: 46.0,
    bridgeYMax: 62.0, // 16.0 mm chuẩn
    bridgeZMin: -84.91,
    bridgeZMax: -78.41, // 6.5 mm chuẩn
    railBoltY: [50.0, 58.0] as const, // cách 8.0 mm
    railBoltZ: -81.66,
    railHoleDiaMm: 3.4,
    railBoltLenMm: 28.0, // xuyên dầm X[80,84] + cầu X[84,102.5] + nyloc
  },
  p4: {
    id: 'P4' as const,
    sMm: 340.0,
    saddleCenterX: 100.0,
    saddleCenterZ: 59.5,
    saddleFloorBotY: 261.38,
    postCenterX: 122.0,
    postCenterZ: 59.5,
    postBoundsX: [119.5, 124.5] as const,
    postBoundsZ: [57.0, 62.0] as const,
    clampYMin: 256.5, // trên ngàm gối đối diện QA7.4 (Y[236, 256]) +0.50 mm
    clampYMax: 261.38,
    clampBoltY: 258.9,
  },
} as const;

export type Qa8BracketId = 'P1' | 'P2' | 'P3' | 'P4';

export interface Qa8ReactionRow {
  caseLabel: string;
  r1N: number;
  r2N: number;
  r3N: number;
  r4N: number;
  note: string;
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

/** Cân bằng tĩnh 1.005 N tại CG(51.75, 317.17, -43.54) mm (không chia đều!) */
export function computeQa8StaticReactions(): {
  anchorsXZ: Record<Qa8BracketId, [number, number]>;
  minNorm: Qa8ReactionRow;
  threeLegCases: Qa8ReactionRow[];
  railMomentsNmm: Record<Qa8BracketId, number>;
} {
  const F = QA8_LOAD_SPEC.forceN;
  const [cgX, , cgZ] = QA8_LOAD_SPEC.cgMm;

  // Điểm đặt lực tại yên đỡ P1..P4 (hệ XZ)
  const pts: [Qa8BracketId, number, number][] = [
    ['P1', -20.0, -12.0],
    ['P2', 40.75, -92.0],
    ['P3', 73.67, -81.66],
    ['P4', 100.0, 59.5],
  ];
  const anchorsXZ: Record<Qa8BracketId, [number, number]> = {
    P1: [-20.0, -12.0],
    P2: [40.75, -92.0],
    P3: [73.67, -81.66],
    P4: [100.0, 59.5],
  };

  // A (3×4): [1; x; z], RHS = [F; F*cgX; F*cgZ]
  const A = [
    pts.map(() => 1),
    pts.map((p) => p[1]),
    pts.map((p) => p[2]),
  ];
  const rhs = [F, F * cgX, F * cgZ];
  const AAT = [0, 1, 2].map((i) =>
    [0, 1, 2].map((j) => [0, 1, 2, 3].reduce((s, k) => s + A[i][k] * A[j][k], 0))
  );
  const lam = solve3x3(AAT, rhs);
  const rMin = [0, 1, 2, 3].map((k) => A[0][k] * lam[0] + A[1][k] * lam[1] + A[2][k] * lam[2]);
  const rRound = (n: number) => Number(n.toFixed(3));
  const minNorm: Qa8ReactionRow = {
    caseLabel: '4 chân (min-norm)',
    r1N: rRound(rMin[0]),
    r2N: rRound(rMin[1]),
    r3N: rRound(rMin[2]),
    r4N: rRound(rMin[3]),
    note: 'Nghiệm chuẩn nhỏ nhất (chưa xét độ cứng từng trụ/cầu).',
  };

  const threeLegCases: Qa8ReactionRow[] = [];
  for (let drop = 0; drop < 4; drop++) {
    const keep = [0, 1, 2, 3].filter((k) => k !== drop);
    const M3 = [
      keep.map(() => 1),
      keep.map((k) => pts[k][1]),
      keep.map((k) => pts[k][2]),
    ];
    const sol = solve3x3(M3, rhs);
    const vals = [0, 0, 0, 0];
    keep.forEach((k, idx) => (vals[k] = sol[idx]));
    const hasNeg = vals.some((v) => v < -1e-4);
    threeLegCases.push({
      caseLabel: `Bỏ ${pts[drop][0]}`,
      r1N: rRound(vals[0]),
      r2N: rRound(vals[1]),
      r3N: rRound(vals[2]),
      r4N: rRound(vals[3]),
      note: hasNeg ? 'Có phản lực âm (nguy cơ nhấc yên nếu không bắt vít).' : 'Cả 3 chân đều chịu nén.',
    });
  }

  // Mô-men công-xôn tại chân cầu / dầm khung theo phản lực min-norm (dùng |R| để bảo thủ)
  const railMomentsNmm: Record<Qa8BracketId, number> = {
    P1: Number((Math.abs(rMin[0]) * Math.abs(-20.0 - -80.0)).toFixed(1)), // tay đòn 60 mm tới rail phải X=-80
    P2: Number((Math.abs(rMin[1]) * Math.abs(-92.0 - -72.0)).toFixed(1)), // tay đòn 20 mm tới tâm ống Z=-72
    P3: Number((Math.abs(rMin[2]) * Math.abs(73.67 - 84.0)).toFixed(1)), // tay đòn 10.33 mm tới rail trái X=84 (trụ X=99.67 -> 15.67 mm)
    P4: Number((Math.abs(rMin[3]) * Math.abs(122.0 - 84.0)).toFixed(1)), // tay đòn 38 mm tới rail trái X=84
  };

  return { anchorsXZ, minNorm, threeLegCases, railMomentsNmm };
}

export interface Qa8HoleRaycastStatus {
  id: string;
  open: boolean;
  detail: string;
}

export interface Qa8BracketChainReport {
  id: Qa8BracketId;
  sMm: number;
  saddleCenterMm: [number, number, number];
  saddleGapMm: number;
  pathSummary: string;
  railBridgeSectionMm: string;
  toolAccessNote: string;
  massG: {
    printedPetgG: number;
    tubeAluG: number;
    fastenersEstG: number;
    totalG: number;
  };
  minClearanceMm: number;
  closestObstacle: string;
  status: 'CLASH' | 'TIGHT' | 'CLEAR';
}

export interface Qa8FindingRow {
  id: string;
  severity: 'CLASH' | 'TIGHT' | 'INFO';
  bracket: Qa8BracketId | 'ALL';
  pair: string;
  measuredMm: number;
  positionMm: string;
  note: string;
}

export interface Qa8SweepRow {
  mech: 'BALLS_9' | 'BELT_PADDLES' | 'S1' | 'S3' | 'S4';
  angleOrStep: string;
  minGapMm: number;
  closestPair: string;
  status: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa8AuditReport {
  loadSpec: {
    forceN: number;
    cgMm: [number, number, number];
    note: string;
  };
  reactions: ReturnType<typeof computeQa8StaticReactions>;
  holeRaycasts: Qa8HoleRaycastStatus[];
  ballCorridorClear: boolean;
  chains: Qa8BracketChainReport[];
  findings: Qa8FindingRow[];
  sweeps: Qa8SweepRow[];
  massAndCg: {
    troughAndBallsG: number;
    troughAndBallsCgMm: [number, number, number];
    addedQa8TotalG: number;
    addedPrintedG: number;
    addedTubeG: number;
    addedFastenersG: number;
    combinedTroughQa8G: number;
    combinedTroughQa8CgMm: [number, number, number];
    note: string;
  };
  clashCount: number;
  tightCount: number;
  status: 'CLASH' | 'TIGHT' | 'CLEAR';
}
