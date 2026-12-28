import json
seen=set()
for o in json.load(open('du_lieu/qa9_obb.json')):
    lo,hi=o['b']
    if lo[1]<10.9 and hi[1]>7.1 and hi[2]<=82 and lo[2]>-150 and abs(lo[0]+hi[0])/2<84 and not any(k in o['n'] for k in ('wire','rail_','paddle')):
        print(o['n'][-78:],o['t'][:8],'X%.1f..%.1f Y%.1f..%.1f Z%.1f..%.1f'%(lo[0],hi[0],lo[1],hi[1],lo[2],hi[2]))
print('--- chi tiết tựa trên sàn (đáy Y 10,5..11,6)')
for o in json.load(open('du_lieu/qa9_obb.json')):
    lo,hi=o['b']
    if 10.5<=lo[1]<=11.6 and lo[2]<82 and not any(k in o['n'] for k in ('wire','mount_M')):
        print(o['n'][-70:],o['t'][:8],'X%.1f..%.1f Y%.1f..%.1f Z%.1f..%.1f'%(lo[0],hi[0],lo[1],hi[1],lo[2],hi[2]))
