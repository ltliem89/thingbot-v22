import assert from 'node:assert/strict';
import {
  DEFAULT_M4_DUAL_INPUTS,
  M4_DUAL_SPEC,
  checkContinuousString,
  checkM4DualLayout,
  checkM4DualSelfEngagement,
  computeM4DualMassDelta,
  computeM4DualPerformance,
  computeM4DualRatios,
  computeM4DualReport,
  enumerateParallelOneWayOptions,
  selectM4DualPath,
  simulateM4DualClimb,
  solveM4DualLayout,
} from '../src/domain/m4DualRatioGearbox';

// 1. Tỷ số đúng yêu cầu: duỗi 4:1, nâng 11:1, tang đảo chiều theo M4
const ratios = computeM4DualRatios();
assert.equal(ratios.A.ratio, 4, 'Nhánh duỗi phải đúng 4,000:1');
assert.equal(ratios.B.ratio, 11, 'Nhánh nâng phải đúng 11,000:1');
assert.equal(ratios.A.meshCount, ratios.B.meshCount, 'Hai nhánh cùng số cặp ăn khớp');
const duoi = selectM4DualPath('DUOI');
const nang = selectM4DualPath('NANG');
assert.equal(duoi.engagedPath, 'A');
assert.equal(nang.engagedPath, 'B');
assert.notEqual(duoi.sunSense, nang.sunSense, 'Đảo chiều M4 giữa hai pha');
assert.notEqual(duoi.drumSense, nang.drumSense, 'Tang phải đảo chiều giữa hai pha');
assert.equal(duoi.pawls, 'NHẤC (S5)');
assert.equal(nang.pawls, 'ĂN RĂNG');

// 2. Bố trí: khoảng cách tâm đúng, không va chạm, hành tinh không ăn khớp đồng thời
const layout = solveM4DualLayout();
for (const c of layout.centerDistances) {
  assert.ok(Math.abs(c.actual - c.target) < 0.01, `Khoảng cách tâm ${c.name}: ${c.actual} ≠ ${c.target}`);
}
assert.ok(layout.armAngleA < layout.armAngleB, 'Nhánh A nằm đầu −θ (chiều cần lắc khi DUỖI)');
assert.ok(layout.armSwingDeg > 30 && layout.armSwingDeg < 60, `Góc lắc hợp lý: ${layout.armSwingDeg}°`);
const clearances = checkM4DualLayout(layout);
for (const c of clearances) assert.ok(c.pass, `Khe ${c.id}: ${c.clearanceMm} < ${c.requiredMm}`);

// 3. Tự ép vào ăn khớp và cần lắc đủ lực chuyển số
const eng = checkM4DualSelfEngagement(layout);
assert.ok(eng.selfEngageA && eng.selfEngageB, 'Cần lắc phải tự ép vào A và B khi motor kéo tải');
assert.ok(eng.armSwingsReliably, 'Mô-men kéo cần lắc ≥ 1,5× cản');

// 4. Dây liên tục không chùng
const s = checkContinuousString();
assert.ok(s.pass, `r_L phải = 2·r_E (đang ${s.radiusRatio})`);

// 5. Mô-men/tốc độ: 11:1 đạt SF2, 4:1 một mình không đạt khi nâng
const perf = computeM4DualPerformance();
assert.ok(perf.extend.drivingLoad, 'Pha duỗi phải là motor kéo tải');
assert.ok(perf.extend.passSf, 'Duỗi đạt SF2');
assert.ok(perf.lift.passSf, `Nâng đạt SF2: ${perf.lift.motorTorqueWithSfNm} ≤ ${perf.lift.availableNetNm}`);
assert.ok(perf.lift.reserve >= 3, `Dự trữ nâng ≥ 3× (đang ${perf.lift.reserve})`);
assert.equal(perf.compareLiftAt4.passSf, false, 'Đối chứng: nâng bằng 4:1 không đạt SF2');
assert.ok(perf.toothChecks.every((c) => c.pass), 'Ứng suất răng trong giới hạn');
assert.ok(perf.ratchet.passDrop2mm, `Tụt cóc ${perf.ratchet.dropMm} ≤ 2 mm`);
assert.ok(perf.spool.pass, 'Rãnh tang một lớp đủ rộng');
const expectedLiftSpeed = (((90 / 11) * 2 * Math.PI) / 60) * 13.6 / 2;
assert.ok(Math.abs(perf.lift.speedMmS - expectedLiftSpeed) < 0.01, 'Tốc độ nâng = rpm/11 · 2π·r_L / 2');
const expectedHook = (((90 / 4) * 2 * Math.PI) / 60) * 6.8;
assert.ok(Math.abs(perf.extend.speedMmS - expectedHook) < 0.01, 'Tốc độ duỗi = rpm/4 · 2π·r_E');

// 6. Giữ lò xo trợ duỗi làm hỏng điều kiện kéo tải ở pha duỗi
const withSpring = computeM4DualPerformance({ ...DEFAULT_M4_DUAL_INPUTS, keepExtensionSpring: true });
assert.equal(withSpring.extend.drivingLoad, false, 'Lò xo 6,8 N làm tải kéo ngược → phải bỏ');

// 7. Chứng minh 2 ổ một chiều song song không làm được (0/16 tổ hợp)
const opts = enumerateParallelOneWayOptions();
assert.equal(opts.length, 16);
assert.equal(opts.filter((o) => o.meetsRequirement).length, 0, 'Không tổ hợp ổ một chiều nào cho duỗi 4 & nâng 11');
const sameDir = opts.find((o) => o.senseA === 1 && o.senseB === 1 && o.lockA === 1 && o.lockB === 1)!;
assert.equal(sameDir.windRatio, 4, 'Cùng chiều khóa: cuốn luôn theo nhánh nhanh (4)');
assert.equal(sameDir.payoutRatio, 11, 'Cùng chiều khóa: nhả luôn theo nhánh chậm (11)');

// 8. Mô phỏng lượt leo: đủ pha, đúng nhánh, về đủ hành trình
const frames = simulateM4DualClimb();
const last = frames[frames.length - 1];
assert.equal(last.phase, 'GIU');
assert.equal(last.robotRiseMm, DEFAULT_M4_DUAL_INPUTS.strokeMm);
assert.ok(frames.filter((f) => f.phase === 'DUOI' && f.engagedPath !== null).every((f) => f.engagedPath === 'A' && !f.pawlsEngaged));
assert.ok(frames.filter((f) => f.phase === 'NANG').every((f) => f.engagedPath === 'B' && f.pawlsEngaged));
assert.ok(frames.some((f) => f.phase === 'CHUYEN_SO' && f.engagedPath === null), 'Có vùng trung gian khi chuyển số');
assert.ok(Math.abs(last.drumAngleDeg) < 10, 'Tang quay về gần góc ban đầu (r_L = 2·r_E)');

// 9. Báo cáo tổng
const rep = computeM4DualReport();
assert.ok(rep.allPass, `Mọi kiểm tra QA10 phải đạt: ${rep.checks.filter((c) => !c.pass).map((c) => c.id).join(', ')}`);
const mass = computeM4DualMassDelta();
assert.ok(mass.netG > 0, 'Hộp hai tỷ số nặng hơn hộp 8:1 — phải ghi rõ');
assert.ok(rep.warnings.some((w) => w.includes('chậm')), 'Cảnh báo thời gian nâng phải có');
assert.equal(M4_DUAL_SPEC.ratchetTeeth, 18);

console.log('QA10 M4 hai tỷ số:', {
  ratioA: ratios.A.ratio,
  ratioB: ratios.B.ratio,
  armSwingDeg: layout.armSwingDeg,
  liftReserve: perf.lift.reserve,
  liftSec: perf.lift.timeSec,
  extendSec: perf.extend.timeSec,
  massNetG: mass.netG,
});
console.log('=== QA10 M4 DUAL-RATIO ASSERTIONS PASSED ===');
