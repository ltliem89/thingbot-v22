// Việc 2: truyền động M1–M4. Đơn vị N, mm, N·m, V, A. Mọi [GĐ] là giả định phải đo.
import { writeFileSync } from 'fs';
const g = 9.81, PI = Math.PI, out: string[] = []; const P = (s = '') => { out.push(s); console.log(s); };
const f = (x: number, n = 2) => x.toFixed(n);
// ---- 1. Động cơ: suy từ 3 điểm bàn thử Adafruit 3802 (TT 1:90): V, I0, rpm0, Istall
P('# 1. TT 1:90 suy từ số Adafruit 3802');
const ad = [[3, .08, 60, .5], [4.5, .09, 90, .8], [6, .10, 120, 1.0]]; let Ke = 0;
for (const [V, I0, n0, Is] of ad) { const R = V / Is, ke = (V - I0 * R) / (n0 * 2 * PI / 60); Ke += ke / 3; P(`${V} V: R ${f(R)} Ω, Ke=Kt(ra) ${f(ke, 3)}, mô-men kẹt lý tưởng ${f(ke * (Is - I0), 3)} N·m`); }
const ETAG = .65, R = 6.0, I0 = .1; // [GĐ] ETAG: tổn thất hộp số khi mang tải
const mot = (V: number, T: number) => { const I = I0 + T / (Ke * ETAG); return { I, n: Math.max(0, (V - I * R) / Ke * 60 / (2 * PI)) }; };
const Tst = (V: number) => Ke * ETAG * (V / R - I0);
for (const V of [4.5, 6, 7.4]) P(`Ước ở ${V} V (hộp số ×${ETAG} [GĐ]): kẹt ${f(Tst(V), 3)} N·m, không tải ${f(mot(V, 0).n, 0)} rpm`);
const TLOW = .145; P(`Mức kẹt thấp dùng trong mã nguồn: ${TLOW} N·m [GĐ]`);
const chk = (T: number) => `${f(T / TLOW * 100, 0)}% của 0,145 | ${f(T / Tst(6) * 100, 0)}% của ${f(Tst(6), 3)} | ở 6 V: ${f(mot(6, T).n, 0)} rpm, ${f(mot(6, T).I)} A`;
// ---- dầm hai gối có đầu thừa: tải [x,F] ; trả phản lực, mô-men uốn max, võng
const E = 200000; // thép
function beam(a: number, b: number, L: [number, number][], d = 5, x0 = Math.min(a, b, ...L.map(l => l[0])), x1 = Math.max(a, b, ...L.map(l => l[0]))) {
  if (a > b) [a, b] = [b, a]; const Rb = L.reduce((s, [x, F]) => s + F * (x - a), 0) / (b - a), Ra = L.reduce((s, [, F]) => s + F, 0) - Rb;
  const all: [number, number][] = [...L.map(([x, F]) => [x, -F] as [number, number]), [a, Ra], [b, Rb]], N = 4000, h = (x1 - x0) / N, I = PI * d ** 4 / 64;
  let M: number[] = [], th = 0, y = 0; const Y: number[] = []; for (let i = 0; i <= N; i++) { const x = x0 + i * h; M.push(all.reduce((s, [p, F]) => s + (p < x ? F * (x - p) : 0), 0)); th += M[i] * h / (E * I); y += th * h; Y.push(y); }
  const at = (x: number) => Y[Math.round((x - x0) / h)], ya = at(a), yb = at(b), defl = (x: number) => at(x) - ya - (yb - ya) * (x - a) / (b - a);
  const Mm = Math.max(...M.map(Math.abs)); return { Ra, Rb, M: Mm, sig: 32 * Mm / (PI * d ** 3), defl };
}
// tự kiểm: dầm giữa nhịp FL/4, FL³/48EI
{ const t = beam(0, 100, [[50, 10]]), I = PI * 625 / 64; P(`Tự kiểm dầm: M ${f(t.M, 1)} (đúng 250), võng ${f(-t.defl(50), 5)} (đúng ${f(10 * 1e6 / (48 * E * I), 5)})`); }
// ---- 2. M1/M2
P('\n# 2. M1/M2 (bánh Ø65, trực tiếp 1:1), Crr 0,04 [GĐ], η 0,80 [GĐ], a 1,0, tải cầu sau 72%');
for (const m of [2.35, 2.45, 2.6, 3.0]) {
  const F = m * g * .04 + m * 1, T = F * .0325 / .8 / 2, W = m * g * .72 / 2, grip = .7 * W * .0325;
  P(`m ${m}: lực kéo ${f(F)} N, mỗi bánh ${f(T, 3)} N·m → ${chk(T)}; mỗi bánh đè ${f(W, 1)} N; trượt bánh (μ0,7 [GĐ]) cần ${f(grip, 3)} N·m`);
  const s = beam(93, 102.5, [[122, W * 2]]); P(`   trục Ø5, gối X93/102,5, bánh X122, động ×2: gối trong ${f(s.Ra, 1)} N, gối ngoài ${f(s.Rb, 1)} N, uốn ${f(s.sig, 0)} MPa, võng ${f(Math.abs(s.defl(122)), 3)} mm`);
}
for (const n of [90, 120, 148]) P(`   ${n} rpm → ${f(PI * 65 * n / 60, 0)} mm/s`);
// ---- 3. M3
P('\n# 3. M3');
const r = (z: number) => z / PI; // bán kính chia mm
const Fel = 3 * .0027 * g + 1.2, Tel = Fel * r(36) / 1000 / .85, Tro = .6 * .03 * .4 / .8, Tas = .3 * .016 * (38 / 16) * .4 / (.8 * .9);
P(`Nâng ${f(Fel)} N → ${f(Tel, 4)}; rulo trước 0,6 N [GĐ] → ${f(Tro, 4)}; rulo phụ 0,3 N [GĐ] → ${f(Tas, 4)} N·m`);
P(`Tổng bản gốc ${f(Tel + Tro, 4)}: ${chk(Tel + Tro)}`); P(`Tổng cải tiến ${f(Tel + Tro + Tas, 4)}: ${chk(Tel + Tro + Tas)}`);
P(`Lực cản đai nâng cho phép khi dùng 35% kẹt 0,145: ${f((.35 * TLOW - Tro - Tas) * .85 / (r(36) / 1000), 1)} N`);
for (const n of [90, 120, 148]) { const v = 72 * n / 60; P(`   ${n} rpm → đai ${f(v, 0)} mm/s; 1 bóng/244 mm = ${f(244 / v)} s; 1 bóng/122 mm = ${f(122 / v)} s; mép rulo Ø60 ${f(PI * 60 * n * .4 / 60, 0)} mm/s`); }
P('Kẹt cứng (1 đai chịu hết):'); for (const T of [TLOW, Tst(6), Tst(7.4)]) P(`   T ${f(T, 3)}: đai 610 qua 36T ${f(T * 1000 / r(36), 1)} N; đai 290 qua 16T ${f(T * 1000 / r(16), 1)} N; qua 20T ${f(T * 1000 / r(20), 1)} N (ngưỡng làm việc tham khảo ~28 N)`);
P('Lực căng ban đầu Ti mỗi nhánh cần để nhánh chùng không về 0 (Ti ≥ Te/2):');
for (const T of [Tel + Tro + Tas, .35 * TLOW, TLOW, Tst(6)]) P(`   T ${f(T, 3)}: 1 đai chịu hết ${f(T * 1000 / r(36) / 2, 1)} N, 2 đai chia đều ${f(T * 1000 / r(36) / 4, 1)} N`);
for (const Ti of [1.2, 6, 8, 11]) {
  P(`-- Ti ${Ti} N/nhánh; ấn giữa nhịp 269 mm lõm 5 mm cần ${f(4 * Ti * 5 / 269 / g * 1000, 0)} g; mỗi trục BSLO/BSHI chịu ${f(4 * Ti, 1)} N`);
  const h = 2 * Ti; for (const [t, a, b] of [['gối M3 −14,5/−3', -14.5, -3], ['gối tại ray −55/+15', -55, 15]] as any) {
    const s = beam(a, b, [[-47, h], [7, h], [-77.5, 1]]); P(`   BSLO ${t}: phản lực ${f(s.Ra, 1)}/${f(s.Rb, 1)} N, uốn ${f(s.sig, 0)} MPa, võng tại puly −47 ${f(s.defl(-47), 3)}, tại +7 ${f(s.defl(7), 3)}, tại bánh răng −77,5 ${f(s.defl(-77.5), 3)} mm`);
  }
}
P('\nSố răng puly nâng (hai puly bằng nhau):');
P('z | R chia | mômen TT khi nâng | đai mm/s @90 | Te khi kẹt 0,145 | C với đai 610 | đai cần nếu giữ C 269');
for (const z of [20, 24, 28, 30, 32, 36, 40]) P(`${z} | ${f(r(z))} | ${f(Fel * r(z) / 850, 4)} | ${f(2 * z * 1.5, 0)} | ${f(TLOW * 1000 / r(z), 1)} N | ${f((610 - 2 * z) / 2, 1)} | ${538 + 2 * z}`);
const Cof = (z1: number, z2: number, L: number) => { let C = L / 2; for (let i = 0; i < 60; i++) C = (L - (z1 + z2) - ((z2 - z1) / PI) ** 2 / C) / 2; return C; };
P('\nĐai rulo trước (C hiện tại 116,75; giới hạn dịch gối không xét ở đây):');
for (const [a, b, L] of [[16, 40, 290], [18, 45, 296], [18, 45, 300], [20, 50, 300], [20, 50, 304], [20, 40, 294], [20, 40, 300]]) { const C = Cof(a, b, L), w = PI - 2 * Math.asin((r(b) - r(a)) / C); P(`${a}/${b} đai ${L}: C ${f(C)} (${f(C - 116.75)}), tỉ số ${f(a / b, 3)}, răng ăn khớp ${f(a * w / 2 / PI, 1)}, Te kẹt 0,145 = ${f(TLOW * 1000 / r(a), 1)} N`); }
// ---- 4. M4
P('\n# 4. M4 (8:1, cáp 2:1, η 0,70 [GĐ], a 0,5)');
for (const m of [2.35, 2.45, 2.6, 3.0]) for (const Rd of [12.6, 18]) {
  const Fc = m * (g + .5) / 2, Td = Fc * Rd / 1000, T = Td / 8 / .7, w = mot(6, T), v = w.n / 8 / 60 * 2 * PI * Rd / 2;
  P(`m ${m}, R ${Rd}: cáp ${f(Fc, 1)} N, tang ${f(Td, 3)} N·m, TT ${f(T, 4)} (×2 = ${f(2 * T, 4)}) → ${chk(T)}; nâng 260 mm ${f(260 / v, 0)} s`);
}
for (const m of [2.35, 2.45, 2.6, 3.0]) { const Fc = m * (g + .5) / 2; for (const Rd of [12.6, 18]) { const Tt = Fc * Rd / 1000 / (.7 / .96 ** 2) * 2, Ft = Tt / .96 ** 0 * 1000 / 19.2, Y = .484 - 2.87 / 48; P(`   bánh 48T cấp 2, m ${m}, R ${Rd}, SF2: Ft ${f(Ft, 1)} N, ứng suất chân b6 ${f(Ft / (6 * .8 * Y), 1)} MPa, b8 ${f(Ft / (8 * .8 * Y), 1)} MPa (cho phép giả định 15)`); } }
{ const Fc = 2.45 * (g + .5) / 2, Ft = Fc * 12.6 / 19.2; const s = beam(-48, 48, [[-23, Fc], [28, Ft]]); P(`Trục tang Ø5 nhịp 96, tĩnh cộng cùng phương (thiên an toàn): gối ${f(s.Ra, 1)}/${f(s.Rb, 1)} N, uốn ${f(s.sig, 0)} MPa, võng tang ${f(Math.abs(s.defl(-23)), 3)}, tại bánh răng ${f(Math.abs(s.defl(28)), 3)} mm; ×3 khi giật cóc: ${f(3 * s.sig, 0)} MPa`); }
// ---- 5. dòng
P('\n# 5. Dòng (ở 6 V trên động cơ)'); const m = 2.45, T1 = (m * g * .04 + m) * .0325 / .8 / 2, T3 = Tel + Tro + Tas;
P(`chạy + thu: 2×${f(mot(6, T1).I)} + ${f(mot(6, T3).I)} = ${f(2 * mot(6, T1).I + mot(6, T3).I)} A; kẹt cả 3 động cơ ở 7,4 V: ${f(3 * 7.4 / R, 1)} A; M4 riêng khi leo ${f(mot(6, m * 10.31 / 2 * .0126 / 5.6).I)} A`);
writeFileSync(import.meta.dir + '/b_tinh.log', out.join('\n'));
