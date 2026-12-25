import re
p='packages/app/plane/src/compose.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b)
r('import { CAPTURE_PACKAGE, INFORMATION, rawFiles, startCapture, waitingFiles } from "@civicsmith/intake-capture";\n','''import { CAPTURE_PACKAGE, captureHold, INFORMATION, startCapture, waitingFiles } from "@civicsmith/intake-capture";
import { CAPTURED_FILES_PACKAGE, fileHold, rawFiles, startCapturedFiles } from "@civicsmith/intake-captured-files";
''')
r('import { GATHERING_PACKAGE, startGathering } from','import { GATHERING_ITEMS, GATHERING_PACKAGE, startGathering } from')
r('''  CAPTURE_ITEMS,
  heldInConfidence,''','''  heldInConfidence,''')
r('''  startWithholding,
  WITHHOLDING_PACKAGE,''','''  startWithholding,
  WITHHOLDING_ITEMS,
  WITHHOLDING_PACKAGE,''')
i=s.index('  const capturing = kept(\n'); j=s.index('  reviewingMade = reviewing;')
s=s[:i]+'''  const keyOf: FileKeyReader = (files, digest) =>
    files === "derived"
      ? fileKey(bound.name, files, digest, FILE_SAFETY_PACKAGE.name)
      : fileKey(bound.name, files, digest);
  const keeping = kept(startCapturedFiles({ ...holds(CAPTURED_FILES_PACKAGE), files: filesOf("captured") }));
  const capturing = kept(
    startCapture({
      ...holds(CAPTURE_PACKAGE),
      ...common,
      fileHold: fileHold(keeping),
      record: recordOf(CAPTURE_PACKAGE, [INFORMATION]),
      provenance,
      attesting,
    }),
  );
  /** What the three packages that work on captured documents are given, and no other is. */
  const documents = { fileHold: fileHold(keeping), capturing, captureHold: captureHold(capturing), provenance, looks };
  const gathering = kept(
    startGathering({
      ...holds(GATHERING_PACKAGE),
      ...common,
      ...documents,
      record: recordOf(GATHERING_PACKAGE),
      items: itemsOf(GATHERING_PACKAGE, GATHERING_ITEMS),
      fetching,
      signIns,
      largeArchives:
        fleet.archives === null ? null : { worker: fleet.archives, keyOf: (capture) => keyOf("captured", capture) },
    }),
  );
  const reviewing = kept(
    startReview({
      ...holds(REVIEW_PACKAGE),
      ...common,
      ...documents,
      derived: derivedOf(REVIEW_PACKAGE),
      record: recordOf(REVIEW_PACKAGE),
      fetching,
      attesting,
      gathering,
      linksTo: linksTo(ties),
      systemOf: profiles.systemOf,
      systemKnown: profiles.systemKnown,
    }),
  );
'''+s[j:]
i=s.index('  const withholding = kept(\n'); j=s.index('  const safety = kept(')
s=s[:i]+'''  // Each keeps something of a document and removes it as the document goes: until all have said how, none is removed.
  const forgetters = [
    FILE_SAFETY_PACKAGE,
    ACQUISITION_PACKAGE,
    CONTENT_PACKAGE,
    OPERATIONS_PACKAGE,
    FOLLOWING_PACKAGE,
    REGISTERS_PACKAGE,
    FIND_PACKAGE,
    STANDING_PACKAGE,
  ].map(({ name }) => name);
  const withholding = kept(
    startWithholding({
      ...holds(WITHHOLDING_PACKAGE),
      ...common,
      ...documents,
      record: recordOf(WITHHOLDING_PACKAGE),
      items: itemsOf(WITHHOLDING_PACKAGE, WITHHOLDING_ITEMS),
      attesting,
      gathering,
      reviewing,
      redactor,
      forgetters,
      resting: RESTING.map(({ name }) => name),
    }),
  );
'''+s[j:]
# old forgetters block
a='''  // Each keeps something of a document and removes it as the document goes: until all have said how, none is removed.
  const forgetters = ['''
i=s.index(a); j=s.index('  const keyOf: FileKeyReader'); assert i<j
s=s[:i]+s[j:]
r('''      capturing,
      withholding,
      raw: rawFiles(capturing),''','''      keeping,
      capturing,
      withholding,
      raw: rawFiles(keeping),''')
r('''    looks,
    capturing,
    acquiring,''','''    looks,
    keeping,
    capturing,
    gathering,
    reviewing,
    acquiring,''')
open(p,'w').write(s)
p='packages/app/plane/src/own.ts'; s=open(p).read()
m=re.search(r'import \{[^}]*\} from "@civicsmith/intake-capture";\n',s); print(m.group(0))
for k in ['gathering','review','withholding','file-safety']:
    print(re.search(r'import \{[^}]*\} from "@civicsmith/intake-%s";\n'%k,s).group(0))
s=s.replace(m.group(0),m.group(0)+'''import {
  CAPTURED_FILES_PACKAGE,
  CAPTURED_FILES_READINGS,
  capturedFilesRebuild,
  type FileKeeping,
} from "@civicsmith/intake-captured-files";
''')
r('import { GATHERING_PACKAGE } from','import { GATHERING_PACKAGE, GATHERING_READINGS, type Gathering, gatheringRebuild } from')
r('import { REVIEW_PACKAGE } from','import { REVIEW_PACKAGE, REVIEW_READINGS, type Reviewing, reviewRebuild } from')
r('import { WITHHOLDING_PACKAGE } from','import { WITHHOLDING_PACKAGE, WITHHOLDING_READINGS } from')
r('  CAPTURE_PACKAGE,\n  GATHERING','  CAPTURED_FILES_PACKAGE,\n  CAPTURE_PACKAGE,\n  GATHERING')
r('  CAPTURE_READINGS,\n','  CAPTURED_FILES_READINGS,\n  CAPTURE_READINGS,\n  GATHERING_READINGS,\n  REVIEW_READINGS,\n  WITHHOLDING_READINGS,\n') if s.count('  CAPTURE_READINGS,\n')==1 else print('READINGS multiple')
r('  readonly capturing: Capturing;\n','  readonly keeping: FileKeeping;\n  readonly capturing: Capturing;\n  readonly gathering: Gathering;\n  readonly reviewing: Reviewing;\n')
r('  captureRebuild(made.capturing),\n','  capturedFilesRebuild(made.keeping),\n  captureRebuild(made.capturing),\n  gatheringRebuild(made.gathering),\n  reviewRebuild(made.reviewing),\n')
open(p,'w').write(s)
p='packages/app/plane/test/names.test.ts'; s=open(p).read()
r('''/** Nobody uses it, and it has a consumer that `intake/capture` has too, by a name the scheduler takes once. */
const NOT_STARTED_BESIDE_CAPTURE = "intake/captured-files";

''','')
r('.filter(({ path }) => path !== STARTED_BY_THE_RECORD && path !== NOT_STARTED_BESIDE_CAPTURE)','.filter(({ path }) => path !== STARTED_BY_THE_RECORD)')
open(p,'w').write(s)
p='packages/app/plane/package.json'; s=open(p).read()
r('    "@civicsmith/intake-capture": "workspace:*",\n','    "@civicsmith/intake-capture": "workspace:*",\n    "@civicsmith/intake-captured-files": "workspace:*",\n'); open(p,'w').write(s)
p='packages/app/plane/tsconfig.json'; s=open(p).read()
r('''      "path": "../../intake/capture"
    },
''','''      "path": "../../intake/capture"
    },
    {
      "path": "../../intake/captured-files"
    },
'''); open(p,'w').write(s)
