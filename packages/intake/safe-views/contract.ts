// The contract of `intake/safe-views`: the inert view in which a file is looked at before anyone opens it. It shows a
// document's file, held or in use, and a file that waits in the inbox: a document as pictures of its pages, an image
// drawn again from its own pixels, a spreadsheet as its cells' values, anything of characters as those characters.
// None of these could act. A view is derived: never a capture, never registered or graded, and nothing can cite it.
// It lives in the corpus.
//
// Whether a file may be used is `intake/file-safety`'s alone to say: a view shows that package's answer beside the
// file, and nothing here is asked for one. The files come from there as they are (`viewedFiles`), to this package and
// no other. They are drawn here or by the team's own scanner, and are sent to no outside tool.
//
// A document or an inbox item that the call may not see answers exactly as one that is not held, in every item that
// takes a context. Either is asked for again after every wait, before what the wait brought is told. Nothing records
// who asked for a view, looked at one, or when. Everything here that a member asks takes a member's own session,
// which a call made for one who is away has not.
//
// **What a view goes through.** A document's file and a waiting one have a view each, though their bytes are the same.
// A view of cells or of characters is read from the file as it is looked at and goes through nothing (below), and a
// file whose kind has no view is answered so at each look. One of pages, or a picture, has these states, by what
// `ViewShown` says.
// - `not_begun`: nobody asked. Asking (`askSafeView`, `askWaitingView`) begins it; looking does not.
// - `waiting`: asked for. `file-view` takes it up under a claim, and it ends as made, as one of `none`, or as failed.
//   A run cut short leaves it waiting, and it is taken up again once the claim expires. One that failed and may do
//   better is tried again by itself, five times in all, each later than the last, with why the last failed; after
//   that, or where the failure says that trying again is no use, it is `none` for `not_drawn`.
// - `pages`, `picture`: made. It is counted in the commit that keeps it (`viewMade` of `intake/file-safety`), and is
//   not made again; but where its bytes were just being removed as it was made, it waits once more, and is counted
//   again when it is made again.
// - `none` for `encrypted`, `too_large` or `not_drawable`: for good. Asking again answers it as it is.
// - `none` for `scanner_absent` or `not_drawn`: until somebody asks again, which begins it anew.
// - `none` for `file_altered`: the bytes read to make it were not the file's. For a document's file `file-view` asks
//   `judgeBytes` of `intake/file-safety`, which alone withdraws a file, at once, with the instant at which the reading
//   began. While that answers `under_way` the view stands so, and `file-view` asks again with the same instant. At
//   `altered` it stands so for as long as the file is held for that, and then is as one nobody asked for. At `captured`
//   it is so at once, as one nobody asked for. Where that is refused, the storage not answering or having no such file,
//   the making failed (`store-unavailable`, `file-not-found`), and the view is as any that failed, above. While a file
//   is held so, no view of it is made; one made before is shown still. For a waiting file nobody judges: asking again
//   begins its view anew.
// - forgotten: the document was expunged (`intake/withholding`), or the item's file waits no longer
//   (`forgetWaiting`). The view goes in that transaction, and what was being made for it is kept no more. Its bytes
//   go at the next run of `view-clear`, unless another view's are the same.
//
// **A look that reads other bytes than the file's** keeps nothing here. One at cells or characters reads the whole file.
// So does one at a file whose kind has no view, up to the size that cells are shown of; past that it goes by the kind
// of what is held, unless a view was made. Of other bytes it answers a view made before, or `none` for `file_altered`,
// that look alone; but for a document's file it asks `judgeBytes` likewise, and answers so at `altered` and `under_way`:
// what is under way `intake/file-safety` ends by itself, and withdraws the file where it is so, whether or not anyone
// looks again. At `captured`, and where the storage does not answer or has no such file, the look is refused with
// `files_unavailable`, and the next one reads anew.

import type {
  FileScanner,
  NotRenderableCause,
  RenderFailedCause,
  SafeViewRefused,
} from "@civicsmith/fleet-file-scanner";
import type { ActiveMemberReader } from "@civicsmith/intake-fetch";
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
import {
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

// ---- binding ----

/** What this package declares to the store, to ops and to the scheduler: its name, the corpus, its tables and its
 *  dependencies. A row about a document's file names the document, so a purge of the document takes it; one about a
 *  file that waits names its inbox item, and goes with it (`forgetWaiting`). No row is exported, since a view is made
 *  again where it is asked for, and none holds a member, or when one asked. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
// canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
export const SAFE_VIEWS_PACKAGE: PackageDeclaration<CorpusScope> = SAFE_VIEWS_PACKAGEImpl;

/** What this package's exported rows name, for an export: nothing, since it exports none. The composition root
 *  registers it with the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const SAFE_VIEWS_READINGS: OwnerReadings = SAFE_VIEWS_READINGSImpl;

/** This package's handle. The composition root alone has it, for its door and for `intake/inbox`. */
export type SafeViews = Branded<object, "SafeViews">;

/** What this package is given at startup: its store handle; the handle of file safety, and the files as they are for
 *  the drawing of views (`viewedFiles`), which no other package is given; the handle of withholding, by which it
 *  forgets a document expunged; its own space of the files the system derives (`kernel/store`'s `derived`), where
 *  views are kept; the scanner's client, which answers `scanner-absent` where the team has none; its holds on ops and
 *  the scheduler; the reader of active members; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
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

/** Takes what this package is given; registers with `intake/withholding` what removes the views of a document
 *  expunged (`registerDocumentForgetter`), and its consumers with the scheduler; provides every op below; and returns
 *  the handle, or refuses. Called once by the composition root, at startup, after `intake/file-safety` and before
 *  `intake/inbox`; the root names this package among the forgetters of `intake/withholding`, gives `forgetWaiting` to
 *  `intake/inbox`, and fills `registerWaitingFiles`.
 *
 *  `file-view` makes the views asked for, what has waited longest first, and has the file judged whose bytes were not
 *  its own. `view-clear` removes the views' bytes that no row names. Each takes a claim, which expires by itself,
 *  before it begins, writes what completes a piece of work last, and waits for no answer past a bound, so that one
 *  large file holds up no other. One with nothing to do wants no wake. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:8rneb5 — The scanner reads a duplicate of the stored bytes and never changes a capture
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const startSafeViews: (
  start: SafeViewsStart,
) => Outcome<
  SafeViews,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startSafeViewsImpl;

// ---- the safe view ----

/** The most a safe view shows at once: pages of a document, characters of a text, sheets of a workbook, and cells of
 *  them together. */
// canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
export type ViewLimits = {
  readonly pages: 500;
  readonly textCharacters: number;
  readonly sheets: number;
  readonly cells: number;
};

/** The limits, frozen, for the screen that states them. */
export const VIEW_LIMITS: ViewLimits = VIEW_LIMITSImpl;

/** Why a file has no safe view. */
export type NoView =
  /** Its kind has none: an archive, a recording, or a kind Civicsmith cannot read. */
  | "kind_not_shown"
  /** It needs a password. */
  // canon:nwtrhw — An encrypted original is never opened as safe, and no password prompt is built
  | "encrypted"
  /** It is over what a view is made from, or its view would be over the most a view holds. */
  | "too_large"
  /** What the storage holds is no longer the bytes that were captured. */
  | "file_altered"
  /** The team has no file scanner, which makes the pages of documents. */
  | "scanner_absent"
  /** It cannot be drawn, for the cause beside it. */
  | "not_drawable"
  /** Drawing it was tried as often as it is by itself and failed, last for the cause beside it, though the file may be
   *  sound: `askSafeView` tries again. */
  | "not_drawn";

/** Why drawing a view failed on a file that may be sound, by the scanner's own codes: a failure of drawing, or any
 *  refusal that `NoView` has no code of its own for. */
export type DrawingFailed =
  | Exclude<RenderFailedCause, "first-page-over-limit" | "view-over-limit">
  | Exclude<
      SafeViewRefused["code"],
      "scanner-absent" | "encrypted" | "too-large" | "digest-mismatch" | "not-renderable" | "render-failed"
    >;

/** One sheet in a view of a workbook, or the one of a delimited file: its name; its rows from the first shown, each
 *  cell as the file last kept its value, no formula worked out and no link followed; the row to read on from, `null`
 *  after the last; and whether it could not be read. */
// canon:mmht2j — Safe view
export type SheetSeen = {
  readonly name: string;
  readonly cells: readonly { readonly row: number; readonly column: number; readonly text: string }[];
  readonly nextRow: number | null;
  readonly unread: boolean;
};

/** What a safe view shows, or how it stands. Each shows the file and could not act. None says when it was made, which
 *  would tell when somebody looked. `pages`: a PDF whose every page is one picture, with how many it shows of how many
 *  there are, `more` where the document has pages it does not show; `picture`: an image drawn again from its own
 *  pixels; both are read by `safeViewBytes`, or `waitingViewBytes`. `cells`: a spreadsheet's values. `text`: the
 *  file's own characters, as they are, for a plain text, a web page's or a message's source. `not_begun`: nobody has
 *  asked for it (`askSafeView`, `askWaitingView`). `waiting`: it is being made, or will be tried again, with why the
 *  last try failed, `null` for none. `none`: it has none, and why; the cause is given for `not_drawable` and
 *  `not_drawn`. */
// canon:mmht2j — Safe view
// canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
export type ViewShown =
  | {
      readonly view: "pages";
      readonly digest: Sha256Hex;
      readonly pages: number;
      readonly sourcePages: number;
      readonly sourcePagesExact: boolean;
      readonly more: boolean;
    }
  | {
      readonly view: "picture";
      readonly digest: Sha256Hex;
      readonly width: number;
      readonly height: number;
    }
  | { readonly view: "cells"; readonly sheets: readonly SheetSeen[]; readonly sheetsInAll: number }
  | { readonly view: "text"; readonly text: string; readonly more: boolean }
  | { readonly view: "not_begun" }
  | { readonly view: "waiting"; readonly failed: DrawingFailed | null }
  | { readonly view: "none"; readonly why: Exclude<NoView, "not_drawable" | "not_drawn"> }
  | { readonly view: "none"; readonly why: "not_drawable"; readonly cause: NotRenderableCause }
  | { readonly view: "none"; readonly why: "not_drawn"; readonly cause: DrawingFailed };

/** A file's safe view, with whether the file is in use and, where it is held, why, so that one held for an
 *  `UncheckedWhy` of `intake/file-safety` is marked as not yet checked, and one held for what was found or warned of
 *  is marked as that. */
// canon:mmht2j — Safe view
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export type SafeView = { readonly of: Sha256Hex; readonly use: FileUse } & ViewShown;

/** Takes a file, and where in a spreadsheet to begin (`null` for its start), and answers its safe view, or that it is
 *  not begun; it begins none. A file has one whether or not it is in use, under a scan hold too, for whoever may see
 *  the document. It is derived: never a capture, never registered or graded, and nothing can cite it. Admitted to a
 *  member's session alone: before its verdict no machine reads a file. */
// canon:2ssvay — A held file still has its safe view
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const safeView: Op<
  FileAsked & { readonly from: { readonly sheet: string; readonly row: number } | null },
  SafeView,
  ArgumentsMalformed | NotASession | DocumentUnknown | FileUnknown | FilesUnavailable,
  "look"
> = safeViewImpl;

/** Takes a file, and has its view of pages or its picture made, answering how the view stands: one that needs no
 *  making, is made or is being made is answered as it is, and one that was `not_drawn` is tried again. Who asked is not
 *  kept, nor when. It carries no rung, on the ground of machinery: it changes nothing of the record. Admitted to a
 *  member's session alone. */
// canon:2ssvay — A held file still has its safe view
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const askSafeView: Op<
  FileAsked,
  SafeView,
  ArgumentsMalformed | NotASession | DocumentUnknown | FileUnknown | FilesUnavailable,
  "authored"
> = askSafeViewImpl;

/** Takes the handle, the context of a member's call and a file, and hands over its view of pages or its picture, or
 *  refuses. The bytes end in an error, and never short, where one can't be read, or where the call may see the document
 *  no longer. Nothing records it. */
// canon:mmht2j — Safe view
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const safeViewBytes: (
  views: SafeViews,
  ctx: CallContext,
  asked: FileAsked,
) => Promise<
  Outcome<DerivedOpened, ArgumentsMalformed | NotASession | DocumentUnknown | FileUnknown | NotMade | FilesUnavailable>
> = safeViewBytesImpl;

// ---- the safe view of a file that waits in the inbox ----

/** No inbox item of that id is held, or the call may not see it; the two answer alike. */
export type ItemUnknown = "item_unknown";

/** The item holds no file that waits: it had none, it was pulled, or what it held was removed. */
export type NothingWaits = "item_standing";

/** Answers the file that waits with an inbox item, with the name and media type its sender gave, to a member's own
 *  session that may see the item; or refuses. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export type WaitingFileReader = (
  ctx: CallContext,
  item: Id<string>,
) => Outcome<
  {
    readonly capture: Sha256Hex;
    readonly bytes: number;
    readonly name: string | null;
    readonly mediaType: string | null;
  },
  ItemUnknown | NothingWaits
>;

/** A reader of waiting files is already registered. */
export type WaitingFilesRegistered = "waiting_files_registered";

/** Takes the handle and the reader `intake/inbox` offers (its `waitingFile`), and registers it; there is one. Until
 *  it is, every item is unknown here. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export const registerWaitingFiles: (
  views: SafeViews,
  reader: WaitingFileReader,
) => Outcome<true, WaitingFilesRegistered> = registerWaitingFilesImpl;

/** The safe view of a file that waits in the inbox: the item, the file, and what the view shows. Nobody has judged the
 *  file, and it is marked as not yet checked. */
// canon:mmht2j — Safe view
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
export type WaitingView = { readonly item: Id<string>; readonly of: Sha256Hex } & ViewShown;

/** Takes an inbox item, and where in a spreadsheet to begin (`null` for its start), and answers the safe view of the
 *  file that waits with it, or that it is not begun; it begins none. Nothing here scans the file, or says whether the
 *  record holds the same bytes, which pulling it does. It is derived, as any safe view is, and nothing can cite it.
 *  Admitted to a member's session alone. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:3yfz11 — A safe view and a safe copy are never captures, and cases cite the original only
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const waitingView: Op<
  { readonly item: string; readonly from: { readonly sheet: string; readonly row: number } | null },
  WaitingView,
  ArgumentsMalformed | NotASession | ItemUnknown | NothingWaits | FilesUnavailable,
  "look"
> = waitingViewImpl;

/** Takes an inbox item, and has the view of the file that waits with it made, as `askSafeView` does for a document's.
 *  It is drawn by the team's own scanner alone, or here, and the file is sent to no outside tool, whichever are on: its
 *  sender could be exposed by it before anyone took it in. A view is made anew for each item, so none tells by being
 *  there that the same file came before. Who asked is not kept, nor when. It carries no rung, on the ground of
 *  machinery. Admitted to a member's session alone. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:m3nb22 — A count is a disclosure
export const askWaitingView: Op<
  { readonly item: string },
  WaitingView,
  ArgumentsMalformed | NotASession | ItemUnknown | NothingWaits | FilesUnavailable,
  "authored"
> = askWaitingViewImpl;

/** Takes the handle, the context of a member's call and an inbox item, and hands over the view of pages or the picture
 *  made of the file that waits with it, or refuses. The bytes end as those of `safeViewBytes` do. Nothing records it. */
// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export const waitingViewBytes: (
  views: SafeViews,
  ctx: CallContext,
  item: Id<string>,
) => Promise<Outcome<DerivedOpened, NotASession | ItemUnknown | NothingWaits | NotMade | FilesUnavailable>> =
  waitingViewBytesImpl;

/** Takes the handle, the open transaction of the package that keeps the inbox, which it joins, and an item whose file
 *  waits no longer, being pulled, cleared or removed, and removes the view made of it, whose bytes are gone at the next
 *  run. Given to `intake/inbox` by the composition root. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetWaiting: (views: SafeViews, tx: Transaction, item: Id<string>) => void = forgetWaitingImpl;
