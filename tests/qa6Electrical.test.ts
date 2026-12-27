import assert from 'node:assert/strict';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { auditQa6Electrical } from '../src/domain/f1CollisionAudit';
import {
  QA6_PARTS_CLASSIFICATION,
  QA6_SPEC,
  computeQa6BomReport,
  computeQa6HarnessMetrics,
  computeQa6HelicalDrumState,
} from '../src/domain/qa6Electrical';
import { QA5_SPEC } from '../src/domain/qa5ClimbPhysics';

// Minimal canvas stub for Node Three.js geometry builders (field.ts)
const stubCtx = {
  fillRect() {},
  beginPath() {},
  arc() {},
  fill() {},
  stroke() {},
  fillText() {},
  moveTo() {},
  lineTo() {},
  setTransform() {},
  clearRect() {},
  save() {},
  restore() {},
  translate() {},
  rotate() {},
  scale() {},
  measureText: () => ({ width: 10 }),
  createLinearGradient: () => ({ addColorStop() {} }),
};
(globalThis as unknown as { document: unknown }).document = {
  createElement: () => ({ width: 256, height: 256, getContext: () => stubCtx }),
};

console.log('=== QA6 ELECTRICAL & HARNESS TEST ===');

// 1. Helical drum & U-groove pulley geometry specs
assert.equal(QA6_SPEC.drumCenterR, QA5_SPEC.drumEffectiveRadiusMm, 'drumCenterR must match QA5 R_eff=12.6');
const keeperGap = Number((QA6_SPEC.hookKeeperBarR - QA6_SPEC.hookKeeperBarDiaMm / 2 - QA6_SPEC.hookSheaveFlangeR).toFixed(2));
assert.ok(keeperGap > 0 && keeperGap < QA6_SPEC.drumCableDiaMm, `keeper gap ${keeperGap} must trap Ø${QA6_SPEC.drumCableDiaMm} cable`);

for (const ext of [0, 130, 260]) {
  const ds = computeQa6HelicalDrumState(ext);
  assert.ok(ds.fitsInnerWidth, `10 turns × 1.32 must fit inner width 16mm at ext=${ext}`);
  assert.ok(ds.preservesDeadTurns, `deadTurnsRemaining=${ds.deadTurnsRemaining} must be >= 3 at ext=${ext}`);
  assert.ok(ds.flangeMarginMm > 0, `flange margin must be positive at ext=${ext}`);
  console.log(`Drum ext=${ext}mm: onDrum=${ds.turnsOnDrum}, dead=${ds.deadTurnsRemaining}, exitWorldX=${ds.exitWorldX}, margin=${ds.flangeMarginMm}mm`);
}

// 2. Wire harness W01..W08 metrics
const hB = computeQa6HarnessMetrics('B');
assert.equal(hB.routes.length, 8, 'must have exactly 8 routes W01..W08');
for (const r of hB.routes) {
  assert.ok(r.lengthMm > 0 && Number.isFinite(r.lengthMm), `${r.id} length finite`);
  assert.ok(r.massG > 0 && Number.isFinite(r.massG), `${r.id} mass finite`);
  assert.ok(r.clipCount > 0, `${r.id} must have C-clips`);
}
console.log(`Harness M4-B: totalLen=${hB.totalLengthMm}mm (power=${hB.powerLengthMm}, signal=${hB.signalLengthMm}), wireMass=${hB.totalWireMassG}g, clips=${hB.totalClipCount} (${hB.totalClipMassG}g), minPowerSigSep=${hB.minPowerSignalSepMm}mm (${hB.closestPowerSignalPair})`);

// 3. BOM delta & supply classification
const bom = computeQa6BomReport('B', 'sq30');
assert.ok(Number.isFinite(bom.qa6DryTotalG) && Number.isFinite(bom.qa6Loaded9TotalG));
assert.ok(QA6_PARTS_CLASSIFICATION.some((p) => p.supply === 'MUA'));
assert.ok(QA6_PARTS_CLASSIFICATION.some((p) => p.supply === 'IN'));
assert.ok(QA6_PARTS_CLASSIFICATION.some((p) => p.supply === 'GIA CÔNG'));
console.log(`BOM QA6 (M4-B, sq30): baseDry=${bom.baseQa5DryG}g -> dry=${bom.qa6DryTotalG}g (margin ${bom.marginDry2400G}g), +9=${bom.qa6Loaded9TotalG}g (margin ${bom.marginLoaded92400G}g), delta=${bom.qa6NetDeltaG}g`);

// 4. Real 3D mesh collision audit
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
const f1 = buildF1FullRobot('610', 'B', 'original');
const audit = auditQa6Electrical(v22.root, f1);

console.log(`Audit status: ${audit.status}, clashes=${audit.clashCount}, tight=${audit.tightCount}`);
console.log(`Stowed bbox (QA5 OFF): ${audit.stowedBboxQa5Off.widthX}x${audit.stowedBboxQa5Off.heightY}x${audit.stowedBboxQa5Off.depthZ} mm (within 295x500x295: ${audit.stowedBboxQa5Off.within295x500x295})`);
console.log(`Stowed bbox (QA5 ON):  ${audit.stowedBbox.widthX}x${audit.stowedBbox.heightY}x${audit.stowedBbox.depthZ} mm (within 295x500x295: ${audit.stowedBbox.within295x500x295})`);
console.log('Drum exit check:', audit.drumExitCheck);
console.log('M4 post findings:');
for (const f of audit.m4PostFindings) console.log(`  - ${f.pair}: ${f.minGapMm}mm [${f.severity}]`);
console.log('Electronics findings:');
for (const f of audit.electronicsFindings) console.log(`  - ${f.pair}: ${f.minGapMm}mm [${f.severity}]`);
console.log('Wire clearances:');
for (const w of audit.wireClearances) console.log(`  - ${w.id}: QA4=${w.minGapQa4Mm}mm (${w.qa4Blocker}) | QA5=${w.minGapQa5Mm}mm (${w.qa5Blocker}) [${w.severity}]`);

for (const f of audit.m4PostFindings) {
  assert.ok(f.minGapMm >= 0, `M4-B post clash remains: ${f.pair} = ${f.minGapMm}mm`);
}
assert.equal(audit.clashCount, 0, `expected 0 clashes on M4-B, got ${audit.clashCount}`);
assert.equal(audit.stowedBboxQa5Off.within295x500x295, true, 'QA5 OFF stowed bbox within 295x500x295');
assert.equal(audit.stowedBbox.within295x500x295, true, 'QA5 ON stowed bbox within 295x500x295');

// Also check M4-A post clearances
const f1A = buildF1FullRobot('610', 'A', 'original');
const auditA = auditQa6Electrical(v22.root, f1A);
for (const f of auditA.m4PostFindings) {
  assert.ok(f.minGapMm >= 0, `M4-A post clash remains: ${f.pair} = ${f.minGapMm}mm`);
}
assert.equal(auditA.clashCount, 0, `expected 0 clashes on M4-A, got ${auditA.clashCount}`);
console.log(`M4-A audit: status=${auditA.status}, clashes=${auditA.clashCount}, tight=${auditA.tightCount}`);
f1A.dispose();

// Verify essential mesh objects exist
assert.ok(f1.robotGroup.getObjectByName('qa6_pcb_86x62x14'), 'PCB mesh exists');
assert.ok(f1.robotGroup.getObjectByName('qa6_pcb_tray'), 'PCB tray mesh exists');
assert.ok(f1.robotGroup.getObjectByName('qa6_ubec_44x18x26'), 'UBEC mesh exists');
assert.ok(f1.robotGroup.getObjectByName('qa6_power_switch'), 'switch mesh exists');
assert.ok(f1.robotGroup.getObjectByName('qa6_ps2_receiver'), 'PS2 mesh exists');
assert.ok(f1.robotGroup.getObjectByName('qa5_hollow_drum_24'), 'helical drum mesh exists');
assert.ok(f1.robotGroup.getObjectByName('qa5_hook_pulley_r96'), 'U-groove sheave mesh exists');
assert.ok(f1.robotGroup.getObjectByName('qa5_hook_pulley_keeper'), 'keeper bar mesh exists');

// Verify wire visibility toggle works
f1.setQa6WireVisibility({ W01: false, W05: true });
assert.equal(f1.qa6RouteGroups.W01.visible, false);
assert.equal(f1.qa6RouteGroups.W05.visible, true);

assert.equal(audit.drumExitCheck.zeroDrumPenetration, true, 'zero drum core penetration');
assert.equal(audit.drumExitCheck.preservesDeadTurns, true, 'preserves 3 dead turns');
assert.equal(audit.drumExitCheck.fitsInnerWidth, true, 'fits 16mm inner drum width');

f1.dispose();
console.log('=== QA6 TEST PASSED ===');
