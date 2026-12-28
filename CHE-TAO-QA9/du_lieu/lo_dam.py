import json
for o in json.load(open('du_lieu/qa9_obb.json')):
    lo,hi=o['b']
    for sd,a,b in (('T',80,84),('P',-84,-80)):
        if lo[0]<b and hi[0]>a and lo[1]<62 and hi[1]>7 and lo[2]<95 and hi[2]>-145 and not any(k in o['n'] for k in ('mount_M1','mount_M2','wire','deck','mount_S4')):
            print(sd,o['n'][-70:],o['t'][:8],'X%.0f..%.0f Y%.1f..%.1f Z%.1f..%.1f'%(lo[0],hi[0],lo[1],hi[1],lo[2],hi[2]))
