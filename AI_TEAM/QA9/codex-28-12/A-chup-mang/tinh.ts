const rad=Math.PI/180,g=9810,k=2/3, clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(x,b))
function line(x,z,X,Z){
 const dx=X-x,dz=Z-z
 return {x,z,dx,dz,q:1/(dx*dx+dz*dz),lo:Math.min(x,X),hi:Math.max(x,X),top:Math.max(z,Z)}
}
function body(a,L=60,B=25,W=46.1,holes=true){
 const c=Math.cos(a*rad),s=Math.sin(a*rad),C=Math.cos((a+B)*rad),S=Math.sin((a+B)*rad)
 const x=114.5+132.3*c-1.5*s,z=255-132.3*s-1.5*c
 const at=(t,n)=>[x+t*C+n*S,z-t*S+n*C]
 const seg=(t,n,u,m)=>line(...at(t,n),...at(u,m))
 const base=(u,v)=>line(114.5+u*c-1.5*s,255-u*s-1.5*c,114.5+v*c-1.5*s,255-v*s-1.5*c)
 const tb=(-14.3-(W+2.9)*Math.sin(B*rad))/Math.cos(B*rad)
 const walls=[seg(0,0,L,0),seg(2,W,L-1,W),seg(tb,W+2.9,L,W+2.9),seg(2,W,2,W+2.8),seg(L-1,W,L-1,W+2.8),seg(L,W+2.9,L,W+4.9),seg(L,0,L,-2)]
 const chute=(holes?[[5,18],[30,40],[52,62],[74,84],[96,132]]:[[5,132]]).map(([u,v])=>base(u,v))
 return {c,s,C,S,x,z,L,walls,chute,tip:at(L,-2),at}
}
function params(i){
 const pick=(p)=>i===0?1:Math.floor((i*p%1009)/1009*3)
 return {r:[19.75,20,20.3][pick(383)],v:[100,225,350][pick(149)],mu:.1+.2*pick(593),ep:.45+.175*pick(73),ef:.1+.15*pick(457),es:.5+.15*pick(263),rr:.01+.02*pick(839),da:2*pick(617)-2,spin:pick(953)/2}
}
function field(d,led){
 let o=145+d,arr=[],add=(x,z,X,Z)=>arr.push(line(o+x,z,o+X,Z))
 const tiers=[[0,15],[35,50],[70,95],[105,130],[140,160]]
 for(let [u,h] of tiers){add(u,0,u,h);add(u,h,400-u,h);add(400-u,h,400-u,0)}
 if(led)for(let [u,h] of [[3,15],[43,95],[80,130]]){
 add(u,h-4,u,h+4);add(u,h+4,u+44,h+4);add(u,h-4,u+44,h-4);add(u+44,h-4,u+44,h+4)}
 return arr
}
function ball(b,p){let {c,s}=b,h=p.r-1.5
 return {x:114.5+5*c+h*s,z:255-5*s+h*c,v:p.v*c,w:-p.v*s,u:p.v*p.spin,out:false}}
function hit(m,l,r,p,e){
 if(m.x<l.lo-r||m.x>l.hi+r||m.z>l.top+r)return
 let t=clamp(((m.x-l.x)*l.dx+(m.z-l.z)*l.dz)*l.q,0,1)
 let x=m.x-l.x-t*l.dx,z=m.z-l.z-t*l.dz,H=x*x+z*z
 if(H>=r*r)return
 let h=Math.sqrt(H),nx=x/h,nz=z/h
 m.x+=(r-h)*nx;m.z+=(r-h)*nz
 let vn=m.v*nx+m.w*nz
 if(vn>=0)return
 let j=-vn*(1+(vn< -20?e:0))
 let f=clamp((m.u-m.v*nz+m.w*nx)/(1+1/k),-p.mu*j,p.mu*j)
 m.v+=j*nx+f*nz;m.w+=j*nz-f*nx;m.u-=f/k
 if(vn>=-20){
 let du=clamp(m.u,-p.rr*j/k,p.rr*j/k)
 m.u-=du
 }
}
const floor=line(-5000,0,5000,0)
function step(m,b,p,dt){
 m.w-=g*dt;m.x+=m.v*dt;m.z+=m.w*dt
 if(m.z>b.tip[1]-p.r-2){
 for(let l of b.chute)hit(m,l,p.r,p,p.ep)
 for(let i=0;i<b.walls.length;i++)hit(m,b.walls[i],p.r,p,i===1||i===3||i===4?p.ef:p.ep)
 }
 if(!m.out&&(m.x-b.x)*b.C-(m.z-b.z)*b.S>=b.L){m.out=true;m.vx=m.v;m.vz=m.w}
}
function run(b,p,d=-1,led=true,dt=.0005){
 let m=ball(b,p),ls=d<0?[]:field(d,led),rest=0
 for(let i=0;i<6/dt;i++){
 step(m,b,p,dt)
 if(m.z<181)for(let l of ls)hit(m,l,p.r,p,p.es)
 if(m.z<=p.r)hit(m,floor,p.r,p,p.es)
 if(d>=0&&m.z<40&&m.x<145+d-22&&m.v<=0||m.x< -200||m.x>800)break
 if(Math.abs(m.v)+Math.abs(m.w)+Math.abs(m.u)<3){if(++rest*dt>.04){
 let u=m.x-145-d,h=m.z-p.r
 m.stop=true
 m.score=d<0?+(Math.abs(m.x-145-300)<=300-p.r):[0,15,95,130].findIndex((z,i)=>i>0&&Math.abs(h-z-(led?4:0))<.4&&u>=(led?[0,3,43,80]:[0,0,70,105])[i]&&u<[0,35,105,140][i])
 break
 }}else rest=0
 }
 return m
}
function clear(b,d,led){
 // lower edge of hood and chute versus the upper envelope
 for(let i=0;i<=b.L;i+=.5){
 let [x,z]=b.at(i,-2),u=x-145-d
 if(z<=Math.max(u>=0?15:0,u>=35?50:0,u>=70?95:0,u>=105?130:0,u>=140?160:0,led&&u>=3?19:0,led&&u>=43?99:0,led&&u>=80?134:0))return false
 }return true
}
function scan(a,target,start,end,inc,n,led=true,L=60,B=25,W=46.1,holes=true,dt=.0005){
 let bs=[-2,0,2].map(t=>body(a+t,L,B,W,holes)),rows=[]
 for(let d=start;d<=end;d+=inc){
 if(d>=0&&bs.some(b=>!clear(b,d,led)))continue
 let ok=0,exit=0,vx=[],vz=[],stop=0
 for(let i=0;i<n;i++){
 let p=params(i),m=run(bs[p.da/2+1],p,d,led,dt)
 if(m.out){exit++;vx.push(m.vx);vz.push(m.vz)}
 if(m.stop)stop++
 if(m.score===target&&m.out)ok++
 }
 let stats=A=>{A.sort((a,b)=>a-b);return [.05,.5,.95].map(q=>Math.round(A[Math.floor(q*A.length)]??0))}
 rows.push([target,a,d,+led,L,B,W,+holes,dt,n,ok,exit,stop,...stats(vx),...stats(vz)])
 }
 return rows
}
const mode=Bun.argv[2]
let data=[]
function add(...args){let r=scan(...args);data.push(...r);console.log(args.slice(0,3),r.sort((a,b)=>b[10]-a[10]).slice(0,2).map(x=>x.join(',')))}
if(mode==='grid'){
 add(70,1,-1,-1,1,1009)
 for(let led of [true,false]){
 add(36,2,0,180,4,120,led);add(20,3,0,180,4,120,led)
 for(let a=40;a<=80;a+=5)add(a,1,0,200,5,80,led)
 }}
if(data.length)await Bun.write(mode+'.csv',data.map(x=>x.join(',')).join('\n')+'\n')
if(mode==='fine'||mode==='check'){
 for(let [a,t,d] of [[36,2,74],[20,3,46],[65,1,35],[36,2,48],[20,3,40],[70,1,-1]]){
 let led=!(a===36&&d===48||a===20&&d===40)
 if(mode==='fine'&&d>0)add(a,t,d-10,d+10,2,303,led)
 else if(mode==='check'){
 for(let dt of [.001,.0005,.00025])add(a,t,d,d,1,1009,led,60,25,46.1,true,dt)
 add(a,t,d,d,1,303,led,60,25,46.1,false)
 }
 }}
if(mode==='alt'){
 for(let [L,B,W] of [[50,20,44],[55,22,45],[60,20,46.1],[60,30,48],[65,25,48],[70,30,44],[55,15,46.1]]){
 for(let [a,t,d] of [[70,1,-1],[36,2,74],[20,3,46]])add(a,t,d,d,1,303,true,L,B,W)
 }}
if(mode!=='grid'&&data.length)await Bun.write(mode+'.csv',data.map(x=>x.join(',')).join('\n')+'\n')
// Xung pháp tuyến giữa hai bóng đồng khối lượng, tiếp xúc trơn.
function train(a,p,gap,e){
 let b=body(a+p.da),q=[],next=0,done=0,contacts=0,dt=.0005
 for(let it=0;it<12000&&done<9;it++){
 if(next<9&&it*dt>=next*(2*p.r+gap)/p.v){
 let m=ball(b,p)
 if(q.every(o=>(o.x-m.x)**2+(o.z-m.z)**2>=4*p.r*p.r)){q.push(m);next++}
 }
 for(let m of q)step(m,b,p,dt)
 for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){
 let m=q[i],n=q[j],x=m.x-n.x,z=m.z-n.z,h=Math.hypot(x,z)
 if(h>=2*p.r)continue
 contacts++;x/=h;z/=h
 let u=Math.max(0,-(1+e)*((m.v-n.v)*x+(m.w-n.w)*z)/2)
 for(let [o,f] of [[m,1],[n,-1]]){
 o.x+=f*x*(p.r-h/2);o.z+=f*z*(p.r-h/2);o.v+=f*x*u;o.w+=f*z*u}
 }
 q=q.filter(m=>{if((m.x-b.x)*b.C-(m.z-b.z)*b.S>b.L+2*p.r){done++;return false}return true})
 }
 return [done,contacts]
}
if(mode==='train'){
 let out='goc,D_mm,khe_cap_mm,e_bb,n,du_9,so_va_cham\n'
 for(let a of [20,36,70])for(let r of [19.75,20,20.3])for(let gap of [0,2,4])for(let e of [.45,.625,.8]){
 let ok=0,h=0
 for(let i=0;i<45;i++){let [n,c]=train(a,{...params(i),r},gap,e);ok+=+(n===9);h+=c}
 out+=[a,2*r,gap,e,45,ok,h].join(',')+'\n'
 }
 await Bun.write('day.csv',out)
}
function tests(){
 for(let dt of [.001,.0005,.00025]){
 let m={x:0,z:20,v:0,w:0,u:0},b=body(30),l=line(-1000,0,2000,0)
 let energy=0,slide=0
 for(let mu of [.1,.5]){
 m={x:0,z:20,v:0,w:0,u:0}
 for(let i=0;i<Math.round(.2/dt);i++){
 m.v+=g*b.s*dt;m.w-=g*b.c*dt;m.x+=m.v*dt;m.z+=m.w*dt
 hit(m,l,20,{mu,rr:0},0)
 }
 if(mu===.1)slide=m.v/(.2*g*(b.s-mu*b.c))-1
 else energy=(m.v*m.v+k*m.u*m.u)/(2*g*b.s*m.x)-1
 }
 let n=Math.round(1/dt),y=0
 for(let i=0;i<n;i++)y+=(1-(i+.5)/n)**2/n
 console.log(dt,energy,slide,3*y-1)
 }}
if(mode==='test')tests()
if(mode==='sum'){
 let s='loai,dich,goc_deg,d_mm,tam,L_mm,gap_deg,long_mm,lo,dt_s,N,dat,ra,dung,vx05,vx50,vx95,vz05,vz50,vz95\n'
 for(let f of ['grid','fine','check','alt','extra','tune'])for(let row of (await Bun.file(f+'.csv').text()).trim().split('\n'))s+=f+','+row+'\n'
 await Bun.write('ket-qua.csv',s)
}
if(mode==='diag'){
 for(let [a,d] of [[36,74],[20,46],[65,35],[70,-1]]){
 let X=[],Y=[],near=0,back=0,blocked=0
 for(let i=0;i<1009;i++){
 let p=params(i),b=body(a+p.da),m=run(b,p,d)
 if(!m.stop)continue
 X.push(m.x-145-d)
 let t=(m.x-b.x)*b.C-(m.z-b.z)*b.S-b.L,n=(m.x-b.x)*b.S+(m.z-b.z)*b.C
 Y.push(t)
 if(t<p.r)near++
 if(m.x<145)back++
 if(Math.hypot(t,Math.max(Math.abs(n-p.r),Math.abs(n-46.1+p.r)))<p.r+19.75)blocked++
 }
 for(let A of [X,Y]){A.sort((a,b)=>a-b);console.log(a,A.length,A[0],A[A.length>>1],A.at(-1))}
 console.log({near,back,blocked})
 }
}

if(mode==='extra'){
 for(let a of [15,20,25,30,35])add(a,1,80,360,10,45)
 for(let [a,t,d] of [[70,1,-1],[36,2,74],[20,3,46]]){
 add(a,t,d,d,1,303)
 add(a,t,d,d,1,1009,true,60,20,46.1)
 }
 await Bun.write('extra.csv',data.map(x=>x.join(',')).join('\n')+'\n')
}
if(mode==='tune'){
 add(20,3,34,62,2,303,true,60,20,46.1)
 let d=data.slice().sort((a,b)=>b[10]-a[10])[0][2]
 add(20,3,d,d,1,1009,true,60,20,46.1)
 await Bun.write('tune.csv',data.map(x=>x.join(',')).join('\n')+'\n')
}

if(mode==='withdraw'){
 let rows=['goc,d,tam,n,dat,roi_han,giu_sau_rut,chan_bong_sau']
 for(let [a,d,t,led] of [[36,74,2,1],[20,46,3,1],[65,35,1,1],[36,48,2,0],[20,40,3,0]]){
 let ls=field(d,led),ok=0,full=0,keep=0,block=0
 for(let i=0;i<1009;i++){
 let p=params(i),b=body(a+p.da),m=run(b,p,d,led)
 if(m.score!==t||!m.out)continue
 ok++
 let dist=(m.x-b.x)*b.C-(m.z-b.z)*b.S-b.L,n=(m.x-b.x)*b.S+(m.z-b.z)*b.C
 if(dist>=p.r)full++
 if(Math.hypot(dist,Math.max(Math.abs(n-19.75),Math.abs(n-46.1+19.75)))<p.r+19.75)block++
 for(let j=0;j<2000;j++){
 m.w-=g*.0005;m.x+=m.v*.0005;m.z+=m.w*.0005
 for(let l of ls)hit(m,l,p.r,p,p.es)
 if(m.z<p.r+[0,15,95,130][t]-1)break
 }
 if(Math.abs(m.z-p.r-[0,15,95,130][t]-4*led)<.4&&Math.abs(m.v)+Math.abs(m.w)+Math.abs(m.u)<3)keep++
 }
 rows.push([a,d,led,1009,ok,full,keep,block].join(','))
 }
 console.log(rows);await Bun.write('rut.csv',rows.join('\n')+'\n')
}
