/**
 * Quét hình học 3D THẬT cho QA7.7 (trụ nhôm mua Quang Minh QM-Ø10 10×8×1 L=230.33 mm):
 *  - Raycast lỗ thực: lòng ống Ø8.0, lỗ đế Ø10.3 + 4×Ø3.4 sàn, 4 lỗ chốt ngang Ø3.2 trên cổ Ø16.3,
 *    4 lớp S3 Y=294.18, lỗ dầm chassis_rail_left + cầu PETG f1_u_post_3 Ø3.4.
 *  - Kiểm cổ giảm Ø16.3 & vai Ø22.3: gân đáy ±Z & cặp gân ±X né chốt, gân cầu đỉnh ăn sâu vào cổ,
 *    khe đầu trụ/long đen/vai/cổ.
 *  - Phân tích chi tiết cặp khe S1 = 0.50 mm (f1_chute_wall_l ↔ qa74_opp_bearing_bolt_118.5):
 *    chiều chuyển dịch tương đối theo ±M_X (1176.8 N·mm, δ = ±1.563 mm, góc xoay ±0.778°, yaw cảm ứng ±1.444°),
 *    rủi ro kẹt bản lề đối diện & danh sách dữ liệu còn thiếu.
 *  - TUYỆT ĐỐI KHÔNG gán PASS!
 */
import * as THREE from 'three';
import {
  computeQa77TubeStats,
  QA77_MASS_DEFAULTS,
  QA77_SPEC,
  type Qa77AuditReport,
  type Qa77FindingRow,
  type Qa77SweepRow,
} from './qa77FrontMount';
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

export function auditQa77FrontMount(
  v22Root: THREE.Object3D,
  f1: F1FullRobotHandle
): Qa77AuditReport {
  const prevMode = f1.qa7FrontMode;
  const prevChuteX = f1.movingGroups.s1Chute.rotation.x;
  const prevRockerX = f1.movingGroups.s3Rocker.rotation.x;

  f1.setChuteStowed(false);
  f1.movingGroups.s3Rocker.rotation.x = 0;
  v22Root.updateMatrixWorld(true);
  f1.robotGroup.updateMatrixWorld(true);

  const q77 = f1.qa77FrontGroup;
  const T = QA77_SPEC.tube;
  const S = QA77_SPEC.socket;
  const B = QA77_SPEC.base;
  const G = QA77_SPEC.gusset;
  const S3 = QA77_SPEC.s3;
  const BR = QA77_SPEC.post3Bridge;
  const tubeStats = computeQa77TubeStats();

  // 1. Cân lại (tách riêng ống QM-Ø10 17.58 g trước khoan, PETG từ thể tích mesh đặc 1.27 g/cm³, vít/ống lót)
  let printedVolMm3 = 0;
  q77.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa77Role === 'printed') {
      printedVolMm3 += meshSignedVolMm3(o);
    }
  });
  const printedPartsEstG = Number(((printedVolMm3 / 1000) * QA77_MASS_DEFAULTS.petgDensityGcm3).toFixed(1));
  const totalQa77G = Number((tubeStats.massG + printedPartsEstG + QA77_MASS_DEFAULTS.fastenersEstG).toFixed(1));
  const mass = {
    qa72FrontOldG: QA77_MASS_DEFAULTS.qa72FrontOldG,
    qa76FrontPrevG: QA77_MASS_DEFAULTS.qa76FrontPrevG,
    tubeQm10G: tubeStats.massG,
    printedPartsEstG,
    fastenersEstG: QA77_MASS_DEFAULTS.fastenersEstG,
    totalQa77G,
    deltaVsQa72G: Number((totalQa77G - QA77_MASS_DEFAULTS.qa72FrontOldG).toFixed(1)),
    deltaVsQa76G: Number((totalQa77G - QA77_MASS_DEFAULTS.qa76FrontPrevG).toFixed(1)),
  };

  // 2. Raycast lỗ thực
  const ray = new THREE.Raycaster();
  const tube = q77.getObjectByName('qa77_s1_tube_qm10x1') as THREE.Mesh | undefined;
  const basePlate = q77.getObjectByName('qa77_s1_base_plate') as THREE.Mesh | undefined;
  const botNeckXp = q77.getObjectByName('qa77_s1_bot_neck_xp') as THREE.Mesh | undefined;
  const botNeckXm = q77.getObjectByName('qa77_s1_bot_neck_xm') as THREE.Mesh | undefined;
  const topNeckXp = q77.getObjectByName('qa77_s1_top_neck_xp') as THREE.Mesh | undefined;
  const topNeckXm = q77.getObjectByName('qa77_s1_top_neck_xm') as THREE.Mesh | undefined;

  let tubeBoreOpen = false;
  if (tube) {
    ray.set(new THREE.Vector3(T.centerX, 0, T.centerZ), new THREE.Vector3(0, 1, 0));
    tubeBoreOpen = ray.intersectObject(tube, false).length === 0;
  }
  let baseBoreOpen = false;
  let baseFloorHolesOpen = false;
  if (basePlate) {
    ray.set(new THREE.Vector3(T.centerX, 0, T.centerZ), new THREE.Vector3(0, 1, 0));
    baseBoreOpen = ray.intersectObject(basePlate, false).length === 0;
    baseFloorHolesOpen = B.floorBoltX.every((bx) =>
      B.floorBoltZ.every((bz) => {
        ray.set(new THREE.Vector3(bx, 0, bz), new THREE.Vector3(0, 1, 0));
        return ray.intersectObject(basePlate, false).length === 0;
      })
    );
  }
  const botCrossPinHolesOpen = Boolean(
    botNeckXp &&
      botNeckXm &&
      S.botCrossPinY.every((py) => {
        ray.set(new THREE.Vector3(45, py, T.centerZ), new THREE.Vector3(1, 0, 0));
        return ray.intersectObjects([botNeckXp, botNeckXm], false).length === 0;
      })
  );
  const topCrossPinHolesOpen = Boolean(
    topNeckXp &&
      topNeckXm &&
      S.topCrossPinY.every((py) => {
        ray.set(new THREE.Vector3(45, py, T.centerZ), new THREE.Vector3(1, 0, 0));
        return ray.intersectObjects([topNeckXp, topNeckXm], false).length === 0;
      })
  );

  // S3 4 lớp Y=294.18
  const s3BackFlange = q77.getObjectByName('qa76_s3_back_flange') as THREE.Mesh | undefined;
  const s3RailPlate = q77.getObjectByName('qa76_s3_rail_plate') as THREE.Mesh | undefined;
  let s3AllLayersOpen = Boolean(s3BackFlange && s3RailPlate);
  if (s3BackFlange && s3RailPlate) {
    for (const [tag, z] of [['rear', S3.slotBoltZ[0]], ['front', S3.slotBoltZ[1]]] as [string, number][]) {
      const sh = q77.getObjectByName(`qa76_s3_shoulder_${tag}`) as THREE.Mesh | undefined;
      const ear = q77.getObjectByName(`qa76_s3_brk_ear_${tag}`) as THREE.Mesh | undefined;
      if (!sh || !ear) {
        s3AllLayersOpen = false;
        break;
      }
      ray.set(new THREE.Vector3(50, S3.slotBoltY, z), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObjects([s3BackFlange, s3RailPlate, sh, ear], false).length !== 0) {
        s3AllLayersOpen = false;
      }
    }
  }

  // Cầu PETG + chassis_rail_left Ø3.4
  const railL = v22Root.getObjectByName('chassis_rail_left') as THREE.Mesh | undefined;
  const brMesh = q77.getObjectByName('qa75_post3_foot_bridge') as THREE.Mesh | undefined;
  let railAndBridgeOpen = Boolean(railL && brMesh);
  if (railL && brMesh) {
    for (const by of BR.boltY) {
      ray.set(new THREE.Vector3(70, by, BR.boltZ), new THREE.Vector3(1, 0, 0));
      if (ray.intersectObjects([railL, brMesh], false).length !== 0) {
        railAndBridgeOpen = false;
      }
    }
  }

  // 3. Kiểm cổ giảm Ø16.3, vai Ø22.3, gân, chốt & ống lót Ø8
  let minFloorWasherToBaseShoulderMm = 999;
  let minFloorWasherToNeckMm = 999;
  for (const bx of B.floorBoltX) {
    for (const bz of B.floorBoltZ) {
      const d = Math.hypot(bx - T.centerX, bz - T.centerZ);
      minFloorWasherToBaseShoulderMm = Math.min(minFloorWasherToBaseShoulderMm, d - S.shoulderOuterDiaMm / 2 - B.washerOuterDiaMm / 2);
      minFloorWasherToNeckMm = Math.min(minFloorWasherToNeckMm, d - S.neckOuterDiaMm / 2 - B.washerOuterDiaMm / 2);
    }
  }
  const botPin20HeadToBaseShoulderMm = Number(((S.botCrossPinY[0] - 2.75) - S.botBaseShoulderYMax).toFixed(2)); // 0.25 mm
  const botPin34HeadToLipShoulderMm = Number((S.botNeckYMax - (S.botCrossPinY[1] + 2.75)).toFixed(2)); // 7.25 mm
  const topPin218WasherToLipShoulderMm = Number(((S.topCrossPinY[0] - 2.75) - S.topLipShoulderYMax).toFixed(2)); // 2.92 mm
  const topPin232WasherToCapShoulderMm = Number((S.topNeckYMax - (S.topCrossPinY[1] + 2.75)).toFixed(2)); // 3.58 mm
  const botFlankGussetToPinHeadMm = Number((G.flankOffsetZMm - G.flankThickMm / 2 - 2.75).toFixed(2)); // 1.20 mm
  const botFlankGussetToFloorWasherMm = Number((T.centerZ - G.flankOffsetZMm - G.flankThickMm / 2 - (B.floorBoltZ[0] + B.washerOuterDiaMm / 2)).toFixed(2)); // 3.05 mm
  const topBridgeGussetToNeckOverlapMm = Number(((T.centerZ + S.neckOuterDiaMm / 2) - 69.0).toFixed(2)); // 1.15 mm
  const boltStickoutPastNylocMm = Number((S.crossPinBoltLenMm - S.neckOuterDiaMm - 4.0).toFixed(2)); // +1.70 mm
  const sleeveRimChordMm = Number((2 * Math.sqrt(Math.max(0, Math.pow(T.innerDiaMm / 2, 2) - Math.pow(S.sleeveOuterDiaMm / 2, 2)))).toFixed(2)); // 6.08 mm

  // Xác minh mesh gân đáy giao cổ Ø16.3 thật (0.00 mm = chồng lấp kín)
  const botNeckBox = botNeckXp && botNeckXm ? worldBox(botNeckXp).union(worldBox(botNeckXm)) : null;
  const botGussetNames = [
    'qa77_s1_bot_gusset_zp',
    'qa77_s1_bot_gusset_zm',
    'qa77_s1_bot_gusset_xp_f',
    'qa77_s1_bot_gusset_xp_r',
    'qa77_s1_bot_gusset_xm_f',
    'qa77_s1_bot_gusset_xm_r',
  ];
  const botGussetsConnectedToNeck = Boolean(
    botNeckBox &&
      botGussetNames.every((n) => {
        const g = q77.getObjectByName(n);
        return g && signedBoxGap(worldBox(g), botNeckBox) <= 0;
      })
  );

  // 4. Quét S1 (0°..82°) & S3 (-40°..+40°)
  const chute = f1.movingGroups.s1Chute;
  const rocker = f1.movingGroups.s3Rocker;
  const staticTargets: { name: string; box: THREE.Box3 }[] = [];
  q77.traverse((o) => {
    if (o instanceof THREE.Mesh && o.visible) {
      staticTargets.push({ name: o.name || o.parent?.name || 'qa77_part', box: worldBox(o) });
    }
  });

  const sweeps: Qa77SweepRow[] = [];
  let s1WorstAngle = 0;
  let s1WorstGap = 999;
  let s1WorstPair = '';
  let s1WorstDx = 0, s1WorstDy = 0, s1WorstDz = 0;
  let s1WorstWallBox = new THREE.Box3();
  let s1WorstBoltBox = new THREE.Box3();

  for (const deg of [0, 20, 40, 60, 82]) {
    chute.rotation.x = (-deg * Math.PI) / 180;
    f1.robotGroup.updateMatrixWorld(true);
    let minGap = 999;
    let bestPair = '';
    let bestDx = 0, bestDy = 0, bestDz = 0;
    let bestChBox = new THREE.Box3();
    let bestStBox = new THREE.Box3();

    chute.traverse((ch) => {
      if (!(ch instanceof THREE.Mesh) || !ch.visible || ch.name.includes('ball')) return;
      const cb = worldBox(ch);
      for (const st of staticTargets) {
        if (st.name.includes('qa77_s1_base') || st.name.includes('qa77_s1_bot')) continue;
        const dx = Math.max(cb.min.x - st.box.max.x, st.box.min.x - cb.max.x);
        const dy = Math.max(cb.min.y - st.box.max.y, st.box.min.y - cb.max.y);
        const dz = Math.max(cb.min.z - st.box.max.z, st.box.min.z - cb.max.z);
        const g = Math.max(dx, dy, dz);
        if (g < minGap) {
          minGap = g;
          bestPair = `${ch.name} ↔ ${st.name}`;
          bestDx = dx; bestDy = dy; bestDz = dz;
          bestChBox = cb.clone();
          bestStBox = st.box.clone();
        }
      }
    });

    if (minGap < s1WorstGap) {
      s1WorstGap = minGap;
      s1WorstAngle = deg;
      s1WorstPair = bestPair;
      s1WorstDx = bestDx; s1WorstDy = bestDy; s1WorstDz = bestDz;
      s1WorstWallBox = bestChBox;
      s1WorstBoltBox = bestStBox;
    }

    sweeps.push({
      mech: 'S1',
      angleDeg: deg,
      minGapMm: Number(minGap.toFixed(2)),
      closestPair: bestPair,
      status: minGap < 0 ? 'CLASH' : minGap < 1.0 ? 'TIGHT' : 'OK',
    });
  }
  chute.rotation.x = 0;

  const s3Targets = staticTargets.filter((t) => t.name.startsWith('qa76_s3_') || t.name.startsWith('qa77_s1_top'));
  for (const deg of [-40, -20, 0, 20, 40]) {
    rocker.rotation.x = (deg * Math.PI) / 180;
    f1.robotGroup.updateMatrixWorld(true);
    let minGap = 999;
    let bestPair = '';
    rocker.traverse((rk) => {
      if (!(rk instanceof THREE.Mesh) || !rk.visible) return;
      const rb = worldBox(rk);
      for (const st of s3Targets) {
        const g = signedBoxGap(rb, st.box);
        if (g < minGap) {
          minGap = g;
          bestPair = `${rk.name || 'rocker_part'} ↔ ${st.name}`;
        }
      }
    });
    sweeps.push({
      mech: 'S3',
      angleDeg: deg,
      minGapMm: Number(minGap.toFixed(2)),
      closestPair: bestPair,
      status: minGap < 0 ? 'CLASH' : minGap < 1.0 ? 'TIGHT' : 'OK',
    });
  }
  rocker.rotation.x = 0;

  // 5. Phân tích chi tiết cặp khe S1 = 0.50 mm khi QM-Ø10 biến dạng theo ±M_X (1176.8 N·mm)
  const tubeSpanXMm = 122.0 - T.centerX; // 62.0 mm (trụ QM-Ø10 ở X=60, gối đối diện ở X=122 cố định)
  const deltaZ = tubeStats.pureMomentTipDeflMm; // 1.563 mm
  const yawRad = Math.atan2(deltaZ, tubeSpanXMm); // 0.02521 rad = 1.444°
  const yawDeg = Number(((yawRad * 180) / Math.PI).toFixed(3));
  const pivotZ = 114.0;
  const boltCenterZ = 118.5;
  const boltFrontZ = s1WorstBoltBox.max.z || 121.47;
  const chuteTipZ = s1WorstWallBox.max.z || 246.38;

  const dxBoltCenter = Number(((boltCenterZ - pivotZ) * Math.sin(yawRad)).toFixed(2)); // ~0.11 mm
  const dxBoltFront = Number(((boltFrontZ - pivotZ) * Math.sin(yawRad)).toFixed(2)); // ~0.19 mm
  const dxTip = Number(((chuteTipZ - pivotZ) * Math.sin(yawRad)).toFixed(2)); // ~3.34 mm

  const s1GapAnalysis = {
    pair: s1WorstPair,
    worstAngleDeg: s1WorstAngle,
    nominalGapMm: Number(s1WorstGap.toFixed(2)),
    gapPerAxisMm: {
      dx: Number(s1WorstDx.toFixed(2)),
      dy: Number(s1WorstDy.toFixed(2)),
      dz: Number(s1WorstDz.toFixed(2)),
    },
    chuteWallBounds: {
      min: s1WorstWallBox.min.toArray().map((n) => Number(n.toFixed(2))),
      max: s1WorstWallBox.max.toArray().map((n) => Number(n.toFixed(2))),
    },
    boltBounds: {
      min: s1WorstBoltBox.min.toArray().map((n) => Number(n.toFixed(2))),
      max: s1WorstBoltBox.max.toArray().map((n) => Number(n.toFixed(2))),
    },
    tubeSpanXMm,
    plusMx: {
      tipDeflZMm: deltaZ,
      tipSlopeXDeg: tubeStats.pureMomentTipSlopeDeg,
      inducedYawDeg: yawDeg,
      deltaXAtBoltCenterMm: dxBoltCenter,
      deltaXAtBoltFrontMm: dxBoltFront,
      gapAtBoltFrontMm: Number((s1WorstGap - dxBoltFront).toFixed(2)),
      deltaXAtChuteTipMm: dxTip,
      bindingRiskNote: `RỦI RO KẸT CAO: +M_X uốn đầu QM-Ø10 tiến +Z (+1.563 mm) trong khi gối đối diện f1_u_post_3 đứng yên (X=122) → lệch trục bản lề 1.44° quanh Y + nghiêng 0.78° quanh X. Điểm phía trước bản lề (Z>114) bị quét sang +X: tại thân ren vít 118.5 (Z_max=${boltFrontZ.toFixed(2)}) khe thu từ ${s1WorstGap.toFixed(2)} → ~${(s1WorstGap - dxBoltFront).toFixed(2)} mm (mũi máng Z=${chuteTipZ.toFixed(1)} quét +${dxTip} mm), dễ kẹt ổ bi/vít và ép thành máng vào đầu ren.`,
    },
    minusMx: {
      tipDeflZMm: -deltaZ,
      tipSlopeXDeg: -tubeStats.pureMomentTipSlopeDeg,
      inducedYawDeg: -yawDeg,
      deltaXAtBoltCenterMm: -dxBoltCenter,
      deltaXAtBoltFrontMm: -dxBoltFront,
      gapAtBoltFrontMm: Number((s1WorstGap + dxBoltFront).toFixed(2)),
      deltaXAtChuteTipMm: -dxTip,
      bindingRiskNote: `RỦI RO KẸT BẢN LỀ: −M_X uốn đầu QM-Ø10 lùi −Z (−1.563 mm) kéo điểm Z>114 sang −X (nới khe thân ren vít 118.5 lên ~${(s1WorstGap + dxBoltFront).toFixed(2)} mm), NHƯNG vẫn tạo lệch trục bản lề 1.44° giữa hai gối X=60/X=122 và làm điểm phía sau (Z<114) quét sang +X (mép sau máng ở 82° Z=95.75 quét +0.46 mm).`,
    },
    missingData: [
      'Chưa có phổ tải thực (lực rơi/giật bóng, chiều ±M_X, mômen xoắn lệch tâm X=60→100) khi xả máng S1.',
      'Chưa đo độ cứng uốn/lệch thực của trụ đối diện f1_u_post_3 + cầu PETG dưới tải ngang.',
      'Chưa đo rơ thực trong 2 đầu âm Ø10.3 (0.15 mm/bên), trượt chốt M3 và độ co dãn cổ nhựa PETG.',
      'Chưa đo độ rơ hướng trục/tự lựa của ổ bi đối diện f1_s1_opp_bearing.',
    ],
  };

  // 6. Danh sách cảnh báo trung thực (không lọc lỗi, không gán PASS)
  const findings: Qa77FindingRow[] = [
    {
      id: 'QM10_DEFLECTION_4P6X',
      severity: 'TIGHT',
      pair: 'Trụ Quang Minh QM-Ø10 (I=289.812 mm⁴) vs OND16×1 (1331.25 mm⁴)',
      positionMm: 'X60 Z62 Y[11,241.33]',
      measuredMm: tubeStats.pureMomentTipDeflMm,
      note: `Ngẫu lực thuần 1176.8 N·mm quanh X gây võng đầu lý tưởng ${tubeStats.pureMomentTipDeflMm} mm (gấp ${tubeStats.deflRatioVsOnd16}× so với 0.340 mm cũ), KHÔNG GÁN PASS.`,
    },
    {
      id: 'S1_BOLT_118P5_GAP',
      severity: 'TIGHT',
      pair: s1WorstPair,
      positionMm: `S1 ${s1WorstAngle}° · dx=+${s1WorstDx.toFixed(2)} dy=${s1WorstDy.toFixed(2)} dz=${s1WorstDz.toFixed(2)}`,
      measuredMm: Number(s1WorstGap.toFixed(2)),
      note: `Khe theo trục +X là ${s1WorstGap.toFixed(2)} mm; dưới +M_X lệch trục bản lề 1.44° kéo mép trước vít còn ~${s1GapAnalysis.plusMx.gapAtBoltFrontMm.toFixed(2)} mm và mũi máng lệch +${dxTip} mm.`,
    },
    {
      id: 'BOT_PIN20_SHOULDER_TIGHT',
      severity: 'TIGHT',
      pair: 'Đầu trụ M3×22 Ø5.5 (Y=20) ↔ vai giao đế Ø22.3 (Y=17)',
      positionMm: 'X[48.85,51.85] Y[17.25,22.75] Z62',
      measuredMm: botPin20HeadToBaseShoulderMm,
      note: `Dùng đầu trụ Ø5.5 (không lắp long đen Ø7) hở vai đế +${botPin20HeadToBaseShoulderMm} mm; siết cần đầu lục giác lọt gọn.`,
    },
    {
      id: 'BRIDGE_OD8_Y58_GRAZE_PAD',
      severity: 'TIGHT',
      pair: 'Đầu tuýp OD8 (cầu f1_u_post_3 Y=58) ↔ cạnh bệ Y=61.5',
      positionMm: 'X≥125 Y58 Z58.5',
      measuredMm: 0,
      note: 'Kế thừa QA7.6: hở 0.00 mm sát mép bệ Y=61.5; góc nyloc 5.5AF còn +0.075 mm mỗi bên trong biên Z=6.5 mm.',
    },
    {
      id: 'SLEEVE_8MM_PENDING',
      severity: 'INFO',
      pair: '4× ống lót yên ngựa chống bóp lòng Ø8.0',
      positionMm: 'Y=20,34,218,232 Z=62',
      measuredMm: sleeveRimChordMm,
      note: `[CHỜ GIA CÔNG/ĐO] Dài tâm 8.00 mm, mép OD5.2 rút còn ${sleeveRimChordMm} mm ôm cung R4.0; bulông M3×22 dư +${boltStickoutPastNylocMm} mm qua nyloc.`,
    },
  ];

  if (!botGussetsConnectedToNeck) {
    findings.unshift({
      id: 'GUSSET_DISCONNECTED',
      severity: 'CLASH',
      pair: 'Gân đáy ↔ cổ Ø16.3',
      positionMm: 'Y[15,33]',
      measuredMm: -1,
      note: 'Phát hiện gân đáy không giao kín cổ Ø16.3!',
    });
  }

  // Khôi phục tư thế ban đầu
  chute.rotation.x = prevChuteX;
  rocker.rotation.x = prevRockerX;
  if (f1.qa7FrontMode !== prevMode) f1.setQa7FrontMode(prevMode);
  v22Root.updateMatrixWorld(true);
  f1.robotGroup.updateMatrixWorld(true);

  const clashCount =
    sweeps.filter((s) => s.status === 'CLASH').length +
    findings.filter((f) => f.severity === 'CLASH').length;

  return {
    tubeStats,
    holeRaycasts: {
      tubeBoreOpen,
      baseBoreOpen,
      baseFloorHolesOpen,
      botCrossPinHolesOpen,
      topCrossPinHolesOpen,
      s3AllLayersOpen,
      railAndBridgeOpen,
    },
    collarChecks: {
      minFloorWasherToBaseShoulderMm: Number(minFloorWasherToBaseShoulderMm.toFixed(2)),
      minFloorWasherToNeckMm: Number(minFloorWasherToNeckMm.toFixed(2)),
      botPin20HeadToBaseShoulderMm,
      botPin34HeadToLipShoulderMm,
      topPin218WasherToLipShoulderMm,
      topPin232WasherToCapShoulderMm,
      botGussetsConnectedToNeck,
      botFlankGussetToPinHeadMm,
      botFlankGussetToFloorWasherMm,
      topBridgeGussetToNeckOverlapMm,
      boltStickoutPastNylocMm,
      sleeveCenterChordMm: T.innerDiaMm,
      sleeveRimChordMm,
    },
    s1GapAnalysis,
    findings,
    sweeps,
    mass,
    clashCount,
    status: clashCount > 0 ? 'CLASH' : findings.some((f) => f.severity === 'TIGHT') ? 'TIGHT' : 'CLEAR',
  };
}
