import assert from 'node:assert/strict';
import {
  DEFAULT_M4_DUAL_INPUTS,
  M4_DUAL_SPEC,
  checkContinuousString,
  checkM4DualLayout,
  checkM4DualSelfEngagement,
  computeM4EndStops,
  computeM4DualMassDelta,
  computeM4DualPerformance,
  computeM4DualRatios,
  computeM4DualReport,
  enumerateParallelOneWayOptions,
  selectM4DualPath,
  simulateM4DualClimb,
  solveM4DualLayout,
} from '../src/domain/m4DualRatioGearbox';

// 1. Tỷ số đúng yêu cầu chủ xe chốt: duỗi 1:1, nâng 8:1, tang đảo chiều theo M4
const ratios = computeM4DualRatios();
assert.equal(ratios.A.ratio, 1, 'Nhánh duỗi phải đúng 1,000:1');
assert.equal(ratios.B.ratio, 8, 'Nhánh nâng phải đúng 8,000:1');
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

// 5. Mô-men/tốc độ: 8:1 đạt SF2, tỷ số duỗi 1:1 dùng cho nâng thì không đạt
const perf = computeM4DualPerformance();
assert.ok(perf.extend.drivingLoad, 'Pha duỗi phải là motor kéo tải');
assert.ok(perf.extend.passSf, 'Duỗi đạt SF2');
assert.ok(perf.lift.passSf, `Nâng đạt SF2: ${perf.lift.motorTorqueWithSfNm} ≤ ${perf.lift.availableNetNm}`);
assert.ok(perf.lift.reserve >= 2.2, `Dự trữ nâng ≥ 2,2× (đang ${perf.lift.reserve})`);
assert.ok(perf.extend.reserve >= 2.0, `Dự trữ duỗi ≥ 2× (đang ${perf.extend.reserve})`);
assert.equal(perf.compareLiftAtExtendRatio.passSf, false, 'Đối chứng: nâng bằng 1:1 không đạt SF2');
assert.ok(perf.toothChecks.every((c) => c.pass), 'Ứng suất răng trong giới hạn');
assert.ok(perf.ratchet.passDrop2mm, `Tụt cóc ${perf.ratchet.dropMm} ≤ 2 mm`);
assert.ok(perf.spool.pass, 'Rãnh tang một lớp đủ rộng');
const expectedLiftSpeed = (((90 / 8) * 2 * Math.PI) / 60) * 13.6 / 2;
assert.ok(Math.abs(perf.lift.speedMmS - expectedLiftSpeed) < 0.01, 'Tốc độ nâng = rpm/8 · 2π·r_L / 2');
const expectedHook = (((90 / 1) * 2 * Math.PI) / 60) * 6.8;
assert.ok(Math.abs(perf.extend.speedMmS - expectedHook) < 0.01, 'Tốc độ duỗi = rpm/1 · 2π·r_E');
assert.ok(perf.cycleSec <= 25, `Cả lượt cơ cấu ≤ 25 s (đang ${perf.cycleSec})`);

// 6. Giữ lò xo trợ duỗi làm hỏng điều kiện kéo tải ở pha duỗi
const withSpring = computeM4DualPerformance({ ...DEFAULT_M4_DUAL_INPUTS, keepExtensionSpring: true });
assert.equal(withSpring.extend.drivingLoad, false, 'Lò xo 6,8 N làm tải kéo ngược → phải bỏ');

// 7. Chứng minh 2 ổ một chiều song song không làm được (0/16 tổ hợp)
const opts = enumerateParallelOneWayOptions();
assert.equal(opts.length, 16);
assert.equal(opts.filter((o) => o.meetsRequirement).length, 0, 'Không tổ hợp ổ một chiều nào cho duỗi 1 & nâng 8');
const sameDir = opts.find((o) => o.senseA === 1 && o.senseB === 1 && o.lockA === 1 && o.lockB === 1)!;
assert.equal(sameDir.windRatio, 1, 'Cùng chiều khóa: cuốn luôn theo nhánh nhanh (1)');
assert.equal(sameDir.payoutRatio, 8, 'Cùng chiều khóa: nhả luôn theo nhánh chậm (8)');
assert.equal(enumerateParallelOneWayOptions(4, 11).filter((o) => o.meetsRequirement).length, 0, 'Bản 4/11 cũng không làm được');

// 8. Mô phỏng lượt leo: đủ pha, đúng nhánh, về đủ hành trình
const frames = simulateM4DualClimb();
const last = frames[frames.length - 1];
assert.equal(last.phase, 'GIU');
assert.equal(last.robotRiseMm, DEFAULT_M4_DUAL_INPUTS.liftClearanceMm);
assert.ok(Math.abs(last.extensionMm - (DEFAULT_M4_DUAL_INPUTS.extendToBarMm - DEFAULT_M4_DUAL_INPUTS.hookSettleMm - DEFAULT_M4_DUAL_INPUTS.liftClearanceMm)) < 0.01, 'Cột co đúng bằng hạ móc + nâng xe');
assert.ok(frames.filter((f) => (f.phase === 'DUOI' || f.phase === 'DUOI_CHAM') && f.engagedPath !== null).every((f) => f.engagedPath === 'A' && !f.pawlsEngaged));
assert.ok(frames.some((f) => f.phase === 'DUOI_CHAM'), 'Có đoạn chạy chậm trước đỉnh');
assert.ok(frames.some((f) => f.phase === 'HA_MOC' && f.robotRiseMm === 0), 'Móc hạ tựa xà trước khi xe rời sàn');
assert.ok(frames.filter((f) => f.phase === 'NANG' || f.phase === 'HA_MOC').every((f) => f.engagedPath === 'B' && f.pawlsEngaged));
assert.ok(frames.some((f) => f.phase === 'CHUYEN_SO' && f.engagedPath === null), 'Có vùng trung gian khi chuyển số');

// 9. Báo cáo tổng
const rep = computeM4DualReport();
assert.ok(rep.allPass, `Mọi kiểm tra QA10 phải đạt: ${rep.checks.filter((c) => !c.pass).map((c) => c.id).join(', ')}`);
const mass = computeM4DualMassDelta();
assert.ok(mass.netG > 0, 'Hộp hai tỷ số nặng hơn hộp 8:1 — phải ghi rõ');
assert.ok(rep.warnings.some((w) => w.includes('sát SF2')), 'Cảnh báo dư lực duỗi mỏng phải có');
assert.ok(rep.warnings.some((w) => w.includes('CHỜ BTC')), 'Cảnh báo diode chờ BTC phải có');
assert.equal(M4_DUAL_SPEC.ratchetTeeth, 18);

// 10. Chặn hai đầu hành trình
const es = computeM4EndStops();
assert.equal(es.variants.length, 2);
const diode = es.variants.find((v) => v.variant === 'DIODE_NOI_TIEP')!;
const code = es.variants.find((v) => v.variant === 'CAM_BIEN_CODE')!;
assert.ok(diode.hardwareIndependentOfCode && !code.hardwareIndependentOfCode);
assert.ok(diode.rulesStatus.includes('CHỜ BTC'), 'Phương án diode phải ghi chờ BTC');
assert.ok(es.variants.every((v) => v.passOverrun), 'Trôi sau công tắc ≤ khe tới cữ cứng ở cả hai phương án');
assert.ok(code.overrunTopFullSpeedMm > diode.overrunTopFullSpeedMm, 'Phương án code trôi xa hơn phương án cắt cứng');
assert.ok(es.stallTopPass, `Kẹt đỉnh ${es.stallTopCableN} N ≤ mức thử neo`);
assert.equal(es.stallBottomPass, false, 'Kẹt đáy 8:1 vượt mức thử neo → công tắc đáy bắt buộc');

console.log('QA10 M4 hai tỷ số:', {
  ratioA: ratios.A.ratio,
  ratioB: ratios.B.ratio,
  armSwingDeg: layout.armSwingDeg,
  liftReserve: perf.lift.reserve,
  liftSec: perf.lift.timeSec,
  extendSec: perf.extend.timeSec,
  cycleSec: perf.cycleSec,
  massNetG: mass.netG,
});
console.log('=== QA10 M4 1/8 + CHẶN HAI ĐẦU: ASSERTIONS PASSED ===');
