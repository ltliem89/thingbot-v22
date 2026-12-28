import {readdirSync,readFileSync} from "node:fs";
for (const f of readdirSync(".").filter(x=>x.endsWith(".csv"))){
 const s=readFileSync(f,"utf8").trim().split(/\r?\n/),r=s.map(x=>x.slice(1,-1).split('","'));
 if(r.some(x=>x.length!=r[0].length)||s.some(x=>/NaN|Infinity|undefined/.test(x)))throw Error(f)
 console.log(f,r.length-1,r[0].length);
 if(f=="ket-qua.csv"){
 const v=r.slice(1);
 for(const x of v)if(!x[16]||!x[1]||!(Number(x[19])>=Number(x[14])))throw Error(x.join())
 console.log("Đếm theo dòng kiểm",v.reduce((c,x)=>(c[x[15]]=(c[x[15]]||0)+1,c),{}))
 }
}
const report=readFileSync('BAO-CAO.md','utf8').trim().split(/\r?\n/);
if(report.length>80)throw Error('report')
console.log('Số dòng báo cáo',report.length)