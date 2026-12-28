import * as THREE from 'three';
import * as fs from 'node:fs';
import { stubDom, part, meshes, dist, type Part, type Hit } from './hinhhoc';
stubDom();
const ROOTS = { main: 'C:/3D', share9: 'C:/3D/AI_TEAM/QA9/share9' } as const;
const out: any = {}; const r3 = (x: number) => +x.toFixed(3); const pt = (a: number[]) => a.map(v => +v.toFixed(1));
const labelled = (m: THREE.Mesh) => { let n = m.name, o: THREE.Object3D | null = m.parent; while (!n && o) { n = o.name && `${o.name}/*`; o = o.parent; } return n || '?'; };
for (const [ver, root] of Object.entries(ROOTS)) for (const m3 of ['original', 'improved'] as const) {
  const { buildF1FullRobot } = await import(`${root}/src/scene/buildF1FullRobot.ts`);
  const { buildV22MechanicalRobot } = await import(`${root}/src/scene/buildV22Mechanical.ts`);
  const K = await import(`${root}/src/domain/f1FullKinematics.ts`);
  const { getF1BeltConfig } = await import(`${root}/src/domain/f1BeltVariants.ts`);
  const v22 = buildV22MechanicalRobot(); v22.setF1HostMode(true); v22.setQa76RailBridgeHoles(true); v22.setQa9FrameAndDeckCutouts(true);
  const f1 = buildF1FullRobot('610', 'B', m3); f1.robotGroup.visible = true; f1.setQa7FrontMode('qa77'); f1.setQa9Enabled(true); f1.setQa7FlagArmDeg(0);
  v22.root.updateMatrixWorld(true); f1.robotGroup.updateMatrixWorld(true);
  const key = `${ver}/${m3}`, R: any = (out[key] = {});
  const isP1 = (n: string) => n.startsWith('qa9_p1_') || n === 'f1_u_post_1';
  const P1 = meshes(f1.robotGroup, m => isP1(m.name)).map(m => part(m));
  R.p1Parts = P1.length; R.postBox = Array.from(P1.find(p => p.name === 'f1_u_post_1')!.b).map(r3);
  const moving = new Set<THREE.Object3D>(); f1.movingGroups.paddles.forEach((p: THREE.Object3D) => p.traverse(o => moving.add(o)));
  f1.qa7FlagArmPivot.traverse((o: THREE.Object3D) => moving.add(o));
  // 1. Tĩnh: mọi vật còn lại trong 3 mm, cộng khe gần nhất của từng nhóm đáng quan tâm
  const stat: { a: string; b: string; d: number; at: number[] }[] = [];
  const others = [...meshes(v22.root), ...meshes(f1.robotGroup)].filter(m => !isP1(m.name) && !moving.has(m) && !/toolZone|label|ball/i.test(`${m.name}${m.userData.qa7Role ?? ''}${m.userData.qa9Role ?? ''}`));
  const op = others.map(m => part(m, labelled(m)));
  for (const a of P1) for (const b of op) { const h = dist(a, b, 3); if (h) stat.push({ a: a.name, b: b.name, d: r3(h.d), at: pt(h.P) }); }
  R.staticNear = stat.sort((x, y) => x.d - y.d);
  const near = (re: RegExp, lim = 500) => { let best: any = null; for (const a of P1) for (const b of op) if (re.test(b.name)) { const h = dist(a, b, best ? best.d : lim); if (h && (!best || h.d < best.d)) best = { d: r3(h.d), a: a.name, b: b.name, at: pt(h.P) }; } return best; };
  R.belt_right = near(/^f1_belt_right/); R.belt_left = near(/^f1_belt_left/);
  R.W06a = near(/W06a/); R.W06b = near(/W06b/); R.W06all = op.filter(p => /W06/.test(p.name)).map(p => p.name);
  R.S4_body = near(/^S4_(body|ears|horn)/); R.S4_all = near(/S4|qa7_s4/);
  // khe W06 với từng phần P1
  R.W06byPart = P1.map(a => { let b: any = null; for (const w of op) if (/W06/.test(w.name)) { const h = dist(a, w, b ? b.d : 12); if (h && (!b || h.d < b.d)) b = { d: r3(h.d), w: w.name, at: pt(h.P) }; } return b && { a: a.name, ...b }; }).filter(Boolean).sort((x: any, y: any) => x.d - y.d);
  // gối đối diện S4 với cột
  const post = P1.find(p => p.name === 'f1_u_post_1')!; let sup: any = null;
  for (const b of op) if (/^S4_/.test(b.name)) { const h = dist(post, b, sup ? sup.d : 200); if (h && (!sup || h.d < sup.d)) sup = { b: b.name, d: r3(h.d), at: pt(h.P) }; } R.S4toPost = sup;
  R.S4opp = op.filter(p => /^S4_.*(opp|support)/i.test(p.name)).map(p => { const h = dist(post, p, 500)!; return { b: p.name, d: r3(h.d), box: Array.from(p.b).map(r3) }; });
  // 2. Đai: một cánh đi hết vòng 610 mm, bước 0,25 mm; các cánh giống nhau nên phủ đủ mọi pha
  const pad = f1.movingGroups.paddles[0] as THREE.Mesh, off: number[] = m3 === 'improved' ? [0, 122, 244, 366, 488] : [...getF1BeltConfig('610').paddleOffsetsMm];
  const STEP = 0.25, N = 610 / STEP, f = new Float64Array(N); let g: any = null; const locals = meshes(pad);
  for (let i = 0; i < N; i++) {
    const p = K.evalPaddlePoseForVariant(i * STEP, '610'); pad.position.set(-20, p.y, p.z); pad.rotation.x = Math.atan2(p.nz, p.ny) - Math.PI / 2; pad.updateMatrixWorld(true);
    let b: (Hit & { a: string }) | null = null;
    for (const m of locals) { const q = part(m); for (const a of P1) { const h = dist(a, q, b ? b.d : 400); if (h && (!b || h.d < b.d)) b = { ...h, a: a.name }; } }
    f[i] = b!.d; if (!g || b!.d < g.d) g = { d: b!.d, s: i * STEP, a: b!.a, at: pt(b!.P), pad: pt(b!.Q) };
  }
  g.d = r3(g.d); R.paddle = g; R.offsets = off; R.laneX = f1.movingGroups.paddles[1].position.x;
  const rows = ['pha_dai_mm,khe_nho_nhat_mm,canh_so']; let ph = [1e9, 0], big = 0;
  for (let i = 0; i < N; i++) { let m = 1e9, w = 0; off.forEach((o, k) => { const d = f[(i + Math.round(o / STEP)) % N]; if (d < m) { m = d; w = k; } }); rows.push(`${i * STEP},${m.toFixed(3)},${w}`); if (m < ph[0]) ph = [m, i * STEP]; big = Math.max(big, m); }
  R.phase = { min: r3(ph[0]), at: ph[1], maxOverPhase: r3(big) }; fs.writeFileSync(`viec1/pha_dai_${ver}_${m3}.csv`, rows.join('\n'));
  // 3. Tay cờ S4 mang S2: 0..90°, bước 1°
  const arm: any[] = []; const body = /^S2_(body|ears|horn)/;
  for (let deg = 0; deg <= 90; deg++) { f1.setQa7FlagArmDeg(deg); f1.robotGroup.updateMatrixWorld(true); let s2: any = null, all: any = null;
    for (const m of meshes(f1.qa7FlagArmPivot, m => m.userData.qa7Role !== 'toolZone')) { const q = part(m, labelled(m)); const isS2 = q.name.startsWith('S2_') || q.name.startsWith('mount_S2');
      for (const a of P1) { const h = dist(a, q, 400); if (!h) continue; if (isS2 && (!s2 || h.d < s2.d)) s2 = { d: r3(h.d), a: a.name, b: q.name, at: pt(h.P) }; if (!all || h.d < all.d) all = { d: r3(h.d), a: a.name, b: q.name, at: pt(h.P) }; } }
    arm.push({ deg, s2, all }); }
  R.S2 = arm.reduce((x, y) => y.s2.d < x.s2.d ? y : x); R.arm = arm.reduce((x, y) => y.all.d < x.all.d ? y : x); R.S2at0 = arm[0].s2;
}
fs.writeFileSync('viec1/ketqua.json', JSON.stringify(out, null, 1));
for (const [k, v] of Object.entries<any>(out)) { console.log('\n==', k); for (const [a, b] of Object.entries(v)) if (a === 'staticNear') { console.log('gần <3 mm:'); (b as any[]).slice(0, 45).forEach(x => console.log('  ', x.d, x.a, '↔', x.b, x.at.join())); } else console.log(a, JSON.stringify(b)); }
