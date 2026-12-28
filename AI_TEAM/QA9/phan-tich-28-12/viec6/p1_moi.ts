// Khe trụ P1 mới (ống Ø10 tại X −65, Z −48) với cánh nâng, đai, dây và cụm mới. Tham số: dịch dx dz (mm)
import { load } from '../viec1/chung'; import { part, meshes, dist, type Part, type Tri } from '../viec1/hinhhoc'; import * as fs from 'node:fs';
const K = await import('C:/3D/AI_TEAM/QA9/share9/src/domain/f1FullKinematics.ts'); const H = import.meta.dir + '/stl/';
type M = (x: number, y: number, z: number) => number[];
export function stl(f: string, T: M, name = f): Part { const b = fs.readFileSync(H + f); const tris: Tri[] = [], B = new Float64Array([1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); let P: number[][] = [];
  const add = () => { const v = new Float64Array(9), q = new Float64Array([1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); P.forEach((w, k) => { const c = T(w[1], w[2], w[0]); c.forEach((x, a) => { v[k * 3 + a] = x; q[a] = Math.min(q[a], x); q[a + 3] = Math.max(q[a + 3], x); B[a] = Math.min(B[a], x); B[a + 3] = Math.max(B[a + 3], x); }); });
    const a = [3, 4, 5].map(i => v[i] - v[i - 3]), c = [6, 7, 8].map(i => v[i] - v[i - 6]); if (Math.hypot(a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]) > 1e-9) tris.push({ v, b: q }); P = []; };
  const n = b.readUInt32LE(80); if (84 + n * 50 !== b.length) { for (const m of b.toString().matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)) { P.push([+m[1], +m[2], +m[3]]); if (P.length === 3) add(); } } else for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const o = 84 + i * 50 + 12 + k * 12; P.push([b.readFloatLE(o), b.readFloatLE(o + 4), b.readFloatLE(o + 8)]); } add(); }
  if (!tris.length) throw Error('rỗng ' + f); return { name, tris, b: B }; }
const F = fs.readdirSync(H).filter(f => f.endsWith('.stl')); const id: M = (x, y, z) => [x, y, z];
const moi = F.filter(f => f.startsWith('moi_') && !/moi_k9|MEM_/.test(f)).map(f => stl(f, id, f.slice(4, -4)));
const DS = process.argv.length > 3 ? [[+process.argv[2], +process.argv[3]]] : [[0, 0]];
for (const m3 of ['improved', 'original']) { const { f1, all } = await load('share9', m3);
  for (const [dx, dz] of DS) { const P = F.filter(f => f.startsWith('P1_')).map(f => stl(f, (x, y, z) => [x + dx, y, z + dz], f.slice(3, -6)));
    console.log(`\n=== M3 ${m3}, dịch (${dx}, ${dz})`);
    const pads = f1.movingGroups.paddles, pad = pads[m3 === 'improved' ? 1 : 0]; for (const a of P) { let g: any = null; for (let s = 0; s < 610; s += .5) { const p = K.evalPaddlePoseForVariant(s, '610'); pad.position.set(-20, p.y, p.z); pad.rotation.x = Math.atan2(p.nz, p.ny) - Math.PI / 2; pad.updateMatrixWorld(true); for (const m of meshes(pad)) { const q = part(m); const h = dist(a, q, g ? g.d : 60); if (h && (!g || h.d < g.d)) g = { ...h, s }; } } console.log(' cánh ↔', a.name, g ? `${g.d.toFixed(2)} tại pha ${g.s}, điểm ${g.P.map((v: number) => v.toFixed(0))}` : '>60'); }
    const gan = (S: Part[], lim: number, n = 6) => { const R: any[] = []; for (const a of P) for (const b of S) { const h = dist(a, b, lim); if (h) R.push([+h.d.toFixed(2), a.name, b.name, h.P.map(v => v.toFixed(0)).join(',')]); } R.sort((a, b) => a[0] - b[0]); return R.slice(0, n).map(r => '    ' + r.join(' | ')).join('\n') || '    xa hơn ' + lim; };
    if (m3 === 'improved') { console.log(' đai 610\n' + gan(all.filter((p: Part) => /^f1_belt_(left|right)/.test(p.name)), 40, 2)); console.log(' dây W02/W02b\n' + gan(all.filter((p: Part) => /W02/.test(p.name)), 30)); console.log(' dây W06 (tuyến cũ)\n' + gan(all.filter((p: Part) => /W06/.test(p.name)), 40)); console.log(' dây khác\n' + gan(all.filter((p: Part) => /W0[134578]|wire/.test(p.name) && !/W02|W06/.test(p.name)), 15, 4));
      console.log(' máng U\n' + gan(all.filter((p: Part) => /u_trough/.test(p.name)), 5, 3)); console.log(' cụm mới\n' + gan(moi, 8, 8)); } } }
