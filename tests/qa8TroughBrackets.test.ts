import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { computeQa8StaticReactions, QA8_LOAD_SPEC } from '../src/domain/qa8TroughBrackets';
import { auditQa8TroughBrackets } from '../src/domain/qa8TroughAudit';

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

// 1. Equilibrium check (1.005 N @ CG 51.75, 317.17, -43.54, NOT equal split)
const rx = computeQa8StaticReactions();
const F = QA8_LOAD_SPEC.forceN;
const [cgX, , cgZ] = QA8_LOAD_SPEC.cgMm;
const checkEq = (vals: [number, number, number, number], label: string) => {
  const sumF = vals.reduce((s, v) => s + v, 0);
  const sumMx =
    vals[0] * rx.anchorsXZ.P1[0] +
    vals[1] * rx.anchorsXZ.P2[0] +
    vals[2] * rx.anchorsXZ.P3[0] +
    vals[3] * rx.anchorsXZ.P4[0];
  const sumMz =
    vals[0] * rx.anchorsXZ.P1[1] +
    vals[1] * rx.anchorsXZ.P2[1] +
    vals[2] * rx.anchorsXZ.P3[1] +
    vals[3] * rx.anchorsXZ.P4[1];
  assert.ok(Math.abs(sumF - F) < 0.01, `${label}: sumF=${sumF} vs ${F}`);
  assert.ok(Math.abs(sumMx - F * cgX) < 0.5, `${label}: sumMx=${sumMx} vs ${F * cgX}`);
  assert.ok(Math.abs(sumMz - F * cgZ) < 0.5, `${label}: sumMz=${sumMz} vs ${F * cgZ}`);
};
checkEq([rx.minNorm.r1N, rx.minNorm.r2N, rx.minNorm.r3N, rx.minNorm.r4N], 'min-norm');
assert.ok(
  Math.abs(rx.minNorm.r1N - rx.minNorm.r2N) > 0.05,
  'Reactions must NOT be equally divided!'
);
for (const c of rx.threeLegCases) {
  checkEq([c.r1N, c.r2N, c.r3N, c.r4N], c.caseLabel);
}

// 2. QA7.7 stays untouched by default
const v22 = buildV22MechanicalRobot();
v22.setF1HostMode(true);
v22.setQa76RailBridgeHoles(true);
const f1 = buildF1FullRobot('610', 'B');
f1.robotGroup.visible = true;
assert.equal(f1.qa7FrontMode, 'qa77');
assert.equal(f1.qa8Enabled, false);
assert.equal(f1.qa8TroughBracketsGroup.visible, false);

// 3. Enable QA8 + real drilled holes in chassis_rail_right, chassis_cross_mid, chassis_rail_left
v22.setQa8FrameBracketHoles(true);
f1.setQa8TroughBracketsEnabled(true);
assert.equal(f1.qa8Enabled, true);
assert.equal(f1.qa8TroughBracketsGroup.visible, true);

const report = auditQa8TroughBrackets(v22.root, f1);

// All 9 drilled/perforated raycasts must be OPEN
assert.equal(report.holeRaycasts.length, 9);
for (const h of report.holeRaycasts) {
  assert.equal(h.open, true, `Hole blocked: ${h.id} (${h.detail})`);
}
assert.equal(report.ballCorridorClear, true, 'QA8 must never intrude into 44mm ball corridor');

// All dynamic sweeps (9 balls, belt paddles, S1 0..82, S3 -40..+40, S4 0..90) must be clash-free
for (const s of report.sweeps) {
  assert.ok(
    s.minGapMm >= 0,
    `Sweep clash: ${s.mech}@${s.angleOrStep} = ${s.minGapMm}mm (${s.closestPair})`
  );
}

// Honest reporting: P2 at X=40.75, Z=-72 MUST remain CLASH (never hidden or marked PASS!)
const p2Chain = report.chains.find((c) => c.id === 'P2');
assert.ok(p2Chain && p2Chain.status === 'CLASH', 'P2 real clashes must be honestly reported');
assert.equal(report.status, 'CLASH', 'Overall status must stay CLASH while P2/wire clashes exist');

// 6 real-position 3D labels present (P1..P4, S4, S1)
const labelsGrp = f1.qa8TroughBracketsGroup.getObjectByName('qa8_labels_group');
assert.ok(labelsGrp && labelsGrp.children.length === 6, 'Expected 6 3D labels (P1-P4, S4, S1)');

// Mass & CG check
assert.ok(report.massAndCg.addedQa8TotalG > 50, 'QA8 total mass must include printed + tube + fasteners');
assert.ok(
  report.massAndCg.combinedTroughQa8G > report.massAndCg.troughAndBallsG,
  'Combined mass must exceed bare trough+9 balls'
);

// 4. Toggling QA8 off restores QA7.7 rail holes cleanly (Z=-81.66 closed, Z=58.5 still open)
v22.setQa8FrameBracketHoles(false);
f1.setQa8TroughBracketsEnabled(false);
v22.root.updateMatrixWorld(true);
const railL = v22.root.getObjectByName('chassis_rail_left') as THREE.Mesh;
const ray = new THREE.Raycaster();
ray.set(new THREE.Vector3(70, 50, 58.5), new THREE.Vector3(1, 0, 0));
assert.equal(ray.intersectObject(railL, false).length, 0, 'QA7.6/7.7 Z=58.5 hole must remain open');
ray.set(new THREE.Vector3(70, 50, -81.66), new THREE.Vector3(1, 0, 0));
assert.ok(ray.intersectObject(railL, false).length > 0, 'QA8 Z=-81.66 hole must restore closed when QA8 off');

console.log(
  `PASS QA8: status=${report.status} clashes=${report.clashCount} tight=${report.tightCount} holes=9/9 OPEN sweeps=OK added=+${report.massAndCg.addedQa8TotalG}g P1=${report.chains[0].status}(${report.chains[0].minClearanceMm}) P2=${report.chains[1].status} P3=${report.chains[2].status} P4=${report.chains[3].status}`
);
