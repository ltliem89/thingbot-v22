import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { auditQa7Mounts } from '../src/domain/f1CollisionAudit';

// Stub tối thiểu document.createElement('canvas') để buildV22Mechanical & buildF1FullRobot chạy trên Node
if (typeof (globalThis as any).document === 'undefined') {
  (globalThis as any).document = {
    createElement: (tag: string) => {
      if (tag === 'canvas') {
        const ctx = new Proxy(
          {},
          {
            get: () => () => ({}),
            set: () => true,
          }
        );
        return { width: 256, height: 256, getContext: () => ctx };
      }
      return {};
    },
  };
}

const v22 = buildV22MechanicalRobot();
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
const f1 = buildF1FullRobot('610', 'B');

const report = auditQa7Mounts(v22.root, f1);

console.log('=== QA7 MOUNTS 3D AUDIT (M4-B) ===');
console.log('Overall status:', report.status);
console.log('Stowed QA5 OFF:', report.stowedBboxQa5Off);
console.log('Stowed QA5 ON :', report.stowedBboxQa5On);
console.log('Counts:', {
  floating: report.floatingCount,
  clash: report.clashCount,
  tight: report.tightCount,
  blockedTools: report.blockedToolCount,
});
console.log('\n--- 9 MOUNTS CONTINUITY & DIMENSIONS ---');
for (const m of report.mounts) {
  console.log(
    `${m.id} | target=${m.targetBeam.padEnd(23)} | gap=${m.gapToTargetMm.toFixed(2).padStart(6)} | ${m.status.padEnd(8)} | dimOk=${m.dimMatchesSpec} (${m.bodyActualMm} / ${m.earActualMm}) | obs=${m.closestObstacleGapMm.toFixed(1).padStart(6)} (${m.obstacleStatus}) [${m.closestObstaclePair}]`
  );
}
console.log('\n--- S4 + S2 MOVING PARALLELOGRAM SWEEP ---');
for (const s of report.flagSweep) {
  console.log(
    `deg=${String(s.deg).padStart(2)}° | S2 world=(${s.s2WorldPos.join(', ')}) | pitch=${s.s2WorldPitchDeg}° | minGap=${s.minGapToStaticMm} mm (${s.status}) [${s.blocker}]`
  );
}
console.log('\n--- QA7.2 WHEEL FULL-REV 0..345 DEG SCAN ---');
for (const w of report.wheelFullRevChecks) {
  console.log(
    `${w.mountId} (${w.wheelName}) | min=${w.minGapMm.toFixed(2)} mm @${w.worstAngleDeg}° (${w.status}) [${w.worstPair}] | tire=${w.perPartMinGapMm.tire} rim=${w.perPartMinGapMm.rim} spokes=${w.perPartMinGapMm.spokes} hub=${w.perPartMinGapMm.hub} bolts=${w.perPartMinGapMm.bolts} | brgStack=${w.bearingStackMinGapMm} (${w.bearingStackWorstPair}) | overhang=${w.shaftOverhangMm}mm engage=${w.shaftHubEngagementMm}mm`
  );
  console.log('   note:', w.missingDataNote);
}
console.log('\n--- QA7.2 S2 HARD SHOULDER CONTACT ---');
for (const c of report.s2HardContactChecks) {
  console.log(
    `deg=${String(c.deg).padStart(2)}° | boss↔arm=${c.bossToArmGapMm.toFixed(3)}mm | boss↔bridge=${c.bossToBridgeGapMm.toFixed(3)}mm | area=${c.contactAreaMm2}mm² | unloadedZ=${c.unloadedSideGapMm.toFixed(2)}mm | ${c.status}`
  );
}
console.log('\n--- TOOL CLEARANCE ---');
for (const t of report.toolChecks) {
  if (t.status !== 'CLEAR') {
    console.log(`${t.id} ${t.zoneName}: ${t.minGapMm} mm (${t.status}) vs ${t.blockerName}`);
  }
}

// Assertions for QA7 + QA7.2 hard requirements (zero relaxed thresholds, zero excluded pairs)
const assert = (cond: boolean, msg: string) => {
  if (!cond) throw new Error(`QA7 ASSERT FAILED: ${msg}`);
};
assert(report.floatingCount === 0, `Expected 0 floating mounts, got ${report.floatingCount}`);
assert(report.clashCount === 0, `Expected 0 clashes, got ${report.clashCount}`);
assert(report.blockedToolCount === 0, `Expected 0 blocked tools, got ${report.blockedToolCount}`);
assert(report.mounts.every((m) => m.dimMatchesSpec), 'All 9 actuator dimensions must match specs');
assert(report.stowedBboxQa5Off.within295x500x295, 'Stowed bbox (QA5 OFF) must fit <=295x500x295');
assert(report.stowedBboxQa5On.within295x500x295, 'Stowed bbox (QA5 ON) must fit <=295x500x295');
assert(report.flagSweep.every((s) => Math.abs(s.s2WorldPitchDeg) < 0.1), 'S2 must remain upright 0° on S4 arm');
assert(report.flagSweep[2].s2WorldPos[1] > report.flagSweep[0].s2WorldPos[1] + 100, 'S2 must rise with S4 arm at 90°');
assert(report.flagSweep.every((s) => s.status !== 'CLASH'), 'S4+S2 sweep must not clash');
assert(report.wheelFullRevChecks.every((w) => w.minGapMm >= 1.5 && w.bearingStackMinGapMm >= 0), 'M1/M2 wheel full-rev clearance >=1.5mm and zero bearing-stack overlap');
assert(report.s2HardContactChecks.every((c) => c.status === 'HARD_CONTACT'), 'S2 must maintain hard shoulder contact at 0/45/90 deg');
const s5Row = report.mounts.find((m) => m.id === 'S5')!;
assert(s5Row.gapToTargetMm >= 0 && s5Row.gapToTargetMm <= 0.05, `Expected S5 gap 0.00..0.05mm, got ${s5Row.gapToTargetMm}`);
console.log('\n=== QA7.2 ASSERTIONS PASSED ===');

f1.dispose();
v22.dispose();
