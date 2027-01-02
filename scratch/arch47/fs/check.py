import json,glob,os,re
B=os.path.dirname(os.path.abspath(__file__))+'/'; n=0
for f in sorted(glob.glob(B+'fold-*.json')):
    d=json.load(open(f)); ed=[o['key'] for o in d['ops'] if o['op']=='edit']+['@'+o['ref'] for o in d['ops'] if o['op']=='add']
    assert d['reason'] and d['source'] and set(d['owes'])==set(ed) and len(ed)==len(set(ed)),f
    assert all(o.get('note') and o['body'].strip() and 'title' not in o for o in d['ops'] if o['op']=='edit'),f
    assert {o['key'] for o in d['ops'] if o['op']=='source'}==set(ed),f
    assert all(o['op'] in('add','edit','source','link') and o.get('rel','see')=='see' for o in d['ops']),f
    for o in d['ops']:
        if o['op'] in('edit','add'): assert not re.search(r'\bitem \d{3}|Arch|Port #',o['body']),o.get('key',o.get('ref'))
    n+=len(ed); print(os.path.basename(f),len(d['ops']),'ops',len(ed),'entries ok')
print(n)
