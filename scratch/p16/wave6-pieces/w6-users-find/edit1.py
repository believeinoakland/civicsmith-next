import re,json
R='/home/user/w6-users-find/'
S=R+'packages/slice/'
def sub(path,*pairs):
    s=open(path).read()
    for a,b,*n in pairs:
        c=s.count(a); want=n[0] if n else 1
        assert c==want,(path,a,c)
        s=s.replace(a,b)
    open(path,'w').write(s)
def lines_sub(path,f):
    s=open(path).read(); t=f(s); assert t!=s,path; open(path,'w').write(t)

# ---- sources
g='state.given.acquiring'
sub(S+'find/src/lanes.ts',(g,'state.given.text'))
sub(S+'find/src/selections.ts',(g,'state.given.text'))
sub(S+'find/src/checking.ts',(g,'state.given.text'))
sub(S+'find/src/seeing.ts',(g,'state.given.text'))
sub(S+'find/src/text-index.ts',(g,'state.given.text',2))
sub(S+'find/src/facts.ts',('kindsTold(given.acquiring','kindsTold(given.interpreting'))
sub(S+'find/src/find-in.ts',('contentRead(call.state.given.acquiring','contentRead(call.state.given.interpreting'),
 ('const { acquiring } = this.#finder.call.state.given;','const { text } = this.#finder.call.state.given;'),
 ('unitsHeld(acquiring,','unitsHeld(text,'),('unitsNamed(acquiring,','unitsNamed(text,'))
sub(S+'find/src/start.ts',('const { acquiring, scheduler, withholding }','const { scheduler, text, withholding }'),
 ('["intake-acquisition", () => registerTextIndex(acquiring,','["intake-text", () => registerTextIndex(text,'))
sub(S+'find/src/declare.ts',('["acquisition", "capture", "file-safety", "review", "withholding"]','["acquisition", "capture", "file-safety", "interpretation", "review", "text", "withholding"]'))
sub(S+'find/test/workers/upkeep.cases.ts',('package: "@civicsmith/intake-acquisition"','package: "@civicsmith/intake-text"'))
sub(S+'following/src/consuming.ts',(g,'state.given.text'))
sub(S+'operations/src/consuming.ts',(g,'state.given.text'))
sub(S+'operations/src/judging.ts',(g,'state.given.interpreting'))
sub(S+'following/src/declare.ts',('      "intake-review",\n','      "intake-review",\n      "intake-text",\n'))
sub(S+'operations/src/declare.ts',('      "intake-review",\n','      "intake-interpretation",\n      "intake-review",\n      "intake-text",\n'))
# contracts
sub(S+'find/contract.ts',('import type { CellShown, ContentUnread, Named } from','import type { CellShown, ContentUnread, Interpreting, Named } from'),
 ('import type { ReadKind, UnitNumber } from','import type { ReadKind, TextKeeping, UnitNumber } from'),
 ('  readonly provenance: Provenance;\n  readonly acquiring: Acquiring;\n','  readonly provenance: Provenance;\n  readonly text: TextKeeping;\n  readonly interpreting: Interpreting;\n  readonly acquiring: Acquiring;\n'))
sub(S+'following/contract.ts',('import type { Acquiring } from "@civicsmith/intake-acquisition";\n',''),
 ('  readonly acquiring: Acquiring;\n','  readonly text: TextKeeping;\n'))
sub(S+'operations/contract.ts',('import type { Acquiring } from "@civicsmith/intake-acquisition";\n',''),
 ('  readonly acquiring: Acquiring;\n','  readonly text: TextKeeping;\n  readonly interpreting: Interpreting;\n'))
# app/plane
c=R+'packages/app/plane/src/compose.ts'
s=open(c).read()
s=s.replace('const intake = { fetching, capturing, safety, acquiring, provenance, looks };','const intake = { fetching, capturing, safety, provenance, looks };')
i=s.index('startOperations({'); j=s.index('withholding,\n',i)+len('withholding,\n'); s=s[:j]+'      text,\n      interpreting,\n'+s[j:]
i=s.index('startFollowing({'); j=s.index('withholding,\n',i)+len('withholding,\n'); s=s[:j]+'      text,\n'+s[j:]
i=s.index('startFind({'); j=s.index('      acquiring,\n',i); s=s[:j]+'      text,\n      interpreting,\n'+s[j:]
open(c,'w').write(s)

# ---- worlds
START='''  const { %s } = startAcquisitionFamily({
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
def world(p,handles,ocr,norms):
    path=S+p+'/test/workers/support.ts'
    s=open(path).read()
    a=s.index('  const acquisition: AcquisitionStart = {'); b=s.index('  value(registerTextReader(ties')
    assert ('ocr: '+ocr) in s[a:b], p
    s=s[:a]+START%(handles,ocr)+s[b:]
    s=re.sub(r'(textReader|registerReadingListener|registerTextIndex|registerRegisterFiles)\(acquiring',r'\1(text',s)
    m='import { READING_WORK } from "@civicsmith/intake-interpretation";\n'; assert m in s; s=s.replace(m,'')
    s=s.replace('...CAPTURE_FAMILY, FILE_SAFETY_PACKAGE],','...CAPTURE_FAMILY, FILE_SAFETY_PACKAGE],')
    s=s.replace('    ACQUISITION_PACKAGE.name,\n    ...CAPTURE_FAMILY.map','    ...ACQUISITION_FAMILY.map(({ name }) => name),\n    ...CAPTURE_FAMILY.map')
    s=s.replace('CONTENT_PACKAGE, ACQUISITION_PACKAGE, ...CAPTURE_FAMILY','CONTENT_PACKAGE, ...ACQUISITION_FAMILY, ...CAPTURE_FAMILY')
    s=s.replace('ACQUISITION_PACKAGE.name','...ACQUISITION_FAMILY_FORGETTERS')
    w='import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";\n'; assert w in s
    s=s.replace(w,'import {\n  ACQUISITION_FAMILY,\n  ACQUISITION_FAMILY_FORGETTERS,\n  startAcquisitionFamily,\n} from "@civicsmith/world-acquisition";\n'+w)
    old='import {\n  ACQUISITION_ITEMS,\n  ACQUISITION_PACKAGE,\n  type AcquisitionStart,\n  startAcquisition,\n} from "@civicsmith/intake-acquisition";\n'
    if old in s: s=s.replace(old,'')
    else: print(p,'imports by hand')
    open(path,'w').write(s)
world('operations','text, interpreting','null',0)
world('following','text, interpreting','null',1)
world('registers','text, interpreting, acquiring','null',1)
world('find','text, interpreting, acquiring','options.ocr?.client ?? null',0)
f=S+'operations/test/workers/support.ts'
sub(f,('    safety,\n    acquiring,\n    provenance,','    safety,\n    text,\n    interpreting,\n    provenance,'),('    acquiring,\n    provenance,\n    ties','    provenance,\n    ties'))
f=S+'following/test/workers/support.ts'
def two(s):
    k='    safety,\n    acquiring,\n    provenance,'
    assert s.count(k)==2
    s=s.replace(k,'    safety,\n    text,\n    interpreting,\n    provenance,',1).replace(k,'    safety,\n    text,\n    provenance,',1)
    k='    acquiring,\n    provenance,\n    ties'; assert s.count(k)==1
    return s.replace(k,'    provenance,\n    ties')
lines_sub(f,two)
f=S+'registers/test/workers/support.ts'
def reg(s):
    s=two(s)
    s=s.replace('      derived: value(openFiles(bucket, filesOf, "derived", CONTENT_PACKAGE.name)),\n      capturing,\n','')
    s=s.replace('      scheduler: schedulerOf(CONTENT_PACKAGE),\n','')
    assert s.count('text: acquiring')==1
    return s.replace('text: acquiring','text')
lines_sub(f,reg)
f=S+'find/test/workers/support.ts'
def fd(s):
    k='    derived: value(openFiles(files.bucket, filesOf, "derived", CONTENT_PACKAGE.name)),\n    capturing,\n'; assert k in s
    s=s.replace(k,'').replace('    scheduler: schedulerOf(CONTENT_PACKAGE),\n','')
    s=s.replace('    text: acquiring,\n','    text,\n')
    k='    provenance,\n    acquiring,\n    contents,'; assert k in s
    return s.replace(k,'    provenance,\n    text,\n    interpreting,\n    acquiring,\n    contents,')
lines_sub(f,fd)
f=S+'import/test/workers/world.ts'
s=open(f).read(); i=s.index('startOperations('); print(s[i-200:i+1200])

# ---- package files
for p in ['find','following','operations','registers']:
    q=S+p+'/package.json'; d=json.load(open(q))
    dv=d['devDependencies']; dv['@civicsmith/world-acquisition']='workspace:*'
    d['devDependencies']=dict(sorted(dv.items()))
    if p in('following','operations'): del d['dependencies']['@civicsmith/intake-acquisition']
    open(q,'w').write(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
    q=S+p+'/turbo.json'; s=open(q).read()
    s=s.replace('"$TURBO_ROOT$/tools/world-capture/src/**"','"$TURBO_ROOT$/tools/world-acquisition/src/**", "$TURBO_ROOT$/tools/world-capture/src/**"') if p=='find' else s.replace('        "$TURBO_ROOT$/tools/world-capture/src/**"','        "$TURBO_ROOT$/tools/world-acquisition/src/**",\n        "$TURBO_ROOT$/tools/world-capture/src/**"')
    open(q,'w').write(s)
    q=S+p+'/test/workers/tsconfig.json'; s=open(q).read()
    k='    {\n      "path": "../../../../../tools/world-capture"\n    }'; 
    if k in s: s=s.replace(k,'    {\n      "path": "../../../../../tools/world-acquisition"\n    },\n'+k)
    else: s=s.replace('{ "path": "../../../../../tools/world-capture" }','{ "path": "../../../../../tools/world-acquisition" },\n    { "path": "../../../../../tools/world-capture" }')
    assert 'world-acquisition' in s; open(q,'w').write(s)
    if p in('following','operations'):
        q=S+p+'/tsconfig.json'; s=open(q).read()
        t=re.sub(r'    \{\s*"path": "../../intake/acquisition"\s*\},\n','',s); assert t!=s; open(q,'w').write(t)
