import { load } from '../viec1/chung'; import { dist } from '../viec1/hinhhoc';
const { all } = await load('share9', 'improved'); const id = all.filter((p: any) => p.name === 'M3_tensioner_idler')[0];
for (const p of all.filter((p: any) => /belt/i.test(p.name) && !/flange|clip|clamp/i.test(p.name))) { const b = p.b; console.log(p.name, 'X', b[0].toFixed(1), b[3].toFixed(1), 'cách con lăn căng M3', (dist(id, p) as any)?.d.toFixed(2)); }
