import re
R='/home/user/w4-capture-users-rest/packages/slice/'
def sub(path, pairs):
    p=R+path; s=open(p).read()
    for a,b,*n in pairs:
        n=n[0] if n else 1
        assert s.count(a)==n,(path,a,s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
def world(path, joined, resting, extra, limited):
    p=R+path; s=open(p).read()
    a=s.index('  const [captureStore, captureRecord] =' ) if not 'restore/' in path else s.index('  const capturing = value(\n    startCapture({')
    e='  value(registerNewerDocumentsReader(record, newerDocuments(capturing)));\n'
    b=s.index(e)+len(e)
    if limited:
        head='''  // The cases limit a document by the record alone, through capture's own holds.
  const [captureStore, captureRecord] = [bound(CAPTURE_PACKAGE), corpus(CAPTURE_PACKAGE, [INFORMATION])];
'''
        holds='''    holds: (of) => ({
      store: of === CAPTURE_PACKAGE ? captureStore : bound(of),
      ops: holdOf(of),
      scheduler: schedulerOf(of),
    }),
    recordOf: (of, types) => (of === CAPTURE_PACKAGE ? captureRecord : corpus(of, types)),
'''
    else:
        head=''; holds='    holds,\n    recordOf: corpus,\n'
    new=head+'''  const { capturing, gathering, reviewing, withholding, rawFiles, waitingFiles } = startCaptureFamily({
'''+holds+'''    itemsOf: (of, kinds) => value(bindItemPackage(catalog, of.name, kinds)),
    derivedOf: (of) => value(openFiles(bucket, filesOf, "derived", of.name)),
    captured: value(openFiles(bucket, filesOf, "captured")),
    provenance,
    fetching,
    attesting,
    signIns,
    looks,
    linksTo: linksTo(ties),
    contribute,
    activeMember,
    '''+joined+''',
    owners,
    everyProject: () => PROJECTS as unknown as readonly never[],
    systemOf: () => null,
    systemKnown: () => true,
    demandKnown: () => true,
    redactor: null,
    largeArchives: null,
    forgetters: [FILE_SAFETY_PACKAGE.name, ACQUISITION_PACKAGE.name, CONTENT_PACKAGE.name],
    resting: ['''+resting+'''],
    clock,
    randomness,
  });
  value(registerNewerDocumentsReader(record, newerDocuments(reviewing)));
'''
    s=s[:a]+new+s[b:]
    s=s.replace('reviewing: capturing,','reviewing,').replace('gathering: capturing,','gathering,').replace('withholding: capturing,','withholding,').replace('waitingFiles: waitingFiles(capturing)','waitingFiles').replace('raw: rawFiles(capturing)','raw: rawFiles').replace('waiting: waitingFiles(capturing)','waiting: waitingFiles').replace('registerRestingReader(capturing,','registerRestingReader(withholding,').replace('    CAPTURE_PACKAGE,\n    FILE_SAFETY','    ...CAPTURE_FAMILY,\n    FILE_SAFETY').replace('import { CAPTURE_ITEMS, registerRestingReader }','import { registerRestingReader }')
    s=s.replace('import { NORMS_FAMILY,','import { CAPTURE_FAMILY, startCaptureFamily } from "@civicsmith/world-capture";\nimport { NORMS_FAMILY,')
    c='import { CAPTURE_PACKAGE, INFORMATION, rawFiles, startCapture, waitingFiles } from "@civicsmith/intake-capture";\n'
    assert c in s
    s=s.replace(c,'import { CAPTURE_PACKAGE, INFORMATION } from "@civicsmith/intake-capture";\n' if limited else '')
    for x,y in extra:
        assert s.count(x)==1,(x,s.count(x)); s=s.replace(x,y)
    open(p,'w').write(s)

# case-drafts
world('case-drafts/test/workers/world.ts','''joined: (project, member) =>
      (SIGHTS[member]?.projects as readonly string[] | undefined)?.includes(project) ?? false''','INQUIRY_PACKAGE.name, CASE_DRAFTS_PACKAGE.name',
 [('    items: value(bindItemPackage(catalog, CASE_DRAFTS_PACKAGE.name, [...CASE_DRAFTS_ITEMS])),\n    capturing,\n','    items: value(bindItemPackage(catalog, CASE_DRAFTS_PACKAGE.name, [...CASE_DRAFTS_ITEMS])),\n    withholding,\n'),
  ('    bias,\n    capturing,\n    sources,\n    publicDocket','    bias,\n    sources,\n    publicDocket')],False)
sub('case-drafts/contract.ts',[
 ('import type { Capturing } from "@civicsmith/intake-capture";\n',''),
 ('import type { RestingReader } from "@civicsmith/intake-withholding";','import type { RestingReader, WithholdingActs } from "@civicsmith/intake-withholding";'),
 ('  readonly capturing: Capturing;','  readonly withholding: WithholdingActs;'),
 ("""the handles of capture, of the
 *  inbox, which holds what a reader sends, of sources, of inquiry, bias, the published record and the public door, which stamps a
 *  file; authority's readers;""","""the handles of withholding, which
 *  tells of a document removed, of the inbox, which holds what a reader sends, of sources, of inquiry, bias, the
 *  published record and the public door, which stamps a file; authority's readers;"""),
 ("`intake/capture`'s `registerRestingReader`","`intake/withholding`'s `registerRestingReader`"),
])
sub('case-drafts/src/drawing.ts',[('const { capturing, sources','const { withholding, sources'),('documentsGone(capturing,','documentsGone(withholding,')])
sub('case-drafts/src/declare.ts',[('  "intake-capture",\n',''),('  "intake-sources",\n','  "intake-sources",\n  "intake-withholding",\n')])
sub('case-drafts/CLAUDE.md',[("`intake/capture` (its handle), `intake/withholding` (documents removed)","`intake/withholding` (its handle, documents removed)")])
# steps
world('steps/test/workers/world.ts','joined','INQUIRY_PACKAGE.name, STEPS_PACKAGE.name',
 [('    inquiries,\n    capturing,\n    looks,\n    entities,\n    contribute','    inquiries,\n    looks,\n    entities,\n    contribute'),
  ('    time,\n    capturing,\n    entities,\n    catalog','    time,\n    entities,\n    catalog')],True)
sub('steps/contract.ts',[
 ('import type { Capturing } from "@civicsmith/intake-capture";\n',''),
 ('  readonly capturing: Capturing;\n',''),
 ("""the handles of inquiry, capture, the log of looks and the registry
 *  of entities, by which it is told whether the call may see one a look names; authority's
 *  readers,""","""the handles of inquiry, the log of looks and the registry of
 *  entities, by which it is told whether the call may see one a look names; authority's readers,"""),
 ('returns the reader `intake/capture` asks what rests','returns the reader `intake/withholding` asks what rests'),
])
sub('steps/src/declare.ts',[('["capture", "file-safety"]','["capture", "file-safety", "review"]')])
sub('steps/CLAUDE.md',[("`intake/capture` (its handle, a type), `intake/review` (what is held of an address or a capture)","`intake/review` (what is held of an address or a capture)")])
for pk in ('case-drafts','steps'):
    sub(pk+'/turbo.json',[('        "$TURBO_ROOT$/tools/world-norms/src/**",\n','        "$TURBO_ROOT$/tools/world-capture/src/**",\n        "$TURBO_ROOT$/tools/world-norms/src/**",\n',5)])
    p=R+pk+'/test/workers/tsconfig.json'; s=open(p).read()
    n='    {\n      "path": "../../../../../tools/world-norms"'
    assert n in s; s=s.replace(n,'    {\n      "path": "../../../../../tools/world-capture"\n    },\n'+n)
    if pk=='steps':
        n='    {\n      "path": "../../../../intake/fetch"'; s=s.replace(n,'    {\n      "path": "../../../../intake/capture"\n    },\n'+n)
    open(p,'w').write(s)
    sub(pk+'/tsconfig.json',[('    {\n      "path": "../../intake/capture"\n    },\n','')])
    sub(pk+'/package.json',[('    "@civicsmith/intake-capture": "workspace:*",\n',''),
      ('    "@civicsmith/world-norms": "workspace:*",\n','    "@civicsmith/world-capture": "workspace:*",\n    "@civicsmith/world-norms": "workspace:*",\n')]+([('    "@civicsmith/intake-attestations": "workspace:*",\n','    "@civicsmith/intake-attestations": "workspace:*",\n    "@civicsmith/intake-capture": "workspace:*",\n')]))
