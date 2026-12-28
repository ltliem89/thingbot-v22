# Gam từng cụm. Đồ mua dùng số ước riêng; phần in theo vỏ + ruột. Tất cả là ƯỚC, chưa cân.
import csv,sys,re
R=list(csv.DictReader(open('chi_tiet.csv',encoding='utf8')))
FIX=[('TT_1_90',30),('MG996R',55),('SG90',9),('ThingBot',60),('hop_pin',60),('thu_PS2',15),('cong_tac',6),('banh_65',35),('625ZZ',5),('F625',5.5),('606ZZ',6),('F688',6)]
RHO=[('can_go',.65),('mut',.03),('xop',.05),('puly_16T',2.7),('puly',2.7),('POM',1.41),('ong_vuong',2.7),('ong_trong',2.7),('ong_nhom',2.7),('horn',2.7),('khop_noi',2.7),('tang_D30',2.7),('moay_o',2.7),('banh_rang_20T',1.41)]
def gam(r,wall=1.7,inf=.3,cu=False):
    n=r['ten'];v=float(r['cm3']);a=float(r['cm2'])
    if n.startswith('LAM'): return 4
    if n.startswith('KL'): return v*(7.85 if 'thep' in n else 2.7)
    if n.startswith('MUA'):
        for k,m in FIX:
            if k in n: return m
        for k,d in RHO:
            if k in n: return d*v
        return 7.8*v
    s=min(v,a*wall/10); return 1.27*(s+inf*(v-s))
IN=lambda r: not r['ten'].startswith(('KL','MUA','LAM'))
if __name__=='__main__':
    for w,i,t in((1.7,.3,'4 vách, 30%'),(1.26,.15,'3 vách, 15%'),(.84,.15,'2 vách, 15%'),(99,1,'đặc')):
        g={};
        for r in R:
            k=(r['cum'],IN(r)); g[k]=g.get(k,0)+gam(r,w,i)
        print(t,'in',round(sum(v for k,v in g.items() if k[1])),'mua+KL',round(sum(v for k,v in g.items() if not k[1])),'| ',{c:(round(g.get((c,True),0)),round(g.get((c,False),0))) for c in dict.fromkeys(r['cum'] for r in R)})
    M=sum(gam(r) for r in R); print('tổng',M,'tâm',[round(sum(gam(r)*float(r[a]) for r in R)/M,1) for a in 'xyz'])
    for r in sorted(R,key=lambda r:-gam(r))[:75]: print(f"{gam(r):6.1f} {r['cum']:6} {r['ten']}")
