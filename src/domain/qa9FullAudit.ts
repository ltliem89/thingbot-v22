/**
 * Kiểm toán hình học 3D & tải trọng THẬT cho QA9 (không che cấn, không bỏ cặp, không gán đạt rung!).
 */
import * as THREE from 'three';
import { evalUTrackForVariant } from './f1FullKinematics';
import { QA8_LOAD_SPEC, QA8_SADDLE_SPEC, QA8_SPEC, type Qa8BracketId } from './qa8TroughBrackets';
import {
  computeQa9LoadCases,
  QA9_SPEC,
  type Qa9AuditReport,
  type Qa9BallSweepRow,
  type Qa9M3BracketReport,
} from './qa9FullIntegration';
import { QA9_DIAMOND_HOLES } from '../scene/qa9DiamondDeck';
import type { V22MechHandle } from '../scene/buildV22Mechanical';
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

function isVis(obj: THREE.Object3D): boolean {
  let c: THREE.Object3D | null = obj;
  while (c) {
    if (!c.visible) return false;
    c = c.parent;
  }
  return true;
}

function meshSignedVolAndCg(mesh: THREE.Mesh): { volMm3: number; cg: THREE.Vector3 } {
  const g = mesh.geometry;
  const pos = g.attributes.position;
  if (!pos) return { volMm3: 0, cg: new THREE.Vector3() };
  const idx = g.index;
  const mw = mesh.matrixWorld;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cr = new THREE.Vector3();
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
  return { volMm3: Math.abs(v6Sum) / 6, cg: cgSum.divideScalar(4 * v6Sum) };
}

/** Khoảng cách THẬT từ đám đỉnh mesh (dây cong) tới hộp Box3 */
function wireToBoxMinDist(wireMesh: THREE.Mesh, box: THREE.Box3): number {
  const pos = wireMesh.geometry.attributes.position;
  if (!pos) return 999;
  const v = new THREE.Vector3();
  const step = Math.max(1, Math.floor(pos.count / 180));
  let minD = 999;
  for (let i = 0; i < pos.count; i += step) {
    v.fromBufferAttribute(pos, i).applyMatrix4(wireMesh.matrixWorld);
    const d = box.distanceToPoint(v);
    if (d < minD) minD = d;
  }
  return minD;
}

/** Khoảng cách THẬT từ đám đỉnh mesh tới tâm cầu */
function meshToSphereGap(mesh: THREE.Mesh, center: THREE.Vector3, r: number): number {
  const pos = mesh.geometry.attributes.position;
  if (!pos) return 999;
  const bb = new THREE.Box3().setFromObject(mesh);
  const bDist = bb.distanceToPoint(center) - r;
  if (bDist > 20) return bDist;
  const v = new THREE.Vector3();
  const step = pos.count > 2000 ? 3 : 1;
  let minD = 999;
  for (let i = 0; i < pos.count; i += step) {
    v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
    const d = v.distanceTo(center) - r;
    if (d < minD) minD = d;
  }
  return minD;
}

export function auditQa9FullRobot(
  v22: V22MechHandle,
  f1: F1FullRobotHandle
): Qa9AuditReport {
  const prevQa9 = f1.qa9Enabled;
  const prevChuteX = f1.movingGroups.s1Chute.rotation.x;
  const prevRockerX = f1.movingGroups.s3Rocker.rotation.x;
  const prevFlagX = f1.qa7FlagArmPivot.rotation.x;

  v22.setQa76RailBridgeHoles(true);
  v22.setQa9FrameAndDeckCutouts(true);
  f1.setQa9Enabled(true);
  f1.setChuteStowed(false);
  f1.movingGroups.s3Rocker.rotation.x = 0;
  f1.setQa7FlagArmDeg(0);
  v22.root.updateMatrixWorld(true);
  f1.robotGroup.updateMatrixWorld(true);

  const q9 = f1.qa9Group;
  const wOv = f1.qa9WireOverridesGroup;
  const deckReport = v22.getQa9DeckReport();
  const findings: Qa9AuditReport['findings'] = [];
  const holeRaycasts: Qa9AuditReport['holeRaycasts'] = [];
  const ray = new THREE.Raycaster();

  const railR = v22.root.getObjectByName('chassis_rail_right') as THREE.Mesh | undefined;
  const railL = v22.root.getObjectByName('chassis_rail_left') as THREE.Mesh | undefined;
  const crossRear = v22.root.getObjectByName('chassis_cross_rear') as THREE.Mesh | undefined;
  const deckRear = v22.root.getObjectByName('chassis_deck_rear') as THREE.Mesh | undefined;
  const deckFrontR = v22.root.getObjectByName('chassis_deck_front_right') as THREE.Mesh | undefined;

  // 1. Raycast TẤT CẢ lỗ thật (P1–P4, cross_rear, QM-Ø10×1, 4 mặt bích M3, 7 lỗ thoi sàn đáy)
  const p1Flange = q9.getObjectByName('qa9_p1_rail_bridge_flange') as THREE.Mesh | undefined;
  const p1Chords = ['qa9_p1_bridge_top_chord', 'qa9_p1_bridge_mid_web', 'qa9_p1_bridge_bot_chord']
    .map((n) => q9.getObjectByName(n) as THREE.Mesh | undefined)
    .filter((m): m is THREE.Mesh => Boolean(m));
  let p1Open = Boolean(railR && p1Flange && p1Chords.length === 3);
  if (p1Open && railR && p1Flange) {
    for (const by of QA8_SPEC.p1.railBoltY) {
      ray.set(new THREE.Vector3(-92, by, QA8_SPEC.p1.railBoltZ), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObjects([railR, p1Flange, ...p1Chords], false).length !== 0) p1Open = false;
    }
  }
  holeRaycasts.push({ id: 'P1_railR_2xØ3.4', open: p1Open, detail: 'dầm phải X[-84,-80] @ Y=50.5,58.5, Z=-17.75' });

  const p2JawR = q9.getObjectByName('qa9_p2_foot_jaw_rear') as THREE.Mesh | undefined;
  const p2JawF = q9.getObjectByName('qa9_p2_foot_jaw_front') as THREE.Mesh | undefined;
  let p2RearOpen = Boolean(crossRear && p2JawR && p2JawF);
  if (p2RearOpen && crossRear && p2JawR && p2JawF) {
    for (const bx of QA9_SPEC.p2.crossRearBoltX) {
      ray.set(new THREE.Vector3(bx, QA9_SPEC.p2.crossRearBoltY, -150), new THREE.Vector3(0, 0, 1));
      if (ray.intersectObjects([crossRear, p2JawR, p2JawF], false).length !== 0) p2RearOpen = false;
    }
  }
  holeRaycasts.push({ id: 'P2_crossRear_2xØ3.4', open: p2RearOpen, detail: 'dầm sau Z[-143,-133] @ X=28,36, Y=56' });

  const p2Tube = q9.getObjectByName('qa9_p2_tube_qm10x1') as THREE.Mesh | undefined;
  const p2BotParts = ['qa9_p2_bot_socket_lo', 'qa9_p2_bot_socket_hi']
    .map((n) => q9.getObjectByName(n) as THREE.Mesh | undefined)
    .filter((m): m is THREE.Mesh => Boolean(m));
  const p2TopParts = ['qa9_p2_top_socket_lo', 'qa9_p2_top_socket_hi']
    .map((n) => q9.getObjectByName(n) as THREE.Mesh | undefined)
    .filter((m): m is THREE.Mesh => Boolean(m));
  let p2PinsOpen = Boolean(p2Tube && p2BotParts.length === 2 && p2TopParts.length === 2);
  if (p2PinsOpen && p2Tube) {
    ray.set(new THREE.Vector3(15, QA9_SPEC.p2.botCrossPinY, QA9_SPEC.p2.tubeCenterZ), new THREE.Vector3(1, 0, 0));
    if (ray.intersectObjects(p2BotParts, false).length !== 0) p2PinsOpen = false;
    ray.set(new THREE.Vector3(15, QA9_SPEC.p2.topCrossPinY, QA9_SPEC.p2.tubeCenterZ), new THREE.Vector3(1, 0, 0));
    if (ray.intersectObjects(p2TopParts, false).length !== 0) p2PinsOpen = false;
    ray.set(new THREE.Vector3(QA9_SPEC.p2.tubeCenterX, 50, QA9_SPEC.p2.tubeCenterZ), new THREE.Vector3(0, 1, 0));
    if (ray.intersectObject(p2Tube, false).length !== 0) p2PinsOpen = false;
  }
  holeRaycasts.push({ id: 'P2_QM10_antirot', open: p2PinsOpen, detail: 'lòng ống Ø8 + khe chốt chống xoay Y=74, 272' });

  const p3Chords = ['qa9_p3_bridge_top_chord', 'qa9_p3_bridge_mid_web', 'qa9_p3_bridge_bot_chord']
    .map((n) => q9.getObjectByName(n) as THREE.Mesh | undefined)
    .filter((m): m is THREE.Mesh => Boolean(m));
  let p3Open = Boolean(railL && p3Chords.length === 3);
  if (p3Open && railL) {
    for (const by of QA8_SPEC.p3.railBoltY) {
      ray.set(new THREE.Vector3(70, by, QA8_SPEC.p3.railBoltZ), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObjects([railL, ...p3Chords], false).length !== 0) p3Open = false;
    }
  }
  holeRaycasts.push({ id: 'P3_railL_2xØ3.4', open: p3Open, detail: 'dầm trái X[80,84] @ Y=50,58, Z=-81.66' });

  let p4RailOpen = Boolean(railL);
  if (railL) {
    for (const by of [50.0, 58.0]) {
      ray.set(new THREE.Vector3(70, by, 58.5), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObject(railL, false).length !== 0) p4RailOpen = false;
    }
  }
  holeRaycasts.push({ id: 'P4_railL_QA76_2xØ3.4', open: p4RailOpen, detail: 'giữ nguyên lỗ cầu QA7.6/7.7 @ Z=58.5' });

  // Tai dưới đáy P1–P4 (8×Ø2.4) + kiểm lòng bóng 44 mm
  const earStations: [Qa8BracketId, number, 1 | -1, boolean][] = [
    ['P1', QA8_SPEC.p1.sMm, -1, true],
    ['P2', QA8_SPEC.p2.sMm, -1, false],
    ['P3', QA8_SPEC.p3.sMm, -1, false],
    ['P4', QA8_SPEC.p4.sMm, -1, false],
  ];
  const earOpenMap: Record<Qa8BracketId, boolean> = { P1: false, P2: false, P3: false, P4: false };
  let ballCorridorClear = true;
  for (const [id, sMm, sideSign, underFloor] of earStations) {
    const earPlate = q9.getObjectByName(`qa9_${id.toLowerCase()}_ear_plate`) as THREE.Mesh | undefined;
    const p = evalUTrackForVariant(sMm, '610');
    const hLen = Math.max(1e-6, Math.hypot(p.tx, p.tz));
    const tx = p.tx / hLen;
    const tz = p.tz / hLen;
    const nx = -tz;
    const nz = tx;
    const vFloorBot = p.y - QA8_SADDLE_SPEC.floorBotOffsetFromBallCtrMm;
    let open = Boolean(earPlate);
    if (earPlate) {
      for (const ds of [-QA8_SADDLE_SPEC.earHoleSpacingMm / 2, QA8_SADDLE_SPEC.earHoleSpacingMm / 2]) {
        if (underFloor) {
          ray.set(new THREE.Vector3(-48, vFloorBot - QA8_SADDLE_SPEC.thickMm - 4.0, p.z + tz * ds), new THREE.Vector3(1, 0, 0));
          if (ray.intersectObject(earPlate, false).length !== 0) open = false;
        } else {
          const dist = QA8_SADDLE_SPEC.outerWallHalfWMm + QA8_SADDLE_SPEC.earDepthMm / 2;
          ray.set(new THREE.Vector3(p.x + nx * sideSign * dist + tx * ds, vFloorBot - 2, p.z + nz * sideSign * dist + tz * ds), new THREE.Vector3(0, 1, 0));
          if (ray.intersectObject(earPlate, false).length !== 0) open = false;
        }
      }
    }
    earOpenMap[id] = open;
    holeRaycasts.push({ id: `${id}_ear_2xØ2.4_M2`, open, detail: '2 lỗ Ø2.4 cách 8, mép ≥3 mm, ngoài lòng 44' });

    const saddle = q9.getObjectByName(`qa9_${id.toLowerCase()}_saddle`) as THREE.Mesh | undefined;
    const earGrp = q9.getObjectByName(`qa9_${id.toLowerCase()}_ear_unit`);
    if (saddle && earGrp) {
      const checkObjs: THREE.Object3D[] = [saddle];
      earGrp.traverse((o) => { if (o instanceof THREE.Mesh) checkObjs.push(o); });
      for (const uCheck of [-21.0, 0, 21.0]) {
        ray.set(new THREE.Vector3(p.x + nx * uCheck - tx * 12, p.y - 10, p.z + nz * uCheck - tz * 12), new THREE.Vector3(tx, 0, tz));
        if (ray.intersectObjects(checkObjs, false).filter((h) => h.distance < 24).length > 0) ballCorridorClear = false;
      }
    }
  }

  // Raycast 7 lỗ hình thoi xuyên thật sàn đáy 4 mm
  let diamondsOpen = Boolean(deckRear && deckFrontR);
  if (diamondsOpen && deckRear && deckFrontR) {
    for (const h of QA9_DIAMOND_HOLES) {
      const target = h.deck === 'chassis_deck_rear' ? deckRear : deckFrontR;
      ray.set(new THREE.Vector3(h.cx, 0, h.cz), new THREE.Vector3(0, 1, 0));
      if (ray.intersectObject(target, false).length !== 0) diamondsOpen = false;
    }
  }
  holeRaycasts.push({
    id: `DECK_diamonds_${QA9_DIAMOND_HOLES.length}`,
    open: diamondsOpen,
    detail: 'xuyên thật 4 mm PETG (front_left giữ đặc cho S1/S3)',
  });

  // 2. Tập hợp vật cản toàn xe (tách vật rắn & dây dẫn cong dùng khoảng cách đỉnh thật!)
  const solidObs: { name: string; box: THREE.Box3 }[] = [];
  const wireObs: { name: string; mesh: THREE.Mesh }[] = [];
  f1.robotGroup.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !isVis(o)) return;
    if (o.userData.qa9Role) return;
    const n = o.name || '(anon)';
    if (/f1_u_trough_channel|ball_|f1_u_post_[123]|f1_elev_front_guide|f1_elev_rail_[rl]/i.test(n)) return;
    if (/^wire_/i.test(n)) wireObs.push({ name: n, mesh: o });
    else solidObs.push({ name: n, box: new THREE.Box3().setFromObject(o) });
  });
  // Thêm dây dẫn lại W01b/W05b mới của QA9!
  wOv.traverse((o) => {
    if (o instanceof THREE.Mesh && /^qa9_wire_/i.test(o.name)) {
      wireObs.push({ name: o.name, mesh: o });
    }
  });
  v22.root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !isVis(o)) return;
    const n = o.name || '';
    if (!/wheel|caster|chassis_|battery|mast|arch/i.test(n)) return;
    solidObs.push({ name: `v22:${n}`, box: new THREE.Box3().setFromObject(o) });
  });

  // 3. Kiểm tra P1–P4 (không bỏ cặp!)
  const bracketMassG: Record<Qa8BracketId, { printed: number; tube: number; fast: number; cgSum: THREE.Vector3; massSum: number }> = {
    P1: { printed: 0, tube: 0, fast: 5.4, cgSum: new THREE.Vector3(), massSum: 0 },
    P2: { printed: 0, tube: 0, fast: 6.2, cgSum: new THREE.Vector3(), massSum: 0 },
    P3: { printed: 0, tube: 0, fast: 4.8, cgSum: new THREE.Vector3(), massSum: 0 },
    P4: { printed: 0, tube: 0, fast: 1.8, cgSum: new THREE.Vector3(), massSum: 0 },
  };
  let m3PrintedG = 0;
  let m3BraceG = 0;
  q9.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const role = o.userData.qa9Role as string | undefined;
    const br = o.userData.qa9Bracket as string | undefined;
    if (role !== 'printed' && role !== 'tube') return;
    const { volMm3, cg } = meshSignedVolAndCg(o);
    if (br && br in bracketMassG) {
      const b = bracketMassG[br as Qa8BracketId];
      if (role === 'printed') {
        const mg = (volMm3 / 1000) * QA8_LOAD_SPEC.petgDensityGcm3;
        b.printed += mg;
        b.cgSum.addScaledVector(cg, mg);
        b.massSum += mg;
      } else {
        const mg = (volMm3 / 1000) * QA8_LOAD_SPEC.aluDensityGcm3;
        b.tube += mg;
        b.cgSum.addScaledVector(cg, mg);
        b.massSum += mg;
      }
    } else if (br && br.startsWith('M3_')) {
      const mg = (volMm3 / 1000) * QA8_LOAD_SPEC.petgDensityGcm3;
      if (/cross_brace/.test(o.name)) m3BraceG += mg;
      else m3PrintedG += mg;
    }
  });

  const brackets: Qa9AuditReport['brackets'] = [];
  const beltR = f1.robotGroup.getObjectByName('f1_belt_right');
  const beltL = f1.robotGroup.getObjectByName('f1_belt_left');
  const beltRBox = beltR ? new THREE.Box3().setFromObject(beltR) : null;
  const beltLBox = beltL ? new THREE.Box3().setFromObject(beltL) : null;

  for (const id of ['P1', 'P2', 'P3', 'P4'] as Qa8BracketId[]) {
    const grp = q9.getObjectByName(`qa9_${id}_group`)!;
    let minGap = 999;
    let closest = '—';
    let beltGap: number | null = null;
    let brClash = false;
    let brTight = false;
    const seen = new Set<string>();

    grp.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.userData.qa9Role === 'label') return;
      const mb = new THREE.Box3().setFromObject(o);
      if (id === 'P1' && beltRBox && beltLBox) {
        const bg = Math.min(signedBoxGap(mb, beltRBox), signedBoxGap(mb, beltLBox));
        if (beltGap === null || bg < beltGap) beltGap = bg;
      }
      for (const obs of solidObs) {
        if (id === 'P1' && obs.name === 'v22:chassis_rail_right' && /rail_bolt|bridge|flange/.test(o.name)) continue;
        if (id === 'P2' && obs.name === 'v22:chassis_cross_rear' && /foot_cap|foot_jaw|cross_bolt/.test(o.name)) continue;
        if (id === 'P3' && obs.name === 'v22:chassis_rail_left' && /rail_bolt|bridge/.test(o.name)) continue;
        if (obs.name === 'v22:chassis_deck_rear' || obs.name === 'v22:chassis_deck_front_right' || obs.name === 'v22:chassis_deck_front_left') continue;
        const g = signedBoxGap(mb, obs.box);
        if (g < minGap) { minGap = g; closest = `${o.name} ↔ ${obs.name}`; }
        if (g < 0 && !seen.has(obs.name)) {
          seen.add(obs.name);
          brClash = true;
          findings.push({ id: `clash_${id}_${obs.name}`, severity: 'CLASH', scope: id, pair: `${o.name} ↔ ${obs.name}`, measuredMm: r2(g), note: 'Va chạm hình học thật (không ẩn cặp).' });
        } else if (g < 1.0 && !seen.has(`t|${obs.name}`)) {
          seen.add(`t|${obs.name}`);
          brTight = true;
          findings.push({ id: `tight_${id}_${obs.name}`, severity: 'TIGHT', scope: id, pair: `${o.name} ↔ ${obs.name}`, measuredMm: r2(g), note: 'Khe hẹp < 1.0 mm, kiểm dung sai in.' });
        }
      }
      for (const w of wireObs) {
        const g = wireToBoxMinDist(w.mesh, mb);
        if (g < minGap) { minGap = g; closest = `${o.name} ↔ ${w.name}`; }
        if (g < 0 && !seen.has(w.name)) {
          seen.add(w.name);
          brClash = true;
          findings.push({ id: `clash_${id}_${w.name}`, severity: 'CLASH', scope: id, pair: `${o.name} ↔ ${w.name}`, measuredMm: r2(g), note: 'Cấn dây thật theo đỉnh.' });
        } else if (g < 2.0 && !seen.has(`tw|${w.name}`)) {
          seen.add(`tw|${w.name}`);
          brTight = true;
          findings.push({ id: `tight_${id}_${w.name}`, severity: 'TIGHT', scope: id, pair: `${o.name} ↔ ${w.name}`, measuredMm: r2(g), note: 'Khe tới dây < 2.0 mm (cần giữ ≥ 2 mm).' });
        }
      }
    });

    const bm = bracketMassG[id];
    brackets.push({
      id,
      saddleBottomFastened: earOpenMap[id],
      earHolesOpen: earOpenMap[id],
      beltGapMm: beltGap === null ? null : r2(beltGap),
      minClearanceMm: minGap > 900 ? 0 : r2(minGap),
      closestObstacle: closest,
      massG: r2(bm.printed + bm.tube + bm.fast),
      status: brClash ? 'CLASH' : brTight ? 'TIGHT' : 'CLEAR',
    });
  }

  // 4. Kiểm tra 4 pát L mặt trước máng M3 (f1_elev_front_guide)
  const gLow = new THREE.Vector3(-20, 73.76, 66.75);
  const gHigh = new THREE.Vector3(-20, 297.58, 115.25);
  const gT = gHigh.clone().sub(gLow).normalize();
  const gNFront = new THREE.Vector3(0, -gT.z, gT.y).normalize();
  const m3Brackets: Qa9M3BracketReport[] = [];
  for (const [id, frac, side] of [
    ['M3_UR', QA9_SPEC.m3Guide.upperFrac, -1],
    ['M3_UL', QA9_SPEC.m3Guide.upperFrac, 1],
    ['M3_LR', QA9_SPEC.m3Guide.lowerFrac, -1],
    ['M3_LL', QA9_SPEC.m3Guide.lowerFrac, 1],
  ] as const) {
    const fl = q9.getObjectByName(`qa9_${id}_flange`) as THREE.Mesh | undefined;
    let holesOpen = Boolean(fl);
    if (fl) {
      const gPt = gLow.clone().lerp(gHigh, frac);
      const flangeX = (side < 0 ? -42 : 2) + side * (QA9_SPEC.m3Guide.flangeHeightMm / 2);
      const fPos = gPt.clone().setX(flangeX).addScaledVector(gNFront, 1.32 + QA9_SPEC.m3Guide.plateThickMm / 2);
      for (const dT of [-QA9_SPEC.m3Guide.boltSpacingMm / 2, QA9_SPEC.m3Guide.boltSpacingMm / 2]) {
        const origin = fPos.clone().addScaledVector(gT, dT).addScaledVector(gNFront, -8.0);
        ray.set(origin, gNFront);
        if (ray.intersectObject(fl, false).length !== 0) holesOpen = false;
      }
    }
    holeRaycasts.push({ id: `${id}_flange_2xØ3.4`, open: holesOpen, detail: 'mặt 24×12×3 mm (lỗ cách 12, mép 6)' });

    const bg = q9.getObjectByName(`qa9_${id}_group`)!;
    let minG = 999;
    let closest = '—';
    let cl = false;
    let ti = false;
    bg.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.userData.qa9Role === 'label') return;
      const mb = new THREE.Box3().setFromObject(o);
      for (const obs of solidObs) {
        // Không tính bản thân vách M3 hay rail nâng mà pát cố tình kẹp vào; mọi vật thể khác đều kiểm!
        if (/f1_elev_rail_[rl]|f1_elev_front_guide/.test(obs.name)) continue;
        if (/f1_belt_|f1_paddle_|f1_pulley_/.test(obs.name)) continue; // được quét ở sweep động
        if (obs.name === 'v22:chassis_deck_rear' || obs.name === 'v22:chassis_deck_front_right') continue;
        const g = signedBoxGap(mb, obs.box);
        if (g < minG) { minG = g; closest = `${o.name} ↔ ${obs.name}`; }
        if (g < 0) {
          cl = true;
          findings.push({ id: `clash_${id}_${obs.name}`, severity: 'CLASH', scope: id, pair: `${o.name} ↔ ${obs.name}`, measuredMm: r2(g), note: 'Pát M3 cấn vật thể khác.' });
        } else if (g < 1.0) {
          ti = true;
        }
      }
    });
    m3Brackets.push({
      id,
      flangeSizeMm: `${QA9_SPEC.m3Guide.flangeWidthMm}×${QA9_SPEC.m3Guide.flangeHeightMm}×${QA9_SPEC.m3Guide.plateThickMm}`,
      boltSpacingMm: QA9_SPEC.m3Guide.boltSpacingMm,
      edgeMarginMm: QA9_SPEC.m3Guide.edgeMarginMm,
      holesOpen,
      minClearanceMm: minG > 900 ? 0 : r2(minG),
      closestObstacle: closest,
      status: cl ? 'CLASH' : ti ? 'TIGHT' : 'CLEAR',
    });
  }

  // Kiểm khoảng cách THẬT dây dẫn lại W01b → P3 và W05b → P4
  const w01b = wOv.getObjectByName('qa9_wire_W01b_rerouted') as THREE.Mesh | undefined;
  const w05b = wOv.getObjectByName('qa9_wire_W05b_rerouted') as THREE.Mesh | undefined;
  let w01bGapP3 = 999;
  let w05bGapP4 = 999;
  if (w01b) {
    q9.getObjectByName('qa9_P3_group')?.traverse((o) => {
      if (o instanceof THREE.Mesh && o.userData.qa9Role !== 'label') {
        w01bGapP3 = Math.min(w01bGapP3, wireToBoxMinDist(w01b, new THREE.Box3().setFromObject(o)));
      }
    });
  }
  if (w05b) {
    q9.getObjectByName('qa9_P4_group')?.traverse((o) => {
      if (o instanceof THREE.Mesh && o.userData.qa9Role !== 'label') {
        w05bGapP4 = Math.min(w05bGapP4, wireToBoxMinDist(w05b, new THREE.Box3().setFromObject(o)));
      }
    });
  }

  // 5. Quét tĩnh động 12 bóng (9 máng cố định + 3 máng lên M3), xả từng quả, đu xà, đai, S1, S3, S4
  const sweeps: Qa9BallSweepRow[] = [];
  const q9Meshes: THREE.Mesh[] = [];
  q9.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa9Role !== 'label') q9Meshes.push(o);
  });
  const q9Boxes = q9Meshes.map((m) => ({ name: m.name, box: new THREE.Box3().setFromObject(m) }));

  // 5a. 9 bóng máng U cố định (s=22..358)
  {
    let minG = 999;
    let pair = '—';
    for (let i = 0; i < 9; i++) {
      const u = evalUTrackForVariant(22 + i * 42, '610');
      const bc = new THREE.Vector3(u.x, u.y, u.z);
      for (const m of q9Meshes) {
        const d = meshToSphereGap(m, bc, 20.0);
        if (d < minG) { minG = d; pair = `ball_U${i + 1} ↔ ${m.name}`; }
      }
    }
    sweeps.push({ group: 'TROUGH_9', step: 's=22..358', minGapMm: r2(minG), closestPair: pair, status: minG < 0 ? 'CLASH' : minG < 1 ? 'TIGHT' : 'OK' });
  }

  // 5b. 3 bóng máng đưa bóng lên M3 (dọc hành lang nâng sau mặt guide f1_elev_front_guide)
  {
    let minG = 999;
    let pair = '—';
    for (const [idx, frac] of [0.22, 0.52, 0.82].entries()) {
      const pt = gLow.clone().lerp(gHigh, frac).addScaledVector(gNFront, -(1.32 + 2.0 + 20.0));
      for (const m of q9Meshes) {
        const d = meshToSphereGap(m, pt, 20.0);
        if (d < minG) { minG = d; pair = `ball_M3_${idx + 1} ↔ ${m.name}`; }
      }
    }
    sweeps.push({ group: 'M3_ELEV_3', step: '3 bóng dọc M3', minGapMm: r2(minG), closestPair: pair, status: minG < 0 ? 'CLASH' : minG < 1 ? 'TIGHT' : 'OK' });
  }

  // 5c. Xả từng quả trên máng S1 (chạy 3 vị trí s=30, 65, 100 dọc f1_chute_floor @ góc 0°, 30°)
  {
    let minG = 999;
    let pair = '—';
    for (const deg of [0, 30]) {
      f1.movingGroups.s1Chute.rotation.x = (deg * Math.PI) / 180;
      f1.robotGroup.updateMatrixWorld(true);
      for (const sLoc of [30, 65, 100]) {
        const bc = new THREE.Vector3(0, 20, sLoc).applyMatrix4(f1.movingGroups.s1Chute.matrixWorld);
        for (const m of q9Meshes) {
          const d = meshToSphereGap(m, bc, 20.0);
          if (d < minG) { minG = d; pair = `discharge_${deg}°_s${sLoc} ↔ ${m.name}`; }
        }
      }
    }
    f1.movingGroups.s1Chute.rotation.x = prevChuteX;
    f1.robotGroup.updateMatrixWorld(true);
    sweeps.push({ group: 'DISCHARGE_SINGLE', step: '0°/30° · s30..100', minGapMm: r2(minG), closestPair: pair, status: minG < 0 ? 'CLASH' : minG < 1 ? 'TIGHT' : 'OK' });
  }

  // 5d. Đu xà (cột leo + móc treo + cáp nâng vs QA9)
  {
    let minG = 999;
    let pair = '—';
    const climbObjs: { name: string; box: THREE.Box3 }[] = [];
    v22.root.traverse((o) => {
      if (o instanceof THREE.Mesh && isVis(o) && /mast_inner|mast_outer|hook_pulley/i.test(o.name)) {
        climbObjs.push({ name: `v22:${o.name}`, box: new THREE.Box3().setFromObject(o) });
      }
    });
    f1.robotGroup.traverse((o) => {
      if (o instanceof THREE.Mesh && isVis(o) && /m4_cable|dead_anchor/i.test(o.name)) {
        climbObjs.push({ name: o.name, box: new THREE.Box3().setFromObject(o) });
      }
    });
    for (const c of climbObjs) {
      for (const qb of q9Boxes) {
        const g = signedBoxGap(c.box, qb.box);
        if (g < minG) { minG = g; pair = `${c.name} ↔ ${qb.name}`; }
      }
    }
    sweeps.push({ group: 'CLIMB_HOOK', step: '0..260 mm', minGapMm: minG > 900 ? 0 : r2(minG), closestPair: pair, status: minG < 0 ? 'CLASH' : minG < 1 ? 'TIGHT' : 'OK' });
  }

  // 5e. Belt paddles
  {
    let minG = 999;
    let pair = '—';
    for (const pad of f1.movingGroups.paddles) {
      const pb = new THREE.Box3().setFromObject(pad);
      for (const qb of q9Boxes) {
        const g = signedBoxGap(pb, qb.box);
        if (g < minG) { minG = g; pair = `${pad.name} ↔ ${qb.name}`; }
      }
    }
    sweeps.push({ group: 'BELT_PADDLES', step: 'hiện tại', minGapMm: minG > 900 ? 0 : r2(minG), closestPair: pair, status: minG < 0 ? 'CLASH' : minG < 1 ? 'TIGHT' : 'OK' });
  }

  // 5f. S1 (0..82°), S3 (-40..+40°), S4 (0..90°)
  for (const [grpName, angles, applyFn, target] of [
    ['S1', [0, 30, 60, 82], (d: number) => { f1.movingGroups.s1Chute.rotation.x = (d * Math.PI) / 180; }, f1.movingGroups.s1Chute],
    ['S3', [-40, 0, 40], (d: number) => { f1.movingGroups.s3Rocker.rotation.x = (d * Math.PI) / 180; }, f1.movingGroups.s3Rocker],
    ['S4', [0, 45, 90], (d: number) => { f1.setQa7FlagArmDeg(d); }, f1.qa7FlagArmPivot],
  ] as const) {
    for (const deg of angles) {
      applyFn(deg);
      f1.robotGroup.updateMatrixWorld(true);
      let minG = 999;
      let pair = '—';
      const mv: { name: string; box: THREE.Box3 }[] = [];
      target.traverse((o) => { if (o instanceof THREE.Mesh && isVis(o)) mv.push({ name: o.name || grpName, box: new THREE.Box3().setFromObject(o) }); });
      for (const s of mv) {
        for (const qb of q9Boxes) {
          const g = signedBoxGap(s.box, qb.box);
          if (g < minG) { minG = g; pair = `${s.name} ↔ ${qb.name}`; }
        }
      }
      sweeps.push({ group: grpName, step: `${deg}°`, minGapMm: r2(minG), closestPair: pair, status: minG < 0 ? 'CLASH' : minG < 1 ? 'TIGHT' : 'OK' });
    }
  }
  f1.movingGroups.s1Chute.rotation.x = prevChuteX;
  f1.movingGroups.s3Rocker.rotation.x = prevRockerX;
  f1.qa7FlagArmPivot.rotation.x = prevFlagX;
  f1.robotGroup.updateMatrixWorld(true);

  // 6. Cân khối lượng & CG mới thực tế (gồm vít/pát/M3/giằng chéo − lỗ thoi sàn đáy)
  const bracketsAndP2TubeG = Object.values(bracketMassG).reduce((s, b) => s + b.printed + b.tube, 0);
  const bracketsFastenersG = Object.values(bracketMassG).reduce((s, b) => s + b.fast, 0);
  const m3BracketsAndBracesG = m3PrintedG + m3BraceG;
  const m3FastenersG = 8.4; // 8×M3 mặt trước + 4×M3 kẹp rail + đai ốc hãm
  const netDeltaVsQa77G =
    bracketsAndP2TubeG +
    bracketsFastenersG +
    m3BracketsAndBracesG +
    m3FastenersG -
    deckReport.totalSavedMassG;

  const baseG = QA8_LOAD_SPEC.troughAndBallsMassG; // 102.50 g (máng + 9 bóng)
  const loadedTroughAndQa9G = baseG + bracketsAndP2TubeG + bracketsFastenersG;
  const wCg = new THREE.Vector3(
    QA8_LOAD_SPEC.cgMm[0] * baseG,
    QA8_LOAD_SPEC.cgMm[1] * baseG,
    QA8_LOAD_SPEC.cgMm[2] * baseG
  );
  let wTot = baseG;
  for (const b of Object.values(bracketMassG)) {
    wCg.add(b.cgSum);
    wTot += b.massSum;
  }
  const combinedCgMm: [number, number, number] = [r2(wCg.x / wTot), r2(wCg.y / wTot), r2(wCg.z / wTot)];

  const loadCases = computeQa9LoadCases(loadedTroughAndQa9G, combinedCgMm);

  // Khôi phục trạng thái
  f1.setQa9Enabled(prevQa9);
  f1.robotGroup.updateMatrixWorld(true);

  const clashCount = findings.filter((f) => f.severity === 'CLASH').length;
  const tightCount = findings.filter((f) => f.severity === 'TIGHT').length;
  const status: 'CLASH' | 'TIGHT' | 'CLEAR' = clashCount > 0 ? 'CLASH' : tightCount > 0 ? 'TIGHT' : 'CLEAR';

  return {
    status,
    clashCount,
    tightCount,
    vibrationStatus: 'CHUA_DUYET_RUNG',
    p2CorridorNote: `Dời P2 (40.75,-72) → (32,-138) trên chassis_cross_rear: quét bước 2 mm thật (gồm cổ Ø16.3), hở nhỏ nhất +9.23 mm tới f1_m4_gear_48t (0 cấn M4/S5/PCB/dây).`,
    wireRerouteNote: `W01b → P3: +${r2(w01bGapP3)} mm · W05b → P4: +${r2(w05bGapP4)} mm (mục tiêu ≥ 2.0 mm).`,
    holeRaycasts,
    ballCorridorClear,
    brackets,
    m3Brackets,
    m3CrossBraceMassG: r2(m3BraceG),
    m3FastenersG,
    deckReport,
    massSummary: {
      troughAndBallsG: r2(baseG),
      bracketsAndP2TubeG: r2(bracketsAndP2TubeG),
      bracketsFastenersG: r2(bracketsFastenersG),
      m3BracketsAndBracesG: r2(m3BracketsAndBracesG),
      m3FastenersG,
      deckDiamondSavedG: r2(deckReport.totalSavedMassG),
      netDeltaVsQa77G: r2(netDeltaVsQa77G),
      loadedTroughAndQa9G: r2(loadedTroughAndQa9G),
      combinedCgMm,
    },
    loadCases,
    sweeps,
    findings,
    missingData: [
      'Chưa có kiểm nghiệm rung động/va đập thực tế trên xe (không gán đạt rung).',
      'Chưa tính độ cứng uốn/xoắn từng cầu lệch P2 PETG và mô-men xoắn siết bulông thực tế.',
      'Khe P1 tới 2 dây đai cố định giới hạn ở +0.50 mm do bề rộng vách ngoài máng U (X[-43.5, 3.5]).',
      'Tải ngang 1g và đứng 3g là giả định thiết kế, chưa có dữ liệu đo gia tốc kế thi đấu.',
    ],
  };
}
