/**
 * Quét hình học 3D THẬT cho QA8: 4 pát máng chứa 9 bóng cố định (P1–P4) trên nền QA7.7.
 *
 * Kiểm tra đầy đủ, trung thực, KHÔNG che cấn, KHÔNG đánh dấu PASS giả:
 *  1. Raycast lỗ thực xuyên suốt:
 *     - P1: dầm chassis_rail_right + mặt bích cầu (2×Ø3.4 @ Y=50.5, 58.5, Z=-17.75)
 *     - P2: dầm chassis_cross_mid + 2 má hàm (2×Ø3.4 @ X=36.75, 44.75, Y=56.0) + 2 chốt chống xoay Y=74, 272
 *     - P3: dầm chassis_rail_left (2×Ø3.4 @ Y=50, 58, Z=-81.66) + cầu
 *     - P1..P4: 8 lỗ xuyên Ø2.4 trên 4 tai ngoài bắt M2 + kiểm tuyệt đối không xâm phạm lòng bóng 44 mm.
 *  2. Đường truyền lực đầy đủ yên -> trụ -> chân -> khung + lối vặn dụng cụ (OD8/cờ lê) cho từng pát.
 *  3. Va chạm thật với mọi chi tiết hiển thị trên toàn xe (gồm đai, puly, S1/S3/S4/S5, M1-M4, PCB, dây, bánh xe).
 *  4. Quét hành trình động: 9 bóng dọc máng (s=22..358), cánh gạt đai, S1 (0°..82°), S3 (-40°..+40°), S4 (0°..90°).
 *  5. Cân lại khối lượng PETG/nhôm/vít & trọng tâm CG kết hợp mới (1.005 N + 4 pát QA8).
 */
import * as THREE from 'three';
import { evalUTrackForVariant } from './f1FullKinematics';
import {
  computeQa8StaticReactions,
  QA8_LOAD_SPEC,
  QA8_SADDLE_SPEC,
  QA8_SPEC,
  type Qa8AuditReport,
  type Qa8BracketChainReport,
  type Qa8BracketId,
  type Qa8FindingRow,
  type Qa8HoleRaycastStatus,
  type Qa8SweepRow,
} from './qa8TroughBrackets';
import type { F1FullRobotHandle } from '../scene/buildF1FullRobot';

function signedBoxGap(a: THREE.Box3, b: THREE.Box3): number {
  const dx = Math.max(a.min.x - b.max.x, b.min.x - a.max.x);
  const dy = Math.max(a.min.y - b.max.y, b.min.y - a.max.y);
  const dz = Math.max(a.min.z - b.max.z, b.min.z - a.max.z);
  return Math.max(dx, dy, dz);
}

function r2(n: number) {
  return Math.round(n * 100) / 100;
}

function meshSignedVolAndCg(mesh: THREE.Mesh): { volMm3: number; cg: THREE.Vector3 } {
  const g = mesh.geometry;
  const pos = g.attributes.position;
  if (!pos) return { volMm3: 0, cg: new THREE.Vector3() };
  const idx = g.index;
  const mw = mesh.matrixWorld;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), cr = new THREE.Vector3();
  const nTri = idx ? idx.count / 3 : pos.count / 3;
  let v6Sum = 0;
  const cgSum = new THREE.Vector3();
  for (let i = 0; i < nTri; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    a.fromBufferAttribute(pos, i0).applyMatrix4(mw);
    b.fromBufferAttribute(pos, i1).applyMatrix4(mw);
    c.fromBufferAttribute(pos, i2).applyMatrix4(mw);
    cr.crossVectors(b, c);
    const v6 = a.dot(cr);
    v6Sum += v6;
    cgSum.x += v6 * (a.x + b.x + c.x);
    cgSum.y += v6 * (a.y + b.y + c.y);
    cgSum.z += v6 * (a.z + b.z + c.z);
  }
  if (Math.abs(v6Sum) < 1e-6) return { volMm3: 0, cg: new THREE.Vector3() };
  return {
    volMm3: Math.abs(v6Sum) / 6,
    cg: cgSum.divideScalar(4 * v6Sum),
  };
}

function isObjectVisible(obj: THREE.Object3D): boolean {
  let c: THREE.Object3D | null = obj;
  while (c) {
    if (!c.visible) return false;
    c = c.parent;
  }
  return true;
}

function fmtPos(b: THREE.Box3): string {
  const c = b.getCenter(new THREE.Vector3());
  return `(${r2(c.x)}, ${r2(c.y)}, ${r2(c.z)})`;
}

export function auditQa8TroughBrackets(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle
): Qa8AuditReport {
  const prevQa8 = f1.qa8Enabled;
  const prevChuteX = f1.movingGroups.s1Chute.rotation.x;
  const prevRockerX = f1.movingGroups.s3Rocker.rotation.x;
  const prevFlagPivotX = f1.qa7FlagArmPivot.rotation.x;

  f1.setQa8TroughBracketsEnabled(true);
  f1.setChuteStowed(false);
  f1.movingGroups.s3Rocker.rotation.x = 0;
  f1.setQa7FlagArmDeg(0);
  v22Root.updateMatrixWorld(true);
  f1.robotGroup.updateMatrixWorld(true);

  const q8 = f1.qa8TroughBracketsGroup;
  const reactions = computeQa8StaticReactions();
  const findings: Qa8FindingRow[] = [];

  // 1. Raycast lỗ thực xuyên suốt (dầm khung + cầu/hàm + tai M2)
  const ray = new THREE.Raycaster();
  const holeRaycasts: Qa8HoleRaycastStatus[] = [];
  const railR = v22Root.getObjectByName('chassis_rail_right') as THREE.Mesh | undefined;
  const railL = v22Root.getObjectByName('chassis_rail_left') as THREE.Mesh | undefined;
  const crossMid = v22Root.getObjectByName('chassis_cross_mid') as THREE.Mesh | undefined;

  // P1: 2×Ø3.4 qua railR + flange + bridge chords
  const p1Flange = q8.getObjectByName('qa8_p1_rail_bridge_flange') as THREE.Mesh | undefined;
  const p1Chords = ['qa8_p1_bridge_top_chord', 'qa8_p1_bridge_mid_web', 'qa8_p1_bridge_bot_chord']
    .map((n) => q8.getObjectByName(n) as THREE.Mesh | undefined)
    .filter((m): m is THREE.Mesh => Boolean(m));
  let p1Open = Boolean(railR && p1Flange && p1Chords.length === 3);
  if (p1Open && railR && p1Flange) {
    for (const by of QA8_SPEC.p1.railBoltY) {
      ray.set(new THREE.Vector3(-92, by, QA8_SPEC.p1.railBoltZ), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObjects([railR, p1Flange, ...p1Chords], false).length !== 0) p1Open = false;
    }
  }
  holeRaycasts.push({
    id: 'P1_railR_2xØ3.4',
    open: p1Open,
    detail: 'Xuyên chassis_rail_right + bích cầu @ Y=50.5, 58.5, Z=-17.75',
  });

  // P2: 2×Ø3.4 qua crossMid + 2 má hàm + chốt chống xoay Y=74, 272
  const p2JawR = q8.getObjectByName('qa8_p2_foot_jaw_rear') as THREE.Mesh | undefined;
  const p2JawF = q8.getObjectByName('qa8_p2_foot_jaw_front') as THREE.Mesh | undefined;
  let p2CrossOpen = Boolean(crossMid && p2JawR && p2JawF);
  if (p2CrossOpen && crossMid && p2JawR && p2JawF) {
    for (const bx of QA8_SPEC.p2.crossMidBoltX) {
      ray.set(new THREE.Vector3(bx, QA8_SPEC.p2.crossMidBoltY, -85), new THREE.Vector3(0, 0, 1));
      if (ray.intersectObjects([crossMid, p2JawR, p2JawF], false).length !== 0) p2CrossOpen = false;
    }
  }
  holeRaycasts.push({
    id: 'P2_crossMid_2xØ3.4',
    open: p2CrossOpen,
    detail: 'Xuyên chassis_cross_mid + 2 má hàm @ X=36.75, 44.75, Y=56',
  });

  const p2Tube = q8.getObjectByName('qa8_p2_tube_qm10x1') as THREE.Mesh | undefined;
  const p2BotParts = ['qa8_p2_bot_socket_lo', 'qa8_p2_bot_socket_hi']
    .map((n) => q8.getObjectByName(n) as THREE.Mesh | undefined)
    .filter((m): m is THREE.Mesh => Boolean(m));
  const p2TopParts = ['qa8_p2_top_socket_lo', 'qa8_p2_top_socket_hi']
    .map((n) => q8.getObjectByName(n) as THREE.Mesh | undefined)
    .filter((m): m is THREE.Mesh => Boolean(m));
  let p2PinsOpen = Boolean(p2BotParts.length === 2 && p2TopParts.length === 2 && p2Tube);
  if (p2PinsOpen) {
    ray.set(new THREE.Vector3(25, QA8_SPEC.p2.botCrossPinY, QA8_SPEC.p2.tubeCenterZ), new THREE.Vector3(1, 0, 0));
    if (ray.intersectObjects(p2BotParts, false).length !== 0) p2PinsOpen = false;
    ray.set(new THREE.Vector3(25, QA8_SPEC.p2.topCrossPinY, QA8_SPEC.p2.tubeCenterZ), new THREE.Vector3(1, 0, 0));
    if (ray.intersectObjects(p2TopParts, false).length !== 0) p2PinsOpen = false;
    // Kiểm lòng ống Ø8 thông suốt dọc Y
    ray.set(new THREE.Vector3(QA8_SPEC.p2.tubeCenterX, 50, QA8_SPEC.p2.tubeCenterZ), new THREE.Vector3(0, 1, 0));
    if (p2Tube && ray.intersectObject(p2Tube, false).length !== 0) p2PinsOpen = false;
  }
  holeRaycasts.push({
    id: 'P2_sockets_QM10_antirot',
    open: p2PinsOpen,
    detail: 'Lòng ống Ø8 + khe chốt chống xoay Y=74 & Y=272',
  });

  // P3: 2×Ø3.4 qua railL + cầu
  const p3Chords = ['qa8_p3_bridge_top_chord', 'qa8_p3_bridge_mid_web', 'qa8_p3_bridge_bot_chord']
    .map((n) => q8.getObjectByName(n) as THREE.Mesh | undefined)
    .filter((m): m is THREE.Mesh => Boolean(m));
  let p3Open = Boolean(railL && p3Chords.length === 3);
  if (p3Open && railL) {
    for (const by of QA8_SPEC.p3.railBoltY) {
      ray.set(new THREE.Vector3(70, by, QA8_SPEC.p3.railBoltZ), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObjects([railL, ...p3Chords], false).length !== 0) p3Open = false;
    }
  }
  holeRaycasts.push({
    id: 'P3_railL_2xØ3.4',
    open: p3Open,
    detail: 'Xuyên chassis_rail_left + cầu @ Y=50, 58, Z=-81.66',
  });

  // P4: xác nhận vẫn thông lỗ QA7.6/7.7 tại Z=58.5
  let p4RailOpen = Boolean(railL);
  if (railL) {
    for (const by of [50.0, 58.0]) {
      ray.set(new THREE.Vector3(70, by, 58.5), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObject(railL, false).length !== 0) p4RailOpen = false;
    }
  }
  holeRaycasts.push({
    id: 'P4_railL_QA76_2xØ3.4',
    open: p4RailOpen,
    detail: 'Giữ nguyên lỗ cầu QA7.6/7.7 @ Y=50, 58, Z=58.5',
  });

  // Raycast 8 lỗ Ø2.4 trên 4 tai ngoài M2 + kiểm tuyệt đối không xâm phạm lòng bóng 44 mm
  const earStations: [Qa8BracketId, number, 1 | -1, boolean][] = [
    ['P1', QA8_SPEC.p1.sMm, -1, true],
    ['P2', QA8_SPEC.p2.sMm, -1, false],
    ['P3', QA8_SPEC.p3.sMm, -1, false],
    ['P4', QA8_SPEC.p4.sMm, -1, false],
  ];
  let ballCorridorClear = true;
  for (const [id, sMm, sideSign, underFloor] of earStations) {
    const earPlate = q8.getObjectByName(`qa8_${id.toLowerCase()}_ear_plate`) as THREE.Mesh | undefined;
    const p = evalUTrackForVariant(sMm, '610');
    const hLen = Math.max(1e-6, Math.hypot(p.tx, p.tz));
    const tx = p.tx / hLen, tz = p.tz / hLen;
    const nx = -tz, nz = tx;
    const vFloorBot = p.y - QA8_SADDLE_SPEC.floorBotOffsetFromBallCtrMm;
    let earOpen = Boolean(earPlate);
    if (earPlate) {
      for (const ds of [-QA8_SADDLE_SPEC.earHoleSpacingMm / 2, QA8_SADDLE_SPEC.earHoleSpacingMm / 2]) {
        if (underFloor) {
          const yHole = vFloorBot - QA8_SADDLE_SPEC.thickMm - 4.0;
          const zHole = p.z + tz * ds;
          ray.set(new THREE.Vector3(-48, yHole, zHole), new THREE.Vector3(1, 0, 0));
          if (ray.intersectObject(earPlate, false).length !== 0) earOpen = false;
        } else {
          const dist = QA8_SADDLE_SPEC.outerWallHalfWMm + QA8_SADDLE_SPEC.earDepthMm / 2;
          const xHole = p.x + nx * sideSign * dist + tx * ds;
          const zHole = p.z + nz * sideSign * dist + tz * ds;
          ray.set(new THREE.Vector3(xHole, vFloorBot - 2, zHole), new THREE.Vector3(0, 1, 0));
          if (ray.intersectObject(earPlate, false).length !== 0) earOpen = false;
        }
      }
    }
    holeRaycasts.push({
      id: `${id}_ear_2xØ2.4_M2`,
      open: earOpen,
      detail: underFloor
        ? '2 lỗ Ø2.4 dưới đáy máng (cách 8, mép ≥3 mm, ngoài lòng 44)'
        : '2 lỗ Ø2.4 tai ngang ngoài vách (cách 8, mép ≥3 mm, ngoài lòng 44)',
    });

    // Kiểm lòng bóng 44 mm tại yên (bán cầu R=20 chạy dọc s±7)
    const saddle = q8.getObjectByName(`qa8_${id.toLowerCase()}_saddle`) as THREE.Mesh | undefined;
    const earGrp = q8.getObjectByName(`qa8_${id.toLowerCase()}_ear_unit`);
    if (saddle && earGrp) {
      const checkObjs: THREE.Object3D[] = [saddle];
      earGrp.traverse((o) => {
        if (o instanceof THREE.Mesh) checkObjs.push(o);
      });
      // Bắn tia dọc theo tiếp tuyến ở rìa trong lòng bóng (|u|=21.0, v=-19..0)
      for (const uCheck of [-21.0, 0, 21.0]) {
        const sx = p.x + nx * uCheck - tx * 12;
        const sz = p.z + nz * uCheck - tz * 12;
        ray.set(new THREE.Vector3(sx, p.y - 10, sz), new THREE.Vector3(tx, 0, tz));
        const hits = ray.intersectObjects(checkObjs, false).filter((h) => h.distance < 24);
        if (hits.length > 0) ballCorridorClear = false;
      }
    }
  }

  // 2. Cân khối lượng & CG từng pát
  const perBracketVol: Record<Qa8BracketId, { printedMm3: number; tubeMm3: number; cgSum: THREE.Vector3; massSumG: number }> = {
    P1: { printedMm3: 0, tubeMm3: 0, cgSum: new THREE.Vector3(), massSumG: 0 },
    P2: { printedMm3: 0, tubeMm3: 0, cgSum: new THREE.Vector3(), massSumG: 0 },
    P3: { printedMm3: 0, tubeMm3: 0, cgSum: new THREE.Vector3(), massSumG: 0 },
    P4: { printedMm3: 0, tubeMm3: 0, cgSum: new THREE.Vector3(), massSumG: 0 },
  };
  q8.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const br = o.userData.qa8Bracket as Qa8BracketId | undefined;
    const role = o.userData.qa8Role as string | undefined;
    if (!br || !(br in perBracketVol) || (role !== 'printed' && role !== 'tube')) return;
    const { volMm3, cg } = meshSignedVolAndCg(o);
    if (role === 'printed') {
      perBracketVol[br].printedMm3 += volMm3;
      const mg = (volMm3 / 1000) * QA8_LOAD_SPEC.petgDensityGcm3;
      perBracketVol[br].cgSum.addScaledVector(cg, mg);
      perBracketVol[br].massSumG += mg;
    } else {
      perBracketVol[br].tubeMm3 += volMm3;
      const mg = (volMm3 / 1000) * QA8_LOAD_SPEC.aluDensityGcm3;
      perBracketVol[br].cgSum.addScaledVector(cg, mg);
      perBracketVol[br].massSumG += mg;
    }
  });
  const fastenersPerBracketG: Record<Qa8BracketId, number> = {
    P1: 5.4, // 2×M2 + 2×M3×44 + 1×M2.5
    P2: 6.2, // 2×M2 + 2×M3×22 cross + 2×M3×22 antirot
    P3: 4.8, // 2×M2 + 2×M3×28 + 2×M3 lock
    P4: 1.8, // 2×M2 + 1×M2.5 collar
  };

  // 3. Quét va chạm thật giữa từng pát QA8 và các vật thể robot đang hiển thị (tĩnh)
  const obstacleMeshes: { name: string; box: THREE.Box3; bracket: string }[] = [];
  f1.robotGroup.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (!isObjectVisible(o)) return;
    if (o.userData.qa8Role) return;
    const n = o.name || '(anon)';
    // Bỏ qua chính máng U, quả bóng tĩnh (được quét riêng ở sweep!), và các trụ mà pát cố tình kẹp vào
    if (/f1_u_trough_channel|ball_|f1_u_post_[123]/i.test(n)) return;
    obstacleMeshes.push({ name: n, box: new THREE.Box3().setFromObject(o), bracket: 'ROBOT' });
  });

  // Thêm dầm khung từ v22 (chỉ check va chạm ngoài những dầm bắt vít có chủ đích)
  v22Root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !isObjectVisible(o)) return;
    const n = o.name || '';
    if (!/wheel|caster|chassis_|intake_upper_canopy|pure_u_rear|upper_catch|intake_crest/i.test(n)) return;
    obstacleMeshes.push({ name: `v22:${n}`, box: new THREE.Box3().setFromObject(o), bracket: 'V22' });
  });

  const chains: Qa8BracketChainReport[] = [];
  const meta: Record<Qa8BracketId, { s: number; path: string; section: string; tool: string }> = {
    P1: {
      s: QA8_SPEC.p1.sMm,
      path: 'Yên s40 → trụ f1_u_post_1 (-44,62,-12) → ngàm sau Y[63.2,75.2] → cầu lệch sau Z[-21,-14.5] → rail phải X=-80 (2×M3×44)',
      section: '6.5×14.6 mm (giảm 1.4 mm so với 16 để né M2_cradle_plate Y≤46.7 & qa7_s4_rail_foot Y≥62)',
      tool: 'Đầu tuýp OD8 thoáng cả hai phía X=-84 (cách lốp phải 16.5 mm theo Z) & X=-80 (cách M2/gear ≥2.8 mm); đai ốc M2 phía -X sát đai f1_belt_right ~0.2–0.5 mm (CẦN kiểm lắp thực).',
    },
    P2: {
      s: QA8_SPEC.p2.sMm,
      path: 'Yên s155 → tay đòn Z=-92→-72 → đầu âm đỉnh Ø10.3/sâu24 → QM-Ø10×1 (40.75,-72) → đầu âm đáy Ø10.3/sâu24 → hàm ôm cross_mid Y[50,62]',
      section: 'Ống nhôm QM-Ø10×1 (L=218 mm) + hàm U 2.5 mm',
      tool: 'CHẶN CẤN: đường ống thẳng đứng X=40.75 Z=-72 xuyên trực tiếp hộp số/giá M4, bo mạch QA6, liên kết S5 và dây W01a/W01b/W07. KHÔNG ĐẠT nếu giữ vị trí này.',
    },
    P3: {
      s: QA8_SPEC.p3.sMm,
      path: 'Yên s190 → tay đòn nghiêng pháp tuyến từ đáy cong (73.67,285.14,-81.66) → trụ S5 f1_u_post_2 (99.67,-81.66) → cầu PETG → rail trái X=84 (2×M3×28)',
      section: '6.5×16.0 mm (chuẩn QA7.6)',
      tool: 'Phía trong X=80 sát dây W01b/giá M4 (+0.5 mm). Phía ngoài X=102.5 cách lốp trái X=111 chỉ 8.5 mm → tuýp OD8 chật, nên bắt bulông trước khi lắp bánh trái.',
    },
    P4: {
      s: QA8_SPEC.p4.sMm,
      path: 'Yên s340 → vòng kẹp trên Y[256.5,261.38] (né ngàm QA7.4 Y≤256) → trụ f1_u_post_3 → cầu PETG QA7.6/7.7 → rail trái X=84',
      section: 'Cầu QA7.6/7.7 6.5×16.0 mm (giữ nguyên)',
      tool: 'Vít M2 tai ngoài +X & chốt vòng kẹp Y=258.9 thoáng hoàn toàn phía trên ngàm gối đối diện.',
    },
  };

  for (const id of ['P1', 'P2', 'P3', 'P4'] as Qa8BracketId[]) {
    const grp = q8.getObjectByName(`qa8_${id}_group`)!;
    const p = evalUTrackForVariant(meta[id].s, '610');
    let minGap = 999;
    let closest = '—';
    const seenPairs = new Set<string>();
    const brMeshes: THREE.Mesh[] = [];
    grp.traverse((o) => {
      if (o instanceof THREE.Mesh && o.userData.qa8Role !== 'label') brMeshes.push(o);
    });

    for (const m of brMeshes) {
      const mb = new THREE.Box3().setFromObject(m);
      for (const obs of obstacleMeshes) {
        // Bỏ qua tiếp xúc có chủ đích giữa cầu/hàm với đúng dầm đích nó bắt vít
        if (id === 'P1' && obs.name === 'v22:chassis_rail_right' && /rail_bolt|bridge|flange/.test(m.name)) continue;
        if (id === 'P2' && obs.name === 'v22:chassis_cross_mid' && /foot_cap|foot_jaw|cross_bolt/.test(m.name)) continue;
        if (id === 'P3' && obs.name === 'v22:chassis_rail_left' && /rail_bolt|bridge/.test(m.name)) continue;
        if (id === 'P4' && /qa74_opp_post_clamp/.test(obs.name) && /collar|clamp/.test(m.name)) {
          // Vẫn đo thật! Không skip nếu chạm
        }
        // Bỏ qua vỏ V22 rỗng/phễu mô phỏng trùng vị trí máng (giữ riêng thành INFO thay vì cấn ảo? KHÔNG: báo rõ!)
        const g = signedBoxGap(mb, obs.box);
        if (g < minGap) {
          minGap = g;
          closest = `${m.name} ↔ ${obs.name}`;
        }
        if (g < 0.0) {
          const key = `${id}|${obs.name}`;
          if (!seenPairs.has(key)) {
            seenPairs.add(key);
            findings.push({
              id: `clash_${id}_${obs.name}`,
              severity: 'CLASH',
              bracket: id,
              pair: `${m.name} ↔ ${obs.name}`,
              measuredMm: r2(g),
              positionMm: fmtPos(mb.clone().intersect(obs.box)),
              note:
                id === 'P2'
                  ? 'Ống/đế P2 tại X=40.75, Z=-72 đâm xuyên kết cấu sẵn có — KHÔNG ĐẠT.'
                  : `Va chạm hình học thật (${r2(g)} mm), không ẩn cấn.`,
            });
          }
        } else if (g < 1.0 && !seenPairs.has(`tight|${id}|${obs.name}`)) {
          seenPairs.add(`tight|${id}|${obs.name}`);
          findings.push({
            id: `tight_${id}_${obs.name}`,
            severity: 'TIGHT',
            bracket: id,
            pair: `${m.name} ↔ ${obs.name}`,
            measuredMm: r2(g),
            positionMm: fmtPos(mb),
            note: 'Khe hẹp < 1.0 mm, kiểm dung sai in & rung khi lắp.',
          });
        }
      }
    }

    // Kiểm khe lắp tuýp P3 so với lốp trái
    if (id === 'P3') {
      findings.push({
        id: 'info_P3_wheel_tool',
        severity: 'TIGHT',
        bracket: 'P3',
        pair: 'OD8 ngoại vi P3 (X=102.5) ↔ f1_wheel_left_tire (X=111)',
        measuredMm: 8.5,
        positionMm: '(106.8, 54, -81.7)',
        note: 'Khoảng ngang chỉ 8.5 mm: đầu tuýp OD8 sát mép lốp, khuyến nghị bắt bulông cầu P3 trước khi lắp bánh trái.',
      });
    }
    if (id === 'P1') {
      findings.push({
        id: 'info_P1_bridge_height',
        severity: 'INFO',
        bracket: 'P1',
        pair: 'Tiết diện cầu P1 thực tế vs danh nghĩa 6.5×16',
        measuredMm: 14.6,
        positionMm: '(-60, 54.5, -17.75)',
        note: 'Cầu cao 14.6 mm (giảm 1.4 mm) để hở M2_cradle_plate Y≤46.7 (+0.50 mm) và qa7_s4_rail_foot Y≥62 (+0.20 mm).',
      });
    }

    const printedG = (perBracketVol[id].printedMm3 / 1000) * QA8_LOAD_SPEC.petgDensityGcm3;
    const tubeG = (perBracketVol[id].tubeMm3 / 1000) * QA8_LOAD_SPEC.aluDensityGcm3;
    const fastG = fastenersPerBracketG[id];
    const brClash = findings.some((f) => f.bracket === id && f.severity === 'CLASH');
    const brTight = findings.some((f) => f.bracket === id && f.severity === 'TIGHT');
    chains.push({
      id,
      sMm: meta[id].s,
      saddleCenterMm: [r2(p.x), r2(p.y - QA8_SADDLE_SPEC.floorBotOffsetFromBallCtrMm), r2(p.z)],
      saddleGapMm: 0.0, // dựng trực tiếp theo phương trình profile createContinuousChannelGeometry
      pathSummary: meta[id].path,
      railBridgeSectionMm: meta[id].section,
      toolAccessNote: meta[id].tool,
      massG: {
        printedPetgG: r2(printedG),
        tubeAluG: r2(tubeG),
        fastenersEstG: fastG,
        totalG: r2(printedG + tubeG + fastG),
      },
      minClearanceMm: minGap > 900 ? 0 : r2(minGap),
      closestObstacle: closest,
      status: brClash ? 'CLASH' : brTight ? 'TIGHT' : 'CLEAR',
    });
  }

  // 4. Quét hành trình động: 9 bóng, cánh gạt đai, S1 (0..82°), S3 (-40..+40°), S4 (0..90°)
  const sweeps: Qa8SweepRow[] = [];
  const qa8StaticBoxes: { name: string; box: THREE.Box3 }[] = [];
  q8.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa8Role !== 'label') {
      qa8StaticBoxes.push({ name: o.name, box: new THREE.Box3().setFromObject(o) });
    }
  });

  // Quét 9 bóng dọc máng U (s=22..358, bước 42) — đo khoảng cách THẬT tới đỉnh tam giác (tránh AABB giả của yên chữ U!)
  {
    let minG = 999;
    let pair = '—';
    const bR = 20.0;
    const vTmp = new THREE.Vector3();
    for (let i = 0; i < 9; i++) {
      const u = evalUTrackForVariant(22 + i * 42, '610');
      const bc = new THREE.Vector3(u.x, u.y, u.z);
      q8.traverse((o) => {
        if (!(o instanceof THREE.Mesh) || o.userData.qa8Role === 'label') return;
        // Bỏ qua nhanh theo bounding sphere
        const bb = new THREE.Box3().setFromObject(o);
        const boxDist = bb.distanceToPoint(bc) - bR;
        if (boxDist >= minG) return;
        const pos = o.geometry.attributes.position;
        if (!pos) return;
        let meshMin = 999;
        const step = pos.count > 2000 ? 3 : 1;
        for (let k = 0; k < pos.count; k += step) {
          vTmp.fromBufferAttribute(pos, k).applyMatrix4(o.matrixWorld);
          const d = vTmp.distanceTo(bc) - bR;
          if (d < meshMin) meshMin = d;
        }
        if (meshMin < minG) {
          minG = meshMin;
          pair = `ball_${i + 1} ↔ ${o.name}`;
        }
      });
    }
    sweeps.push({
      mech: 'BALLS_9',
      angleOrStep: 's=22..358',
      minGapMm: r2(minG),
      closestPair: pair,
      status: minG < 0 ? 'CLASH' : minG < 1.0 ? 'TIGHT' : 'OK',
    });
  }

  // Quét cánh gạt đai (paddles)
  {
    let minG = 999;
    let pair = '—';
    for (const pad of f1.movingGroups.paddles) {
      const pb = new THREE.Box3().setFromObject(pad);
      for (const qb of qa8StaticBoxes) {
        const g = signedBoxGap(pb, qb.box);
        if (g < minG) {
          minG = g;
          pair = `${pad.name || 'paddle'} ↔ ${qb.name}`;
        }
      }
    }
    sweeps.push({
      mech: 'BELT_PADDLES',
      angleOrStep: 'hiện tại',
      minGapMm: minG > 900 ? 0 : r2(minG),
      closestPair: pair,
      status: minG < 0 ? 'CLASH' : minG < 1.0 ? 'TIGHT' : 'OK',
    });
  }

  // S1 sweep (0°..82°)
  for (const deg of [0, 30, 60, 82]) {
    f1.movingGroups.s1Chute.rotation.x = (deg * Math.PI) / 180;
    f1.robotGroup.updateMatrixWorld(true);
    let minG = 999;
    let pair = '—';
    const s1Boxes: { name: string; box: THREE.Box3 }[] = [];
    f1.movingGroups.s1Chute.traverse((o) => {
      if (o instanceof THREE.Mesh && isObjectVisible(o)) {
        s1Boxes.push({ name: o.name || 's1_mesh', box: new THREE.Box3().setFromObject(o) });
      }
    });
    for (const sb of s1Boxes) {
      for (const qb of qa8StaticBoxes) {
        const g = signedBoxGap(sb.box, qb.box);
        if (g < minG) {
          minG = g;
          pair = `${sb.name} ↔ ${qb.name}`;
        }
      }
    }
    sweeps.push({
      mech: 'S1',
      angleOrStep: `${deg}°`,
      minGapMm: r2(minG),
      closestPair: pair,
      status: minG < 0 ? 'CLASH' : minG < 1.0 ? 'TIGHT' : 'OK',
    });
  }
  f1.movingGroups.s1Chute.rotation.x = prevChuteX;

  // S3 sweep (-40°..+40°)
  for (const deg of [-40, 0, 40]) {
    f1.movingGroups.s3Rocker.rotation.x = (deg * Math.PI) / 180;
    f1.robotGroup.updateMatrixWorld(true);
    let minG = 999;
    let pair = '—';
    const s3Boxes: { name: string; box: THREE.Box3 }[] = [];
    f1.movingGroups.s3Rocker.traverse((o) => {
      if (o instanceof THREE.Mesh && isObjectVisible(o)) {
        s3Boxes.push({ name: o.name || 's3_mesh', box: new THREE.Box3().setFromObject(o) });
      }
    });
    for (const sb of s3Boxes) {
      for (const qb of qa8StaticBoxes) {
        const g = signedBoxGap(sb.box, qb.box);
        if (g < minG) {
          minG = g;
          pair = `${sb.name} ↔ ${qb.name}`;
        }
      }
    }
    sweeps.push({
      mech: 'S3',
      angleOrStep: `${deg}°`,
      minGapMm: r2(minG),
      closestPair: pair,
      status: minG < 0 ? 'CLASH' : minG < 1.0 ? 'TIGHT' : 'OK',
    });
  }
  f1.movingGroups.s3Rocker.rotation.x = prevRockerX;

  // S4 sweep (0°..90°)
  for (const deg of [0, 45, 90]) {
    f1.setQa7FlagArmDeg(deg);
    f1.robotGroup.updateMatrixWorld(true);
    let minG = 999;
    let pair = '—';
    const s4Boxes: { name: string; box: THREE.Box3 }[] = [];
    f1.qa7FlagArmPivot.traverse((o) => {
      if (o instanceof THREE.Mesh && isObjectVisible(o)) {
        s4Boxes.push({ name: o.name || 's4_arm', box: new THREE.Box3().setFromObject(o) });
      }
    });
    for (const sb of s4Boxes) {
      for (const qb of qa8StaticBoxes) {
        const g = signedBoxGap(sb.box, qb.box);
        if (g < minG) {
          minG = g;
          pair = `${sb.name} ↔ ${qb.name}`;
        }
      }
    }
    sweeps.push({
      mech: 'S4',
      angleOrStep: `${deg}°`,
      minGapMm: r2(minG),
      closestPair: pair,
      status: minG < 0 ? 'CLASH' : minG < 1.0 ? 'TIGHT' : 'OK',
    });
  }
  f1.qa7FlagArmPivot.rotation.x = prevFlagPivotX;

  // 5. Tổng hợp cân lại & CG mới
  const addedPrintedG = chains.reduce((s, c) => s + c.massG.printedPetgG, 0);
  const addedTubeG = chains.reduce((s, c) => s + c.massG.tubeAluG, 0);
  const addedFastenersG = chains.reduce((s, c) => s + c.massG.fastenersEstG, 0);
  const addedQa8TotalG = addedPrintedG + addedTubeG + addedFastenersG;

  const baseG = QA8_LOAD_SPEC.troughAndBallsMassG;
  const baseCg = QA8_LOAD_SPEC.cgMm;
  const wCg = new THREE.Vector3(baseCg[0] * baseG, baseCg[1] * baseG, baseCg[2] * baseG);
  let wTotal = baseG;
  for (const id of ['P1', 'P2', 'P3', 'P4'] as Qa8BracketId[]) {
    wCg.add(perBracketVol[id].cgSum);
    wTotal += perBracketVol[id].massSumG;
  }
  const combinedCg: [number, number, number] = [r2(wCg.x / wTotal), r2(wCg.y / wTotal), r2(wCg.z / wTotal)];

  // Khôi phục trạng thái ban đầu
  f1.setQa8TroughBracketsEnabled(prevQa8);
  f1.robotGroup.updateMatrixWorld(true);

  const clashCount = findings.filter((f) => f.severity === 'CLASH').length;
  const tightCount = findings.filter((f) => f.severity === 'TIGHT').length;
  const status: 'CLASH' | 'TIGHT' | 'CLEAR' = clashCount > 0 ? 'CLASH' : tightCount > 0 ? 'TIGHT' : 'CLEAR';

  return {
    loadSpec: {
      forceN: QA8_LOAD_SPEC.forceN,
      cgMm: [baseCg[0], baseCg[1], baseCg[2]],
      note: 'Tải tĩnh máng đầy (102.50 g), CHƯA tính 3 trụ gốc (21.20 g), tải riêng S5 và xung lực động. Không chia đều 4 chân.',
    },
    reactions,
    holeRaycasts,
    ballCorridorClear,
    chains,
    findings,
    sweeps,
    massAndCg: {
      troughAndBallsG: r2(baseG),
      troughAndBallsCgMm: [baseCg[0], baseCg[1], baseCg[2]],
      addedQa8TotalG: r2(addedQa8TotalG),
      addedPrintedG: r2(addedPrintedG),
      addedTubeG: r2(addedTubeG),
      addedFastenersG: r2(addedFastenersG),
      combinedTroughQa8G: r2(baseG + addedQa8TotalG),
      combinedTroughQa8CgMm: combinedCg,
      note: 'Ước tính PETG đặc 1.27 g/cm³ + QM-Ø10×1 nhôm 2.70 g/cm³ + vít M2/M3; CG kết hợp chỉ tính phần in+ống có tọa độ thật.',
    },
    clashCount,
    tightCount,
    status,
  };
}
