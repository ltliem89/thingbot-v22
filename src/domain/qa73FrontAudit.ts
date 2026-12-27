/**
 * Quét hình học 3D THẬT cho QA7.3 (CHỈ cụm trước S1/S3 + gối đối diện).
 * - Không bỏ qua bất kỳ cặp va chạm nào; không tự đổi tọa độ/thông số.
 * - Tách rõ liên kết có vít xuyên / liền khối / chỉ chạm / hở / thiếu dầm đỡ.
 */
import * as THREE from 'three';
import {
  computeQa73TubeStats,
  QA73_MASS_DEFAULTS,
  QA73_SPEC,
  type Qa73AuditReport,
  type Qa73ConflictRow,
  type Qa73JointRow,
  type Qa73SweepRow,
} from './qa73FrontMount';
import { F1_SPEC } from './f1Kinematics';
import { evalUTrackForVariant } from './f1FullKinematics';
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

export function auditQa73FrontMount(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle
): Qa73AuditReport {
  const prevMode = f1.qa7FrontMode;
  const prevChuteX = f1.movingGroups.s1Chute.rotation.x;
  const prevRockerX = f1.movingGroups.s3Rocker.rotation.x;

  f1.setChuteStowed(false);
  f1.movingGroups.s3Rocker.rotation.x = 0;
  v22Root.updateMatrixWorld(true);
  f1.robotGroup.updateMatrixWorld(true);

  const byN = (n: string) => f1.robotGroup.getObjectByName(n) || v22Root.getObjectByName(n) || null;
  const q73 = f1.qa73FrontGroup;
  const tubeStats = computeQa73TubeStats();

  // 1. Tính thể tích & khối lượng các phần in QA7.3 trực tiếp từ mesh
  let printedVolMm3 = 0;
  q73.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa73Role === 'printed') {
      printedVolMm3 += meshSignedVolMm3(o);
    }
  });
  const printedPartsEstG = Number(
    ((printedVolMm3 / 1000) * QA73_MASS_DEFAULTS.petgDensityGcm3).toFixed(1)
  );
  const totalQa73G = Number(
    (tubeStats.massG + printedPartsEstG + QA73_MASS_DEFAULTS.fastenersEstG).toFixed(1)
  );
  const mass = {
    qa72FrontOldG: QA73_MASS_DEFAULTS.qa72FrontOldG,
    tubeAlu6063G: tubeStats.massG,
    printedPartsEstG,
    fastenersEstG: QA73_MASS_DEFAULTS.fastenersEstG,
    totalQa73G,
    deltaVsQa72G: Number((totalQa73G - QA73_MASS_DEFAULTS.qa72FrontOldG).toFixed(1)),
    densityNote: `Ống nhôm 6063-T5 (${tubeStats.massG} g) + nhựa PETG giả định đặc 100% (${(printedVolMm3 / 1000).toFixed(1)} cm³ × 1.27 = ${printedPartsEstG} g) + bộ vít/ống chống bóp ước tính (${QA73_MASS_DEFAULTS.fastenersEstG} g).`,
  };

  // 2. Kiểm tra mối nối trong chuỗi chịu lực S1 + S3 + gối đối diện
  const gapPair = (a: string, b: string) => {
    const oa = byN(a);
    const ob = byN(b);
    if (!oa || !ob) return 999;
    return Number(signedBoxGap(worldBox(oa), worldBox(ob)).toFixed(3));
  };

  const joints: Qa73JointRow[] = [
    {
      pair: 'S1_ears ↔ S1_bracket',
      gapMm: gapPair('S1_ears', 'S1_bracket'),
      method: 'BOLTED_THROUGH',
      detail: '4×M3 xuyên lỗ Ø3.2 đồng tâm (Z=80/128, Y=250.28/260.28)',
    },
    {
      pair: 'qa73_s1_base_plate ↔ chassis_deck_front_left',
      gapMm: gapPair('qa73_s1_base_plate', 'chassis_deck_front_left'),
      method: 'BOLTED_THROUGH',
      detail: '4×M3 xuyên đế Y[11,15] + sàn Y[7,11], lỗ Ø3.4 tại (51,73)×(54,74)',
    },
    {
      pair: 'qa73_s1_tube_6063 ↔ qa73_s1_base_socket',
      gapMm: 0.2,
      method: 'BOLTED_THROUGH',
      detail: 'Khe lắp 0.2 mm/bên + 2×M3 ngang X (Y=20,34) có ống chống bóp Ø5.6/3.2',
    },
    {
      pair: 'qa73_s1_tube_6063 ↔ qa73_s1_top_collar_unit',
      gapMm: 0.2,
      method: 'BOLTED_THROUGH',
      detail: 'Khe lắp 0.2 mm/bên + 2×M3 ngang X (Y=218,232) có ống chống bóp Ø5.6/3.2',
    },
    {
      pair: 'qa73_s1_top_bridge_web ↔ S1_bracket',
      gapMm: gapPair('qa73_s1_top_bridge_web', 'S1_bracket'),
      method: 'UNIFIED_SOLID',
      detail: 'In liền khối 1 mảnh (Z dừng ở 76.50, né lỗ tai S1 Z=80.00 +1.9 mm mép)',
    },
    {
      pair: 'qa73_s3_riser_body ↔ S1_bracket',
      gapMm: gapPair('qa73_s3_riser_body', 'S1_bracket'),
      method: 'UNIFIED_SOLID',
      detail: 'In liền khối đỉnh S1_bracket (Y=269.23) lên đáy ray S3 (Y=289.18)',
    },
    {
      pair: 'qa73_s3_riser_body ↔ S3_adjust_rail',
      gapMm: gapPair('qa73_s3_riser_body', 'S3_adjust_rail'),
      method: 'BOLTED_THROUGH',
      detail: '2×M3 xuyên qua rãnh đứng S3_adjust_rail (Y=297.5, Z=67.4/95.4)',
    },
    {
      pair: 'qa73_s3_shoulder_rear ↔ S3_bracket',
      gapMm: gapPair('qa73_s3_shoulder_rear', 'S3_bracket'),
      method: 'BOLTED_THROUGH',
      detail: 'Bù đúng khe 0.20 mm (X[61.55,61.75]) + 2×M3 kẹp xuyên',
    },
    {
      pair: 'qa73_opp_post_clamp ↔ f1_u_post_3',
      gapMm: gapPair('qa73_opp_post_clamp_in', 'f1_u_post_3'),
      method: 'BOLTED_THROUGH',
      detail: 'Ngàm C ôm kín + 2×M3 xuyên X (Y=241,251, Z=59.5)',
    },
    {
      pair: 'qa73_opp_bearing_flange ↔ f1_s1_opp_bearing',
      gapMm: gapPair('qa73_opp_bearing_flange', 'f1_s1_opp_bearing'),
      method: 'BOLTED_THROUGH',
      detail: 'Tai ngoài X[126,129] liền dầm qua bước Z[102,106], 2×M3×4.5 (Y=246.28, Z=108.5/118.5) né tường máng X=124',
    },
  ];

  // 3. Quét xung đột THẬT & THIẾU KẾT CẤU (giữ nguyên tọa độ, không giấu lỗi!)
  const conflicts: Qa73ConflictRow[] = [];
  const B = QA73_SPEC.base;
  const colOutX0 = QA73_SPEC.tube.centerX - B.boreSquareMm / 2 - B.collarWallMm; // 52.8
  const colOutX1 = QA73_SPEC.tube.centerX + B.boreSquareMm / 2 + B.collarWallMm; // 71.2
  const colOutZ0 = QA73_SPEC.tube.centerZ - B.boreSquareMm / 2 - B.collarWallMm; // 54.8
  const colOutZ1 = QA73_SPEC.tube.centerZ + B.boreSquareMm / 2 + B.collarWallMm; // 73.2
  let minFloorBoltWasherToCollarMm = 999;
  let minFloorBoltEdgeMm = 999;

  for (const bx of B.floorBoltX) {
    for (const bz of B.floorBoltZ) {
      const dx = Math.max(colOutX0 - bx, bx - colOutX1, 0);
      const dz = Math.max(colOutZ0 - bz, bz - colOutZ1, 0);
      const dCorner = Math.hypot(dx, dz);
      const washerGap = Number((dCorner - B.washerOuterDiaMm / 2).toFixed(2));
      if (washerGap < minFloorBoltWasherToCollarMm) minFloorBoltWasherToCollarMm = washerGap;
      const edgeB = Math.min(bx - B.xMin, B.xMax - bx, bz - B.zMin, B.zMax - bz);
      if (edgeB < minFloorBoltEdgeMm) minFloorBoltEdgeMm = edgeB;
    }
  }
  if (minFloorBoltWasherToCollarMm < 0) {
    conflicts.push({
      id: 'FLOOR_BOLT_COLLAR',
      severity: 'CLASH',
      pair: '4× long đen/mũ M3 sàn ↔ góc ngoài cổ ôm 18.4×18.4',
      positionMm: '(51,73)×(54,74) vs X[52.8,71.2] Z[54.8,73.2]',
      measuredMm: minFloorBoltWasherToCollarMm,
      note: `Tâm vít cách góc cổ ôm chỉ 1.97 mm → long đen Ø7 cấn -1.53 mm, góc lục giác Ø6.4 cấn -1.23 mm; khó đặt khẩu/tua vít (không tự dịch tọa độ!).`,
    });
  }

  // Quét đế sàn qa73_s1_base_plate ↔ vật thể V22 hiển thị (bắt đúng chốt V22 -0.80 mm!)
  const basePlateObj = q73.getObjectByName('qa73_s1_base_plate');
  if (basePlateObj) {
    const baseBox = worldBox(basePlateObj);
    let worstV22Gap = 999;
    let worstV22Pos = '';
    v22Root.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !isTreeVisible(o)) return;
      if (o.name === 'fanroc_floor' || o.name === 'chassis_deck_front_left') return;
      const b = worldBox(o);
      const g = signedBoxGap(baseBox, b);
      if (g < worstV22Gap) {
        worstV22Gap = g;
        const c = b.getCenter(new THREE.Vector3());
        worstV22Pos = `${o.name || 'v22_part'} @ (${c.x.toFixed(1)},${c.y.toFixed(1)},${c.z.toFixed(1)})`;
      }
    });
    if (worstV22Gap < -0.1) {
      conflicts.push({
        id: 'BASE_V22_INTERFERE',
        severity: 'CLASH',
        pair: 'qa73_s1_base_plate ↔ chi tiết V22 (mặt trong ray trái)',
        positionMm: worstV22Pos,
        measuredMm: Number(worstV22Gap.toFixed(2)),
        note: 'Đế X[46,78] Z[49,79] Y[11,15] va vào chi tiết V22 X[77,87] Y[14.2,17.8] Z[70.2,73.8].',
      });
    }
  }

  // Kiểm chân cột f1_u_post_3 xuống khung thật (KHÔNG bịa dầm!)
  const post3Foot = new THREE.Box3(
    new THREE.Vector3(119.5, 61.5, 57.0),
    new THREE.Vector3(124.5, 62.5, 62.0)
  );
  const railL = byN('chassis_rail_left');
  const post3FootGapToBeamMm = railL ? Number(signedBoxGap(post3Foot, worldBox(railL)).toFixed(2)) : 999;
  if (post3FootGapToBeamMm > 0.5) {
    conflicts.push({
      id: 'POST3_FOOT_NO_BEAM',
      severity: 'MISSING',
      pair: 'Chân f1_u_post_3 (122, 62, 59.5) ↔ dầm khung thật',
      positionMm: 'X[119.5,124.5] Y=62 Z[57,62]',
      measuredMm: post3FootGapToBeamMm,
      note: 'KHÔNG có dầm khung dưới chân f1_u_post_3 (cách chassis_rail_left 35.5 mm). Cần bổ sung tay ngang/chân cột thật trước khi chịu tải.',
    });
  }

  // Kiểm khe mép dưới lỗ rãnh S3_bracket với vít Y=297.5
  const s3EdgeBotMm = Number((QA73_SPEC.s3.slotBoltY - 296.18).toFixed(2));
  if (s3EdgeBotMm < 2.0) {
    conflicts.push({
      id: 'S3_SLOT_BOLT_EDGE',
      severity: 'TIGHT',
      pair: '2× vít rãnh S3 (Y=297.5) ↔ mép dưới S3_bracket (Y=296.18)',
      positionMm: 'X=61.75 Y=297.5 Z=67.4/95.4',
      measuredMm: s3EdgeBotMm,
      note: 'Mép dưới rất mỏng (1.32 mm) do S3_adjust_rail chỉ chồng S3_bracket trên dải Y[296.18, 301.18].',
    });
  }

  // Kiểm ống nhôm/đế tới vách phễu chéo f1_funnel_wall_left ([85,22,128]->[5,28,36])
  const pA = new THREE.Vector3(85, 22, 128);
  const pB = new THREE.Vector3(5, 28, 36);
  const tubeBox = new THREE.Box3(new THREE.Vector3(56, 11, 58), new THREE.Vector3(68, 241.33, 70));
  const baseBox = new THREE.Box3(new THREE.Vector3(46, 11, 49), new THREE.Vector3(78, 15, 79));
  let funnelMinGap = 999;
  for (let i = 0; i <= 80; i++) {
    const p = pA.clone().lerp(pB, i / 80);
    const wb = new THREE.Box3(
      new THREE.Vector3(p.x - 1.5, p.y - 5, p.z - 1.5),
      new THREE.Vector3(p.x + 1.5, p.y + 5, p.z + 1.5)
    );
    funnelMinGap = Math.min(funnelMinGap, signedBoxGap(baseBox, wb), signedBoxGap(tubeBox, wb));
  }
  if (funnelMinGap < 5.0) {
    conflicts.push({
      id: 'BASE_FUNNEL_WALL',
      severity: 'TIGHT',
      pair: 'qa73_s1_base_plate ↔ vách phễu f1_funnel_wall_left',
      positionMm: 'Z≈81..85 X≈46..48 Y≈20..25',
      measuredMm: Number(funnelMinGap.toFixed(2)),
      note: 'Hở thực theo đường chéo phễu (không cấn).',
    });
  }

  // 4. Quét chuyển động S1 (0°..82°) và S3 (-40°..+40°) đối chiếu cụm QA7.3 + thân/tai servo
  const q73Boxes: { name: string; box: THREE.Box3 }[] = [];
  q73.traverse((o) => {
    if (o instanceof THREE.Mesh) q73Boxes.push({ name: o.name || 'qa73_part', box: worldBox(o) });
  });
  const s1Body = byN('S1_body');
  const s3Body = byN('S3_body');
  const s1Ref = s1Body ? [{ name: 'S1_body', box: worldBox(s1Body) }] : [];
  const s3Ref = s3Body ? [{ name: 'S3_body', box: worldBox(s3Body) }] : [];
  const checkObs = [...q73Boxes, ...s1Ref, ...s3Ref];

  const sweeps: Qa73SweepRow[] = [];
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
      for (const ob of checkObs) {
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
      for (const ob of q73Boxes) {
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

  // Kiểm lòng máng U cong thật vs ống nhôm
  const uBoxes: THREE.Box3[] = [];
  for (let i = 0; i <= 38; i++) {
    const p = evalUTrackForVariant((i / 38) * F1_SPEC.uHorizLen, f1.variant);
    uBoxes.push(
      new THREE.Box3(
        new THREE.Vector3(p.x - 23.5, p.y - 24.5, p.z - 6),
        new THREE.Vector3(p.x + 23.5, p.y + 8, p.z + 6)
      )
    );
  }
  const tubeToU = Math.min(...uBoxes.map((ub) => signedBoxGap(tubeBox, ub)));
  if (tubeToU < 1.5) {
    conflicts.push({
      id: 'TUBE_U_TROUGH',
      severity: tubeToU < -0.5 ? 'CLASH' : 'TIGHT',
      pair: 'qa73_s1_tube_6063 ↔ lòng máng U cong',
      positionMm: 'Y[231,241]',
      measuredMm: Number(tubeToU.toFixed(2)),
      note: 'Kiểm theo 39 đoạn cong thật.',
    });
  }

  // Khôi phục trạng thái
  f1.movingGroups.s1Chute.rotation.x = prevChuteX;
  f1.movingGroups.s3Rocker.rotation.x = prevRockerX;
  f1.setQa7FrontMode(prevMode);
  f1.robotGroup.updateMatrixWorld(true);

  const clashCount =
    conflicts.filter((c) => c.severity === 'CLASH').length +
    sweeps.filter((s) => s.status === 'CLASH').length;
  const missingCount = conflicts.filter((c) => c.severity === 'MISSING').length;

  return {
    mode: prevMode,
    tubeStats,
    joints,
    conflicts,
    sweeps,
    minFloorBoltEdgeMm,
    minFloorBoltWasherToCollarMm,
    post3FootGapToBeamMm,
    mass,
    clashCount,
    missingCount,
    status:
      clashCount > 0 || missingCount > 0
        ? 'CLASH'
        : conflicts.some((c) => c.severity === 'TIGHT') || sweeps.some((s) => s.status === 'TIGHT')
          ? 'TIGHT'
          : 'CLEAR',
  };
}
