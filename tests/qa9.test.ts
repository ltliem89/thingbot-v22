import fs from 'node:fs';
import * as THREE from 'three';
import { buildV22MechanicalRobot } from '../src/scene/buildV22Mechanical';
import { buildF1FullRobot } from '../src/scene/buildF1FullRobot';
import { auditQa9FullRobot } from '../src/domain/qa9FullAudit';

// Canvas/DOM stub cho sprite nhãn 3D khi chạy headless bằng bun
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

let failures = 0;
const check = (cond: boolean, msg: string) => {
  if (!cond) {
    failures++;
    console.error('  FAIL:', msg);
  }
};
const r2 = (v: number) => Math.round(v * 100) / 100;

const v22 = buildV22MechanicalRobot();
v22.setF1HostMode(true);
v22.setQa76RailBridgeHoles(true);
const f1 = buildF1FullRobot('610', 'B');
f1.robotGroup.visible = true;

// 0. Tích hợp mặc định: builder bật QA9 theo prompt ("In QA9 enabled state only...")
check(f1.qa9Enabled === true, 'builder QA9 phải mặc định BẬT');
check(f1.qa9Group.visible === true, 'qa9Group phải hiển thị khi bật');
f1.setQa9Enabled(false);
check(f1.qa9Enabled === false && f1.qa9Group.visible === false, 'setQa9Enabled(false) phải ẩn qa9Group');
check(f1.qa9WireOverridesGroup.visible === false, 'dây W01b/W05b dẫn lại phải ẩn khi QA9 tắt');
const origW01b = f1.robotGroup.getObjectByName('wire_W01b_sw_to_ubec');
check(Boolean(origW01b) && origW01b!.visible === true, 'dây W01b gốc phải hiện khi QA9 tắt');
f1.setQa9Enabled(true);
check(f1.qa9Group.visible === true && f1.qa9WireOverridesGroup.visible === true, 'bật QA9 phải hiện nhóm + dây dẫn lại');

// 1. Chạy audit thật trên cảnh sống (QA9 bật, cutout dầm/sàn thật)
const report = auditQa9FullRobot(v22, f1);

console.log('STATUS', report.status, 'clash', report.clashCount, 'tight', report.tightCount, 'vibration', report.vibrationStatus);
console.log('HOLES', report.holeRaycasts.map((h) => `${h.open ? 'OK' : 'BLOCKED'}:${h.id}`).join(' | '));
console.log('BALL_CORRIDOR', report.ballCorridorClear);
for (const b of report.brackets) {
  console.log(
    'BRACKET', b.id, b.status, 'min', b.minClearanceMm, 'belt', b.beltGapMm, 'ear', b.earHolesOpen,
    'fastened', b.saddleBottomFastened, 'mass', b.massG, '|', b.closestObstacle
  );
}
for (const m of report.m3Brackets) {
  console.log('M3', m.id, m.status, 'min', m.minClearanceMm, 'holes', m.holesOpen, 'flange', m.flangeSizeMm, '|', m.closestObstacle);
}
for (const s of report.sweeps) {
  console.log('SWEEP', s.group, s.step, s.status, s.minGapMm, '|', s.closestPair);
}
console.log('FINDINGS', report.findings.length);
for (const f of report.findings) {
  console.log('  ', f.severity, f.scope, f.measuredMm, '|', f.pair, '|', f.note);
}
console.log(
  'MASS',
  JSON.stringify({
    ...report.massSummary,
    m3CrossBraceG: report.m3CrossBraceMassG,
    m3FastenersG: report.m3FastenersG,
  })
);
console.log(
  'DECK',
  JSON.stringify({
    ...report.deckReport,
    holes: report.deckReport.holes.map((h) => `${h.id}:${h.sideMm}:${h.areaRoundedMm2}:${h.savedMassG}`),
  })
);
for (const l of report.loadCases) {
  console.log(
    'LOAD', l.label, 'force', l.forceVertN, l.forceLatXN, l.forceLatZN,
    'R=', l.r1N, l.r2N, l.r3N, l.r4N, 'sumR', r2(l.r1N + l.r2N + l.r3N + l.r4N),
    'lift', l.hasLiftOff, 'max', l.maxAbsReactionN
  );
}
console.log('WIRE', report.wireRerouteNote);
console.log('P2', report.p2CorridorNote);
console.log('MISSING_DATA', report.missingData.length);
for (const m of report.missingData) console.log('  -', m);

// 2. Assertions số liệu thật
check(report.status !== 'CLASH', `status không được CLASH (đang ${report.status})`);
check(report.clashCount === 0, `clashCount phải = 0 (đang ${report.clashCount})`);
check(report.vibrationStatus === 'CHUA_DUYET_RUNG', 'rung động phải luôn là CHUA_DUYET_RUNG');
check(report.findings.every((f) => f.severity === 'TIGHT'), 'không còn phát hiện CLASH nào');
check(report.findings.every((f) => f.measuredMm > 0), 'mọi phát hiện TIGHT phải có khe hở dương thực');
check(report.findings.length === report.tightCount, 'tightCount phải khớp số phát hiện TIGHT');
check(
  report.findings.some((f) => f.pair.includes('qa9_p1_saddle') && f.measuredMm >= 0.45),
  'phải báo trung thực khe P1 saddle ↔ đai 0.5 mm (giới hạn thiết kế)'
);

// Lỗ thật
check(report.holeRaycasts.length === 14, `phải có 14 raycast lỗ (đang ${report.holeRaycasts.length})`);
check(report.holeRaycasts.every((h) => h.open), 'tất cả 14 lỗ raycast phải mở thật');
for (const must of [
  'P1_railR_2xØ3.4', 'P2_crossRear_2xØ3.4', 'P2_QM10_antirot', 'P3_railL_2xØ3.4', 'P4_railL_QA76_2xØ3.4',
  'P1_ear_2xØ2.4_M2', 'P2_ear_2xØ2.4_M2', 'P3_ear_2xØ2.4_M2', 'P4_ear_2xØ2.4_M2',
  'DECK_diamonds_7', 'M3_UR_flange_2xØ3.4', 'M3_UL_flange_2xØ3.4', 'M3_LR_flange_2xØ3.4', 'M3_LL_flange_2xØ3.4',
]) {
  check(report.holeRaycasts.some((h) => h.id === must), `thiếu raycast lỗ ${must}`);
}
check(report.ballCorridorClear === true, 'lòng bóng 44 mm phải sạch');

// P1–P4
check(report.brackets.length === 4, 'phải có đủ 4 pát P1–P4');
const brById = Object.fromEntries(report.brackets.map((b) => [b.id, b]));
for (const id of ['P1', 'P2', 'P3', 'P4'] as const) {
  const b = brById[id];
  check(Boolean(b), `thiếu pát ${id}`);
  check(b.status !== 'CLASH', `${id} không được CLASH`);
  check(b.earHolesOpen === true, `${id}: 2 lỗ tai Ø2.4 phải thông thật`);
  check(b.saddleBottomFastened === true, `${id}: tai phải bắt đáy yên`);
  check(b.minClearanceMm > 0, `${id}: khe hở nhỏ nhất phải dương (${b.minClearanceMm})`);
  check(b.massG > 0, `${id}: khối lượng phải > 0`);
}
check(brById.P1.status === 'TIGHT' && brById.P1.beltGapMm !== null && brById.P1.beltGapMm! >= 0.45, 'P1: khe đai ≥ 0.45 mm');
check(brById.P1.earHolesOpen === true, 'P1 tai dưới đáy 2×Ø2.4 phải mở');
for (const id of ['P2', 'P3', 'P4'] as const) {
  check(brById[id].status === 'CLEAR', `${id} phải CLEAR (đang ${brById[id].status}, min ${brById[id].minClearanceMm})`);
  check(brById[id].minClearanceMm >= 1.0, `${id}: khe hở nhỏ nhất phải ≥ 1.0 mm (đang ${brById[id].minClearanceMm})`);
}

// M3
check(report.m3Brackets.length === 4, 'phải có đủ 4 pát M3');
for (const m of report.m3Brackets) {
  check(m.status === 'CLEAR', `${m.id} phải CLEAR (đang ${m.status})`);
  check(m.holesOpen === true, `${m.id}: 2 lỗ Ø3.4 phải thông thật`);
  check(m.minClearanceMm >= 1.0, `${m.id}: khe hở phải ≥ 1.0 mm (đang ${m.minClearanceMm})`);
}

// Quét động
const sweepGroups = new Set(report.sweeps.map((s) => s.group));
for (const g of ['TROUGH_9', 'M3_ELEV_3', 'DISCHARGE_SINGLE', 'CLIMB_HOOK', 'BELT_PADDLES', 'S1', 'S3', 'S4'] as const) {
  check(sweepGroups.has(g), `thiếu nhóm quét ${g}`);
}
check(report.sweeps.every((s) => s.status === 'OK'), 'mọi bước quét bóng/cơ cấu phải OK');
check(report.sweeps.every((s) => s.minGapMm >= 1.0), 'mọi khe quét động phải ≥ 1.0 mm');
const s1Sweeps = report.sweeps.filter((s) => s.group === 'S1');
check(s1Sweeps.length === 4, 'S1 phải quét 4 góc 0/30/60/82°');

// Cân bằng khối lượng & tải
const ms = report.massSummary;
check(Math.abs(ms.loadedTroughAndQa9G - (ms.troughAndBallsG + ms.bracketsAndP2TubeG + ms.bracketsFastenersG)) < 0.02, 'khối lượng mang QA9 cộng đúng');
check(
  Math.abs(
    ms.netDeltaVsQa77G -
      (ms.bracketsAndP2TubeG + ms.bracketsFastenersG + ms.m3BracketsAndBracesG + ms.m3FastenersG - ms.deckDiamondSavedG)
  ) < 0.02,
  'tăng ròng so QA7.7 cộng đúng'
);
check(ms.netDeltaVsQa77G > 50, 'tăng khối lượng ròng phải > 50 g');
check(ms.combinedCgMm.every((v) => Number.isFinite(v)), 'CG phải hữu hạn');
check(report.loadCases.length === 4, 'phải có 4 tổ hợp tải');
for (const lc of report.loadCases) {
  const sumR = lc.r1N + lc.r2N + lc.r3N + lc.r4N;
  check(Math.abs(sumR - lc.forceVertN) < 0.02, `${lc.label}: ΣR=${sumR.toFixed(3)} phải = lực đứng ${lc.forceVertN.toFixed(3)} N`);
  check(Math.abs(lc.maxAbsReactionN - Math.max(Math.abs(lc.r1N), Math.abs(lc.r2N), Math.abs(lc.r3N), Math.abs(lc.r4N))) < 0.002, `${lc.label}: maxAbsReactionN đúng`);
  check(lc.hasLiftOff === lc.r1N < 0 || lc.hasLiftOff === Math.min(lc.r1N, lc.r2N, lc.r3N, lc.r4N) < 0, `${lc.label}: cờ bong gối đúng theo R âm`);
}
check(report.loadCases[0].hasLiftOff === false, '1g tĩnh không được bong gối');
check(report.loadCases[3].forceVertN > report.loadCases[0].forceVertN * 2.9, '3g đứng phải gấp ~3 lần 1g');
check(report.loadCases.every((l) => Math.abs(l.forceVertN - (ms.loadedTroughAndQa9G / 1000) * 9.80665 * (l.label.startsWith('3g') ? 3 : 1)) < 0.01), 'lực đứng khớp khối lượng thật × g × hệ số tải');

// Sàn thoi thật
const deck = report.deckReport;
check(deck.holesApplied === 7, `sàn thoi phải khoét thật 7 lỗ (đang ${deck.holesApplied})`);
check(deck.holesSkippedFrontLeft === 1, 'front-left phải giữ đặc 100% cho S1/S3');
check(deck.holes.length === 7, 'danh sách lỗ thoi phải đủ 7');
check(deck.xRibPreserved === true, 'gân X sàn phải còn nguyên');
check(deck.totalRemovedVolMm3 > 3000 && deck.totalSavedMassG > 4, 'thể tích/khối lượng tiết kiệm sàn thoi phải thực');
check(deck.rearVolAfterMm3 < deck.rearVolBeforeMm3 && deck.frontRVolAfterMm3 < deck.frontRVolBeforeMm3, 'rear/frontR giảm thể tích sau khoét');
check(deck.frontLVolAfterMm3 === deck.frontLVolBeforeMm3, 'frontL không đổi thể tích');
check(deck.minEdgeToEdgeRibMm >= 5 && deck.minBorderMarginMm >= 8, 'gân/mép sàn thoi đủ dày');

// Dây dẫn lại
const wireM = report.wireRerouteNote.match(/W01b → P3: \+([\d.]+) mm · W05b → P4: \+([\d.]+) mm/);
check(Boolean(wireM), 'ghi chú dây dẫn lại phải có đủ 2 số đo');
if (wireM) {
  check(Number(wireM[1]) >= 2.0, `W01b → P3 phải ≥ 2.0 mm (đang ${wireM[1]})`);
  check(Number(wireM[2]) >= 2.0, `W05b → P4 phải ≥ 2.0 mm (đang ${wireM[2]})`);
}

// 3. Kiểm tra tĩnh tích hợp giao diện 3D Studio (mặc định BẬT + nút QA9 + panel số liệu thật)
const viewportSrc = fs.readFileSync(new URL('../src/components/Viewport3D.tsx', import.meta.url), 'utf8');
check(viewportSrc.includes('const [qa9Enabled, setQa9Enabled] = useState(true)'), 'Viewport3D: qa9Enabled phải mặc định true');
check(viewportSrc.includes('auditQa9FullRobot(v22, f1)'), 'Viewport3D: phải gọi auditQa9FullRobot trên cảnh thật');
check(viewportSrc.includes('v22.setQa9FrameAndDeckCutouts'), 'Viewport3D: phải đồng bộ cutout dầm/sàn QA9');
check(viewportSrc.includes('f1.setQa9Enabled(qa9Enabled)'), 'Viewport3D: phải đồng bộ hiển thị QA9');
check(/onClick=\{handleToggleQa9Panel\}[\s\S]{0,900}QA9\{qa9Enabled/.test(viewportSrc), 'Viewport3D: phải có nút QA9 hiển thị trạng thái bật');
check(viewportSrc.includes('<Qa9Panel'), 'Viewport3D: phải render Qa9Panel');
const panelSrc = fs.readFileSync(new URL('../src/components/Qa9Panel.tsx', import.meta.url), 'utf8');
for (const token of ['audit.holeRaycasts', 'audit.brackets', 'audit.m3Brackets', 'audit.sweeps', 'audit.findings', 'audit.loadCases', 'audit.massSummary', 'audit.deckReport', 'audit.vibrationStatus', 'audit.wireRerouteNote', 'audit.p2CorridorNote', 'audit.missingData']) {
  check(panelSrc.includes(token), `Qa9Panel phải hiển thị ${token} từ audit thật`);
}

if (failures > 0) {
  console.error(`FAIL QA9: ${failures} assertion(s) failed`);
  process.exit(1);
}
console.log(
  `PASS QA9: status=${report.status} clash=${report.clashCount} tight=${report.tightCount} holes=${report.holeRaycasts.filter((h) => h.open).length}/${report.holeRaycasts.length} corridor=${report.ballCorridorClear} ` +
    `P1=${brById.P1.status}(min ${brById.P1.minClearanceMm}/belt ${brById.P1.beltGapMm}) P2=${brById.P2.status}(${brById.P2.minClearanceMm}) P3=${brById.P3.status}(${brById.P3.minClearanceMm}) P4=${brById.P4.status}(${brById.P4.minClearanceMm}) ` +
    `M3=${report.m3Brackets.map((m) => `${m.id}:${m.status}:${m.minClearanceMm}`).join(',')} sweeps=OK(${report.sweeps.length}) vibration=${report.vibrationStatus}`
);
