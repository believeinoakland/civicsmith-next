p='tools/world-capture/src/start.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b,n)
r('''// The one starter of capture and of the packages that share its work, for every test's world: `intake/capture`,
// `gathering`, `review` and `withholding`, each over the holds the world gives it. A world says what is true in it, and
// takes the handles; which of the four needs what stands here alone.''','''// The one starter of capture and of the packages that share its work, for every test's world: `intake/captured-files`,
// `capture`, `gathering`, `review` and `withholding`, each over the holds the world gives it. A world says what is true
// in it, and takes the handles; which of the five needs what stands here alone.''')
i=s.index('import {\n  CAPTURE_PACKAGE'); j=s.index('import type { ActiveMemberReader')
s=s[:i]+'''import {
  CAPTURE_PACKAGE,
  CAPTURE_READINGS,
  type Capturing,
  captureHold,
  captureRebuild,
  INFORMATION,
  startCapture,
  type WaitingFiles,
  waitingFiles,
} from "@civicsmith/intake-capture";
import {
  CAPTURED_FILES_PACKAGE,
  CAPTURED_FILES_READINGS,
  capturedFilesRebuild,
  type FileKeeping,
  fileHold,
  type RawFiles,
  rawFiles,
  registerFileUse,
  startCapturedFiles,
} from "@civicsmith/intake-captured-files";
'''+s[j:]
r('import { GATHERING_PACKAGE, type Gathering, startGathering } from "@civicsmith/intake-gathering";','''import {
  GATHERING_ITEMS,
  GATHERING_PACKAGE,
  GATHERING_READINGS,
  type Gathering,
  gatheringRebuild,
  type LargeArchives,
  startGathering,
} from "@civicsmith/intake-gathering";''')
r('''  REVIEW_PACKAGE,
  type Reviewing,
  type SystemOfAddress,
''','''  REVIEW_PACKAGE,
  REVIEW_READINGS,
  type Reviewing,
  reviewRebuild,
  type SystemOfAddress,
''')
r('''  CAPTURE_ITEMS,
  type KnownDemand,
  type Redactor,
  startWithholding,
  WITHHOLDING_PACKAGE,
''','''  type KnownDemand,
  type Redactor,
  startWithholding,
  WITHHOLDING_ITEMS,
  WITHHOLDING_PACKAGE,
  WITHHOLDING_READINGS,
''')
r('''  /** What reads an archive too large for the main program: nothing asks for it yet. */
  readonly largeArchives: null;''','''  /** What reads an archive too large for the main program. */
  readonly largeArchives: LargeArchives | null;''')
r('''/** The handles, and what a world takes of the captured files. */
export type CaptureFamily = {
''','''/** The handles, and what a world takes of the captured files. */
export type CaptureFamily = {
  /** The captured files' own handle, for `intake/file-safety`. */
  readonly keeping: FileKeeping;
''')
i=s.index('  const capturing = made('); j=s.index('  return {\n    capturing,')
s=s[:i]+'''  const keeping = made(startCapturedFiles({ ...rest, ...holds(CAPTURED_FILES_PACKAGE), files: captured }));
  const files = fileHold(keeping);
  const capturing = made(
    startCapture({
      ...rest,
      ...holds(CAPTURE_PACKAGE),
      record: recordOf(CAPTURE_PACKAGE, [INFORMATION]),
      fileHold: files,
    }),
  );
  const beneath = { ...rest, fileHold: files, capturing, captureHold: captureHold(capturing) };
  const gathering = made(
    startGathering({
      ...beneath,
      ...holds(GATHERING_PACKAGE),
      record: recordOf(GATHERING_PACKAGE, []),
      items: itemsOf(GATHERING_PACKAGE, GATHERING_ITEMS),
    }),
  );
  const reviewing = made(
    startReview({
      ...beneath,
      ...holds(REVIEW_PACKAGE),
      record: recordOf(REVIEW_PACKAGE, []),
      derived: derivedOf(REVIEW_PACKAGE),
      gathering,
    }),
  );
  const withholding = made(
    startWithholding({
      ...beneath,
      ...holds(WITHHOLDING_PACKAGE),
      record: recordOf(WITHHOLDING_PACKAGE, []),
      items: itemsOf(WITHHOLDING_PACKAGE, WITHHOLDING_ITEMS),
      gathering,
      reviewing,
    }),
  );
'''+s[j:]
r('  return {\n    capturing,','  return {\n    keeping,\n    capturing,')
r('rawFiles: rawFiles(capturing)','rawFiles: rawFiles(keeping)')
r('registerFileUse(capturing, reader)','registerFileUse(keeping, reader)')
r('readonly OfTheFamily[] = [\n','readonly OfTheFamily[] = [\n  CAPTURED_FILES_PACKAGE,\n')
r('''readonly OwnerReadings[] = [CAPTURE_READINGS];''','''readonly OwnerReadings[] = [
  CAPTURED_FILES_READINGS,
  CAPTURE_READINGS,
  GATHERING_READINGS,
  REVIEW_READINGS,
  WITHHOLDING_READINGS,
];''')
r('''({ capturing }: CaptureFamily): readonly OwnerRebuild[] => [
  captureRebuild(capturing),
];''','''(family: CaptureFamily): readonly OwnerRebuild[] => [
  capturedFilesRebuild(family.keeping),
  captureRebuild(family.capturing),
  gatheringRebuild(family.gathering),
  reviewRebuild(family.reviewing),
];''')
open(p,'w').write(s)
p='tools/world-capture/package.json'; s=open(p).read()
r('    "@civicsmith/intake-capture": "workspace:*",\n','    "@civicsmith/intake-capture": "workspace:*",\n    "@civicsmith/intake-captured-files": "workspace:*",\n'); open(p,'w').write(s)
p='tools/world-capture/tsconfig.json'; s=open(p).read()
r('    { "path": "../../packages/intake/capture" },\n','    { "path": "../../packages/intake/capture" },\n    { "path": "../../packages/intake/captured-files" },\n'); open(p,'w').write(s)
