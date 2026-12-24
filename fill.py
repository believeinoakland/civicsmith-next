import json,glob,os,re,sys,collections
MIN=int(sys.argv[1]) if len(sys.argv)>1 else 800000
R=os.path.expanduser('~/.claude/projects')
def text(c):
    if isinstance(c,str):return c
    return ''.join(x.get('text','') if isinstance(x,dict) else '' for x in c or [])
def cat(name,i,own):
    s=json.dumps(i)
    o=own and re.search(r'packages/[\w-]+/'+re.escape(own)+r'\b|packages/\w+/'+re.escape(own),s)
    if re.search(r'canon(\.mjs)?["\s\\].*\b(item|outline|uses)\b|contracts\.mjs',s):return 'provider contracts (lookup)'
    if re.search(r'canon\.mjs|\bcanon (show|find|why|notices|keys|coverage)',s):return 'canon'
    if re.search(r'pnpm|vitest|tsc\b|biome|turbo|npm (run|test)|node --test',s):return 'tests, types, lint output'
    if re.search(r'civicsmith-copy|OLD_REPO',s):return 'old code'
    if o:return 'own package'
    if re.search(r'packages/[\w-]+/[\w-]+/contract\.ts|\bcontract\.ts',s):return 'provider contracts (files)'
    if re.search(r'packages/',s):return 'other packages, code and tests'
    if re.search(r'docs/|CLAUDE\.md|SKILL|\.claude',s):return 'documents and rules'
    if name in('Edit','Write'):return 'own package'
    return 'other'
for f in sorted(glob.glob(R+'/**/*.jsonl',recursive=True)):
    if 'agent-' not in f or f.endswith('journal.jsonl'):continue
    rows=[];peak=0;prev=0;seen=set();stop=None
    for l in open(f,errors='replace'):
        try:d=json.loads(l)
        except Exception:continue
        rows.append(d);m=d.get('message') or {};u=m.get('usage')
        if d.get('type')=='assistant' and u:
            c=sum(u.get(k) or 0 for k in('input_tokens','cache_read_input_tokens','cache_creation_input_tokens'))
            if stop is None and c and c<prev*.7 and prev>300000:stop=len(rows)
            prev=c or prev;peak=max(peak,c)
    if peak<MIN:continue
    raw=json.dumps(rows[:60]);own=''
    g=re.findall(r'packages/(?:slice|intake|kernel|substrate|foundations|found|fleet|ui|edge|app|dist|tool)/([\w-]+)',json.dumps([r for r in rows if r.get('type')=='assistant']))
    if g:own=collections.Counter(g).most_common(1)[0][0]
    use={};res=collections.Counter();n=collections.Counter();wr=0;tx=0;firstw=None;turnctx=0;files=collections.Counter();rep=0
    for d in rows[:stop]:
        m=d.get('message') or {};c=m.get('content')
        if d.get('type')=='assistant':
            u=m.get('usage')
            if u:turnctx=sum(u.get(k) or 0 for k in('input_tokens','cache_read_input_tokens','cache_creation_input_tokens')) or turnctx
            for x in c or []:
                if x.get('type')=='tool_use':
                    use[x['id']]=(x['name'],x['input']);k=len(json.dumps(x['input']));wr+=k
                    s=json.dumps(x['input'])
                    if firstw is None and own and k>1500 and re.search(own+r'/src/',s):firstw=turnctx
                else:tx+=len(x.get('text','') or x.get('thinking','') or '')
        elif d.get('type')=='user' and isinstance(c,list):
            for x in c:
                if isinstance(x,dict) and x.get('type')=='tool_result':
                    nm,i=use.get(x.get('tool_use_id'),('?',{}));k=cat(nm,i,own);L=len(text(x.get('content')));res[k]+=L;n[k]+=1
                    h=hash(text(x.get('content')))
                    if L>2000:
                        if files[h]:rep+=L
                        files[h]+=1
    tot=sum(res.values())+wr+tx or 1;t=lambda v:'%d%%'%round(100*v/tot)
    print('%s own=%s peakK=%d compacted=%s ctxAtFirstSrcWriteK=%s | chars %dK | '%(os.path.basename(f)[6:14],own,peak/1000,bool(stop),firstw and round(firstw/1000),tot/1000)+'; '.join('%s %s (%d calls)'%(k,t(v),n[k]) for k,v in res.most_common())+'; its own writing (tool inputs) %s; text and visible thinking %s; repeats %s'%(t(wr),t(tx),t(rep)))
