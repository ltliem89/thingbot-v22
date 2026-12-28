// Tạo bản sao m3Full9Physics.ts có tham số chỉnh được (globalThis.TS). Bản gốc không bị sửa.
import { readFileSync, writeFileSync } from 'fs';
const R = 'C:/3D/AI_TEAM/QA9/share9/src/domain/'; let s = readFileSync(R + 'm3Full9Physics.ts', 'utf8').replace(/\r\n/g, '\n'); let n = 0;
const rep = (a: string, b: string, k = 1) => { const c = s.split(a).length - 1; if (c !== k) throw Error(`"${a}" thấy ${c}, cần ${k}`); s = s.replaceAll(a, b); n++; };
s = s.replaceAll("from './", `from '${R}`);
s = s.replace("const GRAVITY", "const TS: any = Object.assign({ D: 40, m: 0.0027, servo: 540, dA: 0, tMo: 0.62, tDong: 0.72, crr: 0, doc: 0, vxe: 102, goc: 40, rz: -16.5, fz: 30.5, ry: 2, fy: 2, zS: .85, zP: .92, zB: .65, muS: 1, giua: 0, vmax: 1100, hp: 0 }, (globalThis as any).TS);\nexport const setTS = (o: any) => { Object.assign(TS, o); BALL_R = TS.D / 2; BALL_D = TS.D; BALL_M_KG = TS.m; };\nconst GRAVITY");
rep('const BALL_R = F1_SPEC.ballRadius;', 'let BALL_R = TS.D / 2;'); rep('const BALL_D = F1_SPEC.ballDiameter;', 'let BALL_D = TS.D;'); rep('const BALL_M_KG = 0.0027;', 'let BALL_M_KG = TS.m;');
rep('const maxS3Step = 540 * h;', 'const maxS3Step = TS.servo * h;');
rep('const s3Rad = (state.s3AngleDeg * Math.PI) / 180;', 'const s3Rad = ((state.s3AngleDeg + TS.dA) * Math.PI) / 180;');
rep('pinWorld(2.0, -16.5)', 'pinWorld(TS.ry, TS.rz)'); rep('pinWorld(2.0, 30.5)', 'pinWorld(TS.fy, TS.fz)'); s = s.replaceAll('state.s3TargetDeg = -40;', 'state.s3TargetDeg = -TS.goc;').replaceAll('state.s3TargetDeg = 40;', 'state.s3TargetDeg = TS.goc;').replace('s3AngleDeg: 40,', 's3AngleDeg: TS.goc,').replace('s3TargetDeg: 40,', 's3TargetDeg: TS.goc,');
rep('state.s3Timer >= 0.62', 'state.s3Timer >= TS.tMo'); rep('state.s3Timer >= 0.72', 'state.s3Timer >= TS.tDong');
rep('au[i] += 0.6 * (9810 * Math.sin(F1_SPEC.uSlopeRad)) - 0.14 * b.uV;', `if (!TS.crr) au[i] += 0.6 * (9810 * Math.sin(F1_SPEC.uSlopeRad + TS.doc)) - 0.14 * b.uV; else { au[i] += 0.6 * 9810 * Math.sin(F1_SPEC.uSlopeRad + TS.doc) - 0.14 * b.uV; const fr = 0.6 * 9810 * TS.crr; if (Math.abs(b.uV) > 1) au[i] -= Math.sign(b.uV) * fr; else au[i] = Math.sign(au[i]) * Math.max(0, Math.abs(au[i]) - fr) - b.uV * 50; }`);
rep('(-102 - b.vz) * 1.4', '(-TS.vxe - b.vz) * 1.4'); rep('b.vz > -115', 'b.vz > -(TS.vxe + 13)'); rep('vz: -102,', 'vz: -TS.vxe,'); rep('omegaX: -102 / BALL_R,', 'omegaX: -TS.vxe / BALL_R,');
rep("box.mu, 0.85, box.label", "box.mu * TS.muS, TS.zS, box.label"); rep('2 * 0.92 * wPin', '2 * TS.zP * wPin'); rep('2 * 0.65 * wBB', '2 * TS.zB * wBB');
rep('const maxS3Step = TS.servo * h;', 'let maxS3Step = TS.servo * h; if (TS.giua > 0 && Math.abs(state.s3AngleDeg - (TS.gGiua ?? 0)) < .3 && state.s3Timer < TS.goc / TS.servo + TS.giua) maxS3Step = 0;');
rep('const maxV = 1100;', 'const maxV = TS.vmax;');
rep('const s3PivotY = cfg.s3PivotY - 3;', 'const s3PivotY = cfg.s3PivotY - 3 - TS.hp;');
writeFileSync(import.meta.dir + '/_ban_sao.ts', '// @ts-nocheck — sinh bởi tao_ban_sao.ts, không sửa tay\n' + s); console.log('đã thay', n, 'chỗ');
