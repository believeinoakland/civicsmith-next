import json,re,os
R='/home/user/w7-operations-users/'
deps=sorted("intake-fetch intake-file-safety kernel-authority kernel-notice kernel-ops kernel-provenance kernel-record kernel-scheduler kernel-store kernel-work slice-looks slice-operations slice-standing-acts slice-sweeps world-acquisition world-capture".split())
j=lambda o:json.dumps(o,indent=2)+"\n"
def w(p,s): open(R+p,'w').write(s)
def r(p): return open(R+p).read()
w('tools/world-standing-acts/package.json',j({"name":"@civicsmith/world-standing-acts","private":True,"type":"module","exports":{".":"./src/start.ts"},"scripts":{"typecheck":"tsc -b"},"dependencies":{f"@civicsmith/{d}":"workspace:*" for d in deps},"devDependencies":{"typescript":"7.1.2"}}))
refs=[("../"+d) if d.startswith("world") else "../../packages/"+d.replace("-","/",1) for d in deps]
s=j({"extends":"../../tsconfig.base.json","compilerOptions":{"outDir":"dist","rootDir":"."},"include":["src"],"references":[{"path":x} for x in refs]})
s=re.sub(r'\{\n\s+"path": ("[^"]+")\n\s+\}',r'{ "path": \1 }',s).replace('"include": [\n    "src"\n  ]','"include": ["src"]')
w('tools/world-standing-acts/tsconfig.json',s)
def sub(p,*prs):
    s=r(p)
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    w(p,s)
sub('pnpm-workspace.yaml',('  - "tools/world-sources"\n','  - "tools/world-sources"\n  - "tools/world-standing-acts"\n'))
sub('biome.json',('      "tools/world-sources/**"\n','      "tools/world-sources/**",\n      "tools/world-standing-acts/**"\n'))
sub('.github/workflows/ci.yml',('|world-sources|','|world-sources|world-standing-acts|'))
L='        "$TURBO_ROOT$/tools/%s/src/**",\n'
for p in ('following','import','registers'):
    d=f'packages/slice/{p}/'
    s=r(d+'turbo.json')
    after = L%('world-sources' if p=='import' else 'world-norms')
    n=s.count(after); assert n==s.count('"inputs"'),(p,n)
    s=s.replace(after,after+L%'world-standing-acts')
    if p!='import':
        a=L%'world-acquisition'; assert s.count(a)==n; s=s.replace(a,L%'clock'+a)
    w(d+'turbo.json',s)
    k=json.loads(r(d+'package.json')); D,V=k['dependencies'],k['devDependencies']
    V.pop('@civicsmith/slice-sweeps')
    if p=='import': D.pop('@civicsmith/slice-operations')
    V['@civicsmith/world-standing-acts']='workspace:*'
    if p!='import': V['@civicsmith/clock']='workspace:*'
    k['devDependencies']=dict(sorted(V.items())); w(d+'package.json',json.dumps(k,indent=2,ensure_ascii=False)+"\n")
    t=json.loads(r(d+'test/workers/tsconfig.json')); X=[x['path'] for x in t['references']]
    X.remove('../../../sweeps')
    if p=='import': X.remove('../../../../slice/operations')
    else: X.append('../../../../../tools/clock')
    X.append('../../../../../tools/world-standing-acts')
    t['references']=[{"path":x} for x in X]; w(d+'test/workers/tsconfig.json',j(t))
    if p=='import':
        t=json.loads(r(d+'tsconfig.json')); t['references']=[x for x in t['references'] if x['path']!='../../slice/operations']; w(d+'tsconfig.json',j(t))
# sources
F='packages/slice/following/';I='packages/slice/import/';G='packages/slice/registers/'
sub(F+'src/pausing.ts',('state.given.operating','state.given.acts'))
sub(F+'src/address.ts',('state.given.operating','state.given.acts'))
sub(I+'src/watching.ts',('state.given.operating','state.given.acts'))
sub(G+'src/watching.ts',('state.given.operating','state.given.acts'))
sub(F+'src/declare.ts',('      "slice-operations",\n','      "slice-operations",\n      "slice-standing-acts",\n'))
sub(G+'src/declare.ts',('      "slice-operations",\n','      "slice-standing-acts",\n'))
sub(I+'src/declare.ts',('"inquiry", "operations", "public-read", "publication", "question-reading"]','"inquiry", "public-read", "publication", "question-reading", "standing-acts"]'))
sub(F+'contract.ts',('  readonly operating: Operating;\n','  readonly acts: StandingActs;\n  readonly operating: Operating;\n'))
sub(I+'contract.ts',('  readonly operating: Operating;\n','  readonly acts: StandingActs;\n'),('import type { Operating } from "@civicsmith/slice-operations";\n',''),
 ('import type { Behind, PauseNow } from','import type { Behind, PauseNow, StandingActs } from'),
 ('file safety, provenance, operations, `slice/question-reading`','file safety, provenance, standing acts (which tells whether unattended fetching is paused), `slice/question-reading`'))
sub(G+'contract.ts',('  readonly operating: Operating;\n','  readonly acts: StandingActs;\n'),('DayRefused, Operating, WatchEnd','DayRefused, WatchEnd'),
 ('the log of looks,\n *  operations, content,','the log of looks,\n *  standing acts (which tells whether unattended fetching is paused), content,'))
sub(F+'contract.ts',(' *  log of looks, operations, entities, time, calendar, the norms\n',' *  log of looks, standing acts (which tells whether unattended fetching is paused, and which addresses are closed),\n *  operations, entities, time, calendar, the norms\n'))
