import json,subprocess,sys
for f in sys.argv[1:]:
    for o in json.load(open(f))['ops']:
        if o['op']=='edit' and not o['key'].startswith(('@','KEY')):
            r=subprocess.run(['node','tools/canon/cli/canon.mjs','show',o['key'],'--full','--json'],capture_output=True,text=True).stdout
            try: j=json.loads(r)
            except Exception: print(o['key'],'9 ??',r[:200]); continue
            j=j[0] if isinstance(j,list) else j
            s=json.dumps(j.get('last_change')); import re
            m=re.search(r'20\d\d-\d\d-\d\dT[\d:]+',s); print(o['key'],m.group(0) if m else s[:200])
