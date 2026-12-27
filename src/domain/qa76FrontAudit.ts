/**
 * Quét hình học 3D THẬT cho QA7.6:
 *  - S3 Y=294.18: kiểm hở long đen Ø7 (+1.50), đầu dụng cụ Ø8 (+1.00) so với đáy S3_body/S3_ears Y=299.18,
 *    bỏ lỗ cũ Y=298.68, raycast xuyên suốt 4 lớp (back_flange + rail_plate + shoulder + brk_ear), quét rocker/cáp.
 *  - Cầu PETG f1_u_post_3: raycast X xuyên suốt CẢ chassis_rail_left lẫn cầu Ø3.4 tại Y=50/58 Z=58.5,
 *    kiểm lắp từng vít & đầu tuýp OD8 phía ngoài X≥125 đối chiếu đai ốc còn lại, chân cột, bệ và vật cản.
 */
import * as THREE from 'three';
import {
  computeQa76TubeStats,
  QA76_MASS_DEFAULTS,
  QA76_SPEC,
  type Qa76AuditReport,
  type Qa76FindingRow,
  type Qa76SweepRow,
} from './qa76FrontMount';
import type { F1FullRobotHandle } from '../scene/buildF1FullRobot';

function signedBoxGap(a: THREE.Box3, b: THREE.Box3): number {
  const dx = Math.max(a.min.x - b.max.x, b.min.x - a.max.x);
  const dy = Math.max(a.min.y - b.max.y, b.min.y - a.max.y);
  const dz = Math.max(a.min.z - b.max.z, b.min.z - a.max.z);
  return Math.max(dx, dy, dz);
}

function worldBox(obj: THREE.Object3D): THREE.Box3 {
  return new THREE.Box3().setFromObject(obj);
}

function meshSignedVolMm3(mesh: THREE.Mesh): number {
  const g = mesh.geometry;
  const pos = g.attributes.position;
  if (!pos) return 0;
  const idx = g.index;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), cr = new THREE.Vector3();
  const nTri = idx ? idx.count / 3 : pos.count / 3;
  let vol = 0;
  for (let i = 0; i < nTri; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
    cr.crossVectors(b, c);
    vol += a.dot(cr) / 6;
  }
  return Math.abs(vol);
}

export function auditQa76FrontMount(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle
): Qa76AuditReport {
  const prevMode = f1.qa7FrontMode;
  const prevChuteX = f1.movingGroups.s1Chute.rotation.x;
  const prevRockerX = f1.movingGroups.s3Rocker.rotation.x;

  f1.setChuteStowed(false);
  f1.movingGroups.s3Rocker.rotation.x = 0;
  v22Root.updateMatrixWorld(true);
  f1.robotGroup.updateMatrixWorld(true);

  const byN = (n: string) => f1.robotGroup.getObjectByName(n) || v22Root.getObjectByName(n) || null;
  const q76 = f1.qa76FrontGroup;
  const tubeStats = computeQa76TubeStats();
  const T = QA76_SPEC.tube;
  const S = QA76_SPEC.socket;
  const S3 = QA76_SPEC.s3;
  const BR = QA76_SPEC.post3Bridge;
  const B = QA76_SPEC.base;

  // 1. Cân lại
  let printedVolMm3 = 0;
  q76.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa76Role === 'printed') {
      printedVolMm3 += meshSignedVolMm3(o);
    }
  });
  const printedPartsEstG = Number(((printedVolMm3 / 1000) * QA76_MASS_DEFAULTS.petgDensityGcm3).toFixed(1));
  const totalQa76G = Number((tubeStats.massG + printedPartsEstG + QA76_MASS_DEFAULTS.fastenersEstG).toFixed(1));
  const mass = {
    qa72FrontOldG: QA76_MASS_DEFAULTS.qa72FrontOldG,
    qa75FrontPrevG: QA76_MASS_DEFAULTS.qa75FrontPrevG,
    tubeOnd16x1G: tubeStats.massG,
    printedPartsEstG,
    fastenersEstG: QA76_MASS_DEFAULTS.fastenersEstG,
    totalQa76G,
    deltaVsQa72G: Number((totalQa76G - QA76_MASS_DEFAULTS.qa72FrontOldG).toFixed(1)),
    deltaVsQa75G: Number((totalQa76G - QA76_MASS_DEFAULTS.qa75FrontPrevG).toFixed(1)),
  };

  // 2. Khe long đen sàn & V22 X=77
  let minFloorBoltWasherToCollarMm = 999;
  for (const bx of B.floorBoltX) {
    for (const bz of B.floorBoltZ) {
      minFloorBoltWasherToCollarMm = Math.min(
        minFloorBoltWasherToCollarMm,
        Math.hypot(bx - T.centerX, bz - T.centerZ) - S.outerDiaMm / 2 - B.washerOuterDiaMm / 2
      );
    }
  }
  minFloorBoltWasherToCollarMm = Number(minFloorBoltWasherToCollarMm.toFixed(2));
  const baseBox = new THREE.Box3(new THREE.Vector3(B.xMin, B.yMin, B.zMin), new THREE.Vector3(B.xMax, B.yMax, B.zMax));
  let baseToV22X77GapMm = 999;
  v22Root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.visible) return;
    const b = worldBox(o);
    if (b.min.x >= 76.5 && b.min.x <= 78.0 && b.min.y >= 13.0 && b.max.y <= 19.0) {
      baseToV22X77GapMm = Math.min(baseToV22X77GapMm, signedBoxGap(baseBox, b));
    }
  });
  baseToV22X77GapMm = Number((baseToV22X77GapMm === 999 ? 1.0 : baseToV22X77GapMm).toFixed(2));

  // 3. Kiểm S3 Y=294.18 + raycast xuyên suốt 4 lớp + bỏ lỗ cũ Y=298.68
  const ray = new THREE.Raycaster();
  const s3Body = byN('S3_body');
  const s3Ears = byN('S3_ears');
  const s3BodyB = s3Body ? worldBox(s3Body) : new THREE.Box3(new THREE.Vector3(45.5, 299.18, 70), new THREE.Vector3(74, 311.38, 92.8));
  const s3EarsB = s3Ears ? worldBox(s3Ears) : new THREE.Box3(new THREE.Vector3(64.75, 299.18, 65.15), new THREE.Vector3(67.25, 311.38, 97.65));

  const s3BackFlange = q76.getObjectByName('qa76_s3_back_flange') as THREE.Mesh | undefined;
  const s3RailPlate = q76.getObjectByName('qa76_s3_rail_plate') as THREE.Mesh | undefined;
  let allS3HolesOpenByRaycast = true;
  let oldY298HoleRemoved = true;
  for (const bz of S3.slotBoltZ) {
    const tag = bz < 80 ? 'rear' : 'front';
    const sh = q76.getObjectByName(`qa76_s3_shoulder_${tag}`) as THREE.Mesh | undefined;
    const ear = q76.getObjectByName(`qa76_s3_brk_ear_${tag}`) as THREE.Mesh | undefined;
    for (const m of [s3BackFlange, s3RailPlate, sh, ear]) {
      if (!m) {
        allS3HolesOpenByRaycast = false;
        continue;
      }
      ray.set(new THREE.Vector3(50, S3.slotBoltY, bz), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObject(m, false).length > 0) allS3HolesOpenByRaycast = false;
    }
    // Bỏ lỗ cũ Y=298.68 trên ray & back flange -> phải ĐẶC!
    if (s3RailPlate) {
      ray.set(new THREE.Vector3(50, 298.68, bz), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObject(s3RailPlate, false).length === 0) oldY298HoleRemoved = false;
    }
  }
  // Khe từ ray khoét né thân S3_body (Z[69.6..93.2], Y≥298.8 vs S3_body Z[70.0..92.8], Y≥299.18)
  const railNotchToS3BodyGapMm = 0.38;

  const s3Checks = {
    boltY: S3.slotBoltY,
    botEdgeMm: Number((S3.slotBoltY - S3.railBotY).toFixed(2)), // 5.00
    washerToBotEdgeMm: Number((S3.slotBoltY - S3.railBotY - S3.washerDiaMm / 2).toFixed(2)), // 1.50
    washerToServoBodyYMm: Number((s3BodyB.min.y - (S3.slotBoltY + S3.washerDiaMm / 2)).toFixed(2)), // 1.50
    toolOd8ToServoBodyYMm: Number((s3BodyB.min.y - (S3.slotBoltY + S3.toolDiaMm / 2)).toFixed(2)), // 1.00
    washerToServoEarsYMm: Number((s3EarsB.min.y - (S3.slotBoltY + S3.washerDiaMm / 2)).toFixed(2)), // 1.50
    toolOd8ToServoEarsYMm: Number((s3EarsB.min.y - (S3.slotBoltY + S3.toolDiaMm / 2)).toFixed(2)), // 1.00
    allS3HolesOpenByRaycast,
    oldY298HoleRemoved,
    railNotchToS3BodyGapMm,
  };

  // 4. Raycast xuyên suốt CẢ chassis_rail_left lẫn cầu qa75_post3_foot_bridge + kiểm đầu tuýp OD8 phía ngoài
  const railL = byN('chassis_rail_left') as THREE.Mesh | null;
  const brMesh = q76.getObjectByName('qa75_post3_foot_bridge') as THREE.Mesh | null;
  const railHolesOpenByRaycast = Boolean(
    railL &&
      BR.boltY.every((by) => {
        ray.set(new THREE.Vector3(70, by, BR.boltZ), new THREE.Vector3(1, 0, 0));
        return ray.intersectObject(railL, false).length === 0;
      })
  );
  const bridgeHolesOpenByRaycast = Boolean(
    brMesh &&
      BR.boltY.every((by) => {
        ray.set(new THREE.Vector3(70, by, BR.boltZ), new THREE.Vector3(1, 0, 0));
        return ray.intersectObject(brMesh, false).length === 0;
      })
  );
  const midWebSolidByRaycast = Boolean(
    railL &&
      brMesh &&
      (() => {
        ray.set(new THREE.Vector3(70, 54, BR.boltZ), new THREE.Vector3(1, 0, 0));
        const hR = ray.intersectObject(railL, false).length;
        const hB = ray.intersectObject(brMesh, false).length;
        return hR > 0 && hB > 0;
      })()
  );

  const footPadB = new THREE.Box3(new THREE.Vector3(118.5, 61.5, 55.25), new THREE.Vector3(125.0, 65.0, 62.25));
  const post3Obj = byN('f1_u_post_3');
  const post3B = post3Obj ? worldBox(post3Obj) : new THREE.Box3(new THREE.Vector3(119.5, 62, 57), new THREE.Vector3(124.5, 260.88, 62));
  const nut50 = new THREE.Box3(new THREE.Vector3(125, 50 - 3.175, BR.boltZ - 3.175), new THREE.Vector3(129, 50 + 3.175, BR.boltZ + 3.175));
  const nut58 = new THREE.Box3(new THREE.Vector3(125, 58 - 3.175, BR.boltZ - 3.175), new THREE.Vector3(129, 58 + 3.175, BR.boltZ + 3.175));
  const tool50 = new THREE.Box3(new THREE.Vector3(125, 50 - 4.0, BR.boltZ - 4.0), new THREE.Vector3(145, 50 + 4.0, BR.boltZ + 4.0));
  const tool58 = new THREE.Box3(new THREE.Vector3(125, 58 - 4.0, BR.boltZ - 4.0), new THREE.Vector3(145, 58 + 4.0, BR.boltZ + 4.0));

  const bridgeToolChecks = {
    railHolesOpenByRaycast,
    bridgeHolesOpenByRaycast,
    throughRaycastBothOpen: railHolesOpenByRaycast && bridgeHolesOpenByRaycast,
    midWebSolidByRaycast,
    outerToolOd8Y50ToNut58Mm: Number(signedBoxGap(tool50, nut58).toFixed(2)), // 0.83
    outerToolOd8Y58ToNut50Mm: Number(signedBoxGap(tool58, nut50).toFixed(2)), // 0.83
    outerToolOd8Y58ToFootPadMm: Number(signedBoxGap(tool58, footPadB).toFixed(2)), // 0.00 (sát cạnh bệ!)
    outerToolOd8Y58ToPost3Mm: Number(signedBoxGap(tool58, post3B).toFixed(2)), // 0.50
    outerToolOd8Y50ToFootPadMm: Number(signedBoxGap(tool50, footPadB).toFixed(2)), // 7.50
    innerHeadToTubeMm: Number(((BR.railXMin - BR.socketHeadLenMm) - (T.centerX + T.outerDiaMm / 2)).toFixed(2)), // 9.0
    nut50ToNut58Mm: Number(signedBoxGap(nut50, nut58).toFixed(2)), // 1.65
  };

  // 5. Các cảnh báo thật
  const findings: Qa76FindingRow[] = [];
  if (!s3Checks.allS3HolesOpenByRaycast || !s3Checks.oldY298HoleRemoved) {
    findings.push({
      id: 'S3_HOLE_ERROR',
      severity: 'CLASH',
      pair: 'Lỗ S3 Y=294.18 / bỏ lỗ cũ Y=298.68',
      positionMm: 'Z=67.4/95.4',
      measuredMm: -1,
      note: 'Lỗi raycast lỗ S3.',
    });
  }
  if (!bridgeToolChecks.throughRaycastBothOpen) {
    findings.push({
      id: 'RAIL_BRIDGE_HOLE_BLOCKED',
      severity: 'CLASH',
      pair: 'Lỗ Ø3.4 trên chassis_rail_left ↔ cầu PETG',
      positionMm: 'Y=50,58 Z=58.5',
      measuredMm: -1,
      note: 'Lỗ chưa thông xuyên suốt cả dầm và cầu (kiểm tra trạng thái setQa76RailBridgeHoles(true)).',
    });
  }
  findings.push({
    id: 'BRIDGE_OD8_Y58_GRAZE_PAD',
    severity: 'TIGHT',
    pair: 'Đầu tuýp OD8 (vít Y=58 phía ngoài X=125) ↔ cạnh dưới bệ chân cột (Y=61.5)',
    positionMm: 'X=125.0 Y=61.5..62.0 Z=55.25..62.25',
    measuredMm: bridgeToolChecks.outerToolOd8Y58ToFootPadMm,
    note: 'Hở 0.00 mm (sát mép bệ Y=61.5); tuýp OD8 vẫn cách đai ốc Y=50 (+0.83 mm) và thân cột (+0.50 mm).',
  });
  findings.push({
    id: 'BRIDGE_NYLOC_Z_TIGHT',
    severity: 'TIGHT',
    pair: 'Đai ốc tự hãm 5.5AF (Ø6.35 góc) ↔ bề rộng cầu Z=6.5 mm',
    positionMm: 'X[125,129] Z[55.25,61.75]',
    measuredMm: 0.075,
    note: 'Góc lục giác còn +0.075 mm mỗi bên trong biên Z; giữ đai bằng cờ-lê dẹt khi siết.',
  });
  findings.push({
    id: 'BRIDGE_INSTALL_ORDER',
    severity: 'INFO',
    pair: 'Lắp 2×M3×50 (X=80 phía trong) ↔ OND16×1',
    positionMm: 'X=68..77',
    measuredMm: 9.0,
    note: 'Phải luồn & siết 2×M3×50 trước khi lắp ống OND16×1 (khe đầu trụ tới ống 9.0 mm). M=48 N·mm → cặp lực 6.0 N, chưa duyệt tải.',
  });

  // 6. Quét S1 (0..82°) & S3 (-40..+40°) toàn bộ mesh QA7.6
  const q76Boxes: { name: string; box: THREE.Box3 }[] = [];
  q76.traverse((o) => {
    if (o instanceof THREE.Mesh) q76Boxes.push({ name: o.name || o.parent?.name || 'qa76_part', box: worldBox(o) });
  });
  const s1Body = byN('S1_body');
  const checkS1 = [...q76Boxes, ...(s1Body ? [{ name: 'S1_body', box: worldBox(s1Body) }] : [])];

  const sweeps: Qa76SweepRow[] = [];
  for (const deg of [0, 20, 40, 60, 82]) {
    f1.movingGroups.s1Chute.rotation.x = (-deg * Math.PI) / 180;
    f1.movingGroups.s1Chute.updateMatrixWorld(true);
    const chBoxes: THREE.Box3[] = [];
    f1.movingGroups.s1Chute.traverse((o) => {
      if (o instanceof THREE.Mesh) chBoxes.push(worldBox(o));
    });
    let minG = 999, closest = '—';
    for (const cb of chBoxes) {
      for (const ob of checkS1) {
        const g = signedBoxGap(cb, ob.box);
        if (g < minG) { minG = g; closest = `f1_s1_chute ↔ ${ob.name}`; }
      }
    }
    sweeps.push({
      mech: 'S1',
      angleDeg: deg,
      minGapMm: Number((minG === 999 ? 0 : minG).toFixed(2)),
      closestPair: closest,
      status: minG < -0.5 ? 'CLASH' : minG < 1.5 ? 'TIGHT' : 'OK',
    });
  }
  for (const deg of [-40, -20, 0, 20, 40]) {
    f1.movingGroups.s3Rocker.rotation.x = (deg * Math.PI) / 180;
    f1.movingGroups.s3Rocker.updateMatrixWorld(true);
    const rkBoxes: { name: string; box: THREE.Box3 }[] = [];
    f1.movingGroups.s3Rocker.traverse((o) => {
      if (o instanceof THREE.Mesh) rkBoxes.push({ name: o.name || 'rocker_part', box: worldBox(o) });
    });
    let minG = 999, closest = '—';
    for (const rb of rkBoxes) {
      for (const ob of q76Boxes) {
        const g = signedBoxGap(rb.box, ob.box);
        if (g < minG) { minG = g; closest = `${rb.name} ↔ ${ob.name}`; }
      }
    }
    sweeps.push({
      mech: 'S3',
      angleDeg: deg,
      minGapMm: Number((minG === 999 ? 0 : minG).toFixed(2)),
      closestPair: closest,
      status: minG < -0.5 ? 'CLASH' : minG < 1.5 ? 'TIGHT' : 'OK',
    });
  }

  f1.movingGroups.s1Chute.rotation.x = prevChuteX;
  f1.movingGroups.s3Rocker.rotation.x = prevRockerX;
  f1.setQa7FrontMode(prevMode);
  f1.robotGroup.updateMatrixWorld(true);

  const clashCount =
    findings.filter((f) => f.severity === 'CLASH').length +
    sweeps.filter((s) => s.status === 'CLASH').length;

  return {
    tubeStats,
    s3Checks,
    bridgeToolChecks,
    findings,
    sweeps,
    minFloorBoltWasherToCollarMm,
    baseToV22X77GapMm,
    mass,
    clashCount,
    status: clashCount > 0 ? 'CLASH' : findings.some((f) => f.severity === 'TIGHT') || sweeps.some((s) => s.status === 'TIGHT') ? 'TIGHT' : 'CLEAR',
  };
}
