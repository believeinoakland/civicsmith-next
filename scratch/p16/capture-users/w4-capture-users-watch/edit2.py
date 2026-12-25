def sub(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        n=s.count(a); assert n==1,(p,a[:70],n); s=s.replace(a,b)
    open(p,'w').write(s)
P='// canon:9vj5qy — A pacing refusal is a fact about the team\'s copy, never about the source\n'
sub('slice/operations/contract.ts',[
('import type { BrowserStopped, FormatNotTaken, PageAs } from "@civicsmith/intake-gathering";\nimport type { WatchedReader } from "@civicsmith/intake-review";\nimport type { RestingReader as LimitReader } from',
 'import type { BrowserStopped, CaptureStopped, FormatNotTaken, Gathering, PageAs } from "@civicsmith/intake-gathering";\nimport type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\nimport type { RestingReader as LimitReader, WithholdingActs } from'),
(' *  fetch, capture, file safety, acquisition, provenance and the log of looks; the readers of the contribute capability,\n',
 ' *  fetch, capture, gathering (what it asks for, and what became of it), review (the documents held, and what waits for\n *  a release), withholding (by which it forgets a document expunged), file safety, acquisition, provenance and the log\n *  of looks; the readers of the contribute capability,\n'),
('  readonly capturing: Capturing;\n','  readonly capturing: Capturing;\n  readonly gathering: Gathering;\n  readonly reviewing: Reviewing;\n  readonly withholding: WithholdingActs;\n'),
(' *  capture what a named request and a watch cover and who may see them (`registerNamedRequests`: both direct a fetch as\n *  acts of the kind `request`) and a forgetter (`registerDocumentForgetter`), which does what `AddressClosed` says;\n',
 ' *  gathering what a named request and a watch cover and who may see them (`registerNamedRequests`: both direct a fetch\n *  as acts of the kind `request`); with withholding a forgetter (`registerDocumentForgetter`), which does what\n *  `AddressClosed` says;\n'),
('  | BrowserStopped\n','''  | BrowserStopped
  /** The team's own copy stopped, or failed, each time it worked at that very address, and tries it no more. It says
   *  nothing of the source either, and is taken as a browser that stopped is. */
  '''+P+'  | CaptureStopped\n'),
])
sub('slice/following/contract.ts',[
('import type { PageAs } from "@civicsmith/intake-gathering";','import type { Gathering, PageAs } from "@civicsmith/intake-gathering";'),
('import type { WatchedReader } from "@civicsmith/intake-review";\nimport type { RestingReader } from','import type { Reviewing, WatchedReader } from "@civicsmith/intake-review";\nimport type { RestingReader, WithholdingActs } from'),
(' *  capture, file safety, acquisition, provenance, the log of looks, operations, entities, time, calendar, the norms\n',
 ' *  capture, gathering (what it asks for, and what became of it), review (the documents held, and the newer ones of an\n *  address), withholding (by which it forgets a document expunged), file safety, acquisition, provenance, the log of\n *  looks, operations, entities, time, calendar, the norms\n'),
('  readonly capturing: Capturing;\n','  readonly capturing: Capturing;\n  readonly gathering: Gathering;\n  readonly reviewing: Reviewing;\n  readonly withholding: WithholdingActs;\n'),
(' *  `FOLLOWING_ITEMS`; with capture what it does as a document is expunged, for which the root names this package among\n *  `CaptureStart.forgetters`;',
 ' *  `FOLLOWING_ITEMS`; with withholding what it does as a document is expunged, for which the root names this package\n *  among `WithholdingStart.forgetters`;'),
('and gives capture `followsResting`.','and gives withholding `followsResting`.'),
])
for pk in ['operations','following']:
    sub(f'slice/{pk}/src/fetching.ts',[('    case "browser_stopped":\n','    case "browser_stopped":\n    case "capture_stopped":\n')])
sub('slice/following/src/counting.ts',[('that the team\'s own browser stopped is none.','that the team\'s own browser or copy stopped is none.'),
 ('found.why !== "browser_stopped";','found.why !== "browser_stopped" && found.why !== "capture_stopped";')])
sub('slice/operations/src/looking.ts',[('import { fallbackFrom, removedAs }','import { fallbackFrom, OWN_STOPS, removedAs }'),('"not_rendered", "browser_stopped", "version_removed"','"not_rendered", ...OWN_STOPS, "version_removed"')])
sub('slice/operations/src/looks.ts',[
('import type { ActUnknown, Found, FoundRemoved, Look, OperationsPage, PositionMalformed, Watch } from "../contract.ts";',
'''import type {
  ActUnknown,
  CannotTell,
  Found,
  FoundIndeterminate,
  FoundRemoved,
  Look,
  OperationsPage,
  PositionMalformed,
  Watch,
} from "../contract.ts";'''),
('export const foundOf = (row: Row): Found => json<Found>(row.found);\n','''export const foundOf = (row: Row): Found => json<Found>(row.found);

/** The stops of the team's own browser, or of its own copy, which say nothing of the source. */
'''+P+'''export const OWN_STOPS: readonly CannotTell[] = ["browser_stopped", "capture_stopped"];
export const isOwnStop = ({ why }: FoundIndeterminate): boolean => OWN_STOPS.includes(why);
'''),
('that the team\'s own browser stopped is none.','that the team\'s own browser or copy stopped is none.'),
('found.why !== "browser_stopped";','!isOwnStop(found);')])
sub('slice/operations/src/running.ts',[('import { dueAfter } from "./looks.ts";','import { dueAfter, isOwnStop } from "./looks.ts";'),
(' *  goes on and a browser of ours that stopped say nothing',' *  goes on and a browser or a copy of ours that stopped say nothing'),
('found.why === "browser_stopped" ?','isOwnStop(found) ?')])
# capture
sub('intake/capture/contract.ts',[
('export type BrowserStopped = "browser_stopped";\n','''export type BrowserStopped = "browser_stopped";

/** The team's own copy stopped, or failed, each time it worked at this, three times in a row, and tries it no more: the
 *  page or the file may be what stops it. It says nothing of the source, which may have answered each time. Nothing
 *  answers it yet: it comes with capture's new code. */
'''+P+'''export type CaptureStopped = "capture_stopped";
'''),
('    | BrowserStopped\n    | ApplicationShell\n','    | BrowserStopped\n    | CaptureStopped\n    | ApplicationShell\n'),
('''  each time
 *  (`BrowserStopped`). */'''.strip()+'' if False else ''' it stops at this very work each time
 *  (`BrowserStopped`). */''',''' it stops at this very work each time
 *  (`BrowserStopped`). `capture_stopped` is the team's own copy's, as `browser_stopped` is, and never the source's
 *  failure: `reason` beside it is `null`. */'''),
])
sub('intake/gathering/contract.ts',[('  CaptureOutcome,\n','  CaptureOutcome,\n  CaptureStopped,\n')])
