import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  buildThingBotScene,
  PlateId,
  SceneHandles,
} from '../scene/buildScene';
import {
  KinematicsState,
  loadPartial16Assembly,
  Partial16Handle,
  RepoPart,
} from '../scene/loadPartial16';
import {
  BallTestMode,
  buildV22MechanicalRobot,
  CutawayMode,
  V22MechHandle,
  V22MechKinematics,
} from '../scene/buildV22Mechanical';
import { PhysicalBallSystem, S3CycleStep } from '../domain/ballSystemR2';
import { P02_CONVEYOR_SPEC } from '../domain/intakePhysics';
import {
  computeF1Frame,
  F1_AUTO_TOTAL_DURATION,
  F1_LOAD_COMPLETE_TIME,
  F1_S3_CYCLE_DUR,
  type F1FrameState,
  type F1Mode,
} from '../domain/f1Kinematics';
import {
  runF1CollisionAudit,
  type F1CollisionAuditReport,
} from '../domain/f1CollisionAudit';
import {
  buildF1FullRobot,
  type F1FullRobotHandle,
} from '../scene/buildF1FullRobot';
import { F1_MOUNT_META, type F1MountId } from '../scene/f1Mounts';

type ViewMode = 'f1full' | 'v22clean' | 'partial16' | 'coupon' | 'envelope';

interface Viewport3DProps {
  className?: string;
}

const F1_MOUNT_ORDER: F1MountId[] = ['M1', 'M2', 'M3', 'M4', 'S1', 'S2', 'S3', 'S4', 'S5'];

const CAMERA_PRESETS: Record<
  string,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  f1Overview: { pos: [490, 355, 620], target: [20, 185, 85] },
  f1Top: { pos: [20, 760, 110], target: [20, 160, 95] },
  f1Side: { pos: [660, 215, 70], target: [0, 195, 70] },
  f1Intake: { pos: [215, 115, 310], target: [-10, 52, 82] },
  f1Handover: { pos: [195, 425, 185], target: [-10, 352, 52] },
  f1Exit: { pos: [315, 305, 325], target: [100, 265, 155] },
  repoIso: { pos: [430, 340, 520], target: [0, 185, -10] },
  repoFront: { pos: [0, 210, 620], target: [0, 185, -10] },
  repoSide: { pos: [620, 210, -10], target: [0, 185, -10] },
  repoTop: { pos: [0, 740, 1], target: [0, 140, -10] },
  repoBottom: { pos: [0, -480, 120], target: [0, 35, 10] },
  topArrows: { pos: [110, 560, 260], target: [45, 245, 5] },
  cutLong: { pos: [370, 152, 26], target: [0, 144, 14] },
  cutCross: { pos: [0, 315, -72], target: [0, 134, 8] },
  couponIso: { pos: [215, 225, 245], target: [0, 4, 0] },
  couponTop: { pos: [0, 355, 1], target: [0, 0, 0] },
  envelopeIso: { pos: [430, 340, 470], target: [0, 180, 0] },
  envelopeSide: { pos: [540, 190, 0], target: [0, 180, 0] },
};

export function Viewport3D({ className = '' }: Viewport3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const handlesRef = useRef<SceneHandles | null>(null);
  const partial16Ref = useRef<Partial16Handle | null>(null);
  const v22Ref = useRef<V22MechHandle | null>(null);
  const f1Ref = useRef<F1FullRobotHandle | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
  } | null>(null);

  const [mode, setMode] = useState<ViewMode>('f1full');
  const [f1Mode, setF1Mode] = useState<F1Mode>('auto');
  const [f1Speed, setF1Speed] = useState<number>(1);
  const [f1Stowed, setF1Stowed] = useState(false);
  const [f1Hud, setF1Hud] = useState<F1FrameState>(() => computeF1Frame(0, 'auto'));
  const [activeMount, setActiveMount] = useState<F1MountId | null>(null);
  const [auditReport, setAuditReport] = useState<F1CollisionAuditReport | null>(null);
  const [showAuditDetails, setShowAuditDetails] = useState(false);
  const [openMenu, setOpenMenu] = useState<'none' | 'views' | 'mounts'>('none');
  const f1CameraRef = useRef<{
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    mount: HTMLDivElement;
  } | null>(null);
  const f1LastPresetRef = useRef<'f1Overview' | 'f1Top' | 'f1Side' | 'f1Intake' | 'f1Handover' | 'f1Exit' | 'custom'>('f1Overview');
  const f1SimRef = useRef({
    t: 0,
    mode: 'auto' as F1Mode,
    speed: 1,
    manualReleaseTimes: [] as number[],
    lastUiPush: 0,
    wheelAngle: 0,
    chuteStowed: false,
  });
  const [plate, setPlate] = useState<PlateId>(1);
  const [showDefects, setShowDefects] = useState(true);
  const [showOpenBudget, setShowOpenBudget] = useState(false);
  const [showKeepout, setShowKeepout] = useState(true);
  const [casterYaw, setCasterYaw] = useState(0);
  const [dischargeTick, setDischargeTick] = useState(0);
  const [cutaway, setCutaway] = useState<CutawayMode>('none');
  const [ballTest, setBallTest] = useState<BallTestMode>('idle');
  const [showSpaceAudit, setShowSpaceAudit] = useState(false);
  const [xRayMode, setXRayMode] = useState(false);
  const [showTrajectory, setShowTrajectory] = useState(true);
  const [showCollisions, setShowCollisions] = useState(false);
  const [powerLost, setPowerLost] = useState(false);
  const [hudStats, setHudStats] = useState<{
    accepted: number;
    stored: number;
    returned: number;
    balanced: boolean;
    rejected: number;
    s3Step: S3CycleStep;
    rearClosed: boolean;
    frontClosed: boolean;
    discharged: number;
  }>({
    accepted: 0,
    stored: 0,
    returned: 0,
    balanced: true,
    rejected: 0,
    s3Step: 'SAFE_IDLE',
    rearClosed: true,
    frontClosed: true,
    discharged: 0,
  });

  // Real physical ball state machine — defaults EMPTY (0/8) for honest match start!
  const ballSysRef = useRef<PhysicalBallSystem | null>(null);
  if (!ballSysRef.current) {
    const sys = new PhysicalBallSystem();
    sys.requireChuteSettled = true;
    ballSysRef.current = sys;
  }
  const hudSyncCounterRef = useRef(0);
  const spawnQueueRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const simAccumRef = useRef(0);
  const pendingDischargeRef = useRef(false);
  const [s1Locked, setS1Locked] = useState(false);

  // Partial-16 interactive state
  const [repoLoading, setRepoLoading] = useState(true);
  const [repoError, setRepoError] = useState<string | null>(null);
  const [repoPartsCount, setRepoPartsCount] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [explode, setExplode] = useState(0);
  const [mast, setMast] = useState(0);
  const [chuteAngle, setChuteAngle] = useState(82);
  const [flagArm, setFlagArm] = useState(0);
  const [showShell, setShowShell] = useState(false);
  const [showField, setShowField] = useState(false);
  const [showRepoEnv, setShowRepoEnv] = useState(false);
  const [showMechanisms, setShowMechanisms] = useState(false);
  const [selectedPart, setSelectedPart] = useState<RepoPart | null>(null);

  const [dockOpen, setDockOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  // Mutable ref read inside animation loop without rebuilding WebGL
  const animStateRef = useRef<{
    mode: ViewMode;
    playing: boolean;
    explode: number;
    explodeTarget: number;
    mast: number;
    mastTarget: number;
    chuteAngle: number;
    chuteTarget: number;
    flagArm: number;
    flagTarget: number;
    beltS: number;
    wheelAngle: number;
    rollerAngle: number;
    casterYaw: number;
    dischargePhase: number;
    showKeepout: boolean;
    ballTestMode: BallTestMode;
    ballTestTime: number;
  }>({
    mode: 'f1full',
    playing: true,
    explode: 0,
    explodeTarget: 0,
    mast: 0,
    mastTarget: 0,
    chuteAngle: 82,
    chuteTarget: 82,
    flagArm: 0,
    flagTarget: 0,
    beltS: 0,
    wheelAngle: 0,
    rollerAngle: 0,
    casterYaw: 0,
    dischargePhase: 0,
    showKeepout: true,
    ballTestMode: 'idle',
    ballTestTime: 0,
  });

  // Sync UI state -> refs + scene visibility
  useEffect(() => {
    const a = animStateRef.current;
    a.mode = mode;
    a.playing = playing;
    a.explodeTarget = explode / 100;
    a.mastTarget = mast / 100;
    a.chuteTarget = chuteAngle;
    a.flagTarget = flagArm;
    a.casterYaw = (casterYaw * Math.PI) / 180;
    a.showKeepout = showKeepout;
    a.ballTestMode = ballTest;

    const h = handlesRef.current;
    if (h) {
      h.couponGroup.visible = mode === 'coupon';
      h.plateGroups[1].visible = mode === 'coupon' && plate === 1;
      h.plateGroups[2].visible = mode === 'coupon' && plate === 2;
      h.plateGroups[3].visible = mode === 'coupon' && plate === 3;
      h.envelopeGroup.visible = mode === 'envelope';
      h.openBudgetMesh.visible = mode === 'envelope' && showOpenBudget;
      h.defectHighlights.forEach((m) => {
        m.visible = mode === 'coupon' && plate === 1 && showDefects;
      });
    }
    const v22 = v22Ref.current;
    const f1 = f1Ref.current;
    if (v22) {
      const isF1 = mode === 'f1full';
      v22.root.visible = mode === 'v22clean' || isF1;
      v22.setF1HostMode(isF1);
      v22.setShowShell(showShell);
      v22.setShowField(showField);
      v22.setShowEnvelope(showRepoEnv);
      v22.setXRayMode(xRayMode);
      if (!isF1) {
        v22.setShowKeepout(showKeepout);
        v22.setCutawayMode(cutaway);
        v22.setShowSpaceAudit(showSpaceAudit);
        v22.setShowTrajectory(showTrajectory);
        v22.setShowCollisions(showCollisions);
      }
    }
    if (f1) {
      const isF1 = mode === 'f1full';
      f1.robotGroup.visible = isF1;
      f1.trayGroup.visible = isF1;
      f1.ballsGroup.visible = isF1;
      f1.setXRay(xRayMode);
      f1.setChuteStowed(f1Stowed);
    }
    f1SimRef.current.mode = f1Mode;
    f1SimRef.current.speed = f1Speed;
    f1SimRef.current.chuteStowed = f1Stowed;
    const p16 = partial16Ref.current;
    if (p16) {
      p16.root.visible = mode === 'partial16';
      p16.setGroupVisibility({
        shell: showShell,
        field: showField,
        envelope: showRepoEnv,
      });
    }
    if (mode !== 'partial16') {
      setSelectedPart(null);
      p16?.highlightPart(null);
    }
    requestRenderRef.current();
  }, [
    mode,
    plate,
    showDefects,
    showOpenBudget,
    showKeepout,
    casterYaw,
    cutaway,
    ballTest,
    showSpaceAudit,
    xRayMode,
    showTrajectory,
    showCollisions,
    playing,
    explode,
    mast,
    chuteAngle,
    flagArm,
    showShell,
    showField,
    showRepoEnv,
    f1Mode,
    f1Speed,
    f1Stowed,
  ]);

  useEffect(() => {
    if (dischargeTick > 0 && ballSysRef.current) {
      const sys = ballSysRef.current;
      // Refuse discharge on power loss or empty robot
      if (sys.s3.powerLost || sys.getStoredCount() === 0) return;
      // If S1 is stowed upward (> -2 deg) or still moving toward target, queue & lower S1 first!
      if (animStateRef.current.chuteAngle > -2 || Math.abs(animStateRef.current.chuteAngle - animStateRef.current.chuteTarget) > 0.5) {
        pendingDischargeRef.current = true;
      } else {
        sys.chuteAngleDeg = animStateRef.current.chuteAngle;
        sys.chuteTargetDeg = animStateRef.current.chuteTarget;
        if (!sys.triggerDischargeOne()) {
          pendingDischargeRef.current = true;
        }
      }
      requestRenderRef.current();
    }
  }, [dischargeTick]);

  const syncHudFromSystem = (sys: PhysicalBallSystem) => {
    const cons = sys.getConservation();
    setHudStats({
      accepted: cons.accepted,
      stored: cons.inSystem,
      returned: cons.returned,
      balanced: cons.balanced,
      rejected: sys.rejectedCount,
      s3Step: sys.s3.step,
      rearClosed: sys.s3.rearClosed,
      frontClosed: sys.s3.frontClosed,
      discharged: cons.discharged,
    });
  };

  const computeFittedPose = (
    key: keyof typeof CAMERA_PRESETS,
    cam: THREE.PerspectiveCamera
  ): { pos: [number, number, number]; target: [number, number, number] } => {
    const aspect = cam.aspect || 900 / 680;
    const vFov = (cam.fov * Math.PI) / 180;
    const tanV = Math.tan(vFov / 2);
    const tanH = tanV * aspect;

    // Fit box corners with safe margins for top badge + compact bottom dock at 900×680!
    const fitBox = (
      min: [number, number, number],
      max: [number, number, number],
      dir: [number, number, number],
      fillX: number,
      fillY: number,
      targetShiftY = 0
    ): { pos: [number, number, number]; target: [number, number, number] } => {
      const center = new THREE.Vector3(
        (min[0] + max[0]) / 2,
        (min[1] + max[1]) / 2 + targetShiftY,
        (min[2] + max[2]) / 2
      );
      const fwd = new THREE.Vector3(...dir).normalize(); // vector from target -> camera
      const worldUp = Math.abs(fwd.y) > 0.96 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(worldUp, fwd).normalize();
      const up = new THREE.Vector3().crossVectors(fwd, right).normalize();

      const corners: THREE.Vector3[] = [];
      for (const x of [min[0], max[0]]) {
        for (const y of [min[1], max[1]]) {
          for (const z of [min[2], max[2]]) {
            corners.push(new THREE.Vector3(x, y, z).sub(center));
          }
        }
      }
      let dist = 120;
      for (const c of corners) {
        const px = Math.abs(c.dot(right));
        const py = Math.abs(c.dot(up));
        const pz = c.dot(fwd);
        dist = Math.max(dist, px / (tanH * fillX) + pz, py / (tanV * fillY) + pz);
      }
      const pos = center.clone().addScaledVector(fwd, dist);
      return { pos: [pos.x, pos.y, pos.z], target: [center.x, center.y, center.z] };
    };

    if (key === 'f1Overview') {
      // Bao trọn từ bánh Y=0, miệng thu, đỉnh cột Y=454 tới khay nhận Z=422, hơi nâng target để tránh thanh đáy
      return fitBox([-148, 0, -150], [174, 454, 422], [0.76, 0.44, 0.8], 0.82, 0.68, -28);
    }
    if (key === 'f1Top') {
      // Đỉnh nhìn rõ TOÀN BỘ máng U (kể cả nửa vòng sau R60), cầu đỉnh, miệng thu & cả 9 bóng không bị che
      return fitBox([-92, 20, -122], [152, 395, 148], [0, 1, 0.04], 0.80, 0.64, 0);
    }
    if (key === 'f1Side') {
      return fitBox([-148, 0, -150], [148, 454, 422], [1, 0.08, 0], 0.82, 0.72, -18);
    }
    return CAMERA_PRESETS[key];
  };

  const goToPreset = (key: keyof typeof CAMERA_PRESETS) => {
    const fc = f1CameraRef.current;
    const p = fc ? computeFittedPose(key, fc.camera) : CAMERA_PRESETS[key];
    if (
      key === 'f1Overview' ||
      key === 'f1Top' ||
      key === 'f1Side' ||
      key === 'f1Intake' ||
      key === 'f1Handover' ||
      key === 'f1Exit'
    ) {
      f1LastPresetRef.current = key;
    } else {
      f1LastPresetRef.current = 'custom';
    }
    cameraGoalRef.current = {
      pos: new THREE.Vector3(...p.pos),
      target: new THREE.Vector3(...p.target),
    };
    requestRenderRef.current();
  };

  const focusMount = (id: F1MountId) => {
    setActiveMount(id);
    f1LastPresetRef.current = 'custom';
    const meta = F1_MOUNT_META[id];
    const [fx, fy, fz] = meta.defaultFocus;
    const [ox, oy, oz] = meta.cameraOffset;
    cameraGoalRef.current = {
      pos: new THREE.Vector3(fx + ox, fy + oy, fz + oz),
      target: new THREE.Vector3(fx, fy, fz),
    };
    requestRenderRef.current();
  };

  const rerunAudit = () => {
    const v22 = v22Ref.current;
    const f1 = f1Ref.current;
    if (!v22 || !f1) return;
    const prevStow = f1SimRef.current.chuteStowed;
    v22.setF1HostMode(true);
    v22.applyKinematics({
      playing: false,
      beltS: 0,
      driveSpeed: 0,
      turnRate: 0,
      casterYawRad: 0,
      chuteAngleDeg: 82,
      flagArmDeg: 0,
      mastExtMm: 0,
      dischargePhase: 0,
      explode: 0,
      wheelAngleL: 0,
      wheelAngleR: 0,
    });
    // Dùng ĐÚNG CÙNG phép quét dày ≥1000 mẫu đều + mốc đổi trạng thái như lúc load!
    const report = runF1CollisionAudit(v22.root, f1);
    f1.setChuteStowed(prevStow);
    setAuditReport(report);
    setShowAuditDetails(true);
    requestRenderRef.current();
  };

  const handleF1Restart = () => {
    f1SimRef.current.mode = 'auto';
    f1SimRef.current.manualReleaseTimes = [];
    f1SimRef.current.t = 0;
    setF1Mode('auto');
    setF1Stowed(false);
    setPlaying(true);
    setF1Hud(computeF1Frame(0, 'auto'));
    requestRenderRef.current();
  };

  const handleF1LoadHold = () => {
    f1SimRef.current.mode = 'load_hold';
    f1SimRef.current.manualReleaseTimes = [];
    f1SimRef.current.t = 0;
    setF1Mode('load_hold');
    setF1Stowed(false);
    setPlaying(true);
    setF1Hud(computeF1Frame(0, 'load_hold'));
    requestRenderRef.current();
  };

  const handleF1DischargeOne = () => {
    f1SimRef.current.mode = 'load_hold';
    setF1Mode('load_hold');
    setF1Stowed(false);
    const curT = f1SimRef.current.t;
    const baseT = Math.max(curT, F1_LOAD_COMPLETE_TIME);
    const rel = f1SimRef.current.manualReleaseTimes;
    if (rel.length >= 9) return;
    const lastStart = rel.length > 0 ? rel[rel.length - 1] : -Infinity;
    const nextStart = Math.max(baseT, lastStart + F1_S3_CYCLE_DUR);
    f1SimRef.current.manualReleaseTimes = [...rel, nextStart];
    f1SimRef.current.t = baseT;
    setPlaying(true);
    requestRenderRef.current();
  };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe6ebf0);
    scene.fog = new THREE.Fog(0xe6ebf0, 1250, 3800);

    const width = mount.clientWidth || 1280;
    const height = mount.clientHeight || 720;
    const camera = new THREE.PerspectiveCamera(42, width / height, 2, 8000);
    camera.position.set(...CAMERA_PRESETS.f1Overview.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    // Balanced 3-point studio lighting rig
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0xcbd5e1, 0.92);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e0, 1.85);
    key.position.set(380, 560, 360);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 60;
    key.shadow.camera.far = 1800;
    const d = 420;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.05;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x93c5fd, 0.72);
    rim.position.set(-360, 260, -400);
    scene.add(rim);

    // Build Coupon P17-E + Envelope P17-D scenes
    const handles = buildThingBotScene(
      scene,
      renderer.capabilities.getMaxAnisotropy()
    );
    handles.couponGroup.visible = false;
    handles.envelopeGroup.visible = false;
    handlesRef.current = handles;

    // Build clean, physically connected HG-1 V22 mechanical assembly (shared host for F1 toàn xe!)
    const v22 = buildV22MechanicalRobot();
    const isInitialF1 = animStateRef.current.mode === 'f1full';
    v22.root.visible = animStateRef.current.mode === 'v22clean' || isInitialF1;
    v22.setF1HostMode(isInitialF1);
    v22.setShowKeepout(!isInitialF1 && animStateRef.current.showKeepout);
    v22.applyKinematics({
      playing: false,
      beltS: 0,
      driveSpeed: 0,
      turnRate: 0,
      casterYawRad: 0,
      chuteAngleDeg: 82,
      flagArmDeg: 0,
      mastExtMm: 0,
      dischargePhase: 0,
      explode: 0,
      wheelAngleL: 0,
      wheelAngleR: 0,
    });
    scene.add(v22.root);
    v22Ref.current = v22;

    // Build F1 toàn xe 9-ball assembly + all 9 bolted mounts (M1–M4, S1–S5) in the exact same mm scene!
    const f1 = buildF1FullRobot();
    f1.robotGroup.visible = isInitialF1;
    f1.trayGroup.visible = isInitialF1;
    f1.ballsGroup.visible = isInitialF1;
    f1.applyFrame(computeF1Frame(0, 'auto'), 0);
    scene.add(f1.robotGroup, f1.trayGroup, f1.ballsGroup);
    f1Ref.current = f1;

    // Run real dense world-transform collision audit (≥1000 uniform + transition timestamps) on load!
    setAuditReport(runF1CollisionAudit(v22.root, f1));

    const controls = new OrbitControls(camera, renderer.domElement);
    const initialPose = computeFittedPose('f1Overview', camera);
    camera.position.set(...initialPose.pos);
    controls.target.set(...initialPose.target);
    f1CameraRef.current = { camera, controls, mount };
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 85;
    controls.maxDistance = 3200;
    controls.maxPolarAngle = Math.PI * 0.95; // allow inspecting underside & wheel arches!
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster for clicking any of the 345 original parts
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos: { x: number; y: number } | null = null;

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist > 4) return;
      const p16 = partial16Ref.current;
      if (!p16 || animStateRef.current.mode !== 'partial16') return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        p16.pickables.filter((m) => m.visible),
        false
      );
      if (hits.length > 0) {
        const part = hits[0].object.userData.part as RepoPart;
        p16.highlightPart(part.id);
        setSelectedPart(part);
      } else {
        p16.highlightPart(null);
        setSelectedPart(null);
      }
      requestRender();
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    const kinPayload: KinematicsState = {
      explode: 0,
      mast: 0,
      chuteAngle: 82,
      gate: 0,
      flagArm: -90,
      beltS: 0,
      wheelAngle: 0,
      rollerAngle: 0,
    };

    const v22Kin: V22MechKinematics = {
      playing: true,
      beltS: 0,
      driveSpeed: 0,
      turnRate: 0,
      casterYawRad: 0,
      chuteAngleDeg: 82,
      flagArmDeg: 0,
      mastExtMm: 0,
      dischargePhase: 0,
      explode: 0,
      wheelAngleL: 0,
      wheelAngleR: 0,
      ballTestMode: 'idle',
      ballTestTime: 0,
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        renderDirty = false;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const a = animStateRef.current;
        let animating = false;

        // Smooth exponential damping for camera presets
        if (cameraGoalRef.current) {
          const { pos, target } = cameraGoalRef.current;
          const k = isSoftwareGl ? 1 : 1 - Math.exp(-7 * dt);
          camera.position.lerp(pos, k);
          controls.target.lerp(target, k);
          if (
            camera.position.distanceTo(pos) < 1.0 &&
            controls.target.distanceTo(target) < 1.0
          ) {
            camera.position.copy(pos);
            controls.target.copy(target);
            cameraGoalRef.current = null;
          } else {
            animating = true;
          }
        }

        // Smooth kinematics for F1 toàn xe 9-ball assembly inside real V22 robot
        const f1 = f1Ref.current;
        if (f1 && a.mode === 'f1full') {
          const fs = f1SimRef.current;
          if (a.playing && !isSoftwareGl) {
            fs.t += dt * fs.speed;
            fs.wheelAngle += dt * fs.speed * 4.5;
            if (fs.mode === 'auto' && fs.t > F1_AUTO_TOTAL_DURATION + 1.2) {
              fs.t = 0; // tự lặp chu trình đầy đủ
            }
            animating = true;
          }
          const st = computeF1Frame(
            fs.t,
            fs.mode,
            fs.mode === 'load_hold' ? fs.manualReleaseTimes : undefined
          );
          f1.applyFrame(st, fs.wheelAngle);
          if (now - fs.lastUiPush > 80 || isSoftwareGl) {
            fs.lastUiPush = now;
            setF1Hud(st);
          }
        }

        // Smooth kinematics for V22 clean mechanical assembly
        const v22 = v22Ref.current;
        if (v22 && a.mode === 'v22clean') {
          const k = isSoftwareGl ? 1 : 1 - Math.exp(-8 * dt);
          const dampVal = (cur: number, tgt: number) => {
            if (Math.abs(cur - tgt) > 0.001) {
              animating = true;
              return cur + (tgt - cur) * k;
            }
            return tgt;
          };
          a.explode = dampVal(a.explode, a.explodeTarget);
          a.mast = dampVal(a.mast, a.mastTarget);
          a.chuteAngle = dampVal(a.chuteAngle, a.chuteTarget);
          a.flagArm = dampVal(a.flagArm, a.flagTarget);

          const sys = ballSysRef.current;
          if (sys) {
            sys.beltRunning = a.playing && !sys.s3.powerLost;
            const lockedNow = sys.isS1AngleLocked();
            if (!lockedNow) {
              sys.chuteTargetDeg = a.chuteTarget;
              sys.chuteAngleDeg = a.chuteAngle;
            } else {
              // Keep S1 physically locked during active transfer/discharge!
              a.chuteAngle = sys.chuteAngleDeg;
              a.chuteTarget = sys.chuteTargetDeg;
            }

            // Fixed-dt (0.02 s) physics accumulator ALWAYS advances when playing — NEVER blocked by isSoftwareGl!
            if (a.playing) {
              simAccumRef.current = Math.min(0.1, simAccumRef.current + dt);
              const FIXED_DT = 0.02;
              while (simAccumRef.current >= FIXED_DT) {
                simAccumRef.current -= FIXED_DT;
                if (!sys.s3.powerLost) {
                  a.beltS = (a.beltS + FIXED_DT * 220) % P02_CONVEYOR_SPEC.beltLengthMm; // 0.22 m/s nominal target (GT2-608)
                  a.wheelAngle += FIXED_DT * 7.38; // ~0.24 m/s on Ø65 mm wheel
                  if (spawnQueueRef.current > 0) {
                    spawnTimerRef.current -= FIXED_DT;
                    if (spawnTimerRef.current <= 0) {
                      // Unified queue: decrement ONLY when spawnBall() returns accepted: true!
                      const res = sys.spawnBall(
                        spawnQueueRef.current % 2 === 0 ? 'orange' : 'green'
                      );
                      if (res.accepted) {
                        spawnQueueRef.current--;
                        spawnTimerRef.current = 0.72;
                      } else if (res.reason === 'FULL_8_BALLS_9TH_REJECTED') {
                        spawnQueueRef.current = 0; // stop queuing once robot is full 8/8
                      } else {
                        spawnTimerRef.current = 0.08; // mouth busy -> retry smoothly!
                      }
                    }
                  }
                }
                sys.step(FIXED_DT, 0, 0, a.beltS);
                // Fire queued S3 discharge ONLY after S1 chute physically settles (<=0.5° for 0.15 s)!
                if (
                  pendingDischargeRef.current &&
                  sys.chuteAngleDeg <= -2 &&
                  sys.s3.step === 'SAFE_IDLE' &&
                  sys.triggerDischargeOne()
                ) {
                  pendingDischargeRef.current = false;
                }
              }
              animating = true;
            }
            if (a.dischargePhase > 0) {
              a.dischargePhase += dt * 0.85;
              if (a.dischargePhase >= 1) a.dischargePhase = 0;
              else animating = true;
            }

            v22Kin.playing = a.playing && !sys.s3.powerLost;
            v22Kin.beltS = a.beltS;
            v22Kin.casterYawRad = a.casterYaw;
            v22Kin.chuteAngleDeg = a.chuteAngle;
            v22Kin.flagArmDeg = a.flagArm;
            v22Kin.mastExtMm = a.mast * 260;
            v22Kin.dischargePhase = a.dischargePhase;
            v22Kin.explode = a.explode;
            v22Kin.wheelAngleL = a.wheelAngle;
            v22Kin.wheelAngleR = a.wheelAngle;
            v22Kin.ballTestMode = a.ballTestMode;
            v22Kin.ballTestTime = a.ballTestTime;
            v22Kin.liveBalls = sys.balls;
            v22Kin.s3BridgeStopClosed = sys.s3.bridgeStopClosed;
            v22Kin.s3RearClosed = sys.s3.rearClosed;
            v22Kin.s3FrontClosed = sys.s3.frontClosed;
            v22.applyKinematics(v22Kin);

            hudSyncCounterRef.current++;
            if (hudSyncCounterRef.current % 6 === 0 || isSoftwareGl) {
              syncHudFromSystem(sys);
              setS1Locked(sys.isS1AngleLocked());
            }
          }
        }

        // Smooth kinematics for legacy partial-16 assembly (read-only comparison)
        const p16 = partial16Ref.current;
        if (p16 && a.mode === 'partial16') {
          const k = isSoftwareGl ? 1 : 1 - Math.exp(-8 * dt);
          const dampVal = (cur: number, tgt: number) => {
            if (Math.abs(cur - tgt) > 0.001) {
              animating = true;
              return cur + (tgt - cur) * k;
            }
            return tgt;
          };
          a.explode = dampVal(a.explode, a.explodeTarget);
          a.mast = dampVal(a.mast, a.mastTarget);
          a.chuteAngle = dampVal(a.chuteAngle, a.chuteTarget);
          a.flagArm = dampVal(a.flagArm, a.flagTarget);

          if (a.playing && !isSoftwareGl) {
            a.beltS = (a.beltS + dt * 115) % 512;
            a.wheelAngle += dt * 1.4;
            a.rollerAngle += dt * 4.5;
            animating = true;
          }

          kinPayload.explode = a.explode;
          kinPayload.mast = a.mast;
          kinPayload.chuteAngle = a.chuteAngle;
          kinPayload.flagArm = a.flagArm;
          kinPayload.beltS = a.beltS;
          kinPayload.wheelAngle = a.wheelAngle;
          kinPayload.rollerAngle = a.rollerAngle;
          kinPayload.gate = a.chuteAngle < 25 ? 0.85 : 0;
          p16.applyKinematics(kinPayload);
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || animating)) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    // Load original repo model.json asynchronously
    loadPartial16Assembly()
      .then((p16) => {
        if (disposed) {
          p16.dispose();
          return;
        }
        partial16Ref.current = p16;
        p16.root.visible = animStateRef.current.mode === 'partial16';
        scene.add(p16.root);
        setRepoPartsCount(p16.totalParts);
        setRepoLoading(false);
        requestRender();
      })
      .catch((err) => {
        if (disposed) return;
        setRepoError(err instanceof Error ? err.message : String(err));
        setRepoLoading(false);
      });

    const onControlsChange = () => requestRender();
    const onControlsStart = () => {
      cameraGoalRef.current = null;
      f1LastPresetRef.current = 'custom';
    };
    controls.addEventListener('change', onControlsChange);
    controls.addEventListener('start', onControlsStart);

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    const resizeObserver = new ResizeObserver(() => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        // Fit lại góc nhìn chuẩn khi resize nếu đang ở preset F1
        if (
          animStateRef.current.mode === 'f1full' &&
          f1LastPresetRef.current !== 'custom' &&
          (f1LastPresetRef.current === 'f1Overview' ||
            f1LastPresetRef.current === 'f1Top' ||
            f1LastPresetRef.current === 'f1Side')
        ) {
          const fitted = computeFittedPose(f1LastPresetRef.current, camera);
          camera.position.set(...fitted.pos);
          controls.target.set(...fitted.target);
          cameraGoalRef.current = null;
        }
        requestRender();
      }
    });
    resizeObserver.observe(mount);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('change', onControlsChange);
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      controls.dispose();
      handles.dispose();
      v22Ref.current?.dispose();
      f1Ref.current?.dispose();
      partial16Ref.current?.dispose();
      envTex.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={`relative w-full h-full overflow-hidden bg-[#E6EBF0] ${className}`}>
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal top-left spec badge (zero backdrop-filter, zero pills) */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-[330px] rounded-lg border border-slate-300/90 bg-[#F8FAFC]/95 px-3 py-2 text-[#0F172A] shadow-sm">
        <div className="text-xs font-semibold tracking-tight">
          {mode === 'f1full'
            ? `F1 toàn xe · 9 bóng trên robot thật V22${xRayMode ? ' · Xem xuyên' : ''}${f1Stowed ? ' · S1 gập' : ''}`
            : mode === 'v22clean'
              ? `HG-1 V22 · Hốc bánh ±122 & Đường bóng Pure-U 1 dòng${
                  cutaway === 'longitudinal'
                    ? ' · Cắt dọc'
                    : cutaway === 'transverse'
                      ? ' · Cắt ngang'
                      : ''
                }${xRayMode ? ' · Xuyên thân' : ''}${powerLost ? ' · MẤT ĐIỆN' : ''}`
              : mode === 'partial16'
                ? `Mô hình gốc repo (partial-16 · ${repoPartsCount || 345} chi tiết)`
                : mode === 'coupon'
                  ? `Coupon P17-E · Mặt ${plate} / 3 (256 × 256 mm)`
                  : 'Mockup Bao hình P17-D · Không phải STL 362 chi tiết'}
        </div>
        <div className="mt-0.5 text-[10.5px] text-slate-600 tabular-nums">
          {mode === 'f1full'
            ? '9 gá thực M1–M4, S1–S5 · U R60 dốc 9° · S3 1×MG90S · Khóa leo (Nước = FAIL) · Mô phỏng động học · chưa thử vật lý'
            : mode === 'v22clean'
              ? 'B=244 (279/290) · GT2-608 (C=268, 66°) · v_r/v_b=1,122× · δ=4,0 mm · Pure-U 316 mm (3,1°–26,9°) · PASS-SỐ / CHƯA THỬ VẬT LÝ'
              : mode === 'partial16'
                ? 'ĐỐI CHỨNG CŨ (còn FAST*, 7 cụm lơ lửng, hở DRSH 14,5 mm, cờ lật ngang)'
                : mode === 'coupon'
                  ? plate === 1
                    ? '14 thân · Fit caster · Vùng đỏ = biên 0,30 mm lỗi trên E07a/shim'
                    : plate === 2
                      ? '4 thân · E02 CAD (1 khối liền thay voxel 5 khối) · E03 · E04×2'
                      : '4 thân · Máng dây U cong R30 (E06a–d)'
                  : 'Gập 290×454×289 mm · CG [0,19; 145,33; −27,94] · SIM_UNCALIBRATED'}
        </div>
        {mode === 'f1full' && activeMount && (
          <div className="mt-1.5 border-t border-slate-200 pt-1.5 text-[10.5px]">
            <div className="font-semibold text-[#1D4ED8]">{F1_MOUNT_META[activeMount].title}</div>
            <div className="text-slate-700 font-mono text-[9.5px]">{F1_MOUNT_META[activeMount].hardwareSpec}</div>
            <div className="text-slate-600">{F1_MOUNT_META[activeMount].role}</div>
          </div>
        )}
      </div>

      {/* Top-right live F1 counters & COLLAPSED-by-default real collision audit card */}
      {mode === 'f1full' && (
        <div className="absolute top-2.5 right-2.5 z-10 w-[262px] max-h-[60vh] overflow-y-auto rounded-lg border border-slate-300/90 bg-[#F8FAFC]/96 px-2.5 py-2 text-[10px] text-[#0F172A] shadow-sm tabular-nums">
          <div className="flex items-center justify-between font-semibold">
            <span>Chu trình 9 bóng</span>
            <span className="font-mono text-[#EA580C]">
              {f1Hud.time.toFixed(1)}s · S3 MG90S {f1Hud.s3RockerAngleDeg.toFixed(0)}°
            </span>
          </div>
          <div className="mt-1 grid grid-cols-4 gap-1 text-center text-[9.5px]">
            <div className="rounded bg-slate-100 py-0.5">
              <div className="text-slate-500">Chứa</div>
              <div className="font-bold text-slate-900 text-[11px]">{f1Hud.counts.inU}</div>
            </div>
            <div className="rounded bg-emerald-50 py-0.5">
              <div className="text-emerald-700">Đã xả</div>
              <div className="font-bold text-emerald-800 text-[11px]">{f1Hud.counts.discharged}</div>
            </div>
            <div className="rounded bg-amber-50 py-0.5">
              <div className="text-amber-700">Còn</div>
              <div className="font-bold text-amber-800 text-[11px]">{f1Hud.counts.remaining}</div>
            </div>
            <div className="rounded bg-slate-100 py-0.5">
              <div className="text-slate-500">Chờ</div>
              <div className="font-bold text-slate-800 text-[11px]">{f1Hud.counts.waiting}</div>
            </div>
          </div>
          <div className="mt-0.5 truncate text-[9.5px] text-slate-600">{f1Hud.phaseLabel}</div>

          {/* Real collision audit report (collapsed by default so canvas stays clean at 900×680) */}
          <div className="mt-1.5 border-t border-slate-200 pt-1">
            <div className="flex items-center justify-between gap-1">
              <button
                onClick={() => setShowAuditDetails((v) => !v)}
                className="font-semibold text-slate-800 hover:text-[#1D4ED8] whitespace-nowrap"
              >
                Va chạm ({auditReport?.totalDynamicSamples ?? 0} mẫu) {showAuditDetails ? '▾' : '▸'}
              </button>
              <div className="flex items-center gap-1">
                {auditReport && (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold ${
                      auditReport.overallStatus === 'CLASH'
                        ? 'bg-red-100 text-red-800'
                        : auditReport.overallStatus === 'TIGHT'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {auditReport.overallStatus === 'CLASH'
                      ? 'VA CHẠM'
                      : auditReport.overallStatus === 'TIGHT'
                        ? 'KHÍT'
                        : 'THOÁNG'}
                  </span>
                )}
                <button
                  onClick={rerunAudit}
                  className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[9px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Quét lại
                </button>
              </div>
            </div>
            {showAuditDetails && auditReport && (
              <div className="mt-1.5 space-y-1 text-[9.5px] text-slate-700">
                <div className="flex justify-between">
                  <span>Mẫu đều + mốc pha:</span>
                  <b className="font-mono">
                    {auditReport.uniformSampleCount}+{auditReport.transitionSampleCount} ({auditReport.totalDynamicSamples})
                  </b>
                </div>
                <div className="flex justify-between">
                  <span>Bao thu gọn (≤295×500×295):</span>
                  <b className={auditReport.stowedBbox.withinTarget ? 'font-mono text-emerald-700' : 'font-mono text-red-700'}>
                    {auditReport.stowedBbox.widthX}×{auditReport.stowedBbox.heightY}×{auditReport.stowedBbox.depthZ}
                  </b>
                </div>
                {auditReport.worstStatic && (
                  <div className="flex justify-between gap-2">
                    <span className="truncate">{auditReport.worstStatic.pair}</span>
                    <b className={auditReport.worstStatic.severity === 'clash' ? 'text-red-700 font-mono shrink-0' : 'font-mono shrink-0'}>
                      {auditReport.worstStatic.minGapMm >= 0 ? '+' : ''}{auditReport.worstStatic.minGapMm} mm
                    </b>
                  </div>
                )}
                {auditReport.worstBallPair && (
                  <div className="flex justify-between gap-2">
                    <span className="truncate">{auditReport.worstBallPair.pair}</span>
                    <b className={auditReport.worstBallPair.severity === 'clash' ? 'text-red-700 font-mono shrink-0' : auditReport.worstBallPair.severity === 'tight' ? 'text-amber-700 font-mono shrink-0' : 'font-mono shrink-0'}>
                      {auditReport.worstBallPair.minGapMm >= 0 ? '+' : ''}{auditReport.worstBallPair.minGapMm} mm
                    </b>
                  </div>
                )}
                {auditReport.worstBallObstacle && (
                  <div className="flex justify-between gap-2">
                    <span className="truncate">{auditReport.worstBallObstacle.pair}</span>
                    <b className={auditReport.worstBallObstacle.severity === 'clash' ? 'text-red-700 font-mono shrink-0' : 'font-mono shrink-0'}>
                      {auditReport.worstBallObstacle.minGapMm >= 0 ? '+' : ''}{auditReport.worstBallObstacle.minGapMm} mm
                    </b>
                  </div>
                )}
                {auditReport.worstMovingPart && (
                  <div className="flex justify-between gap-2">
                    <span className="truncate">{auditReport.worstMovingPart.pair}</span>
                    <b className={auditReport.worstMovingPart.severity === 'clash' ? 'text-red-700 font-mono shrink-0' : auditReport.worstMovingPart.severity === 'tight' ? 'text-amber-700 font-mono shrink-0' : 'font-mono shrink-0'}>
                      {auditReport.worstMovingPart.minGapMm >= 0 ? '+' : ''}{auditReport.worstMovingPart.minGapMm} mm
                    </b>
                  </div>
                )}
                <div className="border-t border-slate-200 pt-1 text-[9px] text-slate-600 leading-snug">
                  Con lăn phụ Ø22 (Z={auditReport.assistRollerSummary.axisZ}): trượt{' '}
                  <b>{auditReport.assistRollerSummary.slideTravelMm} mm</b> (dùng{' '}
                  <b>{auditReport.assistRollerSummary.maxUsedLiftMm} mm</b>), khe bóng{' '}
                  <b className={auditReport.assistRollerSummary.minGapToBallMm < -0.5 ? 'text-red-700' : ''}>
                    {auditReport.assistRollerSummary.minGapToBallMm >= 0 ? '+' : ''}
                    {auditReport.assistRollerSummary.minGapToBallMm} mm
                  </b>
                  , khe rulo trước <b>+{auditReport.assistRollerSummary.minGapToFrontRollerMm} mm</b>.
                </div>
                <div className="text-[9px] text-slate-600 leading-snug">
                  S3 MG90S chốt trước: <b>{auditReport.s3Summary.minFrontPinGapMm >= 0 ? '+' : ''}{auditReport.s3Summary.minFrontPinGapMm} mm</b>
                  {' · '}chốt sau: <b>{auditReport.s3Summary.minRearPinGapMm >= 0 ? '+' : ''}{auditReport.s3Summary.minRearPinGapMm} mm</b>.
                </div>
                <div className="text-[8.5px] text-slate-500 leading-snug">
                  Tĩnh xung đột: {auditReport.staticClashes.length} · Động xung đột: {auditReport.dynamicClashes.length} · Cảnh báo khít: {auditReport.tightWarnings.length}.{' '}
                  {auditReport.scopeNote}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Top-right live ball system & conservation status card (V22 Pure-U) */}
      {mode === 'v22clean' && (
        <div className="pointer-events-none absolute top-4 right-4 z-10 w-64 rounded-lg border border-slate-300/90 bg-[#F8FAFC]/95 p-2.5 text-[11px] text-[#0F172A] shadow-sm tabular-nums">
          <div className="flex items-center justify-between font-semibold">
            <span>Khoang Pure-U (FIFO)</span>
            <span className="font-mono text-[#1D4ED8]">{hudStats.stored} / 8</span>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10.5px] text-slate-600">
            <span>Nhận: <b className="text-slate-900">{hudStats.accepted}</b></span>
            <span>Ra máng: <b className="text-slate-900">{hudStats.discharged}</b></span>
            <span>Trả lại: <b className="text-slate-900">{hudStats.returned}</b></span>
            <span>Từ chối 9+: <b className="text-slate-900">{hudStats.rejected}</b></span>
            <span>Máng S1: <b className="text-slate-900">{Math.round(chuteAngle)}°</b></span>
            <span>Cửa S3: <b className="text-slate-900">{hudStats.rearClosed ? 'Đ' : 'M'}/{hudStats.frontClosed ? 'Đ' : 'M'}</b></span>
          </div>
          <div className="mt-1 flex items-center justify-between border-t border-slate-200 pt-1 text-[10px]">
            <span className="truncate font-mono text-slate-500">S3: {hudStats.s3Step}</span>
            <span className={hudStats.balanced ? 'font-semibold text-emerald-700' : 'font-semibold text-red-600'}>
              {hudStats.balanced ? 'Bảo toàn OK' : 'LỆCH SỐ'}
            </span>
          </div>
          {showSpaceAudit && (
            <div className="mt-2 grid grid-cols-2 gap-1 border-t border-slate-200 pt-1.5 text-[10px]">
              <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-sm bg-slate-700" />Đã chiếm</span>
              <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-sm bg-emerald-600" />Sàn/Máng</span>
              <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-sm bg-amber-500" />Vùng quét</span>
              <span className="flex items-center gap-1"><i className="inline-block h-2 w-2 rounded-sm bg-red-600" />Vùng cấm</span>
            </div>
          )}
        </div>
      )}

      {/* Selected Part Inspector (only appears when user clicks a part) */}
      {mode === 'partial16' && selectedPart && (
        <div className="absolute top-4 right-4 z-10 w-72 rounded-lg border border-slate-300 bg-[#F8FAFC]/96 p-3.5 text-xs text-[#0F172A] shadow-md">
          <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2">
            <div>
              <div className="font-mono text-[11px] font-semibold text-[#1D4ED8]">
                {selectedPart.id}
              </div>
              <div className="font-semibold leading-snug">{selectedPart.name}</div>
            </div>
            <button
              onClick={() => {
                setSelectedPart(null);
                partial16Ref.current?.highlightPart(null);
                requestRenderRef.current();
              }}
              aria-label="Đóng thông số"
              className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
            >
              <X size={13} />
            </button>
          </div>
          <dl className="mt-2.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[11px] tabular-nums">
            <dt className="text-slate-500">Nhóm</dt>
            <dd className="font-medium">{selectedPart.group}</dd>
            <dt className="text-slate-500">Vật liệu</dt>
            <dd className="font-medium">{selectedPart.material}</dd>
            <dt className="text-slate-500">Kích thước</dt>
            <dd className="font-mono">{selectedPart.size.join(' × ')} mm</dd>
            <dt className="text-slate-500">Tâm XYZ</dt>
            <dd className="font-mono">{selectedPart.center.join(', ')}</dd>
            <dt className="text-slate-500">Khối lượng</dt>
            <dd className="font-mono">{selectedPart.mass_g} g</dd>
            <dt className="text-slate-500">Trạng thái</dt>
            <dd className={selectedPart.provisional ? 'text-amber-700 font-medium' : 'text-emerald-700 font-medium'}>
              {selectedPart.provisional ? 'Provisional (chưa đo thật)' : 'Data khóa (partial-16)'}
            </dd>
          </dl>
          {selectedPart.note && (
            <p className="mt-2 border-t border-slate-200 pt-2 text-[10.5px] leading-relaxed text-slate-600">
              {selectedPart.note}
            </p>
          )}
        </div>
      )}

      {repoLoading && mode === 'partial16' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#E6EBF0]/70">
          <div className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 shadow-sm">
            Đang nạp 345 chi tiết từ model.json gốc…
          </div>
        </div>
      )}

      {repoError && mode === 'partial16' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-100/95">
          <div className="rounded-lg border border-red-300 bg-white px-5 py-4 text-xs text-red-700 shadow-sm">
            Lỗi nạp mô hình gốc: {repoError}
          </div>
        </div>
      )}

      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-100/95">
          <div className="rounded-lg border border-slate-300 bg-white px-5 py-4 text-sm text-slate-800 shadow-sm">
            Ngữ cảnh WebGL tạm ngưng. Vui lòng tải lại hoặc chờ khôi phục tự động.
          </div>
        </div>
      )}

      {/* Unified collapsible bottom control dock */}
      <div className="absolute bottom-2.5 left-1/2 z-10 -translate-x-1/2 max-w-[min(960px,97vw)] flex flex-col items-center">
        <div className="mb-1 flex items-center gap-1.5">
          {dockOpen && (mode === 'v22clean' || mode === 'partial16') && (
            <button
              onClick={() => setShowMechanisms((v) => !v)}
              className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-[#F8FAFC]/95 px-3 py-1 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-white whitespace-nowrap"
            >
              <SlidersHorizontal size={12} />
              {showMechanisms ? 'Ẩn thanh cơ cấu' : 'Điều khiển cơ cấu'}
            </button>
          )}
          <button
            onClick={() => setDockOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-[#F8FAFC]/95 px-3 py-1 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-white whitespace-nowrap"
          >
            {dockOpen ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
            {dockOpen ? 'Ẩn điều khiển 3D' : 'Mở điều khiển 3D'}
          </button>
        </div>

        {/* Mechanism sliders drawer attached right above main dock */}
        {dockOpen && (mode === 'v22clean' || mode === 'partial16') && showMechanisms && (
          <div className="mb-2 grid w-full grid-cols-2 md:grid-cols-5 gap-3 rounded-xl border border-slate-300 bg-[#F8FAFC]/96 px-4 py-2.5 text-[11px] shadow-md">
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700">
                <span>Tách lớp</span>
                <span className="font-mono tabular-nums">{explode}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={explode}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700">
                <span>Cột leo {mode === 'v22clean' ? '(KHÓA)' : ''}</span>
                <span className="font-mono tabular-nums">{mast}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={mast}
                onChange={(e) => setMast(Number(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700">
                <span>Máng xả (S1){mode === 'v22clean' && s1Locked ? ' · KHÓA' : ''}</span>
                <span className="font-mono tabular-nums">{chuteAngle}°</span>
              </div>
              <input
                type="range"
                min={mode === 'v22clean' ? -58 : -12}
                max={82}
                value={chuteAngle}
                disabled={mode === 'v22clean' && s1Locked}
                onChange={(e) => {
                  if (mode === 'v22clean' && ballSysRef.current?.isS1AngleLocked()) return;
                  setChuteAngle(Number(e.target.value));
                }}
                className="w-full disabled:opacity-45"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700">
                <span>Tay cờ (S4)</span>
                <span className="font-mono tabular-nums">{flagArm}°</span>
              </div>
              <input
                type="range"
                min={mode === 'v22clean' ? 0 : -90}
                max={mode === 'v22clean' ? 95 : 0}
                value={flagArm}
                onChange={(e) => setFlagArm(Number(e.target.value))}
                className="w-full"
              />
            </label>
            {mode === 'v22clean' && (
              <label className="space-y-1">
                <div className="flex justify-between font-medium text-slate-700">
                  <span>Xoay caster</span>
                  <span className="font-mono tabular-nums">{casterYaw}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={casterYaw}
                  onChange={(e) => setCasterYaw(Number(e.target.value))}
                  className="w-full"
                />
              </label>
            )}
          </div>
        )}

        {dockOpen && (
          <div className="flex flex-col items-center gap-1 rounded-xl border border-slate-300 bg-[#F8FAFC]/96 px-2.5 py-1.5 shadow-md">
            {/* Row 1: Mode Switch + (for F1 toàn xe) Góc nhìn & Gá M1–S5 menu triggers */}
            <div className="flex flex-wrap items-center justify-center gap-1">
              <div className="flex items-center rounded-lg bg-slate-200/80 p-0.5">
                <button
                  onClick={() => {
                    setMode('f1full');
                    setActiveMount(null);
                    setOpenMenu('none');
                    goToPreset('f1Overview');
                  }}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    mode === 'f1full'
                      ? 'bg-[#EA580C] text-white shadow-sm'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  F1 toàn xe
                </button>
                <button
                  onClick={() => {
                    setMode('v22clean');
                    setOpenMenu('none');
                    setFlagArm(0);
                    goToPreset('repoIso');
                  }}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    mode === 'v22clean'
                      ? 'bg-white text-[#1D4ED8] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  V22 cũ (8 bóng)
                </button>
                <button
                  onClick={() => {
                    setMode('partial16');
                    setOpenMenu('none');
                    setFlagArm(-90);
                    goToPreset('repoIso');
                  }}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    mode === 'partial16'
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Repo cũ (345)
                </button>
                <button
                  onClick={() => {
                    setMode('coupon');
                    setOpenMenu('none');
                    goToPreset('couponIso');
                  }}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    mode === 'coupon'
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Coupon P17-E
                </button>
                <button
                  onClick={() => {
                    setMode('envelope');
                    setOpenMenu('none');
                    goToPreset('envelopeIso');
                  }}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    mode === 'envelope'
                      ? 'bg-white text-[#0F172A] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Bao P17-D
                </button>
              </div>

              {mode === 'f1full' && (
                <>
                  <div className="h-4 w-px bg-slate-300" />
                  <button
                    onClick={() => setOpenMenu((m) => (m === 'views' ? 'none' : 'views'))}
                    className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                      openMenu === 'views'
                        ? 'border-[#1D4ED8] bg-blue-50 text-blue-900'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Góc nhìn {openMenu === 'views' ? '▴' : '▾'}
                  </button>
                  <button
                    onClick={() => setOpenMenu((m) => (m === 'mounts' ? 'none' : 'mounts'))}
                    className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                      openMenu === 'mounts' || activeMount
                        ? 'border-[#1D4ED8] bg-blue-50 text-blue-900'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {activeMount ? `Gá ${activeMount}` : 'Gá M1–S5'} {openMenu === 'mounts' ? '▴' : '▾'}
                  </button>
                </>
              )}

              {mode !== 'f1full' && <div className="h-5 w-px bg-slate-300" />}

              {mode === 'f1full' ? null : mode === 'v22clean' || mode === 'partial16' ? (
                <>
                  <button
                    onClick={() => setPlaying((v) => !v)}
                    className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {playing ? <Pause size={12} /> : <Play size={12} />}
                    {playing ? 'Dừng' : 'Chạy'}
                  </button>
                {mode === 'v22clean' && (
                  <>
                    <button
                      onClick={() => {
                        setShowSpaceAudit((v) => !v);
                        requestRenderRef.current();
                      }}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        showSpaceAudit
                          ? 'border-indigo-400 bg-indigo-50 text-indigo-800'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Space Audit
                    </button>
                    <button
                      onClick={() => setXRayMode((v) => !v)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        xRayMode
                          ? 'border-sky-400 bg-sky-50 text-sky-800'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Xuyên thân
                    </button>
                    <button
                      onClick={() => setShowTrajectory((v) => !v)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        showTrajectory
                          ? 'border-sky-400 bg-sky-50 text-sky-800'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Quỹ đạo
                    </button>
                    <button
                      onClick={() => setShowCollisions((v) => !v)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        showCollisions
                          ? 'border-red-400 bg-red-50 text-red-700'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Va chạm
                    </button>
                    <button
                      onClick={() => {
                        const next: CutawayMode =
                          cutaway === 'longitudinal' ? 'none' : 'longitudinal';
                        setCutaway(next);
                        goToPreset(next === 'longitudinal' ? 'cutLong' : 'repoIso');
                      }}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        cutaway === 'longitudinal'
                          ? 'border-orange-400 bg-orange-50 text-orange-800'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Cắt dọc
                    </button>
                    <button
                      onClick={() => {
                        const next: CutawayMode =
                          cutaway === 'transverse' ? 'none' : 'transverse';
                        setCutaway(next);
                        goToPreset(next === 'transverse' ? 'cutCross' : 'repoIso');
                      }}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        cutaway === 'transverse'
                          ? 'border-orange-400 bg-orange-50 text-orange-800'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      Cắt ngang
                    </button>
                    <button
                      onClick={() => {
                        const sys = ballSysRef.current;
                        if (!sys) return;
                        setPlaying(false);
                        animStateRef.current.playing = false;
                        if (!sys.s3.powerLost) {
                          animStateRef.current.beltS =
                            (animStateRef.current.beltS + 0.02 * 220) % P02_CONVEYOR_SPEC.beltLengthMm;
                        }
                        sys.step(0.02, 0, 0, animStateRef.current.beltS);
                        syncHudFromSystem(sys);
                        requestRenderRef.current();
                      }}
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      +1 bước
                    </button>
                    <button
                      onClick={() => {
                        spawnQueueRef.current += 3;
                        spawnTimerRef.current = 0;
                        setBallTest('eight');
                        setPlaying(true);
                        requestRenderRef.current();
                      }}
                      className="rounded-md border border-teal-500 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-900 hover:bg-teal-100 whitespace-nowrap"
                    >
                      Nạp thử 3
                    </button>
                    <button
                      onClick={() => {
                        spawnQueueRef.current += 1;
                        spawnTimerRef.current = 0;
                        setBallTest('single');
                        setPlaying(true);
                        requestRenderRef.current();
                      }}
                      className="rounded-md border border-amber-500 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 whitespace-nowrap"
                    >
                      Nạp 1
                    </button>
                    <button
                      onClick={() => {
                        spawnQueueRef.current += 8;
                        spawnTimerRef.current = 0;
                        setBallTest('eight');
                        setPlaying(true);
                        requestRenderRef.current();
                      }}
                      className="rounded-md border border-amber-500 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 whitespace-nowrap"
                    >
                      Nạp 8
                    </button>
                    <button
                      onClick={() => {
                        const sys = ballSysRef.current;
                        if (!sys || sys.s3.powerLost || sys.getStoredCount() === 0) return;
                        if (chuteAngle > -2 && !sys.isS1AngleLocked()) setChuteAngle(-19);
                        setDischargeTick((t) => t + 1);
                      }}
                      disabled={powerLost || hudStats.stored === 0}
                      className="rounded-md border border-emerald-400 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-45 whitespace-nowrap"
                    >
                      Xả 1 (S3)
                    </button>
                    <button
                      onClick={() => {
                        const next = !powerLost;
                        setPowerLost(next);
                        if (ballSysRef.current) {
                          ballSysRef.current.setPowerLoss(next);
                          syncHudFromSystem(ballSysRef.current);
                        }
                        requestRenderRef.current();
                      }}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        powerLost
                          ? 'border-red-500 bg-red-100 text-red-900'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {powerLost ? 'Có điện lại' : 'Mất điện'}
                    </button>
                    <button
                      onClick={() => {
                        ballSysRef.current?.reset();
                        setPowerLost(false);
                        setS1Locked(false);
                        pendingDischargeRef.current = false;
                        spawnQueueRef.current = 0;
                        spawnTimerRef.current = 0;
                        simAccumRef.current = 0;
                        setHudStats({
                          accepted: 0,
                          stored: 0,
                          returned: 0,
                          balanced: true,
                          rejected: 0,
                          s3Step: 'SAFE_IDLE',
                          rearClosed: true,
                          frontClosed: true,
                          discharged: 0,
                        });
                        requestRenderRef.current();
                      }}
                      className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                    >
                      Xóa bóng
                    </button>
                    <button
                      onClick={() => setShowKeepout((v) => !v)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        showKeepout
                          ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                          : 'border-slate-300 bg-white text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Ø56
                    </button>
                  </>
                )}
                <button
                  onClick={() => setShowShell((v) => !v)}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    showShell
                      ? 'border-slate-300 bg-white text-slate-800'
                      : 'border-slate-300 bg-slate-200/70 text-slate-500'
                  }`}
                >
                  Vỏ
                </button>
                <button
                  onClick={() => setShowRepoEnv((v) => !v)}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    showRepoEnv
                      ? 'border-red-300 bg-red-50 text-red-700'
                      : 'border-slate-300 bg-white text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Bao 300×500
                </button>
                <button
                  onClick={() => setShowField((v) => !v)}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    showField
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                      : 'border-slate-300 bg-white text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sân
                </button>
                <div className="h-5 w-px bg-slate-300" />
                <button
                  onClick={() => goToPreset('repoFront')}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Trước
                </button>
                <button
                  onClick={() => goToPreset('repoSide')}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Bên
                </button>
                <button
                  onClick={() => goToPreset('repoTop')}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Trên
                </button>
                <button
                  onClick={() => goToPreset('repoBottom')}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Đáy
                </button>
                <button
                  onClick={() => goToPreset('topArrows')}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Trên 1→8
                </button>
                <button
                  onClick={() => goToPreset('repoIso')}
                  className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw size={12} /> ISO
                </button>
              </>
            ) : mode === 'coupon' ? (
              <>
                <div className="flex items-center rounded-lg bg-slate-200/80 p-0.5">
                  {([1, 2, 3] as PlateId[]).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPlate(p)}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        plate === p
                          ? 'bg-white text-[#1D4ED8] shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Mặt {p}
                    </button>
                  ))}
                </div>
                {plate === 1 && (
                  <button
                    onClick={() => setShowDefects((v) => !v)}
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      showDefects
                        ? 'border-red-300 bg-red-50 text-red-700'
                        : 'border-slate-300 bg-white text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {showDefects ? 'Đang bật lỗi 0,30 mm' : 'Hiện lỗi 0,30 mm'}
                  </button>
                )}
                <button
                  onClick={() => goToPreset('couponTop')}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Trên
                </button>
                <button
                  onClick={() => goToPreset('couponIso')}
                  className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw size={12} /> ISO
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setShowOpenBudget((v) => !v)}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    showOpenBudget
                      ? 'border-amber-400 bg-amber-50 text-amber-800'
                      : 'border-slate-300 bg-white text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {showOpenBudget ? 'Đang hiện bao mở 498' : 'Hiện bao mở 498'}
                </button>
                <button
                  onClick={() => goToPreset('envelopeSide')}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Bên
                </button>
                <button
                  onClick={() => goToPreset('envelopeIso')}
                  className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  <RotateCcw size={12} /> ISO
                </button>
              </>
              )}
            </div>

            {/* Row 2 (for F1 toàn xe): Compact single-line playback & tools */}
            {mode === 'f1full' && (
              <div className="flex flex-wrap items-center justify-center gap-1">
                <button
                  onClick={handleF1Restart}
                  className="flex items-center gap-1 rounded-md border border-orange-500 bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-900 hover:bg-orange-100 whitespace-nowrap"
                >
                  <RotateCcw size={11} /> Chạy lại
                </button>
                <button
                  onClick={() => setPlaying((v) => !v)}
                  className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
                >
                  {playing ? <Pause size={11} /> : <Play size={11} />}
                  {playing ? 'Dừng' : 'Tiếp tục'}
                </button>
                <button
                  onClick={handleF1LoadHold}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                    f1Mode === 'load_hold'
                      ? 'border-blue-500 bg-blue-50 text-blue-900'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Nạp 9 chờ
                </button>
                <button
                  onClick={handleF1DischargeOne}
                  disabled={f1Hud.counts.discharged >= 9}
                  className="rounded-md border border-emerald-500 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-900 hover:bg-emerald-100 disabled:opacity-40 whitespace-nowrap"
                >
                  Xả 1
                </button>
                <div className="flex items-center rounded-md border border-slate-300 bg-white overflow-hidden">
                  {[0.5, 1, 2].map((sp) => (
                    <button
                      key={sp}
                      onClick={() => setF1Speed(sp)}
                      className={`px-1.5 py-0.5 text-[10.5px] font-medium ${
                        f1Speed === sp ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {sp}x
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setXRayMode((v) => !v)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                    xRayMode ? 'border-sky-400 bg-sky-50 text-sky-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Xem xuyên
                </button>
                <button
                  onClick={() => setF1Stowed((v) => !v)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                    f1Stowed ? 'border-amber-500 bg-amber-50 text-amber-900' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {f1Stowed ? 'Mở S1' : 'Gập S1'}
                </button>
              </div>
            )}

            {/* Compact popover menus for Góc nhìn & Gá M1–S5 (leaves front wheels & intake mouth clear!) */}
            {mode === 'f1full' && openMenu === 'views' && (
              <div className="flex flex-wrap items-center justify-center gap-1 border-t border-slate-200 pt-1.5">
                {(
                  [
                    ['f1Overview', 'Tổng thể'],
                    ['f1Top', 'Đỉnh'],
                    ['f1Side', 'Ngang'],
                    ['f1Intake', 'Cửa thu'],
                    ['f1Handover', 'Bàn giao'],
                    ['f1Exit', 'Cửa xả'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setActiveMount(null);
                      goToPreset(key);
                      setOpenMenu('none');
                    }}
                    className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {mode === 'f1full' && openMenu === 'mounts' && (
              <div className="flex flex-wrap items-center justify-center gap-1 border-t border-slate-200 pt-1.5">
                {F1_MOUNT_ORDER.map((id) => (
                  <button
                    key={id}
                    onClick={() => {
                      focusMount(id);
                      setOpenMenu('none');
                    }}
                    className={`rounded border px-2 py-0.5 text-[11px] font-mono font-semibold whitespace-nowrap ${
                      activeMount === id
                        ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                        : 'border-slate-300 bg-slate-50 text-slate-800 hover:bg-white'
                    }`}
                  >
                    {id}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
