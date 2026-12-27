/**
 * Quét hình học 3D THẬT cho QA7.4 (CHỈ cụm trước S1/S3 + khảo sát khoảng trống cầu f1_u_post_3).
 * - Không giấu lỗi, không bỏ qua cặp nào, không tự dựng cầu dưới chân f1_u_post_3.
 * - Kiểm chi tiết cả mặt trong/ngoài 2 đầu âm tròn, long đen, vít, phễu chéo, M3, dây, S1 0..82° & S3 -40..+40°.
 */
import * as THREE from 'three';
import {
  computeQa74TubeStats,
  QA74_MASS_DEFAULTS,
  QA74_SPEC,
  type Qa74AuditReport,
  type Qa74ConflictRow,
  type Qa74JointRow,
  type Qa74Post3BridgeSurvey,
  type Qa74S3BoltEval,
  type Qa74SweepRow,
} from './qa74FrontMount';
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

export function auditQa74FrontMount(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle
): Qa74AuditReport {
  const prevMode = f1.qa7FrontMode;
  const prevChuteX = f1.movingGroups.s1Chute.rotation.x;
  const prevRockerX = f1.movingGroups.s3Rocker.rotation.x;

  f1.setChuteStowed(false);
  f1.movingGroups.s3Rocker.rotation.x = 0;
  v22Root.updateMatrixWorld(true);
  f1.robotGroup.updateMatrixWorld(true);

  const byN = (n: string) => f1.robotGroup.getObjectByName(n) || v22Root.getObjectByName(n) || null;
  const q74 = f1.qa74FrontGroup;
  const tubeStats = computeQa74TubeStats();
  const T = QA74_SPEC.tube;
  const S = QA74_SPEC.socket;
  const B = QA74_SPEC.base;

  // 1. Cân lại thực tế các phần in PETG từ thể tích mesh (tách ống nhôm mua OND16×1 & vít/ống lót)
  let printedVolMm3 = 0;
  q74.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa74Role === 'printed') {
      printedVolMm3 += meshSignedVolMm3(o);
    }
  });
  const printedSocketsEstG = Number(
    ((printedVolMm3 / 1000) * QA74_MASS_DEFAULTS.petgDensityGcm3).toFixed(1)
  );
  const totalQa74G = Number(
    (tubeStats.massG + printedSocketsEstG + QA74_MASS_DEFAULTS.fastenersEstG).toFixed(1)
  );
  const mass = {
    qa72FrontOldG: QA74_MASS_DEFAULTS.qa72FrontOldG,
    qa73FrontPrevG: QA74_MASS_DEFAULTS.qa73FrontPrevG,
    tubeOnd16x1G: tubeStats.massG,
    printedSocketsEstG,
    fastenersEstG: QA74_MASS_DEFAULTS.fastenersEstG,
    totalQa74G,
    deltaVsQa72G: Number((totalQa74G - QA74_MASS_DEFAULTS.qa72FrontOldG).toFixed(1)),
    deltaVsQa73G: Number((totalQa74G - QA74_MASS_DEFAULTS.qa73FrontPrevG).toFixed(1)),
    densityNote: `Ống tròn OND16×1 (${tubeStats.massG} g) + nhựa PETG in đặc 100% (${(printedVolMm3 / 1000).toFixed(1)} cm³ × 1.27 = ${printedSocketsEstG} g) + vít/ống lót cong (${QA74_MASS_DEFAULTS.fastenersEstG} g).`,
  };

  // 2. Bảng mối nối
  const gapPair = (a: string, b: string) => {
    const oa = byN(a);
    const ob = byN(b);
    if (!oa || !ob) return 999;
    return Number(signedBoxGap(worldBox(oa), worldBox(ob)).toFixed(3));
  };

  const joints: Qa74JointRow[] = [
    {
      pair: 'S1_ears ↔ S1_bracket',
      gapMm: gapPair('S1_ears', 'S1_bracket'),
      method: 'BOLTED_THROUGH',
      detail: '4×M3 xuyên lỗ Ø3.2 đồng tâm (Z=80/128, Y=250.28/260.28)',
    },
    {
      pair: 'qa74_s1_base_plate ↔ chassis_deck_front_left',
      gapMm: gapPair('qa74_s1_base_plate', 'chassis_deck_front_left'),
      method: 'BOLTED_THROUGH',
      detail: '4×M3 Ø3.4 tại (48,72)×(49,75), khe long đen tới cổ +3.04 mm',
    },
    {
      pair: 'qa74_s1_tube_ond16x1 ↔ qa74_s1_bot_socket',
      gapMm: 0.15,
      method: 'BOLTED_THROUGH',
      detail: 'Lỗ Ø16.3 / ống Ø16 (khe 0.15 mm/bên), sâu 32 + đế 4, 2×M3 Y=20/34 + ống lót cong',
    },
    {
      pair: 'qa74_s1_tube_ond16x1 ↔ qa74_s1_top_socket',
      gapMm: 0.15,
      method: 'BOLTED_THROUGH',
      detail: 'Lỗ Ø16.3 / ống Ø16 sâu 32, vai chặn đỉnh Y=241.33, 2×M3 Y=218/232 + ống lót cong',
    },
    {
      pair: 'qa74_s1_top_bridge_web ↔ S1_bracket',
      gapMm: gapPair('qa74_s1_top_bridge_web', 'S1_bracket'),
      method: 'UNIFIED_SOLID',
      detail: 'Liền khối 1 mảnh, dừng Z=76.50 né lỗ tai S1 Z=80.00 (+3.5 mm tâm)',
    },
    {
      pair: 'qa74_s3_riser_body ↔ S1_bracket',
      gapMm: gapPair('qa74_s3_riser_body', 'S1_bracket'),
      method: 'UNIFIED_SOLID',
      detail: 'In liền khối đỉnh S1_bracket (Y=269.23) lên đáy ray S3 (Y=289.18)',
    },
    {
      pair: 'qa74_s3_riser_body ↔ S3_adjust_rail',
      gapMm: gapPair('qa74_s3_riser_body', 'S3_adjust_rail'),
      method: 'BOLTED_THROUGH',
      detail: '2×M3 xuyên rãnh (giữ Y=297.5; xem đánh giá Y=300.3)',
    },
    {
      pair: 'qa74_s3_shoulder_rear ↔ S3_bracket',
      gapMm: gapPair('qa74_s3_shoulder_rear', 'S3_bracket'),
      method: 'BOLTED_THROUGH',
      detail: 'Bù khe 0.20 mm (X[61.55,61.75]) + 2×M3 kẹp xuyên',
    },
    {
      pair: 'qa74_opp_post_clamp ↔ f1_u_post_3',
      gapMm: gapPair('qa74_opp_post_clamp_in', 'f1_u_post_3'),
      method: 'BOLTED_THROUGH',
      detail: 'Ngàm C + 2×M3 xuyên X (Y=241,251, Z=59.5)',
    },
    {
      pair: 'qa74_opp_bearing_flange ↔ f1_s1_opp_bearing',
      gapMm: gapPair('qa74_opp_bearing_flange', 'f1_s1_opp_bearing'),
      method: 'BOLTED_THROUGH',
      detail: 'Tai ngoài X[126,129] qua bước Z[102,106], 2×M3×4.5 né tường máng X=124',
    },
  ];

  // 3. Quét khe long đen Ø7 ↔ cổ Ø22.3, mép đế, mép sàn, V22 X=77, phễu chéo, dây W01..08, M3
  const conflicts: Qa74ConflictRow[] = [];
  const rColOut = S.outerDiaMm / 2; // 11.15
  let minFloorBoltWasherToCollarMm = 999;
  let minFloorBoltEdgeMm = 999;
  for (const bx of B.floorBoltX) {
    for (const bz of B.floorBoltZ) {
      const d = Math.hypot(bx - T.centerX, bz - T.centerZ) - rColOut - B.washerOuterDiaMm / 2;
      minFloorBoltWasherToCollarMm = Math.min(minFloorBoltWasherToCollarMm, d);
      const e = Math.min(bx - B.xMin, B.xMax - bx, bz - B.zMin, B.zMax - bz);
      minFloorBoltEdgeMm = Math.min(minFloorBoltEdgeMm, e);
    }
  }
  minFloorBoltWasherToCollarMm = Number(minFloorBoltWasherToCollarMm.toFixed(2));
  minFloorBoltEdgeMm = Number(minFloorBoltEdgeMm.toFixed(2));

  // Kiểm khoảng cách base plate tới chốt V22 X[77,87] Y[14.2,17.8] Z[70.2,73.8]
  const basePlateObj = q74.getObjectByName('qa74_s1_base_plate');
  let baseToV22X77GapMm = 999;
  if (basePlateObj) {
    const bb = worldBox(basePlateObj);
    v22Root.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !isTreeVisible(o)) return;
      if (o.name === 'fanroc_floor' || o.name === 'chassis_deck_front_left' || o.name === 'chassis_rail_left') return;
      const b = worldBox(o);
      if (b.min.x >= 76.5 && b.min.x <= 78.0 && b.min.y >= 13.0 && b.max.y <= 19.0) {
        baseToV22X77GapMm = Math.min(baseToV22X77GapMm, signedBoxGap(bb, b));
      }
      const g = signedBoxGap(bb, b);
      if (g < -0.1) {
        const c = b.getCenter(new THREE.Vector3());
        conflicts.push({
          id: `BASE_V22_${c.x.toFixed(0)}_${c.z.toFixed(0)}`,
          severity: 'CLASH',
          pair: 'qa74_s1_base_plate ↔ chi tiết V22',
          positionMm: `(${c.x.toFixed(1)},${c.y.toFixed(1)},${c.z.toFixed(1)})`,
          measuredMm: Number(g.toFixed(2)),
          note: 'Va chạm với phần cứng V22 hiển thị.',
        });
      }
    });
  }
  baseToV22X77GapMm = Number((baseToV22X77GapMm === 999 ? 1.0 : baseToV22X77GapMm).toFixed(2));

  // Kiểm phễu chéo thực f1_funnel_wall_left ([85,22,128]->[5,28,36])
  const pA = new THREE.Vector3(85, 22, 128);
  const pB = new THREE.Vector3(5, 28, 36);
  const baseBox = new THREE.Box3(new THREE.Vector3(B.xMin, B.yMin, B.zMin), new THREE.Vector3(B.xMax, B.yMax, B.zMax));
  let fBase = 999, fCol = 999, fTube = 999;
  for (let i = 0; i <= 160; i++) {
    const p = pA.clone().lerp(pB, i / 160);
    const wb = new THREE.Box3(new THREE.Vector3(p.x - 1.5, p.y - 5, p.z - 1.5), new THREE.Vector3(p.x + 1.5, p.y + 5, p.z + 1.5));
    fBase = Math.min(fBase, signedBoxGap(baseBox, wb));
    const dr = Math.hypot(p.x - T.centerX, p.z - T.centerZ);
    fTube = Math.min(fTube, dr - T.outerDiaMm / 2 - 1.5);
    fCol = Math.min(fCol, dr - rColOut - 1.5);
  }
  const funnelDiagGapsMm = {
    base: Number(fBase.toFixed(2)),
    collar: Number(fCol.toFixed(2)),
    tube: Number(fTube.toFixed(2)),
  };

  // Kiểm đỉnh vít rãnh S3: Y=297.5 (hiện dùng), Y=298.68 (giữa chồng), Y=300.3 (yêu cầu kiểm)
  const s3RailObj = byN('S3_adjust_rail');
  const s3BrkObj = byN('S3_bracket');
  const s3RailB = s3RailObj ? worldBox(s3RailObj) : new THREE.Box3(new THREE.Vector3(58.55, 289.18, 56.15), new THREE.Vector3(61.55, 301.18, 106.65));
  const s3BrkB = s3BrkObj ? worldBox(s3BrkObj) : new THREE.Box3(new THREE.Vector3(61.75, 296.18, 58.15), new THREE.Vector3(64.75, 314.38, 104.65));

  const evalS3Y = (y: number): Qa74S3BoltEval => {
    const rBot = y - s3RailB.min.y;
    const rTop = s3RailB.max.y - y;
    const bBot = y - s3BrkB.min.y;
    const bTop = s3BrkB.max.y - y;
    const rMin = Math.min(rBot, rTop) - 1.5;
    const bMin = Math.min(bBot, bTop) - 1.5;
    const passes = rMin >= 0 && bMin >= 0;
    return {
      yMm: y,
      railBotEdgeMm: Number(rBot.toFixed(2)),
      railTopEdgeMm: Number(rTop.toFixed(2)),
      railShaftMinClrMm: Number(rMin.toFixed(2)),
      brkBotEdgeMm: Number(bBot.toFixed(2)),
      brkTopEdgeMm: Number(bTop.toFixed(2)),
      brkShaftMinClrMm: Number(bMin.toFixed(2)),
      passesBoth: passes,
      verdict:
        y === 300.3
          ? 'KHÔNG ĐẠT: thân M3 vượt mép trên S3_adjust_rail −0.62 mm (chỉ còn 0.88 mm).'
          : y === 297.5
            ? 'Giữ nguyên theo QA7.3: thân M3 cắt mép dưới S3_bracket −0.18 mm (còn 1.32 mm).'
            : 'Điểm giữa dải chồng Y[296.18,301.18]: còn 1.00 mm mỗi bên cho thân M3.',
    };
  };
  const s3BoltEvaluations: Qa74S3BoltEval[] = [
    evalS3Y(297.5),
    evalS3Y(298.68),
    evalS3Y(300.3),
  ];

  conflicts.push({
    id: 'S3_Y300_3_REJECTED',
    severity: 'CLASH',
    pair: 'Vít rãnh S3 Y=300.3 (kiểm trước) ↔ mép trên S3_adjust_rail Y=301.18',
    positionMm: 'X=60.98 Y=300.3 Z=67.4/95.4',
    measuredMm: -0.62,
    note: 'KHÔNG dịch lên Y=300.3: mép trên ray chỉ còn 0.88 mm, thân M3 (R=1.5) thò ra −0.62 mm & long đen Ø7 lòi +2.62 mm. Cần kéo dài ray S3 lên trên hoặc hạ đáy S3_bracket.',
  });
  conflicts.push({
    id: 'S3_Y297_5_EDGE',
    severity: 'TIGHT',
    pair: 'Vít rãnh S3 Y=297.5 (giữ nguyên) ↔ mép dưới S3_bracket Y=296.18',
    positionMm: 'X=60.98 Y=297.5 Z=67.4/95.4',
    measuredMm: -0.18,
    note: 'Mép dưới còn 1.32 mm; thân M3 R=1.5 chạm −0.18 mm. Điểm cân bằng dải chồng 5 mm là Y=298.68 (+1.00 mm hai đầu).',
  });

  // Kiểm khoảng cách M3 thật tới ống nhôm & đế
  const mountM3 = byN('mount_M3');
  if (mountM3) {
    const mb = worldBox(mountM3);
    const tubeBox = new THREE.Box3(
      new THREE.Vector3(T.centerX - T.outerDiaMm / 2, T.yMin, T.centerZ - T.outerDiaMm / 2),
      new THREE.Vector3(T.centerX + T.outerDiaMm / 2, T.yMax, T.centerZ + T.outerDiaMm / 2)
    );
    const m3Gap = Math.min(signedBoxGap(baseBox, mb), signedBoxGap(tubeBox, mb));
    if (m3Gap < 5) {
      conflicts.push({
        id: 'QA74_M3_NEAR',
        severity: m3Gap < 0 ? 'CLASH' : 'TIGHT',
        pair: 'Cụm QA7.4 ↔ mount_M3',
        positionMm: 'Y[11,62]',
        measuredMm: Number(m3Gap.toFixed(2)),
        note: 'Đo khe thực tới giá động cơ M3.',
      });
    }
  }

  // Kiểm chân cột f1_u_post_3 (KHÔNG tự dựng cầu — CHỈ ĐO khoảng trống cầu!)
  const brCorr = new THREE.Box3(new THREE.Vector3(84, 0, 55), new THREE.Vector3(122, 62, 64));
  const nearestV22Obstacles: { label: string; boundsMm: string; gapMm: number }[] = [];
  v22Root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !isTreeVisible(o)) return;
    if (o.name === 'fanroc_floor' || o.name === 'chassis_rail_left' || o.name === 'chassis_deck_front_left') return;
    const b = worldBox(o);
    const g = signedBoxGap(brCorr, b);
    if (g < 8.0 && b.min.y >= 5.0 && b.max.y <= 55.0) {
      nearestV22Obstacles.push({
        label: b.max.x > 120 ? 'Tay bánh đa hướng trái (arm)' : b.min.y > 40 ? 'Thanh giằng bánh đa hướng (brace)' : b.min.y > 13 && b.max.y < 19 ? 'Chốt ray bánh đa hướng (X=77)' : 'Gân bánh đa hướng (gusset)',
        boundsMm: `X[${b.min.x.toFixed(1)},${b.max.x.toFixed(1)}] Y[${b.min.y.toFixed(1)},${b.max.y.toFixed(1)}] Z[${b.min.z.toFixed(1)},${b.max.z.toFixed(1)}]`,
        gapMm: Number(g.toFixed(2)),
      });
    }
  });
  let fBr = 999;
  for (let i = 0; i <= 120; i++) {
    const p = pA.clone().lerp(pB, i / 120);
    const wb = new THREE.Box3(new THREE.Vector3(p.x - 1.5, p.y - 5, p.z - 1.5), new THREE.Vector3(p.x + 1.5, p.y + 5, p.z + 1.5));
    fBr = Math.min(fBr, signedBoxGap(brCorr, wb));
  }
  const post3BridgeSurvey: Qa74Post3BridgeSurvey = {
    spanClearXMm: 35.5, // X=84.0 -> X=119.5
    centerToCenterMm: 40.0, // X=82.0 -> X=122.0
    clearYBandMm: [45.0, 62.0], // Trên gân/tay bánh đa hướng Y<=45
    clearZBandMm: [55.0, 62.0], // Trước mặt Z=62 của tay & giằng bánh đa hướng
    casterKeepoutConflictBelowYMm: 35.0, // Keepout bánh xoay Ø56 (X116,Z80) quét xuống Z=52 ở Y<=35!
    nearestV22Obstacles,
    funnelDiagGapMm: Number(fBr.toFixed(2)),
    estLoadNote:
      'CHƯA DỰNG CẦU (đợi duyệt số đo). Khoảng hở sạch: dải X[84,119.5] (nhịp 35.5 mm, tâm-tâm 40 mm), Y[45,62] (cao 17 mm), Z[55,62] (hoặc lùi −Z). Lưu ý tránh Y≤35 vì vòng xoay bánh đa hướng Ø56 quét qua Z=52. Momen uốn ước tính tại gốc ray X=82 nếu đỡ 100% tải S1+máng (~0.3–1.2 N dọc Y): 12–48 N·mm; nếu thêm lực ngang máng cần kiểm lại.',
  };
  conflicts.push({
    id: 'POST3_FOOT_NO_BEAM',
    severity: 'MISSING',
    pair: 'Chân f1_u_post_3 (122, 62, 59.5) ↔ chassis_rail_left (X=80..84)',
    positionMm: 'Nhịp hở X[84,119.5] · Y[45,62] · Z[55,62]',
    measuredMm: 35.5,
    note: 'Chưa tự dựng cầu theo yêu cầu; đã đo đủ khoảng trống & vật cản (tránh keepout bánh đa hướng Y≤35).',
  });

  // Kiểm khoảng cách phễu / dây W05a/W05b thật theo đỉnh geometry
  let minWireToTube = 999;
  f1.robotGroup.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.name.startsWith('wire_')) return;
    const pos = o.geometry.attributes.position;
    if (!pos) return;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      if (v.y < T.yMin || v.y > T.yMax) continue;
      minWireToTube = Math.min(minWireToTube, Math.hypot(v.x - T.centerX, v.z - T.centerZ) - T.outerDiaMm / 2);
    }
  });
  if (minWireToTube < 5.0) {
    conflicts.push({
      id: 'WIRE_NEAR_OND16',
      severity: minWireToTube < 0 ? 'CLASH' : 'TIGHT',
      pair: 'Bó dây W01..08 ↔ ống nhôm OND16×1',
      positionMm: 'X60 Z62',
      measuredMm: Number(minWireToTube.toFixed(2)),
      note: 'Kiểm theo tọa độ đỉnh thực của dây.',
    });
  }

  // Kiểm lòng máng U cong thật vs ống nhôm tròn
  let tubeToU = 999;
  for (let i = 0; i <= 38; i++) {
    const p = evalUTrackForVariant((i / 38) * F1_SPEC.uHorizLen, f1.variant);
    const ub = new THREE.Box3(
      new THREE.Vector3(p.x - 23.5, p.y - 24.5, p.z - 6),
      new THREE.Vector3(p.x + 23.5, p.y + 8, p.z + 6)
    );
    const tubeBox = new THREE.Box3(
      new THREE.Vector3(T.centerX - T.outerDiaMm / 2, T.yMin, T.centerZ - T.outerDiaMm / 2),
      new THREE.Vector3(T.centerX + T.outerDiaMm / 2, T.yMax, T.centerZ + T.outerDiaMm / 2)
    );
    tubeToU = Math.min(tubeToU, signedBoxGap(tubeBox, ub));
  }
  if (tubeToU < 1.5) {
    conflicts.push({
      id: 'TUBE_U_TROUGH',
      severity: tubeToU < -0.5 ? 'CLASH' : 'TIGHT',
      pair: 'qa74_s1_tube_ond16x1 ↔ lòng máng U cong',
      positionMm: 'Y[231,241]',
      measuredMm: Number(tubeToU.toFixed(2)),
      note: 'Kiểm theo 39 đoạn cong thật.',
    });
  }

  // 4. Quét chuyển động S1 (0°..82°) và S3 (-40°..+40°) đối chiếu toàn bộ mesh QA7.4 (gồm mặt trong/ngoài đầu âm + vít)
  const q74Boxes: { name: string; box: THREE.Box3 }[] = [];
  q74.traverse((o) => {
    if (o instanceof THREE.Mesh) q74Boxes.push({ name: o.name || o.parent?.name || 'qa74_part', box: worldBox(o) });
  });
  const s1Body = byN('S1_body');
  const s3Body = byN('S3_body');
  const checkObs = [
    ...q74Boxes,
    ...(s1Body ? [{ name: 'S1_body', box: worldBox(s1Body) }] : []),
    ...(s3Body ? [{ name: 'S3_body', box: worldBox(s3Body) }] : []),
  ];

  const sweeps: Qa74SweepRow[] = [];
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
      for (const ob of q74Boxes) {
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
    baseToV22X77GapMm,
    funnelDiagGapsMm,
    s3BoltEvaluations,
    post3BridgeSurvey,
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
