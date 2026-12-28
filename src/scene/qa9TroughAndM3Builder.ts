/**
 * Dựng hình học 3D QA9 (tích hợp mặc định trên toàn xe 3D Studio):
 *  1. 4 pát máng chứa 9 bóng cố định P1–P4:
 *     - P1 (s=40): yên đáy không vách né đai ±0.50 mm + tai dưới đáy 2×Ø2.4 M2/đai ốc + gân 3 + cầu dogleg dầm phải.
 *     - P2 (s=155): DỜI từ (40.75,-72) (14 cấn M4/PCB/S5/dây) về hành lang sạch (32, -138) trên dầm chassis_cross_rear!
 *       Ống mua QM-Ø10×1 (L=218) + 2 đầu âm Ø10.3 sâu 24 chống xoay + hàm U 2×Ø3.4 xuyên cross_rear + cầu lệch có gân 3 mm.
 *     - P3 (s=190): yên ôm dốc + tai ngoài 2×Ø2.4 M2/đai ốc + tay đòn nghiêng pháp tuyến + cầu 6.5×16 dầm trái.
 *     - P4 (s=340): yên ôm dốc + tai ngoài 2×Ø2.4 M2/đai ốc + vòng kẹp Y[256.5,261.38] trên f1_u_post_3.
 *  2. Mặt trước máng đưa bóng lên M3 (f1_elev_front_guide — khác máng xả S1):
 *     - 4 pát L tháo độc lập (M3_UR, M3_UL, M3_LR, M3_LL): mặt bắt 2 lỗ 24×12×3 mm (≥20×10),
 *       2×Ø3.4 M3 cách 12 mm (≥10), mép tâm 6 mm (≥5), khóa chống xoay, tay đòn L 15 mm, gân tam giác 3 mm,
 *       bắt thật vào f1_elev_rail_r (X[-58,-52]) và f1_elev_rail_l (X[12,18]) ngoài đường bóng & cánh gạt!
 *     - 2 thanh giằng chéo ngoài đường bóng (X=-61.5 và X=+21.5) chống lắc khung trước M3.
 *  3. Nhánh dây dẫn lại W01b_sw_to_ubec & W05b_s3 đi sát khung sườn (né P3/P4 ≥ 2 mm).
 *  4. 7 nhãn 3D Sprite sắc nét (P1, P2, P3, P4, M3, S4 · tay cờ, S1 · máng xả).
 */
import * as THREE from 'three';
import { evalUTrackForVariant } from '../domain/f1FullKinematics';
import { F1_SPEC } from '../domain/f1Kinematics';
import { QA8_SADDLE_SPEC, QA8_SPEC } from '../domain/qa8TroughBrackets';
import { QA9_SPEC } from '../domain/qa9FullIntegration';

export interface Qa9Materials {
  alu: THREE.Material;
  frame: THREE.Material;
  steel: THREE.Material;
  brass: THREE.Material;
  dark: THREE.Material;
}

type TrackFn = <T extends { dispose: () => void }>(d: T) => T;

function tag(
  obj: THREE.Object3D,
  role: 'printed' | 'tube' | 'fastener' | 'wire' | 'label',
  bracket: string
) {
  obj.userData.qa9Role = role;
  obj.userData.qa9Bracket = bracket;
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
  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 })
  );
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  m.name = name;
  tag(m, 'printed', bracket);
  return m;
}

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
  const shaft = new THREE.Mesh(
    track(new THREE.CylinderGeometry(shaftDia / 2, shaftDia / 2, shaftLen, 12)),
    matBolt
  );
  const head = new THREE.Mesh(
    track(new THREE.CylinderGeometry(headDia / 2, headDia / 2, headH, 12)),
    matBolt
  );
  const nut = new THREE.Mesh(
    track(new THREE.CylinderGeometry(headDia / 2, headDia / 2, headH * 0.85, 6)),
    matNut
  );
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

function createConformingSaddleMesh(
  sCenter: number,
  mat: THREE.Material,
  track: TrackFn,
  name: string,
  bracket: string,
  sideLipOverrideMm?: number
) {
  const S = QA8_SADDLE_SPEC;
  const hw = F1_SPEC.uInnerW / 2;
  const wt = F1_SPEC.uWallThick;
  const outerU = hw + wt; // 23.5
  const t = S.thickMm; // 2.5
  const vFloorBot = -F1_SPEC.ballRadius - F1_SPEC.uFloorThick; // -22.5
  const vBot = vFloorBot - t; // -25.0
  const lipH = sideLipOverrideMm ?? S.sideLipHeightMm;
  const vLip = vFloorBot + lipH;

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
    for (const [a, b, c] of tris) {
      if (flip) indices.push(base + a, base + c, base + b);
      else indices.push(base + a, base + b, base + c);
    }
  };
  addCap(0, true);
  addCap(nSeg * ringLen, false);

  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  m.name = name;
  tag(m, 'printed', bracket);
  return m;
}

function createSplitSocketGeo(
  innerDia: number,
  outerDia: number,
  height: number,
  arcStart: number,
  arcLen: number,
  track: TrackFn
) {
  const ro = outerDia / 2;
  const ri = innerDia / 2;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, ro, arcStart, arcStart + arcLen, false);
  shape.absarc(0, 0, ri, arcStart + arcLen, arcStart, true);
  shape.closePath();
  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 18 })
  );
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createHollowTubeGeo(
  outerDia: number,
  innerDia: number,
  length: number,
  track: TrackFn
) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerDia / 2, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerDia / 2, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = track(
    new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, curveSegments: 24 })
  );
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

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
      ctx.font = 'bold 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);
    }
    const tex = track(new THREE.CanvasTexture(canvas));
    tex.colorSpace = THREE.SRGBColorSpace;
    mat = track(
      new THREE.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true })
    );
  } else {
    mat = track(
      new THREE.SpriteMaterial({ color: bgHex, depthTest: false, depthWrite: false, transparent: true })
    );
  }
  const sp = new THREE.Sprite(mat);
  sp.scale.set(42, 11.8, 1);
  sp.renderOrder = 999;
  sp.name = name;
  tag(sp, 'label', 'ALL');
  return sp;
}

/**
 * Tai ngoài dưới đáy máng P1–P4 có 2 lỗ Ø2.4 thật (tâm cách 8, mép ≥3 mm) + 2 bộ M2 kèm đai ốc hãm,
 * bắt THẬT vào dầm/cầu phía dưới, tuyệt đối KHÔNG xâm phạm lòng bóng 44 mm.
 */
function addOuterEarWithM2(
  parent: THREE.Object3D,
  sCenter: number,
  sideSign: 1 | -1,
  matEar: THREE.Material,
  matBolt: THREE.Material,
  matNut: THREE.Material,
  track: TrackFn,
  id: string,
  underFloorTab = false
) {
  const S = QA8_SADDLE_SPEC;
  const p = evalUTrackForVariant(sCenter, '610');
  const hLen = Math.max(1e-6, Math.hypot(p.tx, p.tz));
  const tx = p.tx / hLen;
  const tz = p.tz / hLen;
  const nx = -tz;
  const nz = tx;
  const vFloorBot = p.y - S.floorBotOffsetFromBallCtrMm;

  const g = new THREE.Group();
  g.name = `qa9_${id.toLowerCase()}_ear_unit`;
  tag(g, 'printed', id);

  if (underFloorTab) {
    // Tai đứng dưới đáy máng cho P1 (né 2 dây đai sát ±0.5 mm)
    const tabH = 8.0;
    const ear = createPerforatedPlate(
      S.earWidthMm,
      tabH,
      S.earThickMm,
      [
        { x: -S.earHoleSpacingMm / 2, y: 0, r: S.earHoleDiaMm / 2 },
        { x: S.earHoleSpacingMm / 2, y: 0, r: S.earHoleDiaMm / 2 },
      ],
      matEar,
      track,
      `qa9_${id.toLowerCase()}_ear_plate`,
      id
    );
    const ex = -S.outerWallHalfWMm + S.earThickMm / 2; // X[-43.5,-41.0]
    const ey = vFloorBot - S.thickMm - tabH / 2;
    ear.position.set(p.x + ex, ey, p.z);
    ear.rotation.set(0, Math.PI / 2, 0);
    g.add(ear);

    for (const [idx, ds] of [-S.earHoleSpacingMm / 2, S.earHoleSpacingMm / 2].entries()) {
      const bz = p.z + tz * ds;
      addBoltAssembly(
        g,
        new THREE.Vector3(p.x + ex + 1.8, ey, bz),
        'x',
        2.0,
        5.5,
        3.6,
        1.4,
        1,
        matBolt,
        matNut,
        track,
        `qa9_${id.toLowerCase()}_m2_bolt_${idx}`,
        id
      );
    }
    const gus = addTriGusset(
      g,
      [0, 0],
      [7.0, 0],
      [0, -tabH + 1.0],
      S.gussetThickMm,
      matEar,
      track,
      `qa9_${id.toLowerCase()}_ear_gusset`,
      id
    );
    gus.position.set(p.x + ex + S.earThickMm / 2, vFloorBot - S.thickMm, p.z);
  } else {
    // Tai ngang ngoài vách + gân tam giác 3 mm đỡ thẳng vào đáy yên
    const yaw = Math.atan2(tx, tz);
    const earDist = S.outerWallHalfWMm + S.earDepthMm / 2;
    const ear = createPerforatedPlate(
      S.earWidthMm,
      S.earDepthMm,
      S.earThickMm,
      [
        { x: -S.earHoleSpacingMm / 2, y: 0, r: S.earHoleDiaMm / 2 },
        { x: S.earHoleSpacingMm / 2, y: 0, r: S.earHoleDiaMm / 2 },
      ],
      matEar,
      track,
      `qa9_${id.toLowerCase()}_ear_plate`,
      id
    );
    const cx = p.x + nx * sideSign * earDist;
    const cz = p.z + nz * sideSign * earDist;
    const cy = vFloorBot - S.thickMm / 2;
    ear.position.set(cx, cy, cz);
    // Hệ cơ sở THUẬN TAY PHẢI: local X = tiếp tuyến, local Y = pháp tuyến hướng ra ngoài (đã nhân sideSign),
    // local Z = T × N_out = (0, -sideSign, 0) → với sideSign=-1 là +Y, nên 2 lỗ Ø2.4 khoan thẳng đứng theo Y.
    // (Trước đây thiếu sideSign ở trục giữa nên ma trận phản xạ det=-1, sản phẩm quaternion bị xoay sai.)
    const outN = new THREE.Vector3(nx * sideSign, 0, nz * sideSign);
    ear.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(
        new THREE.Vector3(tx, 0, tz),
        outN,
        new THREE.Vector3(0, -sideSign, 0)
      )
    );
    g.add(ear);

    // Gân tam giác 3 mm dựng đứng trên mặt tai, tựa mặt ngoài vách yên (u = outerWall + bề dày vách)
    const gusBase = addTriGusset(
      g,
      [0, 0],
      [S.earDepthMm - S.earThickMm, 0],
      [0, 7.5],
      S.gussetThickMm,
      matEar,
      track,
      `qa9_${id.toLowerCase()}_ear_gusset`,
      id
    );
    gusBase.position.set(
      p.x + outN.x * (S.outerWallHalfWMm + S.earThickMm),
      vFloorBot - 0.05,
      p.z + outN.z * (S.outerWallHalfWMm + S.earThickMm)
    );
    gusBase.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(
        outN,
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(-sideSign * tx, 0, -sideSign * tz)
      )
    );

    for (const [idx, ds] of [-S.earHoleSpacingMm / 2, S.earHoleSpacingMm / 2].entries()) {
      const bx = cx + tx * ds;
      const bz = cz + tz * ds;
      addBoltAssembly(
        g,
        new THREE.Vector3(bx, cy, bz),
        'y',
        2.0,
        6.0,
        3.8,
        1.6,
        1,
        matBolt,
        matNut,
        track,
        `qa9_${id.toLowerCase()}_m2_bolt_${idx}`,
        id
      );
    }
  }
  parent.add(g);
  return g;
}

export interface Qa9BuildHandle {
  group: THREE.Group;
  wireOverridesGroup: THREE.Group;
  setLabelsVisible: (visible: boolean) => void;
}

export function buildQa9TroughAndM3(
  mats: Qa9Materials,
  s3PivotY: number,
  track: TrackFn
): Qa9BuildHandle {
  const group = new THREE.Group();
  group.name = 'qa9_full_assembly';

  const matPetgP1 = track(
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.44, metalness: 0.08 })
  );
  const matPetgP2 = track(
    new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.42, metalness: 0.08 })
  );
  const matPetgP3 = track(
    new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.44, metalness: 0.08 })
  );
  const matPetgP4 = track(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.44, metalness: 0.08 })
  );
  const matPetgM3 = track(
    new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.4, metalness: 0.1 })
  );
  const matWireW01b = track(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.48, metalness: 0.08 })
  );
  const matWireW05b = track(
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.44, metalness: 0.08 })
  );
  const matClip = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.1 })
  );

  // =========================================================================
  // P1 (s=40): giữ cấu trúc dogleg tránh M2/S4 + yên không vách tránh 2 đai ±0.50 mm
  // =========================================================================
  const gP1 = new THREE.Group();
  gP1.name = 'qa9_P1_group';
  group.add(gP1);
  const p1 = QA8_SPEC.p1;
  gP1.add(createConformingSaddleMesh(p1.sMm, matPetgP1, track, 'qa9_p1_saddle', 'P1', 0));
  addOuterEarWithM2(gP1, p1.sMm, -1, matPetgP1, mats.steel, mats.brass, track, 'P1', true);

  const p1SaddlePt = evalUTrackForVariant(p1.sMm, '610');
  const p1FloorBot = p1SaddlePt.y - QA8_SADDLE_SPEC.floorBotOffsetFromBallCtrMm;
  addBox(gP1, 2.0, 8.0, 12.0, -41.9, p1FloorBot - 6.5, p1.postCenterZ, matPetgP1, track, 'qa9_p1_top_collar_arm', 'printed', 'P1');
  const p1TopGus = addTriGusset(gP1, [0, 0], [0, -8.5], [8.5, 0], 3.0, matPetgP1, track, 'qa9_p1_top_gusset', 'P1');
  p1TopGus.position.set(-40.5, p1FloorBot - 2.5, p1.postCenterZ);

  // Dầm rỗng né puly & tháp S4 (không che cấn):
  // - 3 thanh chord bề rộng Z[-21,-15.5] (hở 1.44 mm tới puly f1_pulley_r_lo_fl_* có Z_min=-14.06)
  // - 3 thanh bắt đầu từ mặt trong mặt bích X=-55 (end x=-55 instead of -40)
  // - Mặt bích vẫn phủ trọn Z[-21,-14.5] × Y[47.2,61.8] chứa 2 lỗ Ø3.4 xuyên dầm phải.
  const p1ChordXMin = p1.bridgeXMin + 2.5; // -77.5
  const p1ChordZMax = p1.bridgeZMax - 1.0; // -15.5
  const p1SpanX = -55 - p1ChordXMin;
  const p1MidX = (p1ChordXMin + -55) / 2;
  const p1MidZ = (p1.bridgeZMin + p1.bridgeZMax) / 2;
  const p1BridgeD = p1.bridgeZMax - p1.bridgeZMin; // 6.5 mm (mặt bích)
  const p1ChordD = p1ChordZMax - p1.bridgeZMin; // 5.5 mm
  const p1ChordMidZ = (p1.bridgeZMin + p1ChordZMax) / 2;
  addBox(gP1, p1SpanX, 1.5, p1ChordD, p1MidX, p1.bridgeYMax - 0.75, p1ChordMidZ, matPetgP1, track, 'qa9_p1_bridge_top_chord', 'printed', 'P1');
  addBox(gP1, p1SpanX, 4.5, p1ChordD, p1MidX, 54.5, p1ChordMidZ, matPetgP1, track, 'qa9_p1_bridge_mid_web', 'printed', 'P1');
  addBox(gP1, p1SpanX, 1.5, p1ChordD, p1MidX, p1.bridgeYMin + 0.75, p1ChordMidZ, matPetgP1, track, 'qa9_p1_bridge_bot_chord', 'printed', 'P1');

  const p1Flange = createPerforatedPlate(
    p1BridgeD,
    p1.bridgeYMax - p1.bridgeYMin,
    2.5,
    [
      { x: 0, y: p1.railBoltY[0] - (p1.bridgeYMin + p1.bridgeYMax) / 2, r: 1.7 },
      { x: 0, y: p1.railBoltY[1] - (p1.bridgeYMin + p1.bridgeYMax) / 2, r: 1.7 },
    ],
    matPetgP1,
    track,
    'qa9_p1_rail_bridge_flange',
    'P1'
  );
  // Mặt bích lùi vào +1.05 mm so với X_min của cầu (X[-78.95,-76.45]) → hở 1.05 mm tới qa7_s4_tower_post / rail_foot (X ≤ -80),
  // vẫn phủ 1.05 mm lên đầu 3 thanh chord (bắt đầu X=-77.5) và được 2 bulông M3 xuyên qua lỗ Ø3.4.
  p1Flange.position.set(p1.bridgeXMin + 2.3, (p1.bridgeYMin + p1.bridgeYMax) / 2, p1MidZ);
  p1Flange.rotation.y = Math.PI / 2;
  gP1.add(p1Flange);
  for (const [idx, by] of p1.railBoltY.entries()) {
    addBoltAssembly(gP1, new THREE.Vector3(-71.0, by, p1.railBoltZ), 'x', 3.0, 32.0, 5.5, 3.0, -1, mats.steel, mats.brass, track, `qa9_p1_rail_bolt_${idx}`, 'P1');
  }
  const p1BotGus = addTriGusset(gP1, [0, 0], [-14.0, 0], [0, 13.0], 3.0, matPetgP1, track, 'qa9_p1_bot_gusset', 'P1');
  p1BotGus.position.set(-56.0, p1.bridgeYMax - 1.5, -17.75);
  addBox(gP1, 5, 10, 22.1, -63, 66, -27.55, matPetgP1, track, 'qa9_p1_lower_link_body', 'printed', 'P1');
  addBox(gP1, 9.4, 10, 2, -63, 66, -39.6, matPetgP1, track, 'qa9_p1_lower_socket_front', 'printed', 'P1');
  addBox(gP1, 9.4, 10, 2, -63, 66, -47.0, matPetgP1, track, 'qa9_p1_lower_socket_back', 'printed', 'P1');
  addBox(gP1, 2, 10, 5.4, -66.7, 66, -43.3, matPetgP1, track, 'qa9_p1_lower_socket_left', 'printed', 'P1');
  addBox(gP1, 2, 10, 5.4, -59.3, 66, -43.3, matPetgP1, track, 'qa9_p1_lower_socket_right', 'printed', 'P1');
  addBox(gP1, 5, 8, 11.1, -63, p1FloorBot - 6.5, -33.05, matPetgP1, track, 'qa9_p1_upper_link_z', 'printed', 'P1');
  addBox(gP1, 25, 8, 5, -53, p1FloorBot - 6.5, -25, matPetgP1, track, 'qa9_p1_upper_link_x', 'printed', 'P1');
  addBox(gP1, 2, 8, 4.5, -41.9, p1FloorBot - 6.5, -20.25, matPetgP1, track, 'qa9_p1_upper_return', 'printed', 'P1');
  addBox(gP1, 9.4, 8, 2, -63, p1FloorBot - 6.5, -39.6, matPetgP1, track, 'qa9_p1_upper_socket_front', 'printed', 'P1');
  addBox(gP1, 9.4, 8, 2, -63, p1FloorBot - 6.5, -47.0, matPetgP1, track, 'qa9_p1_upper_socket_back', 'printed', 'P1');
  addBox(gP1, 2, 8, 5.4, -66.7, p1FloorBot - 6.5, -43.3, matPetgP1, track, 'qa9_p1_upper_socket_left', 'printed', 'P1');
  addBox(gP1, 2, 8, 5.4, -59.3, p1FloorBot - 6.5, -43.3, matPetgP1, track, 'qa9_p1_upper_socket_right', 'printed', 'P1');

  // =========================================================================
  // P2 (s=155): DỜI VỀ (32, -138) TRÊN chassis_cross_rear (0 cấn M4/S5/PCB/dây!)
  // =========================================================================
  const gP2 = new THREE.Group();
  gP2.name = 'qa9_P2_group';
  group.add(gP2);
  const p2 = QA9_SPEC.p2;
  gP2.add(createConformingSaddleMesh(QA8_SPEC.p2.sMm, matPetgP2, track, 'qa9_p2_saddle', 'P2'));
  addOuterEarWithM2(gP2, QA8_SPEC.p2.sMm, -1, matPetgP2, mats.steel, mats.brass, track, 'P2', false);

  // Ống nhôm tròn mua QM-Ø10×1 rỗng thật (ngoài 10, trong 8, L=218 mm) tại (32, -138)
  const p2Tube = new THREE.Mesh(
    createHollowTubeGeo(p2.tubeOuterDiaMm, p2.tubeInnerDiaMm, p2.tubeYMax - p2.tubeYMin, track),
    mats.alu
  );
  p2Tube.position.set(p2.tubeCenterX, p2.tubeYMin, p2.tubeCenterZ);
  p2Tube.castShadow = true;
  p2Tube.receiveShadow = true;
  p2Tube.name = 'qa9_p2_tube_qm10x1';
  tag(p2Tube, 'tube', 'P2');
  gP2.add(p2Tube);

  // Đầu âm đáy Ø10.3/Ø16.3 (chẻ khe chốt chống xoay Y=74):
  // đáy đầu âm nâng lên Y=63.5 → hở 1.5 mm trên mặt dầm chassis_cross_rear (Y_top=62.0),
  // khe chốt [71.5, 76.5] rộng 5.0 mm cho chốt Ø3 (tim Y=74) = hở 1.0 mm mỗi phía.
  const p2BotLo = new THREE.Mesh(createSplitSocketGeo(p2.socketBoreDiaMm, p2.socketOuterDiaMm, 8.0, 0, Math.PI * 2, track), matPetgP2);
  p2BotLo.position.set(p2.tubeCenterX, 63.5, p2.tubeCenterZ);
  p2BotLo.name = 'qa9_p2_bot_socket_lo';
  tag(p2BotLo, 'printed', 'P2');
  gP2.add(p2BotLo);
  const p2BotHi = new THREE.Mesh(createSplitSocketGeo(p2.socketBoreDiaMm, p2.socketOuterDiaMm, 9.5, 0, Math.PI * 2, track), matPetgP2);
  p2BotHi.position.set(p2.tubeCenterX, 76.5, p2.tubeCenterZ);
  p2BotHi.name = 'qa9_p2_bot_socket_hi';
  tag(p2BotHi, 'printed', 'P2');
  gP2.add(p2BotHi);
  addBoltAssembly(gP2, new THREE.Vector3(p2.tubeCenterX, p2.botCrossPinY, p2.tubeCenterZ), 'x', 3.0, 22.0, 5.5, 2.8, 1, mats.steel, mats.brass, track, 'qa9_p2_bot_antirot_pin', 'P2');

  // Hàm kẹp U ôm dầm chassis_cross_rear (X[24,40], Z[-143,-133], Y[50,62]) có 2 lỗ Ø3.4 thật @ X=28, 36, Y=56
  addBox(gP2, 16.0, 2.5, 15.0, p2.tubeCenterX, 63.25, p2.tubeCenterZ, matPetgP2, track, 'qa9_p2_foot_cap', 'printed', 'P2');
  const p2JawRear = createPerforatedPlate(
    16.0,
    12.0,
    2.5,
    [
      { x: p2.crossRearBoltX[0] - p2.tubeCenterX, y: 0, r: 1.7 },
      { x: p2.crossRearBoltX[1] - p2.tubeCenterX, y: 0, r: 1.7 },
    ],
    matPetgP2,
    track,
    'qa9_p2_foot_jaw_rear',
    'P2'
  );
  p2JawRear.position.set(p2.tubeCenterX, 56.0, -144.25);
  gP2.add(p2JawRear);
  const p2JawFront = createPerforatedPlate(
    16.0,
    12.0,
    2.5,
    [
      { x: p2.crossRearBoltX[0] - p2.tubeCenterX, y: 0, r: 1.7 },
      { x: p2.crossRearBoltX[1] - p2.tubeCenterX, y: 0, r: 1.7 },
    ],
    matPetgP2,
    track,
    'qa9_p2_foot_jaw_front',
    'P2'
  );
  p2JawFront.position.set(p2.tubeCenterX, 56.0, -131.75);
  gP2.add(p2JawFront);
  for (const [idx, bx] of p2.crossRearBoltX.entries()) {
    addBoltAssembly(gP2, new THREE.Vector3(bx, p2.crossRearBoltY, p2.tubeCenterZ), 'z', 3.0, 22.0, 5.5, 2.8, -1, mats.steel, mats.brass, track, `qa9_p2_cross_bolt_${idx}`, 'P2');
  }
  const p2BotGus = addTriGusset(gP2, [0, 0], [0, 14.0], [10.0, 0], 3.0, matPetgP2, track, 'qa9_p2_bot_gusset', 'P2');
  p2BotGus.position.set(p2.tubeCenterX + 7.5, 64.5, p2.tubeCenterZ);

  // Đầu âm đỉnh Ø10.3/Ø16.3 sâu 24 mm (chẻ khe chốt chống xoay Y=272)
  const p2TopLo = new THREE.Mesh(createSplitSocketGeo(p2.socketBoreDiaMm, p2.socketOuterDiaMm, 9.0, 0, Math.PI * 2, track), matPetgP2);
  p2TopLo.position.set(p2.tubeCenterX, 260.0, p2.tubeCenterZ);
  p2TopLo.name = 'qa9_p2_top_socket_lo';
  tag(p2TopLo, 'printed', 'P2');
  gP2.add(p2TopLo);
  const p2TopHi = new THREE.Mesh(createSplitSocketGeo(p2.socketBoreDiaMm, p2.socketOuterDiaMm, 9.0, 0, Math.PI * 2, track), matPetgP2);
  p2TopHi.position.set(p2.tubeCenterX, 275.0, p2.tubeCenterZ);
  p2TopHi.name = 'qa9_p2_top_socket_hi';
  tag(p2TopHi, 'printed', 'P2');
  gP2.add(p2TopHi);
  addBoltAssembly(gP2, new THREE.Vector3(p2.tubeCenterX, p2.topCrossPinY, p2.tubeCenterZ), 'x', 3.0, 22.0, 5.5, 2.8, 1, mats.steel, mats.brass, track, 'qa9_p2_top_antirot_pin', 'P2');

  // Cầu lệch trên có gân 3 mm nối thẳng từ đỉnh đầu âm (32, 284, -138) -> đáy yên s155 (40.75, 288.2, -92)
  const p2ArmStart = new THREE.Vector3(p2.tubeCenterX, 282.5, p2.tubeCenterZ);
  const p2ArmEnd = new THREE.Vector3(p2.saddleCenterX, p2.saddleFloorBotY - 3.6, p2.saddleCenterZ);
  addOrientedBeam(gP2, p2ArmStart, p2ArmEnd, p2.upperOffsetWidthMm, p2.upperOffsetHeightMm, matPetgP2, track, 'qa9_p2_offset_bridge', 'P2', 'printed');
  // Thanh giằng nghiêng gân 3 mm đỡ công-xôn từ thân dưới đầu âm (Y=265) lên giữa cầu lệch
  addOrientedBeam(
    gP2,
    new THREE.Vector3(p2.tubeCenterX, 265.0, p2.tubeCenterZ + 7.5),
    new THREE.Vector3(37.0, 285.5, -108.0),
    3.0,
    5.5,
    matPetgP2,
    track,
    'qa9_p2_offset_gusset_strut',
    'P2',
    'printed'
  );
  // 2 gân tam giác đứng dày 3 mm tại vai đỡ đáy yên s155
  const p2SaddleGus = addTriGusset(gP2, [0, 0], [0, -14.0], [-14.0, 0], p2.gussetThickMm, matPetgP2, track, 'qa9_p2_top_gusset', 'P2');
  p2SaddleGus.position.set(p2.saddleCenterX, p2.saddleFloorBotY - 2.5, p2.saddleCenterZ - 5.0);
  p2SaddleGus.rotation.y = Math.PI / 2;

  // =========================================================================
  // P3 (s=190): giữ cầu 6.5×16 rail trái + tay đòn nghiêng pháp tuyến đáy cong
  // =========================================================================
  const gP3 = new THREE.Group();
  gP3.name = 'qa9_P3_group';
  group.add(gP3);
  const p3 = QA8_SPEC.p3;
  gP3.add(createConformingSaddleMesh(p3.sMm, matPetgP3, track, 'qa9_p3_saddle', 'P3'));
  addOuterEarWithM2(gP3, p3.sMm, -1, matPetgP3, mats.steel, mats.brass, track, 'P3', false);

  const p3Pt = evalUTrackForVariant(p3.sMm, '610');
  const p3FloorBot = p3Pt.y - QA8_SADDLE_SPEC.floorBotOffsetFromBallCtrMm;
  const p3ArmStart = new THREE.Vector3(p3.postCenterX - 2.0, p3FloorBot - 9.14, p3.postCenterZ);
  const p3ArmEnd = new THREE.Vector3(p3Pt.x, p3FloorBot - 3.75, p3Pt.z);
  addOrientedBeam(gP3, p3ArmStart, p3ArmEnd, 10.0, 4.5, matPetgP3, track, 'qa9_p3_top_normal_arm', 'P3', 'printed');
  addBox(gP3, 10.0, 14.0, 10.0, p3.postCenterX, p3FloorBot - 10.0, p3.postCenterZ, matPetgP3, track, 'qa9_p3_top_collar', 'printed', 'P3');
  addBoltAssembly(gP3, new THREE.Vector3(p3.postCenterX, p3FloorBot - 10.0, p3.postCenterZ), 'z', 2.5, 16.0, 4.6, 2.0, 1, mats.steel, mats.brass, track, 'qa9_p3_top_lock_bolt', 'P3');
  const p3TopGus = addTriGusset(gP3, [0, 0], [-14.0, 0], [0, -14.0], 3.0, matPetgP3, track, 'qa9_p3_top_gusset', 'P3');
  p3TopGus.position.set(p3.postCenterX - 3.5, p3FloorBot - 4.0, p3.postCenterZ);

  const p3SpanX = p3.bridgeXMax - p3.bridgeXMin;
  const p3MidX = (p3.bridgeXMin + p3.bridgeXMax) / 2;
  const p3MidZ = (p3.bridgeZMin + p3.bridgeZMax) / 2;
  const p3BridgeD = p3.bridgeZMax - p3.bridgeZMin; // 6.5 mm
  addBox(gP3, p3SpanX, 2.2, p3BridgeD, p3MidX, p3.bridgeYMax - 1.1, p3MidZ, matPetgP3, track, 'qa9_p3_bridge_top_chord', 'printed', 'P3');
  addBox(gP3, p3SpanX, 4.6, p3BridgeD, p3MidX, 54.0, p3MidZ, matPetgP3, track, 'qa9_p3_bridge_mid_web', 'printed', 'P3');
  addBox(gP3, p3SpanX, 2.2, p3BridgeD, p3MidX, p3.bridgeYMin + 1.1, p3MidZ, matPetgP3, track, 'qa9_p3_bridge_bot_chord', 'printed', 'P3');
  addBox(gP3, 6.5, 4.5, 8.0, p3.postCenterX, 64.2, p3.postCenterZ, matPetgP3, track, 'qa9_p3_foot_pad', 'printed', 'P3');
  // Đỉnh gân hạ từ 7.2 → 6.0 mm (Y_top=68.0) → hở 2.0 mm dưới mặt dưới vòm arch_top_left (Y=70.0)
  const p3BotGus = addTriGusset(gP3, [0, 0], [10.0, 0], [0, 6.0], 3.0, matPetgP3, track, 'qa9_p3_bot_gusset', 'P3');
  p3BotGus.position.set(p3.postCenterX - 4.5, p3.bridgeYMax, p3.postCenterZ);
  for (const [idx, by] of p3.railBoltY.entries()) {
    addBoltAssembly(gP3, new THREE.Vector3(91.25, by, p3.railBoltZ), 'x', 3.0, p3.railBoltLenMm, 5.5, 3.0, 1, mats.steel, mats.brass, track, `qa9_p3_rail_bolt_${idx}`, 'P3');
  }

  // =========================================================================
  // P4 (s=340): khóa vào f1_u_post_3 trên ngàm QA7.4 (Y≥256.5) + gân né S1@82°
  // =========================================================================
  const gP4 = new THREE.Group();
  gP4.name = 'qa9_P4_group';
  group.add(gP4);
  const p4 = QA8_SPEC.p4;
  gP4.add(createConformingSaddleMesh(p4.sMm, matPetgP4, track, 'qa9_p4_saddle', 'P4'));
  addOuterEarWithM2(gP4, p4.sMm, -1, matPetgP4, mats.steel, mats.brass, track, 'P4', false);
  // Vòng kẹp trên f1_u_post_3: nâng đáy lên Y=257.5 → hở 1.50 mm trên đỉnh ngàm QA7.7 qa74_opp_post_clamp_* (Y_top=256.0)
  // và hở 1.08 mm dưới sàn máng xả S1 khi gập 82° (f1_chute_floor Y_max=256.42 tại 82°).
  const p4ClampYMin = Math.max(p4.clampYMin, 257.5);
  const p4ClampH = p4.clampYMax - p4ClampYMin;
  addBox(gP4, 10.0, p4ClampH, 9.5, p4.postCenterX - 0.5, (p4ClampYMin + p4.clampYMax) / 2, p4.postCenterZ, matPetgP4, track, 'qa9_p4_post_collar', 'printed', 'P4');
  // Bulông vòng kẹp ngắn lại còn L=12 (đầu ở Z=65.5 thay vì 67.5) → hở ≥ 2 mm khi máng xả S1 gập 82°
  // Tim bulông nâng lên 259.75 → đầu/đai ốc (R2.3) có Y_min=257.45: hở 1.45 mm trên ngàm QA7.7 & 1.03 mm dưới sàn S1@82°
  const p4CollarBoltY = Math.max(p4.clampBoltY, p4ClampYMin + 2.25);
  addBoltAssembly(gP4, new THREE.Vector3(p4.postCenterX - 0.5, p4CollarBoltY, p4.postCenterZ), 'z', 2.5, 12.0, 4.6, 2.0, 1, mats.steel, mats.brass, track, 'qa9_p4_collar_bolt', 'P4');
  const p4Gus = addTriGusset(gP4, [0, -2.3], [0, 0], [-10.0, 0], 3.0, matPetgP4, track, 'qa9_p4_top_gusset', 'P4');
  // Gân đặt sát vòng kẹp (Y[257.6,259.9]): hở 1.6 mm trên ngàm QA7.7 & 1.18 mm dưới sàn S1@82°
  p4Gus.position.set(p4.postCenterX - 4.5, p4ClampYMin + 2.4, p4.postCenterZ);

  // =========================================================================
  // MẶT TRƯỚC MÁNG ĐƯA BÓNG LÊN M3 (f1_elev_front_guide — khác máng xả S1!):
  // 4 điểm giữ trái/phải × trên/dưới + 2 thanh giằng chéo ngoài đường bóng
  // =========================================================================
  const gM3 = new THREE.Group();
  gM3.name = 'qa9_M3_front_guide_group';
  group.add(gM3);

  const m3 = QA9_SPEC.m3Guide;
  // Tọa độ đo trực tiếp từ f1_elev_front_guide & f1_elev_rail_r/l
  const gLow = new THREE.Vector3(-20, 73.76, 66.75);
  const gHigh = new THREE.Vector3(-20, 297.58, 115.25);
  const gDir = gHigh.clone().sub(gLow);
  const gT = gDir.clone().normalize(); // dọc dốc máng lên
  const gNFront = new THREE.Vector3(0, -gT.z, gT.y).normalize(); // pháp tuyến ra phía trước (+Z)
  const guideHalfT = 1.32; // độ dày 2.64 mm / 2

  const rLow = new THREE.Vector3(0, 47.33, -1.08);
  const rHigh = new THREE.Vector3(0, 310.89, 53.08);
  const railAtY = (yTarget: number, xRail: number) => {
    const f = (yTarget - rLow.y) / (rHigh.y - rLow.y);
    return new THREE.Vector3(xRail, yTarget, rLow.z + f * (rHigh.z - rLow.z));
  };

  // Xoay khung địa phương theo dốc máng lên (trục Y = gT, trục Z = gNFront, trục X = +X)
  const m3Basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), gT, gNFront);
  const m3Quat = new THREE.Quaternion().setFromRotationMatrix(m3Basis);

  const m3Stations: {
    id: 'M3_UR' | 'M3_UL' | 'M3_LR' | 'M3_LL';
    frac: number;
    side: -1 | 1; // -1 = Right (-X), +1 = Left (+X)
  }[] = [
    { id: 'M3_LR', frac: m3.lowerFrac, side: -1 },
    { id: 'M3_LL', frac: m3.lowerFrac, side: 1 },
    { id: 'M3_UR', frac: m3.upperFrac, side: -1 },
    { id: 'M3_UL', frac: m3.upperFrac, side: 1 },
  ];

  const m3RailAnchorPts: Record<string, THREE.Vector3> = {};

  for (const st of m3Stations) {
    const bg = new THREE.Group();
    bg.name = `qa9_${st.id}_group`;
    tag(bg, 'printed', st.id);

    const gPt = gLow.clone().lerp(gHigh, st.frac);
    const frontEdgeX = st.side < 0 ? -42.0 : 2.0; // mép ngoài vách trước M3
    const railFaceX = st.side < 0 ? -58.0 : 18.0; // mặt ngoài rail nâng
    const railMidX = st.side < 0 ? -55.0 : 15.0;

    // 1. Mặt bích bắt 2 lỗ M3 (24 × 12 × 3 mm — ĐẠT ≥ 20×10, lỗ cách 12 ≥ 10, mép tâm 6 ≥ 5)
    //    Đặt hoàn toàn PHÍA TRƯỚC mặt ngoài guide (chừa lòng bóng 44 mm sạch!)
    const flange = createPerforatedPlate(
      m3.flangeHeightMm, // 12 mm theo X
      m3.flangeWidthMm, // 24 mm theo dốc T
      m3.plateThickMm, // dày 3.0 mm
      [
        { x: 0, y: -m3.boltSpacingMm / 2, r: m3.boltDiaMm / 2 }, // cách tâm 12 mm, mép 6 mm!
        { x: 0, y: m3.boltSpacingMm / 2, r: m3.boltDiaMm / 2 },
      ],
      matPetgM3,
      track,
      `qa9_${st.id}_flange`,
      st.id
    );
    const flangeX = frontEdgeX + st.side * (m3.flangeHeightMm / 2); // [-54..-42] hoặc [+2..+14]
    const flangePos = gPt
      .clone()
      .setX(flangeX)
      .addScaledVector(gNFront, guideHalfT + m3.plateThickMm / 2);
    flange.position.copy(flangePos);
    flange.quaternion.copy(m3Quat);
    bg.add(flange);

    // Gờ khóa chống xoay (anti-rotation lip) tỳ sát mép dọc X=-42 / X=+2 phía trước
    const lip = addBox(
      bg,
      2.5,
      m3.flangeWidthMm,
      3.5,
      frontEdgeX - st.side * 0.2,
      flangePos.y,
      flangePos.z,
      matPetgM3,
      track,
      `qa9_${st.id}_antirot_lip`,
      'printed',
      st.id
    );
    lip.quaternion.copy(m3Quat);
    // Đưa gờ nằm hoàn toàn phía trước mặt vách guide (+N_front)
    lip.position.copy(
      gPt
        .clone()
        .setX(frontEdgeX + st.side * 1.25)
        .addScaledVector(gNFront, guideHalfT + m3.plateThickMm + 1.0)
    );

    // 2×M3 + đai ốc hãm đi qua 2 lỗ Ø3.4 trên mặt bích (giữ sạch đường bóng X[-42,2]!)
    for (const [bIdx, dT] of [-m3.boltSpacingMm / 2, m3.boltSpacingMm / 2].entries()) {
      const bPos = flangePos.clone().addScaledVector(gT, dT);
      const bGrp = new THREE.Group();
      bGrp.name = `qa9_${st.id}_m3_bolt_${bIdx}`;
      tag(bGrp, 'fastener', st.id);
      bGrp.position.copy(bPos);
      bGrp.quaternion.copy(m3Quat);
      const shaft = new THREE.Mesh(track(new THREE.CylinderGeometry(1.5, 1.5, 8.0, 12)), mats.steel);
      shaft.rotation.x = Math.PI / 2;
      shaft.name = `${bGrp.name}_shaft`;
      tag(shaft, 'fastener', st.id);
      const head = new THREE.Mesh(track(new THREE.CylinderGeometry(2.75, 2.75, 2.4, 12)), mats.steel);
      head.rotation.x = Math.PI / 2;
      head.position.z = 3.2;
      head.name = `${bGrp.name}_head`;
      tag(head, 'fastener', st.id);
      const nut = new THREE.Mesh(track(new THREE.CylinderGeometry(2.75, 2.75, 2.2, 6)), mats.brass);
      nut.rotation.x = Math.PI / 2;
      nut.position.z = -3.0;
      nut.name = `${bGrp.name}_nut`;
      tag(nut, 'fastener', st.id);
      bGrp.add(shaft, head, nut);
      bg.add(bGrp);
    }

    // 2. Tay đòn L ngang dày 3 mm, dài ≥ 15 mm vươn ngang ra ngoài rail nâng (X=-58 / X=+18)
    const armOuterX = railFaceX + st.side * 1.5; // -59.5 / +19.5 (hoàn toàn ngoài belt/paddle!)
    const armP0 = flangePos.clone().setX(frontEdgeX + st.side * (m3.flangeHeightMm - 1.5));
    const armP1 = armP0.clone().setX(armOuterX);
    addOrientedBeam(bg, armP0, armP1, m3.plateThickMm, 8.0, matPetgM3, track, `qa9_${st.id}_l_arm`, st.id, 'printed');

    // 3. Thanh giằng nối sâu về mặt ngoài rail nâng cố định (f1_elev_rail_r / l)
    const rAnchor = railAtY(gPt.y - 4.0, armOuterX);
    m3RailAnchorPts[st.id] = rAnchor.clone();
    addOrientedBeam(bg, armP1, rAnchor, 3.0, 8.0, matPetgM3, track, `qa9_${st.id}_depth_arm`, st.id, 'printed');

    // Vòng kẹp ôm chặt rail nâng (bắt M3 ngang X vào rail)
    const clamp = addBox(bg, 3.0, 14.0, 10.0, armOuterX, rAnchor.y, rAnchor.z, matPetgM3, track, `qa9_${st.id}_rail_clamp`, 'printed', st.id);
    clamp.quaternion.copy(m3Quat);
    const rMid = rAnchor.clone().setX(railMidX);
    addBoltAssembly(bg, rMid, 'x', 3.0, 13.0, 5.5, 2.4, st.side, mats.steel, mats.brass, track, `qa9_${st.id}_rail_m3_bolt`, st.id);

    // 4. Gân tam giác dày 3.0 mm tăng cứng góc chữ L (bám sát mặt ngoài ngoài đường bóng!)
    const gA = armP0.clone().addScaledVector(gNFront, 0);
    const gB = armP1.clone();
    const gC = armP1.clone().addScaledVector(gNFront, -24.0);
    // Dựng gân trong mặt phẳng XZ song song tay đòn bằng addOrientedBeam thanh chéo tam giác
    addOrientedBeam(bg, gA.clone().lerp(gB, 0.3), gC, m3.gussetThickMm, 4.5, matPetgM3, track, `qa9_${st.id}_tri_gusset`, st.id, 'printed');

    gM3.add(bg);
  }

  // 2 thanh giằng chéo ngoài đường bóng chống lắc khung trước M3 (X=-59.5 và X=+19.5)
  const rDiag = addOrientedBeam(
    gM3,
    m3RailAnchorPts.M3_LR.clone().add(new THREE.Vector3(-1.5, 0, 0)),
    m3RailAnchorPts.M3_UR.clone().add(new THREE.Vector3(-1.5, 0, 14.0)),
    m3.crossBraceThickMm,
    m3.crossBraceWidthMm,
    matPetgM3,
    track,
    'qa9_m3_cross_brace_right',
    'M3_BR',
    'printed'
  );
  const lDiag = addOrientedBeam(
    gM3,
    m3RailAnchorPts.M3_LL.clone().add(new THREE.Vector3(1.5, 0, 0)),
    m3RailAnchorPts.M3_UL.clone().add(new THREE.Vector3(1.5, 0, 14.0)),
    m3.crossBraceThickMm,
    m3.crossBraceWidthMm,
    matPetgM3,
    track,
    'qa9_m3_cross_brace_left',
    'M3_BL',
    'printed'
  );
  rDiag.userData.qa9Bracket = 'M3_UR';
  lDiag.userData.qa9Bracket = 'M3_UL';

  // =========================================================================
  // DÂY DẪN LẠI W01b_sw_to_ubec & W05b_s3 (hoán đổi khi QA9 bật, tránh P3/P4 ≥ 2 mm!)
  // =========================================================================
  const wireOverridesGroup = new THREE.Group();
  wireOverridesGroup.name = 'qa9_wire_overrides';
  const clipGeo = track(new THREE.TorusGeometry(2.3, 0.75, 6, 12, Math.PI * 1.45));

  const w01bPts = QA9_SPEC.wires.w01bPoints.map((p) => new THREE.Vector3(...p));
  const w01bMesh = new THREE.Mesh(
    track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w01bPts), 28, 1.45, 7, false)),
    matWireW01b
  );
  w01bMesh.name = 'qa9_wire_W01b_rerouted';
  tag(w01bMesh, 'wire', 'W01b');
  wireOverridesGroup.add(w01bMesh);
  QA9_SPEC.wires.w01bClips.forEach((cp, idx) => {
    const clip = new THREE.Mesh(clipGeo, matClip);
    clip.position.set(cp[0], cp[1], cp[2]);
    clip.rotation.set(Math.PI / 2, 0.35, 0);
    clip.name = `qa9_cclip_W01b_${idx}`;
    tag(clip, 'wire', 'W01b');
    wireOverridesGroup.add(clip);
  });

  const w05bPts = QA9_SPEC.wires.w05bPoints.map((p, idx, arr) =>
    idx === arr.length - 1 ? new THREE.Vector3(p[0], s3PivotY - 2, p[2]) : new THREE.Vector3(...p)
  );
  const w05bMesh = new THREE.Mesh(
    track(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(w05bPts), 30, 0.85, 7, false)),
    matWireW05b
  );
  w05bMesh.name = 'qa9_wire_W05b_rerouted';
  tag(w05bMesh, 'wire', 'W05b');
  wireOverridesGroup.add(w05bMesh);
  QA9_SPEC.wires.w05bClips.forEach((cp, idx) => {
    const clip = new THREE.Mesh(clipGeo, matClip);
    clip.position.set(cp[0], cp[1], cp[2]);
    clip.rotation.set(Math.PI / 2, 0.35, 0);
    clip.name = `qa9_cclip_W05b_${idx}`;
    tag(clip, 'wire', 'W05b');
    wireOverridesGroup.add(clip);
  });

  // =========================================================================
  // 7 NHÃN 3D SPRITE (P1, P2 dời, P3, P4, M3 máng lên, S4 tay cờ, S1 máng xả)
  // =========================================================================
  const labelsGrp = new THREE.Group();
  labelsGrp.name = 'qa9_labels_group';
  const labelSpecs: [string, string, string, [number, number, number]][] = [
    ['P1 · s40', '#0f766e', '#5eead4', [-44, 338, -12]],
    ['P2 · (32,-138)', '#0369a1', '#7dd3fc', [36, 326, -138]],
    ['P3 · s190', '#6d28d9', '#c4b5fd', [88, 322, -82]],
    ['P4 · s340', '#b45309', '#fcd34d', [122, 294, 60]],
    ['M3 · máng lên', '#be123c', '#fda4af', [-20, 265, 130]],
    ['S4 · tay cờ', '#ea580c', '#fed7aa', [-92, 286, -18]],
    ['S1 · máng xả', '#1d4ed8', '#93c5fd', [100, 232, 165]],
  ];
  labelSpecs.forEach(([txt, bg, border, pos], idx) => {
    const sp = createLabelSprite(txt, bg, border, track, `qa9_label_${idx}`);
    sp.position.set(pos[0], pos[1], pos[2]);
    labelsGrp.add(sp);
  });
  group.add(labelsGrp);

  return {
    group,
    wireOverridesGroup,
    setLabelsVisible: (visible: boolean) => {
      labelsGrp.visible = visible;
    },
  };
}
