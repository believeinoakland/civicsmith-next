import json,subprocess,sys,difflib,os,re
os.environ['NODE_NO_WARNINGS']='1'
d=json.load(open(sys.argv[1])); print("REASON:",d['reason'])
for o in d['ops']:
    if o['op']=='add': print("\n## ADD",o['title'],'\n',o['body'],{k:v for k,v in o.items() if k not in('title','body')})
    elif o['op']=='edit':
        r=subprocess.run(['node','tools/canon/cli/canon.mjs','show',o['key'],'--full','--json'],capture_output=True,text=True).stdout
        j=json.loads(r); j=j[0] if isinstance(j,list) else j; j=j.get('entry',j)
        print("\n## EDIT",o['key'],j.get('title'),'->',o.get('title','(same)'))
        if 'body' not in o: continue
        a=re.findall(r'\S+|\n',j['body']);b=re.findall(r'\S+|\n',o['body'])
        for t,i1,i2,k1,k2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
            if t!='equal': print("  @",' '.join(a[max(0,i1-6):i1]),"\n   -",' '.join(a[i1:i2]),"\n   +",' '.join(b[k1:k2]))
    else: print(o['op'],{k:v for k,v in o.items() if k not in('op','note')})
