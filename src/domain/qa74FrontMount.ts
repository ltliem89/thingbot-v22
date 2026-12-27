/**
 * QA7.4 · Thông số & tính toán kỹ thuật cho cụm trước S1/S3 (ống nhôm tròn mua OND16×1).
 * CHỈ phạm vi S1/S3; giữ nguyên bản QA7.2 gốc & QA7.3 để khôi phục đối chứng bất cứ lúc nào.
 *
 * NGUYÊN TẮC TRUNG THỰC:
 *  - KHÔNG tự dịch tọa độ hay tự dựng cầu dưới chân f1_u_post_3 trước khi có số đo.
 *  - KHÔNG dịch vít rãnh S3 lên Y=300.3 khi vượt mép trên S3_adjust_rail (Y=301.18).
 *  - KHÔNG suy ra "đạt tải" từ võng thuần ngẫu lực lý tưởng (0.340 mm).
 */

export type Qa7FrontMode = 'qa72' | 'qa73' | 'qa74' | 'qa75' | 'qa76' | 'qa77';

export const QA74_SPEC = {
  tube: {
    material: 'Nhôm tròn mua OND16×1 (6063-T5, chưa chốt mua)',
    outerDiaMm: 16.0,
    innerDiaMm: 14.0,
    wallMm: 1.0,
    lengthMm: 230.33,
    centerX: 60.0,
    centerZ: 62.0,
    yMin: 11.0,
    yMax: 241.33,
    densityGcm3: 2.7,
    youngModulusMPa: 68900,
    pureMomentNmm: 1176.8,
  },
  socket: {
    boreDiaMm: 16.3, // lỗ âm thử (khe lắp 0.15 mm/bên)
    outerDiaMm: 22.3, // thành 3.0 mm
    depthMm: 32.0, // sâu 32 mm mỗi đầu
    stopCapThickMm: 3.0, // vai chặn đỉnh (Y=241.33..244.33)
    botYMin: 15.0, // trên mặt đế Y=15 -> Y=47 (cộng đế khoét Ø16.3 Y[11,15] tỳ sàn Y=11)
    botYMax: 47.0,
    topYMin: 209.33,
    topYMax: 241.33,
    botCrossPinY: [20.0, 34.0] as const,
    topCrossPinY: [218.0, 232.0] as const,
  },
  base: {
    xMin: 43.0,
    xMax: 76.0,
    zMin: 44.0,
    zMax: 80.0,
    yMin: 11.0,
    yMax: 15.0,
    gussetThickMm: 3.0,
    floorBoltX: [48.0, 72.0] as const,
    floorBoltZ: [49.0, 75.0] as const,
    floorBoltHoleDiaMm: 3.4,
    washerOuterDiaMm: 7.0,
    hexCornerDiaMm: 6.4,
  },
  s3: {
    shoulderGapMm: 0.2,
    slotBoltY: 297.5, // Giữ nguyên vì Y=300.3 vượt mép trên S3_adjust_rail (Y=301.18)!
    requestedTestY: 300.3,
    overlapMidY: 298.68,
    slotBoltZ: [67.4, 95.4] as const,
  },
} as const;

export function computeQa74TubeStats() {
  const {
    outerDiaMm: doMm,
    innerDiaMm: diMm,
    lengthMm: L,
    densityGcm3,
    youngModulusMPa: E,
    pureMomentNmm: M,
  } = QA74_SPEC.tube;
  const areaMm2 = (Math.PI / 4) * (doMm * doMm - diMm * diMm); // 47.12 mm²
  const iMm4 = (Math.PI / 64) * (Math.pow(doMm, 4) - Math.pow(diMm, 4)); // 1331.25 mm⁴
  const massG = (areaMm2 * L * densityGcm3) / 1000; // 29.31 g
  const pureMomentTipDeflMm = (M * L * L) / (2 * E * iMm4); // 0.340 mm
  return {
    areaMm2: Number(areaMm2.toFixed(2)),
    iMm4: Number(iMm4.toFixed(2)),
    massG: Number(massG.toFixed(2)),
    pureMomentTipDeflMm: Number(pureMomentTipDeflMm.toFixed(3)),
    caveat:
      'Chỉ xét ngẫu lực thuần 1176.8 N·mm quanh X với chân ngàm lý tưởng; chưa xét biến dạng cổ âm nhựa, khe 0.15 mm/bên, vít M3 hay tải động — KHÔNG suy ra đạt tải.',
  };
}

export interface Qa74JointRow {
  pair: string;
  gapMm: number;
  method: 'BOLTED_THROUGH' | 'UNIFIED_SOLID' | 'TOUCH_ONLY' | 'GAP' | 'CLASH';
  detail: string;
}

export interface Qa74ConflictRow {
  id: string;
  severity: 'CLASH' | 'TIGHT' | 'MISSING' | 'INFO';
  pair: string;
  positionMm: string;
  measuredMm: number;
  note: string;
}

export interface Qa74SweepRow {
  mech: 'S1' | 'S3';
  angleDeg: number;
  minGapMm: number;
  closestPair: string;
  status: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa74Post3BridgeSurvey {
  spanClearXMm: number; // X=84 -> X=119.5
  centerToCenterMm: number; // X=82 -> X=122
  clearYBandMm: [number, number]; // [45, 62] tránh tay bánh đa hướng Y=35..41 & gân Y=41..45
  clearZBandMm: [number, number]; // [55, 62] tránh tay & keepout bánh đa hướng Z>=62 trên Y>=35
  casterKeepoutConflictBelowYMm: number; // dưới Y=35 bánh Ø56 quét về Z=52!
  nearestV22Obstacles: { label: string; boundsMm: string; gapMm: number }[];
  funnelDiagGapMm: number;
  estLoadNote: string;
}

export interface Qa74S3BoltEval {
  yMm: number;
  railBotEdgeMm: number;
  railTopEdgeMm: number;
  railShaftMinClrMm: number;
  brkBotEdgeMm: number;
  brkTopEdgeMm: number;
  brkShaftMinClrMm: number;
  passesBoth: boolean;
  verdict: string;
}

export interface Qa74AuditReport {
  mode: Qa7FrontMode;
  tubeStats: ReturnType<typeof computeQa74TubeStats>;
  joints: Qa74JointRow[];
  conflicts: Qa74ConflictRow[];
  sweeps: Qa74SweepRow[];
  minFloorBoltEdgeMm: number;
  minFloorBoltWasherToCollarMm: number;
  baseToV22X77GapMm: number;
  funnelDiagGapsMm: { base: number; collar: number; tube: number };
  s3BoltEvaluations: Qa74S3BoltEval[];
  post3BridgeSurvey: Qa74Post3BridgeSurvey;
  mass: {
    qa72FrontOldG: number;
    qa73FrontPrevG: number;
    tubeOnd16x1G: number;
    printedSocketsEstG: number;
    fastenersEstG: number;
    totalQa74G: number;
    deltaVsQa72G: number;
    deltaVsQa73G: number;
    densityNote: string;
  };
  clashCount: number;
  missingCount: number;
  status: 'CLASH' | 'TIGHT' | 'CLEAR';
}

export const QA74_MASS_DEFAULTS = {
  qa72FrontOldG: 20.6,
  qa73FrontPrevG: 74.5,
  petgDensityGcm3: 1.27, // [GIẢ ĐỊNH IN ĐẶC 100%]
  fastenersEstG: 15.6, // 4×M3 sàn + 4×M3×26 ngang + 4 ống lót cong chống bóp + 2×M3 S3 + 4×M3 gối đối diện (ước tính)
} as const;
