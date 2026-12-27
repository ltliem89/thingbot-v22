import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { auditQa76FrontMount } from '../src/domain/qa76FrontAudit';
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

// 1. Default mode is QA7.7; explicitly switch to QA7.6; un-drilled S3_adjust_rail hidden in QA7.6/QA7.7 and restored on 7.2..7.5
assert.equal(f1.qa7FrontMode, 'qa77');
assert.equal(f1.qa77FrontGroup.visible, true);
f1.setQa7FrontMode('qa76');
assert.equal(f1.qa7FrontMode, 'qa76');
assert.equal(f1.qa76FrontGroup.visible, true);
assert.equal(f1.qa77FrontGroup.visible, false);
assert.equal(f1.qa75FrontGroup.visible, false);
assert.equal(f1.qa74FrontGroup.visible, false);
assert.equal(f1.qa73FrontGroup.visible, false);
assert.equal(f1.qa7LoadPathGroups.S1.visible, false);
const origS3Rail = f1.robotGroup.getObjectByName('S3_adjust_rail');
assert.ok(origS3Rail, 'S3_adjust_rail must exist');
assert.equal(origS3Rail.visible, false, 'S3_adjust_rail must be hidden in QA7.6 mode');

for (const m of ['qa72', 'qa73', 'qa74', 'qa75'] as const) {
  f1.setQa7FrontMode(m);
  assert.equal(f1.qa76FrontGroup.visible, false);
  assert.equal(origS3Rail.visible, true, `S3_adjust_rail must restore in ${m}`);
}
f1.setQa7FrontMode('qa76');
assert.equal(f1.qa76FrontGroup.visible, true);
assert.equal(origS3Rail.visible, false);

// 2. Raycast check X=70 -> 135 through BOTH chassis_rail_left and qa75_post3_foot_bridge
const ray = new THREE.Raycaster();
const railL = v22.root.getObjectByName('chassis_rail_left') as THREE.Mesh;
const brMesh = f1.qa76FrontGroup.getObjectByName('qa75_post3_foot_bridge') as THREE.Mesh;
assert.ok(railL, 'chassis_rail_left must exist');
assert.ok(brMesh, 'qa75_post3_foot_bridge must exist');

for (const by of [50, 58]) {
  ray.set(new THREE.Vector3(70, by, 58.5), new THREE.Vector3(1, 0, 0));
  assert.equal(
    ray.intersectObject(railL, false).length,
    0,
    `chassis_rail_left hole at Y=${by} Z=58.5 must be OPEN Ø3.4`
  );
  assert.equal(
    ray.intersectObject(brMesh, false).length,
    0,
    `qa75_post3_foot_bridge hole at Y=${by} Z=58.5 must be OPEN Ø3.4`
  );
  assert.equal(
    ray.intersectObjects([railL, brMesh], false).length,
    0,
    `Combined raycast X=70->135 at Y=${by} Z=58.5 must have 0 hits`
  );
}
// Solid mid-web between holes (Y=54, Z=58.5)
ray.set(new THREE.Vector3(70, 54, 58.5), new THREE.Vector3(1, 0, 0));
assert.ok(ray.intersectObject(railL, false).length > 0, 'chassis_rail_left Y=54 must be SOLID');
assert.ok(ray.intersectObject(brMesh, false).length > 0, 'qa75_post3_foot_bridge Y=54 must be SOLID');

// Verify toggling setQa76RailBridgeHoles(false) restores solid original railL
v22.setQa76RailBridgeHoles(false);
v22.root.updateMatrixWorld(true);
ray.set(new THREE.Vector3(70, 50, 58.5), new THREE.Vector3(1, 0, 0));
assert.ok(ray.intersectObject(railL, false).length > 0, 'railL must restore solid when flag is false');
v22.setQa76RailBridgeHoles(true);
v22.root.updateMatrixWorld(true);
console.log('Rail+Bridge raycast OK: Y=50,58 OPEN on both; Y=54 SOLID; toggle restores solid.');

// 3. Raycast check ALL 4 S3 layers at Y=294.18 Z=67.4/95.4 AND old Y=298.68 solid
const s3BackFlange = f1.qa76FrontGroup.getObjectByName('qa76_s3_back_flange') as THREE.Mesh;
const s3RailPlate = f1.qa76FrontGroup.getObjectByName('qa76_s3_rail_plate') as THREE.Mesh;
assert.ok(s3BackFlange && s3RailPlate, 'qa76_s3_back_flange and qa76_s3_rail_plate must exist');
for (const [tag, z] of [['rear', 67.4], ['front', 95.4]] as [string, number][]) {
  const sh = f1.qa76FrontGroup.getObjectByName(`qa76_s3_shoulder_${tag}`) as THREE.Mesh;
  const ear = f1.qa76FrontGroup.getObjectByName(`qa76_s3_brk_ear_${tag}`) as THREE.Mesh;
  assert.ok(sh && ear, `Missing qa76_s3_shoulder_${tag} or qa76_s3_brk_ear_${tag}`);

  ray.set(new THREE.Vector3(50, 294.18, z), new THREE.Vector3(1, 0, 0));
  assert.equal(ray.intersectObject(s3BackFlange, false).length, 0, `back_flange Y=294.18 Z=${z} OPEN`);
  assert.equal(ray.intersectObject(s3RailPlate, false).length, 0, `rail_plate Y=294.18 Z=${z} OPEN`);
  assert.equal(ray.intersectObject(sh, false).length, 0, `shoulder_${tag} Y=294.18 Z=${z} OPEN`);
  assert.equal(ray.intersectObject(ear, false).length, 0, `brk_ear_${tag} Y=294.18 Z=${z} OPEN`);

  // Verify old Y=298.68 hole is gone on rail_plate & back_flange
  ray.set(new THREE.Vector3(50, 298.68, z), new THREE.Vector3(1, 0, 0));
  assert.ok(ray.intersectObject(s3RailPlate, false).length > 0, `old Y=298.68 on rail_plate Z=${z} must be SOLID`);
  assert.ok(ray.intersectObject(s3BackFlange, false).length > 0, `old Y=298.68 on back_flange Z=${z} must be SOLID`);
}
console.log('S3 4-layer raycast OK at Y=294.18 Z=67.4/95.4; old Y=298.68 solid.');

// 4. Full QA7.6 audit report
const rep = auditQa76FrontMount(v22.root, f1);
console.log('=== QA7.6 AUDIT REPORT ===');
console.log('Status:', rep.status, '| clashes:', rep.clashCount);
console.log('S3 Checks:', rep.s3Checks);
console.log('Bridge Tool Checks:', rep.bridgeToolChecks);
console.log('Mass:', rep.mass);
console.log('--- FINDINGS ---');
for (const f of rep.findings) console.log(`  [${f.severity}] ${f.id}: ${f.measuredMm} | ${f.pair} -> ${f.note}`);
console.log('--- SWEEPS ---');
for (const s of rep.sweeps) console.log(`  ${s.mech} ${s.angleDeg}°: ${s.minGapMm} mm [${s.status}] (${s.closestPair})`);

assert.equal(rep.s3Checks.boltY, 294.18);
assert.ok(rep.s3Checks.botEdgeMm >= 4.99);
assert.ok(rep.s3Checks.washerToBotEdgeMm >= 1.49);
assert.ok(rep.s3Checks.washerToServoBodyYMm >= 1.49);
assert.ok(rep.s3Checks.toolOd8ToServoBodyYMm >= 0.99);
assert.ok(rep.s3Checks.washerToServoEarsYMm >= 1.49);
assert.ok(rep.s3Checks.toolOd8ToServoEarsYMm >= 0.99);
assert.equal(rep.s3Checks.allS3HolesOpenByRaycast, true);
assert.equal(rep.s3Checks.oldY298HoleRemoved, true);
assert.equal(rep.bridgeToolChecks.railHolesOpenByRaycast, true);
assert.equal(rep.bridgeToolChecks.bridgeHolesOpenByRaycast, true);
assert.equal(rep.bridgeToolChecks.throughRaycastBothOpen, true);
assert.equal(rep.bridgeToolChecks.midWebSolidByRaycast, true);
assert.equal(rep.sweeps.filter((s) => s.status === 'CLASH').length, 0, 'S1/S3 sweeps must have 0 clashes');
assert.equal(rep.clashCount, 0, 'QA7.6 must have 0 clashes');

// 5. Stowed bboxes check
const qa7Rep = auditQa7Mounts(v22.root, f1);
console.log('=== STOWED BBOX (QA7.6 active) ===');
console.log('QA5 OFF:', qa7Rep.stowedBboxQa5Off);
console.log('QA5 ON :', qa7Rep.stowedBboxQa5On);
assert.ok(qa7Rep.stowedBboxQa5Off.widthX <= 295 && qa7Rep.stowedBboxQa5Off.heightY <= 500 && qa7Rep.stowedBboxQa5Off.depthZ <= 295);
assert.ok(qa7Rep.stowedBboxQa5On.widthX <= 295 && qa7Rep.stowedBboxQa5On.heightY <= 500 && qa7Rep.stowedBboxQa5On.depthZ <= 295);

console.log('QA7.6 FRONT MOUNT TEST PASSED.');
