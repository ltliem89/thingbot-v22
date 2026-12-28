// P1 mới với phần QA9 cũ không bị thay, và tuyến dây đề nghị với riêng P1
import { load } from '../viec1/chung'; import { dist, type Part } from '../viec1/hinhhoc'; import * as fs from 'node:fs'; import { stl } from './_stl.ts';
const id = (x: number, y: number, z: number) => [x, y, z]; const P = fs.readdirSync(import.meta.dir + '/stl').filter(f => f.startsWith('P1_')).map(f => stl(f, id, f.slice(3, -6)));
const { all } = await load('share9', 'improved'); const bo = /chassis_|qa9_P1|qa7_flag|elev_rail|f1_pulley|bslo|f1_u_post|s1_|f1_s3|qa77_front|wheel|belt|paddle/i;
const R: any[] = []; for (const a of P) for (const b of all as Part[]) if (!bo.test(b.name)) { const h = dist(a, b, 6); if (h) R.push([h.d, a.name, b.name, h.P.map(v => v.toFixed(0)).join(',')]); } R.sort((a, b) => a[0] - b[0]); console.log(R.slice(0, 22).map(r => r[0].toFixed(2) + ' ' + r.slice(1).join(' | ')).join('\n'));
