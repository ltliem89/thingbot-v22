// Chạy bằng Bun trong thư mục việc E. N, mm, MPa, N.mm. Không cần gói ngoài.
import {readFileSync,writeFileSync} from 'node:fs'
const {abs,cos,sin,sqrt,hypot,max,min,PI,log,tan,exp}=Math, rad=PI/180,g=9.81,rt=sqrt(3)
const round=(x:any)=>typeof x=='number'?Number(x.toPrecision(7)):x
const fmt=(x:number)=>x.toFixed(2)
const save=(file:string,a:any[][])=>writeFileSync(file,'\uFEFF'+a.map(row=>row.map(v=>'"'+String(round(v)).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
const inp=(file:string)=>readFileSync('ban-ve/'+file,'utf8')
for(const [file,keys] of Object.entries({'leo_dien.py':['(-96.0, 126.0)','(-76.0, 108.8)','(-50.8, 104.0)','-37.5','17.5, 392.0','-47, -44','39.8, 41.5','432, 458','-108, -26','-42, -33','-124, 34'],'khung.py':['73.5','69), y(80.5)','-79.8, 79.8, 8, 11'],'tay_co.py':['d / 2, abs(y1 - y0)'],'kich_thuoc.py':['MAST = 22.0'],'bang_mua_va_kim_loai.csv':['KL_chan_L15x15x3;4','MUA_F688ZZ;2'],'bang_chi_tiet_in.csv':['K3,1,210.0,159.6,3.0'],'README.md':['14,5°','201 mm']})){
 const s=inp(file);for(const k of keys)if(!s.includes(k))throw Error(file+' khác bản chụp '+k)
}
type V=number[]
const vadd=(a:V,b:V)=>a.map((x,i)=>x+b[i]),sub=(a:V,b:V)=>a.map((x,i)=>x-b[i]),mul=(a:V,n:number)=>a.map(x=>x*n)
const cross=([x,y,z]:V,[a,b,c]:V)=>[y*c-z*b,z*a-x*c,x*b-y*a]
const norm=(a:V)=>hypot(...a),unit=(a:V)=>mul(a,1/norm(a))
type Point=[V,V]
function resultant(load:Point[],o:V){let F=[0,0,0],M=[0,0,0];for(const [r,f] of load){F=vadd(F,f);M=vadd(M,cross(sub(r,o),f))}return {F,M}}
function tube(b:number,t:number){const I=(b**4-(b-2*t)**4)/12;return {I,A:b*b-(b-2*t)**2,W:2*I/b}}
const circle=(d:number)=>PI*d*d/4, Z=(d:number)=>PI*d**3/32
const vm=(s:number,t:number)=>hypot(s,rt*t)
const impact=(W:number,k:number,h:number,p=0)=>W+sqrt((W-p)**2+2*k*W*h)
const incline=(a:number,mu:number)=>g*max(0,sin(a)-mu*cos(a))
function compliance(L:number,E:number,I:number,M:(s:number)=>number,n=24){
 let sum=0;for(let i=0;i<=n;i++)sum+=(i==0||i==n?1:i%2?4:2)*M(i*L/n)**2
 return sum*L/(3*n*E*I)
}
function beam(P:number[][],L:number,y:number){return P.reduce((a,[s,f])=>a+f*((L-s)*y/L-max(y-s,0)),0)}
const test:any[][]=[['Bài','Tính','Tay','Sai số tuyệt đối']]
function check(k:string,x:number,y:number){test.push([k,x,y,abs(x-y)]);if(abs(x-y)>1e-8)throw Error(k)}
check('Năng lượng W=10 k=20 h=2,5',impact(10,20,2.5),10+10*sqrt(11))
check('Dốc 30° μ=0,2 m/s²',incline(30*rad,.2),9.81*(.5-.1*rt))
check('Công xôn 100 mm, EI=1e7, F=30 N, mm',30*compliance(100,1e5,100,x=>100-x),1)
check('Dầm 100 mm 40 N giữa nhịp',beam([[50,40]],100,50),1000)
check('Cánh tay 30 mm x 100 N',resultant([[[30,0,0],[0,0,100]]],[0,0,0]).M[1],-3000)
save('doi-chieu.csv',test)
const assumptions:any[][]=[['[GIẢ ĐỊNH] trừ khi ghi khác','thuận','giữa','bất lợi']]
let i=1
const params=new Map<string,V>()
function p(k:string,a:number,b:number,c:number){if(!params.has(k)){params.set(k,[a,b,c]);assumptions.push([k,a,b,c])}return [a,b,c][i]}
const grade=['thuận','giữa','bất lợi']
let mat:Record<string,number>,K:number,H:number,E:number,Es:number,mu:number,r:number,eta:number,drag:number,eff:number,tt:number,servo:number,flat:number
function settings(j:number){
 i=j
 mat={'6061':p('6061-T6 Rp',276,250,240),'5052':p('5052-H32 Rp',193,170,130),C45:p('C45 Rp',500,355,300),thép:p('Thép thường Rp',355,250,200),vít:p('Vít/ vai Rp',800,640,400),POM:p('POM Rp',75,60,45),PETG:p('PETG ngắn hạn theo lớp yếu',32,20,12),rão:p('PETG áp lâu dài MPa',8,4,2)}
 K=p('Kt lỗ / vai',1.4,2,3);H=p('Kt góc lõm',1.2,1.6,2.4)
 E=p('E nhôm MPa',72000,69000,66000);Es=p('E thép MPa',210000,200000,190000)
 r=p('Bán kính cuốn mm',15.5,15.7,16.5);eta=p('T thấp/T cao qua puly',.99,.95,.88)
 drag=p('Lực cản trượt / Wcos khi cuốn',0,.05,.15)
 eff=p('Hiệu suất mỗi cấp',.96,.9,.8);tt=p('TT kẹt N.mm',120,250,450)
 servo=p('MG996R mô men khả dụng N.mm',1050,750,450)
 mu=p('Ma sát ghép và kẹp dây',.25,.15,.08);flat=p('Tăng bám mặt phẳng chỉ do tiếp xúc',1.3,1.15,1)
}
const T15=tube(15,1.5),T22=tube(22,1.5)
const mlist=[3.6,3.9,4.2],angles=[0,11,20],extensions=[101,121,194,201,208],modes=['cuốn','giữ','giữ D+','giữ N+']
let m=0,q=0,ang=0,ext=0,share=0,mode='',extra=''
type Rec={name:string,src:string,sec:string,F:number,M:number,s:number,n:number,target:number,fix:string,s2:number,n2:number,metal:string,case:string,m:number,q:number,j:number,mode:string,tag:string}
const detail:any[][]=[['Mục','Vật liệu','chúi','vươn','A','trạng thái','chi tiết','N','Nmm','σ hoặc đại lượng so','n','đích','Dòng','tiết diện']]
const worst=new Map<string,Rec>(),after=new Map<string,Rec>()
let maxResidual=0
function put(name:string,src:string,sec:string,F:number,M:number,s:number,metal:string,fix='',s2=s,R2=0,target=3,tag='chảy',R=0){
 if(metal=='Al'){for(const a of ['6061','5052'])put(name,src,sec,F,M,s,a,fix,s2,R2,target,tag,R);return}
 const cap=R||mat[metal],n=cap/max(1e-10,s),n2=(R2||cap)/max(1e-10,s2)
 if(!isFinite(n+n2+F+M)||s<0||s2<0)throw Error(name)
 const key=[name,metal,m,q,i,mode,target].join('|')
 if(i==1&&m==3.9&&q==3&&(ext==201||ext==101&&ang==0&&share==0)&&['cuốn','giữ'].includes(mode))detail.push([name,metal,ang,ext,share,mode,extra,F,M,s,metal=='ghép'?'':n,target,src,sec])
 const better=n<(worst.get(key)?.n??Infinity),changed=n2<(after.get(key)?.n2??Infinity)
 if(!better&&!changed)return
 const v={name,src,sec,F,M,s,n,target,fix,s2,n2,metal,case:[ang,ext,share,extra].join('/'),m,q,j:i,mode,tag}
 if(better)worst.set(key,v);if(changed)after.set(key,v)
}
const loads:any[][]=[['kg','bội W','chúi °','vươn','phần A','dải','trạng thái','P xà N','T tang','T neo','M tang Nmm','Fx cột','Fy','Fz','Mx 420','My 420','Mz 420','Mx 163','My 163','Mz 163','N tiếp xúc trên','N tiếp xúc dưới','chồng','góc nhánh neo °','cản giả định/Tổng N dẫn hướng']]
const jumps:any[][]=[['kg','chúi °','vươn','phần A','dải','dây','EA N','r','dài tự do','xả mm','rơi dọc','rơi đứng','C dây mm/N','C cột','k dọc','đỉnh có tải sẵn / W','đỉnh chùng / W','P đỉnh N','T tang N','T neo N','M tang','k max để ≤3','bội sau đệm']]
const ropes:any[][]=[['dải','loại Ø1','tang/puly','D/d','d sợi','biến dạng uốn','σ uốn sợi MPa nếu thép','giả định số lượt uốn tới hỏng','lần leo','tỷ số tích lũy']]
const rat:any[][]=[['kg','×','dải','trạng thái','chốt','μ','R','M tang','Ft','tay đòn pháp tuyến có dấu','tay đòn ma sát','M mở khi sắp vào','M mở khi sắp ra','N chốt S5','M S5 Nmm','M khả dụng','tỷ số','góc nâng tối đa °']]
const shafts:any[][]=[['kg','×','dải','trạng thái','phản lực','T tang N','M tang','R W2','R W1','M uốn','võng mm','y võng','σ VM có Kt','n C45']]
const gear:any[][]=[['dải','trạng thái','kg','×','M vào Nmm','M ra Nmm','cặp','Ft','Fr','Y nhỏ','Y lớn','σ nhỏ','σ lớn','n thép','n POM']]
const screws:any[][]=[['dải','kg','×','trạng thái','chi tiết','trục','vít','số','mặt','siết Nmm','ép mỗi vít N','trượt Nmm','cần Nmm','hệ số','cắt ren MPa','n ren','ép đầu vít MPa','n ép trục']]
const limits:any[][]=[['dải','dây','MBL N','hiệu suất bấm','nút','vòng chết','ma sát','ép kẹp N','giữ N','tải đầu kẹp sau vòng N (4.2×3 cuốn)','n kẹp']]
function system(P:number,a:number,e:number,f:number,state:string){
 const c=cos(a*rad),s=sin(a*rad),z=392+e
 const d=unit([0,0,126-z]),b=unit([.3,11.5,172-z])
 const rho=state=='cuốn'||state=='giữ D+'?eta:state=='giữ N+'?1/eta:1
 const td=P*c*(state=='cuốn'?1+drag:1)/(-d[2]-rho*b[2]),tn=td*rho
 const load:Point[]=[[[-94.3,-45.5,465.5+e],[-P*s*f,0,P*c*f]],[[-94.3,9,465.5+e],[-P*s*(1-f),0,P*c*(1-f)]],[[-80.3,-37.5,z],mul(d,td)],[[-108.3,-37.5,z],mul(b,tn)]]
 const at=(h:number)=>resultant(load,[-124,0,h])
 return {td,tn,load,at,b,c,s,z}
}
function jump(){
 const W=m*g,{at,c,z,b}=system(1,ang,ext,share,'giữ')
 const leg=1-b[2],len=z-126+hypot(.3,11.5,z-172)+PI*13.5
 const pay=r*PI/18,drop=pay/leg,L=445+ext-420
 // Năng lượng uốn trên hai đoạn tự do, quy về lực dọc cột.
 const cb=(z0:number,l:number,I:number)=>compliance(l,E,I,x=>{const [a,b]=at(z0+x).M;return hypot(a,b)/c})
 const cm=cb(420,L,T15.I)+cb(163,257,T22.I)
 for(const [kind,ea] of [['thép',p('EA cáp thép N',30000,50000,80000)],['HMPE',p('EA bện HMPE N',10000,25000,45000)]] as const){
 const cr=len/ea/leg**2,k=1/(cr+cm),w=W*c,peak=impact(w,k,drop),pre=impact(w,k,drop,w)
 const ke=1/(1/k+1/20)
 jumps.push([m,ang,ext,share,grade[i],kind,ea,r,len,pay,drop,drop*c,cr,cm,k,pre/w,peak/w,peak/c,peak/leg,peak/leg,peak/leg*r,1.5*w/drop,impact(w,ke,drop)/w,impact(w,1/cr,drop)/w,peak/(1-eta*b[2]),peak*eta/(1-eta*b[2])])
 }
}

function structure(){
 const P=m*g*q,{td,tn,load,at,b,c,s,z}=system(P,ang,ext,share,mode)
 const {F,M}=at(420),B=at(163).M,base=at(34).M,over=383-ext
 const contact=(h:number)=>norm(at(h).M.slice(0,2))/over
 const nt=contact(37+ext),nb=contact(420)
 loads.push([m,q,ang,ext,share,grade[i],mode,P,td,tn,r*td,...F,...M,...B,nt,nb,over,Math.acos(-b[2])/rad,P*c*(mode=='cuốn'?drag:0)/(nt+nb)])
 const ri=17.5,ro=30.5,rn=13/log(ro/ri),ecc=24-rn
 const pull=norm(vadd(load[2][1],load[3][1]))
 const bolt:V[][]=[]
 for(let side=0;side<2;side++){
 const A=side==0,id=A?'A':'B',f=A?share:1-share,U=P*f,y=A?-45.5:9
 const part=A?[load[0],load[2],load[3]]:[load[1]]
 const J=resultant(part,[-124,y,445+ext])
 const curved=(U*c/39)*(1+24/ecc*(rn/ri-1))
 put('Lòng '+id,'L21,124–129,137','Ri17.5 Ro30.5 t3, tại 180°',U,24*U*c,H*curved,'Al','t6 R góc ≥3, K≤1.6',1.6*curved/2,240)
 const root=resultant(part,[-121.4,y,432+ext])
 const neck=abs(root.F[2])/(3*14.8)+abs(root.M[1])/(3*19.2**2/6*(1-(4.4/19.2)**3))+abs(root.M[0])/(14.8*3**2/6)
 put('Lưng '+id,'L124–141','z432 b19.2 trừ Ø4.4, t3',norm(root.F),norm(root.M),K*neck,'Al','càng đôi cân tâm t6, b hữu hiệu 18, K≤2',2*(P/108+P*40/324+P*1/108),240)
 const pair:V[]=[]
 for(const sign of [-1,1]){
 const x=J.F[0]/2+sign*J.M[1]/26,v=J.F[2]/2,ax=J.F[1]/2-sign*J.M[0]/26
 const V=hypot(x,v);pair.push([x,ax,v])
 put('Lỗ '+id+' z'+(445+13*sign),'L129,137','ép Ø4 × 3',V,0,V/12,'Al','Ø5 t6',V/30,240)
 }
 bolt.push(pair)
 }
 const arm=pull*16.5
 put('Tai puly A','L125–130','gốc x−110.8, 18×3',pull,arm,H*(arm/162+pull*8/27),'Al','2 tai t6 h18, sai tâm ≤1, K≤1.6',1.6*(arm/324+pull/108),240)
 for(let k=0;k<2;k++){
 const [x,a,v]=bolt[0][k],[u,d,w]=bolt[1][k],V=hypot(x,v),U=hypot(u,w)
 const left=hypot(x*52.25-u*2.25,v*52.25-w*2.25)/13.5,right=hypot(u*15.75-x*38.75,w*15.75-v*38.75)/13.5
 const R=max(left,right),moment=max(V*38.75,U*2.25),tens=abs(a)+abs(d),id=' z'+(432+26*k)
 const sleeve=p('Phần M do vít chịu khi có ống cách',.1,.5,1)

 put('M4 móc'+id,'L129,140–141','thân Ø4 trơn, nhịp 13.5, nhô 38.75',max(R,V),moment,vm(moment*sleeve/Z(4)+tens/8.78,max(R,V)/circle(4)),'vít','bệ ôm hộp, M5 vai nhô ≤2, tải thiết kế 400 N',vm(800/Z(5)+400/14.2,400/circle(5)),640)
 put('Ống cách'+id,'L141','Ø10/4.4 ×36.5, giả sử nhôm',V,moment,(1-sleeve)*moment/(Z(10)*(1-.44**4))+tens/(circle(10)-circle(4.4)),'Al','thay cầu thép 18×14 L45 tải 400 N',1.6*400*45/(18*14**2/6),355)
 put('Dập ống 15'+id,'L140','thành 1.5 × Ø4',R,0,R/6,'Al','bạc xuyên Ø8 + đệm, 400 N/vách',400/12,240)
 }
 const pinM=pull*8
 put('M6 puly','L137–139','Ø6 trơn, công xôn 8',pull,pinM,vm(pinM/Z(6),pull/circle(6)),'vít','2 gối cách 16, Ø6',vm(pinM/2/Z(6),pull/2/circle(6)),640)
 put('M6 ép A','L130,137–139','Ø6 ×3',pull,0,pull/18,'Al','2 tai 6',pull/72,240)
 put('M6 ép lệch A','L130,137–139','Ø6 t3, lỗ gánh cả M, p biên',pull,pinM,pull/18+6*pinM/54,'Al','2 tai 6, e≤1',pull/72+3*pull/216,240)
 put('Puly ép trục','L138','Ø6 ×9, giả sử POM',pull,0,pull/54,'POM','bạc thép 6/9 L9',pull/54,200)
 put('Puly vành','L138,143','rãnh Ø26, b tiếp xúc giả định',max(td,tn),0,max(td,tn)/(13*p('Bề rộng tì dây mm',1,.6,.3)),'POM','puly 6061 rãnh b hữu hiệu ≥0.6',max(td,tn)/7.8,240)
 const sh=at(458+ext),lo=at(432+ext)
 for(const [id,t,h,l,src] of [['15',T15,15,465.5+ext-420,'L135–141'],['22',T22,22,257,'L148–154,223']] as const){
 const outer=id=='22',mom=outer?B:M,side=h-1.5
 const bend=abs(mom[0])+abs(mom[1]),tors=abs(mom[2])/(3*side**2)
 const sig=vm(abs(F[2])/t.A+bend/t.W,tors)
 put('Ống '+id+' uốn xoắn',src,'vuông '+h+'×1.5, W='+fmt(t.W),norm(F),bend,sig,'Al','6061, thay hộp 25×2 / 32×2',vm(P/tube(h+10,2).A+bend/tube(h+10,2).W,tors*.6),240)
 const euler=PI**2*E*t.I/(p('K Euler',1,1.5,2)*l)**2
 for(const al of ['6061','5052'])put('Oằn '+id,src,'L tự do '+l+', thử nén trọn P',P,0,P/t.A,al,'6061',P/t.A,min(240,euler/t.A),3,'Euler/chảy',min(mat[al],euler/t.A))
 }
 const holeM=max(...[sh,lo].map(j=>abs(j.M[0])+abs(j.M[1])))
 const netI=T15.I-2*4.4*1.5*(6.75**2+1.5**2/12)
 put('Ống 15 tiết diện lỗ','L140','I yếu trừ hai thành Ø4.4',norm(F),holeM,K*vm(abs(F[2])/(T15.A-13.2)+holeM*7.5/netI,abs(M[2])/(3*13.5**2)),'Al','đai ôm ngoài không khoan, 25×2 K≤1.4',1.4*vm(P/184+holeM/tube(25,2).W,abs(M[2])/(4*23**2)),240)
 const Rg=max(nt,nb)+abs(M[2])/13.5
 put('Dẫn hướng cột','L140,223','mép 15 × chiều tì',Rg,0,Rg/(15*p('Chiều tì miệng ống mm',8,3,.5)),'Al','2 bạc dài 15, b15',Rg/225,240)
 put('Khóa vươn','L135,140,223; R64','THIẾU, giả sử chốt Ø4 hai vách',P,0,P/12,'Al','cữ thu rút Ø4 xuyên 2×1.5, tháo trước cuốn',P/12,240,3,'THIẾU')
 // Phản lực cột trên W4 và W6. W4 nhận xoắn quanh z qua cặp ở hai má.
 const G=[base[1]/129,-base[0]/129,0],D=sub(F,G)
 const eye=mul(load[3][1],-1),T=abs(base[2]),span=89.6,armEye=18.8
 const ex=norm(eye),bx=abs(G[0])*22.4+abs(eye[0])*armEye+T/2,bz=eye[2]*armEye*(span-armEye)/span
 const stress4=(h:number,w:number,hole:number)=>6*bz/((w-hole)*h*h)+6*bx/(h*w*w*(1-(hole/w)**3))+abs(G[1])/(h*(w-hole))
 put('W4','L78–85','16×10 trừ Ø4.3, L89.6',norm(G)+ex,bx+bz,K*stress4(16,10,4.3),'Al','20×16 Ø5.5 K≤2',2*stress4(20,16,5.5),240)
 const clp=hypot(abs(G[0])/2+T/span+abs(eye[0]),ex*(span-armEye)/span)/2+abs(G[1])*8/8
 put('CLP 4 vít','L16,44,79–84','M4 As8.78, 2 mỗi đầu, bước8',clp,0,vm(abs(G[1])/4/8.78,clp/8.78),'vít','4 M5 As14.2',rt*clp/14.2,640)
 put('CLP ren W4','L79–82','ren M4 L12, 0.5πd nhỏ L',clp,0,rt*clp/(.5*PI*3.3*12),'Al','M5 L12',rt*clp/(.5*PI*4.2*12),240)
 put('W1/2 tai CLP','L31–44','b10 t3 lỗ4.4, tay đòn 12',clp,clp*12,K*(clp/16.8+clp*12/45),'Al','tai b22 t5 lượn R4 K≤1.6',1.6*(clp/83+clp*12/390),240)
 const wg=abs(G[0])+2*T/32.95
 put('W5','L83,88–91','16×4 nhịp 32.95',wg,wg*32.95/4,H*wg*32.95/4/(16*16/6),'Al','20×8, K≤1.6',1.6*wg*32.95/4/(20*64/6),240)
 put('Vít W5','L83,90','giả M2 As2.07 qua Ø2.2',wg/2,0,vm(wg/4.14,abs(G[1])/4.14),'vít','2 M4 xuyên As8.78',vm(wg/17.56,abs(G[1])/17.56),640)
 const eyeM=ex*p('Mắt lệch chân mm',.2,1,3)+abs(eye[1])*8
 put('Mắt ép W4','L79–84','đệm Ø8/4.3, t16',ex,eyeM,ex/(circle(8)-circle(4.3)),'Al','đệm Ø10/5.5',ex/(circle(10)-circle(5.5)),240)
 put('Mắt M4','L79,84,143','lõi Ø3.14 As8.78',ex,eyeM,ex/8.78+eyeM/Z(3.14),'vít','mắt M5 vai, lệch ≤1',ex/14.2+(ex+abs(eye[1])*8)/Z(4),640)
 const w6M=23*(abs(D[0])+abs(D[1]))+30*abs(D[2])
 put('W6 bản chân','L148–155','30×6 trừ 2 Ø3.4',norm(D),w6M,H*w6M/(23.2*6),'Al','b34 t10 net26 K≤1.6',1.6*w6M/(26*100/6),240)
 put('W6 chốt chân','L153,223','M4 giả định cắt kép',norm(D),0,rt*norm(D)/17.56,'vít','M4 vai',rt*norm(D)/17.56,640,3,'THIẾU')
 put('W6 ép ống 22','L153,223','2 vách 1.5 × Ø4, chưa khoan',norm(D),0,norm(D)/12,'Al','bạc Ø8',norm(D)/24,240)
 const W6:Point=[[-124,0,34],D],floor=resultant([load[0],load[1],[W6[0],mul(D,-1)]],[-75,0,11])
 const w6=resultant([W6],[-94,0,11])
 const straps:number[][][]=[[],[]]
 for(const sign of [-1,1])for(const side of [0,1]){
 const y=side?39:57,dx=side?22.5:-22.5
 const vz=floor.F[2]/4-floor.M[1]*dx/(4*22.5**2)+floor.M[0]*sign*y/(2*(39**2+57**2))
 const hx=floor.F[0]/4-floor.M[2]*sign*y/(2*(39**2+57**2)),hy=floor.F[1]/4
 const foot=hypot(vz,hx,hy),id=side?'B':'A',lever=side?4.5:7.5,len=side?22:27
 straps[side].push([73.5+sign*y,vz])
 put('L15 '+id,'L49–58','t3 b'+len+' net b−6.8',foot,foot*lever,H*foot*lever/((len-6.8)*1.5),'Al','góc t6 b27 net20 R3 K≤1.6',1.6*foot*lever/120,240)
 put('Má chân '+id,'L31–35,54–56','2 lỗ Ø3.4 t3, ép M3',foot/2,0,foot/18,'Al','t5 M4',foot/40,240)
 const wx=side?9:-9
 const wv=D[2]/4-w6.M[1]*wx/324+w6.M[0]*sign*9/324
 straps[0].push([73.5+sign*9,wv])
 const down=max(hypot(wv,D[0]/4,D[1]/4),foot/2)
 put('M3 sàn và chân','L22–23,54–56,152; K18','As5.03, bao cắt/kéo',down,0,rt*down/5.03,'vít','M4 As8.78',rt*down/8.78,640)
 polymer(down,max(hypot(D[0],D[1])/4,hypot(hx,hy)/2),'K3')
 }
 let sum=0
 for(const side of [0,1]){
 const pts=straps[side],A=!side
 for(const y of [-57,-48,-39,-30,-16,-9,0,9,16,30,39,48,57]){
 const w=A?(abs(y)>=16&&abs(y)<=48?31.5:45):(abs(y)<=30?12:22)
 const width=w-((A&&[9,57].includes(abs(y)))||(!A&&abs(y)==39)?6.8:0)
 const mom=abs(beam(pts,147,y+73.5))
 put('Dải '+(A?'A':'B'),'L22–23,61–66; K23','y='+y+' net '+width+'×3',pts.reduce((n,v)=>n+abs(v[1]),0),mom,H*mom/(width*1.5),'Al','U cao18 t3 đáy net≥15 W≥395 K≤1.6',1.6*mom/395,240)
 }
 for(const sg of [-1,1]){
 const R=pts.reduce((a,[x,w])=>a+w*(sg==1?x:147-x)/147,0);sum+=R
 const V=abs(R)/(A?2:1),horiz=(abs(floor.F[0])+abs(floor.F[1])+abs(D[0])+abs(D[1]))/6
 polymer(V,horiz,'Gờ')
 put('M3 gờ','K23,49–50,64–65; L22–23','As5.03',hypot(V,horiz),0,vm(V/5.03,horiz/5.03),'vít','M4',vm(V/8.78,horiz/8.78),640)
 const bw=p('Bề rộng gờ hữu hiệu mm',32,20,10)
 put('Gờ K1/K2','K28–35,49–50','t4 b'+bw+' hẫng 6.5',V,V*6.5,H*V*6.5/(bw*16/6),'PETG','nẹp góc Al liên tục 20×20×5 b20 K≤1.6',1.6*V*6.5/(20*25/6),240)
 }
 }
 maxResidual=max(maxResidual,abs(sum-P*c))
 const rail=P*p('Tỷ lệ một dầm dọc',.5,.75,1),l=p('Khoảng tới tải khung mm',50,100,160)
 put('Vách dầm K1/K2','K28–46','t4 h hữu hiệu qua cửa',rail,rail*l,H*rail*l/(4*p('Chiều cao dầm hữu hiệu',41,30,20)**2/6),'PETG','nẹp dọc Al 4×40 net h35 K≤1.6',1.6*rail*l/(4*35**2/6),240)
}
function polymer(v:number,h:number,id:string){
 const t=id=='K3'?3:4,src='K18,23,28–35,49–50,59–68; L61–66'
 const od=p('Đệm ngoài Ø',10,7,5.5),area=circle(od)-circle(3.4)
 const clamp=p('Lực siết còn lại M3 N',80,200,400)
 put(id+' dập mặt',src,'đệm Ø'+od+' /3.4',v,0,v/area,'PETG','tấm kê 16×14 lỗ6',v/190,12)
 put(id+' ép lỗ',src,'Ø3 t'+t,h,0,h/(3*t),'PETG','ống thép Ø8 + nẹp chia 2 lỗ',h/(16*t),12)
 put(id+' bật đệm',src,'πDt, t'+t,v,0,rt*v/(PI*od*t),'PETG','bản kê b14',rt*v/(PI*14*t),12)
 put(id+' rão',src,'đệm Ø'+od+' /3.4',clamp,0,clamp/area,'rão','ống chặn thép Ø8/4.3 xuyên 3+4, Al tỳ kim loại',clamp/(circle(8)-circle(4.3)),200,3,'áp lâu')
}
function rope(td:number,tn:number){
 const T=max(td,tn),goal=q==1?5:3,sw=p('Hiệu suất bấm',.95,.8,.6),knot=p('Hiệu suất nút',.7,.5,.3)
 const wraps=p('Vòng chết còn lại',3,2,0),N=p('Lực ép kẹp tang N',400,200,80),tail=td*exp(-2*PI*wraps*mu)
 for(const [kind,B] of [['thép',p('MBL thép Ø1 N',900,600,350)],['HMPE',p('MBL HMPE Ø1 N',1300,850,450)],['polyester',p('MBL polyester Ø1 N',300,180,90)]] as const){
 for(const [name,k,t] of [['thân',1,T],['bấm',sw,tn],['nút',knot,tn]] as const){
 put('Dây '+kind+' '+name,'L138,143–144,212','Ø1 danh nghĩa, σ quy ước',t,0,t/circle(1),kind,'dây Ø1 MBL≥600, đầu thử ≥450 N',t/circle(1),450/circle(1),goal,'đứt',B*k/circle(1))
 }
 if(m==4.2&&q==3&&mode=='cuốn')limits.push([grade[i],kind,B,sw,knot,wraps,mu,N,N*mu,tail,N*mu/tail])
 }
 put('Kẹp tang','L212,143','THIẾU, tải đuôi N',tail,td*r,tail,'kẹp','3 vòng chết, kẹp 2 M3 tổng ép ≥800 N μ≥0.08',td*exp(-6*PI*.08),64,goal,'trượt N',N*mu)
}
function ropeLife(){
 for(const kind of ['thép','HMPE','polyester'])for(const D of [30,27])for(const cycles of [200,1000,5000]){
 const wire=kind=='thép'?p('Sợi thép đơn Ø',.04,.065,.1):p('Sợi bện đơn Ø',.01,.02,.04)
 const N=(kind=='thép'?p('N uốn giả thiết D27 thép',100000,20000,3000):p('N uốn giả thiết bện D27',200000,40000,5000))*(D/27)**p('Mũ tuổi uốn theo D',4,3,2)
 ropes.push([grade[i],kind,D==30?'tang':'puly',D,wire,wire/D,kind=='thép'?Es*wire/D:'',N,cycles,2*cycles/N])
 }
}
function shaft(td:number,M:number,y:number,fx:number,fz:number,desc:string){
 const L=93,A=9,B=y+46.5
 const u=[0,td],v=[fx,fz],left=mul(vadd(mul(u,L-A),mul(v,L-B)),1/L),right=sub(vadd(u,v),left)
 const bend=max(norm(left)*A,norm(right)*(L-B))
 const def=(x:number)=>[0,1].map(k=>{
 const top=(z:number)=>left[k]*z**3-u[k]*max(0,z-A)**3-v[k]*max(0,z-B)**3
 return (top(x)-top(L)*x/L)/(6*Es*PI*8**4/64)})
 let peak=0,Y=0;for(let x=0;x<=L;x+=.25){const f=norm(def(x));if(f>peak){peak=f;Y=x-46.5}}
 const S=K*vm(bend/Z(8),M/(2*Z(8)))
 shafts.push([m,q,grade[i],mode,desc,td,M,norm(left),norm(right),bend,peak,Y,S,mat.C45/S])
 extra=desc
 put('Trục tang','L11,19,208–215','Ø8 L93, M uốn '+fmt(bend),td,M,S,'C45','Ø10 trơn K≤1.6, gối mới',1.6*vm(bend/Z(10),M/(2*Z(10))),355)
 for(const [id,R] of [['W2',norm(left)],['W1',norm(right)]] as const){
 put('F688ZZ '+id,'L208–210','C0 giả định, lực N',R,0,R,'ổ','ổ lỗ10 C0≥1500 N',R,1500,3,'C0 N',p('C0 F688 N',800,550,350))
 put('Ổ ép '+id,'L29–43,208','Ø16 ×3',R,0,R/48,'Al','Ø19 ×5',R/95,240)
 const edge=id=='W1'?9:9
 put('Má '+id+' xé mép','L31–43,208','2×8.975×3 về x−113',R,0,rt*R/(2*(edge-.025)*3),'Al','2×10×5',rt*R/100,240)
 }
 extra=''
}
function ratchet(td:number,M:number){
 const α=14.5*rad,dx=35-20*cos(α),dz=-5.5+20*sin(α)
 const lift=(Math.atan2(dz,dx)+Math.asin(5/hypot(dx,dz)))/rad
 for(const [id,degrees,y] of [['A',35,40.65],['B',45,42.75]] as const)for(const f of [.05,.15,.3]){
 const a=degrees*rad,R=p('Bán kính tì răng',12.9,12.15,11.3),Ft=M/R
 const h=R-(-cos(a)+25.5*sin(a)),l=sin(a)+25.5*cos(a)
 const opening=Ft*(h-f*l),closing=Ft*(h+f*l)
 const spring=p('Mỗi lò xo cóc Nmm',5,15,40)
 const push=(max(0,-opening)+2*spring)/15,tau=push*20
 rat.push([m,q,grade[i],mode,id,f,R,M,Ft,h,l,closing,opening,push,tau,servo,servo/tau,lift])
 shaft(td,M,y,Ft*(sin(a)+f*cos(a)),Ft*(-cos(a)+f*sin(a)),id+' μ'+f)
 extra=id+' μ'+f
 const length=p('Chiều dài ăn trên 1.7',1.7,1,.25),tooth=p('Bề rộng chân chịu cắt',3.5,2.5,1.5)
 put('Ép cóc '+id,'L20,94–108,120','b1.7 × '+length,Ft,0,Ft/(1.7*length),'thép','b4 ăn ≥1.4 Rp≥500',Ft/5.6,500)
 put('Cắt chân cóc','L94–98','t4 b'+tooth,Ft,M,rt*Ft/(4*tooth),'thép','t9 b≥2.5',rt*Ft/22.5,500)
 put('Uốn răng cóc','L94–98','t4 h2.4 b'+tooth,Ft,2.4*Ft,H*6*Ft*2.4/(4*tooth**2),'thép','t9 b≥2.5 R0.6 K≤1.6',1.6*6*Ft*2.4/(9*2.5**2),500)
 const force=hypot(Ft,f*Ft),mom=max(abs(opening),abs(closing))
 const pawl=(t:number,w:number,mult:number)=>mult*(force/(w*t)+mom/(t*w**2/6))
 put('Chốt '+id,'L101–108,120','t1.7 cổ b5.2 theo PIV',force,mom,pawl(1.7,5.2,H),'thép','t4 cổ b8 R2 K≤1.6 Rp≥500',pawl(4,8,1.6),500)
 // Tiết diện vuông góc PIV→a, qua c. Đầu đối diện trên đoạn nối b tới PIV+4n.
 const loc=(radius:number,deg:number)=>[1+radius*cos(deg*rad),radius*sin(deg*rad)-25.5]
 const along=unit(loc(11.3,degrees+.6)),normal=[-along[1],along[0]],dot=(u:V,v:V)=>u[0]*v[0]+u[1]*v[1]
 const cb=loc(14.6,degrees+.6),cc=loc(13.5,degrees+19),dist=dot(cc,along)
 const high=4+(dot(cb,normal)-4)*dist/dot(cb,along),width=high-dot(cc,normal)
 const center=vadd(mul(along,dist),mul(normal,high-width/2)),lever=sub(loc(R,degrees),center)
 const localM=Ft*(abs(dot(lever,[cos(a),sin(a)]))+f*abs(dot(lever,[-sin(a),cos(a)])))
 put('Mũi '+id+' qua c','L101–106','t1.7 b'+fmt(width),force,localM,H*(force/(1.7*width)+6*localM/(1.7*width**2)),'thép','t4 b≥5 tại c K≤1.6 Rp500',1.6*(force/20+6*localM/100),500)
 put('Chốt ép vai '+id,'L106–108','t1.7 ×5',force,0,force/8.5,'thép','t4 ×6',force/24,500)
 const R5=force+push,L=46.5-y
 put('Vai M5','L40,121','Ø5 công xôn '+fmt(L),R5,L*R5,K*vm(R5*L/Z(5),R5/circle(5)),'vít','vai Ø6 hai gối nhịp 14 K≤1.6',1.6*vm(R5*3.5/Z(6),R5/circle(6)),640)
 put('W1 ép vai','L40,121','t3 Ø5',R5,L*R5,R5/15,'Al','2 tấm t5 Ø6',R5/60,240)
 put('S5 khi có tải','L112–121,224; R45','tay 20/15, mô men Nmm',push,tau,tau,'MG996R','liên động hết tải, 2 lò xo ≤15 Nmm/cái',40,450,1,'mô men',servo)
 put('M3 nhả','L113–114,120','Ø3 hẫng từ y58.5',push,push*(58.5-y),vm(push*(58.5-y)/Z(3),push/circle(3)),'vít','chỉ nhả hết tải F≤2 N, Ø3',vm(36/Z(3),2/circle(3)),640)
 extra=''
 }
}
function transmission(M:number,td:number,stall=false){
 const psi=p('Góc áp lực °',14.5,20,25)*rad
 const input=stall?tt:M/(8*eff**2),mid=input*3*eff
 for(const [pin,mom] of [[16,input],[18,mid]]){
 const ft=mom/(.375*pin),fr=ft*tan(psi),Y=(z:number)=>.484-2.87/z
 const s=ft/(6*.75*Y(pin)),b=ft/(6*.75*Y(48))
 gear.push([grade[i],mode,m,q,input,M,pin+'/48',ft,fr,Y(pin),Y(48),s,b,mat.thép/s,mat.POM/b])
 for(const [name,v,metal] of [[pin+'T',s,'thép'],['48T sau '+pin,b,'POM']] as const)
 put(name,'L11,209–214','m0.75 b6 Lewis',ft,mom,v,metal,'thép b8 Rp≥600 m0.75',v*6/8,600)
 if(pin==18){
 const a=Math.atan2(-17.2,20),t=M/18
 shaft(td,M,28,t*sin(a)-t*tan(psi)*cos(a),-t*cos(a)-t*tan(psi)*sin(a),'48T')
 }
 }
 const load1=input/6/cos(psi),load2=mid/6.75/cos(psi)
 const bending=load1*10.5*18.8/29.3+load2*10.8*18.5/29.3
 put('Trục giữa','L209–214','Ø5, nhịp 29.3, bao hai lực',load1+load2,mid,K*vm(bending/Z(5),mid/(2*Z(5))),'thép','Ø8 K≤1.6 Rp≥600',1.6*vm(bending/Z(8),mid/(2*Z(8))),600)
 put('Trục vào','L209–214','Ø5, y36',load1,input,K*vm(load1*10.5*18.8/29.3/Z(5),input/(2*Z(5))),'thép','Ø8 K≤1.6 Rp≥600',1.6*vm(load1*10.5*18.8/29.3/Z(8),input/(2*Z(8))),600)
 put('W3 ép ổ','L69–75,211','Ø16 ép dài 4.8',load1+load2,0,(load1+load2)/76.8,'PETG','W3 Al dày 6', (load1+load2)/76.8,240)
}
function hubs(M:number){
 for(const [part,d,wall,need,sy] of [['tang',8,4,M,mat['6061']],['48T ra',8,4,M,mat.POM],['48T giữa',5,3.5,M/(48/18*eff),mat.POM]] as const){
 for(const size of [3,4])for(const count of [1,2])for(const mach of [0,1]){
 const torque=size==3?p('Siết M3 Nmm',650,450,250):p('Siết M4 Nmm',1500,1000,500)
 const N=torque/(p('K siết vít',.16,.2,.25)*size)
 const tr=mu*N*count*d/2*(mach?flat:1)
 const strip=rt*N/(.5*PI*.8*size*wall),press=N/circle(.65*size)
 screws.push([grade[i],m,q,mode,part,d,'M'+size,count,mach?'vát D':'tròn',torque,N,tr,need,tr/need,strip,sy/strip,press,mat.C45/press])
 if(size==4&&count==2&&mach){
 const stress=need/((d==8?5:4)*1.5*12)
 put('Hãm '+part,'L209–215','2 M4 vát D giả định Nmm',N,need,need,'hãm','then 3×3, ăn 1.5×12, trục 10/8, moay-ơ thép',stress,500,3,'trượt Nmm',tr)
 put('Ren '+part,'L212–214','M4 ×'+wall,N,need,strip,part=='tang'?'Al':'POM','bỏ vít, then 3×3 L12 thép',rt*need/((d==8?5:4)*3*12),500)
 put('Tì vít '+part,'L209–214','đầu Ø2.6',N,need,press,'C45','then ăn 1.5×12',stress,355)
 }
 }
 }
}
function drivetrain(){
 const stall=mode.startsWith('kẹt'),td=stall?tt*8*eff**2/r:system(m*g*q,ang,ext,share,mode).td,M=td*r
 if(!stall)rope(td,system(m*g*q,ang,ext,share,mode).tn)
 if(mode=='cuốn'||stall)transmission(M,td,stall)
 else ratchet(td,M)
 hubs(M)
 if(!stall&&mode!='cuốn')put('Bánh cóc – trục','L94–98,209','THIẾU, Ø8 tròn không ghi ghép',td,M,M,'ghép','trục Ø10 then 3×3 L9, ăn 1.5 Rp500',M/(5*1.5*9),500,3,'THIẾU',1e-12)
}
for(let j=0;j<3;j++){
 settings(j);ropeLife()
 for(m of mlist)for(ang of angles)for(ext of extensions)for(share of [0,.5,1]){
 jump()
 for(q of [1,2,3])for(mode of modes){
 structure()
 if(ang==0&&ext==101&&share==0)drivetrain()
 }
 }
 m=q=ang=ext=share=0;mode='kẹt';drivetrain()
 mode='kẹt η cao';eff=.96;tt=450;r=15.5;drivetrain()
}
if(maxResidual>1e-7)throw Error('Mất cân bằng '+maxResidual)
jumps[0].push('bội nếu cột cứng','T tang nếu D+','T neo nếu D+')
save('ca-39.csv',detail);save('tai.csv',loads);save('nhay.csv',jumps);save('cóc.csv',rat);save('truc.csv',shafts)
save('rang.csv',gear);save('vit-ham.csv',screws);save('dau-day.csv',limits);save('uon-day.csv',ropes)
console.log('Sai số cân bằng lớn nhất',maxResidual,'N')

const rows=Array.from(worst.values())
const result:any[][]=[['Mục','Dòng','Tiết diện','Vật liệu','kg','bội','dải','trạng thái','°/vươn/phần A/khác','F N','M Nmm','σ MPa hoặc đại lượng so','kiểm','n','đích','đạt / chưa đạt / thiếu dữ liệu','sửa có điều kiện','đại lượng sau','n sau cùng ca','n sau xấu nhất nhóm','ca sau']]
function status(v:Rec){return v.tag=='THIẾU'?'thiếu dữ liệu':v.n<v.target?'chưa đạt':'đạt'}
for(const [k,v] of worst){
 const w=after.get(k)!
 result.push([v.name,v.src,v.sec,v.metal,v.m,v.q,grade[v.j],v.mode,v.case,v.F,v.M,v.s,v.tag,v.tag=='THIẾU'&&v.metal=='ghép'?'':v.n,v.target,status(v),v.fix,v.s2,v.n2,w.n2,w.case])
}
save('ket-qua.csv',result)
function group(a:Rec[],revised=false){
 const dic=new Map<string,Rec>()
 for(const v of a){
 const key=[v.name,v.metal].join('|'),w=dic.get(key)
 if(!w||(revised?v.n2<w.n2:v.n<w.n))dic.set(key,v)
 }
 return dic
}
const overall=group(rows),changed=group(Array.from(after.values()),true),mid=group(rows.filter(v=>v.m==3.9&&v.q==3&&v.j==1)),typ=group(rows.filter(v=>v.m==3.9&&v.q==3&&v.j==1&&v.mode=='giữ'))
const table=['# Xếp theo n/đích tăng dần, mọi ca quy định và kẹt riêng','', 'Giữa là 3,9 kg ×3, dải giữa, bao chúi, vươn, chia tải và trạng thái. Cột bao gồm cả các dải khác và kẹt. Không gộp nhảy vào ×3. Cột sửa lấy cực tiểu độc lập sau thay đổi cục bộ. F, M, σ và ca chi phối ở ket-qua.csv. THIẾU có thể kèm n giả sử nếu bổ sung chốt. “Đạt” chỉ trong mô hình.','', '|Mục|Vật liệu|Dòng|n giữa|n bao|đích|đạt / chưa đạt / thiếu dữ liệu|Phương án cục bộ|n sửa|','|---|---|---|---:|---:|---:|---|---|---:|']
for(const [key,v] of [...overall].sort((a,b)=>a[1].n/a[1].target-b[1].n/b[1].target)){
 const w=changed.get(key)!,a=mid.get(key)
 const n=(v:Rec|undefined)=>v&&v.metal!='ghép'?fmt(v.n):'—'
 table.push('|'+[v.name,v.metal,v.src,n(a),n(v),v.target,status(v),v.fix,fmt(w.n2)].join('|')+'|')
 if(w.n2<v.target)console.log(v.name,v.metal,n(a),n(v),fmt(w.n2),v.mode,v.case,w.n2<v.target?'!!!':'')
}
writeFileSync('XEP-HANG.md',table.join('\n')+'\n')
const fatigue:any[][]=[['Mục','loại','dải','lần leo','chu kỳ/lần','N','dòng','kg','bội','trạng thái','σ đỉnh đã kể Kt','σa','σm','S(N)','Su','n Goodman','chảy trước?']]
for(let j=0;j<3;j++){
 settings(j)
 for(const v of group(rows.filter(v=>v.j==j&&v.q==3&&['6061','5052','thép','C45','vít'].includes(v.metal)&&v.tag=='chảy')).values()){
 const al=['6061','5052'].includes(v.metal)
 const su=mat[v.metal]*p('Su/Rp',1.4,1.2,1.1)
 const base=al?p('S1000/Su Al',.8,.65,.5):p('S1000/Su thép',.85,.75,.6)
 const end=al?p('S1e6/Su Al',.35,.27,.18):p('S1e6/Su thép',.5,.4,.28)
 const rotating=v.name.startsWith('Trục'),mult=rotating?(v.name=='Trục vào'?8:v.name=='Trục giữa'?48/18:1)*200/(2*PI*r):1
 const alt=rotating?v.s:v.s/2,mean=rotating?0:v.s/2
 for(const n of [200,1000,5000]){
 const N=n*mult,sn=su*base*(end/base)**(max(0,Math.log10(N/1000))/3)
 fatigue.push([v.name,v.metal,grade[j],n,mult,N,v.src,v.m,v.q,v.mode,v.s,alt,mean,sn,su,1/(alt/sn+mean/su),v.n<1?'có, loại mô hình đàn hồi':'không'])
 }
 }
}
save('moi.csv',fatigue);save('gia-dinh.csv',assumptions)


// Các biến thể tách khỏi bảng xếp hạng để tránh cộng trùng cản.
const guide:any[][]=[['kg','chúi','vươn','A','μ trượt','T tang','T neo','N trên','N dưới','cản / Pcos','sai số lặp']]
settings(1)
for(m of mlist)for(ang of angles)for(ext of extensions)for(share of [0,.5,1])for(const f of [.03,.1,.2]){
 drag=0
 const P=m*g*3
 for(let count=0;count<100;count++){
 const {at,td,tn,c}=system(P,ang,ext,share,'cuốn')
 const top=norm(at(ext+37).M.slice(0,2))/(383-ext),bottom=norm(at(420).M.slice(0,2))/(383-ext)
 const d=f*(top+bottom)/(P*c)
 if(abs(d-drag)<1e-9){guide.push([m,ang,ext,share,f,td,tn,top,bottom,d,abs(d-drag)]);break}
 drag=d
 if(count==99)throw Error('Không hội tụ trượt')
 }
}
save('truot.csv',guide)
const D1=hypot(20,17.2),D2=hypot(25.2,4.8),mx=-96+20*24.75/D1,mz=126-17.2*24.75/D1
const geometry=[['L11,209–214','a vẽ','a m0.75','lệch','khe đỉnh chuẩn','khe theo vòng CAD','x sửa','z sửa'],
 ['DR–MID',D1,24.75,D1-24.75,D1-26.25,D1-(38.2+14.2)/2,mx,mz],
 ['MID–INP',D2,24,D2-24,D2-25.5,D2-(38.2+12.6)/2,mx+25.2*24/D2,mz-4.8*24/D2]]
save('tam.csv',geometry)
const creep:any[][]=[['[GIẢ ĐỊNH] dải','giờ','áp MPa','E0 MPa','hệ số tăng biến dạng ở 1000h','mũ','lún K3 mm','lún gờ mm','n áp lâu','ghi chú']]
for(let j=0;j<3;j++){
 settings(j);const stress=rows.find(v=>v.name=='K3 rão'&&v.j==j)!.s
 const e0=p('E0 PETG MPa',2200,1600,1000),phi=p('Hệ số rão tăng thêm 1000h',.2,.6,1.5),a=p('Mũ rão thời gian',.15,.25,.35)
 for(const t of [24,720,4320]){
 const strain=stress/e0*(1+phi*(t/1000)**a)
 creep.push([grade[i],t,stress,e0,phi,a,strain*3,strain*4,mat.rão/stress,stress>mat.PETG?'quá chảy, ngoại suy vô hiệu':'ép không đổi, cần đo'])
 }
}
save('rao.csv',creep);save('gia-dinh.csv',assumptions)
const range=(a:any[][],n:number)=>[min(...a.map(v=>v[n])),max(...a.map(v=>v[n]))].map(fmt)
for(const k of ['thép','HMPE']){
 const a=jumps.slice(1).filter(v=>v[5]==k)
 console.log(k,'bội',range(a,15),range(a,16),'đệm',range(a,22),'đỉnh N',range(a,17),'T D+',range(a,24),'rơi',range(a,10))
}
console.log('Trượt',range(guide.slice(1),9),'T',range(guide.slice(1),5))
for(const v of detail.slice(1))if(v[2]==11&&v[3]==201&&v[4]==.5&&v[5]=='giữ'&&v[1]!='5052'&&['Lòng A','M4 móc z432','Ống 15 uốn xoắn'].includes(v[0]))console.log(v[0],v[13],fmt(v[10]))
console.log('Số ca tải, nhảy, nhóm, kiểm',loads.length-1,jumps.length-1,rows.length,overall.size)
console.log(geometry)
if([...changed.values()].some(v=>v.n2<v.target))throw Error('Xem phương án sửa')

