import json,sys,re
pat=re.compile(sys.argv[1]); no=re.compile(sys.argv[2]) if len(sys.argv)>2 else None
for o in json.load(open('du_lieu/qa9_obb.json')):
    if pat.search(o['n']) and not (no and no.search(o['n'])):
        lo,hi=o['b']; s=o['s']
        print(o['n'].split('/')[-2][-26:]+'/'+o['n'].split('/')[-1][-34:] if '/' in o['n'] else o['n'],o['t'][:5],'x%.1f..%.1f y%.1f..%.1f z%.1f..%.1f'%(lo[2],hi[2],lo[0],hi[0],lo[1],hi[1]),'| %.1f %.1f %.1f'%tuple(s))
