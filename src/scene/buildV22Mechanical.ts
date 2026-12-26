import * as THREE from 'three';
import { paddlePoseV22, pulleyPitchRadius } from '../domain/transmission';
import { buildFanrocFieldScene } from './field';

export interface V22MechKinematics {
  playing: boolean;
  beltS: number; // 0..512 mm
  driveSpeed: number; // m/s signed
  turnRate: number; // rad/s signed
  casterYawRad: number; // live caster swivel angle
  chuteAngleDeg: number; // -57.6..82 deg
  flagArmDeg: number; // 0 (stowed down) .. 95 (deployed forward)
  mastExtMm: number; // 0..260 mm
  dischargePhase: number; // 0..1 (1-ball sequential 2-finger S3 cycle)
  explode: number; // 0..1
  wheelAngleL: number;
  wheelAngleR: number;
}

export interface V22MechHandle {
  root: THREE.Group;
  applyKinematics: (k: V22MechKinematics) => void;
  setShowField: (show: boolean) => void;
  setShowEnvelope: (show: boolean) => void;
  setShowKeepout: (show: boolean) => void;
  setShowShell: (show: boolean) => void;
  dispose: () => void;
}

const DEG = Math.PI / 180;

/** Creates a true CLOSED GT2 belt loop extruded along X (width = w) in the YZ plane. */
function createClosedBeltLoop(
  y1: number,
  z1: number,
  r1: number,
  y2: number,
  z2: number,
  r2: number,
  widthX: number,
  thickness = 2.2
): THREE.BufferGeometry {
  const dy = y2 - y1;
  const dz = z2 - z1;
  const C = Math.hypot(dy, dz);
  const baseAng = Math.atan2(dy, dz); // angle in (Z, Y) plane
  const alpha = Math.asin(Math.max(-0.99, Math.min(0.99, (r1 - r2) / C)));

  const buildContour = (ro1: number, ro2: number): THREE.Vector2[] => {
    const pts: THREE.Vector2[] = [];
    const steps = 20;
    // Arc around pulley 1 (back side)
    const a1Start = baseAng + Math.PI / 2 - alpha;
    const a1End = baseAng + (3 * Math.PI) / 2 + alpha;
    for (let i = 0; i <= steps; i++) {
      const a = a1Start + ((a1End - a1Start) * i) / steps;
      pts.push(new THREE.Vector2(z1 + Math.cos(a) * ro1, y1 + Math.sin(a) * ro1));
    }
    // Arc around pulley 2 (front side)
    const a2Start = baseAng - Math.PI / 2 + alpha;
    const a2End = baseAng + Math.PI / 2 - alpha;
    for (let i = 0; i <= steps; i++) {
      const a = a2Start + ((a2End - a2Start) * i) / steps;
      pts.push(new THREE.Vector2(z2 + Math.cos(a) * ro2, y2 + Math.sin(a) * ro2));
    }
    return pts;
  };

  const outerPts = buildContour(r1 + thickness, r2 + thickness);
  const innerPts = buildContour(r1, r2);

  const shape = new THREE.Shape(outerPts);
  const hole = new THREE.Path(innerPts);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: widthX,
    bevelEnabled: false,
    curveSegments: 12,
  });
  // Extrude is in XY (our Z,Y) extending along +Z -> rotate Y so shape X->+Z, shape Y->+Y, extrude Z->+X
  geo.translate(0, 0, -widthX / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Creates a true toothed spur gear / pulley silhouette extruded along X. */
function createToothedWheel(
  teeth: number,
  pitchR: number,
  widthX: number,
  toothDepth = 1.6,
  boreR = 2.5
): THREE.BufferGeometry {
  const outer = pitchR + toothDepth * 0.45;
  const root = Math.max(boreR + 1.5, pitchR - toothDepth * 0.55);
  const shape = new THREE.Shape();
  const total = teeth * 4;
  for (let i = 0; i <= total; i++) {
    const a = (i / total) * Math.PI * 2;
    const phase = i % 4;
    const r = phase === 1 || phase === 2 ? outer : root;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, { depth: widthX, bevelEnabled: false });
  geo.translate(0, 0, -widthX / 2);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Positions a cylinder/segment connecting exact world points A and B (zero GC). */
const _segDir = new THREE.Vector3();
const _segMid = new THREE.Vector3();
const _upY = new THREE.Vector3(0, 1, 0);
function orientSegment(mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) {
  _segMid.addVectors(a, b).multiplyScalar(0.5);
  _segDir.subVectors(b, a);
  const len = _segDir.length();
  mesh.position.copy(_segMid);
  mesh.scale.set(1, Math.max(0.001, len), 1);
  if (len > 1e-4) {
    _segDir.divideScalar(len);
    mesh.quaternion.setFromUnitVectors(_upY, _segDir);
  }
}

export function buildV22MechanicalRobot(): V22MechHandle {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  const root = new THREE.Group();
  const robot = new THREE.Group();
  root.add(robot);

  // Materials (authentic hardware PBR palette)
  const matFrame = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.25 }));
  const matAlu = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.85 }));
  const matSteel = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.92 }));
  const matBearing = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.95 }));
  const matYellowTT = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.36, metalness: 0.05 }));
  const matTire = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.02 }));
  const matBelt = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.04 }));
  const matPaddle = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55, metalness: 0.05 }));
  const matFoam = track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.85, metalness: 0.02 }));
  const matPET = track(new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.16, metalness: 0.05, transparent: true, opacity: 0.42, depthWrite: false }));
  const matPCB = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.42, metalness: 0.18 }));
  const matBattery = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.3 }));
  const matServoBlk = track(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.48, metalness: 0.1 }));
  const matServoBlu = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.08 }));
  const matFlagRed = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 }));
  const matFlagGold = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }));
  const matBallGreen = track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3 }));
  const matCable = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.85 }));
  const matBrass = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.82 }));
  const matRedLock = track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4, metalness: 0.3 }));
  const matShell = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45, metalness: 0.08, transparent: true, opacity: 0.25, depthWrite: false }));

  // Sub-groups for clean explode & animation
  const gChassis = new THREE.Group();
  const gDrive = new THREE.Group();
  const gElectric = new THREE.Group();
  const gIntake = new THREE.Group();
  const gHopper = new THREE.Group();
  const gChute = new THREE.Group();
  const gFlag = new THREE.Group();
  const gClimb = new THREE.Group();
  const gShell = new THREE.Group();
  const gKeepout = new THREE.Group();
  robot.add(gChassis, gDrive, gElectric, gIntake, gHopper, gChute, gFlag, gClimb, gShell, gKeepout);

  const addBox = (
    parent: THREE.Object3D,
    sx: number,
    sy: number,
    sz: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material
  ) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(sx, sy, sz)), mat);
    m.position.set(x, y, z);
    m.castShadow = mat !== matPET && mat !== matShell;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const addCylX = (
    parent: THREE.Object3D,
    r: number,
    lenX: number,
    x: number,
    y: number,
    z: number,
    mat: THREE.Material,
    seg = 24
  ) => {
    const g = track(new THREE.CylinderGeometry(r, r, lenX, seg));
    g.rotateZ(Math.PI / 2);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const addBearing = (parent: THREE.Object3D, x: number, y: number, z: number) => {
    const outer = addCylX(parent, 8, 5, x, y, z, matBearing, 20);
    addCylX(parent, 3.2, 5.2, x, y, z, matTire, 16);
    return outer;
  };

  // =========================================================================
  // 1. CHASSIS (Inboard rails at X=±82 mm -> ZERO collision with Ø56 casters at X=±116!)
  // =========================================================================
  // Twin main longitudinal rails (Z=-145..+95, Y=7..62 => 5 mm effective clearance after 2 mm EVA sink!)
  addBox(gChassis, 4, 55, 240, 82, 34.5, -25, matFrame);
  addBox(gChassis, 4, 55, 240, -82, 34.5, -25, matFrame);
  // Bottom deck plate connecting both rails
  addBox(gChassis, 168, 4, 210, 0, 9, -25, matFrame);
  // Crossbars (rear, center, front caster bridge)
  addBox(gChassis, 168, 12, 10, 0, 56, -138, matAlu);
  addBox(gChassis, 168, 12, 10, 0, 56, -30, matAlu);
  // Front caster outrigger arms spanning X=-134..+134 at Y=39 (strictly ABOVE caster Ø56 wheel/fork zone Y=0..35!)
  addBox(gChassis, 268, 6, 36, 0, 38, 80, matAlu);
  // Vertical gussets tying outrigger firmly down into main chassis rails
  addBox(gChassis, 6, 28, 30, 82, 23, 80, matAlu);
  addBox(gChassis, 6, 28, 30, -82, 23, 80, matAlu);
  // Front intake comb mounting brackets (PET1 is BOLTED firmly, zero floating!)
  addBox(gChassis, 6, 32, 30, 82, 21, 98, matFrame);
  addBox(gChassis, 6, 32, 30, -82, 21, 98, matFrame);

  // =========================================================================
  // 2. DIFFERENTIAL DRIVE (Ø65 wheels at X=±128, Y=32.5, Z=-70) + SWIVEL CASTERS (X=±116, Z=+80)
  // =========================================================================
  const makeDriveWheel = (sign: 1 | -1) => {
    const grp = new THREE.Group();
    grp.position.set(sign * 128, 32.5, -70);
    // Tire + yellow rim + spokes so rotation is unmistakable
    const tire = new THREE.Mesh(track(new THREE.CylinderGeometry(32.5, 32.5, 26, 32)), matTire);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    grp.add(tire);
    const rim = new THREE.Mesh(track(new THREE.CylinderGeometry(24, 24, 26.6, 24)), matYellowTT);
    rim.rotation.z = Math.PI / 2;
    grp.add(rim);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(track(new THREE.BoxGeometry(27.2, 4, 20)), matFrame);
      sp.rotation.x = (i * Math.PI) / 3;
      grp.add(sp);
    }
    gDrive.add(grp);
    return grp;
  };
  const wheelL = makeDriveWheel(1);
  const wheelR = makeDriveWheel(-1);

  // Connected TT 1:120 drive motors + continuous Ø5 axles through 625ZZ bearings
  for (const sign of [1, -1] as const) {
    // TT yellow gearbox tucked inboard between rails
    addBox(gDrive, 26, 32, 68, sign * 56, 32.5, -70, matYellowTT);
    // Continuous shaft from TT output directly into wheel hub (X=56..136)
    addCylX(gDrive, 2.5, 82, sign * 96, 32.5, -70, matSteel, 14);
    // 625ZZ bearing seated right on rail X=±82
    addBearing(gDrive, sign * 82, 32.5, -70);
    // Hub collar clamping wheel
    addCylX(gDrive, 6.5, 8, sign * 112, 32.5, -70, matBrass, 16);
  }

  // Real swivel caster assembly (base plate 37x32 + kingpin + offset fork + Ø24 wheel, total height 35 mm)
  const casterForks: THREE.Group[] = [];
  const casterWheels: THREE.Mesh[] = [];
  for (const sign of [1, -1] as const) {
    // Fixed mounting plate bolted under outrigger arm Y=35
    addBox(gDrive, 32, 3, 37, sign * 116, 33.5, 80, matSteel);
    // Swivel fork group rotating cleanly about Y axis
    const fork = new THREE.Group();
    fork.position.set(sign * 116, 32, 80);
    addCylX(fork, 10, 4, 0, -1, 0, matSteel, 18).rotation.set(0, 0, 0);
    // Side fork arms sloping back by 10 mm trail
    const armL = addBox(fork, 3, 20, 12, 8, -11, -5, matSteel);
    const armR = addBox(fork, 3, 20, 12, -8, -11, -5, matSteel);
    armL.rotation.x = 0.42;
    armR.rotation.x = 0.42;
    // Caster axle + wheel Ø24 (center at Y=12 -> touches floor Y=0 exactly!)
    const cw = new THREE.Mesh(track(new THREE.CylinderGeometry(12, 12, 12, 20)), matTire);
    cw.rotation.z = Math.PI / 2;
    cw.position.set(0, -20, -10);
    cw.castShadow = true;
    fork.add(cw);
    const cAx = addCylX(fork, 2.2, 20, 0, -20, -10, matSteel, 12);
    cAx.position.set(0, -20, -10);
    gDrive.add(fork);
    casterForks.push(fork);
    casterWheels.push(cw);

    // Ø56 keepout ring visualization (clear of X=±82 rails by 6 mm, inside X=±145 by 1 mm!)
    const ringGeo = track(new THREE.TorusGeometry(28, 1.0, 8, 40));
    ringGeo.rotateX(Math.PI / 2);
    const ring = new THREE.Mesh(
      ringGeo,
      track(new THREE.MeshBasicMaterial({ color: 0x16a34a }))
    );
    ring.position.set(sign * 116, 2.5, 80);
    gKeepout.add(ring);
  }
  gKeepout.visible = false;

  // =========================================================================
  // 3. ELECTRICS (E02 solid tray + ThingBot + EXACTLY 2×18650 in holders + PS2 + Switch)
  // =========================================================================
  // E02 solid 1-piece tray mounted onto chassis crossbars
  addBox(gElectric, 118, 4, 96, 0, 64, -84, matFrame);
  // ThingBot MEO Core+Shield PCB seated on standoffs
  addBox(gElectric, 86, 14, 72, 0, 76, -84, matPCB);
  // Exactly 2 commercial single 18650 holders + 2 cells (side-by-side low & rear for CG balance!)
  for (const x of [-42, 42]) {
    addBox(gElectric, 24, 24, 74, x, 24, -104, matServoBlk);
    const cell = new THREE.Mesh(track(new THREE.CylinderGeometry(9, 9, 65, 18)), matBattery);
    cell.rotation.x = Math.PI / 2;
    cell.position.set(x, 26, -104);
    gElectric.add(cell);
  }
  // PS2 wireless receiver module + master rocker power switch on rear deck
  addBox(gElectric, 44, 18, 28, -32, 78, -28, matServoBlk);
  addBox(gElectric, 22, 16, 26, 56, 72, -132, matRedLock);

  // =========================================================================
  // 4. INTAKE ASSEMBLY (Exact C=220.000 mm, closed GT2 512 belts, M3 48:20, Reversing m1.0 20:28 -> Ø60 roller)
  // =========================================================================
  const bsloY = 42.2415;
  const bsloZ = 20.0;
  const bshiY = 236.0;
  const bshiZ = -84.2;
  const rp36 = pulleyPitchRadius(36); // 11.459 mm
  const rp20 = pulleyPitchRadius(20); // 6.366 mm
  const rp48 = pulleyPitchRadius(48); // 15.279 mm

  // Main angled side plates tying intake directly down onto chassis rails
  const beltAngle = Math.atan2(bshiY - bsloY, bsloZ - bshiZ); // slope
  for (const sign of [1, -1] as const) {
    const px = sign * 86;
    const plate = addBox(gIntake, 4, 26, 248, px, (bsloY + bshiY) / 2, (bsloZ + bshiZ) / 2, matFrame);
    plate.rotation.x = beltAngle;
    // Bearing seats for BSLO and BSHI
    addBearing(gIntake, px, bsloY, bsloZ);
    addBearing(gIntake, px, bshiY, bshiZ);
  }
  // Continuous shafts BSLO and BSHI
  addCylX(gIntake, 2.5, 210, 0, bsloY, bsloZ, matSteel, 16);
  addCylX(gIntake, 2.5, 226, 0, bshiY, bshiZ, matSteel, 16);

  // Twin CLOSED GT2 512 mm belts + 36T toothed pulleys
  const belt512Geo = track(createClosedBeltLoop(bsloY, bsloZ, rp36, bshiY, bshiZ, rp36, 6, 2.2));
  const p36Geo = track(createToothedWheel(36, rp36, 7, 1.5, 2.6));
  const beltPulleys: THREE.Mesh[] = [];
  for (const sign of [1, -1] as const) {
    const bx = sign * 96;
    const bl = new THREE.Mesh(belt512Geo, matBelt);
    bl.position.x = bx;
    bl.castShadow = true;
    gIntake.add(bl);

    const pLo = new THREE.Mesh(p36Geo, matAlu);
    pLo.position.set(bx, bsloY, bsloZ);
    const pHi = new THREE.Mesh(p36Geo, matAlu);
    pHi.position.set(bx, bshiY, bshiZ);
    gIntake.add(pLo, pHi);
    beltPulleys.push(pLo, pHi);
  }

  // 8 Intake paddles spaced EXACTLY 64 mm (32 teeth) moving on corrected paddlePoseV22 loop!
  const paddles: THREE.Mesh[] = [];
  const paddleGeo = track(new THREE.BoxGeometry(176, 3.2, 22));
  for (let i = 0; i < 8; i++) {
    const pm = new THREE.Mesh(paddleGeo, matPaddle);
    pm.castShadow = true;
    gIntake.add(pm);
    paddles.push(pm);
  }

  // M3 motor + CLOSED GT2 190 mm boost belt (48T -> 20T, C=60.341 mm)
  const m3Y = bshiY;
  const m3Z = bshiZ - 60.341;
  addBox(gIntake, 66, 30, 38, -42, m3Y, m3Z, matYellowTT);
  // Structural bracket tying M3 right to left intake plate
  addBox(gIntake, 6, 28, 72, -82, m3Y, bshiZ - 30, matFrame);
  addCylX(gIntake, 2.5, 34, -90, m3Y, m3Z, matSteel, 14);
  const p48M3 = new THREE.Mesh(track(createToothedWheel(48, rp48, 7, 1.5, 2.6)), matAlu);
  p48M3.position.set(-104, m3Y, m3Z);
  const p20M3 = new THREE.Mesh(track(createToothedWheel(20, rp20, 7, 1.5, 2.6)), matAlu);
  p20M3.position.set(-104, bshiY, bshiZ);
  const belt190 = new THREE.Mesh(
    track(createClosedBeltLoop(m3Y, m3Z, rp48, bshiY, bshiZ, rp20, 6, 2.0)),
    matBelt
  );
  belt190.position.x = -104;
  gIntake.add(p48M3, p20M3, belt190);
  beltPulleys.push(p48M3, p20M3);

  // REVERSING JACK (20:20 closed 200 mm belt, C=80.000) -> EXTERNAL m1.0 20T:28T GEAR PAIR (C=24.0 mm, ZERO bearing clash!) -> Ø60 Roller!
  const rolY = 70.65; // δ = 4 mm compression over Y=4.65 PET1 lip
  const rolZ = 88.0;
  // Exact circle-circle intersection: C(BSLO, JP1) = 80.000 mm (L=200 GT2) AND C(JP1, ROL1) = 24.000 mm (m1.0 20:28)
  const jackY = 93.686;
  const jackZ = 81.266;
  const jackShaft = addCylX(gIntake, 2.5, 24, 102, jackY, jackZ, matSteel, 14);
  addBearing(gIntake, 92, jackY, jackZ);
  const p20Bslo = new THREE.Mesh(track(createToothedWheel(20, rp20, 7, 1.4, 2.6)), matAlu);
  p20Bslo.position.set(104, bsloY, bsloZ);
  const p20Jack = new THREE.Mesh(track(createToothedWheel(20, rp20, 7, 1.4, 2.6)), matAlu);
  p20Jack.position.set(104, jackY, jackZ);
  const beltJack = new THREE.Mesh(
    track(createClosedBeltLoop(bsloY, bsloZ, rp20, jackY, jackZ, rp20, 6, 2.0)),
    matBelt
  );
  beltJack.position.x = 104;
  // External reversing spur gear pair m1.0 20T:28T (C=24.0 mm!)
  const gear20 = new THREE.Mesh(track(createToothedWheel(20, 10.0, 6, 2.0, 2.6)), matBrass);
  gear20.position.set(111, jackY, jackZ);
  const gear28 = new THREE.Mesh(track(createToothedWheel(28, 14.0, 6, 2.0, 2.6)), matBrass);
  gear28.position.set(111, rolY, rolZ);
  gIntake.add(jackShaft, p20Bslo, p20Jack, beltJack, gear20, gear28);

  // Foam intake roller Ø60 × 156 mm supported by BOTH bearing brackets (zero floating!)
  const rollerMesh = new THREE.Group();
  rollerMesh.position.set(0, rolY, rolZ);
  const foam = new THREE.Mesh(track(new THREE.CylinderGeometry(30, 30, 156, 28)), matFoam);
  foam.rotation.z = Math.PI / 2;
  foam.castShadow = true;
  rollerMesh.add(foam);
  // Stripe markings so reverse pull-in direction is 100% obvious
  for (let i = 0; i < 4; i++) {
    const st = new THREE.Mesh(track(new THREE.BoxGeometry(156.6, 5, 61)), matAlu);
    st.rotation.x = (i * Math.PI) / 4;
    rollerMesh.add(st);
  }
  gIntake.add(rollerMesh);
  addCylX(gIntake, 2.5, 224, 0, rolY, rolZ, matSteel, 14);
  addBearing(gIntake, 86, rolY, rolZ);
  addBearing(gIntake, -86, rolY, rolZ);
  // Side roller support arms connecting roller bearings firmly down to chassis front brackets
  for (const sign of [1, -1] as const) {
    addBox(gIntake, 4, 62, 16, sign * 86, 48, rolZ - 4, matAlu);
  }

  // PET1 intake comb sheet BOLTED firmly to front mounting brackets (ZERO floating!)
  addBox(gIntake, 168, 2.0, 66, 0, 5.2, 92, matPET);

  // =========================================================================
  // 5. 2×4 FIFO BALL HOPPER + 8 TRACKED BALLS
  // =========================================================================
  addBox(gHopper, 182, 3, 108, 0, 260, -10, matFrame).rotation.x = -0.14;
  addBox(gHopper, 4, 48, 108, 91, 282, -10, matPET).rotation.x = -0.14;
  addBox(gHopper, 4, 48, 108, -91, 282, -10, matPET).rotation.x = -0.14;
  // Middle lane divider wall separating the 2 FIFO columns
  addBox(gHopper, 3, 40, 100, 0, 278, -10, matPET).rotation.x = -0.14;
  // Structural vertical columns connecting hopper solidly down to chassis rails!
  for (const sx of [86, -86]) {
    addBox(gHopper, 8, 206, 12, sx, 162, -26, matAlu);
  }
  const ballGeo = track(new THREE.SphereGeometry(20, 18, 14));
  const hopperBalls: THREE.Mesh[] = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const bm = new THREE.Mesh(ballGeo, matBallGreen);
      bm.position.set(-66 + col * 44, 283 + (1 - row) * 8, -32 + row * 48);
      bm.castShadow = true;
      gHopper.add(bm);
      hopperBalls.push(bm);
    }
  }

  // =========================================================================
  // 6. S1 CHUTE (MG996R -> closed 25:20 belt -> dual-bearing shaft) + S3 2-FINGER SEQUENTIAL GATE
  // =========================================================================
  const chutePivot = new THREE.Group();
  chutePivot.position.set(0, 190, 90);
  gChute.add(chutePivot);
  // Dual-bearing chute shaft S1SH mounted on sturdy side uprights
  addCylX(gChute, 2.5, 204, 0, 190, 90, matSteel, 14);
  for (const sign of [1, -1] as const) {
    addBox(gChute, 6, 136, 14, sign * 86, 124, 90, matAlu);
    addBearing(gChute, sign * 86, 190, 90);
  }
  // S1 MG996R servo + closed 25T:20T GT2 belt (C=30.458 mm exact -> L=106.000 mm)
  const s1Y = 159.542;
  addBox(gChute, 24, 42, 42, 72, s1Y, 90, matServoBlk);
  const p25S1 = new THREE.Mesh(track(createToothedWheel(25, pulleyPitchRadius(25), 6, 1.4, 2.6)), matAlu);
  p25S1.position.set(96, s1Y, 90);
  const p20S1 = new THREE.Mesh(track(createToothedWheel(20, rp20, 6, 1.4, 2.6)), matAlu);
  p20S1.position.set(96, 190, 90);
  const beltS1 = new THREE.Mesh(
    track(createClosedBeltLoop(s1Y, 90, pulleyPitchRadius(25), 190, 90, rp20, 6, 1.8)),
    matBelt
  );
  beltS1.position.x = 96;
  gChute.add(p25S1, p20S1, beltS1);

  // Chute trough L=180 mm (attached directly to chutePivot!)
  addBox(chutePivot, 56, 3, 180, 0, 0, 90, matAlu);
  addBox(chutePivot, 3, 30, 180, 28, 15, 90, matFrame);
  addBox(chutePivot, 3, 30, 180, -28, 15, 90, matFrame);
  // S3 SG90 escapement gate servo mounted on chute side wall
  addBox(chutePivot, 14, 24, 28, 36, 22, 72, matServoBlu);
  // Sequential 2-finger escapement gates spaced 51 mm (thickness 6 -> clear gap 45 mm!)
  const s3RearFinger = addBox(chutePivot, 50, 28, 6, 0, 22, 36, matPaddle);
  const s3FrontFinger = addBox(chutePivot, 50, 28, 6, 0, 22, 87, matRedLock);
  // Demo ball rolling down chute during discharge phase
  const demoDischargeBall = new THREE.Mesh(ballGeo, matBallGreen);
  demoDischargeBall.visible = false;
  chutePivot.add(demoDischargeBall);

  // =========================================================================
  // 7. TRUE PARALLELOGRAM FLAG ARM (S4 20:30 + S2 clamp -> FLAG STAYS 0° UPRIGHT!)
  // =========================================================================
  // Sturdy flag tower bolted to left chassis rail
  addBox(gFlag, 14, 286, 22, -104, 188, -10, matFrame);
  addBearing(gFlag, -104, 330, -10);
  // S4 MG996R servo + closed 20T:30T belt (C=71.930 mm exact -> L=194.000 mm)
  const s4Y = 258.07;
  addBox(gFlag, 24, 42, 42, -96, s4Y, -10, matServoBlk);
  const p20S4 = new THREE.Mesh(track(createToothedWheel(20, rp20, 6, 1.4, 2.6)), matAlu);
  p20S4.position.set(-116, s4Y, -10);
  const p30S4 = new THREE.Mesh(track(createToothedWheel(30, pulleyPitchRadius(30), 6, 1.4, 2.6)), matAlu);
  p30S4.position.set(-116, 330, -10);
  const beltS4 = new THREE.Mesh(
    track(createClosedBeltLoop(s4Y, -10, rp20, 330, -10, pulleyPitchRadius(30), 6, 1.8)),
    matBelt
  );
  beltS4.position.x = -116;
  gFlag.add(p20S4, p30S4, beltS4);

  // Parallelogram 4-bar linkage (pivot at X=-110, Y=330, Z=-10; arm length L=210 mm)
  const flagArmLen = 210;
  const flagPivotY = 330;
  const flagPivotZ = -10;
  const flagMainArm = new THREE.Group();
  flagMainArm.position.set(-108, flagPivotY, flagPivotZ);
  addBox(flagMainArm, 8, flagArmLen, 10, 0, -flagArmLen / 2, 0, matAlu);
  gFlag.add(flagMainArm);

  // Parallel guide link (offset +18 mm Z, mathematically coupled to stay parallel!)
  const flagTieArm = new THREE.Group();
  flagTieArm.position.set(-100, flagPivotY, flagPivotZ + 18);
  addBox(flagTieArm, 5, flagArmLen, 6, 0, -flagArmLen / 2, 0, matSteel);
  gFlag.add(flagTieArm);

  // Upright flag clamp head + S2 SG90 + Vietnam Flag (ALWAYS VERTICAL 0° WORLD TILT!)
  const flagHead = new THREE.Group();
  addBox(flagHead, 30, 26, 26, 0, 0, 6, matFrame);
  addBox(flagHead, 16, 24, 22, 18, 2, 4, matServoBlu); // S2 SG90 clamp
  const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(4, 4, 135, 14)), matAlu);
  pole.position.set(0, 68, 12);
  flagHead.add(pole);
  const leaf = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 60, 90)), matFlagRed);
  leaf.position.set(0, 105, 57);
  flagHead.add(leaf);
  const star = new THREE.Mesh(track(new THREE.CylinderGeometry(14, 14, 3.2, 5)), matFlagGold);
  star.rotation.z = Math.PI / 2;
  star.position.set(0, 105, 57);
  flagHead.add(star);
  gFlag.add(flagHead);

  // =========================================================================
  // 8. TELESCOPING MAST + BRIDGED M4 WINCH (0 GAP!) + DUAL-PAWL 18T RATCHET + DYNAMIC 2-FALL CABLE
  // =========================================================================
  // Outer fixed mast tube (380 mm tall -> 120 mm overlap at h=260 mm!)
  addBox(gClimb, 22, 380, 22, 0, 210, -124, matAlu);
  // Base flange bolted squarely to chassis deck
  addBox(gClimb, 64, 8, 36, 0, 22, -124, matFrame);

  // M4 TT motor + closed 20T:80T (4:1, C=54.626 mm exact -> L=216.000 mm) + CONTINUOUS DRSH axle!
  const m4Y = 60.374;
  addBox(gClimb, 44, 30, 70, 16, m4Y, -98, matYellowTT);
  const drshY = 115;
  const drshZ = -98;
  // Continuous shaft spanning X=-34..+64 (completely ELIMINATES partial-16's 14.5 mm gap!)
  addCylX(gClimb, 2.5, 102, 16, drshY, drshZ, matSteel, 16);
  addBearing(gClimb, -24, drshY, drshZ);
  addBearing(gClimb, 42, drshY, drshZ);
  addBox(gClimb, 6, 70, 22, -24, 82, drshZ, matFrame);
  addBox(gClimb, 6, 70, 22, 42, 82, drshZ, matFrame);
  // Drum radius 15 mm centered on DRSH
  const winchDrum = new THREE.Mesh(track(new THREE.CylinderGeometry(15, 15, 24, 24)), matBrass);
  winchDrum.rotation.z = Math.PI / 2;
  winchDrum.position.set(0, drshY, drshZ);
  gClimb.add(winchDrum);
  // 20T:80T winch GT2 reduction (closed belt!)
  const p20M4 = new THREE.Mesh(track(createToothedWheel(20, rp20, 7, 1.4, 2.6)), matAlu);
  p20M4.position.set(55, m4Y, drshZ);
  const p80M4 = new THREE.Mesh(track(createToothedWheel(80, pulleyPitchRadius(80), 7, 1.5, 2.6)), matAlu);
  p80M4.position.set(55, drshY, drshZ);
  const beltM4 = new THREE.Mesh(
    track(createClosedBeltLoop(m4Y, drshZ, rp20, drshY, drshZ, pulleyPitchRadius(80), 6, 2.0)),
    matBelt
  );
  beltM4.position.x = 55;
  addCylX(gClimb, 2.5, 26, 46, m4Y, drshZ, matSteel, 12);
  gClimb.add(p20M4, p80M4, beltM4);

  // 18T ratchet wheel + DUAL offset pawls (1.31 mm max drop!) + S5 release servo
  const ratchetWheel = new THREE.Mesh(track(createToothedWheel(18, 18, 6, 3.2, 2.6)), matSteel);
  ratchetWheel.position.set(28, drshY, drshZ);
  gClimb.add(ratchetWheel);
  addBox(gClimb, 5, 16, 12, 28, drshY + 21, drshZ - 8, matRedLock); // Pawl 1
  addBox(gClimb, 5, 16, 12, 28, drshY + 18, drshZ + 12, matRedLock); // Pawl 2 (half-pitch offset)
  addBox(gClimb, 22, 34, 34, 62, 146, -68, matServoBlk); // S5 cam servo

  // Inner sliding mast tube (moves vertically 0..260 mm)
  const mastUpper = new THREE.Group();
  addBox(mastUpper, 15, 360, 15, 0, 260, -124, matSteel);
  // Hook saddle + passive latch at top
  addBox(mastUpper, 86, 16, 42, 0, 444, -124, matFrame);
  addBox(mastUpper, 8, 22, 30, -34, 434, -124, matRedLock);
  addBox(mastUpper, 8, 22, 30, 34, 434, -124, matRedLock);
  // Moving pulley mounted to lower end of inner mast
  const movPul = addCylX(mastUpper, 10, 8, 0, 150, -108, matBrass, 18);
  movPul.name = 'MOV_PUL';
  gClimb.add(mastUpper);

  // Fixed top guide pulley on outer mast + dynamic 2-fall steel cable segments!
  addCylX(gClimb, 10, 8, 0, 398, -108, matBrass, 18);
  const cabGeo = track(new THREE.CylinderGeometry(1.2, 1.2, 1, 8));
  const cabSeg1 = new THREE.Mesh(cabGeo, matCable); // drum -> top pulley
  const cabSeg2 = new THREE.Mesh(cabGeo, matCable); // top pulley -> moving pulley
  const cabSeg3 = new THREE.Mesh(cabGeo, matCable); // moving pulley -> frame anchor
  gClimb.add(cabSeg1, cabSeg2, cabSeg3);
  const pDrum = new THREE.Vector3(0, drshY + 15, drshZ);
  const pTop = new THREE.Vector3(0, 398, -108);
  const pMov = new THREE.Vector3(0, 150, -108);
  const pAnch = new THREE.Vector3(0, 398, -96);

  // Subtle safety protective polycarbonate shell panels
  addBox(gShell, 286, 120, 2, 0, 110, 134, matShell);
  addBox(gShell, 286, 120, 2, 0, 110, -148, matShell);

  // Legal competition envelope 300 x 500 x 300 wireframe
  const envBox = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(track(new THREE.BoxGeometry(300, 500, 300)))),
    track(new THREE.LineBasicMaterial({ color: 0xdc2626 }))
  );
  envBox.position.set(0, 250, -6);
  envBox.visible = false;
  robot.add(envBox);

  // Full FANROC T01 arena
  const fanroc = buildFanrocFieldScene();
  fanroc.group.visible = false;
  root.add(fanroc.group);
  track(fanroc);

  // Explode vectors per sub-assembly
  const explodeGroups: [THREE.Group, THREE.Vector3][] = [
    [gChassis, new THREE.Vector3(0, -40, 0)],
    [gDrive, new THREE.Vector3(0, -20, -40)],
    [gElectric, new THREE.Vector3(0, 15, -75)],
    [gIntake, new THREE.Vector3(0, 0, 85)],
    [gHopper, new THREE.Vector3(0, 95, 0)],
    [gChute, new THREE.Vector3(0, 40, 120)],
    [gFlag, new THREE.Vector3(-110, 20, 20)],
    [gClimb, new THREE.Vector3(0, 30, -110)],
  ];

  const applyKinematics = (k: V22MechKinematics) => {
    for (const [grp, vec] of explodeGroups) {
      grp.position.copy(vec).multiplyScalar(k.explode);
    }

    // Differential drive wheel spin (independent L and R!)
    wheelL.rotation.x = k.wheelAngleL;
    wheelR.rotation.x = k.wheelAngleR;

    // Swivel casters actually track steering yaw and roll!
    for (let i = 0; i < casterForks.length; i++) {
      casterForks[i].rotation.y = k.casterYawRad;
      casterWheels[i].rotation.x = k.wheelAngleL * (32.5 / 12);
    }

    // Intake belt pulleys + 8 paddles on exact C=220.000 mm / 36T / 512 mm GT2 loop
    const pulleyAngle = k.beltS / rp36;
    beltPulleys[0].rotation.x = -pulleyAngle;
    beltPulleys[1].rotation.x = -pulleyAngle;
    beltPulleys[2].rotation.x = -pulleyAngle;
    beltPulleys[3].rotation.x = -pulleyAngle;
    beltPulleys[4].rotation.x = -pulleyAngle * (20 / 48); // M3 48T
    beltPulleys[5].rotation.x = -pulleyAngle; // M3 20T

    // Jack + external reversing m1.0 20T:28T gears -> roller pulls BALLS INWARD (-Z)!
    p20Bslo.rotation.x = -pulleyAngle;
    p20Jack.rotation.x = -pulleyAngle;
    gear20.rotation.x = -pulleyAngle;
    gear28.rotation.x = pulleyAngle * (20 / 28); // OPPOSITE sign = PULL IN!
    rollerMesh.rotation.x = pulleyAngle * (20 / 28);

    for (let i = 0; i < 8; i++) {
      const pose = paddlePoseV22((k.beltS + i * 64) % 512);
      paddles[i].position.set(0, pose.y, pose.z);
      paddles[i].rotation.x = pose.rotDeg * DEG;
    }

    // Chute angle (82 stowed upright -> -57.6 orange discharge)
    chutePivot.rotation.x = -k.chuteAngleDeg * DEG;

    // Sequential 2-finger S3 discharge cycle (0 = both closed, 0.1..0.3 rear closes, 0.3..0.6 front opens & ball rolls!)
    const ph = k.dischargePhase;
    if (ph <= 0.001) {
      s3RearFinger.position.y = 22;
      s3FrontFinger.position.y = 22;
      demoDischargeBall.visible = false;
    } else if (ph < 0.25) {
      s3RearFinger.position.y = 22;
      s3FrontFinger.position.y = 22;
      demoDischargeBall.visible = true;
      demoDischargeBall.position.set(0, 21, 62);
    } else if (ph < 0.7) {
      s3RearFinger.position.y = 22;
      s3FrontFinger.position.y = 56; // front finger lifts!
      demoDischargeBall.visible = true;
      const t = (ph - 0.25) / 0.45;
      demoDischargeBall.position.set(0, 21, 62 + t * 130);
    } else {
      s3RearFinger.position.y = 22;
      s3FrontFinger.position.y = 22;
      demoDischargeBall.visible = false;
    }

    // TRUE PARALLELOGRAM FLAG ARM: arm swings forward, flagHead stays STRICTLY 0° UPRIGHT!
    const armRad = k.flagArmDeg * DEG;
    flagMainArm.rotation.x = -armRad;
    flagTieArm.rotation.x = -armRad;
    const tipY = flagPivotY - flagArmLen * Math.cos(armRad);
    const tipZ = flagPivotZ + flagArmLen * Math.sin(armRad);
    flagHead.position.set(-104, tipY, tipZ);
    flagHead.rotation.set(0, 0, 0); // STRICTLY UPRIGHT 0° WORLD TILT!

    // Telescoping mast + coupled drum/80T/ratchet rotation + LIVE 2-fall cable segments!
    mastUpper.position.y = k.mastExtMm;
    const drumRad = (k.mastExtMm * 2) / 15; // 2-fall cable spools 2x lift distance
    winchDrum.rotation.x = -drumRad;
    p80M4.rotation.x = -drumRad;
    ratchetWheel.rotation.x = -drumRad;
    p20M4.rotation.x = -drumRad * 4;

    pMov.set(0, 150 + k.mastExtMm, -108);
    orientSegment(cabSeg1, pDrum, pTop);
    orientSegment(cabSeg2, pTop, pMov);
    orientSegment(cabSeg3, pMov, pAnch);
  };

  return {
    root,
    applyKinematics,
    setShowField: (show) => {
      fanroc.group.visible = show;
    },
    setShowEnvelope: (show) => {
      envBox.visible = show;
    },
    setShowKeepout: (show) => {
      gKeepout.visible = show;
    },
    setShowShell: (show) => {
      gShell.visible = show;
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
