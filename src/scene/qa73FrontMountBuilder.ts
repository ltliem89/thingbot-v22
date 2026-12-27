/**
 * Dựng hình học 3D QA7.3 cho cụm trước S1 / S3 (gồm gối đối diện f1_s1_opp_bearing).
 * Giữ nguyên toàn bộ tọa độ theo yêu cầu kỹ thuật (KHÔNG tự dịch tọa độ khi phát hiện xung đột).
 */
import * as THREE from 'three';
import { QA73_SPEC } from '../domain/qa73FrontMount';

export interface Qa73Materials {
  alu: THREE.Material;
  frame: THREE.Material;
  steel: THREE.Material;
  brass: THREE.Material;
  dark: THREE.Material;
}

function createFastenerStackLocal(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  axis: 'x' | 'y' | 'z',
  len: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string,
  opts?: { withNut?: boolean; headDir?: 1 | -1; scale?: number }
) {
  const sc = opts?.scale ?? 1.0;
  const hd = opts?.headDir ?? 1;
  const grp = new THREE.Group();
  grp.name = name;
  grp.position.set(x, y, z);
  grp.userData.qa73Role = 'fastener';

  const head = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.75 * sc, 2.75 * sc, 2.0 * sc, 6)),
    mat
  );
  head.position.y = hd * (len / 2 + 1.0 * sc);
  const washer = new THREE.Mesh(
    track(new THREE.CylinderGeometry(3.5 * sc, 3.5 * sc, 0.7 * sc, 16)),
    mat
  );
  washer.position.y = hd * (len / 2 + 0.1 * sc);
  const stem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.5 * sc, 1.5 * sc, len, 12)),
    mat
  );
  grp.add(head, washer, stem);

  if (opts?.withNut) {
    const nutWasher = new THREE.Mesh(
      track(new THREE.CylinderGeometry(3.5 * sc, 3.5 * sc, 0.7 * sc, 16)),
      mat
    );
    nutWasher.position.y = -hd * (len / 2 + 0.1 * sc);
    const nut = new THREE.Mesh(
      track(new THREE.CylinderGeometry(3.2 * sc, 3.2 * sc, 2.3 * sc, 6)),
      mat
    );
    nut.position.y = -hd * (len / 2 + 1.3 * sc);
    grp.add(nutWasher, nut);
  }

  if (axis === 'x') grp.rotation.z = -Math.PI / 2;
  if (axis === 'z') grp.rotation.x = Math.PI / 2;
  parent.add(grp);
  return grp;
}

/** Tạo tấm phẳng XZ dày theo Y có lỗ vuông giữa & lỗ tròn xuyên thật (ExtrudeGeometry) */
function createPerforatedPlateXZ(
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
  yMin: number,
  yMax: number,
  squareHole: { cx: number; cz: number; size: number },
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

  const hs = squareHole.size / 2;
  const sq = new THREE.Path();
  sq.moveTo(squareHole.cx - cx - hs, -(squareHole.cz - cz) - hs);
  sq.lineTo(squareHole.cx - cx - hs, -(squareHole.cz - cz) + hs);
  sq.lineTo(squareHole.cx - cx + hs, -(squareHole.cz - cz) + hs);
  sq.lineTo(squareHole.cx - cx + hs, -(squareHole.cz - cz) - hs);
  sq.closePath();
  shape.holes.push(sq);

  for (const h of roundHoles) {
    const p = new THREE.Path();
    // Shape X -> world +X, Shape Y -> world -Z after rotateX(-PI/2)
    p.absarc(h.x - cx, -(h.z - cz), h.r, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }

  const thickY = yMax - yMin;
  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth: thickY, bevelEnabled: false, curveSegments: 14 })
  );
  geo.rotateX(-Math.PI / 2); // local +Z extrude -> world +Y, shape +Y -> world -Z
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(cx, yMin, cz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  return mesh;
}

/** Tạo thành đứng YZ có 2 lỗ tròn Ø3.2 xuyên thật theo trục X */
function createPerforatedWallX(
  thickX: number,
  yMin: number,
  yMax: number,
  zMin: number,
  zMax: number,
  holesYZ: { y: number; z: number; r: number }[],
  centerX: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const cy = (yMin + yMax) / 2;
  const cz = (zMin + zMax) / 2;
  const hh = (yMax - yMin) / 2;
  const hd = (zMax - zMin) / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hd, -hh);
  shape.lineTo(hd, -hh);
  shape.lineTo(hd, hh);
  shape.lineTo(-hd, hh);
  shape.closePath();

  for (const h of holesYZ) {
    const p = new THREE.Path();
    p.absarc(h.z - cz, h.y - cy, h.r, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }

  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth: thickX, bevelEnabled: false, curveSegments: 12 })
  );
  geo.translate(0, 0, -thickX / 2);
  geo.rotateY(-Math.PI / 2); // shape X -> world +Z, shape Y -> world +Y
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(centerX, cy, cz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  return mesh;
}

/** Tạo gân tam giác vuông thickness 3mm theo mặt phẳng YZ (nhô dọc +Z/-Z) hoặc XY (nhô dọc +X/-X) */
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
  if (plane === 'YZ') geo.rotateY(-Math.PI / 2); // shape X -> world +Z
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  return mesh;
}

/** Ống chống bóp rỗng đặt bên trong lòng 10×10 của ống nhôm 6063-T5 */
function createAntiCrushSleeve(
  centerX: number,
  y: number,
  z: number,
  lenX: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 2.8, 0, Math.PI * 2, false); // OD 5.6 mm
  const hole = new THREE.Path();
  hole.absarc(0, 0, 1.6, 0, Math.PI * 2, true); // ID 3.2 mm
  shape.holes.push(hole);
  const geo = track(new THREE.ExtrudeGeometry(shape, { depth: lenX, bevelEnabled: false, curveSegments: 14 }));
  geo.translate(0, 0, -lenX / 2);
  geo.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(centerX, y, z);
  m.name = name;
  m.userData.qa73Role = 'fastener';
  return m;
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
  m.userData.qa73Role = role;
  parent.add(m);
  return m;
}

/**
 * Xây dựng toàn bộ cụm thử QA7.3 cho S1 + S3 + gối đối diện f1_s1_opp_bearing.
 */
export function buildQa73FrontMountAssembly(
  s1PivotY: number,
  s3PivotY: number,
  mats: Qa73Materials,
  track: <T extends { dispose: () => void }>(d: T) => T
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'qa73_front_S1S3_group';

  const T = QA73_SPEC.tube;
  const B = QA73_SPEC.base;
  const C = QA73_SPEC.topCollar;

  // 1. ỐNG VUÔNG NHÔM 6063-T5 12×12 thành 1 mm, L=230.33 mm, RỖNG THẬT (10×10) tại (62, 64), Y=11..241.33
  const tubeShape = new THREE.Shape();
  const ho = T.outerMm / 2;
  const hi = T.innerMm / 2;
  tubeShape.moveTo(-ho, -ho);
  tubeShape.lineTo(ho, -ho);
  tubeShape.lineTo(ho, ho);
  tubeShape.lineTo(-ho, ho);
  tubeShape.closePath();
  const tubeHole = new THREE.Path();
  tubeHole.moveTo(-hi, -hi);
  tubeHole.lineTo(-hi, hi);
  tubeHole.lineTo(hi, hi);
  tubeHole.lineTo(hi, -hi);
  tubeHole.closePath();
  tubeShape.holes.push(tubeHole);

  const tubeGeo = track(
    new THREE.ExtrudeGeometry(tubeShape, { depth: T.lengthMm, bevelEnabled: false })
  );
  tubeGeo.rotateX(-Math.PI / 2);
  tubeGeo.computeVertexNormals();
  const tubeMesh = new THREE.Mesh(tubeGeo, mats.alu);
  tubeMesh.position.set(T.centerX, T.yMin, T.centerZ);
  tubeMesh.castShadow = true;
  tubeMesh.receiveShadow = true;
  tubeMesh.name = 'qa73_s1_tube_6063';
  tubeMesh.userData.qa73Role = 'boughtTube';
  root.add(tubeMesh);

  // 2. ĐẾ SÀN X[46,78] Z[49,79] Y[11,15] KHOÉT THÔNG VUÔNG 12.4 + 4×Ø3.4 + CỔ ÔM CAO 32 THÀNH 3 + 4 GÂN 3
  const baseSocket = new THREE.Group();
  baseSocket.name = 'qa73_s1_base_socket';
  const roundHoles = B.floorBoltX.flatMap((x) =>
    B.floorBoltZ.map((z) => ({ x, z, r: B.floorBoltHoleDiaMm / 2 }))
  );
  const basePlate = createPerforatedPlateXZ(
    B.xMin,
    B.xMax,
    B.zMin,
    B.zMax,
    B.yMin,
    B.yMax,
    { cx: T.centerX, cz: T.centerZ, size: B.boreSquareMm },
    roundHoles,
    mats.frame,
    track,
    'qa73_s1_base_plate'
  );
  basePlate.userData.qa73Role = 'printed';
  baseSocket.add(basePlate);

  // Cổ ôm cao 32 (Y=15..47), trong 12.4×12.4, ngoài 18.4×18.4 (X[52.8,71.2] Z[54.8,73.2]) — 4 thành liền khối
  const colIn = B.boreSquareMm / 2; // 6.2
  const colOut = colIn + B.collarWallMm; // 9.2
  const colY0 = B.yMax; // 15.0
  const colY1 = B.yMax + B.collarHeightMm; // 47.0
  const botPinHoles = B.botCrossPinY.map((y) => ({ y, z: T.centerZ, r: 1.6 }));

  const cwR = createPerforatedWallX(
    B.collarWallMm,
    colY0,
    colY1,
    T.centerZ - colOut,
    T.centerZ + colOut,
    botPinHoles,
    T.centerX - colIn - B.collarWallMm / 2,
    mats.frame,
    track,
    'qa73_s1_base_collar_w_right'
  );
  cwR.userData.qa73Role = 'printed';
  const cwL = createPerforatedWallX(
    B.collarWallMm,
    colY0,
    colY1,
    T.centerZ - colOut,
    T.centerZ + colOut,
    botPinHoles,
    T.centerX + colIn + B.collarWallMm / 2,
    mats.frame,
    track,
    'qa73_s1_base_collar_w_left'
  );
  cwL.userData.qa73Role = 'printed';
  baseSocket.add(cwR, cwL);
  addBoxMesh(
    baseSocket,
    T.centerX - colIn,
    T.centerX + colIn,
    colY0,
    colY1,
    T.centerZ - colOut,
    T.centerZ - colIn,
    mats.frame,
    track,
    'qa73_s1_base_collar_w_rear'
  );
  addBoxMesh(
    baseSocket,
    T.centerX - colIn,
    T.centerX + colIn,
    colY0,
    colY1,
    T.centerZ + colIn,
    T.centerZ + colOut,
    mats.frame,
    track,
    'qa73_s1_base_collar_w_front'
  );

  // 4 gân tam giác 3 mm nằm trên trục chữ thập giữa các góc bu-lông (Z=64 & X=62, tránh né 4 bu-lông góc)
  const gPosList: { name: string; plane: 'XY' | 'YZ'; dir: 1 | -1; run: number; rise: number; pos: [number, number, number] }[] = [
    { name: 'qa73_s1_base_gusset_xp', plane: 'XY', dir: 1, run: 6.5, rise: 24.0, pos: [T.centerX + colOut, colY0, T.centerZ] },
    { name: 'qa73_s1_base_gusset_xm', plane: 'XY', dir: -1, run: 6.5, rise: 24.0, pos: [T.centerX - colOut, colY0, T.centerZ] },
    { name: 'qa73_s1_base_gusset_zp', plane: 'YZ', dir: 1, run: 5.5, rise: 24.0, pos: [T.centerX, colY0, T.centerZ + colOut] },
    { name: 'qa73_s1_base_gusset_zm', plane: 'YZ', dir: -1, run: 5.5, rise: 24.0, pos: [T.centerX, colY0, T.centerZ - colOut] },
  ];
  for (const gd of gPosList) {
    const gm = createTriGusset(B.gussetThickMm, gd.run, gd.rise, gd.plane, gd.dir, gd.pos, mats.frame, track, gd.name);
    gm.userData.qa73Role = 'printed';
    baseSocket.add(gm);
  }
  root.add(baseSocket);

  // 4× bu-lông M3 xuyên ĐẾ SÀN (Y=11..15) + SÀN THẬT chassis_deck_front_left (Y=7..11) tại (51,73)×(54,74)
  for (const bx of B.floorBoltX) {
    for (const bz of B.floorBoltZ) {
      createFastenerStackLocal(
        root,
        bx,
        11.0, // tâm dọc Y[7.0..15.0] -> dài 8.0 mm
        bz,
        'y',
        8.0,
        mats.brass,
        track,
        `qa73_s1_floor_bolt_${bx}_${bz}`,
        { withNut: true, headDir: 1, scale: 1.0 }
      );
    }
  }

  // 2× M3 ngang X tại Y=20, 34, Z=64 khóa ống với cổ ôm + ống chống bóp rỗng bên trong lòng 10×10
  for (const py of B.botCrossPinY) {
    createFastenerStackLocal(
      root,
      T.centerX,
      py,
      T.centerZ,
      'x',
      2 * colOut, // 18.4 mm
      mats.brass,
      track,
      `qa73_s1_bot_pin_${py}`,
      { withNut: true, headDir: -1, scale: 1.0 }
    );
    root.add(
      createAntiCrushSleeve(
        T.centerX,
        py,
        T.centerZ,
        T.innerMm, // 10.0 mm
        mats.steel,
        track,
        `qa73_s1_bot_sleeve_${py}`
      )
    );
  }

  // 3. CỔ ÔM ĐỈNH (Y=210..241.33, thành 3, trong 12.4) + 2×M3 ngang Y=218,232 + CẦU GÂN LIỀN KHỐI TỚI S1_BRACKET (né lỗ tai Z=80!)
  const topUnit = new THREE.Group();
  topUnit.name = 'qa73_s1_top_collar_unit';
  const topPinHoles = C.topCrossPinY.map((y) => ({ y, z: T.centerZ, r: 1.6 }));

  const tcwR = createPerforatedWallX(
    C.wallMm,
    C.yMin,
    C.yMax,
    T.centerZ - colOut,
    T.centerZ + colOut,
    topPinHoles,
    T.centerX - colIn - C.wallMm / 2,
    mats.frame,
    track,
    'qa73_s1_top_collar_w_right'
  );
  tcwR.userData.qa73Role = 'printed';
  const tcwL = createPerforatedWallX(
    C.wallMm,
    C.yMin,
    C.yMax,
    T.centerZ - colOut,
    T.centerZ + colOut,
    topPinHoles,
    T.centerX + colIn + C.wallMm / 2,
    mats.frame,
    track,
    'qa73_s1_top_collar_w_left'
  );
  tcwL.userData.qa73Role = 'printed';
  topUnit.add(tcwR, tcwL);
  addBoxMesh(
    topUnit,
    T.centerX - colIn,
    T.centerX + colIn,
    C.yMin,
    C.yMax,
    T.centerZ - colOut,
    T.centerZ - colIn,
    mats.frame,
    track,
    'qa73_s1_top_collar_w_rear'
  );
  addBoxMesh(
    topUnit,
    T.centerX - colIn,
    T.centerX + colIn,
    C.yMin,
    C.yMax,
    T.centerZ + colIn,
    T.centerZ + colOut,
    mats.frame,
    track,
    'qa73_s1_top_collar_w_front'
  );

  // Cầu nối liền khối (unified solid) từ cổ ôm đỉnh X[52.8,71.2] Z[54.8,73.2] -> đáy & mặt sau S1_bracket X[57.2,60.2] Y[241.33,269.23] Z[72.95,76.50]
  // TUYỆT ĐỐI dừng ở Z=76.50 (hở lỗ tai S1 Z=80.00 / 128.00 +3.5 mm!)
  const s1BrkBotY = s1PivotY - 13.95; // 241.33
  const s1BrkTopY = s1PivotY + 13.95; // 269.23
  addBoxMesh(
    topUnit,
    57.2,
    60.2,
    s1BrkBotY - 6.0,
    s1BrkTopY,
    70.2, // nối liền sâu vào mặt trước cổ ôm đỉnh (Z_max=73.2) -> union liền khối!
    76.5, // dừng trước lỗ tai Z=80.00 (R=1.6 -> mép lỗ 78.4)
    mats.frame,
    track,
    'qa73_s1_top_bridge_web'
  );
  // Nắp liền trên đầu cổ ôm + bản tựa phẳng đáy S1_bracket
  addBoxMesh(
    topUnit,
    T.centerX - colOut,
    T.centerX + colOut,
    s1BrkBotY,
    s1BrkBotY + 3.0,
    T.centerZ - colOut,
    76.5,
    mats.frame,
    track,
    'qa73_s1_top_cap_plate'
  );
  // Gân tam giác đỡ dưới cầu S1_bracket (bám mặt ngoài cổ ôm X[57.2,60.2] Y[218..241.33] Z[73.2..76.5])
  const topRib = createTriGusset(
    3.0,
    3.8,
    22.0,
    'YZ',
    1,
    [58.7, s1BrkBotY - 22.0, 72.7],
    mats.frame,
    track,
    'qa73_s1_top_bridge_gusset'
  );
  topRib.userData.qa73Role = 'printed';
  topUnit.add(topRib);
  root.add(topUnit);

  for (const py of C.topCrossPinY) {
    createFastenerStackLocal(
      root,
      T.centerX,
      py,
      T.centerZ,
      'x',
      2 * colOut,
      mats.brass,
      track,
      `qa73_s1_top_pin_${py}`,
      { withNut: true, headDir: -1, scale: 1.0 }
    );
    root.add(
      createAntiCrushSleeve(
        T.centerX,
        py,
        T.centerZ,
        T.innerMm,
        mats.steel,
        track,
        `qa73_s1_top_sleeve_${py}`
      )
    );
  }

  // 4. S3 RISER LIỀN KHỐI TỪ ĐỈNH S1_BRACKET -> S3_ADJUST_RAIL + VAI TỰA 0.20 mm + 2 VÍT XUYÊN RAY CHỈNH (giữ nguyên trục S3!)
  const s3Unit = new THREE.Group();
  s3Unit.name = 'qa73_s3_riser_unit';
  const s3RailBotY = s3PivotY - 16.1; // 289.18
  const s3RailTopY = s3RailBotY + 12.0; // 301.18
  // Cột đứng nối liền đỉnh S1_bracket (X[57.2,60.2], Y=269.23) với mặt sau S3_adjust_rail (X[58.55,61.55], Y=289.18..301.18)
  addBoxMesh(s3Unit, 57.2, 61.55, s1BrkTopY, s3RailBotY, 62.0, 100.8, mats.frame, track, 'qa73_s3_riser_body');
  // Gân chống lật mặt sau liền khối xuống đỉnh S1_bracket (tựa gọn trên dải Z[72.95..100.8] của S1_bracket!)
  addBoxMesh(s3Unit, 57.2, 58.55, s3RailBotY, s3RailTopY, 62.0, 100.8, mats.frame, track, 'qa73_s3_riser_back_flange');
  // 2 vai tựa bù ĐÚNG khe 0.20 mm (X[61.55, 61.75]) giữa S3_adjust_rail (61.55) và S3_bracket (61.75)
  for (const bz of QA73_SPEC.s3.slotBoltZ) {
    const tag = bz < 80 ? 'rear' : 'front';
    addBoxMesh(
      s3Unit,
      61.55,
      61.75,
      291.5,
      s3RailTopY,
      bz - 3.6,
      bz + 3.6,
      mats.steel,
      track,
      `qa73_s3_shoulder_${tag}`
    );
    // Bu-lông M3 xuyên thật qua flange/riser (57.2) + S3_adjust_rail (58.55..61.55) + vai 0.20 + S3_bracket (61.75..64.75)
    createFastenerStackLocal(
      root,
      60.975, // tâm của X[57.20..64.75], dài 7.55 mm
      QA73_SPEC.s3.slotBoltY,
      bz,
      'x',
      7.55,
      mats.brass,
      track,
      `qa73_s3_slot_bolt_${tag}`,
      { withNut: true, headDir: -1, scale: 0.9 }
    );
  }
  root.add(s3Unit);

  // 5. CẦU GỐI ĐỐI DIỆN S1 NỐI THẬT VỚI f1_u_post_3 (X[119.5,124.5], Z[57,62]) VÀ f1_s1_opp_bearing (X[122,126], Z[106,122])
  const oppUnit = new THREE.Group();
  oppUnit.name = 'qa73_s1_opp_bridge_unit';
  // Ngàm chữ C ôm chặt f1_u_post_3 + 2 bu-lông M3 xuyên thật theo trục X (lòng X=119.5..124.5, Z=57..62)
  addBoxMesh(oppUnit, 117.5, 119.5, 236.0, 256.0, 55.0, 64.0, mats.frame, track, 'qa73_opp_post_clamp_in');
  addBoxMesh(oppUnit, 124.5, 126.5, 236.0, 256.0, 55.0, 64.0, mats.frame, track, 'qa73_opp_post_clamp_out');
  addBoxMesh(oppUnit, 119.5, 124.5, 236.0, 256.0, 55.0, 57.0, mats.frame, track, 'qa73_opp_post_clamp_rear');
  // Dầm chính nối ngàm f1_u_post_3 -> gối đối diện f1_s1_opp_bearing
  addBoxMesh(oppUnit, 120.0, 124.0, s1PivotY - 11.0, s1PivotY - 5.0, 62.0, 106.0, mats.frame, track, 'qa73_opp_main_beam');
  // Gân tam giác dưới dầm gối đối diện
  const oppGus = createTriGusset(
    4.0,
    24.0,
    18.0,
    'YZ',
    1,
    [122.0, 226.28, 62.0],
    mats.frame,
    track,
    'qa73_opp_beam_gusset'
  );
  oppGus.userData.qa73Role = 'printed';
  oppUnit.add(oppGus);
  // Bước chuyển liền khối phía sau nối dầm chính X[120,124] -> tai ngoài f1_s1_opp_bearing X[126,129] (né tường máng f1_chute_wall_l X[122,124]!)
  addBoxMesh(oppUnit, 120.0, 129.0, s1PivotY - 11.0, s1PivotY - 5.0, 102.0, 106.0, mats.frame, track, 'qa73_opp_bearing_step');
  // Tai bắt gối đối diện áp MẶT NGOÀI f1_s1_opp_bearing (X[126,129], Z[102,122]) -> hở máng xả +2.00 mm mọi góc 0°..82°!
  addBoxMesh(oppUnit, 126.0, 129.0, s1PivotY - 13.0, s1PivotY + 3.0, 102.0, 122.0, mats.frame, track, 'qa73_opp_bearing_flange');
  root.add(oppUnit);

  // 2× M3 kẹp ngàm vào f1_u_post_3 (X[117.5..126.5], L=9.0)
  for (const by of [241.0, 251.0] as const) {
    createFastenerStackLocal(
      root,
      122.0,
      by,
      59.5,
      'x',
      9.0,
      mats.brass,
      track,
      `qa73_opp_post_bolt_${by}`,
      { withNut: true, headDir: 1, scale: 0.9 }
    );
  }
  // 2× M3×4.5 bắt từ MẶT NGOÀI (+X) xuyên tai X[126,129] vào ren/insert mặt ngoài gối đối diện X[124.5,126.0] (né tường máng X=124.0!)
  for (const bz of [108.5, 118.5] as const) {
    createFastenerStackLocal(
      root,
      126.75, // tâm của X[124.5..129.0], dài 4.5 mm
      s1PivotY - 9.0,
      bz,
      'x',
      4.5,
      mats.brass,
      track,
      `qa73_opp_bearing_bolt_${bz}`,
      { withNut: false, headDir: 1, scale: 0.85 }
    );
  }

  return root;
}
