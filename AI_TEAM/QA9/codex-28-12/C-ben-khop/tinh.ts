// Bun, mm N MPa. Mỗi dòng là một trường hợp độc lập.
const {PI, hypot, max, min, sqrt, cos}=Math
const W=3*9.81, T=1100, I=(D:number,d=0)=>PI*(D**4-d**4)/64
const csv=['cum,phien_ban,ca,tham_so,vat_lieu,F_tiet_dien_N,M_Nmm,Q_moi_lo_N,A_mm2,Z_mm3,uon_MPa,cat_MPa,ep_MPa,xe_MPa,tach_MPa,phu_MPa,governs,HSAT,muc,ket_qua,vong_mm']
const fmt=(v:number)=>+v.toPrecision(7)
function test(name:string,v:number,ref:number){
 const err=Math.abs(v/ref-1)
 if(err>1e-6)throw Error(name)
 console.log(name,v,ref,err)
}
function work(m:number,v:number,s:number){return m*v*v/(2*s)}
function acc(g:number,a:number,mu:number){return g*(Math.sin(a)-mu*cos(a))}
function beam(F:number,M:number,L:number,E:number,J:number){
 let d=0
 for(let i=0;i<1000;i++){let x=L*(i+.5)/1000; d+=(F*x+M)*x*L/1000}
 return d/(E*J)
}
test('Năng lượng',work(2,3,.5)*.5,9)
test('Dốc',acc(10,PI/6,0),5)
test('Dầm',beam(12,0,100,2000,1000),2)
const mat=[16,22.5,30],al=[120,200,280],steel=[200,350,500]

function grid(vars:Record<string,number[]>,f:(p:any)=>void,p:any={}){
 const [k]=Object.keys(vars)
 if(!k)return f(p)
 const {[k]:values,...tail}=vars
 for(const v of values)grid(tail,f,{...p,[k]:v})
}
const worst=new Map<string,any>(), spans=new Map<string,number[]>()
function check(id:string,s:string,c:string,p:any,m:string,F:number,M:number,Q:number,A:number,Z:number,t:number,d:number,e:number,peel:number,extra=0,delta?:number){
 const target=c.startsWith('treo')?3:2
 if(m!=='PETG'){extra=max(extra,peel);peel=0}
 const stresses=[M/Z,1.5*F/A,Q/(d*t),Q/(2*e*t),peel,extra]
 const eq=stresses.map((x,i)=>[1,3].includes(i)?sqrt(3)*x:x)
 const demand=max(...eq),mode=['uốn','cắt','ép','xé','tách','phụ'][eq.indexOf(demand)]
 const limits=m==='PETG'?mat:m==='Al'?al:m==='Thép tôi'?[700,850,1000]:steel
 const key=id+' '+s
 if(delta!==undefined){
  let r=spans.get(key)??[Infinity,0]
  spans.set(key,[min(r[0],delta),max(r[1],delta)])
 }
 for(const R of limits){
  const n=R/demand, ok=n>=target?'Đạt cục bộ':'Không đạt'
  const param=Object.entries({...p,R}).map(([a,b])=>a+'='+b).join(' ')
  const row=[id,s,c,param,m,...[F,M,Q,A,Z,...stresses].map(fmt),mode,Number.isFinite(n)?fmt(n):"không tải",target,ok,delta===undefined?'':fmt(delta)]
  csv.push(row.join(','))
  if(!worst.has(key)||worst.get(key).n>n)worst.set(key,{n,row})
 }
}
const ring=(D:number,d:number)=>[PI*(D*D-d*d)/4,I(D,d)*2/D]
const rect=(b:number,h:number)=>[b*h,b*h*h/6]
const washer=(D:number,d=3.4)=>PI*(D*D-d*d)/4
const stop={s:[5,7.5,10],peak:[1,1.5,2]}
const impact=(p:any)=>work(3,.3,p.s/1000)*p.peak
for(const k of [1,3]){
 const c=k===1?'treo tĩnh':'treo giật',P=W*k
 grid({nhanh:[1,1.5,2],r:[15,17.5,20],rc:[8,9,10],goc:[0,15,30],ct:[.20,.22,.24]},p=>{
  const L=P/p.nhanh,U=L*p.r/p.rc/cos(p.goc*PI/180)
  // tổng trị tuyệt đối phản lực trên trục DR, gối y=±49.3
  for(const side of [-1,1]){
   const F=(L*(49.3-side*23)+U*(49.3+side*18))/98.6
   for(const fix of [false,true]){
    const m=fix?'Al':'PETG',s=fix?'sửa':'gốc'
    const [A,Z]=fix?ring(30,24.1):ring(22,16.1)
    check(side>0?'W1 ổ':'W2 ổ',s,c,p,m,F,F*4.3,F,A,Z,5,fix?24:16,2.95,F*4.3/Z)
    const [a,z]=rect(21,4)
    check(side>0?'W1 chân':'W2 chân',s,c,p,m,F,F*7,F/2,a,z,4,3,4.3,F*7/z,F/2/washer(7))
   }
  }
  for(const fix of [false,true]){
   const s=fix?'sửa':'gốc',m=fix?'Al':'PETG'
   const [a,z]=rect(3.2,23.8)
   check('W4 tai',s,c,p,m,U/2,U/2*16.2,U/2,a,z,3.2,fix?5:3,fix?3:1.8,0)
   const B=U*65.5/95 + L*73.5/95
   const w=fix?18:9.5,[A,Z]=rect(16,w),Mb=U*65.5*29.5/95+L*73.5*21.5/95
   const q=B/2+U*21/8*65.5/95
   check('W4 ngang',s,c,p,m,B,Mb,q,A,Z,fix?14.8:6,3,2.3,0,hypot(Mb/Z,U*21/(p.ct*16*w**2)*sqrt(3)))
   const h=16-4.4,wide=fix?18:9.5
   const [an,zn]=rect(max(h,wide),min(h,wide))
   const twist=U*21/(p.ct*max(h,wide)*min(h,wide)**2)
   check('W4 qua lỗ',s,c,p,m,B,Mb,0,an,zn,1,1,1,0,hypot(Mb/zn,twist*sqrt(3)))
   const t=fix?10:5
   if(fix)check('Vít CLP','sửa',c,p,'Thép tôi',q,0,0,PI*3**2/4,1,1,1,1,0)
   check('CLP má',s,c,p,m,B,U*21*65.5/95,q,(10-3.4)*t,t*(10**3-3.4**3)/60,t,3,3.3,0)
   const [aa,zz]=rect(9.5-2.4,16)
   check('W4 neo',s,c,p,m,L,L*21.5,L,aa,zz,16,2.4,3.5,L/washer(8,2.4),L/washer(8,2.4))
  }
  const M=(L*72.3*26.3+U*67.3*31.3)/98.6
  for(const D of [5,12]){
   const z=I(D)*2/D
   check('DR trục',D===5?'gốc':'sửa',c,p,'Thép',L+U,M,0,PI*D*D/4,z,1,1,1,0,hypot(M/z,sqrt(3)*L*p.r/(2*z)))
  }
  const z=I(3)*2/3
  check('Chốt Ø5','sửa',c,p,'Thép',U,U*9.8/4,U/2,2*PI*5**2/4,I(5)*2/5,3.2,5,3,0)
  check('Chốt Ø3','đề xuất',c,p,'Thép',U,U*9.8/4,U/2,2*PI*3**2/4,z,3.2,3,1.8,0)
 })
 grid({lech:[0,5,10],H:[440,600,760],E:[65000,69000,73000],wall:[1,1.25,1.5]},p=>{
  const V=P*Math.tan(p.lech*PI/180),R=V*(p.H-163)/129
  const F=hypot(P,R),M=P*21+R*23
  for(const fix of [false,true]){
   const [A,Z]=rect(30,5),q=(P+M/5.5)/2
   check('W6 đế',fix?'sửa':'gốc',c,p,fix?'Al':'PETG',F,M,R/2,A,Z,5,3,3.8,q/washer(9),q/washer(9))
   const [ak,zk]=rect(30-2*3.4,fix?6:4)
   check('K3 tại W6',fix?'sửa':'gốc',c,p,fix?'Al':'PETG',F,M,R/2,ak,zk,fix?6:4,3,25.3,q/washer(9),q/(PI*9*(fix?6:4))*sqrt(3))
   const [a,z]=rect(2*(30-4.3),3.8)
   check('W6 chốt',fix?'sửa':'gốc',c,p,fix?'Al':'PETG',F,R*14.2,F/2,a,z,3.8,4,9.85,P/a,P/a)
  }
  const J=(22**4-19**4)/12,j=(15**4-(15-2*p.wall)**4)/12
  const l=p.H-420,h=p.H-163
  const delta=beam(V,0,h,p.E,J)+beam(V,0,l,p.E,j)-beam(V,0,l,p.E,J)
  check('Cột','ống giả định',c,p,'Al',V,V*h,0,22**2-19**2,J/11,1,1,1,0,max(V*h*11/J+P/123,V*l*7.5/j+P/(15**2-(15-2*p.wall)**2)),delta)
  const B=V+R
  const [a,z]=rect(16,4.3)
  check('W5','gốc',c,p,'PETG',B,B*32.95/4,B/2,a,z,4.3,4,2.8,B/2/washer(9,4.4))
  check('W5','sửa',c,p,'Al',B,B*32.95/4,B/2,a,z,4.3,4,2.8,B/2/washer(9,4.4))
 })
}
grid({...stop,share:[.25,.5,1],E:[190000,200000,210000]},p=>{
 const F=p.share*hypot(impact(p),W),B=F*29.5/11
 const [A,Z]=ring(26,16.1),M=F*38
 const q=M/(2*17.3)
 check('BX1 cổ','gốc','đâm',p,'PETG',B,M,B,A,Z,5,16,4.95,M/Z)
 for(const fix of [false,true]){
  const t=fix?9:5,[aa,zz]=rect(20.2,t)
  check('BX1 cánh',fix?'sửa':'gốc','đâm',p,fix?'Al':'PETG',F/4,q*5.5,F/4,aa,zz,t,3,2.65,q/washer(8),q/washer(8))
 }
 for(const D of [5,6]){
  const J=I(D),delta=F*18.5**2*29.5/(3*p.E*J)
  check('BX trục',D===5?'gốc':'sửa','đâm',p,'Thép',F,F*18.5,0,PI*D**2/4,J*2/D,1,1,1,0,0,delta)
 }
})
for(const fix of [false,true]){
 const h=26-8*36/228,t=4.5
 check('FA3 bụng',fix?'sửa':'gốc','kẹt',{},fix?'Thép':'PETG',T/228,T,0,t*(h-11),t*(h**3-11**3)/(6*h),t,11,(h-11)/2,0)
}
grid({n:[1,2,4]},p=>{
 for(const id of ['XA1','FA3']){
  const xa=id==='XA1',q=T/(7*p.n)
  for(const fix of [false,true]){
   const t=fix? (xa?4:5):(xa?2:5),e=fix?2.4:.9
   const [a]=rect(xa?13:25,t)
   const Z=t*(xa?13:25)**2/6
   const F=T/(xa?132:228)
   check(id+' horn',fix?'sửa':'gốc','kẹt',p,fix?'Thép':'PETG',F,T,q,a,Z,t,3,e,xa?T/Z:0,q/(t*e))
  }
 }
 for(const id of ['XA2','FA1']){
  const xa=id==='XA2',q=T/(hypot(24.75,5)*p.n)
  for(const fix of [false,true]){
   const e=fix?3:xa?133-(114.5-10.2+24.75+2.7):24.75-2.7-20.75
   const h=xa?6:5.7,t=xa?8:9
   const [a,z]=rect(t,h)
   check(id+' tai',fix?'sửa':'gốc','kẹt',p,fix?'Al':'PETG',q,q*4,q,a,z,t,3,e,0)
  }
 }
})
grid({E:[65000,69000,73000],L:[178,207,242]},p=>{
 const J=I(10,8),[a,z]=ring(19,10.2),q=T/(48-15)
 const delta=beam(0,T,p.L,p.E,J)
 check('S1 ống','gốc','kẹt',p,'Al',0,T,0,PI*9,J/5,1,1,1,0,0,delta)
 for(const fix of [false,true]){
  const m=fix?'Al':'PETG',s=fix?'sửa':'gốc'
  check('XA3 cổ',s,'kẹt',p,m,q,T,q/2,a,z,4.4,3,10.3,T/z)
  const N=T/(26*2),[A,Z]=rect(12-3.4,4)
  check('XA3 bích',s,'kẹt',p,m,N,N*8.5,0,A,Z,4,3,1.8,N/washer(7),N/washer(7))
 }
})
grid({...stop,m:[.1,.25,.5]},p=>{
 const F=impact(p)*p.m/3,M=F*(305.13-54.5)+p.m*9.81*24
 const q=M/26+F/2+p.m*9.81/2
 for(const fix of [false,true]){
  const [A,Z]=rect(6,15-3.4)
  check('P1A',fix?'sửa':'gốc','đâm',p,fix?'Al':'PETG',q,q*4,q,A,Z,6,3,2.8,0,F*15*6/(6*15**2))
 }
})
grid({n:[1,2,4]},p=>{
 const F=2*8,q=F/p.n
 for(const fix of [false,true]){
  const [A,Z]=rect(6.5,3.45)
  check('TH3',fix?'sửa':'gốc','đai',p,fix?'Al':'PETG',F/2,F*11/4,q,A,Z,6.5,3,2.8,0,F/80)
  const [a,z]=rect(2.9,6)
  check('TH1/2 rãnh',fix?'sửa':'gốc','đai',p,fix?'Al':'PETG',q,q*3,q,a,z,2.9,3,3.3,0)
 }
})
grid({...stop,b:[10,40,100]},p=>{
 const F=impact(p)
 // Môi chạm lệch nửa chiều dày
 for(const fix of [false,true]){
  const h=fix?2:.5,[A,Z]=rect(p.b,h)
  check('TB1',fix?'sửa':'gốc','đâm',p,fix?'Al':'PETG',F,F*h/2,F/2,A,Z,3,3,2.3,0,F/A+F*h/2/Z)
 }
})
grid({E:[1800,1950,2100],N:[2,5,10]},p=>{
 const [A,Z]=rect(6,16),F=p.N
 check('XA5 nhánh','gốc','ngõng',p,'PETG',F,F*56,F,A,Z,5,16,3.95,0,0,beam(F,0,56,p.E,6*16**3/12))
 const [a,z]=rect(4.5,6.4)
 check('S3R','gốc','chặn bóng',p,'PETG',F,F*hypot(24.65,18.1),F,a,z,4.5,4,1.725,0,F*17/(6.4*4.5**2/6))
 check('S3R','sửa','chặn bóng',p,'Al',F,F*hypot(24.65,18.1),F,a,z,4.5,4,1.725,0,F*17/(6.4*4.5**2/6))
})
await Bun.write('ket-qua.csv','\uFEFF'+csv.join('\n')+'\n')
const lines=['# Bao bất lợi từng tiết diện','Mỗi hàng lấy HSAT nhỏ nhất trong lưới riêng. Đơn vị N, N·mm, MPa, mm. Cột phụ xem thuyết minh.','|Cụm|Bản|Ca|F|M|Q|Uốn|Cắt|Ép|Xé|Tách|Phụ|HSAT|Mục tiêu|Chi phối|','|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|']
for(const [key,{row:r,n}] of worst){
 lines.push('|'+[0,1,2,5,6,7,10,11,12,13,14,15,17,18,16].map(i=>typeof r[i]==='number'?+r[i].toFixed(3):r[i]).join('|')+'|')
 console.log(key,n.toFixed(3),r[16],spans.get(key)??'')
}
await Bun.write('bao-tiet-dien.md',lines.join('\n')+'\n')
console.log(csv.length-1)



