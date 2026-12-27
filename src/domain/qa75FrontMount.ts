/**
 * QA7.5 · Hoàn thiện cụm trước S1/S3 trên nền QA7.4 (giữ nguyên ống tròn nhôm OND16×1).
 *  1) S3: dịch tâm vít rãnh về Y=298.68 (giữa miền chồng 5 mm), giữ nguyên trục & Z=67.4/95.4.
 *     Mở rộng cục bộ tai S3_bracket xuống Y=293.68, ray S3_adjust_rail lên Y=303.68 (5 mm từ tâm → mép, long đen Ø7 còn +1.5 mm).
 *  2) Cầu đỡ f1_u_post_3: thử cầu PETG in liền chân cột X[84..125] Y[46..62] Z[55.25..61.75] (rộng 6.5, cao 16),
 *     bệ cục bộ trùm chân cột 5×5 Z[57..62], 2×M3×50 đầu trụ Ø5.5 phía trong X=80 & đai ốc tự hãm phía X=125
 *     (tâm Y=50, 58, Z=58.5, lỗ Ø3.4, không dùng long đen Ø7 vì lòi khỏi bề rộng 6.5 mm!).
 *     Tham chiếu M=48 N·mm → cặp lực 6.0 N khi cách 8.0 mm — CHƯA DUYỆT TẢI!
 *
 * NGUYÊN TẮC TRUNG THỰC:
 *  - Không đổi cụm khác (S4, S2, S5, M1–M4, QA4–QA6 giữ nguyên).
 *  - Báo thực mọi va chạm còn tồn tại (đặc biệt Ø7 long đen & đai ốc S3 ↔ S3_body/S3_ears!).
 */
import { QA74_SPEC, computeQa74TubeStats } from './qa74FrontMount';

export const QA75_SPEC = {
  ...QA74_SPEC,
  s3: {
    shoulderGapMm: 0.2,
    slotBoltY: 298.68,
    slotBoltZ: [67.4, 95.4] as const,
    brkEarBotY: 293.68, // 298.68 - 5.0 (long đen Ø7 còn +1.5 mm)
    railExtTopY: 303.68, // 298.68 + 5.0 (long đen Ø7 còn +1.5 mm)
    washerDiaMm: 7.0,
    holeDiaMm: 3.4,
    // Cắt mép trong Z để bản in mở rộng ray né thân S3_body Z[70.0, 92.8] (+0.20 mm)
    railPadRearZ: [62.4, 69.8] as const,
    railPadFrontZ: [93.0, 100.4] as const,
  },
  post3Bridge: {
    xMin: 84.0,
    xMax: 125.0,
    yMin: 46.0,
    yMax: 62.0,
    zMin: 55.25,
    zMax: 61.75,
    widthZMm: 6.5,
    heightYMm: 16.0,
    railXMin: 80.0,
    railXMax: 84.0,
    boltY: [50.0, 58.0] as const,
    boltZ: 58.5,
    boltHoleDiaMm: 3.4,
    boltLenMm: 50.0, // kẹp 4 (rail) + 41 (cầu) = 45 mm → dư 5 mm cho đai ốc tự hãm tại X=125
    socketHeadDiaMm: 5.5,
    socketHeadLenMm: 3.0,
    nylocAcrossFlatsMm: 5.5,
    nylocCornerDiaMm: 6.35,
    nylocThickMm: 4.0,
    refMomentNmm: 48.0,
    boltPitchYMm: 8.0,
    refCoupleForceN: 6.0, // 48 / 8 = 6.0 N (chưa duyệt tải!)
  },
} as const;

export const computeQa75TubeStats = computeQa74TubeStats;

export interface Qa75JointRow {
  pair: string;
  gapMm: number;
  method: 'BOLTED_THROUGH' | 'UNIFIED_SOLID' | 'TOUCH_ONLY' | 'GAP' | 'CLASH';
  detail: string;
}

export interface Qa75FindingRow {
  id: string;
  severity: 'CLASH' | 'TIGHT' | 'INFO';
  pair: string;
  positionMm: string;
  measuredMm: number;
  note: string;
}

export interface Qa75SweepRow {
  mech: 'S1' | 'S3';
  angleDeg: number;
  minGapMm: number;
  closestPair: string;
  status: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa75AuditReport {
  tubeStats: ReturnType<typeof computeQa75TubeStats>;
  s3EdgeMargins: {
    boltY: number;
    railTopEdgeMm: number;
    brkBotEdgeMm: number;
    railWasherMarginMm: number;
    brkWasherMarginMm: number;
    washerToS3BodyGapMm: number;
    nutToS3EarsGapMm: number;
    railPadToS3BodyGapMm: number;
  };
  bridgeChecks: {
    stackThicknessMm: number;
    boltLengthMm: number;
    threadStickoutPastBridgeMm: number;
    threadStickoutPastNylocMm: number;
    headToEdgeZMm: number;
    nylocCornerToEdgeZMm: number;
    boltYMarginsMm: [number, number];
    headToTubeGapMm: number;
    casterBraceGapMm: number;
    funnelDiagGapMm: number;
    railSolidAtBothBolts: boolean;
    bridgeHolesOpenByRaycast: boolean;
    refMomentNmm: number;
    refCoupleForceN: number;
    installOrderNote: string;
  };
  joints: Qa75JointRow[];
  findings: Qa75FindingRow[];
  sweeps: Qa75SweepRow[];
  minFloorBoltWasherToCollarMm: number;
  baseToV22X77GapMm: number;
  funnelDiagGapsMm: { base: number; collar: number; tube: number };
  mass: {
    qa72FrontOldG: number;
    qa74FrontPrevG: number;
    tubeOnd16x1G: number;
    printedPartsEstG: number;
    fastenersEstG: number;
    totalQa75G: number;
    deltaVsQa72G: number;
    deltaVsQa74G: number;
    densityNote: string;
  };
  clashCount: number;
  status: 'CLASH' | 'TIGHT' | 'CLEAR';
}

export const QA75_MASS_DEFAULTS = {
  qa72FrontOldG: 20.6,
  qa74FrontPrevG: 78.9,
  petgDensityGcm3: 1.27, // [GIẢ ĐỊNH IN ĐẶC 100%]
  fastenersEstG: 22.8, // QA7.4 (15.6 g) + 2×M3×50 thép (~3.0 g/cây) + 2× đai ốc tự hãm (~0.6 g/cái) ≈ 22.8 g
} as const;
