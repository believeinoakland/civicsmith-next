import re,sys
S='/tmp/claude-0/s/952222146101/scratchpad/'
src=open(S+'fs.ts').read(); L=src.split('\n')
exp=re.compile(r'^export (?:type|const) (\w+)')
def parse(L):
    st=[]
    for n,l in enumerate(L):
        m=re.match(r'// ---- (.*) ----',l)
        if m: st.append((n,'S',m[1]));continue
        m=exp.match(l)
        if m:
            k=n
            while L[k-1].startswith(('//','/**',' *')) and not L[k-1].startswith('// ----'):k-=1
            st.append((k,'I',m[1]))
    st.append((len(L),'E',''));return st
st=parse(L); blocks={}
for (a,k,n),(z,_,_) in zip(st,st[1:]): blocks[(k,n)]=(a,z)
UP="ViewLimits VIEW_LIMITS NoView DrawingFailed SheetSeen ViewShown SafeView safeView askSafeView safeViewBytes ItemUnknown NothingWaits WaitingFileReader WaitingFilesRegistered registerWaitingFiles WaitingView waitingView askWaitingView waitingViewBytes forgetWaiting".split()
drop=set()
for n in UP:
    a,z=blocks[('I',n)]; drop|=set(range(a,z))
a,z=blocks[('S','the safe view of a file that waits in the inbox')]; drop|=set(range(a,z))
up={n:'\n'.join(L[slice(*blocks[('I',n)])]) for n in UP}
low='\n'.join(l for i,l in enumerate(L) if i not in drop)
def sub(a,b,c=1):
    global low
    assert low.count(a)>=1,a
    low=low.replace(a,b,c)
sub('// ---- the safe view ----','// ---- what is made of a file, handed over ----')
for t in ['NotRenderableCause','RenderFailedCause','SafeViewRefused']: sub('  '+t+',\n','')
for t in ['askSafeView','askWaitingView','safeView','waitingView','registerWaitingFiles','safeViewBytes','waitingViewBytes']: sub('  '+t+' as '+t+'Impl,\n','')
sub('  VIEW_LIMITS as VIEW_LIMITSImpl,\n','')
sub('import { forgetDocument as forgetDocumentImpl, forgetWaiting as forgetWaitingImpl } from "./src/forget.ts";','import { forgetDocument as forgetDocumentImpl } from "./src/forget.ts";')
# head and comments
sub('shows a file as an inert view, one that waits in the inbox too, and as a copy rebuilt without its\n// active parts;','makes a copy of one rebuilt without its active parts;')
sub("`rawFiles`), and every other package reads captured bytes here, only once they are released.","`rawFiles`), and every other package reads captured bytes here, only once they are released, but for `intake/safe-views`,\n// which draws a file nobody has judged yet (`viewedFiles`).")
sub("so a purge of the document takes it; one about a\n *  file that waits names its inbox item, and goes with it (`forgetWaiting`).","so a purge of the document takes it.")
sub("what is waiting, the views and copies, the\n *  tools","what is waiting, the copies, the\n *  tools")
sub("a captured one, one that waits in the inbox, or one this package derived.","a captured one, one that waits in the inbox, or one this package derived.")
sub(", and\n *  `forgetWaiting` to `intake/sources`, and fills `registerWaitingFiles`." if ", and\n *  `forgetWaiting` to `intake/sources`, and fills `registerWaitingFiles`." in low else " and\n *  `forgetWaiting` to `intake/sources`, and fills `registerWaitingFiles`.",", and `viewedFiles` to `intake/safe-views`.")
sub("`file-view` makes the safe views and\n *  safe copies asked for.","`file-copy` makes the safe copies asked for.")
sub("this package's own, a view or a\n *  copy counted when it is made and never when it is looked at,","this package's own, a copy, and a view of `intake/safe-views` (`viewMade`),\n *  counted when it is made and never when it is looked at,")
sub("`file-clear` removes views and copies no row names, a waiting\n *  file's among them.","`file-clear` removes copies no row names.")
sub("by `openOriginal` and `safeView`. */","by `openOriginal` and by `safeView` of `intake/safe-views`. */")
sub("notes, holds, what waits, views and copies,","notes, holds, what waits and copies,")
NEW='''
// ---- what draws a safe view ----

/** A file as whatever draws its safe view is told of it: its document and digest; its size, and the media type it came
 *  with, somebody's statement; and whether it is in use, where a file whose stored bytes are not those captured is held
 *  for `file_altered` before all else. */
// canon:2ssvay — A held file still has its safe view
export type FileToView = {
  readonly document: Id<string>;
  readonly file: Sha256Hex;
  readonly bytes: number;
  readonly mediaType: string | null;
  readonly use: FileUse;
};
/** Takes the handle, the context of a member's call and a file, and answers it for its safe view, whether or not it is
 *  in use, a scan hold included; or refuses. Nothing records that it was asked. It is asked again after every wait,
 *  since the file may have been expunged meanwhile, or taken from the caller's sight. Internal: for `intake/safe-views`
 *  alone, which says of a view that its file has not been checked. */
// canon:2ssvay — A held file still has its safe view
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const fileToView: (
  safety: FileSafety,
  ctx: CallContext,
  asked: FileAsked,
) => Outcome<FileToView, NotASession | DocumentUnknown | FileUnknown> = fileToViewImpl;

/** The files as they are, for the drawing of safe views: `read` answers a range of the bytes of any file the record took
 *  in and of one that waits in the inbox, and `object` tells the team's own scanner of one: its key, size and digest. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export type ViewedFiles = {
  readonly read: (
    file: Sha256Hex,
    offset: number,
    length: number,
  ) => Promise<Outcome<Uint8Array, FileAbsent | RangeMalformed | FilesUnavailable>>;
  readonly object: (file: Sha256Hex, bytes: number) => StoredObject;
};
/** Takes the handle, and returns the files as they are. The composition root gives them to `intake/safe-views` and to no
 *  other. It applies no sight and says nothing of use, so what that package gives out of them is a view that shows a
 *  file and could not act, to a member who may see the file, and nothing else; and it sends them to no outside tool. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export const viewedFiles: (safety: FileSafety) => ViewedFiles = viewedFilesImpl;

/** Takes the handle and the open transaction in which a safe view is kept as made, which it joins, and counts it among
 *  the hour's figures for the team's log tools, of no file and no member. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export const viewMade: (safety: FileSafety, tx: Transaction) => void = viewMadeImpl;
'''
newlow=NEW.lstrip('\n')+'\n'
sub('// ---- the safe copy ----',newlow+'// ---- the safe copy ----')
sub('import { WORDS','import { WORDS') if 'import { WORDS' in low else None
i=low.index('import {\n  MONTHLY_BUDGET as')
low=low[:i]+'import {\n  fileToView as fileToViewImpl,\n  viewedFiles as viewedFilesImpl,\n  viewMade as viewMadeImpl,\n} from "./src/viewing.ts";\n'+low[i:]
open(S+'low.ts','w').write(low)
b=lambda s:len(s.encode())
HEAD='''// The contract of `intake/safe-views`: the inert view in which a file is looked at before it is trusted. It shows a file
// of a document, whether or not it is in use, and one that waits in the inbox, as pictures of its pages, a picture drawn
// again, the cells of a sheet or its own characters, and nothing in what it shows could act. It says nothing of whether a
// file may be used: `intake/file-safety` does, and gives it the files as they are (`viewedFiles`), which go no further
// from here than into a view. It keeps no record of who looked at which file, or when. It lives in the corpus.
//
// A view is of a file of a document, or of an inbox item, and never of bytes alone, so that none tells by being there
// that the same bytes came before. A document or an item the call may not see answers exactly as one that is not held.
// Every item that shows something asks for a member's own session.

'''
IMPORTS='''import type {
  FileScanner,
  NotRenderableCause,
  RenderFailedCause,
  SafeViewRefused,
} from "@civicsmith/fleet-file-scanner";
import type {
  DerivedOpened,
  DocumentUnknown,
  FileAsked,
  FileSafety,
  FileUnknown,
  FileUse,
  NotMade,
  ViewedFiles,
} from "@civicsmith/intake-file-safety";
import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ArgumentsMalformed, NotASession } from "@civicsmith/kernel-authority";
import type { Branded, Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  CallContext,
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Clock,
  CorpusScope,
  FileStore,
  FilesUnavailable,
  OwnerReadings,
  PackageDeclaration,
  PackageStore,
  Randomness,
  Transaction,
} from "@civicsmith/kernel-store";
import type { ActiveMemberReader } from "@civicsmith/intake-fetch";
'''
BIND='''
// ---- binding ----

/** What safe views declare to the store, to ops and to the scheduler: their name, the corpus, their tables and their
 *  dependencies. A row about a file of a document names it, so a purge of the document takes it; one about a file that
 *  waits names its inbox item, and goes with it (`forgetWaiting`). None is exported: a view is drawn again. No table
 *  names a member. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const SAFE_VIEWS_PACKAGE: PackageDeclaration<CorpusScope> = SAFE_VIEWS_PACKAGEImpl;
/** What safe views' exported rows name, for an export: nothing, since none is exported. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SAFE_VIEWS_READINGS: OwnerReadings = SAFE_VIEWS_READINGSImpl;

/** Safe views' handle, given by the composition root to its door alone. */
export type SafeViews = Branded<object, "SafeViews">;

/** What safe views are given at startup: their store handle; the handle of file safety, and the files as they are, which
 *  no other package is given but the one that judges them; the handle of withholding, by which they forget a document
 *  expunged; their own space of the files the system derives (`kernel/store`'s `derived`), where views are kept; the
 *  scanner's client, which answers `scanner-absent` where the team has none; their holds on ops and the scheduler; the
 *  reader of active members; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type SafeViewsStart = {
  readonly store: PackageStore;
  readonly safety: FileSafety;
  readonly files: ViewedFiles;
  readonly withholding: WithholdingActs;
  readonly derived: FileStore;
  readonly scanner: FileScanner;
  readonly ops: PackageOps;
  readonly scheduler: SchedulerHold;
  readonly activeMember: ActiveMemberReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};

/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";

/** Takes what safe views are given; registers with withholding the forgetting of a document (`registerDocumentForgetter`)
 *  and with the scheduler its consumers; provides every op below; and returns the handle, or refuses. Called once by the
 *  composition root, at startup, after file safety, which then gives `forgetWaiting` to `intake/inbox` and fills
 *  `registerWaitingFiles`.
 *
 *  `file-view` makes the views asked for, and `view-clear` removes those no row names. Each takes a claim, which expires
 *  by itself, before it asks the scanner for anything, writes what completes a piece of work last, and waits for no
 *  answer past a bound, so that one large file holds up no other. One with nothing to do wants no wake. Where the bytes
 *  a view was to be made from are found not to be the file's, file safety is asked to judge them (`judgeBytes`). */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:8rneb5 — The scanner reads a duplicate of the stored bytes and never changes a capture
export const startSafeViews: (
  start: SafeViewsStart,
) => Outcome<
  SafeViews,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startSafeViewsImpl;

'''
impl='''import {
  askSafeView as askSafeViewImpl,
  askWaitingView as askWaitingViewImpl,
  SAFE_VIEWS_PACKAGE as SAFE_VIEWS_PACKAGEImpl,
  safeView as safeViewImpl,
  waitingView as waitingViewImpl,
} from "./src/declare.ts";
import { forgetWaiting as forgetWaitingImpl } from "./src/forget.ts";
import { SAFE_VIEWS_READINGS as SAFE_VIEWS_READINGSImpl } from "./src/readings.ts";
import {
  registerWaitingFiles as registerWaitingFilesImpl,
  safeViewBytes as safeViewBytesImpl,
  startSafeViews as startSafeViewsImpl,
  waitingViewBytes as waitingViewBytesImpl,
} from "./src/start.ts";
import { VIEW_LIMITS as VIEW_LIMITSImpl } from "./src/values.ts";
'''
U=lambda ns:'\n'.join(up[n] for n in ns)
i=UP.index('ItemUnknown')
upper=HEAD+IMPORTS+impl+BIND+'// ---- the safe view ----\n\n'+U(UP[:i])+'\n// ---- the safe view of a file that waits in the inbox ----\n\n'+U(UP[i:])
upper=upper.replace('safety: FileSafety,\n  ctx','views: SafeViews,\n  ctx').replace('safety: FileSafety,\n  reader','views: SafeViews,\n  reader').replace('(safety: FileSafety, tx','(views: SafeViews, tx')
open(S+'up.ts','w').write(upper)
print('today+capture',b(src),'lower',b(low),'new',b(newlow),'upper',b(upper),'moved',sum(b(up[n])+1 for n in UP),'head',b(HEAD),'imports',b(IMPORTS),'impl',b(impl),'bind',b(BIND))
print('upper paper',b(re.sub(r' = \w+Impl;',';',upper).replace(impl,'')))
print([l for l in low.split('\n')+upper.split('\n') if len(l)>125 and not l.startswith('//')and 'canon:' not in l][:9])
