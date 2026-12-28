// Thể tích, trọng tâm từng lưới đang hiện (share9, M3 cải tiến). Lưới đúc chồng nhau vẫn tính riêng.
import { load } from '../viec1/chung'; import * as THREE from 'three';
export async function luoi(m3 = 'improved', ver = 'share9', nhe = false) {
  const { f1, v22 } = await load(ver, m3) as any; if (nhe) v22.setLightweightFrame(true); const out: any[] = [];
  for (const [src, r] of [['f1', f1.robotGroup], ['v22', v22.root]] as any) r.traverse((o: any) => {
    if (!o.isMesh) return; let vis = true, q = o; const path: string[] = []; while (q) { vis &&= q.visible; if (q.name) path.unshift(q.name); q = q.parent; } if (!vis) return;
    const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, t = [0, 1, 2].map(() => new THREE.Vector3()), c = new THREE.Vector3(); let V = 0, A = 0;
    for (let i = 0; i < n; i += 3) { t.forEach((p, k) => p.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(o.matrixWorld)); const v = t[0].dot(t[1].clone().cross(t[2])) / 6; V += v; A += t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0])).length() / 2; c.addScaledVector(t[0].clone().add(t[1]).add(t[2]), v / 4); }
    const box = new THREE.Box3().setFromObject(o); if (Math.abs(V) < 1e-6) return;
    out.push({ src, path: path.filter(p => p !== 'f1_full_robot_group'), cm3: Math.abs(V) / 1000, cm2: A / 100, name: o.name, cog: c.divideScalar(V).toArray(), size: box.getSize(new THREE.Vector3()).toArray(), metal: o.material.metalness ?? 0, color: o.material.color?.getHexString?.(), role: o.userData.qa77Role ?? o.userData.qa9Role ?? o.userData.qa7Role ?? '' });
  }); return out;
}
if (import.meta.main) { const A: any = {}; for (const m of await luoi()) { const k = m.src + ':' + m.path.slice(0, 2).join('/') + (m.path[2] ? '/' + m.path[2] : ''); const a = A[k] ??= { v: 0, n: 0, c: [0, 0, 0], met: m.metal, role: m.role, s: m.size }; a.v += m.cm3; a.n++; for (let i = 0; i < 3; i++) a.c[i] += m.cm3 * m.cog[i]; }
  for (const [k, a] of Object.entries(A) as any) if (a.v > .25) console.log(k.slice(0, 80).padEnd(80), a.v.toFixed(2).padStart(7), a.n, a.c.map((x: number) => (x / a.v).toFixed(0)).join(','), a.s.map((x: number) => x.toFixed(0)).join('x'), a.role, a.met); }
