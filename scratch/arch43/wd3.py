import json,subprocess,sys,difflib,os,re,glob
os.environ['NODE_NO_WARNINGS']='1'
S=os.path.dirname(os.path.abspath(__file__))
base={}
for n in 'figures told case docket event hold doubt names'.split():
    for o in json.load(open(f'{S}/f1394/fold-{n}.json'))['ops']:
        if o['op']=='edit' and 'body' in o: base[o['key']]=o['body']
for f in sys.argv[1:]:
    d=json.load(open(f)); print("\n=====",os.path.basename(f))
    for o in d['ops']:
        if o['op']=='add': print("\n## ADD",o['title'],'\n',o['body'],{k:v for k,v in o.items() if k not in('title','body','note')}); continue
        if o['op']!='edit': print(o); continue
        if o['key'] in base: a=base[o['key']];t0='[1394 draft]'
        else:
            r=subprocess.run(['node','tools/canon/cli/canon.mjs','show',o['key'],'--full','--json'],capture_output=True,text=True).stdout
            try: j=json.loads(r)
            except Exception: print('## EDIT',o['key'],'??',json.dumps(o)[:1500]);continue
            j=j[0] if isinstance(j,list) else j; j=j.get('entry',j); a=j['body'];t0=j.get('title')
        print("\n## EDIT",o['key'],t0,'->',o.get('title','(same)'))
        if 'body' not in o: print({k:v for k,v in o.items() if k!='note'});continue
        a=re.findall(r'\S+|\n',a);b=re.findall(r'\S+|\n',o['body'])
        for t,i1,i2,k1,k2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
            if t!='equal': print("  @",' '.join(a[max(0,i1-6):i1]),"\n   -",' '.join(a[i1:i2]),"\n   +",' '.join(b[k1:k2]))
