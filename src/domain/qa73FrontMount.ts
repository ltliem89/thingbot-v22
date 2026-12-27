/**
 * QA7.3 · Thông số & tính toán kỹ thuật cho cụm gá trước S1/S3 (ống vuông nhôm 6063-T5 + gối đối diện).
 * CHỈ phạm vi S1/S3; giữ nguyên bản QA7.2 cũ để khôi phục đối chứng bất cứ lúc nào.
 *
 * NGUYÊN TẮC TRUNG THỰC:
 *  - KHÔNG tự đổi tọa độ hay kích thước nếu phát hiện xung đột (báo vị trí thật!).
 *  - KHÔNG suy ra "đạt tải" từ võng thuần ngẫu lực lý tưởng (chưa tính biến dạng mối nối, vít, nhựa, tải động).
 *  - Mọi khối lượng in PETG là ước tính từ thể tích mesh đặc (1.27 g/cm³), tách riêng ống nhôm mua & bộ vít.
 */

export type Qa7FrontMode = 'qa72' | 'qa73' | 'qa74' | 'qa75' | 'qa76' | 'qa77';

export const QA73_SPEC = {
  tube: {
    material: 'Nhôm 6063-T5 (chưa chốt mua)',
    outerMm: 12.0,
    wallMm: 1.0,
    innerMm: 10.0,
    lengthMm: 230.33,
    centerX: 62.0,
    centerZ: 64.0,
    yMin: 11.0,
    yMax: 241.33,
    densityGcm3: 2.7,
    youngModulusMPa: 68900,
    pureMomentNmm: 1176.8,
  },
  base: {
    xMin: 46.0,
    xMax: 78.0,
    zMin: 49.0,
    zMax: 79.0,
    yMin: 11.0,
    yMax: 15.0,
    boreSquareMm: 12.4,
    collarHeightMm: 32.0,
    collarWallMm: 3.0,
    gussetThickMm: 3.0,
    floorBoltX: [51.0, 73.0] as const,
    floorBoltZ: [54.0, 74.0] as const,
    floorBoltHoleDiaMm: 3.4,
    washerOuterDiaMm: 7.0,
    hexCornerDiaMm: 6.4,
    botCrossPinY: [20.0, 34.0] as const,
  },
  topCollar: {
    yMin: 210.0,
    yMax: 241.33,
    boreSquareMm: 12.4,
    wallMm: 3.0,
    topCrossPinY: [218.0, 232.0] as const,
  },
  s3: {
    shoulderGapMm: 0.2,
    slotBoltY: 297.5,
    slotBoltZ: [67.4, 95.4] as const,
  },
} as const;

export function computeQa73TubeStats() {
  const { outerMm: b, innerMm: bi, lengthMm: L, densityGcm3, youngModulusMPa: E, pureMomentNmm: M } =
    QA73_SPEC.tube;
  const areaMm2 = b * b - bi * bi; // 44 mm²
  const iMm4 = (Math.pow(b, 4) - Math.pow(bi, 4)) / 12; // 894.67 mm⁴
  const massG = (areaMm2 * L * densityGcm3) / 1000; // 27.36 g
  const pureMomentTipDeflMm = (M * L * L) / (2 * E * iMm4); // 0.5064 mm
  return {
    areaMm2: Number(areaMm2.toFixed(2)),
    iMm4: Number(iMm4.toFixed(2)),
    massG: Number(massG.toFixed(2)),
    pureMomentTipDeflMm: Number(pureMomentTipDeflMm.toFixed(3)),
    caveat:
      'Chỉ xét ngẫu lực thuần 1176.8 N·mm quanh X với chân ngàm lý tưởng; chưa xét biến dạng cổ ôm, khe 0.2 mm, vít, nhựa hay tải va đập — KHÔNG suy ra đạt tải.',
  };
}

export interface Qa73JointRow {
  pair: string;
  gapMm: number;
  method: 'BOLTED_THROUGH' | 'UNIFIED_SOLID' | 'TOUCH_ONLY' | 'GAP' | 'CLASH';
  detail: string;
}

export interface Qa73ConflictRow {
  id: string;
  severity: 'CLASH' | 'TIGHT' | 'MISSING';
  pair: string;
  positionMm: string;
  measuredMm: number;
  note: string;
}

export interface Qa73SweepRow {
  mech: 'S1' | 'S3';
  angleDeg: number;
  minGapMm: number;
  closestPair: string;
  status: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa73MassBreakdown {
  qa72FrontOldG: number; // S1 (16.5) + S3 (4.1)
  tubeAlu6063G: number;
  printedPartsEstG: number;
  fastenersEstG: number;
  totalQa73G: number;
  deltaVsQa72G: number;
  densityNote: string;
}

export interface Qa73AuditReport {
  mode: Qa7FrontMode;
  tubeStats: ReturnType<typeof computeQa73TubeStats>;
  joints: Qa73JointRow[];
  conflicts: Qa73ConflictRow[];
  sweeps: Qa73SweepRow[];
  minFloorBoltEdgeMm: number;
  minFloorBoltWasherToCollarMm: number;
  post3FootGapToBeamMm: number;
  mass: Qa73MassBreakdown;
  clashCount: number;
  missingCount: number;
  status: 'CLASH' | 'TIGHT' | 'CLEAR';
}

export const QA73_MASS_DEFAULTS = {
  qa72FrontOldG: 20.6, // 16.5 (S1) + 4.1 (S3)
  petgDensityGcm3: 1.27, // [GIẢ ĐỊNH IN ĐẶC 100%]
  fastenersEstG: 14.8, // 4×M3×14 sàn + 4×M3×22 khóa ống + 4 ống chống bóp đồng/thép + 2×M3 S3 + 4×M3 gối đối diện (ước tính)
} as const;
