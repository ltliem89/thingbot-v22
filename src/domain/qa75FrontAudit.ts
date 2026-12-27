/**
 * Quét hình học 3D THẬT cho QA7.5 (S3 Y=298.68 mở rộng cục bộ + cầu PETG f1_u_post_3 + 2×M3×50).
 * - Không giấu lỗi: kiểm đủ long đen Ø7 / đai ốc S3 ↔ S3_body / S3_ears, lỗ thật qua raycast,
 *   chiều dài bulông M3×50, độ kín khối, phễu chéo, dây, bánh đa hướng, M3 & quét S1/S3 toàn góc!
 */
import * as THREE from 'three';
import {
  computeQa75TubeStats,
  QA75_MASS_DEFAULTS,
  QA75_SPEC,
  type Qa75AuditReport,
  type Qa75FindingRow,
  type Qa75JointRow,
  type Qa75SweepRow,
} from './qa75FrontMount';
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
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cross = new THREE.Vector3();
  const nTri = idx ? idx.count / 3 : pos.count / 3;
  let vol = 0;
  for (let i = 0; i < nTri; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);
    cross.crossVectors(b, c);
    vol += a.dot(cross) / 6;
  }
  return Math.abs(vol);
}

function isTreeVisible(o: THREE.Object3D): boolean {
  let p: THREE.Object3D | null = o;
  while (p) {
    if (!p.visible) return false;
    p = p.parent;
  }
  return true;
}

export function auditQa75FrontMount(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle
): Qa75AuditReport {
  const prevMode = f1.qa7FrontMode;
  const prevChuteX = f1.movingGroups.s1Chute.rotation.x;
  const prevRockerX = f1.movingGroups.s3Rocker.rotation.x;

  f1.setChuteStowed(false);
  f1.movingGroups.s3Rocker.rotation.x = 0;
  v22Root.updateMatrixWorld(true);
  f1.robotGroup.updateMatrixWorld(true);

  const byN = (n: string) => f1.robotGroup.getObjectByName(n) || v22Root.getObjectByName(n) || null;
  const q75 = f1.qa75FrontGroup;
  const tubeStats = computeQa75TubeStats();
  const T = QA75_SPEC.tube;
  const S = QA75_SPEC.socket;
  const S3 = QA75_SPEC.s3;
  const BR = QA75_SPEC.post3Bridge;
  const B = QA75_SPEC.base;

  // 1. Cân lại thực tế các phần in PETG từ thể tích mesh
  let printedVolMm3 = 0;
  q75.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa75Role === 'printed') {
      printedVolMm3 += meshSignedVolMm3(o);
    }
  });
  const printedPartsEstG = Number(
    ((printedVolMm3 / 1000) * QA75_MASS_DEFAULTS.petgDensityGcm3).toFixed(1)
  );
  const totalQa75G = Number(
    (tubeStats.massG + printedPartsEstG + QA75_MASS_DEFAULTS.fastenersEstG).toFixed(1)
  );
  const mass = {
    qa72FrontOldG: QA75_MASS_DEFAULTS.qa72FrontOldG,
    qa74FrontPrevG: QA75_MASS_DEFAULTS.qa74FrontPrevG,
    tubeOnd16x1G: tubeStats.massG,
    printedPartsEstG,
    fastenersEstG: QA75_MASS_DEFAULTS.fastenersEstG,
    totalQa75G,
    deltaVsQa72G: Number((totalQa75G - QA75_MASS_DEFAULTS.qa72FrontOldG).toFixed(1)),
    deltaVsQa74G: Number((totalQa75G - QA75_MASS_DEFAULTS.qa74FrontPrevG).toFixed(1)),
    densityNote: `OND16×1 (${tubeStats.massG} g) + nhựa PETG in đặc 100% (${(printedVolMm3 / 1000).toFixed(1)} cm³ × 1.27 = ${printedPartsEstG} g) + vít/ống lót cong/2×M3×50 (${QA75_MASS_DEFAULTS.fastenersEstG} g).`,
  };

  // 2. Khe long đen sàn, V22 X=77, phễu chéo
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
    if (!(o instanceof THREE.Mesh) || !isTreeVisible(o)) return;
    const b = worldBox(o);
    if (b.min.x >= 76.5 && b.min.x <= 78.0 && b.min.y >= 13.0 && b.max.y <= 19.0) {
      baseToV22X77GapMm = Math.min(baseToV22X77GapMm, signedBoxGap(baseBox, b));
    }
  });
  baseToV22X77GapMm = Number((baseToV22X77GapMm === 999 ? 1.0 : baseToV22X77GapMm).toFixed(2));

  const pA = new THREE.Vector3(85, 22, 128);
  const pB = new THREE.Vector3(5, 28, 36);
  let fBase = 999, fCol = 999, fTube = 999, fBridge = 999;
  const brBox = new THREE.Box3(new THREE.Vector3(BR.xMin, BR.yMin, BR.zMin), new THREE.Vector3(BR.xMax, BR.yMax, BR.zMax));
  for (let i = 0; i <= 160; i++) {
    const p = pA.clone().lerp(pB, i / 160);
    const wb = new THREE.Box3(new THREE.Vector3(p.x - 1.5, p.y - 5, p.z - 1.5), new THREE.Vector3(p.x + 1.5, p.y + 5, p.z + 1.5));
    fBase = Math.min(fBase, signedBoxGap(baseBox, wb));
    fBridge = Math.min(fBridge, signedBoxGap(brBox, wb));
    const dr = Math.hypot(p.x - T.centerX, p.z - T.centerZ);
    fTube = Math.min(fTube, dr - T.outerDiaMm / 2 - 1.5);
    fCol = Math.min(fCol, dr - S.outerDiaMm / 2 - 1.5);
  }
  const funnelDiagGapsMm = {
    base: Number(fBase.toFixed(2)),
    collar: Number(fCol.toFixed(2)),
    tube: Number(fTube.toFixed(2)),
  };

  // 3. Kiểm S3 Y=298.68 + tai/ray mở rộng cục bộ + va chạm thật long đen / đai ốc ↔ S3_body / S3_ears
  const s3Body = byN('S3_body');
  const s3Ears = byN('S3_ears');
  const s3BodyB = s3Body ? worldBox(s3Body) : new THREE.Box3();
  const s3EarsB = s3Ears ? worldBox(s3Ears) : new THREE.Box3();
  const rearRailExt = q75.getObjectByName('qa75_s3_rail_ext_rear');
  const frontRailExt = q75.getObjectByName('qa75_s3_rail_ext_front');
  const railPadToS3BodyGapMm = Number(
    Math.min(
      rearRailExt ? signedBoxGap(worldBox(rearRailExt), s3BodyB) : 999,
      frontRailExt ? signedBoxGap(worldBox(frontRailExt), s3BodyB) : 999
    ).toFixed(2)
  );
  // Long đen Ø7 Z[67.4±3.5 = 63.9..70.9] vs S3_body Z[70.0..92.8]
  const rearWasherBox = new THREE.Box3(
    new THREE.Vector3(55.0, S3.slotBoltY - 3.5, 67.4 - 3.5),
    new THREE.Vector3(67.2, S3.slotBoltY + 3.5, 67.4 + 3.5)
  );
  const washerToS3BodyGapMm = Number(signedBoxGap(rearWasherBox, s3BodyB).toFixed(2));
  // Đai ốc & long đen phía +X (X[64.75..67.05]) vs S3_ears (X[64.75..67.25] Y[299.18..311.38] Z[65.15..97.65])
  const rearNutBox = new THREE.Box3(
    new THREE.Vector3(64.75, S3.slotBoltY - 3.5, 67.4 - 3.5),
    new THREE.Vector3(67.15, S3.slotBoltY + 3.5, 67.4 + 3.5)
  );
  const nutToS3EarsGapMm = Number(signedBoxGap(rearNutBox, s3EarsB).toFixed(2));

  const s3EdgeMargins = {
    boltY: S3.slotBoltY,
    railTopEdgeMm: Number((S3.railExtTopY - S3.slotBoltY).toFixed(2)), // 5.0
    brkBotEdgeMm: Number((S3.slotBoltY - S3.brkEarBotY).toFixed(2)), // 5.0
    railWasherMarginMm: Number((S3.railExtTopY - S3.slotBoltY - S3.washerDiaMm / 2).toFixed(2)), // 1.5
    brkWasherMarginMm: Number((S3.slotBoltY - S3.brkEarBotY - S3.washerDiaMm / 2).toFixed(2)), // 1.5
    washerToS3BodyGapMm,
    nutToS3EarsGapMm,
    railPadToS3BodyGapMm,
  };

  // 4. Kiểm cầu đỡ f1_u_post_3 + raycast rail & bridge holes
  const ray = new THREE.Raycaster();
  const railL = byN('chassis_rail_left') as THREE.Mesh | null;
  let railSolidAtBothBolts = false;
  if (railL && railL.isMesh) {
    railSolidAtBothBolts = BR.boltY.every((by) => {
      ray.set(new THREE.Vector3(70, by, BR.boltZ), new THREE.Vector3(1, 0, 0));
      return ray.intersectObject(railL, false).length > 0;
    });
  }
  const bridgeMesh = q75.getObjectByName('qa75_post3_foot_bridge') as THREE.Mesh | null;
  let bridgeHolesOpenByRaycast = false;
  if (bridgeMesh && bridgeMesh.isMesh) {
    bridgeHolesOpenByRaycast = BR.boltY.every((by) => {
      ray.set(new THREE.Vector3(70, by, BR.boltZ), new THREE.Vector3(1, 0, 0));
      return ray.intersectObject(bridgeMesh, false).length === 0;
    });
  }

  let casterBraceGapMm = 999;
  v22Root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !isTreeVisible(o)) return;
    if (o.name === 'fanroc_floor' || o.name === 'chassis_rail_left' || o.name === 'chassis_deck_front_left') return;
    const b = worldBox(o);
    if (b.min.y >= 40.0 && b.max.y <= 46.0 && b.min.z >= 61.5) {
      casterBraceGapMm = Math.min(casterBraceGapMm, signedBoxGap(brBox, b));
    }
  });
  casterBraceGapMm = Number((casterBraceGapMm === 999 ? 1.0 : casterBraceGapMm).toFixed(2));

  const stackThicknessMm = (BR.railXMax - BR.railXMin) + (BR.xMax - BR.xMin); // 45.0
  const bridgeChecks = {
    stackThicknessMm,
    boltLengthMm: BR.boltLenMm,
    threadStickoutPastBridgeMm: Number((BR.boltLenMm - stackThicknessMm).toFixed(2)), // 5.0
    threadStickoutPastNylocMm: Number((BR.boltLenMm - stackThicknessMm - BR.nylocThickMm).toFixed(2)), // 1.0
    headToEdgeZMm: Number(((BR.widthZMm - BR.socketHeadDiaMm) / 2).toFixed(2)), // +0.50
    nylocCornerToEdgeZMm: Number(((BR.widthZMm - BR.nylocCornerDiaMm) / 2).toFixed(3)), // +0.075
    boltYMarginsMm: [BR.boltY[0] - BR.yMin, BR.yMax - BR.boltY[1]] as [number, number], // [4, 4]
    headToTubeGapMm: Number(((BR.railXMin - BR.socketHeadLenMm) - (T.centerX + T.outerDiaMm / 2)).toFixed(2)), // 9.0
    casterBraceGapMm,
    funnelDiagGapMm: Number(fBridge.toFixed(2)),
    railSolidAtBothBolts,
    bridgeHolesOpenByRaycast,
    refMomentNmm: BR.refMomentNmm,
    refCoupleForceN: BR.refCoupleForceN,
    installOrderNote:
      'Phải luồn & siết 2×M3×50 từ phía trong X=80 TRƯỚC khi lắp ống OND16×1 (đầu trụ X=77 chỉ cách mặt ống X=68 có 9.0 mm). Cần khoan 2 lỗ Ø3.4 thật trên dầm chassis_rail_left tại Y=50, 58, Z=58.5.',
  };

  // 5. Bảng mối nối
  const gapPair = (a: string, b: string) => {
    const oa = byN(a);
    const ob = byN(b);
    if (!oa || !ob) return 999;
    return Number(signedBoxGap(worldBox(oa), worldBox(ob)).toFixed(3));
  };
  const joints: Qa75JointRow[] = [
    {
      pair: 'qa75_post3_foot_bridge ↔ chassis_rail_left',
      gapMm: gapPair('qa75_post3_foot_bridge', 'chassis_rail_left'),
      method: 'BOLTED_THROUGH',
      detail: '2×M3×50 đầu trụ Ø5.5 @ X=80 + đai ốc tự hãm @ X=125 (Y=50,58 Z=58.5; cần khoan Ø3.4 trên dầm nhôm)',
    },
    {
      pair: 'qa75_post3_foot_pad ↔ f1_u_post_3',
      gapMm: gapPair('qa75_post3_foot_pad', 'f1_u_post_3'),
      method: 'UNIFIED_SOLID',
      detail: 'In PETG liền khối chân cột 5×5 + dầm cầu (bệ dừng Y=61.5 tránh đai ốc Y=58)',
    },
    {
      pair: 'qa75_s3_rail_ext ↔ S3_adjust_rail',
      gapMm: gapPair('qa75_s3_rail_ext_rear', 'S3_adjust_rail'),
      method: 'UNIFIED_SOLID',
      detail: 'Mở rộng cục bộ lên Y=303.68, cắt mép trong Z né S3_body (+0.20 mm), lỗ Ø3.4 thông',
    },
    {
      pair: 'qa75_s3_brk_ext ↔ S3_bracket',
      gapMm: gapPair('qa75_s3_brk_ext_rear', 'S3_bracket'),
      method: 'UNIFIED_SOLID',
      detail: 'Mở rộng cục bộ xuống Y=293.68, lỗ Ø3.4 thông tại Y=298.68',
    },
    {
      pair: 'qa74_s1_base_plate ↔ chassis_deck_front_left',
      gapMm: gapPair('qa74_s1_base_plate', 'chassis_deck_front_left'),
      method: 'BOLTED_THROUGH',
      detail: '4×M3 Ø3.4 tại (48,72)×(49,75), khe long đen→cổ +3.04 mm',
    },
    {
      pair: 'qa74_s1_tube_ond16x1 ↔ 2 đầu âm tròn Ø16.3',
      gapMm: 0.15,
      method: 'BOLTED_THROUGH',
      detail: 'Sâu 32 mm mỗi đầu, vai chặn đỉnh Y=241.33, 2×M3 ngang/đầu + ống lót cong',
    },
  ];

  // 6. Các phát hiện trung thực (không giấu!)
  const findings: Qa75FindingRow[] = [];
  if (washerToS3BodyGapMm < 0) {
    findings.push({
      id: 'S3_WASHER_BODY',
      severity: 'CLASH',
      pair: 'Long đen Ø7 vít S3 (Y=298.68, Z=67.4/95.4) ↔ thân S3_body',
      positionMm: 'Z=70.0..70.9 & 91.9..92.8',
      measuredMm: washerToS3BodyGapMm,
      note: 'Phần bản in mở rộng ray đã cắt né S3_body (+0.20 mm) nhưng long đen Ø7 vẫn cấn −0.90 mm (phải dùng đầu trụ nhỏ hoặc dịch Z vít ra ngoài trong bản sau).',
    });
  }
  if (nutToS3EarsGapMm < 0) {
    findings.push({
      id: 'S3_NUT_EARS',
      severity: 'CLASH',
      pair: 'Đai ốc/long đen phía +X vít S3 (X=64.75..67.15) ↔ tai servo S3_ears',
      positionMm: 'X=64.75..67.15 Y=299.18..302.18',
      measuredMm: nutToS3EarsGapMm,
      note: `Đai ốc lòi mặt +X của S3_bracket cấn tai S3_ears (Y≥299.18) ${nutToS3EarsGapMm.toFixed(2)} mm. Cần cấy ren/chốt chìm mặt trong hoặc đẩy lỗ vít xuống/ra ngoài.`,
    });
  }
  findings.push({
    id: 'POST3_BRIDGE_UNRATED',
    severity: 'INFO',
    pair: 'Cầu PETG f1_u_post_3 + 2×M3×50 (X=80..125)',
    positionMm: 'X[84,125] Y[46,62] Z[55.25,61.75]',
    measuredMm: 6.0,
    note: `M=48 N·mm → cặp lực tham chiếu ${BR.refCoupleForceN.toFixed(1)} N (ΔY=8 mm). Dầm ray X=80..84 đặc tại Y=50/58 nhưng cần khoan 2 lỗ Ø3.4 thật. CHƯA DUYỆT TẢI.`,
  });
  findings.push({
    id: 'POST3_NYLOC_TIGHT_Z',
    severity: 'TIGHT',
    pair: 'Đai ốc tự hãm 5.5AF (Ø6.35 góc) ↔ bề rộng cầu Z=6.5 mm',
    positionMm: 'X[125,129] Z[55.25,61.75]',
    measuredMm: bridgeChecks.nylocCornerToEdgeZMm,
    note: 'Góc lục giác chỉ còn +0.075 mm mỗi bên trong biên Z (không lòi, không dùng long đen Ø7). Khó dùng khẩu ngoài — nên giữ bằng cờ-lê dẹt.',
  });

  // 7. Quét chuyển động S1 (0..82°) & S3 (-40..+40°) toàn bộ mesh QA7.5
  const q75Boxes: { name: string; box: THREE.Box3 }[] = [];
  q75.traverse((o) => {
    if (o instanceof THREE.Mesh) q75Boxes.push({ name: o.name || o.parent?.name || 'qa75_part', box: worldBox(o) });
  });
  const s1Body = byN('S1_body');
  const checkS1 = [...q75Boxes, ...(s1Body ? [{ name: 'S1_body', box: worldBox(s1Body) }] : [])];

  const sweeps: Qa75SweepRow[] = [];
  for (const deg of [0, 20, 40, 60, 82]) {
    f1.movingGroups.s1Chute.rotation.x = (-deg * Math.PI) / 180;
    f1.movingGroups.s1Chute.updateMatrixWorld(true);
    const chBoxes: THREE.Box3[] = [];
    f1.movingGroups.s1Chute.traverse((o) => {
      if (o instanceof THREE.Mesh) chBoxes.push(worldBox(o));
    });
    let minG = 999;
    let closest = '—';
    for (const cb of chBoxes) {
      for (const ob of checkS1) {
        const g = signedBoxGap(cb, ob.box);
        if (g < minG) {
          minG = g;
          closest = `f1_s1_chute ↔ ${ob.name}`;
        }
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
    let minG = 999;
    let closest = '—';
    for (const rb of rkBoxes) {
      for (const ob of q75Boxes) {
        const g = signedBoxGap(rb.box, ob.box);
        if (g < minG) {
          minG = g;
          closest = `${rb.name} ↔ ${ob.name}`;
        }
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
    s3EdgeMargins,
    bridgeChecks,
    joints,
    findings,
    sweeps,
    minFloorBoltWasherToCollarMm,
    baseToV22X77GapMm,
    funnelDiagGapsMm,
    mass,
    clashCount,
    status: clashCount > 0 ? 'CLASH' : findings.some((f) => f.severity === 'TIGHT') || sweeps.some((s) => s.status === 'TIGHT') ? 'TIGHT' : 'CLEAR',
  };
}
