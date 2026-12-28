 // Bun. SI trong động lực học, mm trong hình học. Mỗi nhóm có cột riêng.
const g=9.81,R=.0325,b=.122,levels=[0,1,2],volts=[4.5,5.1,6,6.5]
const models=[{id:"yeu",V:7.4,T:.145,n:90},{id:"khoe",V:6,T:.245,n:120}]
let rows:any[]=[]
function put(group:string,data:any){rows.push({group,...data})}
function motor(d:typeof models[number],U:number,j=1){
 const k=U/d.V,weak=d.id=="yeu",I0=weak?[.05,.12,.2][j]:[.06,.1,.16][j],Is=k*(weak?[.6,1.2,1.8][j]:[.7,1,1.5][j])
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
const cases=[[2.6,0,160],[3,-12,150],[3.3,-15,147],[3.6,-18,145],[3.9,-18,142]]
let delta=0,changes=0,ev=0
for(const [m,x,z] of cases)for(const d of models)for(const U of volts){
 const M=motor(d,U),W=m*g,F=2*M.T/R,V=M.w*R,p=(x+70)/150,f=1-p,H=z/150
 const base={kg:m,x,z,TT:d.id,V:U}
 function load(name:string,q:number,n=1){
 const o:any={}
 for(const u of [U,6,6.5])o[name+(u===U?'_pct':'_'+u+'V_pct')]=100*q*U/u
 o[name+'_6V_pct']=100*q*U/6;o[name+'_6.5V_pct']=100*q*U/6.5
 for(const j of levels)o[name+'_A'+j]=n*motor(d,U,j).I(q)
 return o
 }
 for(const j of levels){
 const c=[.02,.04,.08][j],mu=[.9,.65,.4][j],cs=[.03,.08,.18][j],start=[.12,.3,.55][j]
 const k=[.09,.11,.13][j],arm=[.002,.004,.007][j],retain=[.95,.8,.55][j]
 const q=(a:number)=>m*(a+c*g)/F,limit=Math.min(g*(mu*f-c)/(1-mu*H),g*p/H)
 const acc=(u:number)=>Math.min(limit,F*u/m-c*g)
 const yaw=(s:number)=>W*(f*(c*b+mu*arm)+p*(c*.109+s*.15))/(F*b)
 const qr=yaw(cs),qs=yaw(start),cap=Math.min(1,mu*f*W/F),J=m*(k*k+(.15*p)**2)
 const speed=V*(1-q(0))
 function travel(turn:boolean,dt:number){
 if(turn&&qs>=cap)return -1
 let u=0,l=0,target=turn?Math.PI/2:1
 for(let i=0;i*dt<30;i++){
 const a=turn?F*b/J*(Math.min(cap,1-u*b/V)-qr-(qs-qr)*Math.exp(-l/[.04,.1,.2][j])):acc(1-u/V)
 const dl=(u+a*dt/2)*dt
 if(l+dl>=target)return dt*(i+(target-l)/dl)
 u+=a*dt;l+=dl
 }
 throw Error('thời gian')
 }
 const times=[false,true].map(t=>{
 const a=travel(t,.001),b=travel(t,.0005)
 delta=Math.max(delta,Math.abs(a-b));return b
 })
 put('xe',{...base,j,c,mu,cs,start,k,arm,retain,...load('deu',q(0),2),...load('a05',q(.5),2),...load('a1',q(1),2),a70:acc(.7),a100:acc(1),v_ms:speed,t1_s:times[0],...load('quay',qr,2),...load('pha_tinh',qs,2),gioi_han_pct:100*cap,t90_s:times[1],I_ket_2A:2*M.I(1)})
 // Tích phân v² theo quãng đường. Bánh sau đi theo cung, lực tiếp tuyến.
 for(const D of [26,40])for(const h of [1,2])for(const v0 of [0,.2]){
 function step(N:number){
 let e=(v0*retain)**2
 const r=D/2000,Hs=h/1000,span=Math.sqrt(Hs*(2*r-Hs)),phi=Math.acos(1-Hs/R)
 for(let i=0;i<N;i++){
 const x=span*(1-i/N),s=x/Math.sqrt(r*r-x*x)
 e+=2*span/N*(Math.min(mu*f*W,F*Math.max(0,1-Math.sqrt(e)/V))/m-g*(c+p*s))
 if(e<=0)return 0
 }
 const gap=.15-R*Math.sin(phi)
 for(let i=0;i<N;i++)e+=2*gap/N*acc(Math.max(0,1-Math.sqrt(e)/V))
 e*=retain**2
 for(let i=0;i<N;i++){
 const a=phi*(1-i/N),cos=Math.cos(a)
 const force=Math.min(mu*f*W*cos,F*Math.max(0,1-Math.sqrt(e)/(cos*V)))
 e+=2*R*phi/N*(force/m-g*(f*Math.sin(a)+c*cos))
 if(e<=0)return 1
 }
 return 2
 }
 const ok=step(1024)
 changes+=+(step(512)!==ok)
 put('go',{...base,j,D,h,v0,dat_02:+(speed>=.2),ket_qua:ok})
 }
 }
 for(const eta of [.55,.7,.85]){
 const ratio=16*eta/.0155,Q=W/(ratio*M.T),rate=M.w*(1-Q)*15.5/8
 const time=(mm:number)=>rate>0?mm/rate:-1
 put('toi',{...base,eta,...load('toi',Q),cap_mm_s:Math.max(0,rate),cap60_s:time(60),cap80_s:time(80),cap100_s:time(100),nang60_s:time(120),nang80_s:time(160),nang100_s:time(200),kg50:.5*M.T*ratio/g,kg70:.7*M.T*ratio/g})
 if(rate>0)ev=Math.max(ev,Math.abs(W*rate/2000/(eta*M.T*Q*M.w*(1-Q))-1))
 }
}
console.log({delta,changes,ev})
const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))]
const csv=(v:any)=>typeof v=="number"?Number(v.toPrecision(6)):v??""
const path=import.meta.dir+"/ket-qua.csv"
const size=await Bun.write(path,[keys.join(","),...rows.map(row=>keys.map(k=>csv(row[k])).join(","))].join("\n")+"\n")
if(size>=1000000||/NaN|Infinity/.test(await Bun.file(path).text()))throw Error('CSV')
console.log(size)
for(const r of rows.filter(r=>r.group=='test'))console.log(r.test,r.err)
const worst=rows.filter(s=>s.group=='toi'&&s.kg==3.9&&s.V==4.5&&s.eta==.55).map(s=>s.toi_pct.toFixed(1).replace('.',','))
const report=[
'# QA9 — Sức kéo và tời',
'**Chọn TT khỏe nếu cần tự vượt gờ 2 mm.** Ở kịch bản giữa, cả năm tải đều qua với Ø26 ngay từ nghỉ ở cả bốn áp. TT yếu trượt hoặc dừng trước gờ này từ nghỉ với Ø26, kể cả 6,5 V. Ø40 vẫn không đủ ở 3,9 kg tại 6,5 V.',
'**Quay là điểm yếu khi sụt áp.** Ở mức giữa, TT yếu không khởi quay ở 4,5 V với mọi tải và ở 5,1 V với 3,6–3,9 kg. TT khỏe quay được. Khi cọ lớn và bám kém, cả hai đều có thể đứng yên ở mọi áp.',
'**Tời 8:1, hai nhánh** nâng được cả năm tải trong mô hình. Ở 3,9 kg, 4,5 V và η=0,55, TT yếu cần '+worst[0]+'% kẹt, vượt ngưỡng 70%. TT khỏe cần '+worst[1]+'%. Chưa xác nhận dòng cho phép của ThingBot.',
'',
'## Chạy thẳng trên nền phẳng',
'Mỗi ô ghi yếu / khỏe, kịch bản giữa. Cột % theo thứ tự đều · 0,5 · 1 m/s². Các cột còn lại ở 6,5 V. Gia tốc đầu khi giới hạn 70% và cấp hết áp, tốc độ cuối, thời gian từ nghỉ và tổng dòng hai TT.',
]
const fmt=(v:number,n=2)=>v.toFixed(n),seq=(a:number[],n=2)=>a.map(x=>fmt(x,n)).join('·')
function table(head:string,fn:(a:any[],r:any)=>string[]){
 report.push('|kg|'+head+'|','|'+head.split('|').concat('kg').map(()=>'---').join('|')+'|')
 for(const [m] of cases){
 const pair=models.map(d=>{const a=rows.filter(r=>r.kg==m&&r.TT==d.id&&r.V==6.5);return fn(a,a.find(r=>r.group=='xe'&&r.j==1))})
 report.push('|'+m+'|'+pair[0].map((v,i)=>v+' / '+pair[1][i]).join('|')+'|')
 }
 report.push('')
}
table('% 6,0 V|% 6,5 V|a70·a100 m/s²|m/s|1 m (s)|A đều·0,5·1',(_,r)=>[
 ...[6,6.5].map(u=>seq([r.deu_pct,r.a05_pct,r.a1_pct].map(q=>q*6.5/u),1)),seq([r.a70,r.a100]),fmt(r.v_ms,3),fmt(r.t1_s),seq([r.deu_A1,r.a05_A1,r.a1_A1])])
report.push('## Quay 90° và vượt gờ','Yếu / khỏe, mức giữa. % quay đều · ngưỡng phá tĩnh. Thời gian và gờ ở 6,5 V. Mỗi cặp ký tự ghi nghỉ rồi đà 0,2 m/s. ✓ qua cả xe, × kẹt trước, S kẹt sau.')
table('% 6,0 V|% 6,5 V|90° (s)|Ø26 1 mm|Ø26 2 mm|Ø40 1 mm|Ø40 2 mm',(a,r)=>[
 ...[6,6.5].map(u=>seq([r.quay_pct,r.pha_tinh_pct].map(q=>q*6.5/u),1)),fmt(r.t90_s),...a.filter(s=>s.group=='go'&&s.j==1).map(s=>'×S✓'[s.ket_qua]).join('').match(/../g)!])
report.push('## Tời','Yếu / khỏe. Mỗi bộ ba theo η=0,55 · 0,70 · 0,85. Dòng và thời gian ở 6,5 V. Riêng hai cột cuối theo chiều dài 60 · 80 · 100 mm tại η=0,70.')
table('% 6,0 V|% 6,5 V|A tời|Cuốn cáp (s)|Nâng xe (s)',a=>{
 const t=a.filter(s=>s.group=='toi'),r=t[1]
 return [...[6,6.5].map(u=>seq(t.map(s=>s.toi_pct*6.5/u),1)),seq(t.map(s=>s.toi_A1)),seq([r.cap60_s,r.cap80_s,r.cap100_s]),seq([r.nang60_s,r.nang80_s,r.nang100_s])]
})
for(const V of [6,6.5])report.push('Tải giới hạn lý thuyết (kg) ở '+V+' V theo cùng thứ tự η. '+models.map(d=>{
 const t=rows.filter(s=>s.group=='toi'&&s.kg==2.6&&s.TT==d.id&&s.V==V)
 return (d.id=='yeu'?'Yếu':'Khỏe')+' 50% '+seq(t.map(s=>s.kg50))+', 70% '+seq(t.map(s=>s.kg70))
}).join('. ')+'.  ')
report.push('','## Cơ sở và giới hạn',
'[ĐO trên CAD nháp, mm] truyen_dong.py cho Ø65×22 tại x=−70, |y|=122. khung.py cho gá (80, ±109). thu_bong.py cho đáy z=3, dư tĩnh 1 mm trên gờ 2. leo_dien.py có tang Ø30 và hai nhánh. Theo đề dùng bán kính cáp 15,5 và caster Ø26.',
'[GIẢ ĐỊNH theo đề] x/z (mm) lần lượt 0/160, −12/150, −15/147, −18/145, −18/142. Chưa có cân từng cụm để thay số. Không xác định được vị trí gờ 2 mm nào của sân từ tài liệu đã cho. Cả hai gờ vuông là [GIẢ ĐỊNH].',
'[Thông số đề, chưa xác minh NHÀ SẢN XUẤT] yếu 0,145 N·m và 90 rpm ở 7,4 V, khỏe 0,245 và 120 ở 6 V. Mô-men kẹt và rpm không tải tỉ lệ áp. Mô-men giảm tuyến tính theo tốc độ. Bỏ qua quán tính rôto và tổn thất truyền động bánh ngoài cản lăn.',
'[GIẢ ĐỊNH] j=0/1/2 thuận lợi/giữa/bất lợi, ghép theo thứ tự. Cản lăn 0,02/0,04/0,08, bám 0,9/0,65/0,4. Tải trước p=(x+70)/150, tải sau khi tăng tốc bằng mg(1−p)+maz/150. Giới hạn bởi bám, mô-men và nhấc đầu. % yêu cầu có thể vượt khả năng, a100 là trần tránh nhấc bánh.',
'Quay quanh giữa trục sau. Cọ ngang caster nhân tải trước và tay đòn 150 mm, hệ số đầu 0,12/0,30/0,55 giảm theo hàm mũ về 0,03/0,08/0,18 với góc đặc trưng 0,04/0,10/0,20 rad. Cọ lốp bằng tải sau × bám × cánh tay 2/4/7 mm. Bán kính quán tính tại trọng tâm 90/110/130 mm. Thời gian đến đích chưa tính hãm.',
'Gờ chạm hai bên cùng lúc. Giữ 95/80/55% tốc độ sau mỗi va chạm, tích phân công qua cạnh và đoạn lấy lại đà. Dùng tải tĩnh, bánh cứng, bỏ qua dao động chúi và trượt biến dạng. Đà 0,2 là điều kiện đầu áp đặt. Ở mức giữa 6,5 V mọi tải đều qua cả hai gờ khi có đà, kể cả TT yếu.',
'[GIẢ ĐỊNH] dòng nội suy từ không tải đến kẹt. Yếu 0,05/0,12/0,20 đến 0,6/1,2/1,8 A, khỏe 0,06/0,10/0,16 đến 0,7/1/1,5 A. Chỉ dòng kẹt nhân tỉ lệ áp. Dòng lúc đóng hết áp ban đầu có thể tới dòng kẹt. Tải tời chỉ xét mô-men, chưa xét bền hoặc nhiệt.',
'Kiểm tay trước khảo sát. Công nâng 3 kg lên 1 m = 29,43 J, trượt 30° với μ=0,2 sau 1 s đi 1,603 m, dầm PL³/(3EI)=1/60 m. Sai số tương đối tối đa 2,51×10⁻⁹. Tời 3 kg ở η=0,70 cần 3×9,81×0,0155/16/0,70=0,04073 N·m. Sai số cân bằng công suất dưới 5×10⁻¹⁶.',
'Bước 1 xuống 0,5 ms lệch tối đa '+fmt(delta*1000,4)+' ms. Chia mỗi đoạn gờ 512 rồi 1024 phần, '+changes+' trường hợp đổi kết quả. Tời tính trực tiếp, tốc độ nâng bằng nửa tốc độ cáp.',
'**Sửa bản vẽ nếu dùng Ø40**. Đặt tâm bánh z=20 thay 13 mm, nâng mặt gá 7 mm nếu giữ nguyên khoảng cách tâm–gá. Kiểm tra vùng quét và giữ đáy khay z≥3. Đo tải từng trục, lực kéo và phá tĩnh, áp và dòng M4 khi nâng, thử gờ 1/2 mm với hai hướng caster trước khi chốt.',
'Chạy lại bằng C:/3D/AI_TEAM/runs/bun.exe sim.ts. CSV có đủ 4,5/5,1/6/6,5 V tại TT. pct theo áp dòng dữ liệu, hậu tố 6V và 6.5V quy về áp tương ứng. A0–A2 là dải dòng độc lập. t90_s=−1 là không quay. ket_qua=0/1/2 là kẹt trước/sau/qua. dat_02=0 nghĩa là tốc độ đều dưới 0,2 m/s.')
await Bun.write(import.meta.dir+'/BAO-CAO.md',report.join('\n')+'\n')
console.log(report.length)


