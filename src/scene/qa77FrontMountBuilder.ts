/**
 * Dựng hình học 3D QA7.7 cho cụm trước S1/S3 (chỉ thay trụ OND16×1 → Quang Minh QM-Ø10 10×8×1 L=230.33 mm).
 * - Giữ nguyên tâm servo, trục S1/S3, đế X[43,76] Y[11,15] Z[44,80], 4×M3 sàn (48,72)×(49,75),
 *   cụm S3 Y=294.18 (QA7.6), cầu PETG f1_u_post_3 + 2×M3×50 và tai ngoài gối đối diện.
 * - 2 đầu âm sâu 32, lỗ thử Ø10.3: giữ ngoài Ø22.3 ở mặt giao cầu/đế & vai miệng, giảm cổ còn Ø16.3 ở giữa.
 * - Gân đáy: ±Z (X=60, dày 3.0) + cặp gân ±X né chốt ngang (Z=56.8/67.2, dày 2.5), ăn sâu ≥0.5 mm vào cổ Ø16.3.
 * - Gân cầu đỉnh: dịch điểm neo vào Z=69.0 để bám kín cổ Ø16.3 (không đứt gân).
 * - 4× M3×22 đầu trụ Ø5.5 + nyloc 5.5AF + 4× ống lót yên ngựa chống bóp theo lòng tròn Ø8.0.
 */
import * as THREE from 'three';
import { QA77_SPEC } from '../domain/qa77FrontMount';
import { buildQa76FrontMountAssembly } from './qa76FrontMountBuilder';
import type { Qa73Materials } from './qa73FrontMountBuilder';

/** Tấm đế XZ dày theo Y có lỗ tròn tâm Ø10.3 & 4×Ø3.4 xuyên thật */
function createRoundBoreBasePlate(
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
  yMin: number,
  yMax: number,
  centerHole: { cx: number; cz: number; r: number },
  roundHoles: { x: number; z: number; r: number }[],
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const cx = (xMin + xMax) / 2;
  const cz = (zMin + zMax) / 2;
  const hw = (xMax - xMin) / 2;
  const hd = (zMax - zMin) / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  const mainHole = new THREE.Path();
  mainHole.absarc(centerHole.cx - cx, -(centerHole.cz - cz), centerHole.r, 0, Math.PI * 2, true);
  shape.holes.push(mainHole);

  for (const h of roundHoles) {
    const p = new THREE.Path();
    p.absarc(h.x - cx, -(h.z - cz), h.r, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }

  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth: yMax - yMin, bevelEnabled: false, curveSegments: 28 })
  );
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(cx, yMin, cz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  mesh.userData.qa77Role = 'printed';
  return mesh;
}

/** Vòng nhẫn rỗng trơn (vai Ø22.3 / lỗ Ø10.3) */
function createCollarRing(
  yMin: number,
  yMax: number,
  rIn: number,
  rOut: number,
  centerX: number,
  centerZ: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth: yMax - yMin, bevelEnabled: false, curveSegments: 32 })
  );
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(centerX, yMin, centerZ);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  mesh.userData.qa77Role = 'printed';
  return mesh;
}

/** Nửa cổ tròn Ø16.3 / Ø10.3 có 2 lỗ XUYÊN NGANG Ø3.2 thật theo trục X */
function createPerforatedRoundSocketHalf(
  side: 1 | -1,
  yMin: number,
  yMax: number,
  rIn: number,
  rOut: number,
  pinYs: readonly number[],
  pinR: number,
  centerX: number,
  centerZ: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const nSeg = 32;
  const nY = 48;
  const positions: number[] = [];
  const indices: number[] = [];

  const thStart = side === 1 ? -Math.PI / 2 : Math.PI / 2;
  const thEnd = side === 1 ? Math.PI / 2 : (3 * Math.PI) / 2;
  const insidePinHole = (y: number, zLocal: number) =>
    pinYs.some((py) => Math.hypot(y - py, zLocal) < pinR);

  const pushQuad = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) => {
    const base = positions.length / 3;
    positions.push(...a, ...b, ...c, ...d);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  for (let iy = 0; iy < nY; iy++) {
    const y0 = yMin + ((yMax - yMin) * iy) / nY;
    const y1 = yMin + ((yMax - yMin) * (iy + 1)) / nY;
    const ym = (y0 + y1) / 2;
    for (let it = 0; it < nSeg; it++) {
      const t0 = thStart + ((thEnd - thStart) * it) / nSeg;
      const t1 = thStart + ((thEnd - thStart) * (it + 1)) / nSeg;
      const tm = (t0 + t1) / 2;
      const zmOut = Math.sin(tm) * rOut;
      const zmIn = Math.sin(tm) * rIn;

      const c0 = Math.cos(t0), s0 = Math.sin(t0);
      const c1 = Math.cos(t1), s1 = Math.sin(t1);

      if (!insidePinHole(ym, zmOut)) {
        pushQuad(
          [c0 * rOut, y0, s0 * rOut],
          [c0 * rOut, y1, s0 * rOut],
          [c1 * rOut, y1, s1 * rOut],
          [c1 * rOut, y0, s1 * rOut]
        );
      }
      if (!insidePinHole(ym, zmIn)) {
        pushQuad(
          [c1 * rIn, y0, s1 * rIn],
          [c1 * rIn, y1, s1 * rIn],
          [c0 * rIn, y1, s0 * rIn],
          [c0 * rIn, y0, s0 * rIn]
        );
      }
      if (iy === 0) {
        pushQuad(
          [c0 * rIn, y0, s0 * rIn],
          [c0 * rOut, y0, s0 * rOut],
          [c1 * rOut, y0, s1 * rOut],
          [c1 * rIn, y0, s1 * rIn]
        );
      }
      if (iy === nY - 1) {
        pushQuad(
          [c1 * rIn, y1, s1 * rIn],
          [c1 * rOut, y1, s1 * rOut],
          [c0 * rOut, y1, s0 * rOut],
          [c0 * rIn, y1, s0 * rIn]
        );
      }
    }
  }

  const nH = 16;
  for (const py of pinYs) {
    for (let ih = 0; ih < nH; ih++) {
      const a0 = (ih / nH) * Math.PI * 2;
      const a1 = ((ih + 1) / nH) * Math.PI * 2;
      const z0 = Math.sin(a0) * pinR;
      const y0 = py + Math.cos(a0) * pinR;
      const z1 = Math.sin(a1) * pinR;
      const y1 = py + Math.cos(a1) * pinR;
      const xi0 = side * Math.sqrt(Math.max(0, rIn * rIn - z0 * z0));
      const xo0 = side * Math.sqrt(Math.max(0, rOut * rOut - z0 * z0));
      const xi1 = side * Math.sqrt(Math.max(0, rIn * rIn - z1 * z1));
      const xo1 = side * Math.sqrt(Math.max(0, rOut * rOut - z1 * z1));
      pushQuad([xi0, y0, z0], [xo0, y0, z0], [xo1, y1, z1], [xi1, y1, z1]);
    }
  }

  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(centerX, 0, centerZ);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  mesh.userData.qa77Role = 'printed';
  return mesh;
}

/** Ống lót yên ngựa chống bóp theo lòng tròn Ø8.0 mm (R_in = 4.0) của ống QM-Ø10 */
function createCurvedAntiCrushSleeve(
  centerX: number,
  y: number,
  z: number,
  tubeInnerR: number,
  rIn: number,
  rOut: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const nSeg = 20;
  const positions: number[] = [];
  const indices: number[] = [];
  const pushQuad = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) => {
    const base = positions.length / 3;
    positions.push(...a, ...b, ...c, ...d);
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };

  for (let i = 0; i < nSeg; i++) {
    const a0 = (i / nSeg) * Math.PI * 2;
    const a1 = ((i + 1) / nSeg) * Math.PI * 2;
    const yo0 = Math.cos(a0) * rOut, zo0 = Math.sin(a0) * rOut;
    const yo1 = Math.cos(a1) * rOut, zo1 = Math.sin(a1) * rOut;
    const yi0 = Math.cos(a0) * rIn, zi0 = Math.sin(a0) * rIn;
    const yi1 = Math.cos(a1) * rIn, zi1 = Math.sin(a1) * rIn;

    const xo0 = Math.sqrt(Math.max(0, tubeInnerR * tubeInnerR - zo0 * zo0));
    const xo1 = Math.sqrt(Math.max(0, tubeInnerR * tubeInnerR - zo1 * zo1));
    const xi0 = Math.sqrt(Math.max(0, tubeInnerR * tubeInnerR - zi0 * zi0));
    const xi1 = Math.sqrt(Math.max(0, tubeInnerR * tubeInnerR - zi1 * zi1));

    pushQuad([-xo0, yo0, zo0], [xo0, yo0, zo0], [xo1, yo1, zo1], [-xo1, yo1, zo1]);
    pushQuad([xi0, yi0, zi0], [-xi0, yi0, zi0], [-xi1, yi1, zi1], [xi1, yi1, zi1]);
    pushQuad([xi0, yi0, zi0], [xo0, yo0, zo0], [xo1, yo1, zo1], [xi1, yi1, zi1]);
    pushQuad([-xo0, yo0, zo0], [-xi0, yi0, zi0], [-xi1, yi1, zi1], [-xo1, yo1, zi1]);
  }

  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(centerX, y, z);
  mesh.name = name;
  mesh.userData.qa77Role = 'fastener';
  return mesh;
}

/** Bu-lông M3×22 đầu trụ Ø5.5 + đai ốc tự hãm 5.5AF xuyên ngang cổ Ø16.3 (không dùng long đen Ø7) */
function createCrossPinM3Socket(
  parent: THREE.Object3D,
  centerX: number,
  y: number,
  z: number,
  collarDiaMm: number,
  boltLenMm: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const grp = new THREE.Group();
  grp.name = name;
  grp.position.set(centerX, y, z);
  grp.userData.qa77Role = 'fastener';

  const half = collarDiaMm / 2; // 8.15
  // Đầu trụ Ø5.5 (h=3.0) phía -X: [-half - 3, -half]
  const head = new THREE.Mesh(track(new THREE.CylinderGeometry(2.75, 2.75, 3.0, 18)), mat);
  head.rotation.z = -Math.PI / 2;
  head.position.x = -(half + 1.5);

  // Thân ren Ø3.0 dài 22.0 mm: [-half, -half + 22]
  const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5, 1.5, boltLenMm, 12)), mat);
  stem.rotation.z = -Math.PI / 2;
  stem.position.x = -half + boltLenMm / 2;

  // Đai ốc tự hãm 5.5AF (R_corner = 3.175, h=4.0) phía +X: [+half, +half + 4.0]
  const nut = new THREE.Mesh(track(new THREE.CylinderGeometry(3.175, 3.175, 4.0, 6)), mat);
  nut.rotation.z = -Math.PI / 2;
  nut.position.x = half + 2.0;

  grp.add(head, stem, nut);
  parent.add(grp);
  return grp;
}

function createTriGusset(
  thickMm: number,
  runMm: number,
  riseMm: number,
  plane: 'YZ' | 'XY',
  dirSign: 1 | -1,
  pos: [number, number, number],
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(dirSign * runMm, 0);
  shape.lineTo(0, riseMm);
  shape.closePath();
  const geo = track(new THREE.ExtrudeGeometry(shape, { depth: thickMm, bevelEnabled: false }));
  geo.translate(0, 0, -thickMm / 2);
  if (plane === 'YZ') geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  mesh.userData.qa77Role = 'printed';
  return mesh;
}

function addBoxMesh(
  parent: THREE.Object3D,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
  zMin: number,
  zMax: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string,
  role: 'printed' | 'boughtTube' | 'fastener' = 'printed'
) {
  const m = new THREE.Mesh(
    track(new THREE.BoxGeometry(xMax - xMin, yMax - yMin, zMax - zMin)),
    mat
  );
  m.position.set((xMin + xMax) / 2, (yMin + yMax) / 2, (zMin + zMax) / 2);
  m.castShadow = true;
  m.receiveShadow = true;
  m.name = name;
  m.userData.qa77Role = role;
  parent.add(m);
  return m;
}

export function buildQa77FrontMountAssembly(
  s1PivotY: number,
  s3PivotY: number,
  mats: Qa73Materials,
  track: <T extends { dispose: () => void }>(d: T) => T
): THREE.Group {
  // Kế thừa toàn bộ cụm S3 (Y=294.18, ray khoét), cầu PETG f1_u_post_3 + 2×M3×50, và gối đối diện từ QA7.6
  const root = buildQa76FrontMountAssembly(s1PivotY, s3PivotY, mats, track);
  root.name = 'qa77_front_S1S3_group';

  // Chuyển tag qa76Role → qa77Role trước khi thay thế ống & 2 đầu âm
  root.traverse((o) => {
    if (o instanceof THREE.Mesh && o.userData.qa76Role) {
      o.userData.qa77Role = o.userData.qa76Role;
    }
    if (o instanceof THREE.Group && o.userData.qa76Role) {
      o.userData.qa77Role = o.userData.qa76Role;
    }
  });

  // Gỡ ống OND16×1, 2 đầu âm Ø16.3/Ø22.3, 4 chốt ngang & 4 ống lót cũ (giữ nguyên 4 bulông sàn!)
  const removeNames = [
    'qa74_s1_tube_ond16x1',
    'qa74_s1_bot_socket_unit',
    'qa74_s1_top_socket_unit',
    'qa74_s1_bot_pin_20',
    'qa74_s1_bot_pin_34',
    'qa74_s1_bot_sleeve_20',
    'qa74_s1_bot_sleeve_34',
    'qa74_s1_top_pin_218',
    'qa74_s1_top_pin_232',
    'qa74_s1_top_sleeve_218',
    'qa74_s1_top_sleeve_232',
  ];
  for (const n of removeNames) {
    const obj = root.getObjectByName(n);
    if (obj) root.remove(obj);
  }

  const T = QA77_SPEC.tube;
  const S = QA77_SPEC.socket;
  const B = QA77_SPEC.base;
  const G = QA77_SPEC.gusset;

  const rTubeOut = T.outerDiaMm / 2; // 5.0
  const rTubeIn = T.innerDiaMm / 2; // 4.0
  const rSockIn = S.boreDiaMm / 2; // 5.15
  const rShoulderOut = S.shoulderOuterDiaMm / 2; // 11.15
  const rNeckOut = S.neckOuterDiaMm / 2; // 8.15
  const pinR = S.crossPinHoleDiaMm / 2; // 1.6

  // 1. ỐNG NHÔM TRÒN MUA QUANG MINH QM-Ø10 (OD10 / ID8, dày 1, L=230.33, tâm X60 Z62, Y[11, 241.33])
  const tubeShape = new THREE.Shape();
  tubeShape.absarc(0, 0, rTubeOut, 0, Math.PI * 2, false);
  const tubeHole = new THREE.Path();
  tubeHole.absarc(0, 0, rTubeIn, 0, Math.PI * 2, true);
  tubeShape.holes.push(tubeHole);
  const tubeGeo = track(
    new THREE.ExtrudeGeometry(tubeShape, { depth: T.lengthMm, bevelEnabled: false, curveSegments: 36 })
  );
  tubeGeo.rotateX(-Math.PI / 2);
  tubeGeo.computeVertexNormals();
  const tubeMesh = new THREE.Mesh(tubeGeo, mats.alu);
  tubeMesh.position.set(T.centerX, T.yMin, T.centerZ);
  tubeMesh.castShadow = true;
  tubeMesh.receiveShadow = true;
  tubeMesh.name = 'qa77_s1_tube_qm10x1';
  tubeMesh.userData.qa77Role = 'boughtTube';
  root.add(tubeMesh);

  // 2. ĐẦU ÂM DƯỚI SÂU 32 (lỗ Ø10.3; vai đế Y[15,17] Ø22.3, cổ Y[17,44] Ø16.3, vai miệng Y[44,47] Ø22.3)
  const botUnit = new THREE.Group();
  botUnit.name = 'qa77_s1_bot_socket_unit';
  const floorHoles = B.floorBoltX.flatMap((x) =>
    B.floorBoltZ.map((z) => ({ x, z, r: B.floorBoltHoleDiaMm / 2 }))
  );
  botUnit.add(
    createRoundBoreBasePlate(
      B.xMin,
      B.xMax,
      B.zMin,
      B.zMax,
      B.yMin,
      B.yMax,
      { cx: T.centerX, cz: T.centerZ, r: rSockIn },
      floorHoles,
      mats.frame,
      track,
      'qa77_s1_base_plate'
    ),
    createCollarRing(S.botYMin, S.botBaseShoulderYMax, rSockIn, rShoulderOut, T.centerX, T.centerZ, mats.frame, track, 'qa77_s1_bot_shoulder_base'),
    createPerforatedRoundSocketHalf(1, S.botBaseShoulderYMax, S.botNeckYMax, rSockIn, rNeckOut, S.botCrossPinY, pinR, T.centerX, T.centerZ, mats.frame, track, 'qa77_s1_bot_neck_xp'),
    createPerforatedRoundSocketHalf(-1, S.botBaseShoulderYMax, S.botNeckYMax, rSockIn, rNeckOut, S.botCrossPinY, pinR, T.centerX, T.centerZ, mats.frame, track, 'qa77_s1_bot_neck_xm'),
    createCollarRing(S.botNeckYMax, S.botYMax, rSockIn, rShoulderOut, T.centerX, T.centerZ, mats.frame, track, 'qa77_s1_bot_shoulder_lip')
  );

  // Gân đáy cập nhật bám vào cổ Ø16.3 (ăn sâu ≥0.5 mm vào thành cổ) và KHÔNG chắn 2 chốt ngang Z=62:
  //  - ±Z tại X=60 (dày 3.0), ăn sâu Z = 62 ± 7.65
  //  - Cặp gân ±X tại Z = 62 ± 5.2 (56.8 / 67.2, dày 2.5), ăn sâu X = 60 ± 5.7 (bán kính cổ tại dZ=5.2 là 6.28 mm)
  const flankAnchor = Math.sqrt(Math.max(0, rNeckOut * rNeckOut - G.flankOffsetZMm * G.flankOffsetZMm)) - 0.58; // ~5.70
  const botGussets: { name: string; thick: number; plane: 'XY' | 'YZ'; dir: 1 | -1; run: number; rise: number; pos: [number, number, number] }[] = [
    { name: 'qa77_s1_bot_gusset_zp', thick: G.mainThickMm, plane: 'YZ', dir: 1, run: 9.5, rise: G.heightMm, pos: [T.centerX, B.yMax, T.centerZ + rNeckOut - 0.5] },
    { name: 'qa77_s1_bot_gusset_zm', thick: G.mainThickMm, plane: 'YZ', dir: -1, run: 9.5, rise: G.heightMm, pos: [T.centerX, B.yMax, T.centerZ - rNeckOut + 0.5] },
    { name: 'qa77_s1_bot_gusset_xp_f', thick: G.flankThickMm, plane: 'XY', dir: 1, run: 9.3, rise: G.heightMm, pos: [T.centerX + flankAnchor, B.yMax, T.centerZ + G.flankOffsetZMm] },
    { name: 'qa77_s1_bot_gusset_xp_r', thick: G.flankThickMm, plane: 'XY', dir: 1, run: 9.3, rise: G.heightMm, pos: [T.centerX + flankAnchor, B.yMax, T.centerZ - G.flankOffsetZMm] },
    { name: 'qa77_s1_bot_gusset_xm_f', thick: G.flankThickMm, plane: 'XY', dir: -1, run: 10.3, rise: G.heightMm, pos: [T.centerX - flankAnchor, B.yMax, T.centerZ + G.flankOffsetZMm] },
    { name: 'qa77_s1_bot_gusset_xm_r', thick: G.flankThickMm, plane: 'XY', dir: -1, run: 10.3, rise: G.heightMm, pos: [T.centerX - flankAnchor, B.yMax, T.centerZ - G.flankOffsetZMm] },
  ];
  for (const gd of botGussets) {
    botUnit.add(createTriGusset(gd.thick, gd.run, gd.rise, gd.plane, gd.dir, gd.pos, mats.frame, track, gd.name));
  }
  root.add(botUnit);

  // 2× M3×22 ngang X tại Y=20, 34, Z=62 + ống lót yên ngựa chống bóp theo lòng tròn Ø8.0
  for (const py of S.botCrossPinY) {
    createCrossPinM3Socket(root, T.centerX, py, T.centerZ, S.neckOuterDiaMm, S.crossPinBoltLenMm, mats.brass, track, `qa77_s1_bot_pin_${py}`);
    root.add(
      createCurvedAntiCrushSleeve(
        T.centerX,
        py,
        T.centerZ,
        rTubeIn,
        S.sleeveInnerDiaMm / 2,
        S.sleeveOuterDiaMm / 2,
        mats.steel,
        track,
        `qa77_s1_bot_sleeve_${py}`
      )
    );
  }

  // 3. ĐẦU ÂM ĐỈNH SÂU 32 (lỗ Ø10.3; vai miệng dưới Y[209.33,212.33] Ø22.3, cổ Y[212.33,238.33] Ø16.3, vai giao cầu Y[238.33,241.33] Ø22.3)
  const topUnit = new THREE.Group();
  topUnit.name = 'qa77_s1_top_socket_unit';
  topUnit.add(
    createCollarRing(S.topYMin, S.topLipShoulderYMax, rSockIn, rShoulderOut, T.centerX, T.centerZ, mats.frame, track, 'qa77_s1_top_shoulder_lip'),
    createPerforatedRoundSocketHalf(1, S.topLipShoulderYMax, S.topNeckYMax, rSockIn, rNeckOut, S.topCrossPinY, pinR, T.centerX, T.centerZ, mats.frame, track, 'qa77_s1_top_neck_xp'),
    createPerforatedRoundSocketHalf(-1, S.topLipShoulderYMax, S.topNeckYMax, rSockIn, rNeckOut, S.topCrossPinY, pinR, T.centerX, T.centerZ, mats.frame, track, 'qa77_s1_top_neck_xm'),
    createCollarRing(S.topNeckYMax, S.topYMax, rSockIn, rShoulderOut, T.centerX, T.centerZ, mats.frame, track, 'qa77_s1_top_shoulder_cap')
  );

  // Vai chặn đỉnh đặc (Y[241.33, 244.33], Ø22.3) chặn đầu ống nhôm QM-Ø10 đúng Y=241.33
  const topCap = new THREE.Mesh(
    track(new THREE.CylinderGeometry(rShoulderOut, rShoulderOut, S.stopCapThickMm, 32)),
    mats.frame
  );
  topCap.position.set(T.centerX, S.topYMax + S.stopCapThickMm / 2, T.centerZ);
  topCap.castShadow = true;
  topCap.receiveShadow = true;
  topCap.name = 'qa77_s1_top_stop_cap';
  topCap.userData.qa77Role = 'printed';
  topUnit.add(topCap);

  // Cầu gân liền khối tới S1_bracket: kéo neo gân vào Z=69.0 để bám chắc 1.15 mm vào cổ Ø16.3 (Z_max=70.15)
  const s1BrkBotY = s1PivotY - 13.95; // 241.33
  const s1BrkTopY = s1PivotY + 13.95; // 269.23
  addBoxMesh(topUnit, 57.2, 60.2, s1BrkBotY - 6.0, s1BrkTopY, 69.5, 76.5, mats.frame, track, 'qa77_s1_top_bridge_web');
  addBoxMesh(topUnit, T.centerX - 6.5, T.centerX + 6.5, s1BrkBotY, s1BrkBotY + 3.0, T.centerZ - 4.0, 76.5, mats.frame, track, 'qa77_s1_top_cap_flange');
  topUnit.add(
    createTriGusset(3.0, 7.5, -22.0, 'YZ', 1, [58.7, s1BrkBotY, 69.0], mats.frame, track, 'qa77_s1_top_bridge_gusset')
  );
  root.add(topUnit);

  // 2× M3×22 ngang X tại Y=218, 232, Z=62 + ống lót yên ngựa chống bóp theo lòng tròn Ø8.0
  for (const py of S.topCrossPinY) {
    createCrossPinM3Socket(root, T.centerX, py, T.centerZ, S.neckOuterDiaMm, S.crossPinBoltLenMm, mats.brass, track, `qa77_s1_top_pin_${py}`);
    root.add(
      createCurvedAntiCrushSleeve(
        T.centerX,
        py,
        T.centerZ,
        rTubeIn,
        S.sleeveInnerDiaMm / 2,
        S.sleeveOuterDiaMm / 2,
        mats.steel,
        track,
        `qa77_s1_top_sleeve_${py}`
      )
    );
  }

  return root;
}
