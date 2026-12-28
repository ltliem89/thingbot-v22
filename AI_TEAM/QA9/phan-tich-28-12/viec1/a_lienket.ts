import { load } from './chung'; import { dist } from './hinhhoc';
const { F1_SPEC } = await import('C:/3D/src/domain/f1Kinematics.ts'); console.log('laneX', F1_SPEC.laneX, 'belt half', F1_SPEC.beltWidth);
for (const ver of ['main', 'share9']) { const { all } = await load(ver); const P = all.filter(p => p.name.startsWith('qa9_p1_') && !/bolt/.test(p.name));
  const par = P.map((_, i) => i), find = (i: number): number => par[i] === i ? i : (par[i] = find(par[i]));
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (dist(P[i], P[j], 0.02)) par[find(i)] = find(j);
  const g: any = {}; P.forEach((p, i) => (g[find(i)] ??= []).push(p.name.replace('qa9_p1_', ''))); console.log(ver, 'khối liền P1:', JSON.stringify(Object.values(g)));
  const post = all.find(p => p.name === 'f1_u_post_1')!;
  console.log(' cột ↔ P1:', all.filter(p => p.name.startsWith('qa9_p1_')).map(p => [p.name, dist(post, p, 2)?.d]).filter(x => x[1] !== undefined).map(x => `${x[0]}=${(x[1] as number).toFixed(2)}`).join(' '));
  for (const s of ['S4_support_post', 'S4_support_bearing', 'f1_u_post_1', 'qa9_p1_saddle', 'f1_belt_right']) { const a = all.find(p => p.name === s)!; const n = all.filter(b => b !== a).map(b => [b.name, dist(a, b, 1)?.d] as const).filter(x => x[1] !== undefined); console.log(' ', s, 'box', Array.from(a.b).map(v => v.toFixed(1)).join(), 'chạm/<1mm:', n.map(x => `${x[0]}=${x[1]!.toFixed(2)}`).join(' ')); }
  const sad = all.find(p => p.name === 'qa9_p1_saddle')!, saddleBelt = dist(sad, all.find(p => p.name === 'f1_belt_right')!)!; console.log('  yên ↔ đai phải thực', saddleBelt.d.toFixed(2), 'trái', dist(sad, all.find(p => p.name === 'f1_belt_left')!)!.d.toFixed(2));
}
