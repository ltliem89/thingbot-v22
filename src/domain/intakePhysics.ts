import { pulleyPitchRadius } from './transmission';

/**
 * Pure mechanical geometry & clearance specification for V22 P0-01 (Drive/Caster)
 * and P0-02 (Continuous Cleated Ball Elevator, Support Skid, Hood & Transitions).
 * Every coordinate is in mm: X left(+)/right(-), Y up(+), Z forward(+).
 */

export const P01_DRIVE_SPEC = {
  railCenterX: 82, // ±82 mm inboard (clears Ø56 caster!)
  railThickness: 4, // X ∈ [80, 84]
  railBottomY: 7, // 5 mm static -> 3..4 mm after 2 mm sink (deck top Y=11)
  wheelCenterX: 128,
  wheelDia: 65,
  wheelWidth: 26, // X ∈ [115, 141] -> width 282 mm
  axleCenterYZ: [32.5, -70] as [number, number],
  axleDia: 5,
  axleLockNutOuterX: 143.5, // total outer width = 287 mm <= 290 mm
  motorCenterX: 56,
  motorWidthX: 26, // X ∈ [43, 69]
  motorBracketSpanX: [43, 80] as [number, number], // bridges TT motor solidly to rail X=80!
  bearingX: 82,
  bearingOD: 16,
  bearingWidth: 5,
  innerCollarX: 76,
  outerHubX: 112,
  casterX: 116,
  casterZ: 80,
  casterKeepoutDia: 56,
  casterOutriggerSpanX: [84, 134] as [number, number], // CANTILEVERED left/right ONLY -> intake mouth X∈[-80,80] 100% OPEN!
  casterOutriggerY: [35, 41] as [number, number],
} as const;

export const P02_CONVEYOR_SPEC = {
  ballDia: 40,
  ballRadius: 20,
  bsloYZ: [42.2415, 20.0] as [number, number],
  bshiYZ: [236.0, -84.2] as [number, number],
  pulleyTeeth: 36,
  beltThickness: 2.2,
  beltWidth: 6,
  beltSpeedMmS: 220, // nominal 0.22 m/s target
  beltX: 89, // Left/Right belts at X=±89 (OUTSIDE side guide walls X=±81!)
  sideWallInnerX: 81, // 162 mm outer housing clear width
  // UNIFORM CENTERED LANE ARCHITECTURE (fixes centered-ball gap miss!):
  // Narrow static center spine (X ∈ [-7, +7], 14 mm) supports dead-center ball meridian,
  // while split twin-cheek cupped paddles (X ∈ [±10, ±76]) cradle BOTH cheeks of every Ø40 ball!
  skidHalfWidthX: 7, // X ∈ [-7, +7] (14 mm spine)
  paddleInnerX: 10, // Split L/R paddles span X ∈ [10, 76] and [-76, -10] -> 3 mm clear of spine, overlaps ball cheeks [10..20]!
  paddleOuterX: 76, // 5 mm clearance to side wall inner X=81!
  // Upper centering lane rails sit ABOVE paddle tips (n=40..56.5 -> zero paddle collision!)
  centeringLaneHalfWidthX: 22.5, // 45 mm clear lane (2.5 mm play each side of Ø40 ball)
  centeringRailInnerN: 40.0, // +2.0 mm above paddleTipN (38.0)
  centeringRailOuterN: 56.5, // flush inside PET front hood (57.16)
  // Along normal +n from pulley centerline:
  skidFaceN: 14.16, // 0.5 mm above belt outer (13.66 mm)
  ballCenterN: 35.16, // 1.0 mm clear above skid face (14.16 + 1 + 20 = 35.16)
  paddleTipN: 38.0, // reaches 24.34 mm past belt outer (59.6% of Ø40 -> past ball center, clears floor +4.24 mm & roller +6.31 mm at BSLO!)
  frontHoodInnerN: 57.16, // 2.0 mm clear above ball outer (55.16), 19.16 mm clear above paddle tip (38.0 < Ø40!)
  frontHoodThick: 2.5,
  frontHoodEndS: 205, // stops cleanly below serpentine inlet with margin!
  hopperInletYZ: [260, -28] as [number, number],
  hopperExitYZ: [220, 78] as [number, number],
  // Uniform intake roller & reversing gear tuned for v_roller / v_belt = 1.122x (was 1.870x slamming!)
  rollerCenterYZ: [72.20, 88.0] as [number, number],
  rollerDia: 60,
  revGearPinionTeeth: 15, // m1.0 15T on jack shaft (root Ø12.5 mm -> 3.75 mm wall on Ø5 shaft)
  revGearDrivenTeeth: 35, // m1.0 35T on roller shaft (C = 25.000 mm exact, clears 625ZZ OD16 by +9.0 mm!)
  revGearModule: 1.0,
  // Exact circle-circle intersection: dist(jack, BSLO)=80.000 (GT2 200 20T:20T), dist(jack, roller)=25.000
  jackCenterYZ: [95.712, 79.505] as [number, number],
  petCombTopY: 6.2, // gap = 72.20 - 30 - 6.2 = 36.00 mm -> uniform squeeze δ = 4.00 mm!
  petLeadInFrontZ: 124.0, // beveled front ramp Z=124 (Y=0.5) -> Z=92 (Y=6.2)
  funnelOuterHalfWidthX: 78.0, // clears caster keepout (±88) by +10 mm & inner rails (±80) by +2 mm
  funnelStartZ: 138.0, // inside 290 mm Z envelope (back -148 .. front +140 = 288 <= 300)
  funnelEndZ: 88.0, // aligns directly with roller centerline & central 45 mm lane
  funnelTopY: 34.0, // +8.2 mm clear below Ø60 foam roller bottom (Y=42.20)!
} as const;

export function auditP01Clearances() {
  const s = P01_DRIVE_SPEC;
  const railOuter = s.railCenterX + s.railThickness / 2;
  const railInner = s.railCenterX - s.railThickness / 2;
  const casterInner = s.casterX - s.casterKeepoutDia / 2;
  const casterOuter = s.casterX + s.casterKeepoutDia / 2;
  const wheelInner = s.wheelCenterX - s.wheelWidth / 2;
  const totalWidthAtLocks = s.axleLockNutOuterX * 2;
  const intakeMouthOpenWidth = s.casterOutriggerSpanX[0] * 2 - 2 * s.railThickness; // between inner faces of rails!
  return {
    railOuterMm: railOuter,
    railInnerMm: railInner,
    motorToBracketGapMm: 0, // bolted cradle spans [43, 80]
    wheelInnerToRailGapMm: Number((wheelInner - railOuter).toFixed(2)),
    casterInnerToRailGapMm: Number((casterInner - railOuter).toFixed(2)),
    casterOuterMarginTo290Mm: Number((145 - casterOuter).toFixed(2)),
    totalWidthAtLockNutsMm: totalWidthAtLocks,
    totalWidthAtCasterKeepoutMm: casterOuter * 2,
    intakeMouthClearWidthMm: intakeMouthOpenWidth,
    passDriveWidth: totalWidthAtLocks <= 290,
    passCasterKeepout: casterInner - railOuter >= 2 && casterOuter <= 145,
    passMouthUnblocked: intakeMouthOpenWidth >= 156,
  };
}

export function auditP02ConveyorClearances() {
  const s = P02_CONVEYOR_SPEC;
  const rp36 = pulleyPitchRadius(s.pulleyTeeth);
  const beltOuterN = rp36 + s.beltThickness;
  const C = Math.hypot(s.bshiYZ[0] - s.bsloYZ[0], s.bshiYZ[1] - s.bsloYZ[1]);
  const ty = (s.bshiYZ[0] - s.bsloYZ[0]) / C;
  const tz = (s.bshiYZ[1] - s.bsloYZ[1]) / C;
  const ny = -tz;
  const nz = ty;
  const inclineDeg = (Math.atan2(ty, -tz) * 180) / Math.PI;

  const skidToPaddleSideGapMm = s.paddleInnerX - s.skidHalfWidthX; // 3 mm
  const paddleToWallSideGapMm = s.sideWallInnerX - s.paddleOuterX; // 5 mm
  const paddleTipToHoodGapMm = s.frontHoodInnerN - s.paddleTipN; // 19.16 mm (<< 40 mm ball!)
  const ballBackGapMm = s.ballCenterN - s.ballRadius - s.skidFaceN; // 1.0 mm
  const ballFrontGapMm = s.frontHoodInnerN - (s.ballCenterN + s.ballRadius); // 2.0 mm
  const paddleRetentionRatio = (s.paddleTipN - s.skidFaceN) / s.ballDia;
  const rollerGapMm = s.rollerCenterYZ[0] - s.rollerDia / 2 - s.petCombTopY; // 36.00 mm
  const rollerCompressionMm = s.ballDia - rollerGapMm; // 4.00 mm
  const ballAtExitS210 = {
    y: Number((s.bsloYZ[0] + ty * 210 + ny * s.ballCenterN).toFixed(2)),
    z: Number((s.bsloYZ[1] + tz * 210 + nz * s.ballCenterN).toFixed(2)),
  };

  // Sweep bottom arc around BSLO to guarantee paddle tips clear both floor (Y=0) and Ø60 foam roller!
  let minBsloFloorClearMm = Infinity;
  let minBsloRollerGapMm = Infinity;
  for (let deg = 180; deg <= 360; deg += 5) {
    const a = (deg * Math.PI) / 180;
    const rny = ny * Math.cos(a) + ty * Math.sin(a);
    const rnz = nz * Math.cos(a) + tz * Math.sin(a);
    const py = s.bsloYZ[0] + rny * s.paddleTipN;
    const pz = s.bsloYZ[1] + rnz * s.paddleTipN;
    if (py < minBsloFloorClearMm) minBsloFloorClearMm = py;
    const rGap = Math.hypot(py - s.rollerCenterYZ[0], pz - s.rollerCenterYZ[1]) - s.rollerDia / 2;
    if (rGap < minBsloRollerGapMm) minBsloRollerGapMm = rGap;
  }

  // Check hood-outer vs hopper-floor clearance at s = frontHoodEndS
  const hoodOutEndN = s.frontHoodInnerN + s.frontHoodThick;
  const hoodOutEndY = s.bsloYZ[0] + ty * s.frontHoodEndS + ny * hoodOutEndN;
  const hoodOutEndZ = s.bsloYZ[1] + tz * s.frontHoodEndS + nz * hoodOutEndN;
  const hopK = (hoodOutEndZ - s.hopperInletYZ[1]) / (s.hopperExitYZ[1] - s.hopperInletYZ[1]);
  const hopperFloorAtHoodEndY =
    s.hopperInletYZ[0] + hopK * (s.hopperExitYZ[0] - s.hopperInletYZ[0]);
  const hoodToHopperGapMm = hopperFloorAtHoodEndY - hoodOutEndY;

  return {
    centerDistanceMm: Number(C.toFixed(3)),
    inclineDeg: Number(inclineDeg.toFixed(2)),
    beltOuterN: Number(beltOuterN.toFixed(2)),
    skidToPaddleSideGapMm,
    paddleToWallSideGapMm,
    paddleTipToHoodGapMm: Number(paddleTipToHoodGapMm.toFixed(2)),
    ballBackGapMm: Number(ballBackGapMm.toFixed(2)),
    ballFrontGapMm: Number(ballFrontGapMm.toFixed(2)),
    paddleRetentionPct: Number((paddleRetentionRatio * 100).toFixed(1)),
    rollerGapMm: Number(rollerGapMm.toFixed(2)),
    rollerCompressionMm: Number(rollerCompressionMm.toFixed(2)),
    minBsloFloorClearMm: Number(minBsloFloorClearMm.toFixed(2)),
    minBsloRollerGapMm: Number(minBsloRollerGapMm.toFixed(2)),
    hoodToHopperGapMm: Number(hoodToHopperGapMm.toFixed(2)),
    ballAtExitS210,
    ballCannotEscapeFrontGap: paddleTipToHoodGapMm < s.ballDia && paddleTipToHoodGapMm >= 4,
    zeroPaddleToSkidCollision: skidToPaddleSideGapMm >= 2,
    zeroPaddleToWallCollision: paddleToWallSideGapMm >= 2,
    zeroPaddleToHoodCollision: paddleTipToHoodGapMm >= 4,
    zeroPaddleToFloorCollision: minBsloFloorClearMm >= 2,
    zeroPaddleToRollerCollision: minBsloRollerGapMm >= 3,
    zeroHoodToHopperCollision: hoodToHopperGapMm >= 4,
    rollerSqueezeValid: rollerCompressionMm >= 2 && rollerCompressionMm <= 6,
  };
}

/**
 * Audits uniform pickup mechanics across the full ball path:
 *  - Roller-to-belt tangential surface speed ratio (target 1.00x..1.25x, zero slamming!)
 *  - Reversing gear center distance & 625ZZ bearing clearance
 *  - Uniform foam nip compression (target 3.0..5.0 mm)
 *  - Symmetric twin-cheek paddle engagement on a CENTERED Ø40 ball (X=0)
 *  - Upper centering rail & front V-funnel clearances vs roller/caster/paddle
 */
export function auditIntakeUniformity() {
  const s = P02_CONVEYOR_SPEC;
  const rp36 = pulleyPitchRadius(s.pulleyTeeth);
  const revRatio = s.revGearPinionTeeth / s.revGearDrivenTeeth;
  const rollerRadius = s.rollerDia / 2;
  const rollerToBeltSpeedRatio = (rollerRadius / rp36) * revRatio;
  const gearCenterMm = (s.revGearModule * (s.revGearPinionTeeth + s.revGearDrivenTeeth)) / 2;
  const jackToBsloDistMm = Math.hypot(
    s.jackCenterYZ[0] - s.bsloYZ[0],
    s.jackCenterYZ[1] - s.bsloYZ[1]
  );
  const jackToRollerDistMm = Math.hypot(
    s.jackCenterYZ[0] - s.rollerCenterYZ[0],
    s.jackCenterYZ[1] - s.rollerCenterYZ[1]
  );
  const pinionBearingGapMm = gearCenterMm - 16; // 625ZZ OD = 16 mm
  const rollerGapMm = s.rollerCenterYZ[0] - rollerRadius - s.petCombTopY;
  const nipCompressionMm = s.ballDia - rollerGapMm;

  // Symmetric cheek engagement on a centered Ø40 ball (|X| ≤ 20 mm)
  const cheekContactPerSideMm = Math.max(0, s.ballRadius - s.paddleInnerX);
  const chordAtPaddleInnerMm =
    s.paddleInnerX < s.ballRadius
      ? 2 * Math.sqrt(s.ballRadius * s.ballRadius - s.paddleInnerX * s.paddleInnerX)
      : 0;
  const spineHalfDropMm = s.ballRadius - Math.sqrt(s.ballRadius * s.ballRadius - s.skidHalfWidthX * s.skidHalfWidthX);
  const centeringRailClearToPaddleMm = s.centeringRailInnerN - s.paddleTipN;
  const funnelClearBelowRollerMm = s.rollerCenterYZ[0] - rollerRadius - s.funnelTopY;
  const funnelClearToCasterMm = P01_DRIVE_SPEC.casterX - P01_DRIVE_SPEC.casterKeepoutDia / 2 - s.funnelOuterHalfWidthX;

  return {
    rollerToBeltSpeedRatio: Number(rollerToBeltSpeedRatio.toFixed(3)),
    oldSpeedRatioRef: 1.87,
    gearPair: `m${s.revGearModule.toFixed(1)} ${s.revGearPinionTeeth}T:${s.revGearDrivenTeeth}T`,
    gearCenterMm: Number(gearCenterMm.toFixed(3)),
    jackToBsloDistMm: Number(jackToBsloDistMm.toFixed(3)),
    jackToRollerDistMm: Number(jackToRollerDistMm.toFixed(3)),
    pinionBearingGapMm: Number(pinionBearingGapMm.toFixed(2)),
    nipCompressionMm: Number(nipCompressionMm.toFixed(2)),
    rollerGapMm: Number(rollerGapMm.toFixed(2)),
    cheekContactPerSideMm: Number(cheekContactPerSideMm.toFixed(1)),
    chordAtPaddleInnerMm: Number(chordAtPaddleInnerMm.toFixed(1)),
    spineHalfDropMm: Number(spineHalfDropMm.toFixed(2)),
    centeringLaneWidthMm: s.centeringLaneHalfWidthX * 2,
    centeringRailClearToPaddleMm: Number(centeringRailClearToPaddleMm.toFixed(2)),
    funnelClearBelowRollerMm: Number(funnelClearBelowRollerMm.toFixed(2)),
    funnelClearToCasterMm: Number(funnelClearToCasterMm.toFixed(2)),
    passSpeedMatched: rollerToBeltSpeedRatio >= 1.0 && rollerToBeltSpeedRatio <= 1.25,
    passGearCenterAndBearing:
      Math.abs(jackToBsloDistMm - 80.0) < 0.05 &&
      Math.abs(jackToRollerDistMm - gearCenterMm) < 0.05 &&
      pinionBearingGapMm >= 4.0,
    passUniformNip: nipCompressionMm >= 3.0 && nipCompressionMm <= 5.0,
    passCenteredBallSupportedAndCradled:
      cheekContactPerSideMm >= 8.0 && chordAtPaddleInnerMm >= 30.0 && spineHalfDropMm <= 2.0,
    passCenteringRailClearance: centeringRailClearToPaddleMm >= 1.5,
    passFunnelClearance: funnelClearBelowRollerMm >= 5.0 && funnelClearToCasterMm >= 4.0,
  };
}

/**
 * Evaluates a continuous, mechanically valid Ø40 ball path (progress u ∈ [0, 1])
 * from floor intake -> under reversing foam roller -> lifted by cleated paddle inside hood
 * -> rolling forward over upper deflector -> settled along sloped 2×4 FIFO hopper floor!
 * ZERO teleporting, ZERO wall/floor/hood clipping.
 */
export function evaluateIntakeBallPath(
  u: number,
  laneX = 0
): { y: number; z: number; x: number; stage: string } {
  const s = P02_CONVEYOR_SPEC;
  const C = Math.hypot(s.bshiYZ[0] - s.bsloYZ[0], s.bshiYZ[1] - s.bsloYZ[1]);
  const ty = (s.bshiYZ[0] - s.bsloYZ[0]) / C;
  const tz = (s.bshiYZ[1] - s.bsloYZ[1]) / C;
  const ny = -tz;
  const nz = ty;

  const t = Math.max(0, Math.min(1, u));
  if (t < 0.16) {
    // Stage 1: Floor approach -> onto PET1 comb lip under reversing roller
    const k = t / 0.16;
    const z = 148 - k * (148 - 88);
    const y = 20 + k * (26.2 - 20);
    return { x: laneX, y, z, stage: 'mouth_roller' };
  }
  if (t < 0.28) {
    // Stage 2: Curved lower transition ramp from under roller to carry-run s=0
    const k = (t - 0.16) / 0.12;
    const endY = s.bsloYZ[0] + ny * s.ballCenterN;
    const endZ = s.bsloYZ[1] + nz * s.ballCenterN;
    const y = 26.2 + k * k * (endY - 26.2) + Math.sin(k * Math.PI) * 2.0;
    const z = 88 + k * (endZ - 88);
    return { x: laneX, y, z, stage: 'lower_transition' };
  }
  if (t < 0.72) {
    // Stage 3: Held continuously between center skid, split cupped paddle & front PET hood
    const k = (t - 0.28) / 0.44;
    const dist = k * 218;
    const y = s.bsloYZ[0] + ty * dist + ny * s.ballCenterN;
    const z = s.bsloYZ[1] + tz * dist + nz * s.ballCenterN;
    return { x: laneX, y, z, stage: 'elevator_carry' };
  }
  if (t < 0.84) {
    // Stage 4a: Smooth upper turnaround arc over top lip into hopper inlet (ball bottom sits on floor Y=260)
    const k = (t - 0.72) / 0.12;
    const startY = s.bsloYZ[0] + ty * 218 + ny * s.ballCenterN;
    const startZ = s.bsloYZ[1] + tz * 218 + nz * s.ballCenterN;
    const hopInBallY = s.hopperInletYZ[0] + s.ballRadius + 1.5; // 281.5
    const hopInBallZ = s.hopperInletYZ[1] + 8; // -20
    const y = startY + k * (hopInBallY - startY) + Math.sin(k * Math.PI) * 14;
    const z = startZ + k * (hopInBallZ - startZ);
    return { x: laneX, y, z, stage: 'upper_transfer' };
  }
  // Stage 4b: Rolls forward down sloped 2×4 FIFO hopper toward S3 rear escapement finger
  const k = (t - 0.84) / 0.16;
  const startY = s.hopperInletYZ[0] + s.ballRadius + 1.5;
  const startZ = s.hopperInletYZ[1] + 8;
  const endY = s.hopperExitYZ[0] + s.ballRadius + 1.5;
  const endZ = s.hopperExitYZ[1] - 18;
  const y = startY + k * (endY - startY);
  const z = startZ + k * (endZ - startZ);
  return { x: laneX, y, z, stage: 'hopper_settle' };
}
