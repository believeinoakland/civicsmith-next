import json
R='/home/user/w4-capture-starts/packages/app/plane/'
def sub(f,pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a)
        s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('src/above.ts',[
('import { type Capturing, INFORMATION } from "@civicsmith/intake-capture";\nimport { heldDocuments } from','import { INFORMATION } from "@civicsmith/intake-capture";\nimport { heldDocuments, type Reviewing } from'),
('  readonly capturing: Capturing;','  readonly reviewing: Reviewing;'),
('heldDocuments(reads.capturing,','heldDocuments(reads.reviewing,')])
sub('src/own.ts',[
('import { MEMBER_SIGN_INS_PACKAGE } from "@civicsmith/intake-member-sign-ins";\n','import { GATHERING_PACKAGE } from "@civicsmith/intake-gathering";\nimport { MEMBER_SIGN_INS_PACKAGE } from "@civicsmith/intake-member-sign-ins";\nimport { REVIEW_PACKAGE } from "@civicsmith/intake-review";\n'),
('import { SOURCES_PACKAGE } from "@civicsmith/intake-sources";\n','import { SOURCES_PACKAGE } from "@civicsmith/intake-sources";\nimport { WITHHOLDING_PACKAGE } from "@civicsmith/intake-withholding";\n'),
('  CAPTURE_PACKAGE,\n  FILE_SAFETY','  CAPTURE_PACKAGE,\n  GATHERING_PACKAGE,\n  REVIEW_PACKAGE,\n  WITHHOLDING_PACKAGE,\n  FILE_SAFETY')])
s=open(R+'src/compose.ts').read()
A='''  const capturing = kept(
    startCapture({'''
FG=s[s.index('      // Each keeps something of a document and removes it'):s.index('      resting: RESTING.map(({ name }) => name),\n')]
consts='''  // Each keeps something of a document and removes it as the document goes: until all have said how, none is removed.
  const forgetters = '''+FG[FG.index('['):].replace('\n  ','\n').rstrip().rstrip(',')+';\n  const restingPackages = RESTING.map(({ name }) => name);\n'
sub('src/compose.ts',[
('import { SOURCES_ITEMS, waitingFile } from','import { GATHERING_PACKAGE, startGathering } from "@civicsmith/intake-gathering";\nimport { SOURCES_ITEMS, waitingFile } from'),
('  originReader,\n  registerContested,\n  registerWatchedReader,\n} from','  originReader,\n  REVIEW_PACKAGE,\n  type Reviewing,\n  registerContested,\n  registerWatchedReader,\n  startReview,\n} from'),
('  registerRestingReader,\n} from "@civicsmith/intake-withholding"','  registerRestingReader,\n  startWithholding,\n  WITHHOLDING_PACKAGE,\n} from "@civicsmith/intake-withholding"'),
('  type Capturing,\n',''),
('let capturingMade: Capturing | null','let reviewingMade: Reviewing | null'),
('(capturingMade === null ? undefined : originReader(capturingMade))','(reviewingMade === null ? undefined : originReader(reviewingMade))'),
(A,consts+A),
(FG+'      resting: RESTING.map(({ name }) => name),\n','      forgetters,\n      resting: restingPackages,\n'),
('  capturingMade = capturing;\n  kept(registerNewerDocumentsReader(record, newerDocuments(capturing)));\n','''  const gathering = kept(
    startGathering({
      ...holds(GATHERING_PACKAGE),
      ...common,
      record: recordOf(GATHERING_PACKAGE),
      provenance,
      fetching,
      signIns,
      looks,
      capturing,
    }),
  );
  const reviewing = kept(
    startReview({
      ...holds(REVIEW_PACKAGE),
      ...common,
      derived: derivedOf(REVIEW_PACKAGE),
      record: recordOf(REVIEW_PACKAGE),
      provenance,
      fetching,
      attesting,
      looks,
      capturing,
      gathering,
      linksTo: linksTo(ties),
      systemOf: profiles.systemOf,
      systemKnown: profiles.systemKnown,
    }),
  );
  reviewingMade = reviewing;
  kept(registerNewerDocumentsReader(record, newerDocuments(reviewing)));
  const withholding = kept(
    startWithholding({
      ...holds(WITHHOLDING_PACKAGE),
      ...common,
      record: recordOf(WITHHOLDING_PACKAGE),
      provenance,
      attesting,
      looks,
      capturing,
      gathering,
      reviewing,
      redactor,
      forgetters,
      resting: restingPackages,
    }),
  );
'''),
('      finding,\n      capturing,\n      away:','      finding,\n      withholding,\n      away:'),
('heldInConfidence(capturing)','heldInConfidence(withholding)'),
('registerContested(capturing','registerContested(reviewing'),
('registerWatchedReader(capturing','registerWatchedReader(reviewing'),
('heldDocuments(capturing','heldDocuments(reviewing'),
('registerRestingReader(capturing','registerRestingReader(withholding'),
('ops: opsOf(PLANE_PACKAGE), capturing }','ops: opsOf(PLANE_PACKAGE), reviewing }'),
])
j=json.load(open(R+'package.json')); d=j['dependencies']; d['@civicsmith/intake-gathering']='workspace:*'; j['dependencies']=dict(sorted(d.items()))
open(R+'package.json','w').write(json.dumps(j,indent=2)+'\n')
s=open(R+'tsconfig.json').read(); s=s.replace('''    {
      "path": "../../intake/inbox"''','''    {
      "path": "../../intake/gathering"
    },
    {
      "path": "../../intake/inbox"''',1); open(R+'tsconfig.json','w').write(s)
