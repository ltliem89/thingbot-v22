// Bản chép từ AI_TEAM/QA9/codex-28-12/D-nui-that/sim.ts, thêm chế độ 'am': d âm vì chỗ chạm núi thật của xe là vách khay TB1 (x=129), không phải rulo (x=145).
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
const profile=(await Bun.file("C:/3D/CHE-TAO-QA9/kiem_tra/nui/nui.json").json()).mat_cat_r_z
// Tọa độ thế giới có gốc tại tâm núi. Tốc độ quay lưu dưới dạng R omega.
let bad=false,deep=0,pair=false
function hit(m,x,y,z,p,e,b=null){
 let r=b?40:20,h=x*x+y*y+z*z
 if(h>=r*r)return
 h=Math.sqrt(h);deep=Math.max(deep,r-h)
 if(h<r-3){if(!bad)pair=!!b;bad=true;return}
 x/=h;y/=h;z/=h
 let n=b?2:1,l=(r-h)/n
 m.x+=l*x;m.y+=l*y;m.z+=l*z
 if(b){m.sleep=false;b.x-=l*x;b.y-=l*y;b.z-=l*z;b.sleep=false}
 let u=m.u-(b?b.u:0),v=m.v-(b?b.v:0),w=m.w-(b?b.w:0),vn=x*u+y*v+z*w
 if(vn>=0)return
 let j=-vn*(vn< -20?1+e:1)/n
 let a=m.a+(b?b.a:0),c=m.c+(b?b.c:0),d=m.d+(b?b.d:0)
 let U=u-vn*x-c*z+d*y,V=v-vn*y-d*x+a*z,W=w-vn*z-a*y+c*x
 let f=-Math.min(1/(n*(1+1/k)),p.mu*j/(Math.sqrt(U*U+V*V+W*W)||1))
 U*=f;V*=f;W*=f
 let A=(z*V-y*W)/k,C=(x*W-z*U)/k,D=(y*U-x*V)/k
 if(!b&&vn>=-20){
 let dot=a*x+c*y+d*z;a-=dot*x;c-=dot*y;d-=dot*z
 let t=Math.min(1,p.rr*j/k/(Math.sqrt(a*a+c*c+d*d)||1))
 A-=a*t;C-=c*t;D-=d*t
 }
 m.a+=A;m.c+=C;m.d+=D
 U+=j*x;V+=j*y;W+=j*z;m.u+=U;m.v+=V;m.w+=W
 if(b){b.u-=U;b.v-=V;b.w-=W;b.a+=A;b.c+=C;b.d+=D}
}
// Khoảng cách có dấu tới đường đồng mức vuông bo góc
function contour(x,y,r){
 let H=r>=148?100:r>=71?65:r>=58?35:0
 let B=H?40:r
 let a=Math.abs(x)-r+B,b=Math.abs(y)-H
 if(a<=0||b<=0)return Math.max(a,b)-B
 return Math.sqrt(a*a+b*b)-B
}
function mountain(m,p){
 if(m.z<20)hit(m,0,0,m.z,p,p.es)
 if(m.z>182)return
 let x=m.x,y=m.y
 for(let i=1;i<profile.length;i++){
 let P=profile[i-1],Q=profile[i],z=P[1]+p.err,Z=Q[1]+p.err
 if(m.z>Math.max(z,Z)+20||m.z<Math.min(z,Z)-20)continue
 let a=contour(x,y,P[0]),b=contour(x,y,Q[0])
 if(Math.min(a,b)>20||Math.max(a,b)<-20)continue
 let dx=b-a,dz=Z-z,t=clamp(((m.z-z)*dz-a*dx)/(dx*dx+dz*dz||1),0,1)
 let h=a+t*dx,w=m.z-z-t*dz
 if(h*h+w*w>=400)continue
 let u=1,v=0
 if(Math.abs(y)>35||P[0]<=30||Math.abs(x)<35){
 let A=(contour(x+.001,y,P[0])-a)*(1-t)+(contour(x+.001,y,Q[0])-b)*t
 let B=(contour(x,y+.001,P[0])-a)*(1-t)+(contour(x,y+.001,Q[0])-b)*t
 let L=Math.sqrt(A*A+B*B)||1;u=A/L;v=B/L
 }else u=Math.sign(x)
 hit(m,h*u,h*v,w,p,p.es)
 }
}
function pose(a,d,q){
 let b=body(a),C=Math.cos(q*rad),S=Math.sin(q*rad)
 { // THÊM (Claude): xe lệch hướng YAW độ quanh vít cữ trái (140, 93), lệch ngang LAT mm
 const c=Math.cos((q+YAW)*rad),s=Math.sin((q+YAW)*rad);return {...b,C0:c,S0:s,X:-418-d+210-(210*c-93*s),Y:-100+93+LAT-(210*s+93*c)}}
}
function world(b,x,y){return [b.X+(x+70)*b.C0-y*b.S0,b.Y+(x+70)*b.S0+y*b.C0]}
let YAW=0,LAT=0,half=0,turn=.3; const cache=new Map<string,boolean>(); function clear(b,p){let key=[b.c,b.X,b.Y,b.C0,b.S0,p.err,half].join();if(cache.has(key))return cache.get(key);let v=free(b,p);cache.set(key,v);return v} function free(b,p){ for(let y=-half;y<=half;y+=5){let [X,Y]=world(b,126,y);if(contour(X,Y,203)<-1e-6)return false}
 for(let t=0;t<=60;t+=2)for(let n of [-2,51]){
 let [x,z]=b.at(t,n)
 for(let y of [73.5,100,126.5]){
 let [X,Y]=world(b,x,y)
 for(let k=1;k<profile.length;k++){let [r,h]=profile[k-1],[R,H]=profile[k];let u=contour(X,Y,r),v=contour(X,Y,R); if(u<=1&&v>=-1&&z<=p.err+1+h+(H-h)*clamp((1-u)/(v-u||1),0,1))return false}
 }}
 return true
}
function chute(m,b,p){
 if(m.z<b.tip[1]-37)return
 let C=b.C0,S=b.S0,x=(m.x-b.X)*C+(m.y-b.Y)*S-70,y=(m.y-b.Y)*C-(m.x-b.X)*S-100
 let t=(x-b.x)*b.C-(m.z-b.z)*b.S,n=(x-b.x)*b.S+(m.z-b.z)*b.C
 if(t>60&&Math.abs(y)<25)m.out=true
 if(Math.abs(y)>46||t>82)return
 for(let i=0;i<12;i++){
 let l=i<5?b.chute[i]:b.walls[i-5]
 if(x<l.lo-20||x>l.hi+20||m.z>l.top+20)continue
 let f=clamp(((x-l.x)*l.dx+(m.z-l.z)*l.dz)*l.q,0,1)
 let u=x-l.x-f*l.dx,v=y-clamp(y,-24.5,24.5)
 hit(m,u*C-v*S,u*S+v*C,m.z-l.z-f*l.dz,p,i==6||i==8||i==9?p.ef:p.ep)
 }
 if(Math.abs(y)>4.5&&t>=-20&&n>=-20&&n<=71){
 let u=t-clamp(t,0,60),v=y-Math.sign(y)*24.5,w=n-clamp(n,0,51)
 hit(m,(u*b.C+w*b.S)*C-v*S,(u*b.C+w*b.S)*S+v*C,-u*b.S+w*b.C,p,p.ep)
 }
}
function rank(m,p){
 if(m.z<22||Math.abs(m.w)>50)return 0
 for(let [i,r,R,z] of [[1,148,186,5],[2,71.5,111,79],[3,26.5,64,115]])
 if(contour(m.x,m.y,r)>=0&&contour(m.x,m.y,R)<=0&&Math.abs(m.z-z-20-p.err)<6)return i
 return 0
}
function params(i){
 let f=(a)=>i?((i*a%101)/34|0):1
 return {mu:.1+.2*f(59),rr:.01+.02*f(83),ep:.45+.175*f(7),ef:.1+.15*f(47),es:.5+.15*f(29),v:100+125*f(17),spin:f(97)/2,err:2*f(37)-2}
}
function run(a,d,i,N=1,q=0,dt=.001,target=0){
 let p=params(i),ms=[],res=[],lost=0;bad=false
 for(let j=0;j<N;j++){
 let b=pose(a,d,j*q)
 if(!clear(b,p))return {block:true,res}
 let [x,y]=world(b,114.5+5*b.c+18.5*b.s,100+(i?(((i*43+j*31)%101)%3-1)*3:0))
 let m={x,y,z:255-5*b.s+18.5*b.c,u:p.v*b.c*b.C0,v:p.v*b.c*b.S0,w:-p.v*b.s,a:-p.v*p.spin*b.S0,c:p.v*p.spin*b.C0,d:0,out:false,sleep:false,count:0}
 let old=ms.filter(o=>rank(o,p)==target)
 ms.push(m)
 for(let h=0;h<Math.round(1.5/dt);h++){
 let moving=q&&j<N-1&&h*dt>=1.5-turn; if(moving){let f=q*(j+(h*dt-1.5+turn)/turn)*rad;b.C0=Math.cos(f);b.S0=Math.sin(f);if(h%10==0&&!clear(b,p))return {block:true,res};for(let o of ms)if(o.z>=b.tip[1]-37)o.sleep=false} let active=false
 for(let o of ms){
 if(o.sleep)continue
 active=true;o.w-=g*dt;o.x+=o.u*dt;o.y+=o.v*dt;o.z+=o.w*dt
 if(moving){let w=q*rad/turn,U=-(o.y-b.Y)*w,V=(o.x-b.X)*w;o.u-=U;o.v-=V;chute(o,b,p);o.u+=U;o.v+=V}else chute(o,b,p);mountain(o,p)
 if(o.z<22&&contour(o.x,o.y,203)>21||o.z<0){o.sleep=true;o.u=o.v=o.w=0}
 if(o.u*o.u+o.v*o.v+o.w*o.w<225){if(++o.count*dt>.05)o.sleep=true}else o.count=0
 }
 for(let l=1;l<ms.length;l++)for(let k=0;k<l;k++){
 let u=ms[l],v=ms[k];if(!u.sleep||!v.sleep)hit(u,u.x-v.x,u.y-v.y,u.z-v.z,p,p.ep,v)
 }
 if(bad)return {bad:true,res}
 if(!active&&!q)break
 }
 res.push([rank(m,p),old.filter(o=>rank(o,p)!=target).length,+(!m.out&&m.z>b.tip[1]-20),ms.filter(o=>rank(o,p)==target).length])
 }
 return {res}
}
let rows=['loai,ranh,goc,d,xoay,qua,thu,xuyen,vuong,giu,roi_cu,chua_ra,tong_con,loi_cap'],args=Bun.argv.slice(2)
function test(type,a,d,q,n,N,r,dt=.001){
 let data=Array.from({length:N},()=>[0,0,0,0,0,0,0])
 for(let i=0;i<n;i++){
 let v=run(a,d,i,N,q,dt,r)
 for(let k=v.res.length;k<N;k++){data[k][v.bad?0:1]++;if(v.bad&&pair)data[k][6]++}
 
 v.res.forEach(([s,l,j,c],k)=>{let t=data[k];t[2]+=+(s==r);t[3]+=l;t[4]+=j;t[5]+=c})
 }
 data.forEach((t,k)=>rows.push([type,r,a,d,q,k+1,n,...t].join(',')))
 return data[0][2]
}

// Kiểm tra dốc
function check(dt){
 let m={x:0,y:0,z:0,u:0,v:0,w:0,a:0,c:0,d:0},s=.5,c=Math.sqrt(.75),p={mu:.5,rr:0}
 for(let j=0;j<.2/dt;j++){
 m.w-=g*dt;m.x+=m.u*dt;m.z+=m.w*dt
 let h=20+m.x*s+m.z*c;hit(m,h*s,0,h*c,p,0)
 }
 let v=m.u*c-m.w*s,L=m.x*c-m.z*s
 console.log(dt,v,L,(v*v+k*m.c*m.c)/(-2*g*m.z)-1)
}
check(.001);check(.0005)
// Trượt trên dốc 30 độ, mu=0,1. Vận tốc tiếp tuyến theo định luật II.
for(let dt of [.001,.0005]){
 let m={x:0,y:0,z:0,u:0,v:0,w:0,a:0,c:0,d:0},s=.5,c=Math.sqrt(.75)
 for(let j=0;j<.2/dt;j++){
  m.w-=g*dt;m.x+=m.u*dt;m.z+=m.w*dt
  let h=20+m.x*s+m.z*c;hit(m,h*s,0,h*c,{mu:.1,rr:0},0)
 }
 console.log('Sai số trượt',m.u*c-m.w*s-.2*g*(s-.1*c))
}
if(['scan','all'].includes(args[0])){
 let r=+args[1]
 for(let a=0;a<=80;a+=2)for(let d=0;d<=100;d+=5)test('quet',a,d,0,21,1,r)
 let best=rows.slice(1).map(s=>s.split(',').map(Number)).filter(t=>!t[8]&&t[9]>=12)
 let set=new Set<string>()
 for(let t of best)for(let a=t[2]-1;a<=t[2]+1;a++)for(let d=Math.max(0,t[3]-3);d<=Math.min(100,t[3]+3);d++)set.add(a+','+d)
 for(let key of set){let [a,d]=key.split(',').map(Number);test('min',a,d,0,51,1,r)}
 await Bun.write('r'+r+'.csv',rows.slice(1).join('\n'))
 console.log(r,deep,rows.length,rows.filter(s=>s.startsWith('min')).map(s=>s.split(',').map(Number)).filter(t=>!t[8]).sort((a,b)=>b[9]-a[9]).slice(0,15).map(t=>[t[2],t[3],t[9]]))
}
if(['detail','all'].includes(args[0])){
 rows.length=1;let r=+args[1], [a,d]=[[0,0],[62,6],[34,26],[22,12]][r]
 for(let x=0;x<=100;x++)test('d',a,x,0,101,1,r)
 for(let A of [a-2,a,a+2])for(let D of [d-10,d-5,d,d+5,d+10])if(D>=0)test('sai',A,D,0,101,1,r,.0005)
 for(let q of [0,5,8,12,-5,-8,-12]){
 test('day',a,d,q,101,6,r)
 test('nua',a,d,q,101,6,r,.0005)
 }
  for(let q of [5,8,12,-5,-8,-12]){
 for(half of [50,100])test('mui'+half,a,d,q,21,6,r,.0005)
 half=0
 for(turn of [.2,.4])test('xoay'+turn,a,d,q,21,6,r,.0005)
 turn=.3
 }
  for(let A=a-2;A<=a+2;A++)for(let D=Math.max(0,d-8);D<=d+8;D++)test('gan',A,D,0,101,1,r,.0005)
 for(let D=0;D<=45;D++)test('d_nua',a,D,0,101,1,r,.0005)
 await Bun.write('s'+r+'.csv',rows.slice(1).join('\n'))
 console.log(r,deep)
}
if(args[0]=='x'){ // x ranh goc d yaw lat n dt
 let [,r,a,d,yw,la,n,dt]=args.map(Number);YAW=yw;LAT=la;test('x',a,d,0,n,6,r,dt);let l=rows.slice(1).map(v=>v.split(','))
 console.log(`R${r} ${a}° d${d} xoay ${yw} lệch ${la} | ${l.map(v=>Math.round(100*+v[9]/n)).join(' ')} % | trung bình còn ${(+l[5][12]/n).toFixed(2)} | xuyên ${l[5][7]} vướng ${l[0][8]} chưa ra ${l.map(v=>v[11]).join(' ')} (n=${n}, dt=${dt})`);process.exit()}
if(args[0]=='loat'){ // loat ranh goc d: tha 6 qua lien tiep, xe dung yen
 test('loat',+args[2],+args[3],0,41,6,+args[1],.0005);console.log('R'+args[1],args[2],args[3],rows.slice(1).map(l=>Math.round(+l.split(',')[9]/41*100)).join(' '),'%')
 process.exit()
}
if(args[0]=='am'){
 let r=+args[1],A=args[2].split(',').map(Number),D=args[3].split(',').map(Number),N=+(args[4]??51)
 for(let a of A)console.log('R'+r,a,D.map(d=>{let u=rows.length,v=test('am',a,d,0,N,1,r),t=rows[u].split(',');return d+':'+(t[8]!='0'?'x':Math.round(100*v/N))}).join('  '))
 process.exit()
}
if(!args.length){
 const jobs=[1,2,3].map(r=>Bun.spawn([process.execPath,import.meta.path,'all',String(r)],{stdout:'inherit',stderr:'inherit'}))
 if((await Promise.all(jobs.map(j=>j.exited))).some(Boolean))throw Error('Lỗi chạy')
 args.push('sum')
}
if(args[0]=='sum'){
for(let r of [1,2,3]){
 let lines=(await Bun.file('r'+r+'.csv').text()+'\n'+await Bun.file('s'+r+'.csv').text()).split('\n')
  let [A,D]=[[0,0],[62,6],[34,26],[22,12]][r]
 test('phan_tu',A,D,0,101,6,r,.00025)
 rows.push(...lines); let last=lines.map(l=>l.split(',')).filter(v=>v[5]==(v[0]=='day'||v[0]=='nua'||v[0].startsWith('mui')||v[0].startsWith('xoay')?'6':'1'));console.log('tong',r,last.reduce((n,v)=>n+Number(v[7]),0),last.reduce((n,v)=>n+Number(v[13]),0),last.filter(v=>v[0]=='gan'&&v[8]=='0').sort((a,b)=>+b[9]-a[9]).slice(0,4).map(v=>[v[2],v[3],v[9]]))
 let t=lines.map(s=>s.split(',').map((v,i)=>i?+v:v))
 console.log(r,'bad',t.filter(v=>(v[5]==6||v[4]==0&&v[0]!='day'&&v[0]!='nua')&&v[0]!='quet').reduce((n,v)=>n+v[7],0),'grid',t.filter(v=>v[0]=='quet').reduce((n,v)=>n+v[7],0))
 console.log(t.filter(v=>v[0]=='d_nua'&&v[9]>=81&&!v[8]).map(v=>v[3]+'='+v[9]).join(' '))
 console.log(t.filter(v=>v[0]=='sai').map(v=>v[9]+'/'+v[8]).join(' '))
 for(let type of ['day','nua'])for(let q of [0,5,8,12,-5,-8,-12]){
 let l=t.filter(v=>v[0]==type&&v[4]==q)
 console.log(type,q,l.map(v=>v[7]).join("."),l[5][8],l.map(v=>v[9]).join(' '),l.map(v=>v[10]).join(' '),l.reduce((n,v)=>n+v[11],0),l[5][12])
 }
}
await Bun.write('ket-qua.csv',rows.join('\n'))
}





