// The one act by which a file becomes a document, or a second sighting of one.
import type { ArchiveSaveChoice, SourcePlace } from "@civicsmith/intake-fetch";
import type { Id, Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ContainerTooDeep, Observation } from "@civicsmith/kernel-provenance";
import type { Actor, Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { Kept } from "./keep.ts";
import type { FileKind } from "./kinds.ts";
import type { Named, State } from "./state.ts";
import type { NewArrival } from "./tables.ts";
import { notWritten } from "./unwritten.ts";

/** What is known of an arrival, whatever its route; the filing itself adds the document, the instant, whether a receipt
 *  was written, whether it was the first, and what each address is compared by. */
export type ArrivalGiven = Omit<
  NewArrival,
  "n" | "document" | "at" | "receipt" | "first" | "address_norm" | "through_norm" | "cut" | "confirmed"
>;
/** One thing a file is captured for, and who asked. */
export type AskedFor = C.Purpose & { readonly asker: Actor; readonly at: Instant };
/** A file to be filed. Everything that waits was done before: its bytes are held, or its pieces are, and an intent
 *  names them; its kind is known; and what the bytes are over was refused. */
export type Filing = {
  readonly kept: Kept;
  readonly kind: FileKind;
  readonly name: string | null;
  /** The name was taken from the address, and goes when that is cut. */
  readonly nameFromAddress: boolean;
  readonly mediaType: string | null;
  readonly note: string | null;
  /** Only a file someone brought can be a shell: one the system fetched is never given here. */
  readonly shell: boolean;
  readonly rendered: C.Completeness["rendered"];
  /** Who may see it: `limitedTo` as the member said it, `null` for the team; and `from`, the documents it was made
   *  from, whose limits it has besides, none for a copy that opens to the team. */
  readonly limitedTo: readonly Id<string>[] | null;
  readonly from: readonly C.InformationId[];
  /** Who brought it in, by whom a second sighting of what is limited is judged; and who holds it, the same by default. */
  readonly receivedBy: Actor | null;
  readonly holder?: Actor | null;
  readonly arrival: ArrivalGiven;
  readonly observed: Observation;
  /** The page's parts were fetched anew with it, so that a receipt is written for them to name. */
  readonly partsAnew: boolean;
  /** The weighing it enters at, and whose; nothing for one no member gave. Of a second sighting it is not used. */
  readonly weighing: { readonly weighing: C.Weighing; readonly by: Actor | null } | null;
  readonly askedFor: readonly AskedFor[];
  readonly archiveSave: ArchiveSaveChoice;
  readonly givenByPerson: boolean;
  /** Where it was signed in, which a fetch the system made signed in always states. */
  readonly place: SourcePlace | null;
  /** The archive it was cut from: what it opens under, and how deep that one lies. */
  readonly archive: { readonly document: C.InformationId; readonly opening: string; readonly depth: number } | null;
};
/** What was filed: the document; the instant its arrival is named by, the receipt's own where one was written; and,
 *  for a second sighting, how it was confirmed. */
export type Filed = {
  readonly document: C.InformationId;
  readonly capture: Sha256Hex;
  readonly at: Instant;
  readonly receipt: boolean;
  readonly confirmed: C.AlreadyHeld["confirmed"] | null;
};
/** Why a file isn't filed. `held_openly` names the document that holds the bytes open. `files_unavailable`: the file is
 *  just being cleared, and may be brought again. `container_too_deep`: it lies in more archives than are opened. */
export type FileRefused = C.LimitRefused | C.HeldOpenly | C.FilesUnavailable | ContainerTooDeep;

/** Files a file in the open transaction, as a new document or a second sighting of the one it may be: the bundle, its
 *  home, receipt and attestations owed, the package's rows, the file's place in the feed, its archive or page rows, and
 *  what is to be made of it. Refused, it has written nothing; what can only be a defect throws. */
export const file = (
  _state: State,
  _tx: Transaction,
  _ctx: CallContext,
  _given: Filing,
): Outcome<Filed, FileRefused, Named> => notWritten("file");
/** Records that the source said that what is held is unchanged, having served no bytes: an observation and no receipt. */
export const secondSighting = (
  _state: State,
  _tx: Transaction,
  _ctx: CallContext,
  _given: {
    readonly document: C.InformationId;
    readonly arrival: ArrivalGiven;
    readonly askedFor: readonly AskedFor[];
  },
): Outcome<Filed, C.DocumentUnknown> => notWritten("secondSighting");
/** What the call is told of what was filed, once it is committed: with the grade note, a page's completeness, and the
 *  newest earlier document of the address that the call may see. */
export const told = (_state: State, _ctx: CallContext, _filed: Filed): C.Captured | C.AlreadyHeld => notWritten("told");
/** Puts a file that is no document's capture (a page's part, a redacted copy that waits) in the feed of files, told of
 *  once its whole is known to be sound. One the feed already holds for that document is not put twice. */
export const giveFile = (
  _tx: Transaction,
  _state: State,
  _given: {
    readonly is: C.FileArrived["is"];
    readonly document: C.InformationId;
    readonly capture: Sha256Hex;
    readonly bytes: number;
    readonly name: string | null;
    readonly mediaType: string | null;
    readonly fetched: boolean;
  },
): void => notWritten("giveFile");
