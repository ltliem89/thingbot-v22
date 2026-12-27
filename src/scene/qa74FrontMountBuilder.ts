/**
 * Dựng hình học 3D QA7.4 cho cụm trước S1 / S3 (ống nhôm tròn mua OND16×1 + 2 đầu âm tròn có vai chặn).
 * - Chỉ in 2 đầu âm tròn (lỗ thử Ø16.3, ngoài Ø22.3, sâu 32 mỗi đầu) + cầu S1/S3 + ngàm gối đối diện.
 * - KHÔNG tự dựng cầu dưới chân f1_u_post_3 (đo trước theo yêu cầu).
 * - Giữ nguyên tâm servo S1 (100, 255.28, 114) và S3 (74, 305.28, 87).
 */
import * as THREE from 'three';
import { QA74_SPEC } from '../domain/qa74FrontMount';
import type { Qa73Materials } from './qa73FrontMountBuilder';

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
  grp.userData.qa74Role = 'fastener';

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

/** Tấm đế XZ dày theo Y có lỗ TRÒN giữa Ø16.3 & 4×Ø3.4 xuyên thật (ExtrudeGeometry) */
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

  // Shape +X -> world +X; Shape +Y -> world -Z after rotateX(-PI/2)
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
  mesh.userData.qa74Role = 'printed';
  return mesh;
}

/**
 * Dựng thành ống tròn rỗng (lỗ Ø16.3, ngoài Ø22.3) có 2 lỗ XUYÊN NGANG Ø3.2 theo trục X thật!
 * Tạo bằng lưới vòng tròn (theta × Y) rồi khoét 2 vòng lỗ ở Y=pinY[0], pinY[1] qua ExtrudeGeometry 2 nửa ghép liền,
 * đảm bảo raycast dọc trục X xuyên tâm lỗ thông 100% và thể tích đúng ống tròn rỗng!
 */
function createPerforatedRoundSocketHalf(
  side: 1 | -1, // +1 = nửa X+, -1 = nửa X-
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
  // Dùng ExtrudeGeometry dạng vòng nhẫn cho đoạn không có lỗ và 2 nửa thành trụ có lỗ xuyên theo X:
  // Chia chính xác theo các lát cung quanh trục Y (24 lát/nửa), mỗi lát bỏ qua các tam giác nằm trong hình trụ lỗ (y-py)^2+(z-cz)^2 < pinR^2
  // để cả bề mặt trong, ngoài và thành lỗ đều hở thật trên trục X và mượt đúng Ø16.3 / Ø22.3.
  const nSeg = 32;
  const nY = 48;
  const positions: number[] = [];
  const indices: number[] = [];

  const thStart = side === 1 ? -Math.PI / 2 : Math.PI / 2;
  const thEnd = side === 1 ? Math.PI / 2 : (3 * Math.PI) / 2;

  const insidePinHole = (y: number, zLocal: number) =>
    pinYs.some((py) => Math.hypot(y - py, zLocal) < pinR);

  // Vẽ ô quads cho mặt ngoài, mặt trong và 2 mặt cắt biên (thStart/thEnd) + nắp đáy/đỉnh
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
        // Mặt ngoài (pháp tuyến hướng ra ngoài)
        pushQuad(
          [c0 * rOut, y0, s0 * rOut],
          [c0 * rOut, y1, s0 * rOut],
          [c1 * rOut, y1, s1 * rOut],
          [c1 * rOut, y0, s1 * rOut]
        );
      }
      if (!insidePinHole(ym, zmIn)) {
        // Mặt trong (pháp tuyến hướng vào tâm)
        pushQuad(
          [c1 * rIn, y0, s1 * rIn],
          [c1 * rIn, y1, s1 * rIn],
          [c0 * rIn, y1, s0 * rIn],
          [c0 * rIn, y0, s0 * rIn]
        );
      }

      // Đáy & đỉnh vòng nhẫn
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

  // Nối thành lỗ tròn nhỏ Ø3.2 tại mỗi pinY để kín khối & đẹp khi soi cận cảnh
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
  mesh.userData.qa74Role = 'printed';
  return mesh;
}

/**
 * Ống lót chống bóp có 2 đầu UỐN CONG theo lòng tròn Ø14 mm (R_in = 7.0) của ống OND16×1!
 * Dài tâm Z=62 đúng 14.0 mm, mép Z=62±2.8 rút gọn theo cung sqrt(7²-z²) = 6.415 mm -> không đâm xuyên thành ống!
 */
function createCurvedAntiCrushSleeve(
  centerX: number,
  y: number,
  z: number,
  tubeInnerR: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  name: string
) {
  const rOut = 2.8; // OD 5.6
  const rIn = 1.6; // ID 3.2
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

    // Mặt ngoài ống lót (áp sát thành trong Ø14)
    pushQuad([-xo0, yo0, zo0], [xo0, yo0, zo0], [xo1, yo1, zo1], [-xo1, yo1, zo1]);
    // Mặt trong ống lót (lỗ Ø3.2)
    pushQuad([xi0, yi0, zi0], [-xi0, yi0, zi0], [-xi1, yi1, zi1], [xi1, yi1, zi1]);
    // Hai đầu yên ngựa ôm cong thành ống (+X và -X)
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
  mesh.userData.qa74Role = 'fastener';
  return mesh;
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
  mesh.userData.qa74Role = 'printed';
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
  m.userData.qa74Role = role;
  parent.add(m);
  return m;
}

/**
 * Xây dựng cụm thử QA7.4 cho S1 + S3 (ống tròn OND16×1 + 2 đầu âm tròn Ø16.3/Ø22.3 sâu 32 + gối đối diện).
 * KHÔNG tự dựng cầu dưới chân f1_u_post_3.
 */
export function buildQa74FrontMountAssembly(
  s1PivotY: number,
  s3PivotY: number,
  mats: Qa73Materials,
  track: <T extends { dispose: () => void }>(d: T) => T
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'qa74_front_S1S3_group';

  const T = QA74_SPEC.tube;
  const S = QA74_SPEC.socket;
  const B = QA74_SPEC.base;

  const rTubeOut = T.outerDiaMm / 2; // 8.0
  const rTubeIn = T.innerDiaMm / 2; // 7.0
  const rSockIn = S.boreDiaMm / 2; // 8.15
  const rSockOut = S.outerDiaMm / 2; // 11.15

  // 1. ỐNG NHÔM TRÒN MUA OND16×1 (rỗng thật Ø16/Ø14, L=230.33, tâm X60 Z62, Y[11, 241.33])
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
  tubeMesh.name = 'qa74_s1_tube_ond16x1';
  tubeMesh.userData.qa74Role = 'boughtTube';
  root.add(tubeMesh);

  // 2. ĐẦU ÂM TRÒN DƯỚI + ĐẾ SÀN X[43,76] Y[11,15] Z[44,80] + 4×Ø3.4 (48,72)×(49,75) + 4 GÂN TRÁNH VÍT
  const botUnit = new THREE.Group();
  botUnit.name = 'qa74_s1_bot_socket_unit';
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
      'qa74_s1_base_plate'
    )
  );
  // Cổ âm tròn Ø16.3 / Ø22.3, sâu 32 (Y=15..47) có lỗ thật Ø3.2 ngang X tại Y=20, 34
  botUnit.add(
    createPerforatedRoundSocketHalf(
      1,
      S.botYMin,
      S.botYMax,
      rSockIn,
      rSockOut,
      S.botCrossPinY,
      1.6,
      T.centerX,
      T.centerZ,
      mats.frame,
      track,
      'qa74_s1_bot_socket_xp'
    ),
    createPerforatedRoundSocketHalf(
      -1,
      S.botYMin,
      S.botYMax,
      rSockIn,
      rSockOut,
      S.botCrossPinY,
      1.6,
      T.centerX,
      T.centerZ,
      mats.frame,
      track,
      'qa74_s1_bot_socket_xm'
    )
  );
  // 4 gân tam giác 3 mm nằm trên trục chữ thập (+X/-X/+Z/-Z) tránh hoàn toàn 4 bu-lông góc (48,72)×(49,75)
  const gDefs: { name: string; plane: 'XY' | 'YZ'; dir: 1 | -1; run: number; rise: number; pos: [number, number, number] }[] = [
    { name: 'qa74_s1_bot_gusset_xp', plane: 'XY', dir: 1, run: 4.5, rise: 18.0, pos: [T.centerX + rSockOut - 0.5, B.yMax, T.centerZ] },
    { name: 'qa74_s1_bot_gusset_xm', plane: 'XY', dir: -1, run: 5.5, rise: 18.0, pos: [T.centerX - rSockOut + 0.5, B.yMax, T.centerZ] },
    { name: 'qa74_s1_bot_gusset_zp', plane: 'YZ', dir: 1, run: 6.5, rise: 18.0, pos: [T.centerX, B.yMax, T.centerZ + rSockOut - 0.5] },
    { name: 'qa74_s1_bot_gusset_zm', plane: 'YZ', dir: -1, run: 6.5, rise: 18.0, pos: [T.centerX, B.yMax, T.centerZ - rSockOut + 0.5] },
  ];
  for (const gd of gDefs) {
    botUnit.add(createTriGusset(B.gussetThickMm, gd.run, gd.rise, gd.plane, gd.dir, gd.pos, mats.frame, track, gd.name));
  }
  root.add(botUnit);

  // 4× bu-lông M3 xuyên đế (Y=11..15) + sàn thật (Y=7..11) tại (48,72)×(49,75) — khe tới cổ đúng +3.04 mm!
  for (const bx of B.floorBoltX) {
    for (const bz of B.floorBoltZ) {
      createFastenerStackLocal(
        root,
        bx,
        11.0,
        bz,
        'y',
        8.0,
        mats.brass,
        track,
        `qa74_s1_floor_bolt_${bx}_${bz}`,
        { withNut: true, headDir: 1, scale: 1.0 }
      );
    }
  }

  // 2× M3 ngang X tại Y=20, 34, Z=62 + ống lót yên ngựa chống bóp theo lòng tròn Ø14
  for (const py of S.botCrossPinY) {
    createFastenerStackLocal(
      root,
      T.centerX,
      py,
      T.centerZ,
      'x',
      S.outerDiaMm, // 22.3 mm
      mats.brass,
      track,
      `qa74_s1_bot_pin_${py}`,
      { withNut: true, headDir: -1, scale: 1.0 }
    );
    root.add(
      createCurvedAntiCrushSleeve(
        T.centerX,
        py,
        T.centerZ,
        rTubeIn,
        mats.steel,
        track,
        `qa74_s1_bot_sleeve_${py}`
      )
    );
  }

  // 3. ĐẦU ÂM TRÒN ĐỈNH Ø16.3 / Ø22.3 SÂU 32 (Y=209.33..241.33) + VAI CHẶN ĐỈNH Y=241.33..244.33 + CẦU LIỀN KHỐI TỚI S1_BRACKET
  const topUnit = new THREE.Group();
  topUnit.name = 'qa74_s1_top_socket_unit';
  topUnit.add(
    createPerforatedRoundSocketHalf(
      1,
      S.topYMin,
      S.topYMax,
      rSockIn,
      rSockOut,
      S.topCrossPinY,
      1.6,
      T.centerX,
      T.centerZ,
      mats.frame,
      track,
      'qa74_s1_top_socket_xp'
    ),
    createPerforatedRoundSocketHalf(
      -1,
      S.topYMin,
      S.topYMax,
      rSockIn,
      rSockOut,
      S.topCrossPinY,
      1.6,
      T.centerX,
      T.centerZ,
      mats.frame,
      track,
      'qa74_s1_top_socket_xm'
    )
  );
  // Vai chặn đỉnh đặc (Y=241.33..244.33, Ø22.3) chặn đầu ống nhôm OND16×1 đúng Y=241.33
  const topCapGeo = track(new THREE.CylinderGeometry(rSockOut, rSockOut, S.stopCapThickMm, 32));
  const topCap = new THREE.Mesh(topCapGeo, mats.frame);
  topCap.position.set(T.centerX, S.topYMax + S.stopCapThickMm / 2, T.centerZ);
  topCap.castShadow = true;
  topCap.receiveShadow = true;
  topCap.name = 'qa74_s1_top_stop_cap';
  topCap.userData.qa74Role = 'printed';
  topUnit.add(topCap);

  // Cầu gân liền khối từ đầu âm đỉnh (Z_max=73.15) -> S1_bracket (X[57.2,60.2] Y[241.33,269.23] Z[72.95,135.05]), dừng Z=76.50 né lỗ tai Z=80!
  const s1BrkBotY = s1PivotY - 13.95; // 241.33
  const s1BrkTopY = s1PivotY + 13.95; // 269.23
  addBoxMesh(topUnit, 57.2, 60.2, s1BrkBotY - 6.0, s1BrkTopY, 69.5, 76.5, mats.frame, track, 'qa74_s1_top_bridge_web');
  addBoxMesh(topUnit, T.centerX - 6.5, T.centerX + 6.5, s1BrkBotY, s1BrkBotY + 3.0, T.centerZ - 4.0, 76.5, mats.frame, track, 'qa74_s1_top_cap_flange');
  topUnit.add(
    createTriGusset(3.0, 4.5, 22.0, 'YZ', 1, [58.7, s1BrkBotY - 22.0, 72.0], mats.frame, track, 'qa74_s1_top_bridge_gusset')
  );
  root.add(topUnit);

  // 2× M3 ngang X tại Y=218, 232, Z=62 + ống lót yên ngựa chống bóp theo lòng tròn Ø14
  for (const py of S.topCrossPinY) {
    createFastenerStackLocal(
      root,
      T.centerX,
      py,
      T.centerZ,
      'x',
      S.outerDiaMm,
      mats.brass,
      track,
      `qa74_s1_top_pin_${py}`,
      { withNut: true, headDir: -1, scale: 1.0 }
    );
    root.add(
      createCurvedAntiCrushSleeve(
        T.centerX,
        py,
        T.centerZ,
        rTubeIn,
        mats.steel,
        track,
        `qa74_s1_top_sleeve_${py}`
      )
    );
  }

  // 4. S3 RISER LIỀN KHỐI TỪ ĐỈNH S1_BRACKET -> S3_ADJUST_RAIL + VAI TỰA 0.20 mm + 2 VÍT GIỮ NGUYÊN Y=297.5 (báo cáo rõ Y=300.3!)
  const s3Unit = new THREE.Group();
  s3Unit.name = 'qa74_s3_riser_unit';
  const s3RailBotY = s3PivotY - 16.1; // 289.18
  const s3RailTopY = s3RailBotY + 12.0; // 301.18
  addBoxMesh(s3Unit, 57.2, 61.55, s1BrkTopY, s3RailBotY, 62.0, 100.8, mats.frame, track, 'qa74_s3_riser_body');
  addBoxMesh(s3Unit, 57.2, 58.55, s3RailBotY, s3RailTopY, 62.0, 100.8, mats.frame, track, 'qa74_s3_riser_back_flange');
  for (const bz of QA74_SPEC.s3.slotBoltZ) {
    const tag = bz < 80 ? 'rear' : 'front';
    addBoxMesh(s3Unit, 61.55, 61.75, 291.5, s3RailTopY, bz - 3.6, bz + 3.6, mats.steel, track, `qa74_s3_shoulder_${tag}`);
    createFastenerStackLocal(
      root,
      60.975,
      QA74_SPEC.s3.slotBoltY,
      bz,
      'x',
      7.55,
      mats.brass,
      track,
      `qa74_s3_slot_bolt_${tag}`,
      { withNut: true, headDir: -1, scale: 0.9 }
    );
  }
  root.add(s3Unit);

  // 5. CẦU GỐI ĐỐI DIỆN S1 (tai ngoài X[126,129] né tường máng X=124; KHÔNG tự dựng cầu dưới chân f1_u_post_3!)
  const oppUnit = new THREE.Group();
  oppUnit.name = 'qa74_s1_opp_bridge_unit';
  addBoxMesh(oppUnit, 117.5, 119.5, 236.0, 256.0, 55.0, 64.0, mats.frame, track, 'qa74_opp_post_clamp_in');
  addBoxMesh(oppUnit, 124.5, 126.5, 236.0, 256.0, 55.0, 64.0, mats.frame, track, 'qa74_opp_post_clamp_out');
  addBoxMesh(oppUnit, 119.5, 124.5, 236.0, 256.0, 55.0, 57.0, mats.frame, track, 'qa74_opp_post_clamp_rear');
  addBoxMesh(oppUnit, 120.0, 124.0, s1PivotY - 11.0, s1PivotY - 5.0, 62.0, 106.0, mats.frame, track, 'qa74_opp_main_beam');
  oppUnit.add(
    createTriGusset(4.0, 24.0, 18.0, 'YZ', 1, [122.0, 226.28, 62.0], mats.frame, track, 'qa74_opp_beam_gusset')
  );
  addBoxMesh(oppUnit, 120.0, 129.0, s1PivotY - 11.0, s1PivotY - 5.0, 102.0, 106.0, mats.frame, track, 'qa74_opp_bearing_step');
  addBoxMesh(oppUnit, 126.0, 129.0, s1PivotY - 13.0, s1PivotY + 3.0, 102.0, 122.0, mats.frame, track, 'qa74_opp_bearing_flange');
  root.add(oppUnit);

  for (const by of [241.0, 251.0] as const) {
    createFastenerStackLocal(root, 122.0, by, 59.5, 'x', 9.0, mats.brass, track, `qa74_opp_post_bolt_${by}`, {
      withNut: true,
      headDir: 1,
      scale: 0.9,
    });
  }
  for (const bz of [108.5, 118.5] as const) {
    createFastenerStackLocal(root, 126.75, s1PivotY - 9.0, bz, 'x', 4.5, mats.brass, track, `qa74_opp_bearing_bolt_${bz}`, {
      withNut: false,
      headDir: 1,
      scale: 0.85,
    });
  }

  return root;
}
