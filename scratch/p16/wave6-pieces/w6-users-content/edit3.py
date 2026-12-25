import sys,re,json
R='/home/user/w6-users-content/'
def sub(f,*prs):
    p=R+f; s=open(p).read()
    for a,b in prs:
        n=s.count(a)
        if n!=1: sys.exit(f'{f}: {n} x {a[:90]!r}')
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('packages/slice/content/src/covering.ts',('''covers something");
  const state = ContentState.of(contents);
''','''covers something");
  const state = ContentState.of(contents);
  state.copies();
'''))
sub('packages/slice/content/contract.ts',
 ("import type { AsData, FileSafety, HoldRelease }","import type { FileSafety, HoldRelease }"),
 ("import type { ChainShown, ReadingUnderWay, TextWaiting }","import type { ChainShown, ReadingUnderWay, TextKeeping, TextWaiting }"),
 ("  ExtentUnreadable,\n",""),
 ("  PackageOps,\n  StandingCheckMismatch,","  PackageOps,\n  RefusedWhy,\n  StandingCheckMismatch,"),
)
# worlds
TSREF='''    {
      "path": "../../../../../tools/world-capture"
    }'''
for pk in ['content','contradiction','inquiry']:
    B=f'packages/slice/{pk}/'
    p=R+B+'package.json'; j=json.load(open(p))
    d=j['devDependencies']; d['@civicsmith/world-acquisition']='workspace:*'
    j['devDependencies']=dict(sorted(d.items()))
    if pk!='content':
        # what the old start alone named
        del j['dependencies']['@civicsmith/intake-acquisition']
    open(p,'w').write(json.dumps(j,indent=2,ensure_ascii=False)+'\n')
    p=R+B+'turbo.json'; s=open(p).read()
    s=re.sub(r'(\s*)"\$TURBO_ROOT\$/tools/world-(analysis|capture)/src/\*\*"',lambda m: (m.group(1)+'"$TURBO_ROOT$/tools/world-acquisition/src/**",'+m.group(0)) if (m.group(2)=='analysis' or pk!='contradiction') else m.group(0),s)
    open(p,'w').write(s)
    p=R+B+'test/workers/tsconfig.json'; s=open(p).read()
    anchor='tools/world-analysis"' if pk=='contradiction' else 'tools/world-capture"'
    a='    {\n      "path": "../../../../../'+anchor
    assert s.count(a)==1
    s=s.replace(a,'    {\n      "path": "../../../../../tools/world-acquisition"\n    },\n'+a)
    open(p,'w').write(s)
    if pk!='content':
        sub(B+'tsconfig.json',('    {\n      "path": "../../intake/acquisition"\n    },\n',''))
FAM='''  const family = startAcquisitionFamily({
    holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),
    recordOf: corpus,
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, [...kinds] as never)),
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: { capturing, reviewing, withholding },
    safety,
    looks,
    pdf: null,
    ocr: %s,
    build: "build-1",
    view: () => view,
    contribute,
    position,
    clock,
    randomness,
  });
'''
open('/tmp/claude-0/s/952222146101/scratchpad/wave6-pieces/w6-users-content/fam.txt','w').write(FAM)
