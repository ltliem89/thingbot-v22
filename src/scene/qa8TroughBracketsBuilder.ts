/**
 * Dựng hình học 3D QA8: 4 pát tháo độc lập P1–P4 đỡ máng chứa 9 bóng cố định trên toàn xe QA7.7.
 * - Mỗi pát có yên ôm đáy cong/dốc dọc máng 14 mm (s0±7), dày 2.5 mm, mặt tựa trùng khớp 0 khe.
 * - Tai ngoài liền vách có 2 lỗ xuyên Ø2.4 thật (tâm cách 8.0, mép ≥3.0 mm) bắt M2 + đai ốc,
 *   tuyệt đối KHÔNG xuyên lòng bóng 44 mm.
 * - Gân tam giác dày 3.0 mm.
 * - P1 (s=40): cầu PETG lệch sau Z[-21,-14.5] Y[47.2,61.8] nhịp X[-80,-40] né đai f1_belt_right & puly & M2_cradle_plate.
 * - P2 (s=155): ống nhôm mua QM-Ø10×1 tại (40.75,-72) + 2 đầu âm Ø10.3 sâu 24 chống xoay + đế ôm cross_mid (báo thật các cấn).
 * - P3 (s=190): cầu PETG chuẩn 6.5×16 X[84,102.5] Z[-84.91,-78.41] + cổ tay đòn trên vươn theo pháp tuyến vào đáy cong s=190.
 * - P4 (s=340): khóa vòng trên Y[256.5,261.38] vào trụ f1_u_post_3 (đã có cầu QA7.6/7.7), tránh ngàm gối Y[236,256].
 * - Nhãn 3D Sprite rõ nét: P1, P2, P3, P4, S4 tay cờ, S1 máng xả.
 */
import * as THREE from 'three';
import { evalUTrackForVariant } from '../domain/f1FullKinematics';
import { F1_SPEC } from '../domain/f1Kinematics';
import { QA8_SADDLE_SPEC, QA8_SPEC } from '../domain/qa8TroughBrackets';

export interface Qa8Materials {
  alu: THREE.Material;
  frame: THREE.Material;
  steel: THREE.Material;
  brass: THREE.Material;
  dark: THREE.Material;
}

type TrackFn = <T extends { dispose: () => void }>(d: T) => T;

function tag(obj: THREE.Object3D, role: 'printed' | 'tube' | 'fastener' | 'label', bracket: string) {
  obj.userData.qa8Role = role;
  obj.userData.qa8Bracket = bracket;
  return obj;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  track: TrackFn,
  name: string,
  role: 'printed' | 'tube' | 'fastener',
  bracket: string
) {
  const m = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, d)), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  m.name = name;
  tag(m, role, bracket);
  parent.add(m);
  return m;
}

/** Tấm có lỗ tròn xuyên thật (ExtrudeGeometry) theo trục Z cục bộ */
function createPerforatedPlate(
  width: number,
  height: number,
  depth: number,
  holes: { x: number; y: number; r: number }[],
  mat: THREE.Material,
  track: TrackFn,
  name: string,
  bracket: string
) {
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();
  for (const h of holes) {
    const p = new THREE.Path();
    p.absarc(h.x, h.y, h.r, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }
  const geo = track(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 }));
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  m.name = name;
  tag(m, 'printed', bracket);
  return m;
}

/** Cầu nối giữa hai điểm 3D (hộp nghiêng theo pháp tuyến thật, KHÔNG bù Y giả!) */
function addOrientedBeam(
  parent: THREE.Object3D,
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  width: number,
  thick: number,
  mat: THREE.Material,
  track: TrackFn,
  name: string,
  bracket: string,
  role: 'printed' | 'tube' = 'printed'
) {
  const dir = p1.clone().sub(p0);
  const len = Math.max(0.1, dir.length());
  const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(width, len, thick)), mat);
  mesh.position.copy(p0).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  tag(mesh, role, bracket);
  parent.add(mesh);
  return mesh;
}

/** Gân tam giác thật (ExtrudeGeometry) trong mặt phẳng XY địa phương rồi xoay về world */
function addTriGusset(
  parent: THREE.Object3D,
  a: [number, number],
  b: [number, number],
  c: [number, number],
  thick: number,
  mat: THREE.Material,
  track: TrackFn,
  name: string,
  bracket: string
) {
  const s = new THREE.Shape();
  s.moveTo(a[0], a[1]);
  s.lineTo(b[0], b[1]);
  s.lineTo(c[0], c[1]);
  s.closePath();
  const geo = track(new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false }));
  geo.translate(0, 0, -thick / 2);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  m.name = name;
  tag(m, 'printed', bracket);
  parent.add(m);
  return m;
}

/** Bộ bulông + đai ốc + long đen (không xâm phạm lòng bóng) */
function addBoltAssembly(
  parent: THREE.Object3D,
  origin: THREE.Vector3,
  axis: 'x' | 'y' | 'z',
  shaftDia: number,
  shaftLen: number,
  headDia: number,
  headH: number,
  headSide: 1 | -1,
  matBolt: THREE.Material,
  matNut: THREE.Material,
  track: TrackFn,
  name: string,
  bracket: string
) {
  const g = new THREE.Group();
  g.name = name;
  tag(g, 'fastener', bracket);
  g.position.copy(origin);
  const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(shaftDia / 2, shaftDia / 2, shaftLen, 12)), matBolt);
  const head = new THREE.Mesh(track(new THREE.CylinderGeometry(headDia / 2, headDia / 2, headH, 12)), matBolt);
  const nut = new THREE.Mesh(track(new THREE.CylinderGeometry(headDia / 2, headDia / 2, headH * 0.85, 6)), matNut);
  head.position.y = headSide * (shaftLen / 2 - headH / 2);
  nut.position.y = -headSide * (shaftLen / 2 - headH * 0.5);
  shaft.name = `${name}_shaft`;
  head.name = `${name}_head`;
  nut.name = `${name}_nut`;
  tag(shaft, 'fastener', bracket);
  tag(head, 'fastener', bracket);
  tag(nut, 'fastener', bracket);
  g.add(shaft, head, nut);
  if (axis === 'x') g.rotation.z = Math.PI / 2;
  else if (axis === 'z') g.rotation.x = Math.PI / 2;
  parent.add(g);
  return g;
}

/**
 * Yên ôm đáy máng U dọc chiều dài 14 mm (s0±7), dày 2.5 mm, mặt tựa trùng khớp 0 khe
 * theo đúng phương trình `createContinuousChannelGeometry`.
 */
function createConformingSaddleMesh(
  sCenter: number,
  mat: THREE.Material,
  track: TrackFn,
  name: string,
  bracket: string,
  sideLipOverrideMm?: number
) {
  const S = QA8_SADDLE_SPEC;
  const hw = F1_SPEC.uInnerW / 2; // 22.0
  const wt = F1_SPEC.uWallThick; // 1.5
  const outerU = hw + wt; // 23.5
  const t = S.thickMm; // 2.5
  const vFloorBot = -F1_SPEC.ballRadius - F1_SPEC.uFloorThick; // -22.5
  const vBot = vFloorBot - t; // -25.0
  const lipH = sideLipOverrideMm ?? S.sideLipHeightMm; // mặc định 16.0; P1 dùng 0 để né 2 dây đai sát ±0.5 mm
  const vLip = vFloorBot + lipH;

  // Profile mặt cắt yên U bao ngoài mặt ngoài máng (khít 0.00 mm)
  const profile: [number, number][] =
    lipH > 0.01
      ? [
          [-(outerU + t), vLip],
          [-outerU, vLip],
          [-outerU, vFloorBot],
          [outerU, vFloorBot],
          [outerU, vLip],
          [outerU + t, vLip],
          [outerU + t, vBot],
          [-(outerU + t), vBot],
        ]
      : [
          [-outerU, vFloorBot],
          [outerU, vFloorBot],
          [outerU, vBot],
          [-outerU, vBot],
        ];

  const nSeg = 10;
  const s0 = sCenter - S.lengthAlongMm / 2;
  const s1 = sCenter + S.lengthAlongMm / 2;
  const positions: number[] = [];
  const indices: number[] = [];
  const ringLen = profile.length;

  for (let i = 0; i <= nSeg; i++) {
    const s = s0 + ((s1 - s0) * i) / nSeg;
    const p = evalUTrackForVariant(s, '610');
    const hLen = Math.max(1e-6, Math.hypot(p.tx, p.tz));
    const nx = -p.tz / hLen;
    const nz = p.tx / hLen;
    for (const [u, v] of profile) {
      positions.push(p.x + nx * u, p.y + v, p.z + nz * u);
    }
  }
  for (let i = 0; i < nSeg; i++) {
    const a = i * ringLen;
    const b = (i + 1) * ringLen;
    for (let k = 0; k < ringLen; k++) {
      const kn = (k + 1) % ringLen;
      indices.push(a + k, b + k, b + kn, a + k, b + kn, a + kn);
    }
  }
  const addCap = (base: number, flip: boolean) => {
    const tris =
      lipH > 0.01
        ? [
            [0, 1, 2], [0, 2, 7],
            [2, 3, 6], [2, 6, 7],
            [3, 4, 5], [3, 5, 6],
          ]
        : [
            [0, 1, 2],
            [0, 2, 3],
          ];
    for (const [i0, i1, i2] of tris) {
      if (flip) indices.push(base + i0, base + i2, base + i1);
      else indices.push(base + i0, base + i1, base + i2);
    }
  };
  addCap(0, true);
  addCap(nSeg * ringLen, false);

  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.name = name;
  tag(mesh, 'printed', bracket);
  return mesh;
}

/** Ống nhôm tròn rỗng thật (Lathe/Extrude ring) cho P2 QM-Ø10×1 */
function createHollowRoundTube(
  cx: number,
  cz: number,
  yMin: number,
  yMax: number,
  rIn: number,
  rOut: number,
  mat: THREE.Material,
  track: TrackFn,
  name: string,
  bracket: string
) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = track(new THREE.ExtrudeGeometry(shape, { depth: yMax - yMin, bevelEnabled: false, curveSegments: 24 }));
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.position.set(cx, yMin, cz);
  m.castShadow = true;
  m.receiveShadow = true;
  m.name = name;
  tag(m, 'tube', bracket);
  return m;
}

/** Tạo nhãn 3D Sprite sắc nét bằng CanvasTexture nội bộ (0 file ngoài, SRGBColorSpace) */
function createLabelSprite(
  text: string,
  bgHex: string,
  borderHex: string,
  track: TrackFn,
  name: string
) {
  let mat: THREE.SpriteMaterial;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = bgHex;
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 6;
      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(6, 8, canvas.width - 12, canvas.height - 16, 14);
        ctx.fill();
        ctx.stroke();
      } else if (typeof ctx.rect === 'function') {
        ctx.beginPath();
        ctx.rect(6, 8, canvas.width - 12, canvas.height - 16);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(6, 8, canvas.width - 12, canvas.height - 16);
      }
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);
    }
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    mat = track(new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true }));
  } else {
    mat = track(new THREE.SpriteMaterial({ color: bgHex, depthTest: false, depthWrite: false, transparent: true }));
  }
  const sp = new THREE.Sprite(mat);
  sp.scale.set(42, 11.8, 1);
  sp.renderOrder = 999;
  sp.name = name;
  tag(sp, 'label', 'ALL');
  return sp;
}

/** Tai ngoài liền vách có 2 lỗ xuyên Ø2.4 thật (tâm cách 8, mép ≥3 mm) + 2 bộ M2 kèm đai ốc */
function addOuterEarWithM2(
  parent: THREE.Object3D,
  sCenter: number,
  sideSign: 1 | -1, // +1 theo +n, -1 theo -n
  mode: 'outward-horiz' | 'under-floor-vert',
  matPetg: THREE.Material,
  matSteel: THREE.Material,
  matBrass: THREE.Material,
  track: TrackFn,
  prefix: string,
  bracket: string
) {
  const S = QA8_SADDLE_SPEC;
  const p = evalUTrackForVariant(sCenter, '610');
  const hLen = Math.max(1e-6, Math.hypot(p.tx, p.tz));
  const tx = p.tx / hLen, tz = p.tz / hLen;
  const nx = -tz, nz = tx;
  const yaw = Math.atan2(nx, nz); // local +Z -> world (nx, 0, nz), local +X -> world (tx, 0, -tz)
  const vFloorBot = p.y - S.floorBotOffsetFromBallCtrMm;

  const grp = new THREE.Group();
  grp.name = `${prefix}_ear_unit`;
  tag(grp, 'printed', bracket);

  if (mode === 'outward-horiz') {
    // Tai ngang nhô từ mặt ngoài vách |u|=23.5..31.5 (KHÔNG chạm lòng bóng 44!)
    const ear = createPerforatedPlate(
      S.earWidthMm,
      S.earDepthMm,
      S.earThickMm,
      [
        { x: -S.earHoleSpacingMm / 2, y: 0, r: S.earHoleDiaMm / 2 },
        { x: S.earHoleSpacingMm / 2, y: 0, r: S.earHoleDiaMm / 2 },
      ],
      matPetg,
      track,
      `${prefix}_ear_plate`,
      bracket
    );
    // Xoay ngang XZ: local Y -> world radial normal (n), local Z -> world +Y
    const earY = vFloorBot + 7.5;
    const earDist = S.outerWallHalfWMm + S.earDepthMm / 2; // 27.5 mm từ tâm bóng
    const ex = p.x + nx * sideSign * earDist;
    const ez = p.z + nz * sideSign * earDist;
    const basis = new THREE.Matrix4().makeBasis(
      new THREE.Vector3(tx, 0, tz),
      new THREE.Vector3(nx * sideSign, 0, nz * sideSign),
      new THREE.Vector3(0, 1, 0)
    );
    ear.quaternion.setFromRotationMatrix(basis);
    ear.position.set(ex, earY, ez);
    grp.add(ear);

    // 2× M2 + đai ốc xuyên đứng theo Y tại ±4 mm dọc tiếp tuyến (tuyệt đối ngoài |u| ≥ 23.5)
    for (const [k, ds] of [[-1, -S.earHoleSpacingMm / 2], [1, S.earHoleSpacingMm / 2]] as const) {
      const bx = ex + tx * ds;
      const bz = ez + tz * ds;
      addBoltAssembly(
        grp,
        new THREE.Vector3(bx, earY, bz),
        'y',
        2.0,
        8.0,
        3.8,
        1.6,
        1,
        matBrass,
        matSteel,
        track,
        `${prefix}_m2_${k < 0 ? 'a' : 'b'}`,
        bracket
      );
    }
    // Gân tam giác 3 mm đỡ dưới tai ngoài nối thẳng vào yên
    const gusset = addTriGusset(
      grp,
      [0, -6.5],
      [0, 0],
      [S.earDepthMm - 1.0, 0],
      S.gussetThickMm,
      matPetg,
      track,
      `${prefix}_ear_gusset`,
      bracket
    );
    const gBasis = new THREE.Matrix4().makeBasis(
      new THREE.Vector3(nx * sideSign, 0, nz * sideSign),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(tx, 0, tz)
    );
    gusset.quaternion.setFromRotationMatrix(gBasis);
    gusset.position.set(
      p.x + nx * sideSign * (S.outerWallHalfWMm + 2.5),
      earY - S.earThickMm / 2,
      p.z + nz * sideSign * (S.outerWallHalfWMm + 2.5)
    );
  } else {
    // Riêng P1 (s=40): kẹp giữa 2 dây đai sát mép ±0.5 mm -> tai đứng dưới đáy máng (v = -25..-33, X[-43.5,-41.0])
    const ear = createPerforatedPlate(
      S.earWidthMm, // 14 mm dọc Z
      8.0, // 8 mm dọc Y
      S.earThickMm, // 2.5 mm dọc X
      [
        { x: -S.earHoleSpacingMm / 2, y: 0, r: S.earHoleDiaMm / 2 },
        { x: S.earHoleSpacingMm / 2, y: 0, r: S.earHoleDiaMm / 2 },
      ],
      matPetg,
      track,
      `${prefix}_ear_plate`,
      bracket
    );
    const earX = p.x + nx * sideSign * (S.outerWallHalfWMm - S.earThickMm / 2); // -42.25 -> X[-43.5, -41.0], né đai X<=-44!
    const earY = vFloorBot - S.thickMm - 4.0; // dưới đáy yên (306.4 - 4 = 302.4, hoàn toàn dưới sàn Y=308.9!)
    const earZ = p.z;
    // Dùng ma trận thuận tay phải (det = +1) hoặc xoay chuẩn Y+90° cho P1 (Z dài 14, X dày 2.5)
    ear.rotation.set(0, Math.PI / 2, 0);
    ear.position.set(earX, earY, earZ);
    grp.add(ear);
    void yaw;
    for (const [k, ds] of [[-1, -S.earHoleSpacingMm / 2], [1, S.earHoleSpacingMm / 2]] as const) {
      const bz = earZ + tz * ds;
      const bx = earX + tx * ds;
      // Đầu trụ nằm phía +X thoáng, đai ốc dẹt sát phía -X (X >= -43.8, né đai X<=-44!)
      addBoltAssembly(
        grp,
        new THREE.Vector3(bx + 1.0, earY, bz),
        'x',
        2.0,
        5.0,
        3.6,
        1.2,
        1,
        matBrass,
        matSteel,
        track,
        `${prefix}_m2_${k < 0 ? 'a' : 'b'}`,
        bracket
      );
    }
  }
  parent.add(grp);
  return grp;
}

export interface Qa8TroughBracketsHandle {
  group: THREE.Group;
  labelsGroup: THREE.Group;
  setLabelsVisible: (v: boolean) => void;
}

export function buildQa8TroughBrackets(
  mats: Qa8Materials,
  track: TrackFn
): Qa8TroughBracketsHandle {
  const root = new THREE.Group();
  root.name = 'qa8_trough_brackets_group';

  const matPetg = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e, // xanh ngọc PETG để dễ phân biệt trực tiếp 4 pát QA8 với khung QA7.7
      roughness: 0.62,
      metalness: 0.08,
    })
  );
  const matTube = track(
    new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.25,
      metalness: 0.9,
    })
  );

  // ---------------------------------------------------------------------------
  // P1 · s=40 · f1_u_post_1 (-44,62,-12) -> cầu lệch sau né đai/puly/M2 -> dầm phải X=-80
  // ---------------------------------------------------------------------------
  const p1Grp = new THREE.Group();
  p1Grp.name = 'qa8_P1_group';
  const p1 = QA8_SPEC.p1;
  p1Grp.add(createConformingSaddleMesh(p1.sMm, matPetg, track, 'qa8_p1_saddle', 'P1', 0));
  // Tai dưới đáy máng (-X side -> X[-43.5,-41.0], Y[298.4,306.4], né đai X<=-44 và tuyệt đối không xuyên lòng 44!)
  addOuterEarWithM2(p1Grp, p1.sMm, -1, 'under-floor-vert', matPetg, mats.steel, mats.brass, track, 'qa8_p1', 'P1');
  // Gân tam giác 3 mm đỡ đáy yên vào đỉnh trụ f1_u_post_1 (-44,308.4,-12), dịch +X né đai f1_belt_right (X<=-44)
  const p1G = addTriGusset(p1Grp, [-12, 0], [0, 0], [0, -14], 3.0, matPetg, track, 'qa8_p1_top_gusset', 'P1');
  p1G.rotation.y = Math.PI / 2;
  p1G.position.set(-41.0, 306.4, -12.0);
  // Cầu PETG lệch sau có 2 lỗ Ø3.4 thật xuyên dầm chassis_rail_right tại Y=50.5, 58.5, Z=-17.75
  const p1BridgeLen = p1.bridgeXMax - p1.bridgeXMin; // 40.0 (từ -80 tới -40)
  const p1BridgeH = p1.bridgeYMax - p1.bridgeYMin; // 14.6 (né M2_cradle_plate Y<=46.7 & qa7_s4_rail_foot Y>=62)
  const p1BridgeMidY = (p1.bridgeYMin + p1.bridgeYMax) / 2;
  const p1BridgeMidZ = (p1.bridgeZMin + p1.bridgeZMax) / 2;
  const p1Bridge = createPerforatedPlate(
    p1BridgeLen,
    p1BridgeH,
    p1.bridgeZMax - p1.bridgeZMin,
    [], // lỗ đi dọc trục X — khoan riêng trên mặt bích bên dưới!
    matPetg,
    track,
    'qa8_p1_rail_bridge',
    'P1'
  );
  p1Bridge.position.set((p1.bridgeXMin + p1.bridgeXMax) / 2, p1BridgeMidY, p1BridgeMidZ);
  p1Grp.add(p1Bridge);
  // Thay mặt bích đầu dầm phải bằng tấm có 2 lỗ xuyên X Ø3.4 thật tại Y=50.5, 58.5
  const p1BridgeWeb = createPerforatedPlate(
    p1.bridgeZMax - p1.bridgeZMin,
    p1BridgeH,
    4.0,
    [
      { x: 0, y: p1.railBoltY[0] - p1BridgeMidY, r: p1.railHoleDiaMm / 2 },
      { x: 0, y: p1.railBoltY[1] - p1BridgeMidY, r: p1.railHoleDiaMm / 2 },
    ],
    matPetg,
    track,
    'qa8_p1_rail_bridge_flange',
    'P1'
  );
  p1BridgeWeb.rotation.y = Math.PI / 2;
  p1BridgeWeb.position.set(-78.0, p1BridgeMidY, p1BridgeMidZ);
  p1Grp.add(p1BridgeWeb);
  // Rút lõi cầu quanh Z=-17.75 để raycast thông suốt qua cả dầm & cầu:
  // Chuyển thân cầu thành dầm rỗng dọc X tại đúng 2 lỗ Y=50.5, 58.5 (2 thanh ngang trên/dưới + gân giữa)
  p1Grp.remove(p1Bridge);
  addBox(p1Grp, p1BridgeLen, 1.5, 6.5, (p1.bridgeXMin + p1.bridgeXMax) / 2, p1.bridgeYMax - 0.75, p1BridgeMidZ, matPetg, track, 'qa8_p1_bridge_top_chord', 'printed', 'P1');
  addBox(p1Grp, p1BridgeLen, 3.6, 6.5, (p1.bridgeXMin + p1.bridgeXMax) / 2, 54.5, p1BridgeMidZ, matPetg, track, 'qa8_p1_bridge_mid_web', 'printed', 'P1');
  addBox(p1Grp, p1BridgeLen, 1.5, 6.5, (p1.bridgeXMin + p1.bridgeXMax) / 2, p1.bridgeYMin + 0.75, p1BridgeMidZ, matPetg, track, 'qa8_p1_bridge_bot_chord', 'printed', 'P1');
  // 2× M3×44 xuyên dầm phải X[-84,-80] và cầu tại Y=50.5, 58.5, Z=-17.75
  for (const [tagName, by] of [['bot', p1.railBoltY[0]], ['top', p1.railBoltY[1]]] as const) {
    addBoltAssembly(
      p1Grp,
      new THREE.Vector3(-62.0, by, p1.railBoltZ),
      'x',
      3.0,
      p1.railBoltLenMm,
      5.5,
      3.0,
      -1, // đầu trụ phía ngoài (-X), nyloc phía +X thoáng
      mats.steel,
      mats.brass,
      track,
      `qa8_p1_rail_bolt_${tagName}`,
      'P1'
    );
  }
  // Tay đứng sau (X[-42.2,-40.0] Z[-21.0,-14.5] Y[61.8,73.8]) né puly (Y<=62.06), đai (X<=-44) & dây W06a/b (Y>=74.77)
  addBox(p1Grp, 2.2, 12.0, 6.5, -41.1, 67.8, -17.75, matPetg, track, 'qa8_p1_rear_riser', 'printed', 'P1');
  // Ngàm sau ôm trụ f1_u_post_1 trên Y=63.0..73.5 (chạm mặt -Z & +X, né đai X<=-44 & dây W06!)
  addBox(p1Grp, 6.2, 10.5, 2.5, -43.1, 68.25, -15.75, matPetg, track, 'qa8_p1_post_clamp_rear', 'printed', 'P1');
  addBox(p1Grp, 2.0, 10.5, 5.0, -40.5, 68.25, -12.0, matPetg, track, 'qa8_p1_post_clamp_in', 'printed', 'P1');
  addBoltAssembly(
    p1Grp,
    new THREE.Vector3(-41.3, 68.25, -12.0),
    'z',
    2.5,
    10.0,
    4.6,
    2.0,
    -1,
    mats.steel,
    mats.brass,
    track,
    'qa8_p1_post_lock_bolt',
    'P1'
  );
  root.add(p1Grp);

  // ---------------------------------------------------------------------------
  // P2 · s=155 · X=40.75, Z=-72 -> cross_mid Y=62 · Ống mua QM-Ø10×1 + 2 đầu âm Ø10.3 sâu 24 chống xoay
  // (GIỮ ĐÚNG vị trí người dùng giao & báo THẬT mọi va chạm M4/PCB/S5/dây!)
  // ---------------------------------------------------------------------------
  const p2Grp = new THREE.Group();
  p2Grp.name = 'qa8_P2_group';
  const p2 = QA8_SPEC.p2;
  p2Grp.add(createConformingSaddleMesh(p2.sMm, matPetg, track, 'qa8_p2_saddle', 'P2'));
  // Tai ngoài hướng -Z (outerM của s=155 là (41.05, -115.49)!)
  addOuterEarWithM2(p2Grp, p2.sMm, -1, 'outward-horiz', matPetg, mats.steel, mats.brass, track, 'qa8_p2', 'P2');
  // Ống mua QM-Ø10×1 rỗng thật (10×8×1, Y[64, 282])
  p2Grp.add(
    createHollowRoundTube(
      p2.tubeCenterX,
      p2.tubeCenterZ,
      p2.tubeYMin,
      p2.tubeYMax,
      p2.tubeInnerDiaMm / 2,
      p2.tubeOuterDiaMm / 2,
      matTube,
      track,
      'qa8_p2_tube_qm10x1',
      'P2'
    )
  );
  // Đầu âm đáy Ø10.3 / ngoài Ø16.3 sâu 24 mm (Y[62, 86]) có khe lỗ xuyên chốt ngang chống xoay Y=74
  p2Grp.add(
    createHollowRoundTube(
      p2.tubeCenterX,
      p2.tubeCenterZ,
      p2.botSocketYMin,
      p2.botCrossPinY - 1.7,
      p2.socketBoreDiaMm / 2,
      p2.socketOuterDiaMm / 2,
      matPetg,
      track,
      'qa8_p2_bot_socket_lo',
      'P2'
    )
  );
  p2Grp.add(
    createHollowRoundTube(
      p2.tubeCenterX,
      p2.tubeCenterZ,
      p2.botCrossPinY + 1.7,
      p2.botSocketYMax,
      p2.socketBoreDiaMm / 2,
      p2.socketOuterDiaMm / 2,
      matPetg,
      track,
      'qa8_p2_bot_socket_hi',
      'P2'
    )
  );
  addBoltAssembly(
    p2Grp,
    new THREE.Vector3(p2.tubeCenterX, p2.botCrossPinY, p2.tubeCenterZ),
    'x',
    3.0,
    22.0,
    5.5,
    3.0,
    1,
    mats.steel,
    mats.brass,
    track,
    'qa8_p2_bot_antirot_pin',
    'P2'
  );
  // Đế ôm dầm chassis_cross_mid (X[32.75,48.75], Z[-77,-67], Y[50,62]) có 2 lỗ Ø3.4 thật xuyên Z tại X=36.75, 44.75 Y=56
  addBox(p2Grp, 18.0, 2.5, 16.0, p2.tubeCenterX, 63.25, p2.tubeCenterZ, matPetg, track, 'qa8_p2_foot_cap', 'printed', 'P2');
  for (const [side, zPos] of [['rear', -78.25], ['front', -65.75]] as const) {
    const wall = createPerforatedPlate(
      18.0,
      12.0,
      2.5,
      [
        { x: p2.crossMidBoltX[0] - p2.tubeCenterX, y: 0, r: p2.crossMidHoleDiaMm / 2 },
        { x: p2.crossMidBoltX[1] - p2.tubeCenterX, y: 0, r: p2.crossMidHoleDiaMm / 2 },
      ],
      matPetg,
      track,
      `qa8_p2_foot_jaw_${side}`,
      'P2'
    );
    wall.position.set(p2.tubeCenterX, 56.0, zPos);
    p2Grp.add(wall);
  }
  for (const [idx, bx] of p2.crossMidBoltX.entries()) {
    addBoltAssembly(
      p2Grp,
      new THREE.Vector3(bx, p2.crossMidBoltY, p2.tubeCenterZ),
      'z',
      3.0,
      22.0,
      5.5,
      3.0,
      1,
      mats.steel,
      mats.brass,
      track,
      `qa8_p2_cross_bolt_${idx}`,
      'P2'
    );
  }
  // Đầu âm đỉnh Ø10.3 / ngoài Ø16.3 sâu 24 mm (Y[260, 284]) có khe lỗ xuyên chốt ngang chống xoay Y=272
  p2Grp.add(
    createHollowRoundTube(
      p2.tubeCenterX,
      p2.tubeCenterZ,
      p2.topSocketYMin,
      p2.topCrossPinY - 1.7,
      p2.socketBoreDiaMm / 2,
      p2.socketOuterDiaMm / 2,
      matPetg,
      track,
      'qa8_p2_top_socket_lo',
      'P2'
    )
  );
  p2Grp.add(
    createHollowRoundTube(
      p2.tubeCenterX,
      p2.tubeCenterZ,
      p2.topCrossPinY + 1.7,
      p2.topSocketYMax,
      p2.socketBoreDiaMm / 2,
      p2.socketOuterDiaMm / 2,
      matPetg,
      track,
      'qa8_p2_top_socket_hi',
      'P2'
    )
  );
  addBoltAssembly(
    p2Grp,
    new THREE.Vector3(p2.tubeCenterX, p2.topCrossPinY, p2.tubeCenterZ),
    'x',
    3.0,
    22.0,
    5.5,
    3.0,
    1,
    mats.steel,
    mats.brass,
    track,
    'qa8_p2_top_antirot_pin',
    'P2'
  );
  // Cổ tay đòn trên vươn thẳng vào đáy yên s=155 (Z=-72 -> Z=-92, Y=284 -> 290.68) + gân tam giác 3 mm
  addOrientedBeam(
    p2Grp,
    new THREE.Vector3(p2.tubeCenterX, 283.5, p2.tubeCenterZ),
    new THREE.Vector3(p2.saddleCenterX, p2.saddleFloorBotY - 1.25, p2.saddleCenterZ),
    12.0,
    5.0,
    matPetg,
    track,
    'qa8_p2_top_arm',
    'P2'
  );
  const p2G = addTriGusset(p2Grp, [0, -14], [0, 0], [18, 5.5], 3.0, matPetg, track, 'qa8_p2_top_gusset', 'P2');
  p2G.rotation.y = Math.PI / 2;
  p2G.position.set(p2.tubeCenterX, 283.5, p2.tubeCenterZ);
  root.add(p2Grp);

  // ---------------------------------------------------------------------------
  // P3 · s=190 · f1_u_post_2 (99.67,62,-81.66) -> cầu PETG 6.5×16 -> rail trái X=84
  // Đầu trên vươn theo pháp tuyến vào đúng đáy cong s=190 (73.67, 285.14, -81.66)!
  // ---------------------------------------------------------------------------
  const p3Grp = new THREE.Group();
  p3Grp.name = 'qa8_P3_group';
  const p3 = QA8_SPEC.p3;
  p3Grp.add(createConformingSaddleMesh(p3.sMm, matPetg, track, 'qa8_p3_saddle', 'P3'));
  // Tai ngoài theo hướng -n (outerM=(86.86,-101.11) thoáng hoàn toàn!)
  addOuterEarWithM2(p3Grp, p3.sMm, -1, 'outward-horiz', matPetg, mats.steel, mats.brass, track, 'qa8_p3', 'P3');
  // Cổ kẹp đầu trên ôm f1_u_post_2 (X[97.17,102.17] Y[265,284.64] Z[-84.16,-79.16]) + chốt M3 ngang
  addBox(p3Grp, 8.5, 16.0, 8.5, p3.postCenterX, 275.0, p3.postCenterZ, matPetg, track, 'qa8_p3_top_collar', 'printed', 'P3');
  addBoltAssembly(
    p3Grp,
    new THREE.Vector3(p3.postCenterX, 275.0, p3.postCenterZ),
    'z',
    3.0,
    13.0,
    5.5,
    2.6,
    1,
    mats.steel,
    mats.brass,
    track,
    'qa8_p3_top_lock_bolt',
    'P3'
  );
  // Tay đòn trên vươn thật theo pháp tuyến vào đúng MẶT DƯỚI đáy yên s=190 (không thọc vào lòng bóng!)
  addOrientedBeam(
    p3Grp,
    new THREE.Vector3(p3.postCenterX - 2.0, 276.0, p3.postCenterZ),
    new THREE.Vector3(p3.saddleCenterX, p3.saddleFloorBotY - 3.75, p3.saddleCenterZ),
    10.0,
    4.5,
    matPetg,
    track,
    'qa8_p3_top_normal_arm',
    'P3'
  );
  const p3TopG = addTriGusset(p3Grp, [0, -13], [0, 0], [-23, 4.5], 3.0, matPetg, track, 'qa8_p3_top_gusset', 'P3');
  p3TopG.position.set(p3.postCenterX - 1.5, 276.0, p3.postCenterZ);

  // Cầu PETG chuẩn 6.5×16 từ rail trái X=84 -> ôm trụ X[97.17,102.17] (Y[46,62] Z[-84.91,-78.41])
  const p3Len = p3.bridgeXMax - p3.bridgeXMin; // 18.5 mm
  const p3MidX = (p3.bridgeXMin + p3.bridgeXMax) / 2;
  const p3MidZ = (p3.bridgeZMin + p3.bridgeZMax) / 2;
  addBox(p3Grp, p3Len, 2.2, 6.5, p3MidX, p3.bridgeYMax - 1.1, p3MidZ, matPetg, track, 'qa8_p3_bridge_top_chord', 'printed', 'P3');
  addBox(p3Grp, p3Len, 3.6, 6.5, p3MidX, 54.0, p3MidZ, matPetg, track, 'qa8_p3_bridge_mid_web', 'printed', 'P3');
  addBox(p3Grp, p3Len, 2.2, 6.5, p3MidX, p3.bridgeYMin + 1.1, p3MidZ, matPetg, track, 'qa8_p3_bridge_bot_chord', 'printed', 'P3');
  // Bệ đỡ chân f1_u_post_2 trên cầu tại Y=62..72 (ôm mặt sau/trước để kẹp cứng trụ S5)
  addBox(p3Grp, 8.0, 10.0, 1.5, p3.postCenterX, 67.0, p3.postBoundsZ[0] - 0.75, matPetg, track, 'qa8_p3_foot_clamp_rear', 'printed', 'P3');
  addBox(p3Grp, 8.0, 10.0, 1.5, p3.postCenterX, 67.0, p3.postBoundsZ[1] + 0.75, matPetg, track, 'qa8_p3_foot_clamp_front', 'printed', 'P3');
  addBoltAssembly(
    p3Grp,
    new THREE.Vector3(p3.postCenterX, 67.0, p3.postCenterZ),
    'z',
    3.0,
    12.0,
    5.5,
    2.4,
    1,
    mats.steel,
    mats.brass,
    track,
    'qa8_p3_foot_lock_bolt',
    'P3'
  );
  // 2× M3×28 xuyên dầm rail trái X[80,84] + cầu X[84,102.5] tại Y=50, 58, Z=-81.66
  for (const [tagName, by] of [['bot', p3.railBoltY[0]], ['top', p3.railBoltY[1]]] as const) {
    addBoltAssembly(
      p3Grp,
      new THREE.Vector3(91.5, by, p3.railBoltZ),
      'x',
      3.0,
      p3.railBoltLenMm,
      5.5,
      3.0,
      -1, // đầu trụ phía trong X=80, nyloc phía ngoài X=102.5
      mats.steel,
      mats.brass,
      track,
      `qa8_p3_rail_bolt_${tagName}`,
      'P3'
    );
  }
  root.add(p3Grp);

  // ---------------------------------------------------------------------------
  // P4 · s=340 · khóa trực tiếp vào trụ f1_u_post_3 (đã có cầu QA7.6/7.7), tránh ngàm Y[236,256]
  // ---------------------------------------------------------------------------
  const p4Grp = new THREE.Group();
  p4Grp.name = 'qa8_P4_group';
  const p4 = QA8_SPEC.p4;
  p4Grp.add(createConformingSaddleMesh(p4.sMm, matPetg, track, 'qa8_p4_saddle', 'P4'));
  // Tai ngoài hướng +X (outerM của s=340 là (123.5, 59.5) thoáng hoàn toàn!)
  addOuterEarWithM2(p4Grp, p4.sMm, -1, 'outward-horiz', matPetg, mats.steel, mats.brass, track, 'qa8_p4', 'P4');
  // Vòng kẹp trên Y[256.5, 261.38] (tránh qa74_opp_post_clamp_* Y_max=256.00 +0.50 mm)
  const p4ColH = p4.clampYMax - p4.clampYMin; // 4.88 mm
  const p4ColMidY = (p4.clampYMin + p4.clampYMax) / 2;
  addBox(p4Grp, 9.0, p4ColH, 2.0, p4.postCenterX, p4ColMidY, p4.postBoundsZ[0] - 1.0, matPetg, track, 'qa8_p4_clamp_rear', 'printed', 'P4');
  addBox(p4Grp, 9.0, p4ColH, 2.0, p4.postCenterX, p4ColMidY, p4.postBoundsZ[1] + 1.0, matPetg, track, 'qa8_p4_clamp_front', 'printed', 'P4');
  addBox(p4Grp, 2.0, p4ColH, 9.0, p4.postBoundsX[1] + 1.0, p4ColMidY, p4.postCenterZ, matPetg, track, 'qa8_p4_clamp_out', 'printed', 'P4');
  // Cầu nối sát mặt dưới yên s=340 -> đỉnh vòng kẹp + gân tam giác 3 mm
  addBox(p4Grp, 2.5, 2.5, 9.0, 123.25, p4.saddleFloorBotY - 1.25, p4.postCenterZ, matPetg, track, 'qa8_p4_collar_tie', 'printed', 'P4');
  addBoltAssembly(
    p4Grp,
    new THREE.Vector3(p4.postCenterX, p4.clampBoltY, p4.postCenterZ),
    'z',
    2.5,
    13.0,
    4.6,
    2.0,
    1,
    mats.steel,
    mats.brass,
    track,
    'qa8_p4_collar_bolt',
    'P4'
  );
  // Gân tam giác 3 mm nằm gọn TRÊN ngàm QA7.4 (Y[256.5, 258.88]) và né biên S1@82°
  const p4G = addTriGusset(p4Grp, [0, -2.3], [0, 0], [-10, 0], 3.0, matPetg, track, 'qa8_p4_top_gusset', 'P4');
  p4G.position.set(123.5, p4.saddleFloorBotY - 2.5, p4.postCenterZ);
  root.add(p4Grp);

  // ---------------------------------------------------------------------------
  // Nhãn 3D vị trí thật để đối chiếu ảnh: P1-P4, S4 tay cờ, S1 máng xả
  // ---------------------------------------------------------------------------
  const labelsGroup = new THREE.Group();
  labelsGroup.name = 'qa8_labels_group';
  const defs: [string, [number, number, number], string, string][] = [
    ['P1 · s40', [-28, 355, -12], '#0f766e', '#99f6e4'],
    ['P2 · s155', [40.75, 342, -96], '#b91c1c', '#fecaca'],
    ['P3 · s190', [86, 336, -86], '#0f766e', '#99f6e4'],
    ['P4 · s340', [118, 312, 60], '#0f766e', '#99f6e4'],
    ['S4 · tay cờ', [-69, 286, -20], '#c2410c', '#fed7aa'],
    ['S1 · máng xả', [53, 284, 108], '#1d4ed8', '#bfdbfe'],
  ];
  for (const [text, [lx, ly, lz], bg, border] of defs) {
    const sp = createLabelSprite(text, bg, border, track, `qa8_label_${text.split(' ')[0]}`);
    sp.position.set(lx, ly, lz);
    labelsGroup.add(sp);
  }
  root.add(labelsGroup);

  return {
    group: root,
    labelsGroup,
    setLabelsVisible: (v: boolean) => {
      labelsGroup.visible = v;
    },
  };
}
