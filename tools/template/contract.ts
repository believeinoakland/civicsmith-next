// The contract of the template: a small whole slice, for its form. Members write notes on documents; a note is settled,
// becomes a question, or is expunged. It is no part of the product: nothing depends on it.
// A contract holds declarations alone, each bound to `src/`, which nobody else imports. An item's comment is its
// promise: whoever uses it reads that comment and never the code.
// Rule: who sees a note. Whoever sees its document and, where it was written in a project, that project. To everybody
// else it is unknown, as one that never was.

import type { WithholdingActs } from "@civicsmith/intake-withholding";
import type { ArgumentsMalformed, ContributeReader, PositionReader } from "@civicsmith/kernel-authority";
import type { Branded, Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";
import type {
  DryRunMismatch,
  Op,
  OpNameTaken,
  OpNotOwned,
  PackageOps,
  StandingCheckMismatch,
} from "@civicsmith/kernel-ops";
import type { RestingReader } from "@civicsmith/kernel-passages";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import type {
  Actor,
  Clock,
  ExpungeGround,
  GroundIncomplete,
  HoldInPlace,
  HoldUnknown,
  MeaningScope,
  OwnerReadings,
  OwnerRebuild,
  PackageDeclaration,
  PackageStore,
  Randomness,
} from "@civicsmith/kernel-store";
import type { QuestionOpener } from "@civicsmith/slice-citing";
import {
  askAboutNote as askAboutNoteImpl,
  expungeNote as expungeNoteImpl,
  NOTES_PACKAGE as NOTES_PACKAGEImpl,
  note as noteImpl,
  notes as notesImpl,
  settleNote as settleNoteImpl,
  writeNote as writeNoteImpl,
} from "./src/declare.ts";
import { NOTES_ITEMS as NOTES_ITEMSImpl } from "./src/items.ts";
import {
  NOTES_READINGS as NOTES_READINGSImpl,
  notesRebuild as notesRebuildImpl,
  restingReader as restingReaderImpl,
} from "./src/readings.ts";
import {
  notesExpungedUnderHold as notesExpungedUnderHoldImpl,
  registerNoteUse as registerNoteUseImpl,
  startNotes as startNotesImpl,
} from "./src/start.ts";

// ---- binding ----

/** What this package declares to the store, ops, the record and the scheduler. */
export const NOTES_PACKAGE: PackageDeclaration<MeaningScope> = NOTES_PACKAGEImpl;
/** What the exported rows name: no file, text or history. */
export const NOTES_READINGS: OwnerReadings = NOTES_READINGSImpl;
/** The handle, given by the composition root to the packages that depend on this one. */
export type Notes = Branded<object, "Notes">;

/** What it is given at startup: its holds, the providers' handles, authority's readers, the clock and randomness. */
export type NotesStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly items: ItemHold;
  readonly withholding: WithholdingActs;
  readonly opener: QuestionOpener;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly clock: Clock;
  readonly randomness: Randomness;
};
/** A registration with another package was refused; the detail names the package and carries its code. */
export type RegistrationRefused = "registration_refused";
/** Takes what it is given; registers the note's id with the record, its producer of items and its consumer
 *  `notes-gone`, which removes the notes on a document expunged; provides every op; and returns the handle, or refuses.
 *  Called once, at startup. */
export const startNotes: (
  start: NotesStart,
) => Outcome<
  Notes,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
> = startNotesImpl;
/** Takes the handle, and returns what is done over its tables once a team's copy is put back. */
export const notesRebuild: (notes: Notes) => OwnerRebuild = notesRebuildImpl;
/** Takes the handle, and returns the reader of what here rests on documents, which the composition root registers with
 *  `intake/withholding`. */
export const restingReader: (notes: Notes) => RestingReader = restingReaderImpl;

/** Answers whether something of a package above stands on a note, asked before it is settled. */
export type NoteUseReader = (note: NoteId) => boolean;
/** The slot is filled already. */
export type NoteUseRegistered = "note_use_registered";
/** Takes the handle and the reader, and registers it; there is one. While there is none, nothing stands on a note. */
export const registerNoteUse: (notes: Notes, reader: NoteUseReader) => Outcome<true, NoteUseRegistered> =
  registerNoteUseImpl;

// ---- a note ----

/** A note's id. */
export type NoteId = Id<"NOTE">;
/** A note as the call may see it. `words` is `null` once they were expunged; `question` is the one it became. */
export type Note = {
  readonly note: NoteId;
  readonly document: string;
  readonly project: string | null;
  readonly words: string | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly state: "open" | "settled" | "asked";
  readonly question: string | null;
};
/** The call is not a member's own signed-in session. */
export type NotASession = "not_a_session";
/** The member doesn't hold contribute. */
export type CapabilityMissing = "capability_missing";
/** The document is not held, or the call may not see it; the two answer alike. */
export type DocumentUnknown = "document_unknown";
/** The project is unknown to the member, or they haven't joined it. */
export type ProjectRefused = "project_absent" | "not_joined";
/** The note is not held, or the call may not see it; the two answer alike (rule: who sees a note). */
export type NoteUnknown = "note_unknown";
/** The note is no longer open. */
export type NoteClosed = "note_closed";
/** Something of another package stands on the note. */
export type NoteStoodOn = "note_stood_on";
/** The question's words are refused by inquiry, or name a person in no public role unacknowledged. */
export type QuestionRefused = "question_refused";
/** A text is blank, or longer than 500 characters. It is never cut. */
export type TextMalformed = "text_malformed";
/** The position given is not one this read gave. */
export type PositionMalformed = "position_malformed";
type ActRefused = ArgumentsMalformed | NotASession | CapabilityMissing;

/** Takes a note, and answers it (rule: who sees a note). */
export const note: Op<{ readonly note: string }, Note, ArgumentsMalformed | NoteUnknown, "look"> = noteImpl;
/** Takes a document, a position (`null` for the start) and a limit, read as 50 where it is larger, and answers its
 *  notes that the call may see, newest first (rule: who sees a note). */
export const notes: Op<
  { readonly document: string; readonly after: string | null; readonly limit: number },
  { readonly items: readonly Note[]; readonly next: string | null },
  ArgumentsMalformed | DocumentUnknown | PositionMalformed,
  "look"
> = notesImpl;
/** Takes a document, a project or `null` and words, and writes the note. */
export const writeNote: Op<
  { readonly document: string; readonly project: string | null; readonly words: string },
  { readonly note: NoteId },
  ActRefused | DocumentUnknown | ProjectRefused | TextMalformed,
  "authored"
> = writeNoteImpl;
/** Takes an open note and the member's reason, and settles it. */
export const settleNote: Op<
  { readonly note: string; readonly reason: string },
  { readonly note: NoteId },
  ActRefused | NoteUnknown | NoteClosed | NoteStoodOn | TextMalformed,
  "authored"
> = settleNoteImpl;
/** Takes an open note and a question's words, and asks the question in the note's project; both land together, or
 *  neither does. */
export const askAboutNote: Op<
  { readonly note: string; readonly words: string },
  { readonly note: NoteId; readonly question: string },
  ActRefused | NoteUnknown | NoteClosed | QuestionRefused,
  "authored"
> = askAboutNoteImpl;
/** Takes a note and the ground, and removes its words for good, leaving a tombstone. It asks for the password. */
export const expungeNote: Op<
  { readonly note: string; readonly ground: ExpungeGround },
  { readonly note: NoteId },
  ActRefused | NoteUnknown | GroundIncomplete | HoldInPlace | HoldUnknown,
  "authored"
> = expungeNoteImpl;

// ---- for others ----

/** What an item of the one kind here says: that a note is open. */
export type NoteCode = "note_open";
/** The kind of item it puts before members, for the composition root to bind to the catalog. */
export const NOTES_ITEMS: readonly [ItemKind<NoteCode>] = NOTES_ITEMSImpl;

/** Takes the handle, a position to read after (0 for the start) and a limit, and returns what was expunged while a
 *  litigation hold stood or could not be told, for the package that keeps the holds. Internal: it applies no sight. */
export const notesExpungedUnderHold: (
  notes: Notes,
  after: number,
  limit: number,
) => {
  readonly acts: readonly {
    readonly position: number;
    readonly note: NoteId;
    readonly by: Actor;
    readonly at: Instant;
    readonly hold: "in_place" | "unknown";
  }[];
  readonly next: number;
} = notesExpungedUnderHoldImpl;
