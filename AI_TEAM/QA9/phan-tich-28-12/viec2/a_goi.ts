// Khe thật giữa các chi tiết truyền động (lưới tam giác), nhánh share9.
import { load } from '../viec1/chung';
import { dist } from '../viec1/hinhhoc';
for (const m3 of ['original', 'improved']) {
  const { all } = await load('share9', m3);
  const g = (re: RegExp) => all.filter((p: any) => re.test(p.name));
  console.log('\n==', m3);
  const near = (a: RegExp, b: RegExp, lab: string) => {
    let best: any = [1e9, '', '']; for (const p of g(a)) for (const q of g(b)) if (p !== q) { const r: any = dist(p, q); const d = typeof r === 'number' ? r : r.d ?? r[0]; if (d < best[0]) best = [d, p.name, q.name]; }
    console.log(lab.padEnd(46), best[0] === 1e9 ? 'KHÔNG CÓ CHI TIẾT' : best[0].toFixed(2), best[1], '|', best[2], `(${g(a).length}x${g(b).length})`);
  };
  near(/^f1_pulley_l_lo/, /^M3_(coupl|bearing|coupling)/, 'puly trái dưới – khớp nối/gối M3');
  near(/^f1_pulley_l_lo/, /^M3_coupling/, 'puly trái dưới – khớp nối M3');
  near(/^f1_elev_rail_l/, /^M3_/, 'ray thang trái – cụm M3');
  near(/^f1_elev_rail_l/, /^f1_bslo_shaft/, 'ray thang trái – trục BSLO');
  near(/^f1_elev_rail_r/, /^f1_bslo_shaft/, 'ray thang phải – trục BSLO');
  near(/^M3_tensioner_idler/, /belt/i, 'con lăn căng M3 – đai gần nhất');
  near(/^f1_intake_tensioner_idler/, /^f1_intake_drive_belt_290/, 'con lăn căng rulo – đai 290');
  near(/^f1_rev_gear_bslo/, /^f1_rev_gear_top/, 'hai bánh răng 20T');
  near(/^f1_rev_shaft/, /^f1_rev_gear_bracket/, 'trục đảo chiều – giá');
  near(/^f1_intake_pulley_16t/, /^f1_rev_gear_top/, 'puly 16T – bánh răng đảo');
  near(/^M1_ext_shaft/, /^f1_wheel_left_hub/, 'trục M1 – moay-ơ bánh');
}
