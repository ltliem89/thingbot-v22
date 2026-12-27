/**
 * QA7.7 · Thay duy nhất trụ trước S1/S3 từ OND16×1 sang ống nhôm tròn mua Quang Minh QM-Ø10 (10×8×1, L=230.33 mm).
 * Giữ nguyên tâm servo, trục S1/S3, lỗ đế sàn (48,72)×(49,75), S3 Y=294.18, và cầu PETG f1_u_post_3 + lỗ dầm rail QA7.6.
 *
 * NGUYÊN TẮC TRUNG THỰC:
 *  - KHÔNG gán PASS! I = 289.812 mm⁴, m = 17.58 g trước khoan, E = 68900 MPa, M = 1176.8 N·mm -> δ = 1.563 mm (vs 0.340 mm cũ).
 *  - Công thức ngẫu lực thuần ngàm lý tưởng chưa xét biến dạng cổ ôm nhựa, khe 0.15 mm/bên, vít M3, xoắn lệch tâm X=60→100
 *    hay độ cứng gối đối diện f1_u_post_3 + cầu PETG.
 */
import { QA76_SPEC } from './qa76FrontMount';

export const QA77_SPEC = {
  ...QA76_SPEC,
  tube: {
    material: 'Nhôm tròn mua Quang Minh QM-Ø10 (6063-T5 giả định, chưa chốt mua)',
    outerDiaMm: 10.0,
    innerDiaMm: 8.0,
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
    boreDiaMm: 10.3, // lỗ thử Ø10.3 (khe lắp 0.15 mm/bên)
    shoulderOuterDiaMm: 22.3, // giữ ngoài Ø22.3 ở mặt giao cầu/đế & vai miệng
    neckOuterDiaMm: 16.3, // giảm cổ còn Ø16.3 giữa hai vai (thành PETG 3.0 mm)
    depthMm: 32.0, // sâu 32 mm mỗi đầu
    stopCapThickMm: 3.0, // vai chặn đỉnh Y[241.33, 244.33] Ø22.3
    botYMin: 15.0,
    botBaseShoulderYMax: 17.0, // vai giao đế Y[15, 17] Ø22.3
    botNeckYMax: 44.0, // cổ giảm Y[17, 44] Ø16.3 (chứa 2 chốt M3 Y=20, 34)
    botYMax: 47.0, // vai miệng Y[44, 47] Ø22.3
    topYMin: 209.33,
    topLipShoulderYMax: 212.33, // vai miệng dưới Y[209.33, 212.33] Ø22.3
    topNeckYMax: 238.33, // cổ giảm Y[212.33, 238.33] Ø16.3 (chứa 2 chốt M3 Y=218, 232)
    topYMax: 241.33, // vai giao cầu Y[238.33, 241.33] Ø22.3
    botCrossPinY: [20.0, 34.0] as const,
    topCrossPinY: [218.0, 232.0] as const,
    crossPinHoleDiaMm: 3.2,
    crossPinBoltLenMm: 22.0, // M3×22 đầu trụ Ø5.5 + nyloc 5.5AF xuyên cổ Ø16.3 (dư +1.7 mm qua nyloc)
    sleeveInnerDiaMm: 3.2,
    sleeveOuterDiaMm: 5.2, // ống lót yên ngựa chống bóp theo lòng tròn Ø8.0 (dài tâm 8.0, mép 6.08 mm)
  },
  gusset: {
    mainThickMm: 3.0, // gân ±Z tại X=60
    flankThickMm: 2.5, // cặp gân ±X né chốt ngang Z=62 (tại Z=56.8 / 67.2)
    flankOffsetZMm: 5.2,
    heightMm: 18.0, // Y=15..33
  },
} as const;

export function computeQa77TubeStats() {
  const {
    outerDiaMm: doMm,
    innerDiaMm: diMm,
    lengthMm: L,
    densityGcm3,
    youngModulusMPa: E,
    pureMomentNmm: M,
  } = QA77_SPEC.tube;
  const areaMm2 = (Math.PI / 4) * (doMm * doMm - diMm * diMm); // 28.27 mm²
  const iMm4 = (Math.PI / 64) * (Math.pow(doMm, 4) - Math.pow(diMm, 4)); // 289.812 mm⁴
  const massG = (areaMm2 * L * densityGcm3) / 1000; // 17.58 g (trước khoan)
  const pureMomentTipDeflMm = (M * L * L) / (2 * E * iMm4); // 1.563 mm
  const pureMomentTipSlopeRad = (M * L) / (E * iMm4); // 0.01357 rad
  const pureMomentTipSlopeDeg = (pureMomentTipSlopeRad * 180) / Math.PI; // 0.778°
  return {
    areaMm2: Number(areaMm2.toFixed(2)),
    iMm4: Number(iMm4.toFixed(3)),
    massG: Number(massG.toFixed(2)),
    pureMomentTipDeflMm: Number(pureMomentTipDeflMm.toFixed(3)),
    oldOnd16DeflMm: 0.34,
    deflRatioVsOnd16: Number((pureMomentTipDeflMm / 0.34).toFixed(2)),
    pureMomentTipSlopeDeg: Number(pureMomentTipSlopeDeg.toFixed(3)),
    caveat:
      'KHÔNG GÁN PASS: Chỉ xét ngẫu lực thuần 1176.8 N·mm quanh X với chân ngàm lý tưởng (δ = 1.563 mm vs 0.340 mm cũ, gấp ~4.6×); chưa xét biến dạng cổ nhựa, khe lỗ 0.15 mm/bên, xoắn lệch tâm X=60→100 hay tải động.',
  };
}

export interface Qa77FindingRow {
  id: string;
  severity: 'CLASH' | 'TIGHT' | 'INFO';
  pair: string;
  positionMm: string;
  measuredMm: number;
  note: string;
}

export interface Qa77SweepRow {
  mech: 'S1' | 'S3';
  angleDeg: number;
  minGapMm: number;
  closestPair: string;
  status: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa77S1GapDeflectionAnalysis {
  pair: string;
  worstAngleDeg: number;
  nominalGapMm: number;
  gapPerAxisMm: { dx: number; dy: number; dz: number };
  chuteWallBounds: { min: number[]; max: number[] };
  boltBounds: { min: number[]; max: number[] };
  tubeSpanXMm: number; // 122 - 60 = 62 mm
  plusMx: {
    tipDeflZMm: number;
    tipSlopeXDeg: number;
    inducedYawDeg: number;
    deltaXAtBoltCenterMm: number;
    deltaXAtBoltFrontMm: number;
    gapAtBoltFrontMm: number;
    deltaXAtChuteTipMm: number;
    bindingRiskNote: string;
  };
  minusMx: {
    tipDeflZMm: number;
    tipSlopeXDeg: number;
    inducedYawDeg: number;
    deltaXAtBoltCenterMm: number;
    deltaXAtBoltFrontMm: number;
    gapAtBoltFrontMm: number;
    deltaXAtChuteTipMm: number;
    bindingRiskNote: string;
  };
  missingData: string[];
}

export interface Qa77AuditReport {
  tubeStats: ReturnType<typeof computeQa77TubeStats>;
  holeRaycasts: {
    tubeBoreOpen: boolean;
    baseBoreOpen: boolean;
    baseFloorHolesOpen: boolean;
    botCrossPinHolesOpen: boolean;
    topCrossPinHolesOpen: boolean;
    s3AllLayersOpen: boolean;
    railAndBridgeOpen: boolean;
  };
  collarChecks: {
    minFloorWasherToBaseShoulderMm: number;
    minFloorWasherToNeckMm: number;
    botPin20HeadToBaseShoulderMm: number;
    botPin34HeadToLipShoulderMm: number;
    topPin218WasherToLipShoulderMm: number;
    topPin232WasherToCapShoulderMm: number;
    botGussetsConnectedToNeck: boolean;
    botFlankGussetToPinHeadMm: number;
    botFlankGussetToFloorWasherMm: number;
    topBridgeGussetToNeckOverlapMm: number;
    boltStickoutPastNylocMm: number;
    sleeveCenterChordMm: number;
    sleeveRimChordMm: number;
  };
  s1GapAnalysis: Qa77S1GapDeflectionAnalysis;
  findings: Qa77FindingRow[];
  sweeps: Qa77SweepRow[];
  mass: {
    qa72FrontOldG: number;
    qa76FrontPrevG: number;
    tubeQm10G: number;
    printedPartsEstG: number;
    fastenersEstG: number;
    totalQa77G: number;
    deltaVsQa72G: number;
    deltaVsQa76G: number;
  };
  clashCount: number;
  status: 'CLASH' | 'TIGHT' | 'CLEAR';
}

export const QA77_MASS_DEFAULTS = {
  qa72FrontOldG: 20.6,
  qa76FrontPrevG: 93.4,
  petgDensityGcm3: 1.27, // [GIẢ ĐỊNH IN ĐẶC 100%]
  fastenersEstG: 20.2, // 4×M3 sàn + 4×M3×22 ngang + 4 ống lót Ø5.2/3.2 (lòng Ø8) + 2×M3 S3 + 4×M3 gối đối diện + 2×M3×50 cầu
} as const;
