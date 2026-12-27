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
import {
  computeF1Frame,
  F1_AUTO_TOTAL_DURATION,
  F1_SPEC,
  getF1TransitionTimestamps,
} from './f1Kinematics';
import type { F1MountId } from '../scene/f1Mounts';
import type { F1FullRobotHandle } from '../scene/buildF1FullRobot';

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
export function buildF1AuditTimestamps(uniformCount = F1_AUDIT_UNIFORM_SAMPLES): {
  timestamps: number[];
  uniformCount: number;
  transitionCount: number;
} {
  const actualUniform = Math.max(1000, uniformCount);
  const raw: number[] = [];
  for (let i = 0; i < actualUniform; i++) {
    raw.push((i / (actualUniform - 1)) * F1_AUTO_TOTAL_DURATION);
  }
  const transitions = getF1TransitionTimestamps();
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
  uniformCount = F1_AUDIT_UNIFORM_SAMPLES
): F1CollisionAuditReport {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const { timestamps, uniformCount: actualUniform, transitionCount } =
    buildF1AuditTimestamps(uniformCount);

  const restState = computeF1Frame(0, 'auto');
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
    const st = computeF1Frame(t, 'auto');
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
  };
}
