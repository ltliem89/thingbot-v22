/**
 * Bộ kiểm tra va chạm THẬT theo world transform (matrixWorld) cho F1 toàn xe.
 * - Dùng CÙNG một phép quét dày ≥ 1000 mẫu đều (mặc định 1020) + toàn bộ mốc đổi trạng thái chính xác
 *   (nạp, phễu, nâng, đỉnh chuyển tiếp, đóng/mở/đảo S3 MG90S, nhả từng quả) cho CẢ khi load và khi bấm "Quét lại".
 * - Đo khoảng cách hình học tĩnh giữa 9 gá (M1–M4, S1–S5) và khung/pin/PCB/cột tời/máng U.
 * - Đo động bóng–bóng, bóng–vật cản (kể cả vách hứng đỉnh), chốt S3 MG90S ↔ bóng,
 *   con lăn phụ Ø22 (gối trượt nhún 8 mm) ↔ bóng và con lăn phụ Ø22 ↔ con lăn trước Ø60.
 * - CHỈ loại trừ tiếp xúc chủ ý đã ghi rõ tên. KHÔNG hardcode PASS, KHÔNG lách ngưỡng.
 */
import * as THREE from 'three';
import { F1_SPEC } from './f1Kinematics';
import { getF1BeltConfig, type F1BeltVariant } from './f1BeltVariants';
import {
  beltSpeedFromM3Rpm,
  computeF1FullFrame,
  DEFAULT_F1_M3_RPM,
  evalUTrackForVariant,
  getF1FullTransitionTimestamps,
  type F1M3Rpm,
} from './f1FullKinematics';
import type { F1MountId } from '../scene/f1Mounts';
import type { F1FullRobotHandle } from '../scene/buildF1FullRobot';
import type { F1M4GearConfig } from './f1MassAndWinch';
import {
  buildQa6WireRoutes,
  computeQa6HarnessMetrics,
  computeQa6HelicalDrumState,
  QA6_SPEC,
  type Qa6WireRouteId,
} from './qa6Electrical';
import {
  auditPetFlapTrajectory,
  buildWedgeGeometry,
  compareSecondaryRatios,
  M3_IMP_CONST,
  solveSecondaryBeltGeometry,
} from './m3ImprovedMechanics';
import {
  computeBall9ClearanceAtLatchMm,
  computeCrestHoodPaddleClearanceMm,
  computeSlideGateClearanceReport,
} from './m3Qa4Mechanics';
import {
  QA5_SPEC,
  computeQa5BomAndDesign,
  computeQa5TangentCable2D,
  type Qa5BarSectionId,
} from './qa5ClimbPhysics';

export const F1_AUDIT_UNIFORM_SAMPLES = 1020;

export const F1_TARGET_ENVELOPE_MM = {
  widthX: 295,
  depthZ: 295,
  heightY: 500,
} as const;

export interface CollisionFinding {
  category: 'static' | 'dynamic_ball' | 'dynamic_part';
  pair: string;
  minGapMm: number; // < 0 nghĩa là xuyên/giao nhau (mm)
  atTimeS?: number;
  severity: 'clash' | 'tight' | 'ok';
  note?: string;
}

export interface StowedBboxReport {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  widthX: number;
  heightY: number;
  depthZ: number;
  withinTarget: boolean;
}

export interface F1CollisionAuditReport {
  beltVariant: F1BeltVariant;
  m4Config: F1M4GearConfig;
  beltCode: string;
  beltTeeth: number;
  centerDistMm: number;
  m3Rpm: number;
  beltSpeedMmS: number;
  paddleSyncNote: string;
  totalDynamicSamples: number;
  uniformSampleCount: number;
  transitionSampleCount: number;
  stowedBbox: StowedBboxReport;
  worstStatic: CollisionFinding | null;
  worstBallPair: CollisionFinding | null;
  worstBallObstacle: CollisionFinding | null;
  worstMovingPart: CollisionFinding | null;
  assistRollerSummary: {
    axisZ: number;
    slideTravelMm: number;
    maxUsedLiftMm: number;
    minGapToBallMm: number;
    minGapToFrontRollerMm: number;
    frontRollerAtTimeS: number;
  };
  s3Summary: {
    minFrontPinGapMm: number;
    minRearPinGapMm: number;
    frontPinAtTimeS: number;
    rearPinAtTimeS: number;
  };
  staticClashes: CollisionFinding[];
  dynamicClashes: CollisionFinding[];
  tightWarnings: CollisionFinding[];
  intentionalExclusions: string[];
  overallStatus: 'CLASH' | 'TIGHT' | 'CLEAR_GEOMETRY';
  scopeNote: string;
  elapsedMs: number;
  m3ImprovedAudit?: {
    wedgeClearanceMm: number;
    wedgeMinY: number;
    petMinScoopGapMm: number;
    petMinAssistGapMm: number;
    petCurveLenErrMm: number;
    beltPlaneGapToGt2290Mm: number;
    beltLengthErrMaxMm: number;
    beltMinIdlerUpperGapMm: number;
    beltAllPosesValid: boolean;
    beltWorstIssue: string | null;
    slotFrontTolMm: string;
    slotAssistTolMm: string;
    ratioId: string;
    qa4HoodPaddleGapMm: number;
    qa4BladeToMouthMinGapMm: number;
    qa4BladeToWedgeMinGapMm: number;
    qa4BladeToRollerArmMinGapMm: number;
    qa4BladeToRollerBotMinGapMm: number;
    qa4HousingToV22MinGapMm: number;
    qa4HousingToWheelMinGapMm: number;
    qa4FenderToHousingMinGapMm: number;
    qa4FenderToWheelMinGapMm: number;
    qa4Ball9LatchGapMm: number;
    qa4GateStowedMaxZMm: number;
    qa4GateDeployedMaxZMm: number;
    qa4GateDeployedMaxXMm: number;
    qa4ExitLaneNote: string;
    qa4ThroatWidthMm: number;
  };
}

const INTENTIONAL_EXCLUSIONS: string[] = [
  'Bóng ↔ sàn miệng/phễu/máng U/máng S1/khay nhận (tiếp xúc lăn chủ ý)',
  'Bóng ↔ con lăn mềm trước Ø60 khi nhún ≤6 mm (ép mềm chủ ý tối đa 3.5 mm)',
  'Bóng ↔ con lăn phụ Ø22 khi gối trượt nhún dọc ≤8 mm (tiếp tuyến 0 mm, chưa tính độ nén mút thật)',
  'Bóng ↔ cánh gạt nâng khi ở giai đoạn elevating/cresting (ôm bóng chủ ý)',
  'Bánh xe Ø65 ↔ mặt sân Y=0 (chạm đất)',
  'Vít M3 / khớp nối / trục D-flat / gối bi ↔ lỗ nôi gá cùng cụm',
];

function signedBoxGap(a: THREE.Box3, b: THREE.Box3): number {
  const dx = Math.max(a.min.x - b.max.x, b.min.x - a.max.x);
  const dy = Math.max(a.min.y - b.max.y, b.min.y - a.max.y);
  const dz = Math.max(a.min.z - b.max.z, b.min.z - a.max.z);
  const maxSep = Math.max(dx, dy, dz);
  if (maxSep > 0) {
    return Math.hypot(Math.max(0, dx), Math.max(0, dy), Math.max(0, dz));
  }
  return maxSep;
}

function signedSphereBoxGap(center: THREE.Vector3, radius: number, box: THREE.Box3): number {
  const cx = Math.max(box.min.x, Math.min(center.x, box.max.x));
  const cy = Math.max(box.min.y, Math.min(center.y, box.max.y));
  const cz = Math.max(box.min.z, Math.min(center.z, box.max.z));
  return Math.hypot(center.x - cx, center.y - cy, center.z - cz) - radius;
}

function classify(gapMm: number): CollisionFinding['severity'] {
  if (gapMm < -0.5) return 'clash';
  if (gapMm < 2.0) return 'tight';
  return 'ok';
}

function worldBoxOf(obj: THREE.Object3D): THREE.Box3 {
  const b = new THREE.Box3();
  obj.updateWorldMatrix(true, true);
  b.setFromObject(obj);
  return b;
}

function computeStowedBbox(v22Root: THREE.Object3D, f1: F1FullRobotHandle): StowedBboxReport {
  const box = new THREE.Box3();
  v22Root.updateWorldMatrix(true, true);
  f1.robotGroup.updateWorldMatrix(true, true);

  const includeVisible = (obj: THREE.Object3D) => {
    obj.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      let p: THREE.Object3D | null = child;
      while (p) {
        if (!p.visible) return;
        p = p.parent;
      }
      if (child.name === 'fanroc_floor' || child.name.startsWith('wire_')) return;
      const b = new THREE.Box3().setFromObject(child);
      if (!b.isEmpty()) box.union(b);
    });
  };
  includeVisible(v22Root);
  includeVisible(f1.robotGroup);

  const size = new THREE.Vector3();
  box.getSize(size);
  return {
    minX: Number(box.min.x.toFixed(1)),
    maxX: Number(box.max.x.toFixed(1)),
    minY: Number(box.min.y.toFixed(1)),
    maxY: Number(box.max.y.toFixed(1)),
    minZ: Number(box.min.z.toFixed(1)),
    maxZ: Number(box.max.z.toFixed(1)),
    widthX: Number(size.x.toFixed(1)),
    heightY: Number(size.y.toFixed(1)),
    depthZ: Number(size.z.toFixed(1)),
    withinTarget:
      size.x <= F1_TARGET_ENVELOPE_MM.widthX &&
      size.z <= F1_TARGET_ENVELOPE_MM.depthZ &&
      size.y <= F1_TARGET_ENVELOPE_MM.heightY,
  };
}

/** Tạo danh sách mốc thời gian dày: ≥1000 mẫu đều + toàn bộ mốc đổi trạng thái chính xác */
export function buildF1AuditTimestamps(
  uniformCount = F1_AUDIT_UNIFORM_SAMPLES,
  variant: F1BeltVariant = '610',
  m3Rpm: number = DEFAULT_F1_M3_RPM
): {
  timestamps: number[];
  uniformCount: number;
  transitionCount: number;
} {
  const actualUniform = Math.max(1000, uniformCount);
  const transitions = getF1FullTransitionTimestamps(variant, m3Rpm);
  const totalDur = transitions[transitions.length - 1] ?? 30;
  const raw: number[] = [];
  for (let i = 0; i < actualUniform; i++) {
    raw.push((i / (actualUniform - 1)) * totalDur);
  }
  for (const t of transitions) raw.push(t);
  raw.sort((a, b) => a - b);
  const merged: number[] = [];
  for (const t of raw) {
    if (merged.length === 0 || t - merged[merged.length - 1] > 1e-4) {
      merged.push(t);
    }
  }
  return {
    timestamps: merged,
    uniformCount: actualUniform,
    transitionCount: transitions.length,
  };
}

/**
 * Chạy kiểm tra va chạm THẬT theo matrixWorld (≥1000 mẫu đều + mốc đổi trạng thái).
 * Dùng CHUNG cho cả lúc load lẫn khi bấm "Quét lại".
 */
export function runF1CollisionAudit(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle,
  uniformCount = F1_AUDIT_UNIFORM_SAMPLES,
  m3Rpm: F1M3Rpm | number = DEFAULT_F1_M3_RPM
): F1CollisionAuditReport {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const variant = f1.variant;
  const cfg = getF1BeltConfig(variant);
  const { timestamps, uniformCount: actualUniform, transitionCount } =
    buildF1AuditTimestamps(uniformCount, variant, m3Rpm);

  const restState = computeF1FullFrame(0, variant, 'auto', [], m3Rpm);
  f1.applyFrame(restState, 0);
  f1.setChuteStowed(true);
  const stowedBbox = computeStowedBbox(v22Root, f1);
  f1.setChuteStowed(false);

  // 1. KIỂM TRA TĨNH
  const mountIds: F1MountId[] = ['M1', 'M2', 'M3', 'M4', 'S1', 'S2', 'S3', 'S4', 'S5'];
  const mountBoxes: { id: F1MountId; box: THREE.Box3 }[] = mountIds.map((id) => ({
    id,
    box: worldBoxOf(f1.mountGroups[id]),
  }));

  const staticFindings: CollisionFinding[] = [];
  for (let i = 0; i < mountBoxes.length; i++) {
    for (let j = i + 1; j < mountBoxes.length; j++) {
      const a = mountBoxes[i];
      const b = mountBoxes[j];
      const gap = signedBoxGap(a.box, b.box);
      staticFindings.push({
        category: 'static',
        pair: `Gá ${a.id} ↔ Gá ${b.id}`,
        minGapMm: Number(gap.toFixed(2)),
        severity: classify(gap),
      });
    }
  }

  const keyV22Boxes = [
    {
      name: 'Pin 18650 trái',
      box: new THREE.Box3(new THREE.Vector3(19, 12, -141), new THREE.Vector3(39, 32, -71)),
    },
    {
      name: 'Pin 18650 phải',
      box: new THREE.Box3(new THREE.Vector3(-39, 12, -141), new THREE.Vector3(-19, 32, -71)),
    },
    {
      name: 'Mạch PCB',
      box: new THREE.Box3(new THREE.Vector3(-43, 69, -127), new THREE.Vector3(43, 83, -65)),
    },
    {
      name: 'Cột leo (thân dưới)',
      box: new THREE.Box3(new THREE.Vector3(-11, 20, -135), new THREE.Vector3(11, 440, -113)),
    },
  ];

  for (const m of mountIds) {
    let bodyMesh: THREE.Object3D | undefined;
    f1.mountGroups[m].traverse((o) => {
      if (!bodyMesh && o.name === `${m}_gearbox_body`) bodyMesh = o;
      if (!bodyMesh && o.name === `${m}_body`) bodyMesh = o;
    });
    const checkBox = bodyMesh ? worldBoxOf(bodyMesh) : worldBoxOf(f1.mountGroups[m]);
    for (const obs of keyV22Boxes) {
      const gap = signedBoxGap(checkBox, obs.box);
      staticFindings.push({
        category: 'static',
        pair: `Thân ${m} ↔ ${obs.name}`,
        minGapMm: Number(gap.toFixed(2)),
        severity: classify(gap),
      });
    }
  }

  // Máng U (cung sau R60) vs cột leo
  const uChannelObj = f1.robotGroup.getObjectByName('f1_u_trough_channel');
  if (uChannelObj) {
    const mastBox = keyV22Boxes[3].box;
    let minMastUGap = Infinity;
    const sampleGeo = (uChannelObj as THREE.Mesh).geometry;
    const posAttr = sampleGeo.attributes.position;
    const vtx = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i += 4) {
      vtx.fromBufferAttribute(posAttr, i).applyMatrix4(uChannelObj.matrixWorld);
      const d = signedSphereBoxGap(vtx, 0, mastBox);
      if (d < minMastUGap) minMastUGap = d;
    }
    staticFindings.push({
      category: 'static',
      pair: 'Máng U (cung sau R60) ↔ Cột leo',
      minGapMm: Number(minMastUGap.toFixed(2)),
      severity: classify(minMastUGap),
    });
  }

  // Cụm tời M4 hai cấp bánh răng (Cấu hình B hoặc A) ↔ Pin, PCB, Cột leo, M1, M2, S5
  const winchPartNames = [
    'f1_m4_post_right',
    'f1_m4_post_left',
    'f1_m4_drum',
    'f1_m4_ratchet_18t',
    'f1_m4_gear_16t_s1',
    'f1_m4_gear_48t_s1',
    'f1_m4_gear_18t_s1',
    'f1_m4_gear_54t',
    'f1_m4_gear_18t_s2',
    'f1_m4_gear_48t',
    'f1_m4_cradle_riser',
    'f1_m4_top_bridge',
    'f1_m4_dead_anchor',
    'f1_m4_dead_anchor_arm',
    'f1_m4_dead_anchor_flange',
  ];
  const winchRefObstacles: { name: string; box: THREE.Box3 }[] = [...keyV22Boxes];
  for (const refId of ['M1', 'M2', 'S5'] as const) {
    const body =
      f1.mountGroups[refId].getObjectByName(`${refId}_gearbox_body`) ??
      f1.mountGroups[refId].getObjectByName(`${refId}_body`) ??
      f1.mountGroups[refId];
    winchRefObstacles.push({ name: `Thân ${refId}`, box: worldBoxOf(body) });
  }
  for (const wn of winchPartNames) {
    const obj = f1.robotGroup.getObjectByName(wn);
    if (!obj) continue;
    const wb = worldBoxOf(obj);
    for (const obs of winchRefObstacles) {
      const gap = signedBoxGap(wb, obs.box);
      staticFindings.push({
        category: 'static',
        pair: `${wn} ↔ ${obs.name}`,
        minGapMm: Number(gap.toFixed(2)),
        severity: classify(gap),
      });
    }
  }

  // 2. KIỂM TRA ĐỘNG TRÊN TOÀN BỘ MỐC DÀY (≥1000 đều + mốc đổi trạng thái)
  let worstBallPairGap = Infinity;
  let worstBallPairAt = 0;
  let worstBallPairName = 'Bóng ↔ Bóng';

  let worstBallObsGap = Infinity;
  let worstBallObsAt = 0;
  let worstBallObsName = 'Bóng ↔ Vật cản';

  let worstMoveGap = Infinity;
  let worstMoveAt = 0;
  let worstMoveName = 'Bộ phận chuyển động ↔ Bóng/Con lăn';

  // Theo dõi riêng con lăn phụ Ø22 trên gối trượt nhún 8 mm
  let maxAssistLiftUsed = 0;
  let minAssistToBallGap = Infinity;
  let minAssistToFrontGap = Infinity;
  let minAssistToFrontAt = 0;

  // Theo dõi riêng 2 chốt bập bênh S3 MG90S
  let minS3FrontGap = Infinity;
  let minS3RearGap = Infinity;
  let minS3FrontAt = 0;
  let minS3RearAt = 0;

  const catchWallObj = f1.robotGroup.getObjectByName('f1_crest_catch_wall');
  const catchWallBox = catchWallObj ? worldBoxOf(catchWallObj) : null;

  const staticObstaclesForBalls: { name: string; box: THREE.Box3 }[] = [
    ...keyV22Boxes,
    ...(catchWallBox ? [{ name: 'Vách hứng đỉnh', box: catchWallBox }] : []),
    ...mountIds
      .filter((id) => id !== 'S3')
      .map((id) => {
        const body =
          f1.mountGroups[id].getObjectByName(`${id}_body`) ??
          f1.mountGroups[id].getObjectByName(`${id}_gearbox_body`) ??
          f1.mountGroups[id];
        return { name: `Động cơ ${id}`, box: worldBoxOf(body) };
      }),
  ];

  const vCenter = new THREE.Vector3();
  const s3BodyObj = f1.mountGroups.S3.getObjectByName('S3_body');
  const s3BodyBox = s3BodyObj ? worldBoxOf(s3BodyObj) : null;
  const s3FrontPin = f1.movingGroups.s3Rocker.getObjectByName('f1_s3_front_pin');
  const s3RearPin = f1.movingGroups.s3Rocker.getObjectByName('f1_s3_rear_pin');
  const fPos = new THREE.Vector3();
  const rPos = new THREE.Vector3();

  const aHalfLen = F1_SPEC.assistRollerLen / 2;

  for (let s = 0; s < timestamps.length; s++) {
    const t = timestamps[s];
    const st = computeF1FullFrame(t, variant, 'auto', [], m3Rpm);
    f1.applyFrame(st, t * 4.5);
    f1.robotGroup.updateWorldMatrix(true, true);

    if (st.assistLiftMm > maxAssistLiftUsed) maxAssistLiftUsed = st.assistLiftMm;

    // 2a. Bóng ↔ Bóng (Ø40)
    for (let i = 0; i < st.balls.length; i++) {
      for (let j = i + 1; j < st.balls.length; j++) {
        const a = st.balls[i];
        const b = st.balls[j];
        const gap = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) - F1_SPEC.ballDiameter;
        if (gap < worstBallPairGap) {
          worstBallPairGap = gap;
          worstBallPairAt = t;
          worstBallPairName = `Bóng #${a.id} ↔ Bóng #${b.id}`;
        }
      }
    }

    // 2b. Bóng ↔ Vật cản tĩnh (pin, PCB, cột leo, vách hứng đỉnh, thân động cơ)
    const aY = F1_SPEC.assistRollerY + st.assistLiftMm;
    const fY = F1_SPEC.frontRollerY + st.rollerLiftMm;
    const dFrontAssist =
      Math.hypot(fY - aY, F1_SPEC.frontRollerZ - F1_SPEC.assistRollerZ) -
      (F1_SPEC.frontRollerR + F1_SPEC.assistRollerR);
    if (dFrontAssist < minAssistToFrontGap) {
      minAssistToFrontGap = dFrontAssist;
      minAssistToFrontAt = t;
    }
    if (dFrontAssist < worstMoveGap) {
      worstMoveGap = dFrontAssist;
      worstMoveAt = t;
      worstMoveName = 'Con lăn phụ Ø22 ↔ Con lăn trước Ø60';
    }

    for (const b of st.balls) {
      vCenter.set(b.x, b.y, b.z);
      for (const obs of staticObstaclesForBalls) {
        const gap = signedSphereBoxGap(vCenter, F1_SPEC.ballRadius, obs.box);
        if (gap < worstBallObsGap) {
          worstBallObsGap = gap;
          worstBallObsAt = t;
          worstBallObsName = `Bóng #${b.id} ↔ ${obs.name}`;
        }
      }
      if (s3BodyBox) {
        const gapS3 = signedSphereBoxGap(vCenter, F1_SPEC.ballRadius, s3BodyBox);
        if (gapS3 < worstBallObsGap) {
          worstBallObsGap = gapS3;
          worstBallObsAt = t;
          worstBallObsName = `Bóng #${b.id} ↔ Thân S3 MG90S`;
        }
      }
      // Con lăn phụ Ø22 (đã nhún theo gối trượt) ↔ bóng
      const clampedX = Math.max(
        F1_SPEC.assistRollerX - aHalfLen,
        Math.min(b.x, F1_SPEC.assistRollerX + aHalfLen)
      );
      const dAssistBall =
        Math.hypot(b.x - clampedX, b.y - aY, b.z - F1_SPEC.assistRollerZ) -
        (F1_SPEC.assistRollerR + F1_SPEC.ballRadius);
      if (dAssistBall < minAssistToBallGap) minAssistToBallGap = dAssistBall;
      if (dAssistBall < worstMoveGap) {
        worstMoveGap = dAssistBall;
        worstMoveAt = t;
        worstMoveName = `Con lăn phụ Ø22 ↔ Bóng #${b.id}`;
      }
    }

    // 2c. Tay đòn S3 MG90S (chốt trụ ngang Ø4 dài 34) ↔ bóng đang đợi trong máng U
    if (s3FrontPin && s3RearPin) {
      s3FrontPin.getWorldPosition(fPos);
      s3RearPin.getWorldPosition(rPos);
      const pinHalfLenX = 17;
      const pinR = 2.0;
      const cylSphereGap = (pinCenter: THREE.Vector3, ballCenter: THREE.Vector3) => {
        const clampedX = Math.max(
          pinCenter.x - pinHalfLenX,
          Math.min(ballCenter.x, pinCenter.x + pinHalfLenX)
        );
        return (
          Math.hypot(
            ballCenter.x - clampedX,
            ballCenter.y - pinCenter.y,
            ballCenter.z - pinCenter.z
          ) -
          (F1_SPEC.ballRadius + pinR)
        );
      };
      for (const b of st.balls) {
        if (b.stage !== 'in_u' && b.stage !== 'chuting') continue;
        vCenter.set(b.x, b.y, b.z);
        const gf = cylSphereGap(fPos, vCenter);
        const gr = cylSphereGap(rPos, vCenter);
        if (gf < minS3FrontGap) {
          minS3FrontGap = gf;
          minS3FrontAt = t;
        }
        if (gr < minS3RearGap) {
          minS3RearGap = gr;
          minS3RearAt = t;
        }
        const minG = Math.min(gf, gr);
        if (minG < worstMoveGap) {
          worstMoveGap = minG;
          worstMoveAt = t;
          worstMoveName =
            gf <= gr
              ? `Chốt trước S3 MG90S ↔ Bóng #${b.id}`
              : `Chốt sau S3 MG90S ↔ Bóng #${b.id}`;
        }
      }
    }
  }

  f1.applyFrame(restState, 0);

  // 3. KIỂM TRA RIÊNG CƠ KHÍ M3 CẢI TIẾN (nêm đáy phẳng, PET 0.15, rãnh trượt, đai phụ + tăng đai 2 trục)
  let m3ImprovedAudit: F1CollisionAuditReport['m3ImprovedAudit'];
  if (f1.m3Variant === 'improved' && f1.m3ImprovedOpts) {
    const imp = f1.m3ImprovedOpts;
    const wedge = buildWedgeGeometry(imp.wedgeClearanceMm);
    const pet = auditPetFlapTrajectory(imp.wedgeClearanceMm);
    const cmp = compareSecondaryRatios(m3Rpm);
    const activeRatioRow = cmp.find((r) => r.ratioId === imp.secondaryRatio) ?? cmp[0];
    let maxBeltLenErr = 0;
    for (let lf = 0; lf <= M3_IMP_CONST.frontMaxLiftMm; lf += 2) {
      for (let la = 0; la <= M3_IMP_CONST.assistMaxLiftMm; la += 2) {
        const pose = solveSecondaryBeltGeometry(imp.secondaryRatio, lf, la);
        maxBeltLenErr = Math.max(maxBeltLenErr, Math.abs(pose.lengthErrorMm));
      }
    }
    const beltPlaneGap =
      M3_IMP_CONST.secondaryBeltPlaneX -
      M3_IMP_CONST.secondaryBeltWidthMm / 2 -
      (M3_IMP_CONST.gt2290PlaneX + 3.0);

    staticFindings.push(
      {
        category: 'static',
        pair: `Nêm đáy phẳng (${imp.wedgeClearanceMm.toFixed(1)}mm) ↔ Mặt sân Y=0`,
        minGapMm: Number(wedge.minY.toFixed(2)),
        severity: wedge.minY < 0 ? 'clash' : wedge.minY < 0.4 ? 'tight' : 'ok',
      },
      {
        category: 'static',
        pair: 'Lá PET 0.15mm (quỹ đạo -2°..86°) ↔ Mặt máng dốc',
        minGapMm: pet.minGapToScoopMm,
        severity: classify(pet.minGapToScoopMm),
      },
      {
        category: 'static',
        pair: 'Lá PET 0.15mm (quỹ đạo -2°..86°) ↔ Rulo phụ Ø32',
        minGapMm: pet.minGapToAssistRollerMm,
        severity: classify(pet.minGapToAssistRollerMm),
      },
      {
        category: 'static',
        pair: `Đai phụ ${activeRatioRow.label} (X=+93) ↔ Đai GT2-290 (X=-83.5)`,
        minGapMm: Number(beltPlaneGap.toFixed(1)),
        severity: classify(beltPlaneGap),
      },
      {
        category: 'static',
        pair: `Puly tăng đai ${activeRatioRow.label} ↔ Nhánh trên đai phụ`,
        minGapMm: activeRatioRow.minIdlerUpperGapMm,
        severity: activeRatioRow.allPosesValidOnTarget ? classify(activeRatioRow.minIdlerUpperGapMm) : 'clash',
        note: activeRatioRow.worstIssue ?? undefined,
      },
      {
        category: 'static',
        pair: 'Mui cong đỉnh QA4 ↔ 5 cánh L GT2-610',
        minGapMm: computeCrestHoodPaddleClearanceMm(),
        severity: classify(computeCrestHoodPaddleClearanceMm()),
      }
    );

    const sg = computeSlideGateClearanceReport();
    const ball9Gap = computeBall9ClearanceAtLatchMm();
    staticFindings.push(
      {
        category: 'static',
        pair: 'Cửa trượt +30° (toàn hành trình) ↔ Vách miệng ±85',
        minGapMm: sg.bladeToMouthMinGapMm,
        severity: classify(sg.bladeToMouthMinGapMm),
      },
      {
        category: 'static',
        pair: 'Cửa trượt +30° (toàn hành trình) ↔ Mũi nêm Z=132',
        minGapMm: sg.bladeToWedgeMinGapMm,
        severity: classify(sg.bladeToWedgeMinGapMm),
      },
      {
        category: 'static',
        pair: 'Cửa trượt +30° (toàn hành trình) ↔ Gối rãnh rulo X=−89',
        minGapMm: sg.bladeToRollerArmMinGapMm,
        severity: classify(sg.bladeToRollerArmMinGapMm),
      },
      {
        category: 'static',
        pair: 'Cửa trượt +30° (toàn hành trình) ↔ Đáy rulo trước Ø60 (Y=32)',
        minGapMm: sg.bladeToRollerBotMinGapMm,
        severity: classify(sg.bladeToRollerBotMinGapMm),
      },
      {
        category: 'static',
        pair: 'Hộp dẫn cửa trượt ↔ Sàn V22 (Y=35..41, Z=62..98)',
        minGapMm: sg.housingToV22ShelfMinGapMm,
        severity: classify(sg.housingToV22ShelfMinGapMm),
      },
      {
        category: 'static',
        pair: 'Hộp dẫn cửa trượt ↔ Bánh phải (Z=−37.5)',
        minGapMm: sg.housingToWheelMinGapMm,
        severity: classify(sg.housingToWheelMinGapMm),
      },
      {
        category: 'static',
        pair: 'Mặt chặn tĩnh −X (Z=102..104) ↔ Hộp dẫn cửa trượt',
        minGapMm: sg.fenderToHousingMinGapMm,
        severity: classify(sg.fenderToHousingMinGapMm),
      },
      {
        category: 'static',
        pair: 'Mặt chặn tĩnh −X ↔ Bánh phải (Z=−37.5)',
        minGapMm: sg.fenderToWheelMinGapMm,
        severity: classify(sg.fenderToWheelMinGapMm),
      },
      {
        category: 'static',
        pair: 'Cửa trượt +30° ↔ Lưng bóng #9 tại mốc chốt Z=108',
        minGapMm: ball9Gap,
        severity: classify(ball9Gap),
      }
    );

    m3ImprovedAudit = {
      wedgeClearanceMm: imp.wedgeClearanceMm,
      wedgeMinY: wedge.minY,
      petMinScoopGapMm: pet.minGapToScoopMm,
      petMinAssistGapMm: pet.minGapToAssistRollerMm,
      petCurveLenErrMm: pet.curveLengthErrorMm,
      beltPlaneGapToGt2290Mm: Number(beltPlaneGap.toFixed(1)),
      beltLengthErrMaxMm: Number(maxBeltLenErr.toFixed(3)),
      beltMinIdlerUpperGapMm: activeRatioRow.minIdlerUpperGapMm,
      beltAllPosesValid: activeRatioRow.allPosesValidOnTarget,
      beltWorstIssue: activeRatioRow.worstIssue,
      slotFrontTolMm: `Ø${(M3_IMP_CONST.frontShaftDiaMm + M3_IMP_CONST.frontSlotTolMm).toFixed(2)}×${M3_IMP_CONST.frontMaxLiftMm}`,
      slotAssistTolMm: `Ø${(M3_IMP_CONST.assistShaftDiaMm + M3_IMP_CONST.assistSlotTolMm).toFixed(2)}×${M3_IMP_CONST.assistMaxLiftMm}`,
      ratioId: imp.secondaryRatio,
      qa4HoodPaddleGapMm: computeCrestHoodPaddleClearanceMm(),
      qa4BladeToMouthMinGapMm: sg.bladeToMouthMinGapMm,
      qa4BladeToWedgeMinGapMm: sg.bladeToWedgeMinGapMm,
      qa4BladeToRollerArmMinGapMm: sg.bladeToRollerArmMinGapMm,
      qa4BladeToRollerBotMinGapMm: sg.bladeToRollerBotMinGapMm,
      qa4HousingToV22MinGapMm: sg.housingToV22ShelfMinGapMm,
      qa4HousingToWheelMinGapMm: sg.housingToWheelMinGapMm,
      qa4FenderToHousingMinGapMm: sg.fenderToHousingMinGapMm,
      qa4FenderToWheelMinGapMm: sg.fenderToWheelMinGapMm,
      qa4Ball9LatchGapMm: ball9Gap,
      qa4GateStowedMaxZMm: sg.stowedMaxZMm,
      qa4GateDeployedMaxZMm: sg.deployedMaxZMm,
      qa4GateDeployedMaxXMm: sg.deployedMaxXMm,
      qa4ExitLaneNote: sg.exitLaneNote,
      qa4ThroatWidthMm: f1.funnelThroatWidthMm,
    };
  }

  const staticClashes = staticFindings.filter((f) => f.severity === 'clash');
  const tightWarnings = staticFindings.filter((f) => f.severity === 'tight');

  const worstStatic =
    staticFindings.length > 0
      ? staticFindings.reduce((a, b) => (a.minGapMm < b.minGapMm ? a : b))
      : null;

  const worstBallPair: CollisionFinding = {
    category: 'dynamic_ball',
    pair: worstBallPairName,
    minGapMm: Number(worstBallPairGap.toFixed(2)),
    atTimeS: Number(worstBallPairAt.toFixed(2)),
    severity: classify(worstBallPairGap),
  };

  const worstBallObstacle: CollisionFinding = {
    category: 'dynamic_part',
    pair: worstBallObsName,
    minGapMm: Number(worstBallObsGap.toFixed(2)),
    atTimeS: Number(worstBallObsAt.toFixed(2)),
    severity: classify(worstBallObsGap),
  };

  const worstMovingPart: CollisionFinding = {
    category: 'dynamic_part',
    pair: worstMoveName,
    minGapMm: Number(worstMoveGap.toFixed(2)),
    atTimeS: Number(worstMoveAt.toFixed(2)),
    severity: classify(worstMoveGap),
  };

  const dynamicClashes = [worstBallPair, worstBallObstacle, worstMovingPart].filter(
    (f) => f.severity === 'clash'
  );
  if (worstBallPair.severity === 'tight') tightWarnings.push(worstBallPair);
  if (worstBallObstacle.severity === 'tight') tightWarnings.push(worstBallObstacle);
  if (worstMovingPart.severity === 'tight') tightWarnings.push(worstMovingPart);

  const overallStatus: F1CollisionAuditReport['overallStatus'] =
    staticClashes.length > 0 || dynamicClashes.length > 0 || !stowedBbox.withinTarget
      ? 'CLASH'
      : tightWarnings.length > 0
        ? 'TIGHT'
        : 'CLEAR_GEOMETRY';

  const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    beltVariant: variant,
    m4Config: f1.m4Config,
    beltCode: cfg.beltCode,
    beltTeeth: cfg.beltTeeth,
    centerDistMm: cfg.centerDistMm,
    m3Rpm,
    beltSpeedMmS: Number(beltSpeedFromM3Rpm(m3Rpm).toFixed(2)),
    paddleSyncNote: cfg.paddleSyncNote,
    totalDynamicSamples: timestamps.length,
    uniformSampleCount: actualUniform,
    transitionSampleCount: transitionCount,
    stowedBbox,
    worstStatic,
    worstBallPair,
    worstBallObstacle,
    worstMovingPart,
    assistRollerSummary: {
      axisZ: F1_SPEC.assistRollerZ,
      slideTravelMm: F1_SPEC.assistRollerMaxLift,
      maxUsedLiftMm: Number(maxAssistLiftUsed.toFixed(2)),
      minGapToBallMm: Number(minAssistToBallGap.toFixed(2)),
      minGapToFrontRollerMm: Number(minAssistToFrontGap.toFixed(2)),
      frontRollerAtTimeS: Number(minAssistToFrontAt.toFixed(2)),
    },
    s3Summary: {
      minFrontPinGapMm: Number(minS3FrontGap.toFixed(2)),
      minRearPinGapMm: Number(minS3RearGap.toFixed(2)),
      frontPinAtTimeS: Number(minS3FrontAt.toFixed(2)),
      rearPinAtTimeS: Number(minS3RearAt.toFixed(2)),
    },
    staticClashes,
    dynamicClashes,
    tightWarnings,
    intentionalExclusions: INTENTIONAL_EXCLUSIONS,
    overallStatus,
    scopeNote:
      'Quét hình học Three.js theo matrixWorld (AABB/cầu & trụ-cầu) trên ≥1000 mẫu đều + mốc đổi trạng thái; chưa thay thế va chạm CAD/STL hay nén mút thật ở cửa thu.',
    elapsedMs: Math.round(t1 - t0),
    m3ImprovedAudit,
  };
}

export interface Qa5CollisionFinding {
  pair: string;
  minGapMm: number;
  atExtMm: number;
  severity: 'clash' | 'tight' | 'ok';
}

export interface Qa5CollisionAuditReport {
  barSection: Qa5BarSectionId;
  stowedMaxYMm: number;
  stowedWithin500Y: boolean;
  stowedBbox: { widthX: number; heightY: number; depthZ: number; withinTarget: boolean };
  cableMinDistToDrumMm: number;
  cableZeroCorePenetration: boolean;
  minOverlapAtLatchMm: number;
  findings: Qa5CollisionFinding[];
  clashes: Qa5CollisionFinding[];
  status: 'CLEAR' | 'TIGHT' | 'CLASH';
}

/**
 * Quét va chạm hình học QA5 toàn hành trình (ext = 0..260 mm) theo Box3 thật:
 * - Cánh tay móc vươn & móc đôi ↔ Máng U, mui đỉnh M3, tay cờ S4/S2, thanh xà Y=650
 * - Tang rỗng Ø24 ↔ cột leo & cáp 2:1 (kiểm không xuyên lõi)
 * - Bao hình thu gọn (Y ≤ 500 mm, X/Z ≤ 295 mm)
 */
export function auditQa5FullTravel(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle,
  barSection: Qa5BarSectionId = 'sq30'
): Qa5CollisionAuditReport {
  const prevQa5Vis = f1.qa5Group.visible;
  const prevBarVis = f1.qa5BarGroup.visible;
  const prevRobotY = f1.robotGroup.position.y;
  const prevV22Y = v22Root.position.y;
  const inner = f1.qa5Group.getObjectByName('qa5_mast_inner_group');
  const prevInnerY = inner ? inner.position.y : 0;

  f1.setQa5Visible(true, barSection);
  f1.setChuteStowed(true);
  f1.robotGroup.position.set(0, 0, 0);
  v22Root.position.set(0, 0, 0);
  if (inner) inner.position.y = 0;
  v22Root.updateWorldMatrix(true, true);
  f1.robotGroup.updateWorldMatrix(true, true);

  // Đo bao hình thu gọn QA5 (không tính xà Y=650 ngoài sân)
  const stowedBox = new THREE.Box3();
  const collectVis = (rootObj: THREE.Object3D) => {
    rootObj.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      let p: THREE.Object3D | null = child;
      while (p) {
        if (!p.visible) return;
        p = p.parent;
      }
      if (child.name === 'fanroc_floor' || child.name.startsWith('wire_') || child.name.startsWith('qa5_bar_')) return;
      const b = new THREE.Box3().setFromObject(child);
      if (!b.isEmpty()) stowedBox.union(b);
    });
  };
  collectVis(v22Root);
  collectVis(f1.robotGroup);
  const sz = new THREE.Vector3();
  stowedBox.getSize(sz);
  const stowedMaxYMm = Number(stowedBox.max.y.toFixed(1));
  const stowedWithin500Y = stowedMaxYMm <= 500;
  const stowedWithinTarget = sz.x <= 295 && sz.z <= 295 && sz.y <= 500;

  // Mở máng S1 và quét toàn hành trình cột ext = 0..260 (14 mốc)
  f1.setChuteStowed(false);
  const targets: { name: string; obj: THREE.Object3D | undefined }[] = [
    { name: 'Máng U', obj: f1.robotGroup.getObjectByName('f1_u_trough_channel') },
    { name: 'Mui đỉnh M3', obj: f1.robotGroup.getObjectByName('f1_hood_seg_0') ?? f1.robotGroup.getObjectByName('f1_crest_catch_wall') },
    { name: 'Gá S4 (tay cờ)', obj: f1.mountGroups.S4 },
    { name: 'Gá S2 (kẹp cờ)', obj: f1.mountGroups.S2 },
    { name: 'M4 Post Right', obj: f1.robotGroup.getObjectByName('f1_m4_post_right') },
    { name: 'M4 Post Left', obj: f1.robotGroup.getObjectByName('f1_m4_post_left') },
    { name: 'Bánh xe L', obj: f1.movingGroups.wheelL },
    { name: 'Bánh xe R', obj: f1.movingGroups.wheelR },
  ];
  const movingParts = ['qa5_cog_yoke_arm', 'qa5_yoke_gusset', 'qa5_hook_crossbeam', 'qa5_hook_l', 'qa5_hook_r'];
  const findingsMap = new Map<string, Qa5CollisionFinding>();

  const targetBoxes = targets
    .filter((t) => Boolean(t.obj))
    .map((t) => ({ name: t.name, box: worldBoxOf(t.obj!) }));

  let cableMinDist = Infinity;
  let cableZeroPen = true;
  for (let i = 0; i <= 13; i++) {
    const ext = (i / 13) * QA5_SPEC.maxMastExtMm;
    const c = computeQa5TangentCable2D(ext);
    cableMinDist = Math.min(cableMinDist, c.minDistSeg2ToDrumCenterMm);
    if (c.penetratesDrumCore) cableZeroPen = false;

    if (inner) inner.position.y = ext;
    f1.qa5Group.updateWorldMatrix(true, true);

    for (const partName of movingParts) {
      const partObj = f1.qa5Group.getObjectByName(partName);
      if (!partObj) continue;
      const pBox = worldBoxOf(partObj);
      for (const tb of targetBoxes) {
        const gap = signedBoxGap(pBox, tb.box);
        const key = `${partName} ↔ ${tb.name}`;
        const prev = findingsMap.get(key);
        if (!prev || gap < prev.minGapMm) {
          findingsMap.set(key, {
            pair: key,
            minGapMm: Number(gap.toFixed(2)),
            atExtMm: Number(ext.toFixed(0)),
            severity: classify(gap),
          });
        }
      }
    }
  }

  // Kiểm riêng tang rỗng Ø24 ↔ thành trước ống ngoài 22×22 & bạc đỉnh Y=417 (tránh AABB gộp giả!)
  const drumObj = f1.qa5Group.getObjectByName('qa5_hollow_drum_24');
  const outerFrontObj = f1.qa5Group.getObjectByName('qa5_outer_wall_f');
  const guideTopObj = f1.qa5Group.getObjectByName('qa5_guide_shoe_top');
  if (drumObj && outerFrontObj) {
    const gap = signedBoxGap(worldBoxOf(drumObj), worldBoxOf(outerFrontObj));
    findingsMap.set('Tang Ø24 ↔ Thành trước cột 22×22', {
      pair: 'Tang Ø24 ↔ Thành trước cột 22×22',
      minGapMm: Number(gap.toFixed(2)),
      atExtMm: 0,
      severity: classify(gap),
    });
  }
  if (drumObj && guideTopObj) {
    const gap = signedBoxGap(worldBoxOf(drumObj), worldBoxOf(guideTopObj));
    findingsMap.set('Tang Ø24 ↔ Bạc trượt đỉnh Y417', {
      pair: 'Tang Ø24 ↔ Bạc trượt đỉnh Y417',
      minGapMm: Number(gap.toFixed(2)),
      atExtMm: 0,
      severity: classify(gap),
    });
  }

  // Khôi phục trạng thái
  if (inner) inner.position.y = prevInnerY;
  f1.robotGroup.position.y = prevRobotY;
  v22Root.position.y = prevV22Y;
  f1.setQa5Visible(prevQa5Vis);
  f1.qa5BarGroup.visible = prevBarVis;

  const findings = Array.from(findingsMap.values()).sort((a, b) => a.minGapMm - b.minGapMm);
  const clashes = findings.filter((f) => f.severity === 'clash');
  const tight = findings.filter((f) => f.severity === 'tight');
  const design = computeQa5BomAndDesign(barSection);

  return {
    barSection,
    stowedMaxYMm,
    stowedWithin500Y,
    stowedBbox: {
      widthX: Number(sz.x.toFixed(1)),
      heightY: Number(sz.y.toFixed(1)),
      depthZ: Number(sz.z.toFixed(1)),
      withinTarget: stowedWithinTarget,
    },
    cableMinDistToDrumMm: Number(cableMinDist.toFixed(2)),
    cableZeroCorePenetration: cableZeroPen,
    minOverlapAtLatchMm: design.latchOverlapMm,
    findings: findings.slice(0, 10),
    clashes,
    status: clashes.length > 0 || !stowedWithinTarget || !cableZeroPen ? 'CLASH' : tight.length > 0 ? 'TIGHT' : 'CLEAR',
  };
}

export interface Qa6CollisionFinding {
  category: 'electronics' | 'm4_post' | 'harness' | 'drum_pulley';
  pair: string;
  minGapMm: number;
  atContext: string;
  severity: 'clash' | 'tight' | 'ok';
}

export interface Qa6WireClearanceRow {
  id: Qa6WireRouteId;
  minGapQa4Mm: number;
  qa4Blocker: string;
  minGapQa5Mm: number;
  qa5Blocker: string;
  severity: 'clash' | 'tight' | 'ok';
}

export interface Qa6CollisionAuditReport {
  m4Config: F1M4GearConfig;
  stowedBboxQa5Off: { widthX: number; heightY: number; depthZ: number; within295x500x295: boolean };
  stowedBbox: { widthX: number; heightY: number; depthZ: number; within295x500x295: boolean };
  electronicsFindings: Qa6CollisionFinding[];
  m4PostFindings: Qa6CollisionFinding[];
  wireClearances: Qa6WireClearanceRow[];
  minPowerSignalSepMm: number;
  closestPowerSignalPair: string;
  drumExitCheck: {
    turnsOnDrumAtMax: number;
    deadTurnsAtMax: number;
    preservesDeadTurns: boolean;
    flangeMarginMm: number;
    fitsInnerWidth: boolean;
    minTangentDistToCoreMm: number;
    zeroDrumPenetration: boolean;
  };
  clashCount: number;
  tightCount: number;
  /** Trạng thái trung thực từ đo đạc thật (KHÔNG gán PASS giả!) */
  status: 'CLASH' | 'TIGHT' | 'CLEAR';
}

/**
 * Quét giao thoa 3D THẬT cho QA6 Điện & giữ dây khi QA4 (nâng/gập S1) và QA5 (cột 0..260 mm) chuyển động:
 * - PCB 86×62×14 + khay thoáng, UBEC 44×18×26, công tắc đỏ, PS2 ↔ khung/pin/M3/M4/bánh răng
 * - Gối M4 trái/phải ↔ cross_mid & đế M2 (báo trung thực!)
 * - Từng tuyến dây W01..W08 + kẹp C ↔ các chi tiết chuyển động QA4 & QA5
 * - Tang xoắn Ø24 (3 vòng giữ + tiếp tuyến R_center 12.6) & bao tĩnh thực ≤ 295×500×295
 */
export function auditQa6Electrical(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle
): Qa6CollisionAuditReport {
  const prevQa5Vis = f1.qa5Group.visible;
  const prevBarVis = f1.qa5BarGroup.visible;
  const inner = f1.qa5Group.getObjectByName('qa5_mast_inner_group');
  const prevInnerY = inner ? inner.position.y : 0;

  const restState = computeF1FullFrame(0, f1.variant, 'auto', [], DEFAULT_F1_M3_RPM);
  f1.applyFrame(restState, 0);
  f1.setChuteStowed(true);
  const measureVisibleStowed = () => {
    const box = new THREE.Box3();
    const collectVis = (rootObj: THREE.Object3D) => {
      rootObj.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        let p: THREE.Object3D | null = child;
        while (p) {
          if (!p.visible) return;
          p = p.parent;
        }
        if (child.name === 'fanroc_floor' || child.name.startsWith('qa5_bar_')) return;
        const b = new THREE.Box3().setFromObject(child);
        if (!b.isEmpty()) box.union(b);
      });
    };
    collectVis(v22Root);
    collectVis(f1.robotGroup);
    const outSz = new THREE.Vector3();
    box.getSize(outSz);
    return {
      widthX: Number(outSz.x.toFixed(1)),
      heightY: Number(outSz.y.toFixed(1)),
      depthZ: Number(outSz.z.toFixed(1)),
      within295x500x295:
        outSz.x <= QA6_SPEC.envelopeLimitMm.widthX &&
        outSz.y <= QA6_SPEC.envelopeLimitMm.heightY &&
        outSz.z <= QA6_SPEC.envelopeLimitMm.depthZ,
    };
  };

  // 1a. Bao tĩnh thực khi QA5 TẮT (chuẩn F1-610 + QA4 + QA6: ~292.5×454.5×294 mm)
  f1.setQa5Visible(false);
  v22Root.updateWorldMatrix(true, true);
  f1.robotGroup.updateWorldMatrix(true, true);
  const stowedBboxQa5Off = measureVisibleStowed();

  // 1b. Bao tĩnh thực khi QA5 BẬT (thêm cụm cột/móc thu gọn: ~292.5×494.5×294 mm)
  f1.setQa5Visible(true, 'sq30');
  if (inner) inner.position.y = 0;
  v22Root.updateWorldMatrix(true, true);
  f1.robotGroup.updateWorldMatrix(true, true);
  const stowedBbox = measureVisibleStowed();
  const within295x500x295 = stowedBbox.within295x500x295 && stowedBboxQa5Off.within295x500x295;

  // Mở máng S1 để đo hoạt động
  f1.setChuteStowed(false);
  v22Root.updateWorldMatrix(true, true);
  f1.robotGroup.updateWorldMatrix(true, true);

  const getNamed = (nm: string) =>
    f1.robotGroup.getObjectByName(nm) ?? v22Root.getObjectByName(nm);

  // 2. Kiểm tra PCB, khay, UBEC, công tắc đỏ, PS2
  const elecPairs: [string, THREE.Object3D | undefined, string, THREE.Object3D | undefined][] = [
    ['PCB 86×62×14', getNamed('qa6_pcb_86x62x14'), 'Gối M4 phải', getNamed('f1_m4_post_right')],
    ['PCB 86×62×14', getNamed('qa6_pcb_86x62x14'), 'Gối M4 trái', getNamed('f1_m4_post_left')],
    ['PCB 86×62×14', getNamed('qa6_pcb_86x62x14'), 'Cột ngoài 22×22', getNamed('qa5_mast_outer_group')],
    ['PCB 86×62×14', getNamed('qa6_pcb_86x62x14'), 'Bánh răng M4 cấp 1', getNamed('f1_m4_gear_48t_s1') ?? getNamed('f1_m4_gear_54t')],
    ['PCB 86×62×14', getNamed('qa6_pcb_86x62x14'), 'Dầm cross_mid', getNamed('chassis_cross_mid')],
    ['Khay PCB nhẹ', getNamed('qa6_pcb_tray'), 'Gá M3', f1.mountGroups.M3],
    ['UBEC 44×18×26', getNamed('qa6_ubec_44x18x26'), 'PCB 86×62×14', getNamed('qa6_pcb_86x62x14')],
    ['UBEC 44×18×26', getNamed('qa6_ubec_44x18x26'), 'Gá M3', f1.mountGroups.M3],
    ['UBEC 44×18×26', getNamed('qa6_ubec_44x18x26'), 'Pin phải', getNamed('battery_holder_r')],
    ['Công tắc đỏ', getNamed('qa6_power_switch'), 'Gối M4 trái', getNamed('f1_m4_post_left')],
    ['Công tắc đỏ', getNamed('qa6_power_switch'), 'Dầm cross_rear', getNamed('chassis_cross_rear')],
    ['Module PS2', getNamed('qa6_ps2_receiver'), 'Gối M4 phải', getNamed('f1_m4_post_right')],
    ['Module PS2', getNamed('qa6_ps2_receiver'), 'Dầm cross_rear', getNamed('chassis_cross_rear')],
    ['Tang xoắn Ø24', getNamed('qa5_hollow_drum_24'), 'Thành trước cột', getNamed('qa5_outer_wall_f')],
    ['Puly móc rãnh U', getNamed('qa5_hook_pulley_r96'), 'Thanh chặn Ø2', getNamed('qa5_hook_pulley_keeper')],
  ];

  const collectChildMeshBoxes = (obj: THREE.Object3D): THREE.Box3[] => {
    const out: THREE.Box3[] = [];
    obj.traverse((child) => {
      if (child instanceof THREE.Mesh && child.visible) {
        const b = worldBoxOf(child);
        if (!b.isEmpty()) out.push(b);
      }
    });
    return out.length > 0 ? out : [worldBoxOf(obj)];
  };

  // Khe 3 trục thật giữa mọi cặp mesh con (không lọc va chạm, không báo âm giả góc rỗng chữ L)
  const signedMeshSetGap = (objA: THREE.Object3D, objB: THREE.Object3D): number => {
    const boxesA = collectChildMeshBoxes(objA);
    const boxesB = collectChildMeshBoxes(objB);
    let minGap = Infinity;
    for (const ba of boxesA) {
      for (const bb of boxesB) {
        const g = signedBoxGap(ba, bb);
        if (g < minGap) minGap = g;
      }
    }
    return minGap;
  };

  const electronicsFindings: Qa6CollisionFinding[] = [];
  for (const [nA, oA, nB, oB] of elecPairs) {
    if (!oA || !oB) continue;
    const gap = signedMeshSetGap(oA, oB);
    electronicsFindings.push({
      category: nA.startsWith('Tang') || nA.startsWith('Puly') ? 'drum_pulley' : 'electronics',
      pair: `${nA} ↔ ${nB}`,
      minGapMm: Number(gap.toFixed(2)),
      atContext: 'Tĩnh (S1 mở)',
      severity: classify(gap),
    });
  }

  // 3. Kiểm trung thực gối M4 (so 3 trục mọi mesh con thật của gối với cross_mid, M1, M2, Pin!)
  const m4PostPairs: [string, THREE.Object3D | undefined, string, THREE.Object3D | undefined][] = [
    ['Gối M4 trái', getNamed('f1_m4_post_left'), 'Dầm cross_mid', getNamed('chassis_cross_mid')],
    ['Gối M4 trái', getNamed('f1_m4_post_left'), 'Gá M1', f1.mountGroups.M1],
    ['Gối M4 phải', getNamed('f1_m4_post_right'), 'Dầm cross_mid', getNamed('chassis_cross_mid')],
    ['Gối M4 phải', getNamed('f1_m4_post_right'), 'Gá M2', f1.mountGroups.M2],
    ['Gối M4 trái', getNamed('f1_m4_post_left'), 'Pin trái', getNamed('battery_holder_l')],
    ['Gối M4 phải', getNamed('f1_m4_post_right'), 'Pin phải', getNamed('battery_holder_r')],
  ];
  const m4PostFindings: Qa6CollisionFinding[] = [];
  for (const [nA, oA, nB, oB] of m4PostPairs) {
    if (!oA || !oB) continue;
    const gap = signedMeshSetGap(oA, oB);
    m4PostFindings.push({
      category: 'm4_post',
      pair: `${nA} ↔ ${nB}`,
      minGapMm: Number(gap.toFixed(2)),
      atContext: 'Lắp tĩnh',
      severity: classify(gap),
    });
  }

  // 4. Đo khe thật của từng tuyến dây W01..W08 khi QA4 & QA5 chuyển động
  const routes = buildQa6WireRoutes(f1.m4Config);
  const harness = computeQa6HarnessMetrics(f1.m4Config);
  const wireClearances: Qa6WireClearanceRow[] = [];

  // Tập các vật thể chuyển động QA4 (cánh + rulo + S1) & QA5 (cột trong + cánh tay móc + tang)
  const qa4Movers: { name: string; box: THREE.Box3 }[] = [];
  for (const p of f1.movingGroups.paddles) qa4Movers.push({ name: 'Cánh GT2', box: worldBoxOf(p) });
  qa4Movers.push({ name: 'Rulo trước', box: worldBoxOf(f1.movingGroups.frontRoller) });

  const qa5MoversAtExts: { ext: number; name: string; box: THREE.Box3 }[] = [];
  for (const ext of [0, 130, 260]) {
    if (inner) inner.position.y = ext;
    f1.qa5Group.updateWorldMatrix(true, true);
    const arm = f1.qa5Group.getObjectByName('qa5_cog_yoke_arm');
    const hookL = f1.qa5Group.getObjectByName('qa5_hook_l');
    const hookR = f1.qa5Group.getObjectByName('qa5_hook_r');
    if (arm) qa5MoversAtExts.push({ ext, name: `Tay móc@${ext}`, box: worldBoxOf(arm) });
    if (hookL) qa5MoversAtExts.push({ ext, name: `Móc T@${ext}`, box: worldBoxOf(hookL) });
    if (hookR) qa5MoversAtExts.push({ ext, name: `Móc P@${ext}`, box: worldBoxOf(hookR) });
  }
  const drumBox = getNamed('qa5_hollow_drum_24') ? worldBoxOf(getNamed('qa5_hollow_drum_24')!) : null;
  if (drumBox) qa5MoversAtExts.push({ ext: 0, name: 'Tang Ø24', box: drumBox });

  const ptToBoxDist = (pt: THREE.Vector3, box: THREE.Box3, r: number) => {
    const cx = Math.max(box.min.x, Math.min(pt.x, box.max.x));
    const cy = Math.max(box.min.y, Math.min(pt.y, box.max.y));
    const cz = Math.max(box.min.z, Math.min(pt.z, box.max.z));
    return Math.hypot(pt.x - cx, pt.y - cy, pt.z - cz) - r;
  };

  for (const rSpec of routes) {
    let minQa4 = Infinity;
    let qa4Blocker = '—';
    let minQa5 = Infinity;
    let qa5Blocker = '—';
    for (const br of rSpec.branches) {
      const curve = new THREE.CatmullRomCurve3(br.points.map((p) => new THREE.Vector3(...p)));
      for (let i = 0; i <= 18; i++) {
        const pt = curve.getPoint(i / 18);
        for (const m of qa4Movers) {
          const g = ptToBoxDist(pt, m.box, br.radiusMm);
          if (g < minQa4) {
            minQa4 = g;
            qa4Blocker = m.name;
          }
        }
        for (const m of qa5MoversAtExts) {
          const g = ptToBoxDist(pt, m.box, br.radiusMm);
          if (g < minQa5) {
            minQa5 = g;
            qa5Blocker = m.name;
          }
        }
      }
    }
    const worst = Math.min(minQa4, minQa5);
    wireClearances.push({
      id: rSpec.id,
      minGapQa4Mm: Number(minQa4.toFixed(1)),
      qa4Blocker,
      minGapQa5Mm: Number(minQa5.toFixed(1)),
      qa5Blocker,
      severity: classify(worst),
    });
  }

  // 5. Kiểm tra tang xoắn Ø24 & 3 vòng giữ + tiếp tuyến R_center 12.60 ở maxExt=260 mm
  const drumAtMax = computeQa6HelicalDrumState(QA5_SPEC.maxMastExtMm);
  let minTanDist = Infinity;
  let zeroDrumPen = true;
  for (let ext = 0; ext <= QA5_SPEC.maxMastExtMm; ext += 20) {
    const c = computeQa5TangentCable2D(ext);
    minTanDist = Math.min(minTanDist, c.minDistSeg2ToDrumCenterMm);
    if (c.penetratesDrumCore) zeroDrumPen = false;
  }

  // Khôi phục trạng thái
  if (inner) inner.position.y = prevInnerY;
  f1.setQa5Visible(prevQa5Vis);
  f1.qa5BarGroup.visible = prevBarVis;

  const allFindings = [...electronicsFindings, ...m4PostFindings];
  const clashCount =
    allFindings.filter((f) => f.severity === 'clash').length +
    wireClearances.filter((w) => w.severity === 'clash').length;
  const tightCount =
    allFindings.filter((f) => f.severity === 'tight').length +
    wireClearances.filter((w) => w.severity === 'tight').length;

  return {
    m4Config: f1.m4Config,
    stowedBboxQa5Off,
    stowedBbox,
    electronicsFindings,
    m4PostFindings,
    wireClearances,
    minPowerSignalSepMm: harness.minPowerSignalSepMm,
    closestPowerSignalPair: harness.closestPowerSignalPair,
    drumExitCheck: {
      turnsOnDrumAtMax: drumAtMax.turnsOnDrum,
      deadTurnsAtMax: drumAtMax.deadTurnsRemaining,
      preservesDeadTurns: drumAtMax.preservesDeadTurns,
      flangeMarginMm: drumAtMax.flangeMarginMm,
      fitsInnerWidth: drumAtMax.fitsInnerWidth,
      minTangentDistToCoreMm: Number(minTanDist.toFixed(3)),
      zeroDrumPenetration: zeroDrumPen,
    },
    clashCount,
    tightCount,
    status: clashCount > 0 || !within295x500x295 || !zeroDrumPen ? 'CLASH' : tightCount > 0 ? 'TIGHT' : 'CLEAR',
  };
}

export interface Qa7MountContinuityRow {
  id: F1MountId;
  targetBeam: string;
  bodyActualMm: string;
  earActualMm: string;
  dimMatchesSpec: boolean;
  gapToTargetMm: number;
  status: 'SEATED' | 'TIGHT' | 'FLOATING' | 'CLASH';
  closestObstaclePair: string;
  closestObstacleGapMm: number;
  obstacleStatus: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa7ToolCheckRow {
  id: F1MountId;
  zoneName: string;
  minGapMm: number;
  blockerName: string;
  status: 'CLEAR' | 'TIGHT' | 'BLOCKED';
}

export interface Qa7FlagSweepRow {
  deg: number;
  s2WorldPos: [number, number, number];
  s2WorldPitchDeg: number;
  minGapToStaticMm: number;
  blocker: string;
  status: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa7WheelRevRow {
  mountId: 'M1' | 'M2';
  wheelName: string;
  minGapMm: number;
  worstAngleDeg: number;
  worstPair: string;
  perPartMinGapMm: {
    tire: number;
    rim: number;
    spokes: number;
    hub: number;
    bolts: number;
  };
  shaftOverhangMm: number;
  shaftHubEngagementMm: number;
  bearingStackMinGapMm: number;
  bearingStackWorstPair: string;
  missingDataNote: string;
  status: 'OK' | 'TIGHT' | 'CLASH';
}

export interface Qa7S2ContactRow {
  deg: number;
  bossToArmGapMm: number;
  bossToBridgeGapMm: number;
  contactAreaMm2: number;
  unloadedSideGapMm: number;
  status: 'HARD_CONTACT' | 'GAP' | 'CLASH';
}

export interface Qa7AuditReport {
  m4Config: F1M4GearConfig;
  stowedBboxQa5Off: { widthX: number; heightY: number; depthZ: number; within295x500x295: boolean };
  stowedBboxQa5On: { widthX: number; heightY: number; depthZ: number; within295x500x295: boolean };
  mounts: Qa7MountContinuityRow[];
  flagSweep: Qa7FlagSweepRow[];
  wheelFullRevChecks: Qa7WheelRevRow[];
  s2HardContactChecks: Qa7S2ContactRow[];
  toolChecks: Qa7ToolCheckRow[];
  floatingCount: number;
  clashCount: number;
  tightCount: number;
  blockedToolCount: number;
  status: 'CLASH' | 'FLOATING' | 'TIGHT' | 'CLEAR';
}

/**
 * Quét hình học 3D THẬT cho QA7 (9 gá động cơ & servo):
 * - Đo bao thân/tai thực tế từng motor/servo so với thông số TT 1:90 / MG996R / MG90S.
 * - Đo khoảng hở thực (3 trục) từ nhóm gá + đường truyền lực về dầm khung thật.
 * - Quét xung đột các trụ/tay nối QA7 với bánh xe, pin, PCB, bánh răng M4, băng nâng, máng U.
 * - Quét tay cờ S4 mang theo S2 ở 0° / 45° / 90° (xác minh S2 đi theo và giữ đứng 0°).
 * - Kiểm vùng chừa tua vít thực tế đối chiếu chi tiết chắn xung quanh.
 */
export function auditQa7Mounts(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle
): Qa7AuditReport {
  const prevQa5Vis = f1.qa5Group.visible;
  const prevBarVis = f1.qa5BarGroup.visible;
  const prevArmX = f1.qa7FlagArmPivot.rotation.x;
  const prevTipX = f1.qa7FlagTipHead.rotation.x;

  f1.setQa7Explode(0, 'ALL');
  f1.setQa7FlagArmDeg(0);
  const restState = computeF1FullFrame(0, f1.variant, 'auto', [], DEFAULT_F1_M3_RPM);
  f1.applyFrame(restState, 0);
  f1.setChuteStowed(true);

  const measureVisBbox = () => {
    v22Root.updateMatrixWorld(true);
    f1.robotGroup.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const walk = (rootObj: THREE.Object3D) => {
      rootObj.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        if (child.userData.qa7Role === 'toolZone') return;
        let p: THREE.Object3D | null = child;
        while (p) {
          if (!p.visible) return;
          p = p.parent;
        }
        if (child.name === 'fanroc_floor' || child.name.startsWith('qa5_bar_')) return;
        const b = new THREE.Box3().setFromObject(child);
        if (!b.isEmpty()) box.union(b);
      });
    };
    walk(v22Root);
    walk(f1.robotGroup);
    const sz = new THREE.Vector3();
    box.getSize(sz);
    return {
      widthX: Number(sz.x.toFixed(1)),
      heightY: Number(sz.y.toFixed(1)),
      depthZ: Number(sz.z.toFixed(1)),
      within295x500x295:
        sz.x <= QA6_SPEC.envelopeLimitMm.widthX &&
        sz.y <= QA6_SPEC.envelopeLimitMm.heightY &&
        sz.z <= QA6_SPEC.envelopeLimitMm.depthZ,
    };
  };

  f1.setQa5Visible(false);
  const stowedBboxQa5Off = measureVisBbox();
  f1.setQa5Visible(true);
  const stowedBboxQa5On = measureVisBbox();
  f1.setQa5Visible(false);

  // Mở máng S1 để đo vận hành & tránh tự va chạm giả khi soi
  f1.setChuteStowed(false);
  v22Root.updateMatrixWorld(true);
  f1.robotGroup.updateMatrixWorld(true);

  const getNamed = (name: string): THREE.Object3D | null =>
    f1.robotGroup.getObjectByName(name) || v22Root.getObjectByName(name) || null;

  const collectMeshBoxes = (root: THREE.Object3D, filter?: (m: THREE.Mesh) => boolean): { name: string; box: THREE.Box3 }[] => {
    const out: { name: string; box: THREE.Box3 }[] = [];
    root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      if (o.userData.qa7Role === 'toolZone') return;
      if (filter && !filter(o)) return;
      const b = new THREE.Box3().setFromObject(o);
      if (!b.isEmpty()) out.push({ name: o.name || 'mesh', box: b });
    });
    return out;
  };

  const minGapSets = (a: { name: string; box: THREE.Box3 }[], b: { name: string; box: THREE.Box3 }[]): number => {
    let best = Infinity;
    for (const ma of a) {
      for (const mb of b) {
        const g = signedBoxGap(ma.box, mb.box);
        if (g < best) best = g;
      }
    }
    return best;
  };

  const targetBeamMap: Record<F1MountId, string> = {
    M1: 'chassis_deck_rear',
    M2: 'chassis_deck_rear',
    M3: 'chassis_deck_rear',
    M4: 'chassis_cross_mid',
    S1: 'chassis_deck_front_left',
    S2: 'qa7_flag_arm_main',
    S3: 'S1_bracket',
    S4: 'chassis_rail_right',
    S5: 'f1_u_post_2',
  };

  // Lấy mẫu hình học THẬT của máng U cong (tránh âm giả do AABB khổng lồ bao cả đường cong!)
  const realUTroughBoxes: { name: string; box: THREE.Box3 }[] = [];
  for (let i = 0; i <= 38; i++) {
    const s = (i / 38) * F1_SPEC.uHorizLen;
    const p = evalUTrackForVariant(s, f1.variant);
    realUTroughBoxes.push({
      name: `u_trough@${s.toFixed(0)}`,
      box: new THREE.Box3(
        new THREE.Vector3(p.x - 23.5, p.y - 24.5, p.z - 6),
        new THREE.Vector3(p.x + 23.5, p.y + 8.0, p.z + 6)
      ),
    });
  }

  const getObstacleBoxes = (obsName: string): { name: string; box: THREE.Box3 }[] => {
    if (obsName === 'f1_u_trough_channel') return realUTroughBoxes;
    const obs = getNamed(obsName);
    return obs ? collectMeshBoxes(obs) : [];
  };

  const staticObstaclesNames = [
    'f1_wheel_left',
    'f1_wheel_right',
    'qa6_pcb_board',
    'qa6_ubec_body',
    'qa6_power_switch',
    'qa6_ps2_receiver',
    'f1_u_trough_channel',
    'f1_intake_roller_front',
    'f1_intake_roller_assist',
    'f1_m4_drum',
    'f1_m4_gear_16t_s1',
    'f1_m4_gear_18t_s1',
    'f1_m4_gear_48t_s1',
    'f1_m4_gear_54t_s1',
    'f1_m4_gear_18t_s2',
    'f1_m4_gear_48t_s2',
    'chassis_rail_left',
    'chassis_rail_right',
  ];

  const ids: F1MountId[] = ['M1', 'M2', 'M3', 'M4', 'S1', 'S2', 'S3', 'S4', 'S5'];
  const mounts: Qa7MountContinuityRow[] = [];

  for (const id of ids) {
    const mg = f1.mountGroups[id];
    const lp = f1.qa7LoadPathGroups[id];
    const isTT = id.startsWith('M');
    const isMG996 = id === 'S1' || id === 'S4' || id === 'S5';
    const bodySz = new THREE.Vector3();
    const earSz = new THREE.Vector3();

    if (isTT) {
      const gb = mg.getObjectByName(`${id}_gearbox_body`);
      const can = mg.getObjectByName(`${id}_dc_can`);
      const uBox = new THREE.Box3();
      if (gb) uBox.union(new THREE.Box3().setFromObject(gb));
      if (can) uBox.union(new THREE.Box3().setFromObject(can));
      if (!uBox.isEmpty()) uBox.getSize(bodySz);
    } else {
      const bodyObj = mg.getObjectByName(`${id}_body`);
      const earObj = mg.getObjectByName(`${id}_ears`);
      if (bodyObj) new THREE.Box3().setFromObject(bodyObj).getSize(bodySz);
      if (earObj) new THREE.Box3().setFromObject(earObj).getSize(earSz);
    }

    let dimMatchesSpec = false;
    let bodyActualMm = '—';
    let earActualMm = '—';
    if (isTT) {
      // TT90: chiều dài cả thân motor ≈ 64.50, cao hộp 22.4, dày 18.8 (lưu ý dc_can hơi ngắn hơn 64.5 bao cả đuôi điện)
      bodyActualMm = `${bodySz.z.toFixed(1)}×${bodySz.y.toFixed(1)}×${bodySz.x.toFixed(1)}`;
      earActualMm = '2×Ø3@17.3';
      dimMatchesSpec =
        Math.abs(bodySz.z - 64.5) < 2.0 &&
        Math.abs(bodySz.y - 22.4) < 0.6 &&
        Math.abs(bodySz.x - 18.8) < 0.6;
    } else if (isMG996) {
      bodyActualMm = `${bodySz.z.toFixed(1)}×${bodySz.y.toFixed(1)}×${bodySz.x.toFixed(1)}`;
      earActualMm = `${earSz.z.toFixed(1)}×${earSz.y.toFixed(1)}`;
      dimMatchesSpec = Math.abs(earSz.z - 54.1) < 0.6 && Math.abs(bodySz.y - 19.9) < 0.6;
    } else {
      bodyActualMm = `${bodySz.z.toFixed(1)}×${bodySz.y.toFixed(1)}×${bodySz.x.toFixed(1)}`;
      earActualMm = `${earSz.z.toFixed(1)}×${earSz.y.toFixed(1)}`;
      dimMatchesSpec =
        Math.abs(bodySz.z - 22.8) < 0.6 &&
        Math.abs(bodySz.y - 12.2) < 0.6 &&
        Math.abs(bodySz.x - 28.5) < 0.6 &&
        Math.abs(earSz.z - 32.5) < 0.6;
    }

    // Kiểm tra liên tục đường truyền lực: hợp các khối cấu trúc gá + nhóm đường dẫn về dầm thật
    const structBoxes = [
      ...collectMeshBoxes(
        mg,
        (m) =>
          m.name.includes('base_plate') ||
          m.name.includes('base_stanchion') ||
          m.name.includes('bracket') ||
          m.name.includes('adjust_rail') ||
          m.name.includes('cradle_floor') ||
          m.name.includes('support_post')
      ),
      ...collectMeshBoxes(lp),
    ];
    if (id === 'S2') {
      for (const n of ['qa7_flag_tip_boss', 'qa7_flag_tip_bridge', 'qa7_flag_tip_clevis', 'qa7_flag_tip_gusset']) {
        const o = getNamed(n);
        if (o) structBoxes.push(...collectMeshBoxes(o));
      }
    }
    const targetObj = getNamed(targetBeamMap[id]);
    const targetBoxes = targetObj ? collectMeshBoxes(targetObj) : [];
    const gapToTargetMm =
      structBoxes.length > 0 && targetBoxes.length > 0
        ? Number(minGapSets(structBoxes, targetBoxes).toFixed(2))
        : 999;

    const status: Qa7MountContinuityRow['status'] =
      gapToTargetMm < -0.5
        ? 'CLASH'
        : gapToTargetMm <= 0.5
          ? 'SEATED'
          : gapToTargetMm <= 1.5
            ? 'TIGHT'
            : 'FLOATING';

    // Kiểm tra riêng các chi tiết truyền lực mới tạo (qa7_*) vs chướng ngại xung quanh
    let closestObstaclePair = '—';
    let closestObstacleGapMm = 999;
    const lpBoxes = collectMeshBoxes(lp, (m) => m.name.startsWith('qa7_') || m.name === 'f1_m4_cradle_riser');
    if (lpBoxes.length > 0) {
      for (const obsName of staticObstaclesNames) {
        if (obsName === targetBeamMap[id]) continue;
        if (id === 'S4' && obsName === 'chassis_rail_right') continue;
        const obsBoxes = getObstacleBoxes(obsName);
        if (obsBoxes.length === 0) continue;
        for (const a of lpBoxes) {
          for (const b of obsBoxes) {
            const g = signedBoxGap(a.box, b.box);
            if (g < closestObstacleGapMm) {
              closestObstacleGapMm = g;
              closestObstaclePair = `${a.name} ↔ ${obsName}`;
            }
          }
        }
      }
    } else if (id === 'M1' || id === 'M2') {
      const rail = getNamed(id === 'M1' ? 'chassis_rail_left' : 'chassis_rail_right');
      if (rail) {
        const railBox = worldBoxOf(rail);
        for (const partSuffix of ['base_plate', 'base_plate_outer', 'rail_saddle_leg_in', 'rail_saddle_leg_out', 'rail_saddle_top']) {
          const part = mg.getObjectByName(`${id}_${partSuffix}`);
          if (!part) continue;
          const g = signedBoxGap(worldBoxOf(part), railBox);
          if (g < closestObstacleGapMm) {
            closestObstacleGapMm = g;
            closestObstaclePair = `${id}_${partSuffix} ↔ ${rail.name}`;
          }
        }
      }
    }

    const obstacleStatus: Qa7MountContinuityRow['obstacleStatus'] =
      closestObstacleGapMm === 999
        ? 'OK'
        : closestObstacleGapMm < -0.5
          ? 'CLASH'
          : closestObstacleGapMm < 1.5
            ? 'TIGHT'
            : 'OK';

    mounts.push({
      id,
      targetBeam: targetBeamMap[id],
      bodyActualMm,
      earActualMm,
      dimMatchesSpec,
      gapToTargetMm,
      status,
      closestObstaclePair,
      closestObstacleGapMm: closestObstacleGapMm === 999 ? 0 : Number(closestObstacleGapMm.toFixed(2)),
      obstacleStatus,
    });
  }

  // Quét động S4 + S2 tại 0° / 45° / 90°
  const flagSweep: Qa7FlagSweepRow[] = [];
  const sweepObstacles = [
    'f1_wheel_right',
    'f1_u_trough_channel',
    'qa6_pcb_board',
    'qa6_ps2_receiver',
    'chassis_rail_right',
    'f1_m4_drum',
  ];
  for (const deg of [0, 45, 90]) {
    f1.setQa7FlagArmDeg(deg);
    f1.robotGroup.updateMatrixWorld(true);
    const s2Pos = new THREE.Vector3();
    const s2Quat = new THREE.Quaternion();
    f1.mountGroups.S2.getWorldPosition(s2Pos);
    f1.mountGroups.S2.getWorldQuaternion(s2Quat);
    const s2Euler = new THREE.Euler().setFromQuaternion(s2Quat);
    const s2Boxes = collectMeshBoxes(f1.mountGroups.S2);
    let minGap = 999;
    let blocker = '—';
    for (const obsName of sweepObstacles) {
      const obsBoxes = getObstacleBoxes(obsName);
      if (obsBoxes.length === 0) continue;
      const g = minGapSets(s2Boxes, obsBoxes);
      if (g < minGap) {
        minGap = g;
        blocker = obsName;
      }
    }
    flagSweep.push({
      deg,
      s2WorldPos: [Number(s2Pos.x.toFixed(1)), Number(s2Pos.y.toFixed(1)), Number(s2Pos.z.toFixed(1))],
      s2WorldPitchDeg: Number(((s2Euler.x * 180) / Math.PI).toFixed(2)),
      minGapToStaticMm: minGap === 999 ? 0 : Number(minGap.toFixed(2)),
      blocker,
      status: minGap < -0.5 ? 'CLASH' : minGap < 1.5 ? 'TIGHT' : 'OK',
    });
  }
  f1.setQa7FlagArmDeg(0);
  f1.robotGroup.updateMatrixWorld(true);

  // QA7.2: Kiểm tra mặt tỳ cứng cục bộ S2 (qa7_flag_tip_boss ↔ qa7_flag_arm_main & bridge) tại 0°/45°/90°
  const s2HardContactChecks: Qa7S2ContactRow[] = [];
  const armMainObj = getNamed('qa7_flag_arm_main');
  const tipBossObj = getNamed('qa7_flag_tip_boss');
  const tipBridgeObj = getNamed('qa7_flag_tip_bridge');
  const tipClevisObj = getNamed('qa7_flag_tip_clevis');
  for (const deg of [0, 45, 90]) {
    f1.setQa7FlagArmDeg(deg);
    f1.robotGroup.updateMatrixWorld(true);
    const inv = f1.qa7FlagArmPivot.matrixWorld.clone().invert();
    const toLocalBox = (o: THREE.Object3D | null): THREE.Box3 | null => {
      if (!o || !(o instanceof THREE.Mesh)) return null;
      o.geometry.computeBoundingBox();
      if (!o.geometry.boundingBox) return null;
      const mat = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
      return o.geometry.boundingBox.clone().applyMatrix4(mat);
    };
    const bArm = toLocalBox(armMainObj);
    const bBoss = toLocalBox(tipBossObj);
    const bBridge = toLocalBox(tipBridgeObj);
    const bClevis = toLocalBox(tipClevisObj);
    if (!bArm || !bBoss || !bBridge || !bClevis) {
      s2HardContactChecks.push({
        deg,
        bossToArmGapMm: 999,
        bossToBridgeGapMm: 999,
        contactAreaMm2: 0,
        unloadedSideGapMm: 0,
        status: 'GAP',
      });
      continue;
    }
    const bossToArmGapMm = Number(signedBoxGap(bBoss, bArm).toFixed(3));
    const bossToBridgeGapMm = Number(signedBoxGap(bBoss, bBridge).toFixed(3));
    const overlapY = Math.max(0, Math.min(bBoss.max.y, bArm.max.y) - Math.max(bBoss.min.y, bArm.min.y));
    const overlapZ = Math.max(0, Math.min(bBoss.max.z, bArm.max.z) - Math.max(bBoss.min.z, bArm.min.z));
    const contactAreaMm2 = Number((overlapY * overlapZ).toFixed(1));
    // Khe mặt hông không tải (+Z) đo trực tiếp trong hệ tọa độ cục bộ qa7_flag_tip_head (tránh phình AABB khi tay quay 45°/90°)
    const invHead = f1.qa7FlagTipHead.matrixWorld.clone().invert();
    const toHeadLocalBox = (o: THREE.Object3D | null): THREE.Box3 | null => {
      if (!o || !(o instanceof THREE.Mesh)) return null;
      o.geometry.computeBoundingBox();
      if (!o.geometry.boundingBox) return null;
      const mat = new THREE.Matrix4().multiplyMatrices(invHead, o.matrixWorld);
      return o.geometry.boundingBox.clone().applyMatrix4(mat);
    };
    const hBoss = toHeadLocalBox(tipBossObj);
    const hClevis = toHeadLocalBox(tipClevisObj);
    const unloadedSideGapMm =
      hBoss && hClevis ? Number((hClevis.max.z - hBoss.max.z).toFixed(2)) : Number((bClevis.max.z - bBoss.max.z).toFixed(2));
    const status: Qa7S2ContactRow['status'] =
      bossToArmGapMm < -0.05 || bossToBridgeGapMm < -0.05
        ? 'CLASH'
        : Math.abs(bossToArmGapMm) <= 0.05 && Math.abs(bossToBridgeGapMm) <= 0.05 && contactAreaMm2 > 10
          ? 'HARD_CONTACT'
          : 'GAP';
    s2HardContactChecks.push({
      deg,
      bossToArmGapMm,
      bossToBridgeGapMm,
      contactAreaMm2,
      unloadedSideGapMm,
      status,
    });
  }
  f1.setQa7FlagArmDeg(0);
  f1.robotGroup.updateMatrixWorld(true);

  // QA7.2: Quét TRỌN VÒNG BÁNH XE 0°..345° (bước 15°) cho M1 (trái) và M2 (phải)
  // Đối chiếu lốp + mâm + 6 nan + moay-ơ vs đế ngoài, 2 gối bi, vòng chặn, ống đệm, vít gối bi (KHÔNG loại cặp nào!)
  const wheelFullRevChecks: Qa7WheelRevRow[] = [];
  const wheelPairs: { mountId: 'M1' | 'M2'; wheelObj: THREE.Object3D; sign: 1 | -1 }[] = [
    { mountId: 'M1', wheelObj: f1.movingGroups.wheelL, sign: 1 },
    { mountId: 'M2', wheelObj: f1.movingGroups.wheelR, sign: -1 },
  ];
  for (const wp of wheelPairs) {
    const prevRotX = wp.wheelObj.rotation.x;
    const mg = f1.mountGroups[wp.mountId];
    const outerPartNames = [
      `${wp.mountId}_base_plate_outer`,
      `${wp.mountId}_bearing_outer`,
      `${wp.mountId}_bearing_outer_race`,
      `${wp.mountId}_bearing_outer_collar_out`,
      `${wp.mountId}_bearing_outer_bolt_front`,
      `${wp.mountId}_bearing_outer_bolt_rear`,
      `${wp.mountId}_bearing_spacer`,
      `${wp.mountId}_bearing_inner`,
      `${wp.mountId}_bearing_inner_race`,
      `${wp.mountId}_bearing_inner_bolt_front`,
      `${wp.mountId}_bearing_inner_bolt_rear`,
      `${wp.mountId}_rail_saddle_leg_out`,
    ];
    const outerBoxes: { name: string; box: THREE.Box3 }[] = [];
    for (const pn of outerPartNames) {
      const obj = mg.getObjectByName(pn);
      if (obj) outerBoxes.push(...collectMeshBoxes(obj).map((it) => ({ ...it, name: pn })));
    }
    const boltBoxes = outerBoxes.filter((b) => b.name.includes('_bolt_'));

    // Kiểm tra chồng lấn trong cụm khớp nối – ổ trong – ống đệm – ổ ngoài – vòng chặn
    let bearingStackMinGapMm = 999;
    let bearingStackWorstPair = '—';
    const stackPairs: [string, string][] = [
      [`${wp.mountId}_coupler_lock_ring`, `${wp.mountId}_bearing_inner`],
      [`${wp.mountId}_bearing_inner`, `${wp.mountId}_bearing_spacer`],
      [`${wp.mountId}_bearing_spacer`, `${wp.mountId}_bearing_outer`],
      [`${wp.mountId}_bearing_outer`, `${wp.mountId}_bearing_outer_collar_out`],
    ];
    for (const [aName, bName] of stackPairs) {
      const oa = mg.getObjectByName(aName);
      const ob = mg.getObjectByName(bName);
      if (!oa || !ob) continue;
      const g = signedBoxGap(worldBoxOf(oa), worldBoxOf(ob));
      if (g < bearingStackMinGapMm) {
        bearingStackMinGapMm = g;
        bearingStackWorstPair = `${aName} ↔ ${bName}`;
      }
    }

    // Đo độ nhô trục công-xôn & đoạn ăn khớp vào hub bánh (không trừ/bỏ qua!)
    const brgOutObj = mg.getObjectByName(`${wp.mountId}_bearing_outer`);
    const extShaftObj = mg.getObjectByName(`${wp.mountId}_ext_shaft_5mm`);
    const hubObj = wp.wheelObj.getObjectByName(`${wp.wheelObj.name}_hub`);
    const wheelCenterX = wp.wheelObj.getWorldPosition(new THREE.Vector3()).x;
    const brgOutCenterX = brgOutObj ? worldBoxOf(brgOutObj).getCenter(new THREE.Vector3()).x : wheelCenterX;
    const shaftOverhangMm = Number(Math.abs(wheelCenterX - brgOutCenterX).toFixed(1));
    let shaftHubEngagementMm = 0;
    if (extShaftObj && hubObj) {
      const sb = worldBoxOf(extShaftObj);
      const hb = worldBoxOf(hubObj);
      shaftHubEngagementMm = Number(
        Math.max(0, Math.min(sb.max.x, hb.max.x) - Math.max(sb.min.x, hb.min.x)).toFixed(1)
      );
    }

    let minGapMm = 999;
    let worstAngleDeg = 0;
    let worstPair = '—';
    let minTire = 999;
    let minRim = 999;
    let minSpokes = 999;
    let minHub = 999;
    let minBolts = 999;

    for (let deg = 0; deg < 360; deg += 15) {
      wp.wheelObj.rotation.x = (deg * Math.PI) / 180;
      wp.wheelObj.updateMatrixWorld(true);
      const wBoxes = collectMeshBoxes(wp.wheelObj);
      for (const wb of wBoxes) {
        for (const ob of outerBoxes) {
          const g = signedBoxGap(wb.box, ob.box);
          if (g < minGapMm) {
            minGapMm = g;
            worstAngleDeg = deg;
            worstPair = `${wb.name} ↔ ${ob.name}`;
          }
          if (wb.name.includes('_tire') && g < minTire) minTire = g;
          if (wb.name.includes('_rim') && g < minRim) minRim = g;
          if (wb.name.includes('_spoke_') && g < minSpokes) minSpokes = g;
          if (wb.name.includes('_hub') && g < minHub) minHub = g;
        }
        for (const bb of boltBoxes) {
          const gb = signedBoxGap(wb.box, bb.box);
          if (gb < minBolts) minBolts = gb;
        }
      }
    }
    wp.wheelObj.rotation.x = prevRotX;
    wp.wheelObj.updateMatrixWorld(true);

    const status: Qa7WheelRevRow['status'] =
      minGapMm < -0.5 || bearingStackMinGapMm < -0.5
        ? 'CLASH'
        : minGapMm < 1.5
          ? 'TIGHT'
          : 'OK';

    wheelFullRevChecks.push({
      mountId: wp.mountId,
      wheelName: wp.wheelObj.name,
      minGapMm: Number((minGapMm === 999 ? 0 : minGapMm).toFixed(2)),
      worstAngleDeg,
      worstPair,
      perPartMinGapMm: {
        tire: Number((minTire === 999 ? 0 : minTire).toFixed(2)),
        rim: Number((minRim === 999 ? 0 : minRim).toFixed(2)),
        spokes: Number((minSpokes === 999 ? 0 : minSpokes).toFixed(2)),
        hub: Number((minHub === 999 ? 0 : minHub).toFixed(2)),
        bolts: Number((minBolts === 999 ? 0 : minBolts).toFixed(2)),
      },
      shaftOverhangMm,
      shaftHubEngagementMm,
      bearingStackMinGapMm: Number((bearingStackMinGapMm === 999 ? 0 : bearingStackMinGapMm).toFixed(2)),
      bearingStackWorstPair,
      missingDataNote:
        '[CHỜ ĐO] CAD bánh đang là khối đặc (thiếu hốc mâm thật, vít bắt hub, then/lỗ chữ D). Trục Ø5 ăn vào hub ' +
        `${shaftHubEngagementMm.toFixed(1)} mm; công-xôn ${shaftOverhangMm.toFixed(1)} mm cần kiểm độ cứng khi tải 2.4 kg.`,
      status,
    });
  }

  // Kiểm vùng chừa tua vít thực tế đối chiếu các vật chắn lớn gần đó (dùng máng U cong thật!)
  const toolChecks: Qa7ToolCheckRow[] = [];
  const toolBlockers = [
    'f1_wheel_left',
    'f1_wheel_right',
    'qa6_pcb_board',
    'f1_u_trough_channel',
    'f1_m4_post_left',
    'f1_m4_post_right',
    'chassis_rail_left',
    'chassis_rail_right',
  ];
  for (const id of ids) {
    f1.mountGroups[id].traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.userData.qa7Role !== 'toolZone') return;
      const zBox = new THREE.Box3().setFromObject(o);
      let minGap = 999;
      let blocker = '—';
      for (const bName of toolBlockers) {
        const bBoxes = getObstacleBoxes(bName);
        if (bBoxes.length === 0) continue;
        const g = minGapSets([{ name: o.name, box: zBox }], bBoxes);
        if (g < minGap) {
          minGap = g;
          blocker = bName;
        }
      }
      toolChecks.push({
        id,
        zoneName: o.name,
        minGapMm: minGap === 999 ? 0 : Number(minGap.toFixed(1)),
        blockerName: blocker,
        status: minGap < -0.5 ? 'BLOCKED' : minGap < 2.0 ? 'TIGHT' : 'CLEAR',
      });
    });
  }

  // Khôi phục trạng thái ban đầu
  f1.qa7FlagArmPivot.rotation.x = prevArmX;
  f1.qa7FlagTipHead.rotation.x = prevTipX;
  f1.setQa5Visible(prevQa5Vis);
  f1.qa5BarGroup.visible = prevBarVis;
  f1.setChuteStowed(false);

  const floatingCount = mounts.filter((m) => m.status === 'FLOATING').length;
  const clashCount =
    mounts.filter((m) => m.status === 'CLASH' || m.obstacleStatus === 'CLASH').length +
    flagSweep.filter((s) => s.status === 'CLASH').length +
    wheelFullRevChecks.filter((w) => w.status === 'CLASH').length +
    s2HardContactChecks.filter((s) => s.status === 'CLASH').length;
  const tightCount =
    mounts.filter((m) => m.status === 'TIGHT' || m.obstacleStatus === 'TIGHT').length +
    flagSweep.filter((s) => s.status === 'TIGHT').length +
    wheelFullRevChecks.filter((w) => w.status === 'TIGHT').length;
  const blockedToolCount = toolChecks.filter((t) => t.status === 'BLOCKED').length;

  const overall: Qa7AuditReport['status'] =
    clashCount > 0 || !stowedBboxQa5Off.within295x500x295 || !stowedBboxQa5On.within295x500x295
      ? 'CLASH'
      : floatingCount > 0
        ? 'FLOATING'
        : tightCount > 0 || blockedToolCount > 0
          ? 'TIGHT'
          : 'CLEAR';

  return {
    m4Config: f1.m4Config,
    stowedBboxQa5Off,
    stowedBboxQa5On,
    mounts,
    flagSweep,
    wheelFullRevChecks,
    s2HardContactChecks,
    toolChecks,
    floatingCount,
    clashCount,
    tightCount,
    blockedToolCount,
    status: overall,
  };
}

