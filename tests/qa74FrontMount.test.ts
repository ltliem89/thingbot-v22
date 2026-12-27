import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { auditQa74FrontMount } from '../src/domain/qa74FrontAudit';
import { auditQa7Mounts } from '../src/domain/f1CollisionAudit';
import { computeQa74TubeStats } from '../src/domain/qa74FrontMount';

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

// 1. Tube OND16x1 exact stats
const stats = computeQa74TubeStats();
console.log('=== QA7.4 OND16x1 STATS ===');
console.log(stats);
assert.equal(stats.areaMm2, 47.12);
assert.equal(stats.iMm4, 1331.25);
assert.equal(stats.massG, 29.31);
assert.equal(stats.pureMomentTipDeflMm, 0.34);

// 2. 3-way mode toggle check (QA7.5 is now default, so activate QA7.4 explicitly)
f1.setQa7FrontMode('qa74');
assert.equal(f1.qa7FrontMode, 'qa74');
assert.equal(f1.qa74FrontGroup.visible, true);
assert.equal(f1.qa73FrontGroup.visible, false);
assert.equal(f1.qa7LoadPathGroups.S1.visible, false);
assert.equal(f1.qa7LoadPathGroups.S3.visible, false);

f1.setQa7FrontMode('qa72');
assert.equal(f1.qa7LoadPathGroups.S1.visible, true);
assert.equal(f1.qa74FrontGroup.visible, false);
f1.setQa7FrontMode('qa73');
assert.equal(f1.qa73FrontGroup.visible, true);
assert.equal(f1.qa74FrontGroup.visible, false);
f1.setQa7FrontMode('qa74');
assert.equal(f1.qa74FrontGroup.visible, true);

// 3. Tube hollow mesh volume & bounds check
const tubeMesh = f1.qa74FrontGroup.getObjectByName('qa74_s1_tube_ond16x1') as THREE.Mesh;
assert.ok(tubeMesh);
const tb = new THREE.Box3().setFromObject(tubeMesh);
console.log('=== TUBE BBOX ===', {
  min: tb.min.toArray().map((n) => Number(n.toFixed(2))),
  max: tb.max.toArray().map((n) => Number(n.toFixed(2))),
});
assert.ok(Math.abs(tb.min.x - 52) < 0.08 && Math.abs(tb.max.x - 68) < 0.08);
assert.ok(Math.abs(tb.min.z - 54) < 0.08 && Math.abs(tb.max.z - 70) < 0.08);
assert.ok(Math.abs(tb.min.y - 11) < 0.05 && Math.abs(tb.max.y - 241.33) < 0.05);

function signedVol(mesh: THREE.Mesh): number {
  const pos = mesh.geometry.attributes.position;
  const idx = mesh.geometry.index;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), cr = new THREE.Vector3();
  const nTri = idx ? idx.count / 3 : pos.count / 3;
  let v = 0;
  for (let i = 0; i < nTri; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
    cr.crossVectors(b, c);
    v += a.dot(cr) / 6;
  }
  return Math.abs(v);
}
const expectedTubeVol = Math.PI * (8 * 8 - 7 * 7) * 230.33; // 10854.04 mm³
const actualTubeVol = signedVol(tubeMesh);
console.log('Tube volume mm³:', actualTubeVol.toFixed(2), `(expected ${expectedTubeVol.toFixed(2)})`);
assert.ok(Math.abs(actualTubeVol - expectedTubeVol) < 120, `Tube volume mismatch: ${actualTubeVol}`);

// 4. Base plate Ø16.3 & 4×Ø3.4 hole raycasts
const basePlate = f1.qa74FrontGroup.getObjectByName('qa74_s1_base_plate') as THREE.Mesh;
assert.ok(basePlate);
const ray = new THREE.Raycaster();
ray.set(new THREE.Vector3(60, 30, 62), new THREE.Vector3(0, -1, 0));
assert.equal(ray.intersectObject(basePlate, false).length, 0, 'Base center Ø16.3 bore must be OPEN');
for (const bx of [48, 72]) {
  for (const bz of [49, 75]) {
    ray.set(new THREE.Vector3(bx, 30, bz), new THREE.Vector3(0, -1, 0));
    assert.equal(ray.intersectObject(basePlate, false).length, 0, `Floor bolt (${bx},${bz}) Ø3.4 hole must be OPEN`);
  }
}
console.log('Base plate raycast OK: Ø16.3 center + 4×Ø3.4 holes open.');

// 5. Both round female sockets cross-hole raycasts (Y=20,34 & Y=218,232 at Z=62 along X)
for (const [py, names] of [
  [20, ['qa74_s1_bot_socket_xp', 'qa74_s1_bot_socket_xm']],
  [34, ['qa74_s1_bot_socket_xp', 'qa74_s1_bot_socket_xm']],
  [218, ['qa74_s1_top_socket_xp', 'qa74_s1_top_socket_xm']],
  [232, ['qa74_s1_top_socket_xp', 'qa74_s1_top_socket_xm']],
] as [number, string[]][]) {
  for (const n of names) {
    const m = f1.qa74FrontGroup.getObjectByName(n) as THREE.Mesh;
    assert.ok(m, `Missing socket half ${n}`);
    ray.set(new THREE.Vector3(40, py, 62), new THREE.Vector3(1, 0, 0));
    const hits = ray.intersectObject(m, false);
    assert.equal(hits.length, 0, `Socket ${n} cross-hole at Y=${py} Z=62 must be OPEN along X`);
  }
}
console.log('Round socket cross-holes raycast OK: Y=20,34 & Y=218,232 open along X.');

// 6. Verify curved anti-crush sleeves stay strictly inside tube inner radius R=7.0
for (const n of ['qa74_s1_bot_sleeve_20', 'qa74_s1_bot_sleeve_34', 'qa74_s1_top_sleeve_218', 'qa74_s1_top_sleeve_232']) {
  const sm = f1.qa74FrontGroup.getObjectByName(n) as THREE.Mesh;
  assert.ok(sm, `Missing ${n}`);
  const pos = sm.geometry.attributes.position;
  let maxR = 0;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(sm.matrixWorld);
    const dr = Math.hypot(v.x - 60, v.z - 62);
    if (dr > maxR) maxR = dr;
  }
  assert.ok(maxR <= 7.01, `Sleeve ${n} exceeds tube inner R=7.0: maxR=${maxR}`);
}
console.log('Curved anti-crush sleeves OK: all vertices within tube inner R=7.00 mm.');

// 7. Full QA7.4 audit report
const rep = auditQa74FrontMount(v22.root, f1);
console.log('=== QA7.4 AUDIT REPORT ===');
console.log('Status:', rep.status, '| clashes:', rep.clashCount, '| missing:', rep.missingCount);
console.log('minFloorBoltWasherToCollarMm:', rep.minFloorBoltWasherToCollarMm, '(expected 3.04)');
console.log('minFloorBoltEdgeMm:', rep.minFloorBoltEdgeMm);
console.log('baseToV22X77GapMm:', rep.baseToV22X77GapMm, '(expected 1.00)');
console.log('funnelDiagGapsMm:', rep.funnelDiagGapsMm);
console.log('Mass:', rep.mass);
console.log('--- S3 BOLT EVAL ---');
for (const e of rep.s3BoltEvaluations) {
  console.log(`  Y=${e.yMm}: rail[${e.railBotEdgeMm}/${e.railTopEdgeMm}] brk[${e.brkBotEdgeMm}/${e.brkTopEdgeMm}] pass=${e.passesBoth} | ${e.verdict}`);
}
console.log('--- POST3 BRIDGE SURVEY (NO BRIDGE BUILT) ---');
console.log(rep.post3BridgeSurvey);
console.log('--- CONFLICTS ---');
for (const c of rep.conflicts) {
  console.log(`  [${c.severity}] ${c.id}: ${c.measuredMm} mm | ${c.pair}`);
  console.log(`      ${c.note}`);
}
console.log('--- SWEEPS ---');
for (const s of rep.sweeps) {
  console.log(`  ${s.mech} ${s.angleDeg}°: ${s.minGapMm} mm [${s.status}] (${s.closestPair})`);
}

assert.equal(rep.minFloorBoltWasherToCollarMm, 3.04);
assert.equal(rep.baseToV22X77GapMm, 1);
assert.equal(rep.s3BoltEvaluations.find((e) => e.yMm === 300.3)?.passesBoth, false);
assert.equal(rep.sweeps.filter((s) => s.status === 'CLASH').length, 0, 'S1/S3 sweeps must have 0 clashes');
assert.ok(rep.conflicts.some((c) => c.id === 'POST3_FOOT_NO_BEAM'));
// Confirm NO bridge mesh under post3 was added
assert.equal(f1.qa74FrontGroup.getObjectByName('qa74_post3_foot_bridge'), undefined);

// 8. Stowed bboxes check
const qa7Rep = auditQa7Mounts(v22.root, f1);
console.log('=== STOWED BBOX (QA7.4 active) ===');
console.log('QA5 OFF:', qa7Rep.stowedBboxQa5Off);
console.log('QA5 ON :', qa7Rep.stowedBboxQa5On);
assert.ok(qa7Rep.stowedBboxQa5Off.widthX <= 295 && qa7Rep.stowedBboxQa5Off.heightY <= 500 && qa7Rep.stowedBboxQa5Off.depthZ <= 295);
assert.ok(qa7Rep.stowedBboxQa5On.widthX <= 295 && qa7Rep.stowedBboxQa5On.heightY <= 500 && qa7Rep.stowedBboxQa5On.depthZ <= 295);

console.log('QA7.4 FRONT MOUNT TEST PASSED.');
