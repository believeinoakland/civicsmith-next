// What a document is, what the reader of its kind finds, and comparing two captures. What this section offers the others
// and the contract; its work stands in the files beside this one.
import type { Classifiable, FirstFacts, StatedWhy } from "@civicsmith/found-reading";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../../contract.ts";
import { type ContentRow, contentRow, putContent } from "../names.ts";
import type { Handlers } from "../ops.ts";
import type { KINDS_OPS } from "../ops-kinds.ts";
import type { Held } from "../queue.ts";
import type { State } from "../state.ts";
import type { BodyOf } from "../units.ts";

const unwritten = (): never => {
  throw new Error("unwritten");
};
const unwrittenAsync = async (): Promise<never> => unwritten();

export const kindsHandlers: Handlers<typeof KINDS_OPS> = {
  contentOf: unwrittenAsync,
  compareCaptures: unwrittenAsync,
};

/** Judges what a document is, from the first piece that lands, whatever it holds, before any transaction: one with no
 *  text has nothing to classify, and its profile says so until the end judges again (`readKind`). `reading/` writes the
 *  answer (`putContent`, with no content yet) in the commit that lands the piece. It never throws for what a document
 *  holds.
 *  UNWRITTEN: it tells the format and no kind. */
export const judgeProfile = async (
  state: State,
  _ctx: CallContext,
  _document: BodyOf["document"],
  first: FirstFacts,
  _classify: Classifiable | null,
): Promise<C.DocumentProfile> => untold(state, first);
const untold = (state: State, first: FirstFacts | null): C.DocumentProfile => {
  const { ok: _, ...format } = first?.detection ?? {
    ok: true,
    format: null,
    variant: null,
    unread: null,
    by: null,
    declared: null,
  };
  return {
    at: state.instant(),
    stack: null,
    format: { unread: null, ...format } as unknown as C.DocumentProfile["format"],
    kind: {
      type: null,
      version: null,
      confidence: "none",
      signals: [],
      also: [],
      watching: "substance",
      why: "no_type_recognised",
    },
  };
};
/** What is said a document is whose reading was refused whole: what its bytes were told to be, where they were. It is
 *  kept under `OF_NO_BODY`, and read by `contentStanding`.
 *  UNWRITTEN: as above. */
export const profileRefused = (state: State, _why: StatedWhy, first: FirstFacts | null): C.DocumentProfile =>
  untold(state, first);

/** What the end of a reading keeps of its kind: the row to write, the digest to state of the document, and what is said of
 *  the reader's run in the log. */
export type KindRead = {
  readonly row: ContentRow;
  readonly digest: { readonly of: "text" | "dataset"; readonly digest: Sha256Hex } | null;
  readonly names: number;
  readonly bound: { readonly bound: C.TextLookBound; readonly limit: number } | null;
};
/** Judges the kind again over the whole body, runs the kind's reader over it, and lands what it names in batches of its
 *  own under the body's next run, each asking `mayLand` as every landing does. It alone writes `ofPart`: the body has
 *  text missing that is no picture's (`missingOf`, `others`), or is more than the reader takes. `null` where the claim or the use
 *  was lost, and the reading stops where it stands. It may be run again after a stop, and then comes to the same.
 *  `reading/` calls it once the last piece landed, as a step with tries of its own, before the transaction that ends
 *  the reading; `end` says that the step was spent, and gives the reader as failed without running it.
 *  UNWRITTEN: every kind has no reader. */
export const readKind = async (
  state: State,
  _ctx: CallContext,
  _held: Held,
  of: BodyOf,
  _end: boolean,
): Promise<KindRead | null> => {
  const profile = contentRow(state, of)?.profile ?? untold(state, null);
  const content = { type: null, why: "no_reader", ofPart: false, factsMachineRead: false } as const;
  return { row: { profile, content, run: 0, madeBy: null }, digest: null, names: 0, bound: null };
};
/** Keeps what `readKind` answered, in the transaction that ends the reading, once `judgeComplete` has judged it: the row,
 *  the digest stated to capture, the look at the level of meaning (`lookStands`), and the clearing owed of the names of
 *  the run before. UNWRITTEN: the row alone. */
export const kindEnded = (_state: State, tx: Transaction, _ctx: CallContext, of: BodyOf, read: KindRead): void =>
  putContent(tx, of, read.row);
/** Whether this copy's readers would judge or read a document otherwise than it was: made by earlier versions, or refused
 *  for want of a reader that is here now. */
export const readersNewer = (_state: State, _document: string): boolean => unwritten();

// ---- the contract's own ----

export const contentRead: typeof C.contentRead = unwritten;
export const kindsTold: typeof C.kindsTold = unwritten;
