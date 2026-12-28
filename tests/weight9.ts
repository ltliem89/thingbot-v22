/**
 * weight9.ts — INDEPENDENT WHOLE-ROBOT MASS AUDIT (F1-610, variant B, M4 gear config B, sq30)
 *
 * Chỉ đọc/không sửa src. Mục tiêu:
 *  - Ghép chuỗi QA5 -> QA6 -> QA7 -> QA7.7 (THAY cụm trước) -> QA9 (THAY QA8, KHÔNG cộng thêm QA8).
 *  - Tách rõ: khối lượng kế thừa trong QA5, phần thay thế, phần cộng thêm, phần trùng lặp nghi ngờ.
 *  - Tách rõ mật độ PETG: QA5 dùng 1.24 g/cm3 × fill 0.52 = 0.6448 g/cm3;
 *    QA7.7 / QA8 / QA9 dùng PETG đặc 1.27 g/cm3 (100%).
 *  - Tách rõ số liệu đo/tính từ mesh (volume ×密度) vs bảng ước lượng vs vít ước lượng.
 *  - KHÔNG gán PASS. In mọi khoản đóng góp, các kịch bản thay thế và CG khi có đủ dữ liệu.
 *
 * Chạy: bun tests/weight9.ts
 */
import * as THREE from 'three';
import { computeQa5BomAndDesign } from '../src/domain/qa5ClimbPhysics';
import { computeF1MassAndM4, DEFAULT_MASS_M4_INPUTS } from '../src/domain/f1MassAndWinch';
import { computeQa6BomReport, computeQa6HarnessMetrics, QA6_PARTS_CLASSIFICATION } from '../src/domain/qa6Electrical';
import { computeQa7MassSummary, QA7_MOUNT_TABLE } from '../src/domain/qa7Mounts';
import { QA77_MASS_DEFAULTS, computeQa77TubeStats } from '../src/domain/qa77FrontMount';
import { QA8_LOAD_SPEC } from '../src/domain/qa8TroughBrackets';
import { auditQa77FrontMount } from '../src/domain/qa77FrontAudit';
import { auditQa9FullRobot } from '../src/domain/qa9FullAudit';
import { auditQa8TroughBrackets } from '../src/domain/qa8TroughAudit';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';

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

const f1n = (n: number, d = 2) => Number(n.toFixed(d));
const f1s = (n: number, w = 8, d = 2) => n.toFixed(d).padStart(w);
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------------------
// 0. Dữ liệu gốc QA5 + QA6 + QA7 + QA7.7 (không dùng scene trước)
// ---------------------------------------------------------------------------
const baseF1 = computeF1MassAndM4({ ...DEFAULT_MASS_M4_INPUTS, ballCount: 9, m4GearConfig: 'B' });
const qa5 = computeQa5BomAndDesign('sq30');
const qa6 = computeQa6BomReport('B', 'sq30');
const qa6Harness = computeQa6HarnessMetrics('B');
const qa7 = computeQa7MassSummary();
const qa77Tube = computeQa77TubeStats();
const QA77 = QA77_MASS_DEFAULTS;
const QA8 = QA8_LOAD_SPEC;

const qa5BaseItem = (id: string) => baseF1.mass.items.find((i) => i.id === id)!;
const itemsById = Object.fromEntries(baseF1.mass.items.map((i) => [i.id, i]));

console.log('=== WEIGHT9 · KIỂM TOÁN KHỐI LƯỢNG TOÀN XE F1-610 B (M4-B, sq30) ===');
console.log('Đơn vị: g / mm. 9 bóng × 2.7 g =', f1n(9 * DEFAULT_MASS_M4_INPUTS.ballMassG, 1), 'g.');
console.log('Mật độ in QA5 (f1MassAndWinch): 1.24 × 0.52 =', f1n(1.24 * 0.52, 4), 'g/cm3 (hiệu dụng).');
console.log('Mật độ add-on QA7.7/QA8/QA9: PETG đặc 1.27 g/cm3 (100%), nhôm 2.70 g/cm3.');

// ---------------------------------------------------------------------------
// 1. QA5 + QA4 (nền F1 gốc + các Δ QA4/QA5)
// ---------------------------------------------------------------------------
console.log('\n--- 1. QA5 + QA4 (computeQa5BomAndDesign) ---');
console.log(
  `F1 gốc (computeF1MassAndM4, ballCount=9, M4-B): rỗng ${baseF1.mass.dryAfterG.toFixed(1)} g | +9 ${baseF1.mass.loadedAfterG.toFixed(1)} g` +
    ` | bóng ${baseF1.mass.ballsMassG.toFixed(1)} g | CG rỗng [${baseF1.mass.cogDryAfterMm.map((v) => v.toFixed(1)).join(', ')}]` +
    ` | CG +9 [${baseF1.mass.cogLoadedAfterMm.map((v) => v.toFixed(1)).join(', ')}]`
);
console.log('Nhóm vật tư F1 gốc (sau khi nâng cấp trong f1MassAndWinch):');
for (const g of baseF1.mass.groups) {
  console.log(`  ${g.group.padEnd(28)} ${f1s(g.massAfterG, 7, 1)} g  (trước ${g.massBeforeG.toFixed(1)})`);
}
console.log('BOM F1 gốc — từng dòng khối lượng (28 dòng, sau nâng cấp; rỗng, chưa gồm 9 bóng):');
for (const it of baseF1.mass.items) {
  const printed = it.isPrinted ? `in ${it.solidPrintVolCm3 ?? '?'} cm3` : 'mua/gia công';
  console.log(
    `  ${it.id.padEnd(26)} ${f1s(it.massAfterG, 6, 1)} g ±${String(it.tolG).padEnd(4)} [${it.source.padEnd(4)}] ${it.qty}× ${printed.padEnd(12)} cog[${it.cog.join(', ')}] ${it.name}`
  );
}
console.log('Các dòng QA5 đã nằm sẵn trong nền (dễ trùng với QA7/QA8/QA9):');
for (const id of [
  'mounts_tt_4',
  'mounts_servo_5',
  'u_trough_and_s1',
  'wiring_harness',
  'fasteners_misc',
  'chassis_deck_rear',
  'chassis_deck_front',
  'chassis_rails',
  'wheel_arches',
]) {
  const it = itemsById[id];
  if (!it) continue;
  console.log(
    `  ${id.padEnd(22)} ${f1s(it.massAfterG, 7, 1)} g  cog[${it.cog.join(', ')}]  tol±${it.tolG}  solidVol=${it.solidPrintVolCm3 ?? '-'} cm3  | ${it.note}`
  );
}
const qa5MountsOldG = itemsById.mounts_tt_4.massAfterG + itemsById.mounts_servo_5.massAfterG;
const qa5MountsVolCm3 = (itemsById.mounts_tt_4.solidPrintVolCm3 ?? 0) + (itemsById.mounts_servo_5.solidPrintVolCm3 ?? 0);
console.log(
  `  => Nền QA5 đã có 9 gá cũ: mounts_tt_4 ${itemsById.mounts_tt_4.massAfterG.toFixed(1)} + mounts_servo_5 ${itemsById.mounts_servo_5.massAfterG.toFixed(1)} = ${f1n(qa5MountsOldG, 1)} g (${f1n(qa5MountsVolCm3, 1)} cm3 @0.6448; nếu đặc 1.27 = ${f1n(qa5MountsVolCm3 * 1.27, 1)} g).`
);
console.log('Các khoản Δ QA4/QA5 (computeQa5BomAndDesign.deltaItems):');
for (const d of qa5.deltaItems) {
  console.log(`  ${d.id.padEnd(20)} ${f1s(d.massG, 7, 1)} g  cog[${d.cog.join(', ')}]  [${d.source}]  ${d.label}`);
}
console.log(
  `Tổng Δ QA4/QA5 = ${f1n(sum(qa5.deltaItems.map((d) => d.massG)), 1)} g  => QA5 rỗng ${qa5.qa5DryMassG.toFixed(1)} g | +9 ${qa5.qa5Loaded9MassG.toFixed(1)} g.`
);
console.log(`CG QA5: rỗng [${qa5.cogDryMm.join(', ')}] | +9 [${qa5.cogLoaded9Mm.join(', ')}]`);
console.log(
  `Bất định nền QA5 (chỉ cho F1 gốc, chưa gồm QA6/7/7.7/9): RSS ±${baseF1.mass.tolRssG.toFixed(1)} g; cộng tuyến tính ±${baseF1.mass.tolLinearG.toFixed(1)} g.`
);
console.log(
  `Kịch bản in của F1 gốc: hỗn hợp (tấm mỏng đặc) rỗng ${baseF1.mass.mixedScenarioDryG.toFixed(1)} / +9 ${(baseF1.mass.mixedScenarioDryG + baseF1.mass.ballsMassG).toFixed(1)} g;` +
    ` đặc 1.24 rỗng ${baseF1.mass.solidScenarioDryG.toFixed(1)} / +9 ${(baseF1.mass.solidScenarioDryG + baseF1.mass.ballsMassG).toFixed(1)} g.`
);
const printedVolSumCm3 = baseF1.mass.items.reduce((s, it) => s + (it.isPrinted && it.solidPrintVolCm3 ? it.solidPrintVolCm3 : 0), 0);
const solidPetg127DryG = baseF1.mass.solidScenarioDryG + (1.27 - 1.24) * printedVolSumCm3;
console.log(
  `  Nếu quy toàn bộ chi tiết in của F1 gốc về PETG đặc 1.27: rỗng ≈ ${solidPetg127DryG.toFixed(1)} g / +9 ≈ ${(solidPetg127DryG + baseF1.mass.ballsMassG).toFixed(1)} g` +
    ` (đã vượt 2400 g TRƯỚC khi cộng QA7/7.7/9!).`
);

// ---------------------------------------------------------------------------
// 2. QA6
// ---------------------------------------------------------------------------
console.log('\n--- 2. QA6 (computeQa6BomReport) ---');
const qa6AddedIds = ['qa6_pcb_tray', 'qa6_ubec_risers', 'qa6_sw_ps2_brkt', 'qa6_ps2_rx', 'qa5_hook_keeper', 'qa6_cable_anchor'];
for (const id of qa6AddedIds) {
  const p = QA6_PARTS_CLASSIFICATION.find((r) => r.id === id);
  if (p) console.log(`  cộng mới ${id.padEnd(20)} ${f1s(p.massG * p.qty, 6, 1)} g (${p.qty}×${p.massG})  [${p.supply}] ${p.name}`);
}
const qa6ClassSumG = f1n(
  sum(
    qa6AddedIds.map((id) => {
      const p = QA6_PARTS_CLASSIFICATION.find((r) => r.id === id);
      return p ? p.massG * p.qty : 0;
    })
  ),
  1
);
const qa6QtyGapG = f1n(qa6ClassSumG - qa6.qa6AddedPartsG, 1);
console.log(`  Tổng phần cộng mới QA6 theo field  ${f1s(qa6.qa6AddedPartsG, 6, 1)} g`);
console.log(
  `  LỆCH NỘI BỘ QA6: cộng theo qty×massG của bảng phân loại = ${qa6ClassSumG.toFixed(1)} g, nhiều hơn field ${qa6.qa6AddedPartsG.toFixed(1)} g đúng ${qa6QtyGapG.toFixed(1)} g` +
    ` (= 1 chân UBEC 3.2 + 1 ke L 4.4; code computeQa6BomReport chỉ cộng 1 lần mỗi món trong khi bảng ghi qty=2).`
);
const qa6RawDeltaWithQty = qa6AddedIds.reduce((s, id) => s + (QA6_PARTS_CLASSIFICATION.find((r) => r.id === id)?.massG ?? 0) * (QA6_PARTS_CLASSIFICATION.find((r) => r.id === id)?.qty ?? 0), 0) + qa6.qa6HarnessWireG + qa6.qa6ClipsG - qa6.qa6RemovedLegacyWireAndTrayG;
console.log(`    => Nếu tin bảng qty×massG, Δ QA6 thô = ${qa6RawDeltaWithQty.toFixed(2)} g (field ${qa6.qa6NetDeltaG.toFixed(1)} g); mọi kịch bản toàn xe phía dưới sẽ +${qa6QtyGapG.toFixed(1)} g.`);
console.log('  Dây QA6 (computeQa6HarnessMetrics, từng tuyến):');
for (const r of qa6Harness.routes) {
  console.log(`    ${r.id} ${r.kind.padEnd(6)} dài ${f1s(r.lengthMm, 7, 1)} mm  dây ${f1s(r.massG, 6, 2)} g  kẹp ${r.clipCount}×0.35=${r.clipMassG.toFixed(2)} g  | ${r.name}`);
}
console.log(`  Tổng dây ${qa6.qa6HarnessWireG.toFixed(2)} g + kẹp C ${qa6.qa6ClipsG.toFixed(2)} g (${qa6Harness.totalClipCount} kẹp).`);
console.log(`  Trừ phần cũ thay thế: -${qa6.qa6RemovedLegacyWireAndTrayG.toFixed(1)} g (khay đặc cũ 28.0 + bó dây bay cũ 18.0).`);
const qa6RawDelta = qa6.qa6AddedPartsG + qa6.qa6HarnessWireG + qa6.qa6ClipsG - qa6.qa6RemovedLegacyWireAndTrayG;
console.log(
  `  Δ QA6 thô = ${qa6.qa6AddedPartsG.toFixed(1)} + ${qa6.qa6HarnessWireG.toFixed(2)} + ${qa6.qa6ClipsG.toFixed(2)} - ${qa6.qa6RemovedLegacyWireAndTrayG.toFixed(1)} = ${qa6RawDelta.toFixed(2)} g` +
    ` (field qa6NetDeltaG làm tròn ${qa6.qa6NetDeltaG.toFixed(1)} g).`
);
console.log(
  `Tổng QA6: rỗng ${qa6.qa6DryTotalG.toFixed(1)} g (dư 2400: ${qa6.marginDry2400G.toFixed(1)}) | +9 ${qa6.qa6Loaded9TotalG.toFixed(1)} g (dư 2400: ${qa6.marginLoaded92400G.toFixed(1)}).`
);
console.log('  Lưu ý trùng/thiếu: QA6 trừ 18 g "bó dây bay cũ" nhưng nền QA5 vẫn giữ wiring_harness 52 g (không có dòng nào trừ 52 g); QA6 cộng 0.7 g vít neo dây; 0.9 g thanh chặn được gọi là phần cộng mới dù mã qa5_hook_keeper.');

// ---------------------------------------------------------------------------
// 3. QA7 (9 gá động cơ/servo)
// ---------------------------------------------------------------------------
console.log('\n--- 3. QA7 (computeQa7MassSummary) ---');
for (const r of qa7.rows) {
  console.log(`  ${r.id} ${r.actuatorType.padEnd(7)} +${r.addedBracketMassG.toFixed(1)} g | ${r.fasteners}`);
}
console.log(`  Tổng QA7 addedBracketMassG = +${qa7.totalAddedG.toFixed(1)} g (${qa7.rows.length} gá; ${qa7.totalPendingCount} mục [CHỜ ĐO]).`);
const m3Mentions = qa7.rows.reduce((s, r) => s + [...r.fasteners.matchAll(/(\d+)×M3(?![\d.])/g)].reduce((a, m) => a + Number(m[1]), 0), 0);
const m25Mentions = qa7.rows.reduce((s, r) => s + [...r.fasteners.matchAll(/(\d+)×M2\.5/g)].reduce((a, m) => a + Number(m[1]), 0), 0);
const s1s3OldG = QA7_MOUNT_TABLE.S1.addedBracketMassG + QA7_MOUNT_TABLE.S3.addedBracketMassG;
console.log(`  Kiểm chéo vít QA7: bảng liệt kê ${m3Mentions}×M3 + ${m25Mentions}×M2.5 (kèm long đen/đai ốc/đai ôm/chốt).`);
console.log(`  Nền QA5 fasteners_misc = ${itemsById.fasteners_misc.massAfterG.toFixed(1)} g ±${itemsById.fasteners_misc.tolG} g, ghi "~68 M3, 12 M2.5, 20 tán khóa, standoff, dây rút".`);
console.log('  => 79.0 g QA7 KHÔNG có bảng vật liệu/mật độ/vít riêng: nhiều khả năng là gá+trụ (chưa vít), còn vít đã nằm trong fasteners_misc 62 g của QA5 (số lượng ~68 M3 ≈ 72 mentions). Chưa đủ dữ liệu để khẳng định.');
console.log(
  `  => TRÙNG LỚN: nền QA5 đã có 9 gá cũ ${qa5MountsOldG.toFixed(1)} g (cùng M1–M4, S1–S5). Nếu QA7 THAY thế gá cũ: Δ thực = ${qa7.totalAddedG.toFixed(1)} - ${qa5MountsOldG.toFixed(1)} = ${f1n(qa7.totalAddedG - qa5MountsOldG, 1)} g (không phải +${qa7.totalAddedG.toFixed(1)}).` +
    ` Nếu cộng thêm (coi QA5 là placeholder/chưa gồm gá thực): +${qa7.totalAddedG.toFixed(1)} g.`
);
console.log(`  => Nếu 79.0 g là PETG đặc 1.27 (giả định): quy về 0.6448 còn ${f1n((qa7.totalAddedG / 1.27) * (1.24 * 0.52), 1)} g (Δ ${f1n((qa7.totalAddedG / 1.27) * (1.24 * 0.52) - qa7.totalAddedG, 1)} g).`);

// ---------------------------------------------------------------------------
// 4. QA7.7 (THAY cụm trước S1/S3, không cộng nguyên 78.7)
// ---------------------------------------------------------------------------
console.log('\n--- 4. QA7.7 cụm trước S1/S3 (THAY THẾ) ---');
const oldFrontG = QA77.qa72FrontOldG;
const qa77PrintedG = 40.9;
const qa77FastG = QA77.fastenersEstG;
const qa77TubeG = qa77Tube.massG;
const qa77TotalG = f1n(qa77TubeG + qa77PrintedG + qa77FastG, 1);
const qa77DeltaVsOldG = f1n(qa77TotalG - oldFrontG, 1);
console.log(`  Cụm cũ QA7.2 trong bảng QA7: S1 ${QA7_MOUNT_TABLE.S1.addedBracketMassG.toFixed(1)} + S3 ${QA7_MOUNT_TABLE.S3.addedBracketMassG.toFixed(1)} = ${f1n(s1s3OldG, 1)} g (khớp QA77_MASS_DEFAULTS.qa72FrontOldG=${oldFrontG.toFixed(1)}).`);
console.log(`  QA7.7 mới: ống nhôm QM-Ø10 10×8×1 L=230.33 ${qa77TubeG.toFixed(2)} g (mesh/giải tích 2.70)`);
console.log(`             in PETG đặc 1.27 từ thể tích mesh qa77Role='printed' ${qa77PrintedG.toFixed(1)} g (tương đương ${f1n(qa77PrintedG / 1.27, 2)} cm3)`);
console.log(`             vít/đai ốc/ống lót ước lượng ${qa77FastG.toFixed(1)} g (không itemized khối lượng từng vít)`);
console.log(`             Tổng QA7.7 = ${qa77TotalG.toFixed(1)} g.`);
console.log(`  Δ thay thế = ${qa77TotalG.toFixed(1)} - ${oldFrontG.toFixed(1)} = +${qa77DeltaVsOldG.toFixed(1)} g (field deltaVsQa72G=${QA77.qa72FrontOldG && (qa77TotalG - oldFrontG).toFixed(1)}; deltaVsQa76G=${f1n(qa77TotalG - QA77.qa76FrontPrevG, 1)} so với QA7.6 93.4 g).`);
console.log(`  KHÔNG cộng nguyên ${qa77TotalG.toFixed(1)} g: ${oldFrontG.toFixed(1)} g cụm cũ đã nằm trong QA7 79.0 g.`);
console.log(`  Nếu quy phần in 40.9 g về mật độ hiệu dụng QA5 0.6448: ${f1n((qa77PrintedG / 1.27) * (1.24 * 0.52), 2)} g (Δ ${f1n((qa77PrintedG / 1.27) * (1.24 * 0.52) - qa77PrintedG, 1)} g).`);

// ---------------------------------------------------------------------------
// 5. Dựng scene: audit QA7.7, QA9, QA8 để lấy số thật
// ---------------------------------------------------------------------------
const v22 = buildV22MechanicalRobot();
v22.setF1HostMode(true);
v22.setQa76RailBridgeHoles(true);
const f1 = buildF1FullRobot('610', 'B');
f1.robotGroup.visible = true;
v22.root.updateMatrixWorld(true);
f1.robotGroup.updateMatrixWorld(true);

const rep77 = auditQa77FrontMount(v22.root, f1);
const rep9 = auditQa9FullRobot(v22, f1);

// Thể tích mesh QA9 (tách in PETG vs ống nhôm) để đối chiếu massSummary
function meshAbsVolWorld(mesh: THREE.Mesh): number {
  const g = mesh.geometry;
  const pos = g.attributes.position;
  if (!pos) return 0;
  const idx = g.index;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const cr = new THREE.Vector3();
  const n = idx ? idx.count / 3 : pos.count / 3;
  let v6 = 0;
  for (let i = 0; i < n; i++) {
    const i0 = idx ? idx.getX(i * 3) : i * 3;
    const i1 = idx ? idx.getX(i * 3 + 1) : i * 3 + 1;
    const i2 = idx ? idx.getX(i * 3 + 2) : i * 3 + 2;
    a.fromBufferAttribute(pos, i0).applyMatrix4(mesh.matrixWorld);
    b.fromBufferAttribute(pos, i1).applyMatrix4(mesh.matrixWorld);
    c.fromBufferAttribute(pos, i2).applyMatrix4(mesh.matrixWorld);
    cr.crossVectors(b, c);
    v6 += a.dot(cr);
  }
  return Math.abs(v6) / 6;
}
const q9PrintedVolByBracket: Record<string, number> = {};
let q9PrintedVol = 0;
let q9TubeVol = 0;
f1.qa9Group.traverse((o) => {
  if (!(o instanceof THREE.Mesh)) return;
  const role = o.userData.qa9Role as string | undefined;
  const br = (o.userData.qa9Bracket as string | undefined) ?? 'M3';
  if (role === 'printed') {
    const v = meshAbsVolWorld(o);
    q9PrintedVol += v;
    q9PrintedVolByBracket[br] = (q9PrintedVolByBracket[br] ?? 0) + v;
  } else if (role === 'tube') {
    q9TubeVol += meshAbsVolWorld(o);
  }
});
const petgGcm3 = QA8.petgDensityGcm3;
const pBracketVol = ['P1', 'P2', 'P3', 'P4'].reduce((s, k) => s + (q9PrintedVolByBracket[k] ?? 0), 0);
const m3BracketVol = q9PrintedVol - pBracketVol;
const q9PPrintedG = f1n((pBracketVol / 1000) * petgGcm3, 2);
const q9M3PrintedG = f1n((m3BracketVol / 1000) * petgGcm3, 2);
const q9PrintedTotalG = f1n((q9PrintedVol / 1000) * petgGcm3, 2);
const q9TubeG = f1n((q9TubeVol / 1000) * QA8.aluDensityGcm3, 2);

console.log('\n--- 5. QA7.7 audit xác nhận & QA9 (THAY QA8, KHÔNG cộng thêm QA8) ---');
console.log(
  `  auditQa77FrontMount: tube ${rep77.mass.tubeQm10G} + printed ${rep77.mass.printedPartsEstG} + fast ${rep77.mass.fastenersEstG} = ${rep77.mass.totalQa77G} g; Δ vs cũ +${rep77.mass.deltaVsQa72G} g.`
);
console.log(
  `  QA9 brackets: P1 ${rep9.brackets[0].massG} | P2 ${rep9.brackets[1].massG} | P3 ${rep9.brackets[2].massG} | P4 ${rep9.brackets[3].massG} | tổng P1–P4 = ${f1n(sum(rep9.brackets.map((b) => b.massG)), 2)} g`
);
console.log(
  `    Trong đó P1–P4 in PETG (mesh, 1.27): ${q9PPrintedG.toFixed(2)} g + ống nhôm P2: ${q9TubeG.toFixed(2)} g = ${(q9PPrintedG + q9TubeG).toFixed(2)} g (khớp bracketsAndP2TubeG=${rep9.massSummary.bracketsAndP2TubeG} g) | vít P1–P4: ${rep9.massSummary.bracketsFastenersG} g.`
);
console.log(
  `  QA9 M3 front brackets + cross braces (PETG 1.27 từ mesh): ${q9M3PrintedG.toFixed(2)} g` +
    ` (gồm cross brace ${rep9.m3CrossBraceMassG} g; khớp massSummary.m3BracketsAndBracesG=${rep9.massSummary.m3BracketsAndBracesG} g).`
);
console.log(`  QA9 M3 fasteners ước lượng: ${rep9.massSummary.m3FastenersG} g (8×M3 mặt trước + 4×M3 kẹp rail + đai ốc hãm).`);
console.log(`  Khoét lỗ thoi sàn đáy (bớt khối lượng, PETG 1.27): -${rep9.massSummary.deckDiamondSavedG} g (${rep9.deckReport.holesApplied} lỗ; bỏ 1 lỗ front-left vì vướng đế QA7.7).`);
console.log(`  => Tổng PETG đặc 1.27 của QA9 (P1–P4 in ${q9PPrintedG.toFixed(2)} + M3/giằng ${q9M3PrintedG.toFixed(2)}) = ${q9PrintedTotalG.toFixed(2)} g; tổng nhôm P2 = ${q9TubeG.toFixed(2)} g; vít = ${f1n(rep9.massSummary.bracketsFastenersG + rep9.massSummary.m3FastenersG, 2)} g.`);
console.log(
  `  Δ QA9 so với QA7.7 (massSummary.netDeltaVsQa77G) = +${rep9.massSummary.netDeltaVsQa77G} g =` +
    ` ${rep9.massSummary.bracketsAndP2TubeG} (in+ống P) + ${rep9.massSummary.bracketsFastenersG} (vít P) + ${rep9.massSummary.m3BracketsAndBracesG} (M3+giằng) + ${rep9.massSummary.m3FastenersG} (vít M3) - ${rep9.massSummary.deckDiamondSavedG} (sàn).`
);
console.log(
  `  QA9 local trough+brackets: troughAndBalls ${rep9.massSummary.troughAndBallsG} + P in/ống ${rep9.massSummary.bracketsAndP2TubeG} + vít P ${rep9.massSummary.bracketsFastenersG} = ${rep9.massSummary.loadedTroughAndQa9G} g; CG cục bộ [${rep9.massSummary.combinedCgMm.join(', ')}] ứng với ${f1n(rep9.massSummary.troughAndBallsG + rep9.massSummary.bracketsAndP2TubeG, 2)} g (máng+9 bóng+P in/ống, KHÔNG gồm vít P).`
);

// QA8 standalone (chỉ để chứng minh KHÔNG cộng thêm khi đã có QA9)
v22.setQa8FrameBracketHoles(true);
f1.setQa8TroughBracketsEnabled(true);
const rep8 = auditQa8TroughBrackets(v22.root, f1);
console.log(
  `  QA8 standalone (bị QA9 thay thế, KHÔNG cộng): added ${rep8.massAndCg.addedQa8TotalG} g = in ${rep8.massAndCg.addedPrintedG} + ống P2 cũ(dài) ${rep8.massAndCg.addedTubeG} + vít ${rep8.massAndCg.addedFastenersG};` +
    ` combined trough+QA8 ${rep8.massAndCg.combinedTroughQa8G} g; CG cục bộ [${rep8.massAndCg.combinedTroughQa8CgMm.join(', ')}].`
);
console.log(
  `    Nếu cộng nhầm cả QA8 ${rep8.massAndCg.addedQa8TotalG} g và QA9 ${rep9.massSummary.netDeltaVsQa77G} g => trùng ${rep8.massAndCg.addedQa8TotalG} g (cùng P1–P4/vít, P2 chỉ khác vị trí/chiều dài ống).`
);

// ---------------------------------------------------------------------------
// 6. Máng U mới + 9 bóng: thay thế hay cộng thêm?
// ---------------------------------------------------------------------------
console.log('\n--- 6. Máng U mới QA8 + 9 bóng: xử lý chồng lấn ---');
const troughOnlyG = QA8.troughOnlyMassG;
const balls9G = QA8.balls9MassG;
const troughAndBallsG = QA8.troughAndBallsMassG;
const oldUTroughLineG = itemsById.u_trough_and_s1.massAfterG;
const oldPostsG = 21.2; // QA8 audit note: "CHƯA tính 3 trụ gốc (21.20 g)"
const oldTroughS1ShareG = f1n(oldUTroughLineG - oldPostsG, 1);
const troughSwapDeltaG = f1n(troughOnlyG - oldTroughS1ShareG, 1);
console.log(`  QA8_LOAD_SPEC: troughOnly ${troughOnlyG.toFixed(1)} g + 9 bóng ${balls9G.toFixed(1)} g (9×2.7) = ${troughAndBallsG.toFixed(1)} g; CG base [${QA8.cgMm.join(', ')}].`);
console.log(`  Nền QA5 đã có: u_trough_and_s1 = ${oldUTroughLineG.toFixed(1)} g (máng U cũ + 3 chân cột + máng xả S1, in @0.6448) và 9 bóng ${balls9G.toFixed(1)} g chỉ nằm trong tổng +9.`);
console.log(`  Note QA8: 102.5 g KHÔNG gồm 3 trụ gốc ${oldPostsG.toFixed(1)} g => phần máng cũ + máng xả S1 ước ${oldTroughS1ShareG.toFixed(1)} g, được thay bằng máng mới ${troughOnlyG.toFixed(1)} g.`);
console.log(`  => Δ thay máng (chọn): ${troughOnlyG.toFixed(1)} - ${oldTroughS1ShareG.toFixed(1)} = +${troughSwapDeltaG.toFixed(1)} g. Bóng 9 quả giữ nguyên ${balls9G.toFixed(1)} g (chỉ có trong tổng +9, rỗng = 0).`);
console.log(`  Các cách hiểu khác: (a) cộng thêm thuần túy giữ cả máng cũ: +${troughOnlyG.toFixed(1)} g; (b) máng mới thay toàn bộ dòng cũ 85.1 g (kể cả trụ + máng xả): ${f1n(troughOnlyG - oldUTroughLineG, 1)} g; (c) cộng thẳng 102.5 g vào tổng +9: trùng 9 bóng ${balls9G.toFixed(1)} g và trùng máng cũ.`);

// ---------------------------------------------------------------------------
// 7. Tổng hợp toàn xe
// ---------------------------------------------------------------------------
const qa5Dry = qa5.qa5DryMassG;
const qa5Loaded = qa5.qa5Loaded9MassG;
const qa6Dry = qa6.qa6DryTotalG;
const qa6Loaded = qa6.qa6Loaded9TotalG;
const qa6DeltaEffDry = f1n(qa6Dry - qa5Dry, 2);
const qa6DeltaEffLoaded = f1n(qa6Loaded - qa5Loaded, 2);

const subtotalDry = f1n(qa6Dry + qa7.totalAddedG + qa77DeltaVsOldG + rep9.massSummary.netDeltaVsQa77G, 1);
const subtotalLoaded = f1n(qa6Loaded + qa7.totalAddedG + qa77DeltaVsOldG + rep9.massSummary.netDeltaVsQa77G, 1);

const buildScenario = (name: string, qa7ReplaceMounts: boolean, troughDelta: number, note: string) => {
  const mountTerm = qa7ReplaceMounts ? qa7.totalAddedG - qa5MountsOldG : qa7.totalAddedG;
  const dry = f1n(qa6Dry + mountTerm + qa77DeltaVsOldG + rep9.massSummary.netDeltaVsQa77G + troughDelta, 1);
  const loaded = f1n(dry + balls9G, 1);
  return { name, mountTerm: f1n(mountTerm, 1), troughDelta: f1n(troughDelta, 1), dry, loaded, mDry: f1n(2400 - dry, 1), mLoaded: f1n(2400 - loaded, 1), note };
};

const scenarios = [
  buildScenario('A. Chuỗi theo báo cáo (QA7 cộng 79.0) + thay máng (+14.3)', false, troughSwapDeltaG, 'mốc chính nếu tin QA7 là phần thêm và máng mới chỉ thay phần máng cũ'),
  buildScenario('B. Chuỗi theo báo cáo + cộng thêm máng (+78.2)', false, troughOnlyG, 'giữ nguyên dòng u_trough_and_s1 cũ, cộng máng mới'),
  buildScenario('C. Sửa trùng gá QA7 (thay 99.4→79.0 = -20.4) + thay máng (+14.3)', true, troughSwapDeltaG, 'tránh đếm đôi 9 gá cũ trong QA5'),
  buildScenario('D. Sửa trùng gá QA7 + cộng thêm máng (+78.2)', true, troughOnlyG, 'kịch bản thận trọng nhất về trùng gá nhưng vẫn cộng máng'),
  buildScenario('E. Sửa trùng gá QA7 + máng thay toàn bộ dòng cũ (-6.9)', true, f1n(troughOnlyG - oldUTroughLineG, 1), 'cận dưới lạc quan nếu máng mới thay cả trụ+máng xả'),
];
const naiveLoadedAdd1025 = f1n(qa6Loaded + qa7.totalAddedG + qa77DeltaVsOldG + rep9.massSummary.netDeltaVsQa77G + troughAndBallsG, 1);

console.log('\n--- 7. TỔNG KHỐI LƯỢNG TOÀN XE (g) ---');
console.log('  Bước                                                          rỗng       +9 bóng');
const row = (label: string, dry: number, loaded: number) =>
  console.log(`  ${label.padEnd(60)} ${f1s(dry, 8, 1)}   ${f1s(loaded, 8, 1)}`);
row('QA5 (QA4+QA5, gồm 9 gá cũ + máng cũ + 9 bóng trong +9)', qa5Dry, qa5Loaded);
row(`  + Δ QA6 (thực ${qa6DeltaEffLoaded.toFixed(2)} g; field ${qa6.qa6NetDeltaG.toFixed(1)})`, qa6DeltaEffDry, qa6DeltaEffLoaded);
row('  = QA6', qa6Dry, qa6Loaded);
row(`  + QA7 9 gá (addedBracketMassG, CỘNG THÊM)`, qa6Dry + qa7.totalAddedG, qa6Loaded + qa7.totalAddedG);
row(`  + QA7.7 thay cụm trước (${qa77TotalG.toFixed(1)} - ${oldFrontG.toFixed(1)} = +${qa77DeltaVsOldG.toFixed(1)})`, qa6Dry + qa7.totalAddedG + qa77DeltaVsOldG, qa6Loaded + qa7.totalAddedG + qa77DeltaVsOldG);
row(`  + QA9 thay QA8 (netDeltaVsQa77G = +${rep9.massSummary.netDeltaVsQa77G}; KHÔNG cộng QA8)`, subtotalDry, subtotalLoaded);
row(`  + thay máng U (${troughOnlyG.toFixed(1)} - ${oldTroughS1ShareG.toFixed(1)} = +${troughSwapDeltaG.toFixed(1)}; bóng đã có)`, subtotalDry + troughSwapDeltaG, subtotalLoaded + troughSwapDeltaG);
console.log(`  (Nếu cộng thẳng troughAndBalls 102.5 g vào +9 sẽ ra ${naiveLoadedAdd1025.toFixed(1)} g — SAI vì trùng 24.3 g bóng và trùng máng cũ.)`);

console.log('\n  Kịch bản tổng hợp:');
for (const s of scenarios) {
  console.log(
    `  ${s.name}\n     rỗng ${s.dry.toFixed(1)} g (dư 2400: ${s.mDry >= 0 ? '+' : ''}${s.mDry.toFixed(1)}) | +9 ${s.loaded.toFixed(1)} g (dư 2400: ${s.mLoaded >= 0 ? '+' : ''}${s.mLoaded.toFixed(1)})  [${s.note}]`
  );
}
console.log(
  `  [Nhạy QA6 qty] Nếu cộng đủ ${qa6QtyGapG.toFixed(1)} g chênh giữa bảng phân loại (qty=2) và field qa6AddedPartsG, mỗi kịch bản tăng đúng ${qa6QtyGapG.toFixed(1)} g:` +
    ` A +9 = ${(scenarios[0].loaded + qa6QtyGapG).toFixed(1)} g (dư ${(scenarios[0].mLoaded - qa6QtyGapG).toFixed(1)}); C +9 = ${(scenarios[2].loaded + qa6QtyGapG).toFixed(1)} g (dư ${(scenarios[2].mLoaded - qa6QtyGapG).toFixed(1)});` +
    ` D +9 = ${(scenarios[3].loaded + qa6QtyGapG).toFixed(1)} g.`
);

// ---------------------------------------------------------------------------
// 8. Bất định thay thế: PETG, trùng gá, máng, vít
// ---------------------------------------------------------------------------
const effQA5 = 1.24 * 0.52;
const qa77PrintedEff = f1n((qa77PrintedG / 1.27) * effQA5, 2);
const q9PrintedEff = f1n((q9PrintedTotalG / 1.27) * effQA5, 2);
const troughEff = f1n((troughOnlyG / 1.27) * effQA5, 2);
const qa7Eff = f1n((qa7.totalAddedG / 1.27) * effQA5, 2);
const densityDelta779 = f1n(qa77PrintedEff + q9PrintedEff - qa77PrintedG - q9PrintedTotalG, 1);
const densityDelta779Trough = f1n(densityDelta779 + troughEff - troughOnlyG, 1);
const densityDeltaAll = f1n(densityDelta779Trough + qa7Eff - qa7.totalAddedG, 1);
const scenA = scenarios[0];
const scenC = scenarios[2];
console.log('\n--- 8. BẤT ĐỊNH / KỊCH BẢN THAY THẾ ---');
console.log(`  [PETG] Add-on đang tính 1.27 đặc; QA5 nền tính 0.6448. Nếu quy add-on về 0.6448 (giả định toàn bộ là PETG đặc):`);
console.log(`    QA7.7 in: ${qa77PrintedG.toFixed(2)} -> ${qa77PrintedEff.toFixed(2)} g (Δ ${f1n(qa77PrintedEff - qa77PrintedG, 2)} g)`);
console.log(`    QA9 in (P in + M3/giằng): ${q9PrintedTotalG.toFixed(2)} -> ${q9PrintedEff.toFixed(2)} g (Δ ${f1n(q9PrintedEff - q9PrintedTotalG, 2)} g)`);
console.log(`    Máng U mới: ${troughOnlyG.toFixed(1)} -> ${troughEff.toFixed(2)} g (Δ ${f1n(troughEff - troughOnlyG, 2)} g)`);
console.log(`    QA7 79.0 (chỉ nếu là PETG đặc): ${qa7.totalAddedG.toFixed(1)} -> ${qa7Eff.toFixed(2)} g (Δ ${f1n(qa7Eff - qa7.totalAddedG, 2)} g)`);
console.log(`    Cộng Δ PETG cho QA7.7+QA9 = ${densityDelta779} g; thêm máng = ${densityDelta779Trough} g; thêm cả QA7 = ${densityDeltaAll} g.`);
console.log(
  `    Áp vào kịch bản A (+9): ${scenA.loaded.toFixed(1)} -> ${(scenA.loaded + densityDelta779).toFixed(1)} g (chỉ 7.7+9) / ${(scenA.loaded + densityDelta779Trough).toFixed(1)} g (có máng);` +
    ` kịch bản C (+9): ${scenC.loaded.toFixed(1)} -> ${(scenC.loaded + densityDelta779).toFixed(1)} / ${(scenC.loaded + densityDelta779Trough).toFixed(1)} g.`
);
console.log(
  `  [PETG nền] F1 gốc đặc 1.24: rỗng ${baseF1.mass.solidScenarioDryG.toFixed(1)} / +9 ${(baseF1.mass.solidScenarioDryG + baseF1.mass.ballsMassG).toFixed(1)} g;` +
    ` đặc 1.27: rỗng ≈${solidPetg127DryG.toFixed(1)} / +9 ≈${(solidPetg127DryG + baseF1.mass.ballsMassG).toFixed(1)} g. Tức kết luận <2400 g phụ thuộc hoàn toàn vào giả định 52% fill của QA5.`
);
console.log(`  [Trùng gá QA7] Cộng thêm 79.0 vs thay 9 gá cũ 99.4: chênh ${f1n(qa5MountsOldG, 1)} g (C thấp hơn A đúng ${f1n(qa5MountsOldG, 1)} g).`);
console.log(`  [Trùng máng] Δ thay máng chọn +${troughSwapDeltaG.toFixed(1)} g; khoảng hợp lý -${f1n(oldUTroughLineG - troughOnlyG, 1)} g (thay cả dòng cũ) đến +${troughOnlyG.toFixed(1)} g (cộng thêm thuần).`);
console.log(`  [Vít] Đã tính: QA5 fasteners_misc ${itemsById.fasteners_misc.massAfterG.toFixed(1)} g (ước lượng, giành cho ~68 M3) + QA7.7 ${qa77FastG.toFixed(1)} g (ước lượng) + QA9 ${f1n(rep9.massSummary.bracketsFastenersG + rep9.massSummary.m3FastenersG, 1)} g (ước lượng) + QA6 vít neo 0.7 g. QA7 không cộng vít riêng (giả định đã trong 62 g). Nếu thực tế cần thêm vít inox ngoài 62 g => tăng chưa định lượng (không có khối lượng/chuẩn vít từng con); nếu QA7 79.0 đã gồm vít thì trùng một phần 62 g.`);
console.log(`  [Dung sai] Chỉ F1 gốc có tol: RSS ±${baseF1.mass.tolRssG.toFixed(1)} g, cộng tuyến ±${baseF1.mass.tolLinearG.toFixed(1)} g. QA6/QA7/QA7.7/QA9 không công bố tol riêng; bảng QA7 chỉ 1 chữ số thập phân và nhiều mục [CHỜ ĐO]. Không đủ cơ sở tính RSS toàn xe.`);

// ---------------------------------------------------------------------------
// 9. CG: chỉ in khi dữ liệu cho phép; toàn xe chỉ là minh họa có điều kiện
// ---------------------------------------------------------------------------
console.log('\n--- 9. CG (mm) ---');
console.log(`  QA5 nền: rỗng [${qa5.cogDryMm.join(', ')}] | +9 [${qa5.cogLoaded9Mm.join(', ')}] (từ mô hình QA5).`);
console.log(`  QA8 cục bộ (máng+9 bóng+pát in/ống P1–P4, KHÔNG gồm vít): [${rep8.massAndCg.combinedTroughQa8CgMm.join(', ')}] cho ${rep8.massAndCg.combinedTroughQa8G} g.`);
console.log(`  QA9 cục bộ (máng+9 bóng + P in/ống P2; KHÔNG gồm vít P, M3/giằng, vít M3, sàn khoét): [${rep9.massSummary.combinedCgMm.join(', ')}] cho ${f1n(troughAndBallsG + rep9.massSummary.bracketsAndP2TubeG, 2)} g.`);
console.log('  CG toàn xe: KHÔNG đủ cơ sở tính chuẩn vì thiếu CG của QA6 (dây/kẹp/khay/PS2...), QA7 79 g, QA7.7 in/vít, QA9 vít/M3/giằng và phần sàn khoét.');
// Minh họa có điều kiện: thay cụm máng+9 bóng cũ bằng cụm QA9 cục bộ; mọi phần tử chưa có CG neo tại CG QA5 +9.
{
  const oldBallsCog: [number, number, number] = [22, 306, 76]; // f1MassAndWinch weightedCog
  const oldTroughCog: [number, number, number] = itemsById.u_trough_and_s1.cog;
  const cg0 = qa5.cogLoaded9Mm;
  const m0 = qa5Loaded;
  const q9LocalM = f1n(troughAndBallsG + rep9.massSummary.bracketsAndP2TubeG, 2);
  const q9Cg = rep9.massSummary.combinedCgMm;
  const residualA = f1n(scenA.loaded - (m0 - oldTroughS1ShareG - balls9G + q9LocalM), 2);
  const residualC = f1n(scenarios[2].loaded - (m0 - oldTroughS1ShareG - balls9G + q9LocalM), 2);
  const cgIllustrative = (residualMass: number): [number, number, number] => {
    let m = 0;
    let mx = 0;
    let my = 0;
    let mz = 0;
    const add = (dm: number, c: readonly number[]) => {
      m += dm;
      mx += dm * c[0];
      my += dm * c[1];
      mz += dm * c[2];
    };
    add(m0, cg0);
    add(-oldTroughS1ShareG, oldTroughCog);
    add(-balls9G, oldBallsCog);
    add(q9LocalM, q9Cg);
    add(residualMass, cg0);
    return [f1n(mx / m, 2), f1n(my / m, 2), f1n(mz / m, 2)];
  };
  console.log(`  Minh họa +9 (kịch bản A, ${scenA.loaded.toFixed(1)} g): thay ${oldTroughS1ShareG.toFixed(1)} g máng cũ + ${balls9G.toFixed(1)} g bóng cũ bằng ${q9LocalM.toFixed(2)} g cụm QA9 cục bộ; ${residualA.toFixed(2)} g còn lại (QA6+QA7+QA7.7+phần QA9 khác) neo tại CG QA5 +9 => CG ≈ [${cgIllustrative(residualA).join(', ')}].`);
  console.log(`  Minh họa +9 (kịch bản C, ${scenarios[2].loaded.toFixed(1)} g): tương tự, ${residualC.toFixed(2)} g còn lại neo tại CG QA5 +9 => CG ≈ [${cgIllustrative(residualC).join(', ')}].`);
  console.log('  Đây chỉ là độ nhạy thô, KHÔNG phải CG thiết kế; thiếu CG thật của các khối lượng còn lại có thể lệch vài mm đến vài chục mm.');
}

// ---------------------------------------------------------------------------
// 10. Kết luận trung thực
// ---------------------------------------------------------------------------
console.log('\n--- 10. KẾT LUẬN ---');
console.log('  - Khối lượng toàn xe KHÔNG PHẢI một số duy nhất đáng tin tuyệt đối; phụ thuộc 4 quyết định: (1) QA7 cộng thêm hay thay 9 gá cũ, (2) máng mới thay hay cộng thêm, (3) mật độ in PETG đặc 1.27 hay hiệu dụng 0.6448, (4) vít/trụ đã nằm trong 62 g fasteners_misc hay chưa.');
console.log(`  - Nếu giữ đúng chuỗi báo cáo hiện có (A): rỗng ${scenA.dry.toFixed(1)} g / +9 ${scenA.loaded.toFixed(1)} g -> VƯỢT 2400 g ở cả hai (${scenA.mDry.toFixed(1)} / ${scenA.mLoaded.toFixed(1)} g).`);
console.log(`  - Nếu sửa đếm trùng 9 gá cũ (C): rỗng ${scenC.dry.toFixed(1)} g / +9 ${scenC.loaded.toFixed(1)} g -> dưới 2400 g (dư +${scenC.mDry.toFixed(1)} / +${scenC.mLoaded.toFixed(1)} g), nhưng nếu cộng thêm máng (D) thì +9 ${scenarios[3].loaded.toFixed(1)} g lại vượt; nếu quy add-on về 0.6448 thì giảm mạnh ${densityDelta779Trough} g.`);
console.log('  - Khối lượng "chính xác theo mesh + mật độ giả định": QA7.7 in 40.9 g @1.27; QA9 in ≈' + q9PrintedTotalG.toFixed(2) + ' g @1.27 (P1–P4 ' + q9PPrintedG.toFixed(2) + ' + M3/giằng ' + q9M3PrintedG.toFixed(2) + '); ống QM-Ø10 17.58 g @2.70; ống P2 QA9 ≈' + q9TubeG.toFixed(2) + ' g @2.70; sàn khoét -4.9 g @1.27.');
console.log('  - Phần ƯỚC LƯỢNG/CHƯA CHỐT: QA7 79.0 g (không rõ mật độ/gồm vít gì), QA5 nền 2098.3 g (nhiều EST/CALC, tol RSS 42.2 / linear 203.1), QA6 khay/PS2/dây (EST) và lệch nội bộ qty×massG ' + qa6QtyGapG.toFixed(1) + ' g, vít QA7.7 20.2 g & QA9 26.6 g (ước lượng không itemized), máng 78.2 g (không rõ gồm gì ngoài PETG), 21.2 g trụ gốc (chỉ là note).');
console.log('  - Không có PASS nào được gán; các mục trên cần cân thực tế và chốt bản vẽ/material trước khi tin 2400 g.');
