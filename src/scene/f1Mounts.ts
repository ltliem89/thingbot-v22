/**
 * F1 · 9 bóng — Thư viện dựng 9 gá động cơ & servo thực tế (mm).
 * Thông số phần cứng chính xác theo yêu cầu chủ xe (QA7):
 *  - TT vàng 1:90 trục đơn kim loại (M1–M4):
 *      thân 64.50 × 22.4 × 18.8 mm, trục Ø5.4 dẹt 3.7 nhô 9.1 mm,
 *      hai lỗ bắt Ø3 bước 17.3 mm (LỖ XUYÊN HÌNH HỌC THẬT trên nôi ExtrudeGeometry!).
 *      Nôi U nhẹ 3 mm có đai ôm tháo rời, mặt tựa tai, gân tam giác, khe ra dây,
 *      vít + long đen + ổ giữ đai ốc đồng tâm, vùng chừa tua vít và 2 gối bi có chặn dọc.
 *  - MG996R định vị 180° (S1, S4, S5):
 *      phủ tai 54.1 × 19.9 × 43.9 mm (lỗ tai 4×Ø3.2 thật, mặt tựa tai, khe ra dây, đai ốc).
 *  - MG90S định vị (S2, S3):
 *      thân 22.8 × 12.2 × 28.5 mm, phủ tai 32.5 mm, cao cả tay 35.5 mm (lỗ tai thật / rãnh ±3 mm).
 */
import * as THREE from 'three';

export type F1MountId = 'M1' | 'M2' | 'M3' | 'M4' | 'S1' | 'S2' | 'S3' | 'S4' | 'S5';

export interface F1MountMeta {
  id: F1MountId;
  shortLabel: string;
  title: string;
  hardwareSpec: string;
  role: string;
  cameraOffset: [number, number, number];
  defaultFocus: [number, number, number];
}

export const TT90_SPEC = {
  bodyLen: 64.5, // dọc chiều dài thân motor [ĐÃ CHỐT]
  bodyHeight: 22.4, // chiều cao hộp số [ĐÃ CHỐT]
  bodyThick: 18.8, // bề dày hộp số dọc trục ra [ĐÃ CHỐT]
  shaftDia: 5.4,
  shaftFlat: 3.7, // [CHỜ ĐO] chiều dày D-flat
  shaftProtrude: 9.1, // phần nhô ra ngoài mặt hộp số
  holeDia: 3.0, // [ĐÃ CHỐT]
  holePitch: 17.3, // [ĐÃ CHỐT]
  cradleThick: 3.0, // thành nôi 3 mm
  strapThick: 2.5, // đai ôm tháo được
  bearingOD: 12.0,
  bearingW: 5.0,
} as const;

export const MG996R_SPEC = {
  earSpan: 54.1, // phủ hai tai bắt vít [ĐÃ CHỐT]
  bodyLen: 40.7, // [CHỜ ĐO]
  bodyWidth: 19.9, // [ĐÃ CHỐT]
  totalHeight: 43.9, // cả đầu ra trục/tay servo [ĐÃ CHỐT]
  bodyHeight: 38.0, // [CHỜ ĐO]
  earThick: 2.6,
  earHolePitchX: 48.0, // [CHỜ ĐO]
  earHolePitchZ: 10.0, // [CHỜ ĐO]
  earTopOffset: 10.5, // [CHỜ ĐO]
} as const;

export const MG90S_SPEC = {
  bodyLen: 22.8, // [ĐÃ CHỐT]
  bodyWidth: 12.2, // [ĐÃ CHỐT]
  bodyHeight: 28.5, // chỉ thân [ĐÃ CHỐT]
  earSpan: 32.5, // phủ 2 tai [ĐÃ CHỐT]
  totalHeight: 35.5, // cả tay horn [CHỜ ĐO]
  earThick: 2.5,
  earHolePitch: 27.6, // [CHỜ ĐO]
  hornR: 4.5,
} as const;

export const F1_MOUNT_META: Record<F1MountId, F1MountMeta> = {
  M1: {
    id: 'M1',
    shortLabel: 'M1 Bánh T',
    title: 'M1 · Động cơ bánh trái (+X)',
    hardwareSpec: 'TT 1:90 · 64.50×22.4×18.8 · trục Ø5.4/3.7×9.1 · 2×Ø3 bước 17.3',
    role: 'Nôi U 3 mm đai tháo rời, lỗ xuyên thật + đai ốc, khớp nối ngoài, 2 gối bi chặn dọc.',
    cameraOffset: [160, 85, 130],
    defaultFocus: [85, 32.5, -70],
  },
  M2: {
    id: 'M2',
    shortLabel: 'M2 Bánh P',
    title: 'M2 · Động cơ bánh phải (−X)',
    hardwareSpec: 'TT 1:90 · 64.50×22.4×18.8 · trục Ø5.4/3.7×9.1 · 2×Ø3 bước 17.3',
    role: 'Nôi U 3 mm đai tháo rời, lỗ xuyên thật + đai ốc, khớp nối ngoài, 2 gối bi chặn dọc.',
    cameraOffset: [-160, 85, 130],
    defaultFocus: [-85, 32.5, -70],
  },
  M3: {
    id: 'M3',
    shortLabel: 'M3 Nâng/Lăn',
    title: 'M3 · Cụm rulo (16T→40T GT2-290) & thang GT2',
    hardwareSpec: 'TT 1:90 · 64.50×22.4×18.8 · 2×Ø3 bước 17.3 · 2 trụ chống xuống sàn Y=11',
    role: 'Dẫn trục BSLO thang nâng (36T) và qua cặp răng đảo chiều 20:20 kéo đai GT2-290 quay rulo trước.',
    cameraOffset: [145, 95, 145],
    defaultFocus: [-10, 58, 40],
  },
  M4: {
    id: 'M4',
    shortLabel: 'M4 Tời',
    title: 'M4 · Tang tời cột leo (bệ gân cross_mid)',
    hardwareSpec: 'TT 1:90 · 64.50×22.4×18.8 · trụ bệ gân Y=62..89.8 + khóa cóc kép 18T',
    role: 'Giữ khóa leo cơ học (Nước = FAIL), nôi U 3 mm chống xoay tựa phẳng trên cross_mid.',
    cameraOffset: [130, 110, -145],
    defaultFocus: [28, 108, -90],
  },
  S1: {
    id: 'S1',
    shortLabel: 'S1 Máng',
    title: 'S1 · Servo gập máng xả',
    hardwareSpec: 'MG996R · 54.1×19.9×43.9 · 4 lỗ tai xuyên thật · trụ đứng sàn Y=11',
    role: 'Giá U bắt cột đứng xuống deckFrontLeft Y=11 + gối đối diện nối ngang f1_u_post_3.',
    cameraOffset: [-135, 78, 120],
    defaultFocus: [82, 255, 114],
  },
  S2: {
    id: 'S2',
    shortLabel: 'S2 Kẹp cờ',
    title: 'S2 · Servo kẹp cờ (đi theo tay S4)',
    hardwareSpec: 'MG90S · 22.8×12.2×28.5 · tai 32.5 · cao 35.5 · gắn đầu tay S4',
    role: 'Gắn đầu khớp hình bình hành tay cờ S4, luôn đứng thẳng 0° khi S4 vươn 0°..90°.',
    cameraOffset: [-125, 70, 115],
    defaultFocus: [-86, 122, -4],
  },
  S3: {
    id: 'S3',
    shortLabel: 'S3 Chặn kép',
    title: 'S3 · Định lượng 1 servo MG90S (rãnh ±3 mm)',
    hardwareSpec: 'MG90S · 22.8×12.2×28.5 · tai 32.5 · trụ nối xuống giá S1 → sàn Y=11',
    role: 'Rãnh tinh chỉnh ±3 mm trên giá U; truyền tải qua trụ nối đứng xuống đỉnh giá S1.',
    cameraOffset: [-115, 65, 110],
    defaultFocus: [74, 305, 87],
  },
  S4: {
    id: 'S4',
    shortLabel: 'S4 Tay cờ',
    title: 'S4 · Servo nâng tay cờ (trụ rail_right)',
    hardwareSpec: 'MG996R · 54.1×19.9×43.9 · trụ xuống rail_right Y=62 + gối tựa f1_u_post_1',
    role: 'Dẫn tay hình bình hành mang S2, gối đối diện tựa phẳng lên f1_u_post_1 (0 cấn).',
    cameraOffset: [-155, 85, 130],
    defaultFocus: [-88, 258, -10],
  },
  S5: {
    id: 'S5',
    shortLabel: 'S5 Nhả cóc',
    title: 'S5 · Servo nhả cóc an toàn',
    hardwareSpec: 'MG996R · 54.1×19.9×43.9 · tay dầm gân nối ngang f1_u_post_2',
    role: 'Kéo liên kết nhả 2 chốt cóc 18T; mặc định khóa cơ khi mất điện, hở hoàn toàn M4.',
    cameraOffset: [130, 85, -135],
    defaultFocus: [66, 146, -68],
  },
};

export interface MountMaterials {
  yellowTT: THREE.Material;
  alu: THREE.Material;
  steel: THREE.Material;
  frame: THREE.Material;
  brass: THREE.Material;
  bearing: THREE.Material;
  dark: THREE.Material;
  servoBlk: THREE.Material;
  servoBlu: THREE.Material;
  redLock: THREE.Material;
  belt: THREE.Material;
}

export interface TT90MountResult {
  group: THREE.Group;
  shaftOutputLocal: THREE.Vector3;
  couplingMesh: THREE.Mesh;
  disposables: { dispose: () => void }[];
}

/** Đánh dấu hướng bung lắp (explode) và nhóm chi tiết QA7 */
function tagExplode(
  obj: THREE.Object3D,
  role: 'body' | 'bracket' | 'strap' | 'fastener' | 'toolZone',
  dx: number,
  dy: number,
  dz: number
) {
  obj.userData.qa7Role = role;
  obj.userData.qa7BasePos = obj.position.clone();
  obj.userData.qa7ExplodeVec = new THREE.Vector3(dx, dy, dz);
  return obj;
}

/** Tạo tấm phẳng theo mặt YZ (extrude dày theo X) có lỗ tròn / rãnh / hốc cắt xuyên HÌNH HỌC THẬT */
function createPerforatedPlateYZ(
  thickX: number,
  heightY: number,
  spanZ: number,
  opts: {
    roundHoles?: { z: number; y: number; r: number }[];
    rectHoles?: { z: number; y: number; wZ: number; hY: number; r?: number }[];
  },
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T
): THREE.Mesh {
  const hw = spanZ / 2;
  const hh = heightY / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  for (const h of opts.roundHoles ?? []) {
    const p = new THREE.Path();
    p.absarc(h.z, h.y, h.r, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }
  for (const rh of opts.rectHoles ?? []) {
    const x0 = rh.z - rh.wZ / 2;
    const x1 = rh.z + rh.wZ / 2;
    const y0 = rh.y - rh.hY / 2;
    const y1 = rh.y + rh.hY / 2;
    const rr = Math.min(rh.r ?? 1.0, rh.wZ * 0.45, rh.hY * 0.45);
    const p = new THREE.Path();
    p.moveTo(x0 + rr, y0);
    p.lineTo(x1 - rr, y0);
    if (rr > 0) p.quadraticCurveTo(x1, y0, x1, y0 + rr);
    p.lineTo(x1, y1 - rr);
    if (rr > 0) p.quadraticCurveTo(x1, y1, x1 - rr, y1);
    p.lineTo(x0 + rr, y1);
    if (rr > 0) p.quadraticCurveTo(x0, y1, x0, y1 - rr);
    p.lineTo(x0, y0 + rr);
    if (rr > 0) p.quadraticCurveTo(x0, y0, x0 + rr, y0);
    shape.holes.push(p);
  }

  const geo = track(new THREE.ExtrudeGeometry(shape, { depth: thickX, bevelEnabled: false, curveSegments: 10 }));
  geo.translate(0, 0, -thickX / 2);
  // Rotate +Y->+Y, +X->-Z? Use -PI/2 so shape X maps to +Z!
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Tạo vùng chừa tua vít bán trong suốt (ẩn mặc định, bật trong bảng QA7!) */
function createToolClearanceZone(
  lengthMm: number,
  radiusMm: number,
  x: number,
  y: number,
  z: number,
  dirX: number,
  dirY: number,
  name: string,
  track: <T extends { dispose: () => void }>(d: T) => T
): THREE.Mesh {
  const mat = track(
    new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    })
  );
  const geo = track(new THREE.CylinderGeometry(radiusMm, radiusMm * 0.72, lengthMm, 12));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = name;
  mesh.visible = false;
  const dir = new THREE.Vector3(dirX, dirY, 0).normalize();
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  mesh.position.set(x + dir.x * (lengthMm / 2), y + dir.y * (lengthMm / 2), z);
  mesh.userData.qa7Role = 'toolZone';
  return mesh;
}

/** Tạo trục D-flat Ø5.4 dẹt 3.7 nhô 9.1 mm (local +X) */
function createDFlatShaftGeometry(
  dia: number,
  flatAcross: number,
  length: number
): THREE.BufferGeometry {
  const r = dia / 2;
  const flatY = flatAcross - r;
  const shape = new THREE.Shape();
  const halfAng = Math.acos(Math.max(-1, Math.min(1, flatY / r)));
  const start = halfAng;
  const end = Math.PI * 2 - halfAng;
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const a = start + ((end - start) * i) / steps;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(y, x);
    else shape.lineTo(y, x);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Vít M3/M2.5 ĐỒNG TÂM gồm: mũ lục giác + long đen + thân ren + (tùy chọn) ổ giữ đai ốc lục giác đối diện */
function addFastenerStack(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  axis: 'x' | 'y' | 'z',
  len: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T,
  opts?: { withNut?: boolean; headDir?: 1 | -1; scale?: number }
) {
  const sc = opts?.scale ?? 1.0;
  const hd = opts?.headDir ?? 1;
  const grp = new THREE.Group();
  grp.position.set(x, y, z);

  const head = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6 * sc, 2.6 * sc, 2.0 * sc, 6)), mat);
  head.position.y = hd * (len / 2 + 1.0 * sc);
  const washer = new THREE.Mesh(track(new THREE.CylinderGeometry(3.3 * sc, 3.3 * sc, 0.7 * sc, 14)), mat);
  washer.position.y = hd * (len / 2 - 0.1 * sc);
  const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5 * sc, 1.5 * sc, len, 10)), mat);
  grp.add(head, washer, stem);

  if (opts?.withNut) {
    const nutWasher = new THREE.Mesh(track(new THREE.CylinderGeometry(3.3 * sc, 3.3 * sc, 0.7 * sc, 14)), mat);
    nutWasher.position.y = -hd * (len / 2 - 0.1 * sc);
    const nut = new THREE.Mesh(track(new THREE.CylinderGeometry(3.0 * sc, 3.0 * sc, 2.3 * sc, 6)), mat);
    nut.position.y = -hd * (len / 2 + 1.15 * sc);
    grp.add(nutWasher, nut);
  }

  if (axis === 'x') grp.rotation.z = -Math.PI / 2;
  if (axis === 'z') grp.rotation.x = Math.PI / 2;
  parent.add(grp);
  return grp;
}

function addTriGussetX(
  parent: THREE.Object3D,
  thickness: number,
  widthZ: number,
  heightY: number,
  x: number,
  yBase: number,
  zBase: number,
  flipZ: number,
  mat: THREE.Material,
  track: <T extends { dispose: () => void }>(d: T) => T
) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(widthZ * flipZ, 0);
  shape.lineTo(0, heightY);
  shape.closePath();
  const geo = track(new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false }));
  geo.translate(0, 0, -thickness / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, yBase, zBase);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/**
 * Dựng TT vàng 1:90 trục đơn kim loại (64.50×22.4×18.8, trục Ø5.4/3.7×9.1, 2×Ø3 bước 17.3)
 * kèm nôi U nhẹ 3 mm LỖ XUYÊN THẬT, đai ôm tháo rời, gân tam giác, khe ra dây,
 * vít + long đen + đai ốc đồng tâm, vùng chừa tua vít và 2 gối bi có chặn dọc.
 */
export function createTT90MotorWithMount(
  name: string,
  outDirX: 1 | -1,
  mats: MountMaterials,
  opts?: {
    withOuterBearingSpan?: number;
    withInnerBearing?: boolean;
    extraBaseDropY?: number;
    includeBeltFlange?: boolean;
    includeTensioner?: boolean;
    bodyDirZ?: 1 | -1;
    /** Bổ sung 2 trụ chống đứng nối liền đáy nôi xuống đế (vd M3) */
    withBaseStanchions?: boolean;
    /** QA7.1: Đế bậc bắc cầu qua đỉnh dầm biên chassis_rail (Y=62) — KHÔNG xuyên dầm, giữ nguyên tâm trục & ổ bi */
    withSteppedRailBridge?: boolean;
    /** QA7.1: Hướng đưa tua vít bắt 2 vít Ø3 ('outer' mặc định | 'inner' quay về phía mặt nôi tránh dầm/trụ) */
    screwAccessDir?: 'outer' | 'inner';
  }
): TT90MountResult {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const S = TT90_SPEC;
  const g = new THREE.Group();
  g.name = `mount_${name}`;
  const zSign = opts?.bodyDirZ ?? -1;

  const addLocalBox = (
    sx: number,
    sy: number,
    sz: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    partName?: string
  ) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(sx, sy, sz)), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    if (partName) m.name = partName;
    g.add(m);
    return m;
  };

  // 1. Thân TT 1:90 chính xác 64.50 × 22.4 × 18.8 mm
  const bodyCenterZ = zSign * 21.25;
  const gbMesh = addLocalBox(
    S.bodyThick,
    S.bodyHeight,
    S.bodyLen - 22,
    0,
    0,
    bodyCenterZ - zSign * 11,
    mats.yellowTT,
    `${name}_gearbox_body`
  );
  tagExplode(gbMesh, 'body', 0, 22, 0);
  const dcBody = addLocalBox(
    S.bodyThick - 1.0,
    S.bodyHeight - 2.0,
    22,
    0,
    0,
    bodyCenterZ + zSign * ((S.bodyLen - 22) / 2),
    mats.steel,
    `${name}_dc_can`
  );
  tagExplode(dcBody, 'body', 0, 22, 0);

  // 2 tai đúc sẵn & 2 lỗ bắt Ø3 bước 17.3 mm + vít + long đen + đai ốc khóa đồng tâm
  const holeZ = zSign * 18.5;
  const ct = S.cradleThick;
  const cradleBackX = -outDirX * (S.bodyThick / 2 + ct / 2);
  const screwHeadDir: 1 | -1 = opts?.screwAccessDir === 'inner' ? (-outDirX as 1 | -1) : outDirX;
  for (const dy of [-S.holePitch / 2, S.holePitch / 2]) {
    const holeBoss = new THREE.Mesh(
      track(new THREE.CylinderGeometry(2.8, 2.8, S.bodyThick + 0.6, 14)),
      mats.yellowTT
    );
    holeBoss.rotation.z = Math.PI / 2;
    holeBoss.position.set(0, dy, holeZ);
    tagExplode(holeBoss, 'body', 0, 22, 0);
    g.add(holeBoss);
    const fStack = addFastenerStack(
      g,
      0,
      dy,
      holeZ,
      'x',
      S.bodyThick + ct * 2 + 2.0,
      mats.brass,
      track,
      { withNut: true, headDir: screwHeadDir }
    );
    tagExplode(fStack, 'fastener', screwHeadDir * 16, 0, 0);
  }
  // Nút chốt chống xoay phía trước hộp số
  const antiRotBoss = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.2, 2.2, 4.0, 12)),
    mats.dark
  );
  antiRotBoss.rotation.z = Math.PI / 2;
  antiRotBoss.position.set(-outDirX * (S.bodyThick / 2 + 1.5), 0, zSign * 29.5);
  tagExplode(antiRotBoss, 'body', 0, 22, 0);
  g.add(antiRotBoss);

  // Trục kim loại Ø5.4 dẹt 3.7 nhô 9.1 mm từ mặt hộp số
  const shaftGeo = track(createDFlatShaftGeometry(S.shaftDia, S.shaftFlat, S.shaftProtrude));
  const shaft = new THREE.Mesh(shaftGeo, mats.steel);
  shaft.name = `${name}_dflat_shaft`;
  if (outDirX === 1) shaft.position.set(S.bodyThick / 2, 0, 0);
  else {
    shaft.rotation.y = Math.PI;
    shaft.position.set(-S.bodyThick / 2, 0, 0);
  }
  tagExplode(shaft, 'body', 0, 22, 0);
  g.add(shaft);

  // 2. Nôi U nhẹ 3.0 mm LỖ XUYÊN THẬT (2×Ø3.2 bước 17.3 + khe ra dây 7×8 mm + hốc giảm nhẹ!)
  const cradlePlate = createPerforatedPlateYZ(
    ct,
    S.bodyHeight + 6,
    S.bodyLen + 4,
    {
      roundHoles: [
        { z: holeZ - bodyCenterZ, y: -S.holePitch / 2, r: 1.6 },
        { z: holeZ - bodyCenterZ, y: S.holePitch / 2, r: 1.6 },
      ],
      rectHoles: [
        // Khe ra dây đuôi motor
        { z: zSign * 26.0, y: 0, wZ: 7.0, hY: 10.0, r: 2.0 },
        // Hốc giảm nhẹ mặt bên không cắt lỗ bắt
        { z: -zSign * 14.0, y: 0, wZ: 12.0, hY: 12.0, r: 2.5 },
      ],
    },
    mats.alu,
    track
  );
  cradlePlate.position.set(cradleBackX, 0, bodyCenterZ);
  cradlePlate.name = `${name}_cradle_plate`;
  tagExplode(cradlePlate, 'bracket', -outDirX * 14, 0, 0);
  g.add(cradlePlate);

  // Đáy nôi & gờ chặn đầu/đuôi chống trượt & chống xoay
  tagExplode(
    addLocalBox(S.bodyThick + ct, ct, S.bodyLen + 4, -outDirX * (ct / 2), -(S.bodyHeight / 2 + ct / 2), bodyCenterZ, mats.alu, `${name}_cradle_floor`),
    'bracket',
    -outDirX * 14,
    0,
    0
  );
  tagExplode(
    addLocalBox(S.bodyThick + ct, 12, ct, -outDirX * (ct / 2), -S.bodyHeight / 2 + 6, bodyCenterZ - zSign * (S.bodyLen / 2 + ct / 2), mats.frame, `${name}_stop_front`),
    'bracket',
    -outDirX * 14,
    0,
    0
  );
  tagExplode(
    addLocalBox(S.bodyThick + ct, 12, ct, -outDirX * (ct / 2), -S.bodyHeight / 2 + 6, bodyCenterZ + zSign * (S.bodyLen / 2 + ct / 2), mats.frame, `${name}_stop_rear`),
    'bracket',
    -outDirX * 14,
    0,
    0
  );

  // 3. Đai ôm tháo rời (removable clamp strap) + 2 vít có long đen
  const strapX = outDirX * (S.bodyThick / 2 + S.strapThick / 2);
  const strapTopY = S.bodyHeight / 2 + S.strapThick / 2;
  const strapZ = zSign * 34;
  tagExplode(
    addLocalBox(S.strapThick, S.bodyHeight + 2, 14, strapX, 0, strapZ, mats.frame, `${name}_clamp_strap_side`),
    'strap',
    outDirX * 18,
    28,
    0
  );
  tagExplode(
    addLocalBox(S.bodyThick + ct + S.strapThick, S.strapThick, 14, 0, strapTopY, strapZ, mats.frame, `${name}_clamp_strap_top`),
    'strap',
    0,
    38,
    0
  );
  tagExplode(
    addFastenerStack(g, -outDirX * 1.5, strapTopY + 0.5, strapZ, 'y', 5.5, mats.brass, track, { withNut: false, headDir: 1 }),
    'fastener',
    0,
    46,
    0
  );
  tagExplode(
    addFastenerStack(g, strapX + outDirX * 0.6, 0, strapZ, 'x', 5.5, mats.brass, track, { withNut: false, headDir: outDirX }),
    'fastener',
    outDirX * 26,
    28,
    0
  );

  // Vùng chừa tua vít QA7 (ẩn mặc định; đi theo hướng đầu vít screwHeadDir để tiếp cận đủ vít!)
  g.add(createToolClearanceZone(28, 3.6, 0, strapTopY + 3, strapZ, 0, 1, `${name}_tool_zone_top`, track));
  const sideToolStartX =
    screwHeadDir === outDirX
      ? outDirX * (S.bodyThick / 2 + 4)
      : screwHeadDir * (S.bodyThick / 2 + ct + 1.5);
  g.add(createToolClearanceZone(28, 3.6, sideToolStartX, S.holePitch / 2, holeZ, screwHeadDir, 0, `${name}_tool_zone_side`, track));

  // Gân tam giác tăng cứng dưới nôi
  addTriGussetX(g, 3.0, 18, 16, cradleBackX, -(S.bodyHeight / 2 + ct), bodyCenterZ - zSign * 18, zSign, mats.alu, track);
  addTriGussetX(g, 3.0, 18, 16, cradleBackX, -(S.bodyHeight / 2 + ct), bodyCenterZ + zSign * 18, -zSign, mats.alu, track);

  // 4. Khớp nối kẹp tháo được (Ø5.4/3.7 -> Ø5.00)
  const couplerLen = 14.0;
  const couplingX = outDirX * (S.bodyThick / 2 + S.shaftProtrude + 1.5);
  const couplingGeo = track(new THREE.CylinderGeometry(5.7, 5.7, couplerLen, 20));
  couplingGeo.rotateZ(Math.PI / 2);
  const couplingMesh = new THREE.Mesh(couplingGeo, mats.brass);
  couplingMesh.name = `${name}_coupling`;
  couplingMesh.position.set(couplingX, 0, 0);
  g.add(couplingMesh);
  addLocalBox(couplerLen + 0.4, 1.0, 12.2, couplingX, 0, 0, mats.dark, `${name}_coupler_split_slot`);
  const lockRing = new THREE.Mesh(track(new THREE.CylinderGeometry(6.3, 6.3, 2.2, 18)), mats.redLock);
  lockRing.rotation.z = Math.PI / 2;
  lockRing.position.set(couplingX + outDirX * (couplerLen / 2 - 1.2), 0, 0);
  lockRing.name = `${name}_coupler_lock_ring`;
  g.add(lockRing);
  addFastenerStack(g, couplingX - outDirX * 3.8, 4.8, 0, 'y', 4.6, mats.dark, track, { scale: 0.9 });
  addFastenerStack(g, couplingX + outDirX * 3.8, 4.8, 0, 'y', 4.6, mats.dark, track, { scale: 0.9 });

  const innerBrgX = outDirX * (S.bodyThick / 2 + S.shaftProtrude + 12.5);
  const outerSpan = opts?.withOuterBearingSpan ?? 26;
  const outerBrgX = outDirX * (S.bodyThick / 2 + S.shaftProtrude + outerSpan);
  const hasInner = opts?.withInnerBearing !== false;
  const compactBearingSpan = hasInner && Math.abs(outerBrgX - innerBrgX) < 11.5;

  const addAxialBearingBlock = (bx: number, tag: 'inner' | 'outer') => {
    const housing = addLocalBox(6.0, 22.0, 20.0, bx, 0, 0, mats.frame, `${name}_bearing_${tag}`);
    housing.name = `${name}_bearing_${tag}`;
    const race = new THREE.Mesh(
      track(new THREE.CylinderGeometry(S.bearingOD / 2, S.bearingOD / 2, S.bearingW + 1.4, 20)),
      mats.bearing
    );
    race.rotation.z = Math.PI / 2;
    race.position.set(bx, 0, 0);
    race.name = `${name}_bearing_${tag}_race`;
    g.add(race);
    const sides: (-1 | 1)[] = compactBearingSpan
      ? tag === 'outer'
        ? [outDirX] // chỉ giữ vòng chặn ngoài cùng (hở hub bánh +1.5 mm); mặt trong tựa ống đệm giữa 2 ổ!
        : [] // ổ trong tựa khớp nối (hở +1.1 mm) và tựa ống đệm giữa 2 ổ (0.00 mm)
      : [-1, 1];
    for (const side of sides) {
      const collar = new THREE.Mesh(track(new THREE.CylinderGeometry(5.0, 5.0, 2.2, 16)), mats.redLock);
      collar.rotation.z = Math.PI / 2;
      collar.position.set(bx + side * 4.4, 0, 0);
      collar.name = `${name}_bearing_${tag}_collar_${side === outDirX ? 'out' : 'in'}`;
      g.add(collar);
    }
    const b0 = addFastenerStack(g, bx, -11.0, 7.0, 'y', 6.0, mats.brass, track, { withNut: true, headDir: 1, scale: 0.85 });
    b0.name = `${name}_bearing_${tag}_bolt_front`;
    const b1 = addFastenerStack(g, bx, -11.0, -7.0, 'y', 6.0, mats.brass, track, { withNut: true, headDir: 1, scale: 0.85 });
    b1.name = `${name}_bearing_${tag}_bolt_rear`;
  };

  if (hasInner) addAxialBearingBlock(innerBrgX, 'inner');
  addAxialBearingBlock(outerBrgX, 'outer');
  if (compactBearingSpan) {
    // Ống đệm định vị giữa mặt ngoài ổ trong và mặt trong ổ ngoài (khít 0.00 mm, không chồng vòng chặn)
    const spacerLen = Math.max(0.5, Math.abs(outerBrgX - innerBrgX) - 6.0);
    const spacer = new THREE.Mesh(
      track(new THREE.CylinderGeometry(4.6, 4.6, spacerLen, 16)),
      mats.redLock
    );
    spacer.rotation.z = Math.PI / 2;
    spacer.position.set((innerBrgX + outerBrgX) / 2, 0, 0);
    spacer.name = `${name}_bearing_spacer`;
    g.add(spacer);
  }

  const extStart = couplingX + outDirX * 1.0;
  const extEnd = outerBrgX + outDirX * 10.5;
  const extLen = Math.abs(extEnd - extStart);
  const extShaft = new THREE.Mesh(track(new THREE.CylinderGeometry(2.5, 2.5, extLen, 16)), mats.steel);
  extShaft.rotation.z = Math.PI / 2;
  extShaft.position.set((extStart + extEnd) / 2, 0, 0);
  extShaft.name = `${name}_ext_shaft_5mm`;
  g.add(extShaft);

  // Nẹp liên kết nôi motor với 2 gối bi: đế bậc bắc cầu qua đỉnh dầm biên (QA7.1) HOẶC đế phẳng (vd M3)
  if ((opts?.extraBaseDropY ?? 0) > 0) {
    const drop = opts!.extraBaseDropY!;
    const baseY = -(S.bodyHeight / 2 + ct / 2 + drop);
    if (opts?.withSteppedRailBridge) {
      // M1/M2 tại world X=±62: dầm biên chassis_rail nằm tại local outDirX * [18.0, 22.0], top Y = +29.5 (world Y=62.0)
      const railIn = 18.0;
      const railOut = 22.0;
      const gap = 0.5;
      const inMin = -14.9;
      const inMax = railIn - gap; // 17.5 -> world ±79.5 (+0.5 mm clear rail!)
      addLocalBox(
        inMax - inMin,
        ct,
        S.bodyLen + 6,
        outDirX * ((inMin + inMax) / 2),
        baseY,
        bodyCenterZ - zSign * 12,
        mats.frame,
        `${name}_base_plate`
      );
      const outMin = railOut + gap; // 22.5 -> world ±84.5 (+0.5 mm clear rail!)
      const outMax = Math.abs(outerBrgX) + 4.0; // theo outerBrgX thực (với span=22: ±106.5 -> hở hub 109.5 đúng +3.0 mm!)
      const outerPlateY = -12.5; // Y[-14.0, -11.0] -> world Y[18.5, 21.5] đỡ ngay dưới đáy 2 gối bi (Y=21.5)!
      addLocalBox(
        outMax - outMin,
        ct,
        38.0,
        outDirX * ((outMin + outMax) / 2),
        outerPlateY,
        zSign * 5.0, // world Z[-84, -46]
        mats.frame,
        `${name}_base_plate_outer`
      );
      // Cầu yên ngựa bắc QUA ĐỈNH dầm biên Y=62.0 tại local Z=+18 (world Z[-57, -47], né M4 riser Z[-77,-67] +10 mm & S4 Z[-38,-18] +9 mm!)
      const saddleZ = zSign * 18.0;
      const saddleW = 10.0;
      const railTopLocalY = 29.5; // world Y=62.0
      const capH = 3.5;
      const legThick = 3.5;
      const legInX = outDirX * (railIn - gap - legThick / 2); // ±15.75 (mặt ngoài ±17.5, hở dầm +0.5 mm)
      const legOutX = outDirX * (railOut + gap + legThick / 2); // ±24.25 (mặt trong ±22.5, hở dầm +0.5 mm)
      const baseTopY = baseY + ct / 2; // -18.5
      const outTopY = outerPlateY + ct / 2; // -11.0
      // Nắp cầu ngồi phẳng lên mặt trên dầm Y=62.0
      addLocalBox(
        12.0,
        capH,
        saddleW,
        outDirX * ((railIn + railOut) / 2),
        railTopLocalY + capH / 2,
        saddleZ,
        mats.alu,
        `${name}_rail_saddle_top`
      );
      // Chân trong (đế trong -> đỉnh cầu)
      addLocalBox(
        legThick,
        railTopLocalY - baseTopY,
        saddleW,
        legInX,
        (baseTopY + railTopLocalY) / 2,
        saddleZ,
        mats.alu,
        `${name}_rail_saddle_leg_in`
      );
      // Chân ngoài (đế gối bi ngoài -> đỉnh cầu)
      addLocalBox(
        legThick,
        railTopLocalY - outTopY,
        saddleW,
        legOutX,
        (outTopY + railTopLocalY) / 2,
        saddleZ,
        mats.alu,
        `${name}_rail_saddle_leg_out`
      );
      // 2 gân tam giác gia cường chân trong/ngoài + 2 vít M3 siết đỉnh cầu xuống dầm biên
      addTriGussetX(g, 3.0, 12, 16, legInX - outDirX * 1.5, baseTopY, saddleZ - zSign * 4, -zSign, mats.alu, track);
      addTriGussetX(g, 3.0, 12, 16, legOutX + outDirX * 1.5, outTopY, saddleZ - zSign * 4, -zSign, mats.alu, track);
      addFastenerStack(g, outDirX * 20.0, railTopLocalY + capH + 0.3, saddleZ - 2.8, 'y', 7.0, mats.brass, track, { withNut: false, headDir: 1, scale: 0.85 });
      addFastenerStack(g, outDirX * 20.0, railTopLocalY + capH + 0.3, saddleZ + 2.8, 'y', 7.0, mats.brass, track, { withNut: false, headDir: 1, scale: 0.85 });
    } else {
      addLocalBox(
        Math.abs(outerBrgX - cradleBackX) + 8,
        ct,
        S.bodyLen + 6,
        (outerBrgX + cradleBackX) / 2,
        baseY,
        bodyCenterZ - zSign * 12,
        mats.frame,
        `${name}_base_plate`
      );
    }
    if (opts?.withBaseStanchions) {
      const topBaseY = baseY + ct / 2;
      const botFloorY = -(S.bodyHeight / 2 + ct);
      const stH = botFloorY - topBaseY;
      if (stH > 1.0) {
        for (const sz of [bodyCenterZ - 14, bodyCenterZ + 14]) {
          addLocalBox(6.0, stH, 10.0, cradleBackX, (topBaseY + botFloorY) / 2, sz, mats.alu, `${name}_base_stanchion`);
        }
        addTriGussetX(g, 3.0, 14, stH * 0.85, cradleBackX - outDirX * 4.5, topBaseY, bodyCenterZ - 14, 1, mats.alu, track);
      }
    }
  }

  if (opts?.includeBeltFlange) {
    for (const fx of [innerBrgX + outDirX * 5.8, innerBrgX + outDirX * 12.6]) {
      const flange = new THREE.Mesh(track(new THREE.CylinderGeometry(14.5, 14.5, 1.4, 24)), mats.alu);
      flange.rotation.z = Math.PI / 2;
      flange.position.set(fx, 0, 0);
      flange.name = `${name}_belt_flange`;
      g.add(flange);
    }
  }
  if (opts?.includeTensioner) {
    const tSlot = addLocalBox(4.0, 12.0, 26.0, innerBrgX + outDirX * 9.0, 14, 14, mats.alu, `${name}_tensioner_plate`);
    tSlot.name = `${name}_tensioner_plate`;
    const idler = new THREE.Mesh(track(new THREE.CylinderGeometry(7.0, 7.0, 7.0, 18)), mats.brass);
    idler.rotation.z = Math.PI / 2;
    idler.position.set(innerBrgX + outDirX * 9.0, 14, 21);
    idler.name = `${name}_tensioner_idler`;
    g.add(idler);
    addFastenerStack(g, innerBrgX + outDirX * 11.2, 14, 8, 'x', 7.0, mats.redLock, track, { withNut: true, headDir: outDirX, scale: 0.9 });
  }

  return {
    group: g,
    shaftOutputLocal: new THREE.Vector3(couplingX, 0, 0),
    couplingMesh,
    disposables,
  };
}

/**
 * Dựng servo MG996R (phủ tai 54.1 × 19.9 × 43.9 mm) bắt vít 4 lỗ xuyên thật trên giá chữ U có gân tam giác,
 * long đen + ổ giữ đai ốc đồng tâm, khe ra dây và vùng chừa tua vít.
 */
export function createMG996RWithMount(
  name: string,
  outDirX: 1 | -1,
  mats: MountMaterials,
  opts?: { withOppositeSupport?: boolean; oppositeSupportOffsetX?: number; earAccessDir?: 'front' | 'back' }
): { group: THREE.Group; disposables: { dispose: () => void }[] } {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const S = MG996R_SPEC;
  const g = new THREE.Group();
  g.name = `mount_${name}`;

  const addLocalBox = (
    sx: number,
    sy: number,
    sz: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    partName?: string
  ) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(sx, sy, sz)), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    if (partName) m.name = partName;
    g.add(m);
    return m;
  };

  // Trục output lệch về 1 đầu hộp (offset Z = +10 mm [CHỜ ĐO])
  const bodyCenterZ = -10;
  const bodyCenterX = -outDirX * (S.bodyHeight / 2);
  tagExplode(addLocalBox(S.bodyHeight, S.bodyWidth, S.bodyLen, bodyCenterX, 0, bodyCenterZ, mats.servoBlk, `${name}_body`), 'body', outDirX * 18, 0, 0);

  // Hai tai bắt vít phủ 54.1 mm theo Z
  const earX = -outDirX * S.earTopOffset;
  tagExplode(addLocalBox(S.earThick, S.bodyWidth, S.earSpan, earX, 0, bodyCenterZ, mats.servoBlk, `${name}_ears`), 'body', outDirX * 18, 0, 0);

  // 4 vít M3 xuyên tai + long đen + ổ giữ đai ốc đồng tâm (đảo hướng đầu vít khi earAccessDir === 'back' để chừa tua vít!)
  const earHeadDir: 1 | -1 = opts?.earAccessDir === 'back' ? (-outDirX as 1 | -1) : outDirX;
  for (const ez of [bodyCenterZ - S.earHolePitchX / 2, bodyCenterZ + S.earHolePitchX / 2]) {
    for (const ey of [-S.earHolePitchZ / 2, S.earHolePitchZ / 2]) {
      const f = addFastenerStack(g, earX - outDirX * 0.5, ey, ez, 'x', 9.0, mats.brass, track, {
        withNut: true,
        headDir: earHeadDir,
        scale: 0.9,
      });
      tagExplode(f, 'fastener', earHeadDir * 30, 0, 0);
    }
  }

  // Cổ & tay servo (tổng cao 43.9 mm)
  const hornLen = S.totalHeight - S.bodyHeight; // 5.9 mm
  const horn = new THREE.Mesh(track(new THREE.CylinderGeometry(8.5, 8.5, hornLen, 20)), mats.alu);
  horn.rotation.z = Math.PI / 2;
  horn.position.set(outDirX * (hornLen / 2), 0, 0);
  horn.name = `${name}_horn`;
  tagExplode(horn, 'strap', outDirX * 36, 0, 0);
  g.add(horn);

  // Giá chữ U chịu lực LỖ XUYÊN THẬT (4×Ø3.2 tai + hốc lọt thân 41.5×20.5 + khe ra dây đuôi!)
  const brkX = earX - outDirX * (S.earThick / 2 + 1.5);
  const brkPlate = createPerforatedPlateYZ(
    3.0,
    S.bodyWidth + 8,
    S.earSpan + 8,
    {
      roundHoles: [
        { z: -S.earHolePitchX / 2, y: -S.earHolePitchZ / 2, r: 1.6 },
        { z: -S.earHolePitchX / 2, y: S.earHolePitchZ / 2, r: 1.6 },
        { z: S.earHolePitchX / 2, y: -S.earHolePitchZ / 2, r: 1.6 },
        { z: S.earHolePitchX / 2, y: S.earHolePitchZ / 2, r: 1.6 },
      ],
      rectHoles: [{ z: 0, y: 0, wZ: 38.0, hY: 16.5, r: 1.5 }],
    },
    mats.alu,
    track
  );
  brkPlate.position.set(brkX, 0, bodyCenterZ);
  brkPlate.name = `${name}_bracket`;
  tagExplode(brkPlate, 'bracket', -outDirX * 12, 0, 0);
  g.add(brkPlate);

  // Khe luồn dây 6.5 mm cạnh đuôi + 2 gân tam giác trên/dưới
  addTriGussetX(g, 3.0, 20, 14, brkX, -(S.bodyWidth / 2 + 4), bodyCenterZ + 18, -1, mats.alu, track);
  addTriGussetX(g, 3.0, 20, 14, brkX, -(S.bodyWidth / 2 + 4), bodyCenterZ - 18, 1, mats.alu, track);

  // Vùng chừa tua vít QA7 (ẩn mặc định; đi theo hướng đầu vít earHeadDir!)
  const earToolStartX = earHeadDir === outDirX ? earX + outDirX * 3.5 : brkX - outDirX * 1.8;
  g.add(createToolClearanceZone(28, 3.8, earToolStartX, 0, bodyCenterZ - S.earHolePitchX / 2, earHeadDir, 0, `${name}_tool_zone_rear`, track));
  g.add(createToolClearanceZone(28, 3.8, earToolStartX, 0, bodyCenterZ + S.earHolePitchX / 2, earHeadDir, 0, `${name}_tool_zone_front`, track));

  // Tùy chọn trục đỡ bi đối diện (dành cho S4 tay cờ)
  if (opts?.withOppositeSupport) {
    const oppX = opts.oppositeSupportOffsetX ?? -outDirX * (S.bodyHeight + 8);
    addLocalBox(4.0, 24.0, 22.0, oppX, 0, 0, mats.frame, `${name}_support_post`);
    const brg = new THREE.Mesh(track(new THREE.CylinderGeometry(6.5, 6.5, 5.0, 18)), mats.bearing);
    brg.rotation.z = Math.PI / 2;
    brg.position.set(oppX, 0, 0);
    brg.name = `${name}_support_bearing`;
    g.add(brg);
  }

  return { group: g, disposables };
}

/**
 * Dựng servo MG90S (thân 22.8×12.2×28.5, phủ tai 32.5, cao cả tay 35.5 mm) bắt vít 2 tai
 * với lỗ xuyên/rãnh ±3 mm thật, long đen + đai ốc đồng tâm, khe ra dây và vùng chừa tua vít.
 */
export function createMG90SWithMount(
  name: string,
  outDirX: 1 | -1,
  mats: MountMaterials,
  opts?: { adjustableSlots?: boolean }
): { group: THREE.Group; disposables: { dispose: () => void }[] } {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };
  const S = MG90S_SPEC;
  const g = new THREE.Group();
  g.name = `mount_${name}`;

  const addLocalBox = (
    sx: number,
    sy: number,
    sz: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    partName?: string
  ) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(sx, sy, sz)), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    if (partName) m.name = partName;
    g.add(m);
    return m;
  };

  // Trục output lệch về đầu +Z theo chuẩn MG90S [CHỜ ĐO]
  const bodyCenterZ = -5.6;
  const bodyCenterX = -outDirX * (S.bodyHeight / 2);
  tagExplode(addLocalBox(S.bodyHeight, S.bodyWidth, S.bodyLen, bodyCenterX, 0, bodyCenterZ, mats.servoBlu, `${name}_body`), 'body', outDirX * 14, 0, 0);

  // Hai tai bắt vít phủ 32.5 mm
  const earX = -outDirX * 8.0;
  tagExplode(addLocalBox(S.earThick, S.bodyWidth, S.earSpan, earX, 0, bodyCenterZ, mats.servoBlu, `${name}_ears`), 'body', outDirX * 14, 0, 0);

  // 2 vít M2.5 đồng tâm + long đen + đai ốc khóa
  for (const ez of [bodyCenterZ - S.earHolePitch / 2, bodyCenterZ + S.earHolePitch / 2]) {
    const f = addFastenerStack(g, earX - outDirX * 0.4, 0, ez, 'x', 7.5, mats.brass, track, {
      withNut: true,
      headDir: outDirX,
      scale: 0.78,
    });
    tagExplode(f, 'fastener', outDirX * 24, 0, 0);
  }

  // Tay horn nhô đến tổng chiều cao 35.5 mm
  const hornH = S.totalHeight - S.bodyHeight; // 7.0 mm
  const hornBoss = new THREE.Mesh(track(new THREE.CylinderGeometry(S.hornR, S.hornR, hornH, 16)), mats.alu);
  hornBoss.rotation.z = Math.PI / 2;
  hornBoss.position.set(outDirX * (hornH / 2), 0, 0);
  hornBoss.name = `${name}_horn`;
  tagExplode(hornBoss, 'strap', outDirX * 28, 0, 0);
  g.add(hornBoss);

  // Giá chữ L bắt tai LỖ/RÃNH XUYÊN HÌNH HỌC THẬT + hốc thân + khe ra dây!
  const brkX = earX - outDirX * (S.earThick / 2 + 1.5);
  const brkSpanZ = opts?.adjustableSlots ? S.earSpan + 14 : S.earSpan + 6;
  const brkPlate = createPerforatedPlateYZ(
    3.0,
    S.bodyWidth + 6,
    brkSpanZ,
    opts?.adjustableSlots
      ? {
          rectHoles: [
            { z: -S.earHolePitch / 2, y: 0, wZ: 8.0, hY: 3.0, r: 1.4 },
            { z: S.earHolePitch / 2, y: 0, wZ: 8.0, hY: 3.0, r: 1.4 },
            { z: 0, y: 0, wZ: 18.0, hY: 9.8, r: 1.2 },
          ],
        }
      : {
          roundHoles: [
            { z: -S.earHolePitch / 2, y: 0, r: 1.35 },
            { z: S.earHolePitch / 2, y: 0, r: 1.35 },
          ],
          rectHoles: [{ z: 0, y: 0, wZ: 18.0, hY: 9.8, r: 1.2 }],
        },
    mats.alu,
    track
  );
  brkPlate.position.set(brkX, 0, bodyCenterZ);
  brkPlate.name = `${name}_bracket`;
  tagExplode(brkPlate, 'bracket', -outDirX * 10, 0, 0);
  g.add(brkPlate);

  if (opts?.adjustableSlots) {
    // Gá kẹp chữ U có 2 rãnh đứng điều chỉnh chiều cao ±3 mm THẬT
    const rail = createPerforatedPlateYZ(
      3.0,
      12.0,
      brkSpanZ + 4,
      {
        rectHoles: [
          { z: -14, y: 0, wZ: 3.0, hY: 7.5, r: 1.2 },
          { z: 14, y: 0, wZ: 3.0, hY: 7.5, r: 1.2 },
        ],
      },
      mats.frame,
      track
    );
    rail.position.set(brkX - outDirX * 3.2, -(S.bodyWidth / 2 + 4), bodyCenterZ);
    rail.name = `${name}_adjust_rail`;
    tagExplode(rail, 'bracket', -outDirX * 10, -8, 0);
    g.add(rail);
  }

  addTriGussetX(g, 2.5, 14, 10, brkX, -(S.bodyWidth / 2 + 3), bodyCenterZ + 12, -1, mats.alu, track);
  addTriGussetX(g, 2.5, 14, 10, brkX, -(S.bodyWidth / 2 + 3), bodyCenterZ - 12, 1, mats.alu, track);

  g.add(createToolClearanceZone(24, 3.0, earX + outDirX * 3.0, 0, bodyCenterZ - S.earHolePitch / 2, outDirX, 0, `${name}_tool_zone_rear`, track));
  g.add(createToolClearanceZone(24, 3.0, earX + outDirX * 3.0, 0, bodyCenterZ + S.earHolePitch / 2, outDirX, 0, `${name}_tool_zone_front`, track));

  return { group: g, disposables };
}
