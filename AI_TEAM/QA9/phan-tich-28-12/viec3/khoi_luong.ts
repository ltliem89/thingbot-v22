// Việc 3: bảng khối lượng theo mã chi tiết. In: thể tích lưới thật; mua: dòng BOM F1 (EST/USER/CALC). Chưa cân món nào.
import { luoi } from './luoi'; import { writeFileSync } from 'fs';
const out: string[] = []; const P = (s = '') => { out.push(s); console.log(s); }; const f = (x: number, n = 1) => x.toFixed(n);
const { computeF1MassAndM4, DEFAULT_MASS_M4_INPUTS } = await import('C:/3D/AI_TEAM/QA9/share9/src/domain/f1MassAndWinch.ts');
const bom = (computeF1MassAndM4({ ...DEFAULT_MASS_M4_INPUTS, ballCount: 9, m4GearConfig: 'B' }) as any).mass.items; const B = (id: string) => bom.find((i: any) => i.id === id);
// phân nhóm lưới in
const G: [string, string, string[], RegExp | ((m: any) => boolean)][] = [
  // mã, tên, dòng BOM đối chiếu, luật chọn
  ['SAN_SAU', 'Sàn đáy sau', ['chassis_deck_rear'], /chassis_deck_rear/], ['SAN_TRUOC', 'Hai sàn mũi', ['chassis_deck_front'], /chassis_deck_front/], ['DAM_BIEN', 'Hai dầm biên', ['chassis_rails'], /chassis_rail/],
  ['GIANG', 'Hai thanh giằng + tay đỡ caster', ['chassis_cross_outriggers'], (m: any) => /chassis_cross/.test(m.p) || (m.src === 'v22' && !m.p && m.cog[2] > 70 && m.cog[2] < 100 && m.cm3 > 1)],
  ['VOM', 'Vòm và vách bánh', ['wheel_arches'], (m: any) => /arch_top/.test(m.p) || (m.src === 'v22' && !m.p && Math.abs(m.cog[0]) > 100 && m.cm3 > 9 && m.cm3 < 10.7 && m.cog[2] < -20)],
  ['GA_TT', '4 gá động cơ M1–M4', ['mounts_tt_4'], (m: any) => /mount_M\d\/M\d_(cradle|stop|clamp_strap|base_plate|rail_saddle|base_stanchion|tensioner_plate|bearing_(inner|outer)$)/.test(m.p) || /qa7_lp_M4/.test(m.p)],
  ['GA_SERVO', 'Gá S1–S5 và trụ S4/S5 (chưa gồm cụm trước)', ['mounts_servo_5'], /S\d_bracket$|S4_support_post|qa7_lp_S[45]\/qa7/],
  ['CUM_TRUOC', 'Cụm trước S1/S3 QA7.7 (phần in)', [], (m: any) => /qa77_front/.test(m.p) && m.role === 'printed'],
  ['THU', 'Miệng thu, phễu, cửa chéo, tay rulo', ['intake_funnel_rollers'], /f1_intake_group\/(f1_mouth|f1_pet_top|f1_funnel|f1_slide_gate|f1_diverter|f1_roller_arm|f1_outboard|f1_assist_slide)/],
  ['THANG', 'Ray, vách, 5 cánh, cầu, mui thang', ['elev_rails_guide_paddles'], /f1_elevator_group\/(f1_elev_|f1_pickup|f1_paddle|f1_crest|f1_rev_gear_bracket|f1_intake_tensioner_arm\/f1_tensioner_pivot)/],
  ['MANG', 'Máng U, 3 trụ, máng xả S1', ['u_trough_and_s1'], /f1_u_trough_channel|f1_u_post|f1_s1_opp|f1_s1_chute/],
  ['TOI', 'Hai má tời, cầu nối, neo', ['winch_m4_assembly'], /f1_m4_post|f1_m4_top_bridge|f1_m4_dead_anchor|f1_m4_mech_lock/],
  ['COT', 'Đế cột, vòng chặn, giá puly', ['mast_tubes_hook'], /mast_base_pad|f1_mast_bottom_stop|f1_mast_hook_pulley_bracket|f1_mast_top_collar/],
  ['QA6', 'Khay mạch và giá', [], /qa6_pcb_tray|qa6_(switch|ps2)_bracket/],
  ['QA9_P', 'QA9 P1–P4 + giằng M3 (phần in)', [], (m: any) => /qa9_full/.test(m.p) && m.role === 'printed' && !(m.metal > .5)],
  ['CO_QA7', 'Tay cờ QA7 mới', [], /qa7_flag_(arm|tip)/],
  ['CO_V22', 'Cụm cờ V22 CŨ còn hiện (trùng)', ['flag_arm_assembly'], (m: any) => m.src === 'v22' && !m.p && ((Math.abs(m.cog[0] + 104) < 5 && m.cm3 > 5) || (m.cog[0] > -1 && m.cog[0] < 1 && Math.abs(m.cog[2]) < 60 && m.cm3 > 1 && m.cog[1] < 107))],
];
const RHO = 1.27, WALL = +(process.env.VACH ?? .16), INF = +(process.env.INF ?? .30); // [GĐ] 4 vách × 0,4 mm, infill 30 %
const slic = (m: any) => { const Vs = Math.min(m.cm3, m.cm2 * WALL); return RHO * (Vs + INF * (m.cm3 - Vs)); };
async function bang(nhe: boolean) {
  const M = (await luoi('improved', 'share9', nhe)).map(m => ({ ...m, p: m.path.join('/') })).map(m => /f1_paddle_\d/.test(m.p) ? { ...m, cog: [-20, 179, 30] } : m); const used = new Set(), R: any[] = [];
  for (const [id, ten, b, re] of G) { const S = M.filter(m => !used.has(m) && (re instanceof RegExp ? re.test(m.p) : re(m))); S.forEach(m => used.add(m)); const v = S.reduce((s, m) => s + m.cm3, 0), g = S.reduce((s, m) => s + slic(m), 0);
    R.push({ id, ten, b, n: S.length, v, g, cog: [0, 1, 2].map(i => S.reduce((s, m) => s + slic(m) * m.cog[i], 0) / g) }); }
  return { R, M, used };
}
const nang = await bang(false), nhe = await bang(true);
P('mã | tên | số lưới | cm³ lưới | cm³ BOM | g ở 52% (0,6448) | g ước in thật (4 vách) | g đặc 1,27 | trọng tâm');
for (const r of nang.R) { const bv = r.b.reduce((s: number, i: string) => s + (B(i).solidPrintVolCm3 ?? 0), 0), l = nhe.R.find(x => x.id === r.id); P(`${r.id} | ${r.ten} | ${r.n} | ${f(r.v)}${Math.abs(l.v - r.v) > .1 ? ` (nhẹ ${f(l.v)})` : ''} | ${bv || '–'} | ${f(r.v * .6448)} | ${f(r.g)}${Math.abs(l.v - r.v) > .1 ? ` (nhẹ ${f(l.g)})` : ''} | ${f(r.v * 1.27)} | ${r.cog.map((x: number) => f(x, 0)).join(', ')}`); }
P('\nLưới > 1,5 cm³ chưa xếp vào nhóm in (để soát):'); for (const m of nang.M.filter(m => !nang.used.has(m) && m.cm3 > 1.5)) P(`  ${f(m.cm3)} ${m.src}:${m.p || '(không tên)'} @${m.cog.map((x: number) => f(x, 0))} ${m.size.map((x: number) => f(x, 0)).join('x')}`);
writeFileSync(import.meta.dir + '/nhom.json', JSON.stringify({ nang: nang.R, nhe: nhe.R })); writeFileSync(import.meta.dir + `/khoi_luong${process.env.VACH ? "_nhe" : ""}.log`, out.join('\n'));
// ---------- Cộng toàn xe, mỗi mã đúng một lần
P('\n===== TOÀN XE =====');
const cogB = (id: string) => B(id).cog, W = .6448;
const mua: [string, number, number, number[]][] = [ // tên, g, ±, trọng tâm
  ['4 động cơ TT', 156, 12, [26, 54, -49]], ['3 MG996R', 180, 6, [23, 220, 2]], ['2 servo 9 g (BOM 28, SG90 khoảng 18)', 28, 10, cogB('mg90s_all')], ['Pin + khay', 106, 6, cogB('battery_2s')],
  ['Bo mạch', 68, 10, [0, 71, -78]], ['Thu PS2', 8.5, 2, [-64, 80, -126]], ['Dây: 52 − 18 + 16,35 + 9,8', 60.15, 12, cogB('wiring_harness')], ['2 bánh', 68, 6, cogB('wheels_drive')], ['2 caster', 76, 8, cogB('casters_front')],
  ['Trục thép', 125.3, 6, cogB('steel_shafts')], ['Ổ bi, khớp nối', 94, 8, cogB('bearings_couplers')], ['Puly, đai', 94, 10, cogB('pulleys_belts_f1')],
  ['Mút, lò xo, phần mua của cụm thu', 84.4 - 72 * W, 8, [0, 60, 105]], ['Thêm cho M3 cải tiến: 38T/16T, đai phụ, 5 ổ, rulo Ø32 [GĐ]', 40, 15, [20, 58, 92]], ['Phần mua của thang', 100.4 - 128 * W, 6, cogB('elev_rails_guide_paddles')],
  ['Cột nhôm, móc', 280.5 - 48 * W, 14, cogB('mast_tubes_hook')], ['QA5: tang, ống, má trượt, tay vươn, móc, lẫy', 29.2, 12, [2, 760, -30]], ['Tời: bánh răng, cóc, tang', 106.5 - 46 * W, 9, cogB('winch_m4_assembly')],
  ['Cụm cờ (BOM EST)', 46, 8, [-90, 190, -9]], ['Ốc vít nền', 62, 8, cogB('fasteners_misc')], ['Ốc vít QA7.7 + QA9 + QA6', 20.2 + 26.6 + 1.6, 10, [30, 200, 0]], ['Ống nhôm Ø10: S1 17,58 + P2 16,59', 34.17, 2, [46, 149, -35]]];
// QA5: mô-men khối tính từ từng Δ (−14,8/−12/−22,5/18/28/24/8,5) để giữ đúng trọng tâm dù tổng nhỏ
const d5: [number, number[]][] = [[-14.8, [-23, 126, -96]], [-12, [0, 220, -124]], [-22.5, [0, 235, -124]], [18, [0, 210, -124]], [28, [2, 446, -72]], [24, [2, 466, -24]], [8.5, [18, 144, -96]]];
mua[16][3] = [0, 1, 2].map(i => d5.reduce((s, [g, c]) => s + g * c[i], 0) / 29.2);
const BALL = [51.75, 317.2, -43.5]; const skip = new Set(['CO_V22', 'CO_QA7']);
function tong(R: any[], g: (r: any) => number, ball = 9, them: [number, number[]][] = []) { const L: [number, number[]][] = [...R.filter(r => !skip.has(r.id)).map(r => [g(r), r.cog] as any), ...mua.map(m => [m[1], m[3]] as any), ...them, [ball * 2.7, BALL]]; const M = L.reduce((s, l) => s + l[0], 0), c = [0, 1, 2].map(i => L.reduce((s, l) => s + l[0] * l[1][i], 0) / M); return { M, c }; }
const Lk = 150; const hang = (t: string, a: any) => P(`${t.padEnd(58)} ${f(a.M, 0).padStart(5)} g | tâm X ${f(a.c[0])} Y ${f(a.c[1])} Z ${f(a.c[2])} | caster ${f((a.c[2] + 70) / Lk * 100)}% = ${f(a.M / 1000 * 9.81 * (a.c[2] + 70) / Lk)} N | lật sau ${f(Math.atan((a.c[2] + 70) / a.c[1]) * 57.3, 0)}°, gia tốc nhấc caster ${f(9.81 * (a.c[2] + 70) / a.c[1])} m/s²`);
P(`Phần mua và gia công: ${f(mua.reduce((s, m) => s + m[1], 0))} g, sai số RSS ±${f(Math.hypot(...mua.map(m => m[2])), 0)} g`);
const v52 = (r: any) => r.v * W, real = (r: any) => r.g, dac = (r: any) => r.v * RHO;
for (const [t, S] of [['khung đặc 4 mm', nang.R], ['khung nhẹ có cửa sổ', nhe.R]] as any) for (const [d, g] of [['in 52%', v52], ['ước in thật', real], ['in đặc', dac]] as any) for (const b of [0, 9]) hang(`${t}, ${d}, ${b} bóng`, tong(S, g, b));
P('\nCụm gá theo từng cách tính:'); const gx = (id: string) => nang.R.find(r => r.id === id);
P(`  BOM cũ 154,2 cm³ = 99,4 g. Lưới hiện tại ${f(gx('GA_TT').v + gx('GA_SERVO').v + gx('CUM_TRUOC').v)} cm³ → ${f(v52(gx('GA_TT')) + v52(gx('GA_SERVO')) + v52(gx('CUM_TRUOC')))} g ở 52%, ${f(gx('GA_TT').g + gx('GA_SERVO').g + gx('CUM_TRUOC').g)} g in thật (chưa ống, vít)`);
P(`  Chuỗi A tính cụm gá = ${f(99.4 + 79 - 20.6 + 78.7)} g; chuỗi C = ${f(79 - 20.6 + 78.7)} g; lưới in thật + ống 17,6 + vít 20,2 = ${f(gx('GA_TT').g + gx('GA_SERVO').g + gx('CUM_TRUOC').g + 37.8)} g`);
P('\nPhương án giảm (so khung đặc, in thật, 9 bóng):'); const b0 = tong(nang.R, real, 9);
const lam = (t: string, g: number, c: number[]) => { const a = tong(nang.R, real, 9, [[-g, c]]); P(`  ${t}: −${f(g)} g | ΔY ${f(a.c[1] - b0.c[1], 2)} ΔZ ${f(a.c[2] - b0.c[2], 2)} mm | caster ${f((a.c[2] + 70) / 1.5)}%`); };
const d = (id: string) => nang.R.find(r => r.id === id).g - nhe.R.find(r => r.id === id).g;
lam('Sàn sau khoét', d('SAN_SAU'), [0, 9, -46]); lam('Sàn mũi khoét', d('SAN_TRUOC'), [0, 9, 59]); lam('Dầm biên khoét', d('DAM_BIEN'), [0, 34.5, -25]); lam('Nóc vòm khoét', d('VOM'), [0, 72, -70]); lam('Bỏ hai tấm chắn ngoài bánh', 2 * 9.18 * 1.27, [0, 42, -70]); lam('Vách trước thang khoét 35 %', 24.28 * 1.27 * .35, [-20, 195, 93]); lam('MG90S → SG90', 10, cogB('mg90s_all')); lam('Đế M3 khoét 35 %', 12.99 * 1.27 * .35, [12, 13, -9]);
P(`  Tránh thêm: vỏ PC 2 tấm ${f(137.28 * 1.2, 0)} g; cụm cờ V22 cũ ${f(gx('CO_V22').g, 0)} g in thật`);
writeFileSync(import.meta.dir + `/khoi_luong${process.env.VACH ? "_nhe" : ""}.log`, out.join('\n'));
