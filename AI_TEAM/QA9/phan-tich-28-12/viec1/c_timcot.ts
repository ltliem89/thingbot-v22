// Tìm chỗ đặt cột 5×5 (Y 62..308) còn hở nhiều nhất; bỏ các chi tiết P1 vì sẽ vẽ lại theo cột
import { load } from './chung'; import { part, dist, type Part } from './hinhhoc'; import * as THREE from 'three';
const { f1, all } = await load('share9', 'improved');
const reg = [-80, 62, -75, -45, 306, -10]; const O = all.filter(p => !p.name.startsWith('qa9_p1_') && p.name !== 'f1_u_post_1' && !/paddle/.test(p.name) && [0, 1, 2].every(a => p.b[a] < reg[a + 3] + 12 && p.b[a + 3] > reg[a] - 12));
const res: any[] = [];
for (let x = -76; x <= -50; x += 1) for (let z = -72; z <= -14; z += 1) { const m = new THREE.Mesh(new THREE.BoxGeometry(5, 243.5, 5)); m.position.set(x, 62.5 + 121.75, z); const q = part(m, 'c'); let w = 12, wn = '-', d = 12, dn = '-';
  for (const o of O) { const wire = /wire_W06|cclip_W06/.test(o.name); const h = dist(q, o, wire ? w : Math.min(d, 12)); if (!h) continue; if (wire) { w = h.d; wn = o.name; } else if (h.d < d) { d = h.d; dn = o.name; } if (d === 0) break; }
  if (d === 0) continue; const cx = Math.max(0, -51.5 - (x + 2.5)); if (cx < d) { d = cx; dn = 'cánh improved (mặt bên)'; } res.push({ x, z, tru: +d.toFixed(2), boi: dn, w06: +w.toFixed(2) }); }
res.sort((a, b) => b.tru - a.tru); console.log('vật cản', O.length, 'vị trí trống', res.length); console.log('bỏ dây W06 (đi lại dây):'); res.slice(0, 12).forEach(r => console.log(JSON.stringify(r)));
console.log('giữ dây W06:'); res.map(r => ({ ...r, m: Math.min(r.tru, r.w06) })).sort((a, b) => b.m - a.m).slice(0, 12).forEach(r => console.log(JSON.stringify(r))); console.log('vị trí share9:', JSON.stringify(res.find(r => r.x === -63 && r.z === -43)));
console.log('gần vị trí share9 (≤9 mm), bỏ W06:'); res.filter(r => Math.hypot(r.x + 63, r.z + 43) <= 9).slice(0, 8).forEach(r => console.log(JSON.stringify(r)));
