/**
 * F1 · 9 bóng tích hợp toàn xe trên nền robot thật buildV22Mechanical (mm).
 * Hệ tọa độ: +X trái, +Y lên, +Z tiến.
 * Giữ nguyên toàn bộ khung, 2×18650, PCB, cột tời, dây cáp, tay cờ, vỏ & khóa leo V22.
 * Thay thế cụm 8 bóng/motor trùng bằng đường F1 9 bóng + 9 gá thực M1–M4, S1–S5.
 */
import * as THREE from 'three';
import {
  evalF1PaddlePose,
  evalUTrack,
  F1_ELEV_LEN,
  F1_SPEC,
  type F1FrameState,
} from '../domain/f1Kinematics';
import {
  createMG90SWithMount,
  createMG996RWithMount,
  createTT90MotorWithMount,
  type F1MountId,
  type MountMaterials,
} from './f1Mounts';

export interface F1FullRobotHandle {
  /** Nhóm chứa các chi tiết thuộc thân robot (dùng đo bao hình thu gọn ≤ 295×295×500) */
  robotGroup: THREE.Group;
  /** Nhóm khay nhận đặt ngoài sân (không tính vào bao hình robot) */
  trayGroup: THREE.Group;
  /** Nhóm 9 quả bóng Ø40 đánh số 1..9 */
  ballsGroup: THREE.Group;
  ballMeshes: THREE.Mesh[];
  /** Toàn bộ 9 gá động cơ/servo để soi cận cảnh & kiểm tra va chạm */
  mountGroups: Record<F1MountId, THREE.Group>;
  /** Các nhóm chuyển động theo chu trình */
  movingGroups: {
    frontRoller: THREE.Group;
    assistRoller: THREE.Group;
    s3Rocker: THREE.Group;
    s1Chute: THREE.Group;
    paddles: THREE.Mesh[];
    wheelL: THREE.Group;
    wheelR: THREE.Group;
  };
  /** Nhóm dây điện nối PCB tới M1–M4 & S1–S5 */
  wiresGroup: THREE.Group;
  /** Cập nhật toàn bộ tư thế động học theo 1 khung hình F1 */
  applyFrame: (state: F1FrameState, wheelAngleRad?: number) => void;
  /** Bật/tắt chế độ nhìn xuyên vật liệu */
  setXRay: (enabled: boolean) => void;
  /** Gập máng S1 lên để đo/xem bao hình thu gọn ≤ 295×295×500 mm */
  setChuteStowed: (stowed: boolean) => void;
  /** Giải phóng bộ nhớ GPU */
  dispose: () => void;
}

const F1_S3_ROCKER = {
  pivotX: 100,
  pivotY: 340,
  pivotZ: 86,
  rearArmZ: -21,
  frontArmZ: 38,
  armDy: -2,
} as const;

function makeNumberedBallTexture(num: number): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = '#c2410c';
  ctx.fillRect(0, 122, 512, 12);
  ctx.fillStyle = '#fff7ed';
  ctx.fillRect(0, 126, 512, 4);

  for (const cx of [64, 192, 320, 448]) {
    ctx.beginPath();
    ctx.arc(cx, 128, 42, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#7c2d12';
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 54px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), cx, 130);
  }
  ctx.fillStyle = '#fed7aa';
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(0, 238, 512, 18);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeRollerStripeTexture(baseHex: string, stripeHex: string): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = stripeHex;
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 10, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClosedBeltMesh(
  y1: number,
  z1: number,
  y2: number,
  z2: number,
  r: number,
  widthX: number,
  thick: number,
  mat: THREE.Material
): THREE.Mesh {
  const ang = Math.atan2(y2 - y1, z2 - z1);
  const perp = ang - Math.PI / 2;

  const trace = (rad: number, countArc: number) => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= countArc; i++) {
      const a = perp + (i / countArc) * Math.PI;
      pts.push(new THREE.Vector2(z2 + Math.cos(a) * rad, y2 + Math.sin(a) * rad));
    }
    for (let i = 0; i <= countArc; i++) {
      const a = perp + Math.PI + (i / countArc) * Math.PI;
      pts.push(new THREE.Vector2(z1 + Math.cos(a) * rad, y1 + Math.sin(a) * rad));
    }
    return pts;
  };

  const outer = trace(r + thick / 2, 16);
  const inner = trace(r - thick / 2, 16);
  const shape = new THREE.Shape(outer);
  const hole = new THREE.Path(inner.reverse());
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, { depth: widthX, bevelEnabled: false });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const sz = pos.getX(i);
    const sy = pos.getY(i);
    const sx = pos.getZ(i) - widthX / 2;
    pos.setXYZ(i, sx, sy, sz);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function createContinuousChannelGeometry(
  pts: { x: number; y: number; z: number; tx: number; tz: number }[],
  innerW: number,
  wallT: number,
  wallH: number,
  floorT: number,
  ballR: number
): THREE.BufferGeometry {
  const hw = innerW / 2;
  const vTop = -ballR + wallH;
  const vFloorTop = -ballR;
  const vFloorBot = -ballR - floorT;

  const profile: [number, number][] = [
    [-(hw + wallT), vTop],
    [-hw, vTop],
    [-hw, vFloorTop],
    [hw, vFloorTop],
    [hw, vTop],
    [hw + wallT, vTop],
    [hw + wallT, vFloorBot],
    [-(hw + wallT), vFloorBot],
  ];

  const positions: number[] = [];
  const indices: number[] = [];
  const ringLen = profile.length;

  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const hLen = Math.max(1e-6, Math.hypot(p.tx, p.tz));
    const nx = -p.tz / hLen;
    const nz = p.tx / hLen;
    for (let k = 0; k < ringLen; k++) {
      const [u, v] = profile[k];
      positions.push(p.x + nx * u, p.y + v, p.z + nz * u);
    }
  }

  for (let i = 0; i < pts.length - 1; i++) {
    const a = i * ringLen;
    const b = (i + 1) * ringLen;
    for (let k = 0; k < ringLen; k++) {
      const kn = (k + 1) % ringLen;
      indices.push(a + k, b + k, b + kn);
      indices.push(a + k, b + kn, a + kn);
    }
  }

  const addCap = (baseIdx: number, flip: boolean) => {
    const tris = [
      [0, 1, 2], [0, 2, 7],
      [2, 3, 6], [2, 6, 7],
      [3, 4, 5], [3, 5, 6],
    ];
    for (const [i0, i1, i2] of tris) {
      if (flip) indices.push(baseIdx + i0, baseIdx + i2, baseIdx + i1);
      else indices.push(baseIdx + i0, baseIdx + i1, baseIdx + i2);
    }
  };
  addCap(0, true);
  addCap((pts.length - 1) * ringLen, false);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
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
  name?: string
) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

function addStrut(
  parent: THREE.Object3D,
  p1: [number, number, number],
  p2: [number, number, number],
  thick: number,
  mat: THREE.Material,
  name?: string
) {
  const a = new THREE.Vector3(...p1);
  const b = new THREE.Vector3(...p2);
  const dir = b.clone().sub(a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.BoxGeometry(thick, len, thick), mat);
  m.position.copy(a.clone().add(b).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  if (name) m.name = name;
  parent.add(m);
  return m;
}

export function buildF1FullRobot(): F1FullRobotHandle {
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  const robotGroup = new THREE.Group();
  robotGroup.name = 'f1_full_robot_group';
  const trayGroup = new THREE.Group();
  trayGroup.name = 'f1_catch_tray_group';
  const ballsGroup = new THREE.Group();
  ballsGroup.name = 'f1_balls_group';
  const wiresGroup = new THREE.Group();
  wiresGroup.name = 'f1_harness_wires';
  robotGroup.add(wiresGroup);

  // Vật liệu đồng bộ thẩm mỹ với buildV22Mechanical
  const matFrame = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.44, metalness: 0.35 }));
  const matAlu = track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.85 }));
  const matSteel = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.92 }));
  const matBearing = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.95 }));
  const matBrass = track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.32, metalness: 0.82 }));
  const matYellowTT = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.36, metalness: 0.05 }));
  const matTire = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9, metalness: 0.02 }));
  const matBelt = track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.88, metalness: 0.04 }));
  const matPaddle = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55, metalness: 0.05 }));
  const matServoBlk = track(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.48, metalness: 0.1 }));
  const matServoBlu = track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4, metalness: 0.08 }));
  const matRedLock = track(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.3 }));
  const matTrough = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.34,
      metalness: 0.1,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    })
  );
  const matFunnel = track(
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.28,
      metalness: 0.08,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const matGuide = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.24,
      metalness: 0.08,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const matChute = track(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.4,
      metalness: 0.3,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    })
  );
  const matTray = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      roughness: 0.55,
      metalness: 0.06,
      transparent: true,
      opacity: 0.55,
    })
  );
  const matWireRed = track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }));
  const matWireBlk = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 }));
  const matWireYel = track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 }));

  const xRayMats = [matFrame, matAlu, matTrough, matChute, matFunnel, matGuide];
  const baseOpacities = new Map<THREE.MeshStandardMaterial, number>(
    xRayMats.map((m) => [m, m.opacity])
  );

  const mountMats: MountMaterials = {
    yellowTT: matYellowTT,
    alu: matAlu,
    steel: matSteel,
    frame: matFrame,
    brass: matBrass,
    bearing: matBearing,
    dark: matTire,
    servoBlk: matServoBlk,
    servoBlu: matServoBlu,
    redLock: matRedLock,
    belt: matBelt,
  };

  // =========================================================================
  // 1. BÁNH HỞ Ø65 (X = ±122, Y = 32.5, Z = -70) + GÁ TT 1:90 M1 / M2
  // =========================================================================
  const makeWheel = (sign: 1 | -1, name: string) => {
    const wg = new THREE.Group();
    wg.name = name;
    wg.position.set(sign * 122, F1_SPEC.wheelRadius, -70);
    const tire = new THREE.Mesh(
      track(new THREE.CylinderGeometry(F1_SPEC.wheelRadius, F1_SPEC.wheelRadius, 22, 32)),
      matTire
    );
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const rim = new THREE.Mesh(
      track(new THREE.CylinderGeometry(24, 24, 22.8, 24)),
      matYellowTT
    );
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(track(new THREE.BoxGeometry(23.6, 4, 20)), matFrame);
      sp.rotation.x = (i * Math.PI) / 3;
      wg.add(sp);
    }
    const hub = new THREE.Mesh(track(new THREE.CylinderGeometry(6.5, 6.5, 25, 16)), matBrass);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    robotGroup.add(wg);
    return wg;
  };
  const wheelL = makeWheel(1, 'f1_wheel_left');
  const wheelR = makeWheel(-1, 'f1_wheel_right');

  // M1 (bánh trái +X): tâm trục (62, 32.5, -70), hướng ra +X, thân hướng +Z tránh pin & M4
  const m1Res = createTT90MotorWithMount('M1', 1, mountMats, {
    withOuterBearingSpan: 34,
    withInnerBearing: true,
    extraBaseDropY: 8.5,
    bodyDirZ: 1,
  });
  m1Res.group.position.set(62, F1_SPEC.wheelRadius, -70);
  m1Res.disposables.forEach(track);
  robotGroup.add(m1Res.group);

  // M2 (bánh phải −X): đối xứng X = -62, hướng ra -X, thân hướng +Z
  const m2Res = createTT90MotorWithMount('M2', -1, mountMats, {
    withOuterBearingSpan: 34,
    withInnerBearing: true,
    extraBaseDropY: 8.5,
    bodyDirZ: 1,
  });
  m2Res.group.position.set(-62, F1_SPEC.wheelRadius, -70);
  m2Res.disposables.forEach(track);
  robotGroup.add(m2Res.group);

  // =========================================================================
  // 2. MIỆNG THU 170 MM + PHỄU VỀ HỌNG 46 (X−20) + CON LĂN Ø60×160 + PHỤ Ø22
  // =========================================================================
  const gIntake = new THREE.Group();
  gIntake.name = 'f1_intake_group';
  robotGroup.add(gIntake);

  // Mép đón bóng Y5 Z100 dốc lên từ sân (mặt đáy >= Y=0.05)
  const rampLen = Math.hypot(32, F1_SPEC.mouthLipY);
  const ramp = addBox(gIntake, F1_SPEC.mouthW, 2.5, rampLen, 0, F1_SPEC.mouthLipY / 2 + 1.25, 116, matFunnel, 'f1_mouth_ramp');
  ramp.rotation.x = Math.atan2(F1_SPEC.mouthLipY, 32);

  // Sàn phẳng nối miệng Z=98 -> chân thang Z=48 (khớp mượt mép dốc ramp Y5 Z100)
  addBox(gIntake, F1_SPEC.mouthW, 2.5, 50, 0, F1_SPEC.mouthLipY - 1.25, 73, matFunnel, 'f1_mouth_floor');

  // Thành dẫn miệng 170 mm & 2 má phễu gom về họng 46 tại X = -20 (kéo lùi Z=36 khớp chân thang mới)
  addStrut(gIntake, [-85, 22, 128], [-43, 28, 36], 3.0, matAlu, 'f1_funnel_wall_right');
  addStrut(gIntake, [85, 22, 128], [5, 28, 36], 3.0, matAlu, 'f1_funnel_wall_left');
  addBox(gIntake, 3.0, 26, 26, -85, 15, 116, matFrame, 'f1_mouth_side_right');
  addBox(gIntake, 3.0, 26, 26, 85, 15, 116, matFrame, 'f1_mouth_side_left');
  // Giá đỡ con lăn trước (2 cần nhún gắn vào vách miệng)
  addBox(gIntake, 4.0, 56, 12, -85, 44, 115, matAlu, 'f1_roller_arm_right');
  addBox(gIntake, 4.0, 56, 12, 85, 44, 115, matAlu, 'f1_roller_arm_left');

  // Con lăn mềm trước Ø60 × 160 (trục Y67 Z115, nhún tối đa 6 mm)
  const frontRollerGrp = new THREE.Group();
  frontRollerGrp.name = 'f1_front_roller';
  frontRollerGrp.position.set(0, F1_SPEC.frontRollerY, F1_SPEC.frontRollerZ);
  const rTex = makeRollerStripeTexture('#2563eb', '#93c5fd');
  if (rTex) track(rTex);
  const matFrontRoller = track(
    new THREE.MeshStandardMaterial({
      color: rTex ? 0xffffff : 0x2563eb,
      ...(rTex ? { map: rTex } : {}),
      roughness: 0.78,
    })
  );
  const frontCyl = new THREE.Mesh(
    track(new THREE.CylinderGeometry(F1_SPEC.frontRollerR, F1_SPEC.frontRollerR, F1_SPEC.frontRollerLen, 28)),
    matFrontRoller
  );
  frontCyl.rotation.z = Math.PI / 2;
  frontCyl.castShadow = true;
  frontRollerGrp.add(frontCyl);
  const frontAxle = new THREE.Mesh(track(new THREE.CylinderGeometry(3.0, 3.0, 178, 14)), matSteel);
  frontAxle.rotation.z = Math.PI / 2;
  frontRollerGrp.add(frontAxle);
  gIntake.add(frontRollerGrp);

  // Con lăn tiếp sức Ø22 (X−10 Y51.5 Z72.5)
  const assistRollerGrp = new THREE.Group();
  assistRollerGrp.name = 'f1_assist_roller';
  assistRollerGrp.position.set(F1_SPEC.assistRollerX, F1_SPEC.assistRollerY, F1_SPEC.assistRollerZ);
  const aTex = makeRollerStripeTexture('#059669', '#a7f3d0');
  if (aTex) track(aTex);
  const matAssist = track(
    new THREE.MeshStandardMaterial({
      color: aTex ? 0xffffff : 0x059669,
      ...(aTex ? { map: aTex } : {}),
      roughness: 0.65,
    })
  );
  const assistCyl = new THREE.Mesh(
    track(new THREE.CylinderGeometry(F1_SPEC.assistRollerR, F1_SPEC.assistRollerR, F1_SPEC.assistRollerLen, 22)),
    matAssist
  );
  assistCyl.rotation.z = Math.PI / 2;
  assistRollerGrp.add(assistCyl);
  const assistAxle = new THREE.Mesh(track(new THREE.CylinderGeometry(2.5, 2.5, 62, 12)), matSteel);
  assistAxle.rotation.z = Math.PI / 2;
  assistRollerGrp.add(assistAxle);
  gIntake.add(assistRollerGrp);
  // Gối trượt nhún dọc cho con lăn phụ Ø22 (rãnh trượt dài 10 mm cho hành trình ≥8 mm, kèm lò xo nén)
  for (const bx of [-39, 19] as const) {
    const tag = bx < 0 ? 'r' : 'l';
    addBox(gIntake, 4.0, 34, 12, bx, 48, F1_SPEC.assistRollerZ, matAlu, `f1_assist_slide_housing_${tag}`);
    addBox(gIntake, 4.6, 12, 4.0, bx, 55.5, F1_SPEC.assistRollerZ, matTire, `f1_assist_slide_slot_${tag}`);
    const spring = new THREE.Mesh(track(new THREE.CylinderGeometry(3.2, 3.2, 7.0, 10)), matBrass);
    spring.position.set(bx, 63.0, F1_SPEC.assistRollerZ);
    spring.name = `f1_assist_spring_${tag}`;
    gIntake.add(spring);
  }

  // =========================================================================
  // 3. THANG NÂNG ĐAI ĐÔI GT2-672 36T (X−20, BSLO Y48 Z10, BSHI Y341.94 Z70) + GÁ M3
  // =========================================================================
  const gElev = new THREE.Group();
  gElev.name = 'f1_elevator_group';
  robotGroup.add(gElev);

  const beltLeftX = F1_SPEC.laneX + F1_SPEC.beltHalfSpanX; // +7
  const beltRightX = F1_SPEC.laneX - F1_SPEC.beltHalfSpanX; // -47
  for (const bx of [beltRightX, beltLeftX]) {
    const beltMesh = createClosedBeltMesh(
      F1_SPEC.bsloY,
      F1_SPEC.bsloZ,
      F1_SPEC.bshiY,
      F1_SPEC.bshiZ,
      F1_SPEC.pulleyPitchR,
      F1_SPEC.beltWidth,
      F1_SPEC.beltThickness,
      matBelt
    );
    beltMesh.position.x = bx;
    beltMesh.name = bx > 0 ? 'f1_belt_left' : 'f1_belt_right';
    gElev.add(beltMesh);

    // Puly dưới & trên kèm vành chống tuột
    for (const [py, pz, tag] of [
      [F1_SPEC.bsloY, F1_SPEC.bsloZ, 'lo'],
      [F1_SPEC.bshiY, F1_SPEC.bshiZ, 'hi'],
    ] as const) {
      const p = new THREE.Mesh(
        track(new THREE.CylinderGeometry(F1_SPEC.pulleyPitchR, F1_SPEC.pulleyPitchR, F1_SPEC.beltWidth + 1, 24)),
        matBrass
      );
      p.rotation.z = Math.PI / 2;
      p.position.set(bx, py, pz);
      p.name = `f1_pulley_${bx > 0 ? 'l' : 'r'}_${tag}`;
      gElev.add(p);
      // Vành chống tuột hai bên mỗi puly
      for (const side of [-1, 1] as const) {
        const fl = new THREE.Mesh(
          track(new THREE.CylinderGeometry(F1_SPEC.pulleyPitchR + 3.0, F1_SPEC.pulleyPitchR + 3.0, 1.2, 24)),
          matAlu
        );
        fl.rotation.z = Math.PI / 2;
        fl.position.set(bx + side * (F1_SPEC.beltWidth / 2 + 1.0), py, pz);
        gElev.add(fl);
      }
    }

    // Dầm thang chịu lực nối BSLO -> BSHI (dịch ngoài bề mặt đai để không quẹt cánh)
    addStrut(
      gElev,
      [bx + (bx > F1_SPEC.laneX ? 8 : -8), F1_SPEC.bsloY, F1_SPEC.bsloZ - 4],
      [bx + (bx > F1_SPEC.laneX ? 8 : -8), F1_SPEC.bshiY, F1_SPEC.bshiZ - 4],
      6.0,
      matFrame,
      bx > F1_SPEC.laneX ? 'f1_elev_rail_l' : 'f1_elev_rail_r'
    );
  }
  // Trục BSLO & BSHI nối liền 2 puly
  const axleLo = new THREE.Mesh(track(new THREE.CylinderGeometry(2.5, 2.5, 76, 14)), matSteel);
  axleLo.rotation.z = Math.PI / 2;
  axleLo.position.set(F1_SPEC.laneX, F1_SPEC.bsloY, F1_SPEC.bsloZ);
  gElev.add(axleLo);
  const axleHi = new THREE.Mesh(track(new THREE.CylinderGeometry(2.5, 2.5, 76, 14)), matSteel);
  axleHi.rotation.z = Math.PI / 2;
  axleHi.position.set(F1_SPEC.laneX, F1_SPEC.bshiY, F1_SPEC.bshiZ);
  gElev.add(axleHi);

  // Vách chặn trước bóng đi lên dọc thang (dịch lùi −10 mm khớp bsloZ=0, bshiZ=60)
  addStrut(
    gElev,
    [F1_SPEC.laneX, 54, 52],
    [F1_SPEC.laneX, 344, 112],
    44,
    matGuide,
    'f1_elev_front_guide'
  ).scale.set(1, 1, 0.06);

  // 12 cánh chẻ đôi bước 56 mm (khe giữa 16 mm cho lưỡi lược)
  const paddles: THREE.Mesh[] = [];
  const paddleGeo = track(new THREE.BoxGeometry(19, 3.0, 26));
  const paddleMat = matPaddle;
  for (let i = 0; i < F1_SPEC.paddleCount; i++) {
    const holder = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.1, 0.1)), paddleMat);
    holder.visible = true;
    const wingL = new THREE.Mesh(paddleGeo, paddleMat);
    wingL.position.set(17.5, 0, 14);
    const wingR = new THREE.Mesh(paddleGeo, paddleMat);
    wingR.position.set(-17.5, 0, 14);
    holder.add(wingL, wingR);
    holder.name = `f1_paddle_${i}`;
    gElev.add(holder);
    paddles.push(holder);
  }

  // Lưỡi lược & cầu chuyển trên đỉnh (Z60 Y376.10 -> cầu 32 mm dốc 11.74° -> Z28 Y369.45)
  const bridgeSlopeRad = Math.atan2(
    F1_SPEC.crestY - F1_SPEC.bridgeEndY,
    F1_SPEC.bridgeHorizLen
  );
  addBox(gElev, 13, 2.5, 22, F1_SPEC.laneX, 351.6, 48, matBrass, 'f1_crest_comb').rotation.x = -bridgeSlopeRad;
  addBox(gElev, 50, 2.5, 34, F1_SPEC.laneX, 350.9, 44, matTrough, 'f1_crest_bridge').rotation.x = -bridgeSlopeRad;
  // Vách hứng lùi về Z=118 (mặt trong Z=116.5 -> hở +2.34 mm ngoài đỉnh bóng Z=114.15!)
  addBox(gElev, 52, 62, 3.0, F1_SPEC.laneX, 369, 118, matGuide, 'f1_crest_catch_wall');

  // M3 · Gá TT 1:90 thực đặt lệch tại X=28, Y=48, Z=10 (thân hướng -Z, rõ M1/M2/M4 & pin)
  const m3Res = createTT90MotorWithMount('M3', -1, mountMats, {
    withOuterBearingSpan: 24,
    withInnerBearing: true,
    includeBeltFlange: true,
    includeTensioner: true,
    extraBaseDropY: 22,
    bodyDirZ: -1,
  });
  m3Res.group.position.set(28, F1_SPEC.bsloY, F1_SPEC.bsloZ);
  m3Res.disposables.forEach(track);
  robotGroup.add(m3Res.group);

  // Dây đai phụ truyền từ M3 lên con lăn trước Ø60 (trực quan)
  const intakeDriveBelt = createClosedBeltMesh(
    F1_SPEC.bsloY,
    F1_SPEC.bsloZ,
    F1_SPEC.frontRollerY,
    F1_SPEC.frontRollerZ,
    7.5,
    4.0,
    1.6,
    matBelt
  );
  intakeDriveBelt.position.x = 20;
  intakeDriveBelt.name = 'f1_intake_drive_belt';
  gElev.add(intakeDriveBelt);

  // =========================================================================
  // 4. MÁNG U MỘT LÀN DỐC 9° (R60, lòng 44, thành 1.5×30) + S3 (1×MG90S) + S1 (MG996R)
  // =========================================================================
  const gU = new THREE.Group();
  gU.name = 'f1_u_trough_group';
  robotGroup.add(gU);

  const uPts = [];
  for (let i = 0; i <= 110; i++) {
    uPts.push(evalUTrack((i / 110) * F1_SPEC.uHorizLen));
  }
  const uGeo = track(
    createContinuousChannelGeometry(
      uPts,
      F1_SPEC.uInnerW,
      F1_SPEC.uWallThick,
      F1_SPEC.uWallHeight,
      F1_SPEC.uFloorThick,
      F1_SPEC.ballRadius
    )
  );
  const uMesh = new THREE.Mesh(uGeo, matTrough);
  uMesh.name = 'f1_u_trough_channel';
  uMesh.castShadow = true;
  uMesh.receiveShadow = true;
  gU.add(uMesh);

  // Chân cột chịu lực đỡ máng U xuống khung chassis
  const uP1 = evalUTrack(40);
  addStrut(gU, [uP1.x - 24, 62, uP1.z], [uP1.x - 24, uP1.y - 23, uP1.z], 5.0, matAlu, 'f1_u_post_1');
  const uP2 = evalUTrack(190);
  addStrut(gU, [uP2.x + 26, 62, uP2.z], [uP2.x + 26, uP2.y - 23, uP2.z], 5.0, matAlu, 'f1_u_post_2');
  const uP3 = evalUTrack(340);
  addStrut(gU, [uP3.x + 22, 62, uP3.z], [uP3.x + 22, uP3.y - 23, uP3.z], 5.0, matAlu, 'f1_u_post_3');

  // S3 · MỘT CON SERVO MG90S DUY NHẤT (chặn kép +40° ↔ −40°), lắp mặt trong X=76 hướng +X
  const s3Mount = createMG90SWithMount('S3', 1, mountMats);
  s3Mount.group.position.set(74, F1_S3_ROCKER.pivotY, F1_S3_ROCKER.pivotZ);
  s3Mount.disposables.forEach(track);
  robotGroup.add(s3Mount.group);

  // Tay đòn bập bênh S3 xoay đồng trục X tại (100, 339, 86)
  const s3Rocker = new THREE.Group();
  s3Rocker.name = 'f1_s3_rocker';
  s3Rocker.position.set(F1_S3_ROCKER.pivotX, F1_S3_ROCKER.pivotY, F1_S3_ROCKER.pivotZ);
  // Thanh nối từ trục servo đến tâm làn bóng X=100
  const s3Axle = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.6, 36, 14)), matSteel);
  s3Axle.rotation.z = Math.PI / 2;
  s3Axle.position.set(-12, 0, 0);
  s3Rocker.add(s3Axle);
  // Cánh tay sau & chốt chặn sau (r=2.0 tại Z=-21 -> chặn B2 tại -40° ở Z=71.2, Y=325, mở +14.4 mm trên B2 tại +40°)
  addStrut(s3Rocker, [-14, 0, 0], [-14, F1_S3_ROCKER.armDy, F1_S3_ROCKER.rearArmZ], 4.0, matAlu, 'f1_s3_arm_rear');
  const rearPin = new THREE.Mesh(track(new THREE.CylinderGeometry(2.0, 2.0, 34, 14)), matPaddle);
  rearPin.rotation.z = Math.PI / 2;
  rearPin.position.set(0, F1_S3_ROCKER.armDy, F1_S3_ROCKER.rearArmZ);
  rearPin.name = 'f1_s3_rear_pin';
  s3Rocker.add(rearPin);
  // Cánh tay trước & chốt chặn trước (r=2.0 tại Z=+38 -> chặn B1 tại +40° ở Z=113.8, Y=314, mở +32 mm trên B1 tại -40°)
  addStrut(s3Rocker, [-14, 0, 0], [-14, F1_S3_ROCKER.armDy, F1_S3_ROCKER.frontArmZ], 4.0, matAlu, 'f1_s3_arm_front');
  const frontPin = new THREE.Mesh(track(new THREE.CylinderGeometry(2.0, 2.0, 34, 14)), matRedLock);
  frontPin.rotation.z = Math.PI / 2;
  frontPin.position.set(0, F1_S3_ROCKER.armDy, F1_S3_ROCKER.frontArmZ);
  frontPin.name = 'f1_s3_front_pin';
  s3Rocker.add(frontPin);
  robotGroup.add(s3Rocker);

  // S1 · SERVO MG996R GẬP MÁNG XẢ (lắp mặt trong X=74 hướng +X -> maxX ≤ 126 mm!)
  const s1PivotY = 307 - F1_SPEC.ballRadius; // đáy cửa ra máng U tại Z=114
  const s1Mount = createMG996RWithMount('S1', 1, mountMats, { withOppositeSupport: false });
  s1Mount.group.position.set(72, s1PivotY, 114);
  s1Mount.disposables.forEach(track);
  robotGroup.add(s1Mount.group);
  // Gối đỡ đối diện cho trục bản lề máng S1 (X=124)
  addBox(gU, 4.0, 26, 16, 124, s1PivotY, 114, matFrame, 'f1_s1_opp_bearing');

  // Máng xả S1 nghiêng từ (100, 287, 114) xuống (100, 204, 232)
  const s1Chute = new THREE.Group();
  s1Chute.name = 'f1_s1_chute';
  s1Chute.position.set(100, s1PivotY, 114);
  const chDz = F1_SPEC.chuteEndZ - 114;
  const chDy = F1_SPEC.chuteEndFloorY - s1PivotY;
  const chLen = Math.hypot(chDz, chDy);
  const chSlope = Math.atan2(-chDy, chDz);
  const chInner = new THREE.Group();
  chInner.rotation.x = chSlope;
  addBox(chInner, 44, 2.5, chLen, 0, -1.25, chLen / 2, matChute, 'f1_chute_floor');
  addBox(chInner, 2.0, 26, chLen, -23, 12, chLen / 2, matChute, 'f1_chute_wall_r');
  addBox(chInner, 2.0, 26, chLen, 23, 12, chLen / 2, matChute, 'f1_chute_wall_l');
  s1Chute.add(chInner);
  robotGroup.add(s1Chute);

  // =========================================================================
  // 5. BA GÁ NÂNG CẤP CHO CỤM CỜ & CỤM TỜI TRÊN KHUNG V22 (S4, S2, M4, S5)
  // =========================================================================
  // S4 · MG996R tay cờ (có trục đỡ riêng) — gắn cột X=-104 Y=258 Z=-10
  const s4Mount = createMG996RWithMount('S4', -1, mountMats, { withOppositeSupport: true });
  s4Mount.group.position.set(-88, 258.07, -10);
  s4Mount.disposables.forEach(track);
  robotGroup.add(s4Mount.group);

  // S2 · MG90S kẹp cờ — gắn đầu tay cờ khi thu gọn (X=-104, Y=120, Z=-4)
  const s2Mount = createMG90SWithMount('S2', -1, mountMats);
  s2Mount.group.position.set(-86, 122, -4);
  s2Mount.disposables.forEach(track);
  robotGroup.add(s2Mount.group);

  // M4 · TT 1:90 tang tời (2 trụ gối đứng + khóa cơ) — nâng cao trên bệ PCB (Y=104), thân hướng +Z tránh cột leo & pin
  const m4Mount = createTT90MotorWithMount('M4', 1, mountMats, {
    withOuterBearingSpan: 24,
    withInnerBearing: true,
    extraBaseDropY: 8,
    bodyDirZ: 1,
  });
  m4Mount.group.position.set(28, 104, -92);
  m4Mount.disposables.forEach(track);
  robotGroup.add(m4Mount.group);
  // 2 trụ gối đứng tăng cứng tang tời (khóa cơ)
  addBox(robotGroup, 8, 72, 24, -28, 84, -98, matFrame, 'f1_m4_post_right');
  addBox(robotGroup, 8, 72, 24, 42, 84, -98, matFrame, 'f1_m4_post_left');
  addBox(robotGroup, 10, 12, 16, 28, 134, -98, matRedLock, 'f1_m4_mech_lock_bar');

  // S5 · MG996R nhả cóc an toàn (khóa cơ mặc định khi mất điện)
  const s5Mount = createMG996RWithMount('S5', -1, mountMats, { withOppositeSupport: false });
  s5Mount.group.position.set(66, 146, -68);
  s5Mount.disposables.forEach(track);
  robotGroup.add(s5Mount.group);

  // =========================================================================
  // 6. KHAY NHẬN BÓNG PHÍA TRƯỚC CỬA XẢ (ngoài bao robot)
  // =========================================================================
  const tW = F1_SPEC.trayWidth;
  const tLen = F1_SPEC.trayMaxZ - F1_SPEC.trayMinZ;
  const tMidZ = (F1_SPEC.trayMinZ + F1_SPEC.trayMaxZ) / 2;
  addBox(trayGroup, tW, F1_SPEC.trayFloorY, tLen, F1_SPEC.trayCenterX, F1_SPEC.trayFloorY / 2, tMidZ, matTray, 'f1_tray_floor');
  addBox(trayGroup, 3, F1_SPEC.trayWallH, tLen, F1_SPEC.trayCenterX - tW / 2, F1_SPEC.trayWallH / 2, tMidZ, matTray, 'f1_tray_wall_r');
  addBox(trayGroup, 3, F1_SPEC.trayWallH, tLen, F1_SPEC.trayCenterX + tW / 2, F1_SPEC.trayWallH / 2, tMidZ, matTray, 'f1_tray_wall_l');
  addBox(trayGroup, tW, F1_SPEC.trayWallH, 3, F1_SPEC.trayCenterX, F1_SPEC.trayWallH / 2, F1_SPEC.trayMaxZ, matTray, 'f1_tray_wall_f');
  addBox(trayGroup, tW, F1_SPEC.trayWallH * 0.55, 3, F1_SPEC.trayCenterX, F1_SPEC.trayWallH * 0.275, F1_SPEC.trayMinZ, matTray, 'f1_tray_wall_b');

  // =========================================================================
  // 7. 9 QUẢ BÓNG CAM Ø40 ĐÁNH SỐ 1–9
  // =========================================================================
  const ballGeo = track(new THREE.SphereGeometry(F1_SPEC.ballRadius, 24, 18));
  const ballMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < F1_SPEC.ballCount; i++) {
    const tex = makeNumberedBallTexture(i + 1);
    if (tex) track(tex);
    const mat = track(
      new THREE.MeshStandardMaterial({
        color: tex ? 0xffffff : 0xea580c,
        ...(tex ? { map: tex } : {}),
        roughness: 0.34,
        metalness: 0.05,
      })
    );
    const m = new THREE.Mesh(ballGeo, mat);
    m.name = `f1_ball_${i + 1}`;
    m.castShadow = true;
    m.receiveShadow = true;
    ballsGroup.add(m);
    ballMeshes.push(m);
  }

  // =========================================================================
  // 8. BÓ DÂY ĐIỆN KẾT NỐI TỪ PCB (0, 76, -96) ĐẾN M1–M4 & S1–S5
  // =========================================================================
  const addWire = (pts: [number, number, number][], mat: THREE.Material, name: string) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const geo = track(new THREE.TubeGeometry(curve, 16, 1.35, 6, false));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    wiresGroup.add(mesh);
  };
  addWire([[32, 74, -84], [52, 60, -78], [62, 42, -74]], matWireRed, 'wire_m1');
  addWire([[-32, 74, -84], [-52, 60, -78], [-62, 42, -74]], matWireRed, 'wire_m2');
  addWire([[24, 72, -68], [38, 66, -24], [44, 54, -2]], matWireYel, 'wire_m3');
  addWire([[10, 74, -104], [16, 70, -102]], matWireBlk, 'wire_m4');
  addWire([[40, 78, -80], [88, 130, -40], [134, 286, 108]], matWireYel, 'wire_s1');
  addWire([[-40, 78, -76], [-78, 100, -34], [-86, 122, -14]], matWireBlk, 'wire_s2');
  addWire([[36, 78, -72], [96, 200, -24], [134, 339, 76]], matWireYel, 'wire_s3');
  addWire([[-40, 78, -84], [-72, 160, -46], [-88, 258, -14]], matWireRed, 'wire_s4');
  addWire([[40, 80, -88], [58, 118, -78], [66, 146, -72]], matWireBlk, 'wire_s5');

  const mountGroups: Record<F1MountId, THREE.Group> = {
    M1: m1Res.group,
    M2: m2Res.group,
    M3: m3Res.group,
    M4: m4Mount.group,
    S1: s1Mount.group,
    S2: s2Mount.group,
    S3: s3Mount.group,
    S4: s4Mount.group,
    S5: s5Mount.group,
  };

  // Áp dụng khung động học F1
  const applyFrame = (state: F1FrameState, wheelAngleRad = 0) => {
    wheelL.rotation.x = wheelAngleRad;
    wheelR.rotation.x = wheelAngleRad;

    frontRollerGrp.position.y = F1_SPEC.frontRollerY + state.rollerLiftMm;
    frontRollerGrp.rotation.x = state.rollerAngleRad;
    assistRollerGrp.position.y = F1_SPEC.assistRollerY + state.assistLiftMm;
    assistRollerGrp.rotation.x = state.assistAngleRad;

    for (let i = 0; i < paddles.length; i++) {
      const s = (state.beltS + i * F1_SPEC.paddlePitch) % F1_SPEC.beltLength;
      const pose = evalF1PaddlePose(s);
      paddles[i].position.set(F1_SPEC.laneX, pose.y, pose.z);
      paddles[i].rotation.x = Math.atan2(pose.nz, pose.ny) - Math.PI / 2;
    }

    // Tay đòn bập bênh 1×MG90S
    s3Rocker.rotation.x = (state.s3RockerAngleDeg * Math.PI) / 180;

    // 9 bóng Ø40 xoay thật theo quãng đường lăn
    for (let i = 0; i < ballMeshes.length; i++) {
      const b = state.balls[i];
      if (!b) continue;
      ballMeshes[i].position.set(b.x, b.y, b.z);
      ballMeshes[i].rotation.set(b.spinX, b.spinY, b.spinZ);
    }

    void F1_ELEV_LEN;
  };

  const setXRay = (enabled: boolean) => {
    for (const m of xRayMats) {
      const base = baseOpacities.get(m) ?? 1;
      m.transparent = enabled || base < 0.99;
      m.opacity = enabled ? Math.min(base, 0.22) : base;
      m.depthWrite = !enabled && base >= 0.99;
      m.needsUpdate = true;
    }
  };

  const setChuteStowed = (stowed: boolean) => {
    // Gập máng S1 dựng đứng lên trên (+Z=114 -> Y lên) để kiểm bao hình thu gọn ≤ 295×295×500 mm
    s1Chute.rotation.x = stowed ? -Math.PI / 2 - chSlope : 0;
  };

  return {
    robotGroup,
    trayGroup,
    ballsGroup,
    ballMeshes,
    mountGroups,
    movingGroups: {
      frontRoller: frontRollerGrp,
      assistRoller: assistRollerGrp,
      s3Rocker,
      s1Chute,
      paddles,
      wheelL,
      wheelR,
    },
    wiresGroup,
    applyFrame,
    setXRay,
    setChuteStowed,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
