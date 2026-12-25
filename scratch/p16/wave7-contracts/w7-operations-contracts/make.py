import re,json,sys,subprocess,os
S=os.path.dirname(os.path.abspath(__file__))+'/'
OUT='/home/user/w7-operations-contracts/docs/engineering/slices/splits/contracts/'
W='/home/user/w7-operations-contracts/'
assign=json.load(open(S+'assign.json'))
P=['standing-acts','operations','sweeps']
def items(text):
    """each export with its comment and canon lines: name -> text; and the order; and the section of each"""
    lines=text.split('\n'); out={}; order=[]; sec={}; cur=None; buf=[]; i=0
    while i<len(lines):
        l=lines[i]
        m=re.match(r'// ---- (.+) ----$',l)
        if m: cur=m.group(1); buf=[]; i+=1; continue
        if re.match(r'(/\*\*| \*|//)',l): buf.append(l); i+=1; continue
        m=re.match(r'export (?:declare )?(?:const|type|function) (\w+)',l)
        if m:
            n=m.group(1); body=[l]; i+=1
            while not (body[-1].rstrip().endswith(';') and (len(body)==1 or not re.match(r'  ',body[-1]) or balanced('\n'.join(body)))) or not balanced('\n'.join(body)):
                body.append(lines[i]); i+=1
            assert n not in out,n
            out[n]='\n'.join(buf+body); order.append(n); sec[n]=cur; buf=[]; continue
        buf=[]; i+=1
    return out,order,sec
def balanced(t):
    t=re.sub(r'/\*\*.*?\*/|//[^\n]*','',t,flags=re.S); t=re.sub(r'"[^"\n]*"','',t).replace('=>','')
    return all(t.count(a)==t.count(b) for a,b in ('()','[]','{}','<>'))
def declare(t):
    """export const X: T = XImpl;  ->  export declare const X: T;"""
    m=re.search(r'^export const (\w+)',t,re.M)
    if not m: return t
    n=m.group(1)
    t2=re.sub(r'\s*=\s*%sImpl;\s*$'%n,';',t); assert t2!=t,n
    return t2.replace('export const %s'%n,'export declare const %s'%n,1)
def rewrap(t,force=False):
    """sets again the paragraphs of a comment that hold a line over 120"""
    def block(m):
        ind=m.group(1); c=m.group(0)
        ls=c.split('\n')
        if len(ls)<2 and len(c)<=120 or not force and not any(len(l)>120 and not l.lstrip().startswith('*  |') for l in ls): return c
        inner=[re.sub(r'^\s*(/\*\* ?| \* ? ?|\* ? ?)','',l,count=1) if k else l.strip()[4:] for k,l in enumerate(ls)]
        inner[-1]=re.sub(r'\s*\*/$','',inner[-1])
        paras=[]; 
        for l in inner:
            if l.strip()=='' : paras.append(['']); paras.append([])
            elif l.startswith('|'): paras.append([l])
            elif re.match(r'(- |\*\*|\* )',l) or not paras: paras.append([l])
            elif paras[-1] and paras[-1][0].startswith('|'): paras.append([l])
            else: paras[-1].append(l)
        out=[]
        for p in paras:
            if not p: continue
            if p==['']: out.append(''); continue
            if p[0].startswith('|'): out.append(p[0]); continue
            hang='  ' if p[0].startswith('- ') else ''
            words=' '.join(x.strip() for x in p).split(' '); cur=''
            for w in words:
                first=not out and True
                if cur and len(ind)+4+len(cur)+1+len(w)>119: out.append(cur); cur=hang+w
                else: cur=(cur+' '+w) if cur.strip() else cur+w
            out.append(cur)
        r=[ind+'/** '+out[0]]+[(ind+' *  '+l).rstrip() for l in out[1:]]
        r[-1]+=' */'
        return '\n'.join(r)
    return re.sub(r'^( *)/\*\*.*?\*/',block,t,flags=re.S|re.M)
src,order,sec=items(open(S+'source.ts').read())
watch,_,_=items(open(S+'watch.ts').read())
assert set(src)==set(assign) and len(order)==170
exec(open(S+'plan.py').read())   # DIVIDED, WATCH, EDITS, LAYOUT, HEAD, MODULE
new={p:items(open(S+f'new-{p}.ts').read())[0] for p in P}
changed={}   # item -> list of (reason, old, new)
def text_of(n,p):
    if n in new[p]: return new[p][n]
    t=src[n]
    if n in WATCH:
        assert watch[n]!=t,n; changed.setdefault(n,[]).append('as `claude/w4-capture-users-watch` has it'); t=watch[n]
    t=declare(t)
    h={'standing-acts':('operating: Operating','acts: StandingActs'),'sweeps':('operating: Operating','sweeping: Sweeps')}.get(p)
    if h and h[0] in t: t=t.replace(*h); changed.setdefault(n,[]).append('the handle')
    o="A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does"
    if o in t: t=t.replace(o,"A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does"); changed.setdefault(n,[]).append("`rrsk3k` by its title of today")
    for old,nw,why in EDITS.get(n,[]):
        pat=r'(?:\s*\n \*\s+| )'.join(re.escape(w) for w in re.split(r'\s*\n \*  | ',old))
        assert len(re.findall(pat,t))==1,(n,t.count(old),old)
        t=re.sub(pat,lambda m:nw,t); changed.setdefault(n,[]).append(why)
    return t
placed={}
papers={}
for p in P:
    out=[HEAD[p].strip('\n'),'','@@IMPORTS@@','']
    body=''
    for title,names in LAYOUT[p]:
        body+=f'\n// ---- {title} ----\n'
        if isinstance(names,str): names=names.split()
        for n in names:
            body+='\n'+rewrap(text_of(n,p),bool(EDITS.get(n)) or n in new[p])+'\n'; placed.setdefault(n,[]).append(p)
    papers[p]=(out,body)
# every item of the source in one paper, but those divided, which stand in one paper each by their own names
for n in order:
    got=placed.get(n,[])
    want=[assign[n]] if n not in MOVED else [MOVED[n]]
    if n=='RegistrationRefused': want=P
    assert got==want,(n,got,want)
for p in P:
    for n in new[p]: assert placed.get(n,[]).count(p)==1 or n in new[p] and p in placed.get(n,[]),(p,n)
decl={n:p for n,ps in placed.items() for p in ps if n!='RegistrationRefused'}
for p in P:
    out,body=papers[p]
    code=re.sub(r'/\*\*.*?\*/|//[^\n]*','',body,flags=re.S); code=re.sub(r'"[^"\n]*"','',code)
    local={n for n,ps in placed.items() if p in ps}
    props=set(re.findall(r'(?:readonly\s+)(\w+)\??:',code))|set(re.findall(r'[(,]\s*(\w+)\??:',code))
    used={w for w in re.findall(r'(?<![.\w])([A-Za-z_]\w*)',code)}-local
    by={}
    for w in used:
        if w in decl: by.setdefault('@civicsmith/slice-'+decl[w],[]).append(w)
        elif w in MODULE: by.setdefault(MODULE[w][0],[]).append(w if len(MODULE[w])==1 else f'{MODULE[w][1]} as {w}')
        elif re.match(r'[A-Z]\w+$',w) and w not in ('Readonly','Record','Exclude','Extract','Omit','Promise','T','Item','C'): print('UNKNOWN',p,w)
    for m in by:
        if m.startswith('@civicsmith/slice-'): 
            q=m.split('slice-')[1]
            assert q not in P or P.index(q)<P.index(p),(p,m,by[m])
    imp=''.join('import type { '+', '.join(sorted(set(v),key=str.lower))+f' }} from "{m}";\n' for m,v in sorted(by.items()))
    t='\n'.join(out).replace('@@IMPORTS@@\n',imp)+body
    r=subprocess.run(['pnpm','exec','biome','format','--stdin-file-path=packages/x/contract.ts'],input=t,capture_output=True,text=True,cwd=W)
    if r.returncode: print(p,r.stderr[:3000]); open(S+f'bad-{p}.ts','w').write(t); continue
    open(OUT+f'slice-{p}.ts','w').write(r.stdout)
    # bound: import of each Impl by file, and " = XImpl"
    vals=re.findall(r'^export declare const (\w+)',r.stdout,re.M)
    bound=len(r.stdout.encode())+sum(len(f'  {v} as {v}Impl,\n')+len(f' = {v}Impl')-len('declare ') for v in vals)+14*40
    print(p,len(r.stdout.encode()),'bound',bound,'values',len(vals),'items',len(local))
if '-v' in sys.argv:
    print('unchanged',170-len([n for n in order if n in changed or n in DIVIDED or n in WHOLE]),'changed',{n:changed[n] for n in changed})
# names in comments declared elsewhere, neither imported nor qualified
for p in P:
    t=open(OUT+f'slice-{p}.ts').read(); imps=set(re.findall(r'\w+',''.join(re.findall(r'import type \{([^}]*)\}',t))))
    b,_,_=items(t)
    for n,x in b.items():
        c=re.sub(r'\n\s*(\*|//)\s*',' ',x)
        for m in re.finditer(r'`(\w+)(?:\.\w+)?`',c):
            w=m.group(1)
            if w in decl and decl[w]!=p and f'slice/{decl[w]}`' not in c[max(0,m.start()-90):m.end()+40] and (w not in imps or w[0].islower() or '-a' in sys.argv): print('  names',p,n,w,'->',decl[w])
