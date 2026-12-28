// Khoảng cách tam giác–tam giác chính xác giữa các lưới (không dùng hộp bao để kết luận)
import * as THREE from 'three';
export const stubDom = () => {
  if (typeof (globalThis as any).document === 'undefined')
    (globalThis as any).document = { createElement: (t: string) => t === 'canvas'
      ? { width: 256, height: 256, getContext: () => new Proxy({}, { get: () => () => ({}), set: () => true }) } : {} };
};
export interface Tri { v: Float64Array; b: Float64Array }          // 9 toạ độ, hộp 6
export interface Part { name: string; tris: Tri[]; b: Float64Array }
export function visible(o: THREE.Object3D | null): boolean { for (; o; o = o.parent) if (!o.visible) return false; return true; }
export function part(m: THREE.Mesh, name = m.name): Part {
  m.updateWorldMatrix(true, false);
  const g = m.geometry, p = g.getAttribute('position'), idx = g.getIndex(), n = idx ? idx.count : p.count;
  const tris: Tri[] = [], V = new THREE.Vector3(), B = new Float64Array([1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
  for (let i = 0; i + 2 < n; i += 3) {
    const v = new Float64Array(9), b = new Float64Array([1e9, 1e9, 1e9, -1e9, -1e9, -1e9]);
    for (let k = 0; k < 3; k++) {
      V.fromBufferAttribute(p as any, idx ? idx.getX(i + k) : i + k).applyMatrix4(m.matrixWorld);
      [V.x, V.y, V.z].forEach((c, a) => { v[k * 3 + a] = c; b[a] = Math.min(b[a], c); b[a + 3] = Math.max(b[a + 3], c); B[a] = Math.min(B[a], c); B[a + 3] = Math.max(B[a + 3], c); });
    }
    const ax=v[3]-v[0],ay=v[4]-v[1],az=v[5]-v[2],bx=v[6]-v[0],by=v[7]-v[1],bz=v[8]-v[2];
    if (Math.hypot(ay*bz-az*by, az*bx-ax*bz, ax*by-ay*bx) > 1e-9) tris.push({ v, b });
  }
  return { name, tris, b: B };
}
const box2 = (a: Float64Array, b: Float64Array) => { let s = 0; for (let i = 0; i < 3; i++) { const d = Math.max(a[i] - b[i + 3], b[i] - a[i + 3], 0); s += d * d; } return s; };
const dot = (a: number[], b: number[]) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub = (a: number[], b: number[]) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross = (a: number[], b: number[]) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
function segseg(p: number[], p2: number[], q: number[], q2: number[]) {
  const d1=sub(p2,p), d2=sub(q2,q), r=sub(p,q), a=dot(d1,d1), e=dot(d2,d2), f=dot(d2,r), c=dot(d1,r), b=dot(d1,d2), den=a*e-b*b;
  let s = den > 1e-12 ? clamp((b*f-c*e)/den) : 0, t=(b*s+f)/e;
  if (t<0){t=0;s=clamp(-c/a);} else if(t>1){t=1;s=clamp((b-c)/a);}
  const P=[0,1,2].map(i=>p[i]+d1[i]*s), Q=[0,1,2].map(i=>q[i]+d2[i]*t), w=sub(P,Q); return { d2: dot(w,w), P, Q };
}
function ptTri(p: number[], T: number[][]) { // trả null nếu hình chiếu nằm ngoài tam giác
  const n=cross(sub(T[1],T[0]),sub(T[2],T[0])), nn=dot(n,n);
  for (let i=0;i<3;i++) if (dot(cross(sub(T[(i+1)%3],T[i]),sub(p,T[i])),n)<0) return null;
  const h=dot(sub(p,T[0]),n)/nn, Q=[0,1,2].map(i=>p[i]-n[i]*h); return { d2:h*h*nn, P:p, Q };
}
function segCut(a: number[], b: number[], T: number[][]) {
  const n=cross(sub(T[1],T[0]),sub(T[2],T[0])), da=dot(sub(a,T[0]),n), db=dot(sub(b,T[0]),n);
  if (da*db>=0) return null; const t=da/(da-db), P=[0,1,2].map(i=>a[i]+(b[i]-a[i])*t);
  for (let i=0;i<3;i++) if (dot(cross(sub(T[(i+1)%3],T[i]),sub(P,T[i])),n)<0) return null; return P;
}
export interface Hit { d: number; P: number[]; Q: number[] }
function triTri(A: Tri, B: Tri, lim2: number): (Hit & { d2: number }) | null {
  const a=[0,1,2].map(k=>Array.from(A.v.subarray(k*3,k*3+3))), b=[0,1,2].map(k=>Array.from(B.v.subarray(k*3,k*3+3)));
  let best: any=null; const take=(r: any)=>{ if(r && r.d2<lim2){lim2=r.d2;best=r;} };
  for (let i=0;i<3;i++){ take(ptTri(a[i],b)); const r=ptTri(b[i],a); if(r) take({d2:r.d2,P:r.Q,Q:r.P});
    for (let j=0;j<3;j++) take(segseg(a[i],a[(i+1)%3],b[j],b[(j+1)%3]));
    const c=segCut(a[i],a[(i+1)%3],b)||segCut(b[i],b[(i+1)%3],a); if(c) return {d:0,d2:0,P:c,Q:c}; }
  return best && { ...best, d: Math.sqrt(best.d2) };
}
export function inside(pt: number[], M: Part) { // tia chéo, đếm chẵn lẻ
  const far=[pt[0]+1e4*0.5773,pt[1]+1e4*0.6211,pt[2]+1e4*0.5297]; let c=0;
  for (const t of M.tris) if (segCut(pt,far,[0,1,2].map(k=>Array.from(t.v.subarray(k*3,k*3+3))))) c++; return c%2===1;
}
export function dist(A: Part, B: Part, lim=Infinity): Hit | null {
  let l2=lim*lim; if (box2(A.b,B.b)>=l2) return null; let best: Hit|null=null;
  const Bt=B.tris;
  outer: for (const t of A.tris){ if(box2(t.b,B.b)>=l2) continue; for(const u of Bt){ if(box2(t.b,u.b)>=l2) continue; const r=triTri(t,u,l2); if(r){best=r;l2=r.d2;if(l2===0)break outer;} } }
  if (best && best.d>0 && box2(A.b,B.b)===0) if (inside(Array.from(A.tris[0].v.subarray(0,3)),B)||inside(Array.from(B.tris[0].v.subarray(0,3)),A)) return {d:0,P:best.P,Q:best.Q};
  return best;
}
export function meshes(root: THREE.Object3D, f: (m: THREE.Mesh)=>boolean = ()=>true) { const o: THREE.Mesh[]=[]; root.traverse(x=>{ if((x as any).isMesh && visible(x) && f(x as THREE.Mesh)) o.push(x as THREE.Mesh); }); return o; }
// Tự kiểm: hộp–hộp đã biết đáp số
if (import.meta.main) {
  const mk=(x:number,y:number,z:number,s:number)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(s,s,s));m.position.set(x,y,z);return part(m,'t');};
  const a=mk(0,0,0,2); console.log('song song 3 =',dist(a,mk(5,0.3,0.2,2))!.d,'| chéo √12 =',dist(a,mk(4,4,4,2))!.d,Math.sqrt(12),'| cắt 0 =',dist(a,mk(1.5,.1,.1,2))!.d,'| nằm trong 0 =',dist(a,mk(0,0,0,1))!.d);
  const m=new THREE.Mesh(new THREE.BoxGeometry(2,2,2)); m.rotation.y=Math.PI/4; m.position.x=5; console.log('xoay 45°: 4-√2 =',dist(a,part(m,'r'))!.d,4-Math.SQRT2);
}
