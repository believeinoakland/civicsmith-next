import sys,re
R='/home/user/w6-users-content/packages/slice/'
S='/tmp/claude-0/s/952222146101/scratchpad/wave6-pieces/w6-users-content/'
def one(s,a,b,f):
    n=s.count(a)
    if n!=1: sys.exit(f'{f}: {n} x {a[:90]!r}')
    return s.replace(a,b)
for f in ['content/test/workers/support.ts','contradiction/test/workers/world.ts','inquiry/test/workers/world.ts']:
    s=open(R+f).read(); top=f.split('/')[0]
    i=s.index('  const acquisition: AcquisitionStart = {'); e='  const acquiring = value(startAcquisition(acquisition));\n'; j=s.index(e)+len(e)
    fam=open(S+'fam.txt').read() if False else None
    takes={'content':'text, acquiring','contradiction':'text, interpreting, acquiring','inquiry':'text, interpreting, acquiring'}[top]
    holds='holds,' if top=='contradiction' else 'holds: (of) => ({ store: bound(of), ops: holdOf(of), scheduler: schedulerOf(of) }),'
    work='workOf,' if False else 'workOf: (of, kinds) => value(bindWorkPackage(work, of.name, [...kinds] as never)),'
    ocr='options.ocr?.client ?? null' if top=='content' else 'null'
    s=s[:i]+f'''  const {{ {takes} }} = startAcquisitionFamily({{
    {holds}
    recordOf: corpus,
    {work}
    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, [...kinds])),
    capture: {{ capturing, reviewing, withholding }},
    safety,
    looks,
    pdf: null,
    ocr: {ocr},
    build: "build-1",
    view: () => view,
    contribute,
    position,
    clock,
    randomness,
  }});
'''+s[j:]
    s=one(s,'textReader(acquiring)','textReader(text)',f)
    s=one(s,'registerTextIndex(acquiring,','registerTextIndex(text,',f)
    s=one(s,'[FILE_SAFETY_PACKAGE.name, ACQUISITION_PACKAGE.name, CONTENT_PACKAGE.name]','[FILE_SAFETY_PACKAGE.name, ...ACQUISITION_FAMILY_FORGETTERS, CONTENT_PACKAGE.name]',f)
    if top=='content':
        s=one(s,'    ACQUISITION_PACKAGE.name,\n','    ...ACQUISITION_FAMILY.map(({ name }) => name),\n',f)
        s=one(s,'''import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  type AcquisitionStart,
  readAgain,
  rereadCost,
  startAcquisition,
} from "@civicsmith/intake-acquisition";''','import { readAgain, rereadCost } from "@civicsmith/intake-acquisition";',f)
        s=one(s,'import { READING_WORK } from "@civicsmith/intake-interpretation";\n','',f)
        s=one(s,'    safety,\n    acquiring,\n    provenance,\n    ops: holdOf(CONTENT','    safety,\n    text,\n    acquiring,\n    provenance,\n    ops: holdOf(CONTENT',f)
        s=one(s,'    contents,\n    acquiring,\n','    contents,\n',f)
        s=one(s,'''  const start: ContentStart = {
    store: bound(CONTENT_PACKAGE),
    derived: value(openFiles(files.bucket, filesOf, "derived", CONTENT_PACKAGE.name)),
    capturing,
''','''  const forCopies = {
    derived: value(openFiles(files.bucket, filesOf, "derived", CONTENT_PACKAGE.name)),
    capturing,
    scheduler: schedulerOf(CONTENT_PACKAGE),
  };
  const start = {
    store: bound(CONTENT_PACKAGE),
''',f)
        s=one(s,'''    record: corpus(CONTENT_PACKAGE, [OBSERVATION]),
    scheduler: schedulerOf(CONTENT_PACKAGE),
''','''    record: corpus(CONTENT_PACKAGE, [OBSERVATION]),
''',f)
        s=one(s,'''    demandKnown: (kind) => kind === "retention",
    clock,
    randomness,
  };
  const contents: Contents = value(startContent(start));''','''    demandKnown: (kind) => kind === "retention",
    clock,
    randomness,
  } satisfies ContentStart;
  const contents: Contents = value(startContent(options.copies === false ? start : { ...start, ...forCopies }));''',f)
        s=one(s,'    start,\n','    start: { ...start, ...forCopies },\n',f)
    else:
        s=one(s,'    ACQUISITION_PACKAGE,\n    ...CAPTURE_FAMILY','    ...ACQUISITION_FAMILY,\n    ...CAPTURE_FAMILY',f)
        s=one(s,'''import {
  ACQUISITION_ITEMS,
  ACQUISITION_PACKAGE,
  type AcquisitionStart,
  startAcquisition,
} from "@civicsmith/intake-acquisition";
''','',f)
        s=one(s,'import { READING_WORK, registerPurposeWords }','import { registerPurposeWords }',f)
        s=one(s,'registerPurposeWords(acquiring,','registerPurposeWords(interpreting,',f)
        s=one(s,'''      derived: value(openFiles(bucket, filesOf, "derived", CONTENT_PACKAGE.name)),
      capturing,
''','',f)
        s=one(s,'      scheduler: schedulerOf(CONTENT_PACKAGE),\n','',f)
        s=one(s,'      safety,\n      acquiring,\n      provenance,\n','      safety,\n      text,\n      acquiring,\n      provenance,\n',f)
        if top=='contradiction':
            s=one(s,'      reviewing,\n      acquiring,\n      sources,','      reviewing,\n      text,\n      interpreting,\n      sources,',f)
            s=one(s,'    withholding,\n    acquiring,\n    entities,','    withholding,\n    text,\n    interpreting,\n    entities,',f)
        else:
            s=one(s,'    reviewing,\n    acquiring,\n    sources,','    reviewing,\n    text,\n    interpreting,\n    sources,',f)
            s=one(s,'    contents,\n    acquiring,\n    bias,','    contents,\n    bias,',f)
    s=one(s,'import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";','import {\n  ACQUISITION_FAMILY,\n  ACQUISITION_FAMILY_FORGETTERS,\n  startAcquisitionFamily,\n} from "@civicsmith/world-acquisition";\nimport { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";',f)
    open(R+f,'w').write(s)
# sources of contradiction and inquiry
def sub(f,*prs):
    s=open(R+f).read()
    for a,b in prs: s=one(s,a,b,f)
    open(R+f,'w').write(s)
sub('contradiction/src/sight.ts',('passageText(this.state.given.acquiring,','passageText(this.state.given.text,'))
sub('contradiction/src/shown.ts',('kindsTold(state.given.acquiring,','kindsTold(state.given.interpreting,'))
sub('contradiction/src/declare.ts',('...["acquisition", "capture", "file-safety", "review", "withholding"]','...["capture", "file-safety", "interpretation", "review", "text", "withholding"]'))
sub('contradiction/contract.ts',('import type { Acquiring } from "@civicsmith/intake-acquisition";\n',''),('  readonly acquiring: Acquiring;\n','  readonly text: TextKeeping;\n  readonly interpreting: Interpreting;\n'))
sub('contradiction/CLAUDE.md',('`intake/acquisition` (its handle), `intake/interpretation`','`intake/interpretation`'))
sub('contradiction/src/deciding.ts',('''  const { code } = cited;
  if (code === "document_unknown") return refuse("shows_nothing");
  return refuseOf(code, [document]);''','''  const { code, outside, facts } = cited;
  if (code === "document_unknown") return refuse("shows_nothing");
  return refuse(code, {
    items: [document as Id<string>],
    ...(outside === undefined ? {} : { outside }),
    ...(facts === undefined ? {} : { facts }),
  });'''))
sub('inquiry/src/consumers.ts',('interpretCited(state.given.acquiring,','interpretCited(state.given.interpreting,'),('const { acquiring, capturing, contents }','const { text, capturing, contents }'),('readingsAfter(acquiring,','readingsAfter(text,'))
sub('inquiry/src/earned.ts',('const { contents, acquiring, record }','const { contents, text, record }'),('citedFacts(acquiring, document)','citedFacts(text, document)'),('const { capturing, acquiring }','const { capturing, text }'),('citedFacts(acquiring, passage','citedFacts(text, passage'))
sub('inquiry/src/narrowing.ts',('citedFacts(state.given.acquiring,','citedFacts(state.given.text,'),
 ('''  if (!place.ok) return refuse("place_malformed");
  if (piece === null || extentRelation(piece.place, place.extent) !== "narrower") return refuse("not_narrower");
''','''  if (piece === null || (place.ok && extentRelation(piece.place, place.extent) !== "narrower"))
    return refuse("not_narrower");
  // One that cannot be read goes on to `cite`, which says what is wrong with it.
'''))
sub('inquiry/src/declare.ts',('...["capture", "review", "acquisition", "file-safety", "sources"]','...["capture", "review", "text", "interpretation", "file-safety", "sources"]'))
sub('inquiry/src/judge.ts',('''  const { bounds } = piece;
  const outside = bounds !== undefined && "code" in bounds ? (bounds as unknown as OutsideBound) : undefined;
''','''  const { outside, facts } = piece;
'''),('''    ...(outside === undefined ? {} : { outside }),
''','''    ...(outside === undefined ? {} : { outside }),
    ...(facts === undefined ? {} : { facts }),
'''),('import type { CallContext, OutsideBound, RefusedWhy }','import type { CallContext, RefusedWhy }'))
T='A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why'
p=R+'inquiry/contract.ts'; s=open(p).read(); assert s.count(T)==2
open(p,'w').write(s.replace(T,'A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why'))
sub('inquiry/contract.ts',('import type { Acquiring } from "@civicsmith/intake-acquisition";\n',''),('  readonly acquiring: Acquiring;\n','  readonly text: TextKeeping;\n  readonly interpreting: Interpreting;\n'),
 ('hands each part newly cited to acquisition to be interpreted, until acquisition answers.','hands each part newly cited to `intake/interpretation`, until it answers.'),
 ('returns the reader `intake/acquisition` asks','returns the reader `intake/interpretation` asks'),
 ('import type { PurposeWordsReader }','import type { Interpreting, PurposeWordsReader }'))
sub('inquiry/CLAUDE.md',('`intake/acquisition` (a type), `intake/interpretation`,','`intake/interpretation`,'))
