/**
 * QA7.6 · Sửa lỗi lắp cụm trước trên nền QA7.5 (giữ nguyên OND16×1, không sửa cụm khác, không đổi ngưỡng).
 *  1) S3: hạ tâm 2 vít nối xuống Y=294.18 (giữ Z=67.4/95.4, trục S3 không đổi).
 *     - Tai bắt cục bộ S3_bracket kéo xuống Y=289.18 (chừa 5.0 mm tâm→mép, long đen Ø7 còn +1.50 mm).
 *     - Ray S3_adjust_rail giữ nguyên chiều cao Y[289.18, 301.18] khoét né thân S3_body (Y≥299.18, Z[70,92.8]),
 *       bỏ lỗ cũ Y=298.68, khoét lỗ thông Ø3.4 mới tại Y=294.18, giữ vai bù 0.20 mm.
 *     - So với đáy thân/tai S3 (Y=299.18): long đen Ø7 hở +1.50 mm, đầu dụng cụ Ø8 hở +1.00 mm theo Y!
 *  2) Cầu đỡ f1_u_post_3: khoét thật cả chassis_rail_left (X[80,84]) Ø3.4 theo X tại Y=50/58, Z=58.5
 *     khớp đồng tâm 2 lỗ trên cầu (bản đang hoạt động), raycast xuyên suốt 0 vật cản; kiểm lắp từng vít & đầu tuýp OD8.
 */
import { QA75_SPEC, computeQa75TubeStats } from './qa75FrontMount';

export const QA76_SPEC = {
  ...QA75_SPEC,
  s3: {
    shoulderGapMm: 0.2,
    slotBoltY: 294.18, // 299.18 (đáy thân/tai S3) - 5.0 mm
    slotBoltZ: [67.4, 95.4] as const,
    brkEarBotY: 289.18, // 294.18 - 5.0 mm
    brkEarTopY: 296.68, // chồng liền khối S3_bracket Y>=296.18
    railBotY: 289.18, // nguyên chiều cao ray Y[289.18, 301.18]
    railTopY: 301.18,
    washerDiaMm: 7.0,
    toolDiaMm: 8.0,
    holeDiaMm: 3.4,
    servoBodyBotY: 299.18,
  },
} as const;

export const computeQa76TubeStats = computeQa75TubeStats;

export interface Qa76FindingRow {
  id: string;
  severity: 'CLASH' | 'TIGHT' | 'INFO';
  pair: string;
  positionMm: string;
  measuredMm: number;
  note: string;
}

export interface Qa76SweepRow {
  mech: 'S1' | 'S3';
  angleDeg: number;
  minGapMm: number;
  closestPair: string;
  status: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa76AuditReport {
  tubeStats: ReturnType<typeof computeQa76TubeStats>;
  s3Checks: {
    boltY: number;
    botEdgeMm: number;
    washerToBotEdgeMm: number;
    washerToServoBodyYMm: number;
    toolOd8ToServoBodyYMm: number;
    washerToServoEarsYMm: number;
    toolOd8ToServoEarsYMm: number;
    allS3HolesOpenByRaycast: boolean;
    oldY298HoleRemoved: boolean;
    railNotchToS3BodyGapMm: number;
  };
  bridgeToolChecks: {
    railHolesOpenByRaycast: boolean;
    bridgeHolesOpenByRaycast: boolean;
    throughRaycastBothOpen: boolean;
    midWebSolidByRaycast: boolean;
    outerToolOd8Y50ToNut58Mm: number;
    outerToolOd8Y58ToNut50Mm: number;
    outerToolOd8Y58ToFootPadMm: number;
    outerToolOd8Y58ToPost3Mm: number;
    outerToolOd8Y50ToFootPadMm: number;
    innerHeadToTubeMm: number;
    nut50ToNut58Mm: number;
  };
  findings: Qa76FindingRow[];
  sweeps: Qa76SweepRow[];
  minFloorBoltWasherToCollarMm: number;
  baseToV22X77GapMm: number;
  mass: {
    qa72FrontOldG: number;
    qa75FrontPrevG: number;
    tubeOnd16x1G: number;
    printedPartsEstG: number;
    fastenersEstG: number;
    totalQa76G: number;
    deltaVsQa72G: number;
    deltaVsQa75G: number;
  };
  clashCount: number;
  status: 'CLASH' | 'TIGHT' | 'CLEAR';
}

export const QA76_MASS_DEFAULTS = {
  qa72FrontOldG: 20.6,
  qa75FrontPrevG: 92.0,
  petgDensityGcm3: 1.27,
  fastenersEstG: 22.8,
} as const;
