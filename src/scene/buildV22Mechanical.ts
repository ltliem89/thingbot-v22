import * as THREE from 'three';
import { paddlePoseV22, pulleyPitchRadius } from '../domain/transmission';
import {
  evaluateIntakeBallPath,
  P01_DRIVE_SPEC,
  P02_CONVEYOR_SPEC,
} from '../domain/intakePhysics';
import { buildFanrocFieldScene } from './field';

export type CutawayMode = 'none' | 'longitudinal' | 'transverse';
export type BallTestMode = 'idle' | 'single' | 'eight';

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
  ballTestMode?: BallTestMode;
  ballTestTime?: number; // seconds
}

export interface V22MechHandle {
  root: THREE.Group;
  applyKinematics: (k: V22MechKinematics) => void;
  setShowField: (show: boolean) => void;
  setShowEnvelope: (show: boolean) => void;
  setShowKeepout: (show: boolean) => void;
  setShowShell: (show: boolean) => void;
  setCutawayMode: (mode: CutawayMode) => void;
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
    const a1Start = baseAng + Math.PI / 2 - alpha;
    const a1End = baseAng + (3 * Math.PI) / 2 + alpha;
    for (let i = 0; i <= steps; i++) {
      const a = a1Start + ((a1End - a1Start) * i) / steps;
      pts.push(new THREE.Vector2(z1 + Math.cos(a) * ro1, y1 + Math.sin(a) * ro1));
    }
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

/** Extrudes a 2D curve in the (Z, Y) plane symmetrically along X for smooth curved transition ramps/deflectors. */
function createExtrudedYZRibbon(
  pointsZY: [number, number][],
  thickness: number,
  widthX: number
): THREE.BufferGeometry {
  const top: THREE.Vector2[] = [];
  const bot: THREE.Vector2[] = [];
  for (let i = 0; i < pointsZY.length; i++) {
    const pPrev = pointsZY[Math.max(0, i - 1)];
    const pNext = pointsZY[Math.min(pointsZY.length - 1, i + 1)];
    const dz = pNext[0] - pPrev[0];
    const dy = pNext[1] - pPrev[1];
    const len = Math.hypot(dz, dy) || 1;
    // Outward normal in (Z, Y)
    const nz = -dy / len;
    const ny = dz / len;
    top.push(new THREE.Vector2(pointsZY[i][0] + nz * (thickness / 2), pointsZY[i][1] + ny * (thickness / 2)));
    bot.push(new THREE.Vector2(pointsZY[i][0] - nz * (thickness / 2), pointsZY[i][1] - ny * (thickness / 2)));
  }
  const contour = [...top, ...bot.reverse()];
  const shape = new THREE.Shape(contour);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: widthX, bevelEnabled: false });
  geo.translate(0, 0, -widthX / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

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
  const matSkid = track(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.32, metalness: 0.12 }));
  const matYellowTT = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.36, metalness: 0.05 }));
  const matTire = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.02 }));
  const matBelt = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.04 }));
  const matPaddle = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55, metalness: 0.05 }));
  const matFoam = track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.85, metalness: 0.02 }));
  const matPET = track(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    })
  );
  const matHoodCut = track(
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.18,
      metalness: 0.04,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    })
  );
  const matPCB = track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.42, metalness: 0.18 }));
  const matBattery = track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.3 }));
  const matServoBlk = track(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.48, metalness: 0.1 }));
  const matServoBlu = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.08 }));
  const matFlagRed = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.65 }));
  const matFlagGold = track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }));
  const matBallGreen = track(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3 }));
  const matBallTest = track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.26, metalness: 0.05 }));
  const matCable = track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.85 }));
  const matBrass = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.82 }));
  const matRedLock = track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.4, metalness: 0.3 }));
  const matShell = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.45,
      metalness: 0.08,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    })
  );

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
  const gBallTest = new THREE.Group();
  const gCrossSectionGuide = new THREE.Group();
  robot.add(gChassis, gDrive, gElectric, gIntake, gHopper, gChute, gFlag, gClimb, gShell, gKeepout, gBallTest);

  // Lists toggled during Longitudinal / Transverse Cutaway modes (P0-03)
  const nearSideObjects: THREE.Object3D[] = [];
  const frontHoodObjects: THREE.Object3D[] = [];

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
    m.castShadow = mat !== matPET && mat !== matHoodCut && mat !== matShell;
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

  const addBearingWithHousing = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    withFlange = false
  ) => {
    const grp = new THREE.Group();
    if (withFlange) {
      // Bolted pillow-block/flanged bearing housing boss (OD 24×10)
      addCylX(grp, 12, 10, x, y, z, matFrame, 22);
      // 4 mounting screw heads around flange
      for (const [dy, dz] of [
        [9.5, 0],
        [-9.5, 0],
        [0, 9.5],
        [0, -9.5],
      ]) {
        addCylX(grp, 1.4, 12.2, x, y + dy, z + dz, matSteel, 8);
      }
    }
    addCylX(grp, 8, 5, x, y, z, matBearing, 20);
    addCylX(grp, 3.2, 5.4, x, y, z, matTire, 16);
    parent.add(grp);
    return grp;
  };

  // =========================================================================
  // 1. CHASSIS (Inboard rails at X=±82, Y=7..62 -> split L/R caster outriggers leave intake mouth 100% OPEN!)
  // =========================================================================
  const dSpec = P01_DRIVE_SPEC;
  const cSpec = P02_CONVEYOR_SPEC;

  const railL = addBox(gChassis, dSpec.railThickness, 55, 240, dSpec.railCenterX, 34.5, -25, matFrame);
  const railR = addBox(gChassis, dSpec.railThickness, 55, 240, -dSpec.railCenterX, 34.5, -25, matFrame);
  void railR;
  nearSideObjects.push(railL);

  // Bottom deck plate connecting both rails (top Y=11, bottom Y=7 -> clears floor after 2 mm EVA sink!)
  addBox(gChassis, 168, 4, 210, 0, 9, -25, matFrame);
  // Rear & rear-center crossbars (Z=-72 clears back return paddle sweep!)
  addBox(gChassis, 168, 12, 10, 0, 56, -138, matAlu);
  addBox(gChassis, 168, 12, 10, 0, 56, -72, matAlu);

  // [P0-01d FIX] Independent Left/Right CANTILEVERED caster outriggers (X=±[84..134], Y∈[35,41]).
  // Intake mouth X ∈ [-80, +80] is 100% UNBLOCKED for Ø40 balls!
  for (const sign of [1, -1] as const) {
    const armLen = dSpec.casterOutriggerSpanX[1] - dSpec.casterOutriggerSpanX[0];
    const armMidX = sign * (dSpec.casterOutriggerSpanX[0] + armLen / 2);
    const arm = addBox(gChassis, armLen, 6, 36, armMidX, 38, dSpec.casterZ, matAlu);
    // Vertical gusset tying outrigger firmly into main rail (Y=9..35)
    const gusset = addBox(gChassis, 6, 26, 30, sign * dSpec.railCenterX, 22, dSpec.casterZ, matAlu);
    // Triangular-effect upper tension strap for stiffness
    const brace = addBox(gChassis, 16, 4, 28, sign * 90, 43, dSpec.casterZ - 4, matSteel);
    // Front intake comb mounting bracket (PET1 bolted firmly, zero floating!)
    const combBrkt = addBox(gChassis, 6, 32, 30, sign * dSpec.railCenterX, 21, 98, matFrame);
    // M3 mounting bolts on gusset
    const bolt1 = addCylX(gChassis, 1.8, 10, sign * dSpec.railCenterX, 30, dSpec.casterZ + 8, matBrass, 8);
    const bolt2 = addCylX(gChassis, 1.8, 10, sign * dSpec.railCenterX, 16, dSpec.casterZ - 8, matBrass, 8);
    if (sign === 1) nearSideObjects.push(arm, gusset, brace, combBrkt, bolt1, bolt2);
  }

  // =========================================================================
  // 2. DIFFERENTIAL DRIVE (P0-01: Bolted TT U-brackets, flanged 625ZZ, collars, lock-nuts, width 287 <= 290 mm)
  // =========================================================================
  const makeDriveWheel = (sign: 1 | -1) => {
    const grp = new THREE.Group();
    grp.position.set(sign * dSpec.wheelCenterX, dSpec.axleCenterYZ[0], dSpec.axleCenterYZ[1]);
    const tire = new THREE.Mesh(
      track(new THREE.CylinderGeometry(dSpec.wheelDia / 2, dSpec.wheelDia / 2, dSpec.wheelWidth, 32)),
      matTire
    );
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    grp.add(tire);
    const rim = new THREE.Mesh(
      track(new THREE.CylinderGeometry(24, 24, dSpec.wheelWidth + 0.6, 24)),
      matYellowTT
    );
    rim.rotation.z = Math.PI / 2;
    grp.add(rim);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(track(new THREE.BoxGeometry(dSpec.wheelWidth + 1.2, 4, 20)), matFrame);
      sp.rotation.x = (i * Math.PI) / 3;
      grp.add(sp);
    }
    gDrive.add(grp);
    return grp;
  };
  const wheelL = makeDriveWheel(1);
  const wheelR = makeDriveWheel(-1);
  nearSideObjects.push(wheelL);

  for (const sign of [1, -1] as const) {
    const ay = dSpec.axleCenterYZ[0];
    const az = dSpec.axleCenterYZ[1];
    // TT 1:120 yellow motor tucked inboard X ∈ [43, 69]
    const motor = addBox(gDrive, dSpec.motorWidthX, 32, 68, sign * dSpec.motorCenterX, ay, az, matYellowTT);

    // [P0-01a FIX] Bolted U-bracket motor cradle bridging X ∈ [43, 80] straight into chassis rail!
    const cradleGrp = new THREE.Group();
    // Side bridge plate tying motor outer side (X=69) solidly to rail inner face (X=80) -> ZERO air gap!
    addBox(cradleGrp, 11, 30, 56, sign * 74.5, ay, az, matAlu);
    // Top & bottom clamping flanges hugging the TT gearbox [43, 69]
    addBox(cradleGrp, 37, 4, 48, sign * 61.5, ay + 18, az, matAlu);
    addBox(cradleGrp, 37, 4, 48, sign * 61.5, ay - 18, az, matAlu);
    // Inner strap anchored down to bottom deck Y=11
    addBox(cradleGrp, 4, 22, 44, sign * 42, 22, az, matAlu);
    // M3 screw bosses tying motor mount to rail X=82
    addCylX(cradleGrp, 1.8, 14, sign * 77, ay + 11, az + 18, matBrass, 8);
    addCylX(cradleGrp, 1.8, 14, sign * 77, ay - 11, az - 18, matBrass, 8);
    gDrive.add(cradleGrp);

    // Continuous Ø5 axle from TT output (X=±56) past outer wheel lock-nut (X=±143.5)
    const shaft = addCylX(gDrive, dSpec.axleDia / 2, 88, sign * 100, ay, az, matSteel, 14);
    // [P0-01c FIX] Flanged 625ZZ bearing housing boss seated right on rail X=±82
    const brg = addBearingWithHousing(gDrive, sign * dSpec.bearingX, ay, az, true);
    // [P0-01b FIX] Inner shaft collar (X=±76) + outer clamping hub (X=±112) + outer lock-nut/E-clip (X=±143.5)
    const innerCollar = addCylX(gDrive, 6.2, 6, sign * dSpec.innerCollarX, ay, az, matBrass, 16);
    const outerHub = addCylX(gDrive, 8.0, 7, sign * dSpec.outerHubX, ay, az, matBrass, 16);
    const lockNut = addCylX(gDrive, 6.5, 4, sign * dSpec.axleLockNutOuterX, ay, az, matRedLock, 6);
    if (sign === 1) nearSideObjects.push(motor, cradleGrp, shaft, brg, innerCollar, outerHub, lockNut);
  }

  // Twin front swivel casters (base plate 37×32 bolted under cantilevered corner arms, Ø24 wheel, height 35 mm)
  const casterForks: THREE.Group[] = [];
  const casterWheels: THREE.Mesh[] = [];
  for (const sign of [1, -1] as const) {
    const basePlate = addBox(gDrive, 32, 3, 37, sign * dSpec.casterX, 33.5, dSpec.casterZ, matSteel);
    const fork = new THREE.Group();
    fork.position.set(sign * dSpec.casterX, 32, dSpec.casterZ);
    const crown = new THREE.Mesh(track(new THREE.CylinderGeometry(10, 10, 4, 18)), matSteel);
    crown.position.set(0, -1, 0);
    fork.add(crown);
    const armL = addBox(fork, 3, 20, 12, 8, -11, -5, matSteel);
    const armR = addBox(fork, 3, 20, 12, -8, -11, -5, matSteel);
    armL.rotation.x = 0.42;
    armR.rotation.x = 0.42;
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

    // Ø56 keepout ring visualization (clear of X=±84 rail outer by 4 mm, inside X=±145 by 1 mm!)
    const ringGeo = track(new THREE.TorusGeometry(dSpec.casterKeepoutDia / 2, 1.0, 8, 40));
    ringGeo.rotateX(Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, track(new THREE.MeshBasicMaterial({ color: 0x16a34a })));
    ring.position.set(sign * dSpec.casterX, 2.5, dSpec.casterZ);
    gKeepout.add(ring);

    if (sign === 1) nearSideObjects.push(basePlate, fork);
  }
  gKeepout.visible = false;

  // =========================================================================
  // 3. ELECTRICS (E02 solid 1-piece tray moved rear to Z=-96, clearing back return paddles!)
  // =========================================================================
  addBox(gElectric, 118, 4, 76, 0, 64, -96, matFrame);
  addBox(gElectric, 86, 14, 62, 0, 76, -96, matPCB);
  for (const x of [-42, 42]) {
    addBox(gElectric, 24, 24, 74, x, 24, -106, matServoBlk);
    const cell = new THREE.Mesh(track(new THREE.CylinderGeometry(9, 9, 65, 18)), matBattery);
    cell.rotation.x = Math.PI / 2;
    cell.position.set(x, 26, -106);
    gElectric.add(cell);
  }
  addBox(gElectric, 44, 18, 26, -32, 78, -68, matServoBlk);
  addBox(gElectric, 22, 16, 24, 56, 72, -132, matRedLock);

  // =========================================================================
  // 4. P0-02 REDESIGNED Ø40 BALL ELEVATOR (Aligned frame rot.x = -28.271°, skid + split cupped paddles + hood + ramps)
  // =========================================================================
  const [bsloY, bsloZ] = cSpec.bsloYZ;
  const [bshiY, bshiZ] = cSpec.bshiYZ;
  const C_BELT = Math.hypot(bshiY - bsloY, bshiZ - bsloZ); // 220.000 mm
  const ty = (bshiY - bsloY) / C_BELT;
  const tz = (bshiZ - bsloZ) / C_BELT;
  const ny = -tz;
  const nz = ty;
  const rp36 = pulleyPitchRadius(cSpec.pulleyTeeth); // 11.459 mm
  const rp20 = pulleyPitchRadius(20); // 6.366 mm
  const rp48 = pulleyPitchRadius(48); // 15.279 mm
  const beltOuterN = rp36 + cSpec.beltThickness; // 13.659 mm

  // [P0-02a FIX] Exact right-handed Three.js alignment:
  // local +Y = belt lift tangent (0, ty, tz), local +Z = front carrying normal (0, ny, nz).
  const elevatorFrame = new THREE.Group();
  elevatorFrame.position.set(0, bsloY, bsloZ);
  elevatorFrame.rotation.x = Math.atan2(tz, ty); // -28.271 deg (-0.49342 rad)!
  gIntake.add(elevatorFrame);

  // Twin continuous side guide walls (inner face X=±81, thickness 3 -> outer X=±84, spanning n∈[8..60], s∈[-6..226])
  for (const sign of [1, -1] as const) {
    const wallGrp = new THREE.Group();
    const wx = sign * (cSpec.sideWallInnerX + 1.5); // ±82.5
    // Full height lower + upper guide rail framing the Ø40 ball pocket (leaving a slim longitudinal slot for belt drive lugs!)
    addBox(wallGrp, 3, 232, 16, wx, 110, 16, matFrame); // n ∈ [8..24]
    addBox(wallGrp, 3, 232, 26, wx, 110, 47, matFrame); // n ∈ [34..60]
    // Quick-service removable front hex bolts along guide wall
    for (const sBolt of [10, 65, 120, 175, 212]) {
      addCylX(wallGrp, 1.8, 5, wx, sBolt, 54, matBrass, 8);
    }
    // Bearing housing bosses seated cleanly into side guide wall
    addBearingWithHousing(wallGrp, wx, 0, 0, true);
    addBearingWithHousing(wallGrp, wx, C_BELT, 0, true);
    // Internal belt-backing wear strip directly under carrying run X=±89
    const wearRail = addBox(wallGrp, 5, 208, 3, sign * cSpec.beltX, 108, 9.8, matAlu);
    void wearRail;
    elevatorFrame.add(wallGrp);
    if (sign === 1) nearSideObjects.push(wallGrp);
  }

  // [P0-02b FIX] CONTINUOUS STATIC CENTER SKID STRIP (X∈[-20,+20], face n=14.16, s∈[-2..216])
  // Passes cleanly between split L/R paddles (4 mm clearance each side!) so balls NEVER lose support!
  const skidThick = 4;
  addBox(
    elevatorFrame,
    cSpec.skidHalfWidthX * 2,
    220,
    skidThick,
    0,
    108,
    cSpec.skidFaceN - skidThick / 2,
    matSkid
  );
  // Rigid aluminum backbone stiffener mounted behind center skid (outside paddle inner edge!)
  addBox(elevatorFrame, 16, 218, 6, 0, 108, cSpec.skidFaceN - skidThick - 3, matAlu);

  // [P0-02b FIX] CONTINUOUS TRANSPARENT PET FRONT RETAINING HOOD (n_inner=57.16, t=2.5, s∈[0..205])
  // 2.0 mm clear above ball outer (55.16), 19.16 mm clear above paddle tip (38.0 << Ø40!) -> IMPOSSIBLE to escape!
  const hoodMesh = addBox(
    elevatorFrame,
    cSpec.sideWallInnerX * 2,
    cSpec.frontHoodEndS,
    cSpec.frontHoodThick,
    0,
    cSpec.frontHoodEndS / 2,
    cSpec.frontHoodInnerN + cSpec.frontHoodThick / 2,
    matPET
  );
  frontHoodObjects.push(hoodMesh);
  // Aluminum clamping ribs across front hood (quick-removable for belt cleaning/swap!)
  for (const sRib of [24, 96, 168]) {
    const rib = addBox(
      elevatorFrame,
      cSpec.sideWallInnerX * 2 + 8,
      6,
      3.5,
      0,
      sRib,
      cSpec.frontHoodInnerN + cSpec.frontHoodThick + 1.8,
      matAlu
    );
    frontHoodObjects.push(rib);
  }

  // Transverse cross-section reference ring (visible ONLY in 'transverse' cutaway mode at s=105!)
  const crossPlane = new THREE.LineSegments(
    track(new THREE.EdgesGeometry(track(new THREE.BoxGeometry(176, 2, 54)))),
    track(new THREE.LineBasicMaterial({ color: 0xea580c }))
  );
  crossPlane.position.set(0, 105, 34);
  gCrossSectionGuide.add(crossPlane);
  gCrossSectionGuide.visible = false;
  elevatorFrame.add(gCrossSectionGuide);

  // [P0-02f FIX] LOWER CURVED TRANSITION RAMP (center slot X∈[-20,+20], passes BETWEEN split paddles!)
  // Smoothly connects PET1 comb (Y=6.2, Z=92) under reversing foam roller (gap 34.45 mm) up onto s=0 skid face!
  const s0SkidY = bsloY + ny * cSpec.skidFaceN;
  const s0SkidZ = bsloZ + nz * cSpec.skidFaceN;
  const lowRampPts: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const z = 92 + k * (s0SkidZ - 92);
    const y = cSpec.petCombTopY + k * k * (s0SkidY - cSpec.petCombTopY);
    lowRampPts.push([z, y - 1.5]);
  }
  const lowerRampMesh = new THREE.Mesh(
    track(createExtrudedYZRibbon(lowRampPts, 3.0, cSpec.skidHalfWidthX * 2)),
    matSkid
  );
  lowerRampMesh.castShadow = true;
  lowerRampMesh.receiveShadow = true;
  gIntake.add(lowerRampMesh);

  // [P0-02e FIX] UPPER CURVED FORWARD DEFLECTOR + EXIT RAMP (connects carry exit s=205..220 smoothly into hopper inlet [260, -28]!)
  const defPts: [number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const k = i / 16;
    const ang = k * Math.PI * 0.72; // arcs cleanly over BSHI top
    const z = bshiZ + 2 + (1 - Math.cos(ang)) * 56;
    const y = bshiY + 18 + Math.sin(ang) * 58 + k * 4;
    defPts.push([z, y]);
  }
  const upperDeflector = new THREE.Mesh(
    track(createExtrudedYZRibbon(defPts, 2.5, cSpec.sideWallInnerX * 2)),
    matHoodCut
  );
  gIntake.add(upperDeflector);
  frontHoodObjects.push(upperDeflector);

  // Upper static transfer lip bridging s=212 center skid to sloped hopper inlet (Y=260, Z=-28)
  const hopInY = cSpec.hopperInletYZ[0];
  const hopInZ = cSpec.hopperInletYZ[1];
  const exitSkidY = bsloY + ty * 214 + ny * cSpec.skidFaceN;
  const exitSkidZ = bsloZ + tz * 214 + nz * cSpec.skidFaceN;
  const upRampPts: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const k = i / 10;
    const z = exitSkidZ + k * (hopInZ - exitSkidZ);
    const y = exitSkidY + Math.pow(k, 0.7) * (hopInY - exitSkidY);
    upRampPts.push([z, y - 1.5]);
  }
  const upperRampMesh = new THREE.Mesh(
    track(createExtrudedYZRibbon(upRampPts, 3.0, cSpec.skidHalfWidthX * 2)),
    matSkid
  );
  gIntake.add(upperRampMesh);

  // Continuous shafts BSLO and BSHI
  addCylX(gIntake, 2.5, 206, 0, bsloY, bsloZ, matSteel, 16);
  addCylX(gIntake, 2.5, 224, 0, bshiY, bshiZ, matSteel, 16);

  // Twin CLOSED GT2 512 mm belts at X=±89 (OUTSIDE guide walls X=±81..84!) + 36T toothed pulleys
  const belt512Geo = track(createClosedBeltLoop(bsloY, bsloZ, rp36, bshiY, bshiZ, rp36, cSpec.beltWidth, cSpec.beltThickness));
  const p36Geo = track(createToothedWheel(36, rp36, 7, 1.5, 2.6));
  const beltPulleys: THREE.Mesh[] = [];
  for (const sign of [1, -1] as const) {
    const bx = sign * cSpec.beltX; // ±89
    const bl = new THREE.Mesh(belt512Geo, matBelt);
    bl.position.x = bx;
    bl.castShadow = true;
    const pLo = new THREE.Mesh(p36Geo, matAlu);
    pLo.position.set(bx, bsloY, bsloZ);
    const pHi = new THREE.Mesh(p36Geo, matAlu);
    pHi.position.set(bx, bshiY, bshiZ);
    gIntake.add(bl, pLo, pHi);
    beltPulleys.push(pLo, pHi);
    if (sign === 1) nearSideObjects.push(bl, pLo, pHi);
  }

  // [P0-02c FIX] 8 PAIRS OF SPLIT L/R CUPPED PADDLES (anchored FLUSH at belt outer n=13.66 -> tip n=38.0!)
  // Clears center skid (4 mm), side walls (5 mm), front hood (19.16 mm), floor at BSLO (+4.24 mm), roller (+6.1 mm)!
  const paddles: THREE.Group[] = [];
  const paddleSpanX = cSpec.paddleOuterX - cSpec.paddleInnerX; // 52 mm each side
  const paddleMidX = cSpec.paddleInnerX + paddleSpanX / 2; // 50 mm
  const paddleReachN = cSpec.paddleTipN - beltOuterN; // 24.34 mm outward from belt outer!
  for (let i = 0; i < 8; i++) {
    const pGrp = new THREE.Group();
    for (const sign of [1, -1] as const) {
      // Main blade extending from local z=0 (belt outer) to z=paddleReachN (38.0)
      addBox(pGrp, paddleSpanX, 3.0, paddleReachN, sign * paddleMidX, 0, paddleReachN / 2, matPaddle);
      // Upward-cupped retention lip cradling the Ø40 ball on the steep 61.73° incline!
      const lip = addBox(pGrp, paddleSpanX, 4.5, 3.0, sign * paddleMidX, 2.2, paddleReachN - 1.2, matPaddle);
      lip.rotation.x = 0.25;
      // Steel side drive lug bridging X=±76 through wall slot directly to belt clamp X=±89 (ZERO floating!)
      const lug = addBox(pGrp, cSpec.beltX - cSpec.paddleOuterX + 3, 5.0, 4.0, sign * ((cSpec.paddleOuterX + cSpec.beltX) / 2), 0, 2.0, matAlu);
      if (sign === 1) nearSideObjects.push(lug);
    }
    gIntake.add(pGrp);
    paddles.push(pGrp);
  }

  // M3 motor + CLOSED GT2 190 mm boost belt (48T -> 20T, C=60.341 mm exact)
  const m3Y = bshiY;
  const m3Z = bshiZ - 60.341;
  addBox(gIntake, 66, 30, 38, -42, m3Y, m3Z, matYellowTT);
  addBox(gIntake, 6, 28, 72, -82, m3Y, bshiZ - 30, matFrame);
  addCylX(gIntake, 2.5, 34, -90, m3Y, m3Z, matSteel, 14);
  const p48M3 = new THREE.Mesh(track(createToothedWheel(48, rp48, 7, 1.5, 2.6)), matAlu);
  p48M3.position.set(-100, m3Y, m3Z);
  const p20M3 = new THREE.Mesh(track(createToothedWheel(20, rp20, 7, 1.5, 2.6)), matAlu);
  p20M3.position.set(-100, bshiY, bshiZ);
  const belt190 = new THREE.Mesh(
    track(createClosedBeltLoop(m3Y, m3Z, rp48, bshiY, bshiZ, rp20, 6, 2.0)),
    matBelt
  );
  belt190.position.x = -100;
  gIntake.add(p48M3, p20M3, belt190);
  beltPulleys.push(p48M3, p20M3);

  // REVERSING JACK (20:20 closed 200 mm belt, C=80.000) -> EXTERNAL m1.0 20T:28T (C=24.000 mm) -> Ø60 Foam Roller!
  const [rolY, rolZ] = cSpec.rollerCenterYZ; // [70.65, 88.0]
  const jackY = 93.686;
  const jackZ = 81.266;
  const jackGrp = new THREE.Group();
  addCylX(jackGrp, 2.5, 28, 98, jackY, jackZ, matSteel, 14);
  addBearingWithHousing(jackGrp, 88, jackY, jackZ, false);
  const p20Bslo = new THREE.Mesh(track(createToothedWheel(20, rp20, 7, 1.4, 2.6)), matAlu);
  p20Bslo.position.set(98, bsloY, bsloZ);
  const p20Jack = new THREE.Mesh(track(createToothedWheel(20, rp20, 7, 1.4, 2.6)), matAlu);
  p20Jack.position.set(98, jackY, jackZ);
  const beltJack = new THREE.Mesh(
    track(createClosedBeltLoop(bsloY, bsloZ, rp20, jackY, jackZ, rp20, 6, 2.0)),
    matBelt
  );
  beltJack.position.x = 98;
  const gear20 = new THREE.Mesh(track(createToothedWheel(20, 10.0, 6, 2.0, 2.6)), matBrass);
  gear20.position.set(106, jackY, jackZ);
  const gear28 = new THREE.Mesh(track(createToothedWheel(28, 14.0, 6, 2.0, 2.6)), matBrass);
  gear28.position.set(106, rolY, rolZ);
  jackGrp.add(p20Bslo, p20Jack, beltJack, gear20, gear28);
  gIntake.add(jackGrp);
  nearSideObjects.push(jackGrp);

  // Foam intake roller Ø60 × 156 mm (flanged bearings both sides, zero floating!)
  const rollerMesh = new THREE.Group();
  rollerMesh.position.set(0, rolY, rolZ);
  const foam = new THREE.Mesh(track(new THREE.CylinderGeometry(cSpec.rollerDia / 2, cSpec.rollerDia / 2, 156, 28)), matFoam);
  foam.rotation.z = Math.PI / 2;
  foam.castShadow = true;
  rollerMesh.add(foam);
  for (let i = 0; i < 4; i++) {
    const st = new THREE.Mesh(track(new THREE.BoxGeometry(156.6, 5, 61)), matAlu);
    st.rotation.x = (i * Math.PI) / 4;
    rollerMesh.add(st);
  }
  gIntake.add(rollerMesh);
  addCylX(gIntake, 2.5, 224, 0, rolY, rolZ, matSteel, 14);
  for (const sign of [1, -1] as const) {
    const brg = addBearingWithHousing(gIntake, sign * 84, rolY, rolZ, false);
    const arm = addBox(gIntake, 4, 62, 16, sign * 84, 48, rolZ - 4, matAlu);
    if (sign === 1) nearSideObjects.push(brg, arm);
  }

  // PET1 intake comb sheet BOLTED firmly to front mounting brackets (top Y=6.2 -> gap 34.45 mm, squeeze 5.55 mm!)
  addBox(gIntake, 168, 2.0, 66, 0, cSpec.petCombTopY - 1.0, 92, matPET);

  // =========================================================================
  // 5. REALIGNED 2×4 FIFO BALL HOPPER (inlet [260,-28] -> exit [220,+78], +7.7 mm ABOVE hoodOut!)
  // =========================================================================
  const [hopExY, hopExZ] = cSpec.hopperExitYZ; // [220, 78]
  const hopLenZ = Math.hypot(hopExY - hopInY, hopExZ - hopInZ); // ~113.3 mm
  const hopAngle = Math.atan2(hopInY - hopExY, hopExZ - hopInZ); // +20.67° sloping forward-down
  const hopMidY = (hopInY + hopExY) / 2;
  const hopMidZ = (hopInZ + hopExZ) / 2;

  const hopperFrame = new THREE.Group();
  hopperFrame.position.set(0, hopMidY, hopMidZ);
  hopperFrame.rotation.x = hopAngle; // Three.js: +rot.x maps +Z downward (-Y) -> slopes forward-down!
  gHopper.add(hopperFrame);

  // Sloped floor, side walls, and center divider for 2×4 FIFO lanes
  addBox(hopperFrame, 174, 3, hopLenZ, 0, -1.5, 0, matFrame);
  const hopWallL = addBox(hopperFrame, 4, 48, hopLenZ, 87, 24, 0, matPET);
  addBox(hopperFrame, 4, 48, hopLenZ, -87, 24, 0, matPET);
  addBox(hopperFrame, 3, 40, hopLenZ - 8, 0, 20, 0, matPET);
  nearSideObjects.push(hopWallL);

  // Structural vertical columns tying hopper solidly down to chassis rails!
  for (const sign of [1, -1] as const) {
    const col = addBox(gHopper, 6, 224, 12, sign * 84, 122, -20, matAlu);
    if (sign === 1) nearSideObjects.push(col);
  }

  // 8 static stacked display balls in hopper (hidden when running live 1/8-ball intake test!)
  const ballGeo = track(new THREE.SphereGeometry(20, 18, 14));
  const hopperBalls: THREE.Mesh[] = [];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const bm = new THREE.Mesh(ballGeo, matBallGreen);
      bm.position.set(-64 + col * 42.6, 21.5, -24 + row * 44);
      bm.castShadow = true;
      hopperFrame.add(bm);
      hopperBalls.push(bm);
    }
  }

  // Dynamic test balls for P0-03 ("Thả 1 bóng" & "Thả 8 bóng") driven along exact evaluateIntakeBallPath(u)!
  const testBalls: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const tb = new THREE.Mesh(ballGeo, i % 2 === 0 ? matBallTest : matBallGreen);
    tb.castShadow = true;
    tb.visible = false;
    gBallTest.add(tb);
    testBalls.push(tb);
  }

  // =========================================================================
  // 6. S1 CHUTE (MG996R -> closed 25:20 belt -> dual-bearing shaft) + S3 2-FINGER SEQUENTIAL GATE
  // =========================================================================
  const chutePivot = new THREE.Group();
  chutePivot.position.set(0, 190, 90);
  gChute.add(chutePivot);
  addCylX(gChute, 2.5, 204, 0, 190, 90, matSteel, 14);
  for (const sign of [1, -1] as const) {
    const up = addBox(gChute, 6, 136, 14, sign * 86, 124, 90, matAlu);
    const brg = addBearingWithHousing(gChute, sign * 86, 190, 90, false);
    if (sign === 1) nearSideObjects.push(up, brg);
  }
  const s1Y = 159.542;
  const s1Grp = new THREE.Group();
  addBox(s1Grp, 24, 42, 42, 72, s1Y, 90, matServoBlk);
  const p25S1 = new THREE.Mesh(track(createToothedWheel(25, pulleyPitchRadius(25), 6, 1.4, 2.6)), matAlu);
  p25S1.position.set(96, s1Y, 90);
  const p20S1 = new THREE.Mesh(track(createToothedWheel(20, rp20, 6, 1.4, 2.6)), matAlu);
  p20S1.position.set(96, 190, 90);
  const beltS1 = new THREE.Mesh(
    track(createClosedBeltLoop(s1Y, 90, pulleyPitchRadius(25), 190, 90, rp20, 6, 1.8)),
    matBelt
  );
  beltS1.position.x = 96;
  s1Grp.add(p25S1, p20S1, beltS1);
  gChute.add(s1Grp);
  nearSideObjects.push(s1Grp);

  addBox(chutePivot, 56, 3, 180, 0, 0, 90, matAlu);
  const chWallL = addBox(chutePivot, 3, 30, 180, 28, 15, 90, matFrame);
  addBox(chutePivot, 3, 30, 180, -28, 15, 90, matFrame);
  nearSideObjects.push(chWallL);
  addBox(chutePivot, 14, 24, 28, 36, 22, 72, matServoBlu);
  const s3RearFinger = addBox(chutePivot, 50, 28, 6, 0, 22, 36, matPaddle);
  const s3FrontFinger = addBox(chutePivot, 50, 28, 6, 0, 22, 87, matRedLock);
  const demoDischargeBall = new THREE.Mesh(ballGeo, matBallGreen);
  demoDischargeBall.visible = false;
  chutePivot.add(demoDischargeBall);

  // =========================================================================
  // 7. TRUE PARALLELOGRAM FLAG ARM (S4 20:30 + S2 clamp -> FLAG STAYS 0° UPRIGHT!)
  // =========================================================================
  addBox(gFlag, 14, 286, 22, -104, 188, -10, matFrame);
  addBearingWithHousing(gFlag, -104, 330, -10, false);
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

  const flagArmLen = 210;
  const flagPivotY = 330;
  const flagPivotZ = -10;
  const flagMainArm = new THREE.Group();
  flagMainArm.position.set(-108, flagPivotY, flagPivotZ);
  addBox(flagMainArm, 8, flagArmLen, 10, 0, -flagArmLen / 2, 0, matAlu);
  gFlag.add(flagMainArm);

  const flagTieArm = new THREE.Group();
  flagTieArm.position.set(-100, flagPivotY, flagPivotZ + 18);
  addBox(flagTieArm, 5, flagArmLen, 6, 0, -flagArmLen / 2, 0, matSteel);
  gFlag.add(flagTieArm);

  const flagHead = new THREE.Group();
  addBox(flagHead, 30, 26, 26, 0, 0, 6, matFrame);
  addBox(flagHead, 16, 24, 22, 18, 2, 4, matServoBlu);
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
  // 8. TELESCOPING MAST + BRIDGED M4 WINCH + DUAL-PAWL 18T RATCHET + DYNAMIC 2-FALL CABLE
  // =========================================================================
  addBox(gClimb, 22, 380, 22, 0, 210, -124, matAlu);
  addBox(gClimb, 64, 8, 36, 0, 22, -124, matFrame);

  const m4Y = 60.374;
  addBox(gClimb, 44, 30, 70, 16, m4Y, -98, matYellowTT);
  const drshY = 115;
  const drshZ = -98;
  addCylX(gClimb, 2.5, 102, 16, drshY, drshZ, matSteel, 16);
  addBearingWithHousing(gClimb, -24, drshY, drshZ, false);
  addBearingWithHousing(gClimb, 42, drshY, drshZ, false);
  addBox(gClimb, 6, 70, 22, -24, 82, drshZ, matFrame);
  addBox(gClimb, 6, 70, 22, 42, 82, drshZ, matFrame);
  const winchDrum = new THREE.Mesh(track(new THREE.CylinderGeometry(15, 15, 24, 24)), matBrass);
  winchDrum.rotation.z = Math.PI / 2;
  winchDrum.position.set(0, drshY, drshZ);
  gClimb.add(winchDrum);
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

  const ratchetWheel = new THREE.Mesh(track(createToothedWheel(18, 18, 6, 3.2, 2.6)), matSteel);
  ratchetWheel.position.set(28, drshY, drshZ);
  gClimb.add(ratchetWheel);
  addBox(gClimb, 5, 16, 12, 28, drshY + 21, drshZ - 8, matRedLock);
  addBox(gClimb, 5, 16, 12, 28, drshY + 18, drshZ + 12, matRedLock);
  addBox(gClimb, 22, 34, 34, 62, 146, -68, matServoBlk);

  const mastUpper = new THREE.Group();
  addBox(mastUpper, 15, 360, 15, 0, 260, -124, matSteel);
  addBox(mastUpper, 86, 16, 42, 0, 444, -124, matFrame);
  addBox(mastUpper, 8, 22, 30, -34, 434, -124, matRedLock);
  addBox(mastUpper, 8, 22, 30, 34, 434, -124, matRedLock);
  const movPul = addCylX(mastUpper, 10, 8, 0, 150, -108, matBrass, 18);
  movPul.name = 'MOV_PUL';
  gClimb.add(mastUpper);

  addCylX(gClimb, 10, 8, 0, 398, -108, matBrass, 18);
  const cabGeo = track(new THREE.CylinderGeometry(1.2, 1.2, 1, 8));
  const cabSeg1 = new THREE.Mesh(cabGeo, matCable);
  const cabSeg2 = new THREE.Mesh(cabGeo, matCable);
  const cabSeg3 = new THREE.Mesh(cabGeo, matCable);
  gClimb.add(cabSeg1, cabSeg2, cabSeg3);
  const pDrum = new THREE.Vector3(0, drshY + 15, drshZ);
  const pTop = new THREE.Vector3(0, 398, -108);
  const pMov = new THREE.Vector3(0, 150, -108);
  const pAnch = new THREE.Vector3(0, 398, -96);

  // Subtle protective polycarbonate shell panels
  addBox(gShell, 286, 120, 2, 0, 110, 134, matShell);
  addBox(gShell, 286, 120, 2, 0, 110, -148, matShell);

  // Legal competition envelope 300 × 500 × 300 wireframe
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

    wheelL.rotation.x = k.wheelAngleL;
    wheelR.rotation.x = k.wheelAngleR;

    for (let i = 0; i < casterForks.length; i++) {
      casterForks[i].rotation.y = k.casterYawRad;
      casterWheels[i].rotation.x = k.wheelAngleL * (32.5 / 12);
    }

    const pulleyAngle = k.beltS / rp36;
    beltPulleys[0].rotation.x = -pulleyAngle;
    beltPulleys[1].rotation.x = -pulleyAngle;
    beltPulleys[2].rotation.x = -pulleyAngle;
    beltPulleys[3].rotation.x = -pulleyAngle;
    beltPulleys[4].rotation.x = -pulleyAngle * (20 / 48);
    beltPulleys[5].rotation.x = -pulleyAngle;

    // External reversing m1.0 20T:28T flips roller to +rotation.x (PULL INWARD -Z!)
    p20Bslo.rotation.x = -pulleyAngle;
    p20Jack.rotation.x = -pulleyAngle;
    gear20.rotation.x = -pulleyAngle;
    gear28.rotation.x = pulleyAngle * (20 / 28);
    rollerMesh.rotation.x = pulleyAngle * (20 / 28);

    // 8 split cupped paddles anchored FLUSH on belt outer surface (paddleOffsetMm = 2.2 mm!)
    for (let i = 0; i < 8; i++) {
      const pose = paddlePoseV22((k.beltS + i * 64) % 512, {
        paddleOffsetMm: cSpec.beltThickness,
      });
      paddles[i].position.set(0, pose.y, pose.z);
      paddles[i].rotation.x = pose.rotDeg * DEG;
    }

    // P0-03 live Ø40 ball test (1 ball or 8-ball sequential stream) along exact continuous path!
    const testMode = k.ballTestMode ?? 'idle';
    const testTime = k.ballTestTime ?? 0;
    const showStaticHopper = testMode === 'idle';
    for (let i = 0; i < hopperBalls.length; i++) {
      hopperBalls[i].visible = showStaticHopper;
    }
    if (testMode === 'idle') {
      for (let i = 0; i < testBalls.length; i++) testBalls[i].visible = false;
    } else if (testMode === 'single') {
      const u = (testTime * 0.24) % 1;
      const pos = evaluateIntakeBallPath(u, 0);
      testBalls[0].visible = true;
      testBalls[0].position.set(pos.x, pos.y, pos.z);
      for (let i = 1; i < testBalls.length; i++) testBalls[i].visible = false;
    } else {
      // 8 balls spaced evenly by 0.125 along the full intake -> hopper loop!
      for (let i = 0; i < testBalls.length; i++) {
        const u = (testTime * 0.22 + i * 0.125) % 1;
        const laneX = i % 2 === 0 ? -24 : 24;
        const pos = evaluateIntakeBallPath(u, u > 0.72 ? laneX : laneX * 0.75);
        testBalls[i].visible = true;
        testBalls[i].position.set(pos.x, pos.y, pos.z);
      }
    }

    chutePivot.rotation.x = -k.chuteAngleDeg * DEG;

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
      s3FrontFinger.position.y = 56;
      demoDischargeBall.visible = true;
      const t = (ph - 0.25) / 0.45;
      demoDischargeBall.position.set(0, 21, 62 + t * 130);
    } else {
      s3RearFinger.position.y = 22;
      s3FrontFinger.position.y = 22;
      demoDischargeBall.visible = false;
    }

    const armRad = k.flagArmDeg * DEG;
    flagMainArm.rotation.x = -armRad;
    flagTieArm.rotation.x = -armRad;
    const tipY = flagPivotY - flagArmLen * Math.cos(armRad);
    const tipZ = flagPivotZ + flagArmLen * Math.sin(armRad);
    flagHead.position.set(-104, tipY, tipZ);
    flagHead.rotation.set(0, 0, 0);

    mastUpper.position.y = k.mastExtMm;
    const drumRad = (k.mastExtMm * 2) / 15;
    winchDrum.rotation.x = -drumRad;
    p80M4.rotation.x = -drumRad;
    ratchetWheel.rotation.x = -drumRad;
    p20M4.rotation.x = -drumRad * 4;

    pMov.set(0, 150 + k.mastExtMm, -108);
    orientSegment(cabSeg1, pDrum, pTop);
    orientSegment(cabSeg2, pTop, pMov);
    orientSegment(cabSeg3, pMov, pAnch);
  };

  const setCutawayMode = (mode: CutawayMode) => {
    const hideNear = mode === 'longitudinal';
    const showCross = mode === 'transverse';
    for (const o of nearSideObjects) o.visible = !hideNear;
    for (const o of frontHoodObjects) o.visible = !showCross;
    gCrossSectionGuide.visible = showCross;
    if (hideNear) {
      matPET.opacity = 0.2;
      matHoodCut.opacity = 0.16;
    } else {
      matPET.opacity = 0.36;
      matHoodCut.opacity = 0.24;
    }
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
    setCutawayMode,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
