import re
def sub(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        n=s.count(a); assert n==1,(p,a[:70],n); s=s.replace(a,b)
    open(p,'w').write(s)
sub('slice/operations/contract.ts',[(''' *  of looks; the readers of the contribute capability,
 *  of a caller's position in a project, of a project's owners, of who administers and of who is active; whether an
 *  active profile lists a kind of lawful demand, as `slice/looks` is given it; the zone the team's days are read in, `null` while it has stated none, when they are read in UTC; and the clock. */''',
''' *  of looks; the readers of the contribute capability, of a caller's position in a project, of a project's owners, of
 *  who administers and of who is active; whether an active profile lists a kind of lawful demand, as `slice/looks` is
 *  given it; the zone the team's days are read in, `null` while it has stated none, when they are read in UTC; and the
 *  clock. */''')])
sub('intake/capture/contract.ts',[('import { startCapture as startCaptureImpl } from "./src/start.ts";','import { armCapture as armCaptureImpl, startCapture as startCaptureImpl } from "./src/start.ts";'),
('> = startCaptureImpl;\n','''> = startCaptureImpl;

/** Takes the handle, and leaves the alarm armed at what capture's own consumer wants and at what that of
 *  `intake/attestations` wants (`armAttestations`). Called, in no transaction, once one has committed that filed,
 *  limited, opened, cut or removed anything here. Work never armed for is still found at the next start, at the next
 *  firing, or at a request. */
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export const armCapture: (capturing: Capturing) => Promise<void> = armCaptureImpl;
''')])
s=open('intake/capture/src/start.ts').read()
i=s.index('type Items = OffendingItems;')
s=s[:i]+'''// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function armCapture(capturing: Capturing): Promise<void> {
  const state = CaptureState.of(capturing);
  await armAttestations(state.given.attesting);
  await state.arm();
}

'''+s[i:]
open('intake/capture/src/start.ts','w').write(s)
sub('intake/sources/src/paid.ts',[('  type Arrived,\n  arrivalsOf,\n','  type Arrived,\n  armCapture,\n  arrivalsOf,\n'),
('  if (!kept.ok) return kept;\n','  if (!kept.ok) return kept;\n  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer\'s wake\n  await armCapture(state.given.capturing);\n')])
sub('dist/bundler/src/programs.ts',[('    FILE_SCANNER: optional(program("file-scanner")),\n','    FILE_SCANNER: optional(program("file-scanner")),\n    ARCHIVE_WORKER: optional(program("archive-worker")),\n')])
sub('dist/bundler/test/release.test.ts',[('    // The assistant has no code yet, and no reader hands an archive over.','    // The assistant has no code yet.'),('"archive-worker": null','"archive-worker": "ARCHIVE_WORKER"')])
sub('app/plane/contract.ts',[('import type { BrowserBinding }','import type { ArchiveWorkerBinding } from "@civicsmith/fleet-archive-worker";\nimport type { BrowserBinding }'),
(''' `BROWSER`, `FILE_SCANNER`, `PDF_WORKER`, `OCR_WORKER`, `SHEET_WORKER`,
 *    `KEYHOLDER` (''',''' `BROWSER`, `FILE_SCANNER`, `ARCHIVE_WORKER`, `PDF_WORKER`, `OCR_WORKER`,
 *    `SHEET_WORKER`, `KEYHOLDER` ('''),
('  readonly PDF_WORKER?','  readonly ARCHIVE_WORKER?: ArchiveWorkerBinding;\n  readonly PDF_WORKER?')])
sub('app/plane/package.json',[('    "@civicsmith/fleet-browser"','    "@civicsmith/fleet-archive-worker": "workspace:*",\n    "@civicsmith/fleet-browser"')])
sub('app/plane/tsconfig.json',[('    {\n      "path": "../../fleet/browser"','    {\n      "path": "../../fleet/archive-worker"\n    },\n    {\n      "path": "../../fleet/browser"')])
sub('app/plane/src/outside.ts',[('import { browser } from','import { archiveWorker } from "@civicsmith/fleet-archive-worker";\nimport { browser } from'),
('    pdf: over(','    archives: over(env.ARCHIVE_WORKER, archiveWorker),\n    pdf: over('),
('        ["pdf-worker", env','        ["archive-worker", env.ARCHIVE_WORKER, async () => fleet.archives?.version()],\n        ["pdf-worker", env')])
sub('app/plane/test/outside.test.ts',[('"FILE_SCANNER", "PDF_WORKER"','"FILE_SCANNER", "ARCHIVE_WORKER", "PDF_WORKER"'),('"file-scanner", "pdf-worker"','"file-scanner", "archive-worker", "pdf-worker"')])
s=open('app/plane/src/compose.ts').read()
for k in ['Operations','Following']:
    a=f'    start{k}({{\n      ...holds({k.upper()}_PACKAGE),\n      ...common,\n      ...intake,\n'
    assert s.count(a)==1; s=s.replace(a,a+'      gathering,\n      reviewing,\n      withholding,\n')
open('app/plane/src/compose.ts','w').write(s)
sub('edge/words/src/words/codes/intake-capture.ts',[('  | Gathering.BrowserStopped\n','  | Gathering.BrowserStopped\n  | Gathering.CaptureStopped\n'),
('    format_not_taken: ','    capture_stopped:\n      "Civicsmith stopped three times while working on this address, so it was given up. Its source may well have answered.",\n    format_not_taken: ')])
sub('edge/words/src/words/codes/slice-operations.ts',[('capture: ["browser_stopped", ','capture: ["browser_stopped", "capture_stopped", ')])
