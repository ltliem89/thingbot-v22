/**
 * QA10 · Dựng 3D hộp số M4 hai tỷ số (duỗi 1:1 / nâng 8:1) chọn theo chiều quay.
 * Hệ tọa độ robot F1 (mm): trục quay song song X, mặt phẳng bánh răng Y–Z.
 * Vị trí tâm lấy từ solveM4DualLayout() — không gõ tay tọa độ.
 */
import * as THREE from 'three';
import {
  M4_DUAL_SPEC,
  pitchR,
  solveM4DualLayout,
  spoolEffectiveRadii,
  tipR,
  type M4DualGear,
  type M4DualPathId,
  type M4DualSimFrame,
} from '../domain/m4DualRatioGearbox';

export interface M4DualGearboxHandle {
  group: THREE.Group;
  /** Đặt tư thế theo một khung mô phỏng (góc tang, góc cần lắc, nhánh ăn khớp, lẫy) */
  applyFrame: (frame: Pick<M4DualSimFrame, 'drumAngleDeg' | 'armAngleDeg' | 'engagedPath' | 'pawlsEngaged'>) => void;
  dispose: () => void;
}

const DEG = Math.PI / 180;

function spurGear(g: Pick<M4DualGear, 'teeth' | 'module' | 'faceWidthMm'>, mat: THREE.Material, boreR = 2.5) {
  const rp = pitchR(g);
  const ro = tipR(g);
  const rr = Math.max(boreR + 0.8, rp - 1.25 * g.module);
  const shape = new THREE.Shape();
  const steps = g.teeth * 4;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const ph = i % 4;
    const r = ph === 1 || ph === 2 ? ro : rr;
    // Hình trong mặt phẳng (Y, Z): shape.x → Y, shape.y → Z
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: g.faceWidthMm, bevelEnabled: false });
  geo.translate(0, 0, -g.faceWidthMm / 2);
  // (x, y, z) → (X = z, Y = x, Z = y): trục đùn thành trục X, hình nằm trong mặt Y–Z
  const m = new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);
  geo.applyMatrix4(m);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function rodX(r: number, x0: number, x1: number, mat: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, Math.abs(x1 - x0), 16), mat);
  mesh.rotation.z = Math.PI / 2;
  mesh.position.x = (x0 + x1) / 2;
  return mesh;
}

export function buildM4DualGearbox(): M4DualGearboxHandle {
  const S = M4_DUAL_SPEC;
  const G = S.gears;
  const L = solveM4DualLayout();
  const group = new THREE.Group();
  group.name = 'qa10_m4_dual_gearbox';

  const geos: THREE.BufferGeometry[] = [];
  const mats = {
    steel: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.25, metalness: 0.9 }),
    pomA: new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5, metalness: 0.05 }),
    pomB: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5, metalness: 0.05 }),
    planet: new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.05 }),
    arm: new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.5, metalness: 0.1 }),
    drum: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.2 }),
    cableL: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 }),
    cableE: new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.6 }),
    plate: new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.25, depthWrite: false }),
    pawl: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.3, metalness: 0.7 }),
  };
  const track = <T extends THREE.Mesh>(m: T): T => {
    geos.push(m.geometry);
    return m;
  };
  const midX = (g: M4DualGear) => (g.layerX[0] + g.layerX[1]) / 2;
  const at = (obj: THREE.Object3D, yz: [number, number], x = 0) => {
    obj.position.set(x, yz[0], yz[1]);
    return obj;
  };

  // --- Trục M4 + mặt trời ---
  const sunPivot = at(new THREE.Group(), L.O);
  const sun = track(spurGear(G.sun, mats.steel));
  sun.position.x = midX(G.sun);
  sunPivot.add(sun);
  sunPivot.add(track(rodX(2.5, 33, 51, mats.steel)));
  group.add(sunPivot);

  // --- Cần lắc + hành tinh (quay quanh trục M4) ---
  const armPivot = at(new THREE.Group(), L.O);
  armPivot.name = 'qa10_swing_arm';
  const armLen = L.rSunPlanet;
  const armBar = track(new THREE.Mesh(new THREE.BoxGeometry(S.armCheekX[1] - S.armCheekX[0], armLen + 8, 8), mats.arm));
  armBar.position.set((S.armCheekX[0] + S.armCheekX[1]) / 2, armLen / 2, 0); // má cần lắc phía ngoài, hướng +Y cục bộ
  armPivot.add(armBar);
  const planetHolder = new THREE.Group();
  planetHolder.position.set(0, armLen, 0);
  const planet = track(spurGear(G.planet, mats.planet, 2.0));
  planet.position.x = midX(G.planet);
  planetHolder.add(planet);
  planetHolder.add(track(rodX(2.0, G.planet.layerX[0] - 0.5, S.armCheekX[1], mats.steel)));
  armPivot.add(planetHolder);
  group.add(armPivot);

  // --- Trục bậc A (A1 18T + A2 36T) ---
  const aPivot = at(new THREE.Group(), L.A);
  const a1 = track(spurGear(G.a1, mats.pomA));
  a1.position.x = midX(G.a1);
  const a2 = track(spurGear(G.a2, mats.steel));
  a2.position.x = midX(G.a2);
  aPivot.add(a1, a2, track(rodX(2.5, S.shaftAX[0], S.shaftAX[1], mats.steel)));
  group.add(aPivot);

  // --- Trục bậc B (B1 45T + B2 20T m0.6) ---
  const bPivot = at(new THREE.Group(), L.B);
  const b1 = track(spurGear(G.b1, mats.pomB));
  b1.position.x = midX(G.b1);
  const b2 = track(spurGear(G.b2, mats.steel));
  b2.position.x = midX(G.b2);
  bPivot.add(b1, b2, track(rodX(2.5, S.shaftBX[0], S.shaftBX[1], mats.steel)));
  group.add(bPivot);

  // --- Trục tang: 36T (A), 64T (B), cóc 18T, rãnh L r13 & rãnh E r6,2 ---
  const drumPivot = at(new THREE.Group(), L.D);
  drumPivot.name = 'qa10_drum';
  const gda = track(spurGear(G.gDA, mats.pomA));
  gda.position.x = midX(G.gDA);
  const gdb = track(spurGear(G.gDB, mats.pomB));
  gdb.position.x = midX(G.gDB);
  const ratchet = track(spurGear({ teeth: S.ratchetTeeth, module: 1.0, faceWidthMm: S.ratchetX[1] - S.ratchetX[0] }, mats.steel));
  ratchet.position.x = (S.ratchetX[0] + S.ratchetX[1]) / 2;
  drumPivot.add(gda, gdb, ratchet, track(rodX(2.5, S.drumShaftX[0], S.drumShaftX[1], mats.steel)));
  const { rLiftMm, rExtendMm } = spoolEffectiveRadii();
  const addSpool = (x: [number, number], core: number, coil: number, flangeR: number, coilMat: THREE.Material) => {
    const w = x[1] - x[0];
    const coreMesh = track(rodX(core, x[0], x[1], mats.drum));
    drumPivot.add(coreMesh);
    for (const fx of [x[0] - 0.75, x[1] + 0.75]) {
      const fl = track(rodX(flangeR, fx - 0.75, fx + 0.75, mats.drum));
      drumPivot.add(fl);
    }
    drumPivot.add(track(rodX(coil, x[0] + 1, x[0] + 1 + w * 0.55, coilMat)));
  };
  addSpool(S.liftSpoolX, S.liftSpoolCoreR, rLiftMm, S.liftSpoolCoreR + 5, mats.cableL);
  addSpool(S.extendSpoolX, S.extendSpoolCoreR, rExtendMm, S.extendSpoolCoreR + 5, mats.cableE);
  group.add(drumPivot);

  // --- 2 lẫy cóc lệch 10° (S5 nhấc khi duỗi) ---
  const pawls: THREE.Group[] = [];
  for (const side of [1, -1] as const) {
    const p = new THREE.Group();
    const ang = (side > 0 ? 35 : 145) * DEG;
    const rr = 9 + 6;
    p.position.set((S.ratchetX[0] + S.ratchetX[1]) / 2, L.D[0] + rr * Math.cos(ang), L.D[1] + rr * Math.sin(ang));
    const body = track(new THREE.Mesh(new THREE.BoxGeometry(4, 3, 10), mats.pawl));
    body.position.z = -side * 4;
    p.add(body);
    pawls.push(p);
    group.add(p);
  }

  // --- Tấm giữa & tấm trong (trong suốt); ổ ngoài nằm trên gối post_left X[45,51] ---
  const yzPts = [L.O, L.A, L.B, L.D];
  const yMin = Math.min(...yzPts.map((p) => p[0])) - 30;
  const yMax = Math.max(...yzPts.map((p) => p[0])) + 30;
  const zMin = Math.min(...yzPts.map((p) => p[1])) - 30;
  const zMax = Math.max(...yzPts.map((p) => p[1])) + 30;
  for (const px of [S.midPlateX, S.innerPlateX]) {
    const plate = track(new THREE.Mesh(new THREE.BoxGeometry(px[1] - px[0], yMax - yMin, zMax - zMin), mats.plate));
    plate.position.set((px[0] + px[1]) / 2, (yMin + yMax) / 2, (zMin + zMax) / 2);
    plate.renderOrder = 2;
    group.add(plate);
  }

  // Góc cần lắc: hướng +Y cục bộ quay tới góc θ (đo từ +Y sang +Z) ⇒ rotation.x = θ
  let armDeg = L.armAngleB / DEG;
  const zSun = G.sun.teeth;
  const applyFrame: M4DualGearboxHandle['applyFrame'] = (f) => {
    const drum = f.drumAngleDeg * DEG;
    drumPivot.rotation.x = drum;
    // Hai trục bậc luôn ăn với tang: ω_A = −ω_tang·z_GDA/z_A2, ω_B = −ω_tang·z_GDB/z_B2
    const aAng = -drum * (G.gDA.teeth / G.a2.teeth);
    const bAng = -drum * (G.gDB.teeth / G.b2.teeth);
    aPivot.rotation.x = aAng;
    bPivot.rotation.x = bAng;
    armDeg = f.armAngleDeg;
    armPivot.rotation.x = armDeg * DEG;
    const path: M4DualPathId | null = f.engagedPath;
    if (path) {
      // Hành tinh ăn nhánh đang chọn: ω_P = −ω_X1·z_X1/z_P ; mặt trời: ω_S = −ω_P·z_P/z_S (tương đối cần lắc, cần lắc đứng yên khi ăn khớp)
      const x1Ang = path === 'A' ? aAng : bAng;
      const z1 = path === 'A' ? G.a1.teeth : G.b1.teeth;
      const pAng = -x1Ang * (z1 / G.planet.teeth);
      planet.rotation.x = pAng;
      sun.rotation.x = -pAng * (G.planet.teeth / zSun);
    }
    for (const [i, p] of pawls.entries()) p.rotation.x = f.pawlsEngaged ? 0 : (i === 0 ? 0.45 : -0.45);
  };
  applyFrame({ drumAngleDeg: 0, armAngleDeg: armDeg, engagedPath: 'B', pawlsEngaged: true });

  return {
    group,
    applyFrame,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    },
  };
}
