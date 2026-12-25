import re,glob,json
def sub(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        n=s.count(a); assert n==1,(p,a[:70],n); s=s.replace(a,b)
    open(p,'w').write(s)
MAP={'gathering':['captureUnder','registerNamedRequests','requestsEnded','requestsUnder'],'reviewing':['heldDocuments','stillWaiting','newerDocuments'],'withholding':['registerDocumentForgetter']}
for pk in ['operations','following']:
    for f in glob.glob(f'{pk}/src/**/*.ts',recursive=True):
        s=o=open(f).read()
        for h,fs in MAP.items():
            for fn in fs: s=re.sub(rf'\b{fn}\((\s*)state\.given\.capturing\b',rf'{fn}(\1state.given.{h}',s)
        if s!=o: open(f,'w').write(s)
    sub(f'{pk}/src/declare.ts',[('      "intake-file-safety",\n','      "intake-file-safety",\n      "intake-gathering",\n      "intake-review",\n      "intake-withholding",\n')])
    p=f'{pk}/package.json'; s=open(p).read()
    s=s.replace('    "@civicsmith/workers-test": "workspace:*",\n','    "@civicsmith/workers-test": "workspace:*",\n    "@civicsmith/world-capture": "workspace:*",\n'); open(p,'w').write(s)
    p=f'{pk}/turbo.json'; s=open(p).read()
    s=s.replace('"inputs": ["$TURBO_EXTENDS$", ','"inputs": ["$TURBO_EXTENDS$", "$TURBO_ROOT$/tools/world-capture/src/**", ').replace('        "$TURBO_DEFAULT$",\n','        "$TURBO_DEFAULT$",\n        "$TURBO_ROOT$/tools/world-capture/src/**",\n'); open(p,'w').write(s)
    sub(f'{pk}/test/workers/tsconfig.json',[('      "path": "../../../../../tools/workers-test/test/workers"\n    }','      "path": "../../../../../tools/workers-test/test/workers"\n    },\n    {\n      "path": "../../../../../tools/world-capture"\n    }')])
    p=f'{pk}/test/workers/support.ts'; s=open(p).read()
    a=s.index('  const [captureStore, captureRecord]'); b=s.index('  value(registerNewerDocumentsReader(record,')
    blk=s[a:b]
    g=lambda st,en: blk[blk.index(st):blk.index(en)]
    keep=blk[blk.index('      provenance,\n'):blk.index('    }),\n  );\n')]
    keep=re.sub(r'(?m)^  ','',keep).replace('    redactor: null,\n','    redactor: null,\n    largeArchives: null,\n')
    new='''  // The cases limit a document by the record alone, through capture's own holds.
  const [captureStore, captureRecord] = [bound(CAPTURE_PACKAGE), corpus(CAPTURE_PACKAGE, [INFORMATION])];
  const { capturing, gathering, reviewing, withholding, rawFiles } = startCaptureFamily({
    holds: (of) => ({
      store: of === CAPTURE_PACKAGE ? captureStore : bound(of),
      ops: holdOf(of),
      scheduler: schedulerOf(of),
    }),
    recordOf: (of, types) => (of === CAPTURE_PACKAGE ? captureRecord : corpus(of, types)),
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, kinds)),
    derivedOf: (of) => value(openFiles(bucket, filesOf, "derived", of.name)),
    captured: value(openFiles(bucket, filesOf, "captured")),
'''+keep+'  });\n'
    s=s[:a]+new+s[b:]
    for x,y in [('newerDocuments(capturing)','newerDocuments(reviewing)'),('raw: rawFiles(capturing)','raw: rawFiles'),
      ('import { CAPTURE_PACKAGE, INFORMATION, rawFiles, startCapture } from','import { CAPTURE_PACKAGE, INFORMATION } from'),
      ('import { CAPTURE_ITEMS, expungeDocument','import { expungeDocument'),
      ('    CAPTURE_PACKAGE.name,\n    FILE_SAFETY','    ...CAPTURE_FAMILY.map(({ name }) => name),\n    FILE_SAFETY')]:
        assert s.count(x)==1,(x,s.count(x)); s=s.replace(x,y)
    if pk=='following':
        s=s.replace('registerRestingReader(capturing','registerRestingReader(withholding').replace('registerWatchedReader(capturing','registerWatchedReader(reviewing')
    s,n=re.subn(r'    fetching,\n    capturing,\n    safety,\n    acquiring,','    fetching,\n    capturing,\n    gathering,\n    reviewing,\n    withholding,\n    safety,\n    acquiring,',s); print(pk,n)
    i='import type { CasesEnv } from "@civicsmith/workers-test/cases";\n'; assert s.count(i)==1,s.count(i)
    s=s.replace(i,i+'import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";\n')
    open(p,'w').write(s)
sub('operations/src/start.ts',[('const { capturing, fetching, items, looks, provenance, record, scheduler }','const { fetching, gathering, items, looks, provenance, record, scheduler, withholding }'),
 ('["intake-capture", () => registerNamedRequests(capturing,','["intake-gathering", () => registerNamedRequests(gathering,'),
 ('["intake-capture", () => registerDocumentForgetter(capturing,','["intake-withholding", () => registerDocumentForgetter(withholding,')])
sub('following/src/start.ts',[('  const { capturing, fetching, items, looks, operating, provenance, record, scheduler, time, view } =','  const { capturing, fetching, items, looks, operating, provenance, record, scheduler, time, view, withholding } ='),
 ('["intake-capture", () => registerDocumentForgetter(capturing,','["intake-withholding", () => registerDocumentForgetter(withholding,')])
