import json,math,sys,re
LO=(0,48.);HI=(60.,310.22);E=math.hypot(60,HI[1]-48);UX=60/E;UZ=(HI[1]-48)/E
for o in json.load(open('du_lieu/qa9_obb.json')):
    if re.search(sys.argv[1],o['n']):
        c=o['c'];x,y,z=c[2],c[0],c[1]
        dx,dz=x,z-48
        ax=[(v[2],v[0],v[1]) for v in (o['x'],o['y'])]
        print(o['n'].split('/')[-1][-30:],o['t'][:5],'tâm x%.1f y%.1f z%.1f u%.1f n%.1f'%(x,y,z,dx*UX+dz*UZ,dx*UZ-dz*UX),'s',[round(v,1) for v in o['s']],'gx',[round(v,2) for v in ax[0]],'gy',[round(v,2) for v in ax[1]])
