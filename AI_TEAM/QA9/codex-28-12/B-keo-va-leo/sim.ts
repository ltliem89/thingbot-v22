 // Bun. SI trong động lực học, mm trong hình học. Mỗi nhóm có cột riêng.
const g=9.81,R=.0325,b=.122,rad=Math.PI/180,ms=[2.5,3,3.3],levels=[0,1,2],volts=[6,7.4,8.4],drops=[.3,.9,1.5],mus=[.4,.65,.9]
const models=[{id:"yeu",V:7.4,T:.145,n:90},{id:"khoe",V:6,T:.245,n:120}]
let rows:any[]=[]
function put(group:string,data:any){rows.push({group,...data})}
function motor(d:typeof models[number],U:number,j=1){
 const k=U/d.V,weak=d.id=="yeu",I0=weak?[.05,.12,.2][j]:.1,Is=k*(weak?[.6,1.2,1.8][j]:1)
 return {T:d.T*k,w:d.n*k*Math.PI/30,I:(q:number)=>I0+(Is-I0)*Math.min(1,Math.max(0,q))}
}
// Kiểm tra trước các lượt khảo sát.
function check(test:string,sim:number,exact:number){
 let err=Math.abs(sim/exact-1);put("test",{test,sim,exact,err});if(err>1e-5)throw Error(test)
}
let energy=0,v=0,defl=0,s=0
for(let i=0;i<10000;i++){
 const dt=.0001,x=(i+.5)*dt
 energy+=3*g*(2*(i+.5)*dt)*dt
 const a=g*(Math.sin(Math.PI/6)-.2*Math.cos(Math.PI/6))
 s+=(v+a*dt/2)*dt;v+=a*dt
 defl+=10*(1-x)**2/200*dt
}
check("W_J",energy,3*g);check("doc_m",s,g*(.5-.1*Math.sqrt(3))/2);check("dam_m",defl,10/600)
// nghiệm tích phân theo thời gian, giới hạn lực tiếp xúc bằng chuyển tải dọc
function run(m:number,M:ReturnType<typeof motor>,mu:number,c:number,x:number,z:number,L:number,y:number,cs:number,k:number,trace=false,dt=.002){
 const W=m*g,f=1-(x+70)/L,h=z/L,F=2*M.T/R,V=M.w*R
 const am=F/m-c*g,ag=g*(mu*f-c)/(1-mu*h),tip=g*(1-f)/h
 const a0=Math.min(am,ag,tip),brake=g*(mu*f+c)/(1+mu*h)
 let speed=0,dist=0,angle=0,omega=0,t90=-1,t1m=-1
 const load=W*(f*c*b+(1-f)*cs*Math.hypot(L,y)/1000),J=m*((k/1000)**2+((x+70)/1000)**2)
 const turnF=Math.min(F,mu*f*W),turnQ=load/(F*b),q=c*W/F
 for(let i=0;i<Math.round(10/dt);i++){
  const t=i*dt,a=Math.min(am-F*speed/(m*V),ag,tip)
  const alpha=Math.max(0,(Math.min(turnF,F*(1-omega*b/V))*b-load)/J)
  if(trace&&i%Math.round(.1/dt)==0)put("trace",{...traceInfo,t,speed,dist,a,omega,angle,drive_A:M.I((a+c*g)*m/F)})
  dist+=(speed+a*dt/2)*dt;speed+=a*dt;angle+=(omega+alpha*dt/2)*dt;omega+=alpha*dt
  if(angle>=Math.PI/2&&t90<0)t90=t+dt
  if(dist>=1&&t1m<0)t1m=t+dt
 }
 return {f,am,ag,a0,brake,tip,speed,t1m,q,drive_A:M.I(q),qStart:(a0+c*g)*m/F,start_A:M.I((a0+c*g)*m/F),stall_A:M.I(1),load,turnQ,turn_A:M.I(omega?turnQ:1),omega,t90}
}
let traceInfo:any
const mid=run(3,motor(models[0],6.5),.65,.04,6,120,150,109,.08,110)
check("v_mps",mid.speed,motor(models[0],6.5).w*R*(1-mid.q))
check("dt_v",mid.speed,run(3,motor(models[0],6.5),.65,.04,6,120,150,109,.08,110,false,.001).speed)
for(const d of models)for(const m of ms)for(const B of volts)for(const D of drops){
 const U=B-D,M=motor(d,U),base={motor:d.id,m,B,D,U},nom=B==7.4&&D==.9&&m==3
 for(const mu of mus)for(const j of levels){
 const c=[.02,.04,.08][j],cs=[.03,.08,.18][j],k=[90,110,130][j]
 traceInfo=base
 const result=run(m,M,mu,c,6,120,150,109,cs,k,nom&&mu==.65&&j==1)
 put("drive",{...base,mu,c,cs,k,...result,drive_low:motor(d,U,0).I(result.q),drive_high:motor(d,U,2).I(result.q)})
 // Gờ vuông, tiếp cận chậm, hai caster cùng chạm. Bánh sau chủ động xoay quanh cạnh.
 for(const rc of [10,13,16]){
 const slope=(r:number)=>Math.sqrt(4*r-4)/(r-2),f=result.f
 const front=m*g*((1-f)*slope(rc)+c),rear=m*g*(f*slope(32.5)+c)
 const cap=Math.min(mu*f*m*g,2*M.T/R)
  function climbTime(radius:number,share:number){
  let rem=Math.sqrt(4*radius-4),t=0,v=0
  while(rem>0 && t<2){
   const force=Math.min(mu*f*m*g,2*M.T/R*(1-v/(M.w*R)))
   const a=force/m-g*(c+share*rem/Math.sqrt(radius**2-rem**2))
   v+=a*.0001;if(v<=0)return -1
   rem-=v*.1;t+=.0001
  }
  return rem>0?-1:t
 }
 put("step",{caster_s:climbTime(rc,1-f),wheel_s:climbTime(32.5,f),...base,mu,c,rc,front,rear,cap,qFront:front*R/(2*M.T),qRear:rear*R/(2*M.T),front_A:M.I(front*R/(2*M.T)),rear_A:M.I(rear*R/(2*M.T)),okFront:+(cap>=front),okRear:+(cap>=rear)})
 }}
 for(const j of levels)for(const n of [1,2])for(const r of [15.5,16,17]){
 const eta=[.55,.7,.85][j],W=m*g,T=W*r/1000/(8*n*eta),q=T/M.T
 if(n==2)for(const G of [8,10,12]){const frac=q*8/G;put("gear",{...base,G,n,r,eta,frac,time260:frac>=1?-1:260*G*n/(M.w*(1-frac)*r)})}
 const rate=M.w*Math.max(0,1-q)*r/(8*n),best=1000*M.T*M.w*eta/(4*W)
 const ratio=W*r/1000/(n*eta*.5*M.T)
 for(const H of [5,10,20,70,80,90,260,355,380]){
 let t=0,lift=0
 if(rate)while(lift<H){let step=Math.min(.02,(H-lift)/rate);lift+=rate*step;t+=step;if(H-lift<1e-8)break}
 else t=-1
 const out={...base,n,r,eta,H,T,q,M4_low:motor(d,U,0).I(q),M4_high:motor(d,U,2).I(q),M4_A:M.I(q),cable_N:W/n,cableUpper_N:W/(n*eta),rate,t,best_s:H/best,ratio50:ratio,latest:t<0?-1:150-1.3*t}
 put("lift",out)
 if(r==16&&j==1)for(const prep of [3,6,10])put("clock",{...out,prep,latest:t<0?-1:150-1.3*(prep+t)})
 }}
 // pin, chute sur résistance commune résolue par dichotomie
 for(const j of levels)for(const Rp of [.08,.18,.35])for(const mode of ["M3","MG"])for(const state of ["roule","depart","bloc"]){
 const aux=[.1,.2,.35][j],servo=[.5,1.2,2.5][j],q3=[.2,.5,1][j],c=[.02,.04,.08][j]
 function demand(A:number){
 const u=Math.max(0,B-D-Rp*A),mot=motor(d,u,j)
 const wheel=state=="roule"?c*m*g*R/(2*mot.T):1
 return 2*mot.I(wheel)+aux+(mode=="MG"?servo:mot.I(state=="bloc"?1:q3))
 }
 let lo=0,hi=30
 for(let l=0;l<50;l++){let a=(lo+hi)/2;if(a>demand(a))hi=a;else lo=a}
 put("power",{...base,j,Rp,mode,state,aux,servo,q3,total_A:hi,sag_V:Rp*hi,bus_V:B-Rp*hi,tt_V:B-Rp*hi-D})
 }
}
for(const m of ms)for(const x of [-34,-14,6,26])for(const y of [-20,0,20])for(const z of [100,120,140]){
 const cg={m,x,y,z}
 for(const offset of [-10,0,10])for(const pose of ["gap","co","mang","ca2"])for(const p of levels){
 const L=150+offset,cy=109+offset
 const arm=pose=="co"||pose=="ca2"?[.08,.16,.24][p]*228/m:0
 const chute=pose=="mang"||pose=="ca2"?[.05,.1,.15][p]*[66,90,114][p]/m:0
 for(const a of (arm?[6.5,90,-6.2]:[154]))for(const u of (chute?[20,36,70]:[-90])){
 const X=x+arm*(Math.cos(a*rad)-Math.cos(154*rad))+chute*Math.cos(u*rad)
 const Z=z+arm*(Math.sin(a*rad)-Math.sin(154*rad))-chute*(1+Math.sin(u*rad))
 const f=1-(X+70)/L,side=122*f+cy*(1-f)-Math.abs(y)
 put("tip",{...cg,offset,pose,p,a,u,X,Z,f,accTip:g*(X+70)/Z,stopTip:g*(L-X-70)/Z,sideTip:g*side/Z,brakeMax:g*(.9*f+.08)/(1+.9*Z/L),accMax:g*(.9*f-.02)/(1-.9*Z/L)})
 }}
 for(const H of [0,5,10,20,70,80,90,260,355,380]){
 const h=650-H,dx=x+124,D=Math.hypot(dx,y),l=Math.hypot(h-z,D),theta=Math.atan2(D,h-z)
 // projection du coin le plus bas d'une boîte enveloppe avant
 const edge=(257*dx+133*Math.abs(y))/D
 const clear=(a:number)=>650-h*Math.cos(a)-edge*Math.sin(a)
 const worst=Math.min(2*theta,Math.atan2(edge,h))
 put("hang",{...cg,H,minH:650-Math.sqrt(650**2-edge**2),targetH:650-Math.sqrt(390**2-edge**2),theta:theta/rad,peak:2*theta/rad,period:2*Math.PI*Math.sqrt(l/1000/g),swing_mm:2*D,clear_eq:clear(theta),clear_min:clear(worst),dyn_N:m*g*(3-2*Math.cos(theta))})
 }
}
for(const m of ms)for(const n of [1,2])for(const r of [15.5,16,17])for(const tooth of [8,9,10])for(const gap of [0,.5,1])for(const stop_mm of [.2,.5,1]){
 const fall=gap*2*Math.PI*r/(18*n),pawl=m*g*r/(n*tooth)
 put("pawl",{m,n,r,tooth,gap,stop_mm,fall,pawl,mean_N:pawl*(1+fall/stop_mm)})
}
for(const hook of [0,20,40])for(const H of [0,5,10,20,70,80,90,260,355,380])put("mast",{hook,H,extension:210-hook-H,overlap:Math.min(420,650-hook-H)-Math.max(20,240-hook-H),bottom:240-hook-H})
for(const d of models){
 const motor=d.id,N={motor,m:3,B:7.4,D:.9}
 for(const H of [70,80,90,260,355,380]){
 show("clock",{...N,n:2,r:16,eta:.7,H,prep:6},"t latest M4_low M4_high")
 show("hang",{H},"clear_min minH targetH")
 }
 show("step",{...N,c:.04,mu:.65,rc:13},"caster_s wheel_s")
 show("drive",{...N,c:.04,mu:.65},"drive_low drive_high")
 show("drive",{motor},"t90");show("gear",{motor,G:12},"frac time260");show("gear",{motor,G:12,m:3,B:7.4,D:.9,r:16,eta:.7},"frac time260")
 show("lift",{motor,m:3.3,B:6,D:1.5,n:2,eta:.55,r:17,H:80},"t latest")
}
// Cas nominal, enveloppes de charge et diagnostic de synthèse.
function pick(group:string,filter:any){return rows.filter(r=>r.group==group&&Object.keys(filter).every(k=>r[k]===filter[k]))}
function show(group:string,filter:any,keys:string){
 const a=pick(group,filter)
 console.log(group,JSON.stringify(filter),a.length,keys.split(" ").map(k=>{
 const nums=a.map(r=>r[k]);return k+"="+[...new Set([Math.min(...nums),Math.max(...nums)])].map(t=>+t.toFixed(5)).join("..")}).join(" "))
}
for(const d of models){
 const motor=d.id,N={motor,m:3,B:7.4,D:.9},A={...N,c:.04,mu:.65}
 show("drive",A,"speed t1m am ag a0 brake q drive_A qStart start_A stall_A load turnQ turn_A omega t90")
 show("drive",{motor,m:3,c:.04},"speed am ag a0 t90")
 for(const m of ms)show("drive",{...A,m},"speed a0 q")
 show("step",{...A,rc:13},"front rear cap qFront qRear front_A rear_A")
 for(const n of [1,2]){
 const C={...N,n,r:16,eta:.7}
 show("lift",{...C,H:260},"q T M4_A t best_s ratio50 latest")
 show("clock",{...C,H:10,prep:6},"t latest")
 for(const m of ms)show("lift",{...C,H:260,m},"q t")
 }
 show("lift",{motor,H:260},"best_s")
 show("lift",{motor,H:260,m:3.3,B:6,D:1.5,eta:.55,r:17,n:2},"best_s ratio50 q t")
 for(const mode of ["M3","MG"])for(const state of ["roule","depart","bloc"]){
 show("power",{...N,mode,state,j:1,Rp:.18},"total_A sag_V bus_V")
 show("power",{motor,mode,state,B:6,D:.3,j:2,Rp:.35,m:3},"total_A sag_V bus_V")
 }}
for(const pose of ["gap","co","mang","ca2"]){
 show("tip",{pose,m:3,x:6,z:120,y:0,offset:0,p:1},"X Z accTip stopTip sideTip")
 show("tip",{pose},"f accTip stopTip sideTip")
}
for(const H of [0,10,20,260]){
 show("hang",{H,m:3,x:6,z:120,y:0},"theta peak period swing_mm clear_eq clear_min dyn_N")
 show("hang",{H},"theta clear_eq clear_min")
}
show("pawl",{m:3,n:2,r:16,tooth:9},"fall pawl mean_N")
for(const r of pick("test",{}))console.log(r.test,r.err)
const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))]
const labels:Record<string,string>={X:"cgX_mm",Z:"cgZ_mm",T:"torque_Nm",U:"motor_V",u:"chute_deg"}
const csv=(v:any)=>typeof v=="number"?Number(v.toPrecision(9)):v??""
await Bun.write("ket-qua.csv",[keys.map(k=>labels[k]??k).join(","),...rows.map(row=>keys.map(k=>csv(row[k])).join(","))].join("\n")+"\n")
console.log(rows.length)




const [header,...records]=(await Bun.file("ket-qua.csv").text()).trim().split("\n")
const fields=header.toLowerCase().split(",")
if(new Set(fields).size!==fields.length||records.length!==rows.length||records.some(r=>r.split(",").length!==fields.length||/NaN|Infinity/.test(r)))throw Error("CSV")
console.log("CSV OK",records.length)
