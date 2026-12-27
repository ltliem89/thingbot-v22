import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { auditQa75FrontMount } from '../src/domain/qa75FrontAudit';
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

// 1. Default mode is QA7.7; explicitly switch to QA7.5 with 7.2 / 7.3 / 7.4 / 7.6 / 7.7 restorable
assert.equal(f1.qa7FrontMode, 'qa77');
assert.equal(f1.qa77FrontGroup.visible, true);
f1.setQa7FrontMode('qa75');
assert.equal(f1.qa7FrontMode, 'qa75');
assert.equal(f1.qa75FrontGroup.visible, true);
assert.equal(f1.qa77FrontGroup.visible, false);
assert.equal(f1.qa76FrontGroup.visible, false);
assert.equal(f1.qa74FrontGroup.visible, false);
assert.equal(f1.qa73FrontGroup.visible, false);
assert.equal(f1.qa7LoadPathGroups.S1.visible, false);

f1.setQa7FrontMode('qa72');
assert.equal(f1.qa7LoadPathGroups.S1.visible, true);
f1.setQa7FrontMode('qa74');
assert.equal(f1.qa74FrontGroup.visible, true);
f1.setQa7FrontMode('qa75');
assert.equal(f1.qa75FrontGroup.visible, true);

// 2. Raycast check REAL holes Ø3.4 on PETG bridge X[84,125] at (Y=50, 58, Z=58.5)
const ray = new THREE.Raycaster();
const brMesh = f1.qa75FrontGroup.getObjectByName('qa75_post3_foot_bridge') as THREE.Mesh;
assert.ok(brMesh, 'qa75_post3_foot_bridge must exist');
const brB = new THREE.Box3().setFromObject(brMesh);
console.log('Bridge bbox:', {
  min: brB.min.toArray().map((n) => Number(n.toFixed(2))),
  max: brB.max.toArray().map((n) => Number(n.toFixed(2))),
});
assert.ok(Math.abs(brB.min.x - 84) < 0.05 && Math.abs(brB.max.x - 125) < 0.05);
assert.ok(Math.abs(brB.min.y - 46) < 0.05 && Math.abs(brB.max.y - 62) < 0.05);
assert.ok(Math.abs(brB.min.z - 55.25) < 0.05 && Math.abs(brB.max.z - 61.75) < 0.05);

for (const by of [50, 58]) {
  ray.set(new THREE.Vector3(70, by, 58.5), new THREE.Vector3(1, 0, 0));
  assert.equal(ray.intersectObject(brMesh, false).length, 0, `Bridge hole Y=${by} Z=58.5 must be OPEN`);
}
// Verify solid area between holes IS solid (Y=54, Z=58.5)
ray.set(new THREE.Vector3(70, 54, 58.5), new THREE.Vector3(1, 0, 0));
assert.ok(ray.intersectObject(brMesh, false).length > 0, 'Bridge mid-web Y=54 Z=58.5 must be SOLID');
console.log('Bridge raycast OK: Y=50, 58 open Ø3.4, Y=54 solid.');

// 3. Raycast check REAL holes Ø3.4 on S3 local rail/bracket extensions & shims at Y=298.68, Z=67.4 & 95.4
for (const [tag, z] of [['rear', 67.4], ['front', 95.4]] as [string, number][]) {
  for (const prefix of ['qa75_s3_rail_ext_', 'qa75_s3_brk_ext_', 'qa75_s3_shoulder_']) {
    const m = f1.qa75FrontGroup.getObjectByName(`${prefix}${tag}`) as THREE.Mesh;
    assert.ok(m, `Missing ${prefix}${tag}`);
    ray.set(new THREE.Vector3(50, 298.68, z), new THREE.Vector3(1, 0, 0));
    assert.equal(ray.intersectObject(m, false).length, 0, `${prefix}${tag} hole at Y=298.68 Z=${z} must be OPEN`);
  }
}
console.log('S3 local extension & shoulder holes raycast OK at Y=298.68, Z=67.4/95.4.');

// 4. Full QA7.5 audit report
const rep = auditQa75FrontMount(v22.root, f1);
console.log('=== QA7.5 AUDIT REPORT ===');
console.log('Status:', rep.status, '| clashes:', rep.clashCount);
console.log('S3 Edge Margins:', rep.s3EdgeMargins);
console.log('Bridge Checks:', rep.bridgeChecks);
console.log('Mass:', rep.mass);
console.log('--- JOINTS ---');
for (const j of rep.joints) console.log(`  ${j.pair}: gap=${j.gapMm} | ${j.method} | ${j.detail}`);
console.log('--- FINDINGS ---');
for (const f of rep.findings) console.log(`  [${f.severity}] ${f.id}: ${f.measuredMm} | ${f.pair} -> ${f.note}`);
console.log('--- SWEEPS ---');
for (const s of rep.sweeps) console.log(`  ${s.mech} ${s.angleDeg}°: ${s.minGapMm} mm [${s.status}] (${s.closestPair})`);

assert.equal(rep.s3EdgeMargins.railTopEdgeMm, 5);
assert.equal(rep.s3EdgeMargins.brkBotEdgeMm, 5);
assert.equal(rep.s3EdgeMargins.railWasherMarginMm, 1.5);
assert.equal(rep.s3EdgeMargins.brkWasherMarginMm, 1.5);
assert.ok(rep.s3EdgeMargins.railPadToS3BodyGapMm >= 0.19, 'Trimmed rail pad must clear S3_body');
assert.equal(rep.bridgeChecks.stackThicknessMm, 45);
assert.equal(rep.bridgeChecks.threadStickoutPastBridgeMm, 5);
assert.equal(rep.bridgeChecks.threadStickoutPastNylocMm, 1);
assert.equal(rep.bridgeChecks.railSolidAtBothBolts, true);
assert.equal(rep.bridgeChecks.bridgeHolesOpenByRaycast, true);
assert.equal(rep.sweeps.filter((s) => s.status === 'CLASH').length, 0, 'S1/S3 sweeps must have 0 clashes');
// Confirm honest S3 washer/nut clashes are NOT hidden!
assert.ok(rep.findings.some((f) => f.id === 'S3_WASHER_BODY'));
assert.ok(rep.findings.some((f) => f.id === 'S3_NUT_EARS'));

// 5. Stowed bboxes check
const qa7Rep = auditQa7Mounts(v22.root, f1);
console.log('=== STOWED BBOX (QA7.5 active) ===');
console.log('QA5 OFF:', qa7Rep.stowedBboxQa5Off);
console.log('QA5 ON :', qa7Rep.stowedBboxQa5On);
assert.ok(qa7Rep.stowedBboxQa5Off.widthX <= 295 && qa7Rep.stowedBboxQa5Off.heightY <= 500 && qa7Rep.stowedBboxQa5Off.depthZ <= 295);
assert.ok(qa7Rep.stowedBboxQa5On.widthX <= 295 && qa7Rep.stowedBboxQa5On.heightY <= 500 && qa7Rep.stowedBboxQa5On.depthZ <= 295);

console.log('QA7.5 FRONT MOUNT TEST PASSED.');
