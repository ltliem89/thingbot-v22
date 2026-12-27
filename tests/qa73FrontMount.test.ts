import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { auditQa73FrontMount } from '../src/domain/qa73FrontAudit';
import { auditQa7Mounts } from '../src/domain/f1CollisionAudit';
import { computeQa73TubeStats } from '../src/domain/qa73FrontMount';

// Stub tối thiểu document.createElement('canvas') để chạy trên Node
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
f1.robotGroup.visible = true;
v22.root.updateMatrixWorld(true);
f1.robotGroup.updateMatrixWorld(true);

// 1. Check exact hollow tube specs & stats
const stats = computeQa73TubeStats();
console.log('=== QA7.3 TUBE STATS ===');
console.log(stats);
assert.equal(stats.areaMm2, 44);
assert.equal(stats.iMm4, 894.67);
assert.equal(stats.massG, 27.36);
assert.equal(stats.pureMomentTipDeflMm, 0.506);

// 2. Check qa72 <-> qa73 toggle (QA7.4 is now the default, so activate QA7.3 explicitly)
f1.setQa7FrontMode('qa73');
assert.equal(f1.qa7FrontMode, 'qa73');
assert.equal(f1.qa73FrontGroup.visible, true);
assert.equal(f1.qa7LoadPathGroups.S1.visible, false);
assert.equal(f1.qa7LoadPathGroups.S3.visible, false);

f1.setQa7FrontMode('qa72');
assert.equal(f1.qa7FrontMode, 'qa72');
assert.equal(f1.qa73FrontGroup.visible, false);
assert.equal(f1.qa7LoadPathGroups.S1.visible, true);
assert.equal(f1.qa7LoadPathGroups.S3.visible, true);

f1.setQa7FrontMode('qa73');
assert.equal(f1.qa7FrontMode, 'qa73');
assert.equal(f1.qa73FrontGroup.visible, true);

// 3. Verify hollow tube geometry really has inner bore (raycast / volume check)
const tubeMesh = f1.qa73FrontGroup.getObjectByName('qa73_s1_tube_6063') as THREE.Mesh;
assert.ok(tubeMesh, 'qa73_s1_tube_6063 must exist');
const tb = new THREE.Box3().setFromObject(tubeMesh);
console.log('=== TUBE BBOX ===', {
  min: tb.min.toArray().map((n) => Number(n.toFixed(2))),
  max: tb.max.toArray().map((n) => Number(n.toFixed(2))),
});
assert.ok(Math.abs(tb.min.x - 56) < 0.05 && Math.abs(tb.max.x - 68) < 0.05);
assert.ok(Math.abs(tb.min.z - 58) < 0.05 && Math.abs(tb.max.z - 70) < 0.05);
assert.ok(Math.abs(tb.min.y - 11) < 0.05 && Math.abs(tb.max.y - 241.33) < 0.05);

// Signed volume check on hollow tube (must equal 44 * 230.33 = 10134.52 mm³)
function signedVol(mesh: THREE.Mesh): number {
  const pos = mesh.geometry.attributes.position;
  const idx = mesh.geometry.index;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cr = new THREE.Vector3();
  const nTri = idx ? idx.count / 3 : pos.count / 3;
  let v = 0;
  for (let i = 0; i < nTri; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);
    cr.crossVectors(b, c);
    v += a.dot(cr) / 6;
  }
  return Math.abs(v);
}
const tubeVol = signedVol(tubeMesh);
console.log('Tube mesh signed volume mm³:', tubeVol.toFixed(2), '(expected 10134.52)');
assert.ok(Math.abs(tubeVol - 10134.52) < 5, `Hollow tube volume mismatch: ${tubeVol}`);

// 4. Verify base plate perforation actually cuts 12.4x12.4 hole + 4xØ3.4 holes
const basePlate = f1.qa73FrontGroup.getObjectByName('qa73_s1_base_plate') as THREE.Mesh;
assert.ok(basePlate, 'qa73_s1_base_plate must exist');
const bpVol = signedVol(basePlate);
const expectedBpVol = (32 * 30 - 12.4 * 12.4 - 4 * Math.PI * 1.7 * 1.7) * 4;
console.log('Base plate volume mm³:', bpVol.toFixed(2), `(expected ≈${expectedBpVol.toFixed(2)})`);
assert.ok(Math.abs(bpVol - expectedBpVol) < 35, `Base plate hole volume mismatch: ${bpVol}`);

// 5. Raycast check through exact bolt centers & tube center on base plate (world Y: 0..20)
const ray = new THREE.Raycaster();
ray.set(new THREE.Vector3(62, 30, 64), new THREE.Vector3(0, -1, 0));
const centerHit = ray.intersectObject(basePlate, false);
assert.equal(centerHit.length, 0, 'Center (62,64) of base plate must be OPEN (12.4x12.4 bore)');
for (const bx of [51, 73]) {
  for (const bz of [54, 74]) {
    ray.set(new THREE.Vector3(bx, 30, bz), new THREE.Vector3(0, -1, 0));
    const holeHit = ray.intersectObject(basePlate, false);
    assert.equal(holeHit.length, 0, `Floor bolt hole (${bx},${bz}) on base plate must be OPEN Ø3.4`);
  }
}
console.log('Base plate raycast check OK: 12.4×12.4 bore and 4×Ø3.4 holes open.');

// 6. Raycast check on collar cross holes (Y=20,34 & Y=218,232 at Z=64) along X
const botW = [
  f1.qa73FrontGroup.getObjectByName('qa73_s1_base_collar_w_right') as THREE.Mesh,
  f1.qa73FrontGroup.getObjectByName('qa73_s1_base_collar_w_left') as THREE.Mesh,
];
for (const py of [20, 34]) {
  for (const w of botW) {
    ray.set(new THREE.Vector3(40, py, 64), new THREE.Vector3(1, 0, 0));
    const h = ray.intersectObject(w, false);
    assert.equal(h.length, 0, `Bot collar wall ${w.name} hole Y=${py} Z=64 must be OPEN`);
  }
}
const topW = [
  f1.qa73FrontGroup.getObjectByName('qa73_s1_top_collar_w_right') as THREE.Mesh,
  f1.qa73FrontGroup.getObjectByName('qa73_s1_top_collar_w_left') as THREE.Mesh,
];
for (const py of [218, 232]) {
  for (const w of topW) {
    ray.set(new THREE.Vector3(40, py, 64), new THREE.Vector3(1, 0, 0));
    const h = ray.intersectObject(w, false);
    assert.equal(h.length, 0, `Top collar wall ${w.name} hole Y=${py} Z=64 must be OPEN`);
  }
}
console.log('Collar cross-hole raycast check OK: Y=20,34 & Y=218,232 open along X.');

// 7. Run full QA7.3 audit & print ALL honest results
const report = auditQa73FrontMount(v22.root, f1);
console.log('=== QA7.3 AUDIT REPORT ===');
console.log('Status:', report.status, '| clashes:', report.clashCount, '| missing:', report.missingCount);
console.log('Mass:', report.mass);
console.log('minFloorBoltEdgeMm:', report.minFloorBoltEdgeMm);
console.log('minFloorBoltWasherToCollarMm:', report.minFloorBoltWasherToCollarMm);
console.log('post3FootGapToBeamMm:', report.post3FootGapToBeamMm);
console.log('--- JOINTS ---');
for (const j of report.joints) {
  console.log(`  ${j.pair}: gap=${j.gapMm} mm | ${j.method} | ${j.detail}`);
}
console.log('--- CONFLICTS ---');
for (const c of report.conflicts) {
  console.log(`  [${c.severity}] ${c.id}: ${c.pair} | ${c.measuredMm} mm @ ${c.positionMm}`);
  console.log(`      ${c.note}`);
}
console.log('--- SWEEPS ---');
for (const s of report.sweeps) {
  console.log(`  ${s.mech} ${s.angleDeg}°: ${s.minGapMm} mm [${s.status}] (${s.closestPair})`);
}

// Verify genuine user-spec conflicts are honestly caught (NOT suppressed!)
assert.ok(report.conflicts.some((c) => c.id === 'FLOOR_BOLT_COLLAR'), 'Must detect FLOOR_BOLT_COLLAR clash');
assert.ok(report.conflicts.some((c) => c.id === 'BASE_V22_INTERFERE'), 'Must detect BASE_V22_INTERFERE clash');
assert.ok(report.conflicts.some((c) => c.id === 'POST3_FOOT_NO_BEAM'), 'Must detect missing beam under f1_u_post_3');

// 8. Check stowed bboxes via auditQa7Mounts (QA5 OFF & ON)
const qa7Rep = auditQa7Mounts(v22.root, f1);
console.log('=== STOWED BBOX (QA7.3 active) ===');
console.log('QA5 OFF:', qa7Rep.stowedBboxQa5Off);
console.log('QA5 ON :', qa7Rep.stowedBboxQa5On);
assert.ok(qa7Rep.stowedBboxQa5Off.widthX <= 295 && qa7Rep.stowedBboxQa5Off.heightY <= 500 && qa7Rep.stowedBboxQa5Off.depthZ <= 295);
assert.ok(qa7Rep.stowedBboxQa5On.widthX <= 295 && qa7Rep.stowedBboxQa5On.heightY <= 500 && qa7Rep.stowedBboxQa5On.depthZ <= 295);

// 9. Extra deep geometric check: check S3 slot bolts / shoulders / bridge / opp bearing world bboxes
console.log('=== KEY QA7.3 WORLD BBOXES ===');
for (const name of [
  'qa73_s1_base_plate',
  'qa73_s1_top_bridge_web',
  'qa73_s1_top_cap_plate',
  'qa73_s3_riser_body',
  'qa73_s3_shoulder_rear',
  'qa73_s3_shoulder_front',
  'qa73_s3_slot_bolt_rear',
  'qa73_s3_slot_bolt_front',
  'qa73_opp_post_clamp_in',
  'qa73_opp_main_beam',
  'qa73_opp_bearing_flange',
  'S1_bracket',
  'S1_ears',
  'S1_body',
  'S3_adjust_rail',
  'S3_bracket',
  'f1_s1_opp_bearing',
  'f1_u_post_3',
]) {
  const o = f1.robotGroup.getObjectByName(name) || v22.root.getObjectByName(name);
  if (!o) {
    console.log(`  MISSING: ${name}`);
    continue;
  }
  const b = new THREE.Box3().setFromObject(o);
  console.log(
    `  ${name}: X[${b.min.x.toFixed(2)},${b.max.x.toFixed(2)}] Y[${b.min.y.toFixed(2)},${b.max.y.toFixed(2)}] Z[${b.min.z.toFixed(2)},${b.max.z.toFixed(2)}]`
  );
}

console.log('QA7.3 FRONT MOUNT TEST COMPLETED.');
