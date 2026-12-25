import re,glob,json
P='packages/'
FAM=['slice/standing','slice/operations','slice/following']
NEED={'startFileSafety':['withholding'],'FileSafetyStart':['withholding'],'AcquisitionStart':['reviewing','withholding'],'startAcquisition':['reviewing','withholding'],
 'startContent':['reviewing','withholding'],'ContentStart':['reviewing','withholding'],'startSources':['gathering','withholding'],'SourcesStart':['gathering','withholding'],
 'RegistersStart':['gathering','reviewing','withholding']}
def hand(t,proper,f):
    n=0
    def sub(m):
        nonlocal n; n+=1
        k=m.group('k'); ind=m.group('i')
        return m.group(0)+''.join(ind+(h if proper else h+': capturing')+',\n' for h in NEED[k])
    t=re.sub(r'(?:(?P<k>start(?:FileSafety|Acquisition|Content|Sources))\(\{\n|: (?P<k2>FileSafetyStart|AcquisitionStart|ContentStart|SourcesStart|RegistersStart) = \{\n)(?:(?!capturing,|\n  \};|\n  \);)[\s\S])*?(?P<i> +)capturing,\n',
      lambda m: m.group(0)+''.join(m.group('i')+(h if proper else h+': capturing')+',\n' for h in NEED[m.group('k') or m.group('k2')]),t)
    return t
def rep(t,a,b,c=1):
    assert t.count(a)==c,(t.count(a),a); return t.replace(a,b)
H={
'intake/file-safety':("holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),\n    recordOf: (of, types) => recordHold(of, types),",'bucket','captured,',['capturing','reviewing','withholding','rawFiles']),
'intake/sources':("holds: (of) => ({\n      store: value(bindPackage(store, of)),\n      ops: value(bindOpsPackage(ops, of)),\n      scheduler: value(bindSchedulerPackage(scheduler, of)),\n    }),\n    recordOf,",'timeless(env.FILES)','captured: files,',['capturing','gathering','withholding','waitingFiles','registerFileUse']),
'intake/acquisition':("holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),\n    recordOf: corpus,",'bucket','captured: value(openFiles(bucket, filesOf, "captured")),',['capturing','reviewing','withholding','rawFiles']),
}
bothh="holds: (of) => ({\n      store: of === CAPTURE_PACKAGE ? captureStore : bound(of),\n      ops: holdOf(of),\n      scheduler: schedulerOf(of),\n    }),\n    recordOf: (of, types) => (of === CAPTURE_PACKAGE ? captureRecord : corpus(of, types)),"
H['slice/content']=(bothh,'bucket',H['intake/acquisition'][2],['capturing','reviewing','withholding','rawFiles'])
H['slice/registers']=(bothh,'bucket',H['intake/acquisition'][2],['capturing','gathering','reviewing','withholding','rawFiles'])
for p,(holds,b,cap,hs) in H.items():
    f=P+p+'/test/workers/support.ts'; t=open(f).read()
    m=re.search(r'  const capturing = value\(\n    startCapture\(\{\n([\s\S]*?)\n    \}\),\n  \);\n',t)
    body=m.group(1); mid=body[body.index('      provenance,'):]
    mid='\n'.join(l[2:] for l in mid.split('\n'))
    mid=rep(mid,'    redactor: null,\n','    redactor: null,\n    largeArchives: null,\n')
    new='  const { '+', '.join(hs)+' } = startCaptureFamily({\n    '+holds+'\n    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, kinds)),\n    derivedOf: (of) => value(openFiles('+b+', filesOf, "derived", of.name)),\n    '+cap+'\n'+mid+'\n  });\n'
    t=t.replace(m.group(0),new)
    t=t.replace('raw: rawFiles(capturing)','raw: rawFiles')
    t=rep(t,'CAPTURE_PACKAGE.name, FETCH','...CAPTURE_FAMILY.map(({ name }) => name), FETCH') if p.startswith('intake/') and p!='intake/acquisition' else rep(t,'    CAPTURE_PACKAGE.name,\n','    ...CAPTURE_FAMILY.map(({ name }) => name),\n')
    if p=='slice/registers': t=re.sub(r'(gathering|reviewing|withholding): capturing,',r'\1,',t)
    t=hand(t,True,f)
    t=re.sub(r'import \{([^}]*)\} from "@civicsmith/intake-withholding";',lambda m:'import {'+m.group(1).replace('CAPTURE_ITEMS, ','').replace('  CAPTURE_ITEMS,\n','').replace('CAPTURE_ITEMS','')+'} from "@civicsmith/intake-withholding";',t)
    if p in('slice/content','slice/registers'):
        t=t.replace('  const [captureStore','  // The cases limit a document by the record alone, through capture\'s own holds.\n  const [captureStore')
        t=rep(t,'import { CAPTURE_PACKAGE, INFORMATION, rawFiles, startCapture }','import { CAPTURE_PACKAGE, INFORMATION }')
    elif p=='intake/sources':
        t=re.sub(r'import \{[^}]*\} from "@civicsmith/intake-capture";','import { arrivalsOf, type WaitingFiles } from "@civicsmith/intake-capture";',t)
        t=rep(t,' as unknown as ReturnType<CaptureStart["everyProject"]>',' as unknown as readonly never[]')
        t=rep(t,'(waitingFiles(capturing))','(waitingFiles)'); t=rep(t,'registerFileUse(capturing, ','registerFileUse(')
        t=rep(t,'    capture: value(bindPackage(store, CAPTURE_PACKAGE)),\n',''); t=rep(t,'    capture: value(bindOpsPackage(ops, CAPTURE_PACKAGE)),\n','')
    else:
        t=rep(t,'import { CAPTURE_PACKAGE, INFORMATION, rawFiles, startCapture } from "@civicsmith/intake-capture";\n','')
        if p=='intake/file-safety':
            t=rep(t,'    capture: bound(CAPTURE_PACKAGE),\n',''); t=rep(t,'    capture: holdOf(CAPTURE_PACKAGE),\n',''); t=rep(t,'  const captureHold = recordHold(CAPTURE_PACKAGE, [INFORMATION]);\n','')
    # returned handles
    add={'intake/file-safety':'reviewing','intake/sources':'gathering','intake/acquisition':'withholding','slice/content':'withholding'}.get(p)
    if add:
        i=t.rindex('    capturing,\n'); t=t[:i]+'    capturing,\n    '+add+',\n'+t[i+len('    capturing,\n'):]
    t=t.replace('import type { CasesEnv } from "@civicsmith/workers-test/cases";\n','import type { CasesEnv } from "@civicsmith/workers-test/cases";\nimport { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";\n')
    assert 'import { CAPTURE_FAMILY' in t,p
    open(f,'w').write(t)
    # manifests
    f=P+p+'/package.json'; t=open(f).read(); t=rep(t,'    "@civicsmith/workers-test": "workspace:*",\n','    "@civicsmith/workers-test": "workspace:*",\n    "@civicsmith/world-capture": "workspace:*",\n'); open(f,'w').write(t)
    f=P+p+'/test/workers/tsconfig.json'; t=open(f).read(); t=re.sub(r'\n    \}\n  \]\n\}\n$','\n    },\n    {\n      "path": "../../../../../tools/world-capture"\n    }\n  ]\n}\n',t); assert 'world-capture' in t; open(f,'w').write(t)
    f=P+p+'/turbo.json'; L='"$TURBO_ROOT$/tools/world-capture/src/**"'
    try:
        t=open(f).read()
        t=t.replace('["$TURBO_EXTENDS$", ','["$TURBO_EXTENDS$", '+L+', ')
        t=re.sub(r'(        "\$TURBO_(?:EXTENDS|DEFAULT)\$",\n)',lambda m:m.group(1)+'        '+L+',\n',t)
    except FileNotFoundError:
        t='{\n  "$schema": "https://turbo.build/schema.json",\n  "extends": ["//"],\n  "tasks": {\n    "test": {\n      "inputs": ["$TURBO_EXTENDS$", '+L+']\n    }\n  }\n}\n'
    open(f,'w').write(t)
for f in glob.glob(P+'slice/*/test/workers/*.ts'):
    p='/'.join(f.split('/')[1:3])
    if p in H: continue
    t=open(f).read(); n=hand(t,p in FAM,f)
    if n!=t: open(f,'w').write(n); print(f,n.count('\n')-t.count('\n'))
