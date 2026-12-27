import assert from 'node:assert/strict';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { auditQa77FrontMount } from '../src/domain/qa77FrontAudit';
import { auditQa7Mounts } from '../src/domain/f1CollisionAudit';

if (typeof (globalThis as any).document === 'undefined') {
  (globalThis as any).document = {
    createElement: (tag: string) => {
      if (tag === 'canvas') {
        const ctx = new Proxy({}, { get: () => () => ({}), set: () => true });
        return { width: 256, height: 256, getContext: () => ctx };
      }
      return {};
    },
  };
}

const v22 = buildV22MechanicalRobot();
v22.setF1HostMode(true);
v22.setQa76RailBridgeHoles(true);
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
f1.robotGroup.visible = true;
v22.root.updateMatrixWorld(true);
f1.robotGroup.updateMatrixWorld(true);

// 1. Default mode is QA7.7 with 7.2..7.6 restorable
assert.equal(f1.qa7FrontMode, 'qa77');
assert.equal(f1.qa77FrontGroup.visible, true);
assert.equal(f1.qa76FrontGroup.visible, false);
const origS3Rail = f1.robotGroup.getObjectByName('S3_adjust_rail');
assert.ok(origS3Rail && origS3Rail.visible === false, 'S3_adjust_rail must be hidden in QA7.7');

f1.setQa7FrontMode('qa76');
assert.equal(f1.qa76FrontGroup.visible, true);
assert.equal(f1.qa77FrontGroup.visible, false);
assert.equal(origS3Rail.visible, false, 'S3_adjust_rail stays hidden in QA7.6');

f1.setQa7FrontMode('qa72');
assert.equal(origS3Rail.visible, true, 'S3_adjust_rail restores in QA7.2');

f1.setQa7FrontMode('qa77');
assert.equal(f1.qa77FrontGroup.visible, true);

// 2. Full QA7.7 audit report
const rep = auditQa77FrontMount(v22.root, f1);
console.log('=== QA7.7 AUDIT REPORT (QM-Ø10) ===');
console.log('Status:', rep.status, '| clashes:', rep.clashCount);
console.log('Tube Stats:', rep.tubeStats);
console.log('Hole Raycasts:', rep.holeRaycasts);
console.log('Collar Checks:', rep.collarChecks);
console.log('S1 Gap Analysis:', JSON.stringify(rep.s1GapAnalysis, null, 2));
console.log('Mass:', rep.mass);
console.log('--- FINDINGS ---');
for (const f of rep.findings) console.log(`  [${f.severity}] ${f.id}: ${f.measuredMm} | ${f.pair} -> ${f.note}`);
console.log('--- SWEEPS ---');
for (const s of rep.sweeps) console.log(`  ${s.mech} ${s.angleDeg}°: ${s.minGapMm} mm [${s.status}] (${s.closestPair})`);

// Exact physics assertions
assert.ok(Math.abs(rep.tubeStats.iMm4 - 289.812) < 0.005, `I must be 289.812, got ${rep.tubeStats.iMm4}`);
assert.ok(Math.abs(rep.tubeStats.massG - 17.58) < 0.02, `Mass must be 17.58 g, got ${rep.tubeStats.massG}`);
assert.ok(Math.abs(rep.tubeStats.pureMomentTipDeflMm - 1.563) < 0.005, `Defl must be 1.563 mm, got ${rep.tubeStats.pureMomentTipDeflMm}`);

// All real hole raycasts open
assert.equal(rep.holeRaycasts.tubeBoreOpen, true);
assert.equal(rep.holeRaycasts.baseBoreOpen, true);
assert.equal(rep.holeRaycasts.baseFloorHolesOpen, true);
assert.equal(rep.holeRaycasts.botCrossPinHolesOpen, true);
assert.equal(rep.holeRaycasts.topCrossPinHolesOpen, true);
assert.equal(rep.holeRaycasts.s3AllLayersOpen, true);
assert.equal(rep.holeRaycasts.railAndBridgeOpen, true);

// Collar & gusset continuity
assert.equal(rep.collarChecks.botGussetsConnectedToNeck, true);
assert.ok(rep.collarChecks.topBridgeGussetToNeckOverlapMm >= 1.0);
assert.ok(rep.collarChecks.botPin20HeadToBaseShoulderMm >= 0.2);
assert.ok(rep.collarChecks.botFlankGussetToPinHeadMm >= 1.0);
assert.ok(rep.collarChecks.botFlankGussetToFloorWasherMm >= 3.0);

// S1 0.50 mm gap analysis + never PASS
assert.equal(rep.s1GapAnalysis.nominalGapMm, 0.5);
assert.ok(rep.s1GapAnalysis.pair.includes('f1_chute_wall_l') && rep.s1GapAnalysis.pair.includes('qa74_opp_bearing_bolt_118.5'));
assert.ok(rep.s1GapAnalysis.missingData.length >= 3);
assert.equal(rep.status, 'TIGHT', 'QA7.7 must stay TIGHT (never PASS)');
assert.equal(rep.clashCount, 0);

// Stowed bbox check
const qa7Rep = auditQa7Mounts(v22.root, f1);
console.log('=== STOWED BBOX (QA7.7 active) ===');
console.log('QA5 OFF:', qa7Rep.stowedBboxQa5Off);
console.log('QA5 ON :', qa7Rep.stowedBboxQa5On);
assert.ok(qa7Rep.stowedBboxQa5Off.widthX <= 295 && qa7Rep.stowedBboxQa5Off.heightY <= 500 && qa7Rep.stowedBboxQa5Off.depthZ <= 295);
assert.ok(qa7Rep.stowedBboxQa5On.widthX <= 295 && qa7Rep.stowedBboxQa5On.heightY <= 500 && qa7Rep.stowedBboxQa5On.depthZ <= 295);

console.log('QA7.7 FRONT MOUNT TEST PASSED (NO PASS ASSIGNED TO TUBE LOAD).');
