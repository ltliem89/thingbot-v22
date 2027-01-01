import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { M4_DUAL_SPEC, solveM4DualLayout, tipR } from '../src/domain/m4DualRatioGearbox';

// Stub canvas cho Node
if (typeof (globalThis as any).document === 'undefined') {
  (globalThis as any).document = {
    createElement: (tag: string) =>
      tag === 'canvas' ? { width: 256, height: 256, getContext: () => new Proxy({}, { get: () => () => ({}), set: () => true }) } : {},
  };
}

const S = M4_DUAL_SPEC;
const G = S.gears;
const L = solveM4DualLayout();
const isVisible = (o: THREE.Object3D) => {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false;
  return true;
};

// 1. Mặc định: QA10 ẩn, tời 8:1 cũ hiện (giữ nguyên các bài kiểm cũ)
const f1 = buildF1FullRobot('610', 'B');
assert.equal(f1.m4DualGearbox.group.visible, false, 'QA10 ẩn mặc định');
assert.equal(f1.movingGroups.winchGearStage1Drive.visible, true);

// 2. Bật QA10: ẩn các chi tiết bị thay thế
f1.setM4DualVisible(true);
f1.robotGroup.updateMatrixWorld(true);
for (const n of ['f1_m4_top_bridge', 'f1_m4_mech_lock_bar', 'f1_m4_mid_shaft_5mm', 'f1_m4_drum_shaft_5mm', 'f1_s5_release_linkage', 'f1_m4_ratchet_18t']) {
  const o = f1.robotGroup.getObjectByName(n);
  assert.ok(o && !isVisible(o), `${n} phải ẩn khi bật QA10`);
}
assert.equal(f1.movingGroups.winchGearStage1Drive.visible, false);
assert.ok(isVisible(f1.m4DualGearbox.group));

// 3. Khối QA10 (vòng đỉnh răng, trục, rãnh, quét hành tinh & cần lắc) theo bố trí
type Solid = { name: string; c: [number, number]; r: number; x: [number, number] };
const solids: Solid[] = [
  { name: 'sun', c: L.O, r: tipR(G.sun), x: G.sun.layerX },
  { name: 'A1', c: L.A, r: tipR(G.a1), x: G.a1.layerX },
  { name: 'A2', c: L.A, r: tipR(G.a2), x: G.a2.layerX },
  { name: 'B1', c: L.B, r: tipR(G.b1), x: G.b1.layerX },
  { name: 'B2', c: L.B, r: tipR(G.b2), x: G.b2.layerX },
  { name: 'GDA', c: L.D, r: tipR(G.gDA), x: G.gDA.layerX },
  { name: 'GDB', c: L.D, r: tipR(G.gDB), x: G.gDB.layerX },
  { name: 'ratchet', c: L.D, r: 10, x: S.ratchetX },
  { name: 'spoolL', c: L.D, r: S.liftSpoolCoreR + S.liftFlangeExtraR, x: [S.liftSpoolX[0] - 1.5, S.liftSpoolX[1] + 1.5] },
  { name: 'spoolE', c: L.D, r: S.extendSpoolCoreR + S.extendFlangeExtraR, x: [S.extendSpoolX[0] - 1.5, S.extendSpoolX[1] + 1.5] },
];
for (let i = 0; i <= 20; i++) {
  const t = L.armAngleA + ((L.armAngleB - L.armAngleA) * i) / 20;
  const c: [number, number] = [L.O[0] + L.rSunPlanet * Math.cos(t), L.O[1] + L.rSunPlanet * Math.sin(t)];
  solids.push({ name: 'planet_sweep', c, r: tipR(G.planet), x: G.planet.layerX });
}
const gapTo = (v: THREE.Vector3) => {
  let best = { gap: 1e9, name: '' };
  for (const s of solids) {
    const dx = v.x < s.x[0] ? s.x[0] - v.x : v.x > s.x[1] ? v.x - s.x[1] : 0;
    const dr = Math.max(0, Math.hypot(v.y - s.c[0], v.z - s.c[1]) - s.r);
    const gap = dx > 0 && dr > 0 ? Math.hypot(dx, dr) : Math.max(dx, dr);
    if (gap < best.gap) best = { gap, name: s.name };
  }
  return best;
};

// 4. Dây điện (QA6) không chạm khối QA10 (≥ 1 mm)
let wireCount = 0;
f1.wiresGroup.traverse((o) => {
  if (!(o instanceof THREE.Mesh) || !/wire_/.test(o.name)) return;
  wireCount++;
  const pos = o.geometry.attributes.position;
  const v = new THREE.Vector3();
  let min = { gap: 1e9, name: '' };
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
    const g = gapTo(v);
    if (g.gap < min.gap) min = g;
  }
  assert.ok(min.gap >= 1, `${o.name} cách ${min.name} chỉ ${min.gap.toFixed(2)} mm`);
});
assert.ok(wireCount > 5, 'Có đủ dây để kiểm');

// 5. Liên kết S5 mới và thanh giằng nâng không chạm khối QA10
for (const n of ['qa10_s5_release_linkage_1', 'qa10_s5_release_linkage_2', 'qa10_s5_release_linkage_3', 'qa10_s5_release_linkage_4', 'qa10_m4_top_bridge_raised']) {
  const o = f1.robotGroup.getObjectByName(n) as THREE.Mesh;
  assert.ok(o, `Thiếu ${n}`);
  const pos = o.geometry.attributes.position;
  const v = new THREE.Vector3();
  let min = 1e9;
  for (let i = 0; i < pos.count; i++) min = Math.min(min, gapTo(v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld)).gap);
  assert.ok(min >= 0.5, `${n} cách khối QA10 ${min.toFixed(2)} mm`);
}

// 6. Hộp bao khối QA10 không cắt vào chi tiết hiện có, trừ chỗ lắp chủ đích (trục vào gối/ổ, tay S5)
const intended = /post_(left|right)_upper|input_shaft|M4_ext_shaft|M4_bearing|f1_m4_drum_bearing|f1_m4_input_bearing|S5_horn|wire_/;
const inDual = (o: THREE.Object3D) => {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p === f1.m4DualGearbox.group) return true;
  return false;
};
const dualBoxes: { n: string; b: THREE.Box3 }[] = [];
const other: { n: string; b: THREE.Box3 }[] = [];
f1.robotGroup.traverse((o) => {
  if (!(o instanceof THREE.Mesh) || !isVisible(o)) return;
  const b = new THREE.Box3().setFromObject(o);
  if (inDual(o)) dualBoxes.push({ n: o.name || o.parent?.name || '?', b });
  else if (!intended.test(o.name)) other.push({ n: o.name || '(không tên)', b });
});
const clashes: string[] = [];
for (const d of dualBoxes)
  for (const o of other) {
    const i = d.b.clone().intersect(o.b);
    if (i.isEmpty()) continue;
    const s = i.getSize(new THREE.Vector3());
    if (Math.min(s.x, s.y, s.z) > 0.3) clashes.push(`${d.n} ↔ ${o.n}`);
  }
assert.deepEqual(clashes, [], `Va chạm hộp bao: ${clashes.join(', ')}`);

f1.setM4DualVisible(false);
assert.equal(f1.movingGroups.winchGearStage1Drive.visible, true, 'Tắt QA10 trả lại tời cũ');
f1.dispose();
console.log(`QA10 trong toàn xe: ${wireCount} dây, ${dualBoxes.length} chi tiết QA10, 0 va chạm ngoài chỗ lắp chủ đích`);
console.log('=== QA10 M4 IN-ROBOT ASSERTIONS PASSED ===');
