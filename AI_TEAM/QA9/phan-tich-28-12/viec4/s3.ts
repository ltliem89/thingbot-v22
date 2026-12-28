// Cửa xả S3: đếm số bóng rời máng U trong từng chu kỳ. Chạy song song: bun s3.ts (tự chia 8 tiến trình)
import { createFull9SimState, stepFull9Sim, setTS } from './_ban_sao.ts'; import { writeFileSync } from 'fs';
const goc = { D: 40, m: .0027, servo: 540, dA: 0, tMo: .62, tDong: .72, crr: 0, doc: 0, n: 9 }; const ds: any[] = [{ t: 'chuẩn' }];
for (const n of [1, 2, 3, 5]) ds.push({ t: `chỉ ${n} bóng trong máng`, n });
for (const D of [39.5, 40.3, 40.6, 41]) ds.push({ t: `bóng Ø${D}`, D });
for (const servo of [400, 300, 200, 130, 100]) ds.push({ t: `servo ${servo}°/s`, servo });
for (const dA of [-10, -5, -3, 3, 5, 10]) ds.push({ t: `tay S3 lệch ${dA}°`, dA });
for (const crr of [.01, .03, .06, .1, .13]) ds.push({ t: `cản lăn ${crr}`, crr });
for (const doc of [-6, -4, -2, 2, 4]) ds.push({ t: `xe nghiêng dọc máng ${doc}°`, doc: doc * Math.PI / 180 });
for (const tMo of [.15, .25, .4, .9, 1.3]) ds.push({ t: `thời gian mở ${tMo} s`, tMo });
for (const tDong of [.15, .25, .4, .5]) ds.push({ t: `thời gian đóng ${tDong} s`, tDong });
for (const D of [39.5, 40.6]) for (const dA of [-5, 5]) for (const crr of [.01, .06]) for (const servo of [540, 250]) ds.push({ t: `gộp Ø${D}, lệch ${dA}°, cản ${crr}, servo ${servo}`, D, dA, crr, servo });
function chay(o: any) {
  const p = { ...goc, ...o }; setTS(p); const s: any = createFull9SimState({}); const front = 360;
  s.balls = s.balls.slice(0, p.n); s.balls.forEach((b: any, i: number) => Object.assign(b, { stage: 'in_u', enteredU: true, uS: front - i * (p.D + .3), uV: 0, uLat: 0, uLatV: 0 }));
  s.allNineInUTime = 0; s.s3Phase = 'wait_discharge'; s.s3Timer = -1.5; const ck: number[] = []; let ph = '', tin: number[] = [], last = 0, hv = 0; const order: number[] = []; let nghi = NaN; const seen = new Set();
  while (s.t < 15 && !(s.balls.every((b: any) => b.stage !== 'in_u'))) { stepFull9Sim(s, .004); if (s.s3Timer > .9 && Number.isNaN(nghi) && s.s3Phase === 'wait_discharge') nghi = Math.max(...s.balls.map((b: any) => b.uS)); if (s.s3Phase !== ph) { if (s.s3Phase === 'release_one') ck.push(0); ph = s.s3Phase; }
    const c = p.n - s.balls.filter((b: any) => b.stage === 'in_u').length; if (c !== last) { if (ck.length) ck[ck.length - 1] += c - last; else hv += c - last; last = c; tin.push(+s.t.toFixed(2)); } for (const b of s.balls) if (b.stage !== 'in_u' && !seen.has(b.id)) { seen.add(b.id); order.push(b.id); } }
  return { t: p.t ?? o.t, ck, tuLot: hv, conLai: p.n - last, fifo: order.every((x, i) => !i || x > order[i - 1]), hai: ck.filter(x => x > 1).length, khong: ck.slice(0, -1).filter(x => x === 0).length, xuyen: s.maxPinPenMm, nghi };
}
const k = process.argv[2]; if (k !== undefined) { const N = 10; console.log(JSON.stringify(ds.map((d, i) => [i, d]).filter(([i]: any) => i % N === +k).map(([i, d]: any) => [i, chay(d)]))); }
else { const ps = await Promise.all([...Array(10).keys()].map(async i => JSON.parse(await new Response(Bun.spawn(['bun', import.meta.path, String(i)], { stdout: 'pipe' }).stdout).text()))); const R = ps.flat().sort((a: any, b: any) => a[0] - b[0]).map((x: any) => x[1]); const L = R.map((r: any) => `${r.t.padEnd(46)} mỗi chu kỳ [${r.ck.join(' ')}] tự lọt ${r.tuLot}, còn ${r.conLai}, 2 quả ${r.hai}, 0 quả ${r.khong}, thứ tự ${r.fifo ? 'đúng' : 'SAI'}, ép chốt ${r.xuyen.toFixed(2)} mm, nghỉ s=${r.nghi?.toFixed?.(1)}`); console.log(L.join('\n')); writeFileSync(import.meta.dir + '/s3.log', L.join('\n')); }
