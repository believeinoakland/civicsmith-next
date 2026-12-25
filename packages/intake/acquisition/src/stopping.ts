// Work that ends in another way than by its reading's end: what was tried of it is given to the log, and whoever asked
// is told.
import { heldDocuments } from "@civicsmith/intake-review";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { logReading } from "./log.ts";
import type { PicturesWanted } from "./pictures.ts";
import type { State } from "./state.ts";
import { tellStopped } from "./telling.ts";
import { dropWork, type Work, workOn } from "./work.ts";

/** Gives the log the attempt that a document's work was at, where a run had begun one. */
// canon:arfq6z — What each level's looks record
export function logStopped(state: State, tx: Transaction, ctx: CallContext, work: Work): void {
  const { document, isTried, wants, what } = work;
  const [held] = heldDocuments(state.given.reviewing, ctx, [document]);
  if (!isTried || held === undefined || held === null || held.capture === null) return;
  const { gave = null, spent = false } = what === "pictures" ? (wants as unknown as PicturesWanted) : {};
  logReading(state, tx, ctx, document, held.capture, { spent, took: false, pictures: gave });
}
/** Ends a document's work short, whatever it is. */
export function stopWork(state: State, tx: Transaction, ctx: CallContext, document: Id<string>): void {
  const work = workOn(state, document);
  if (work === null) return;
  logStopped(state, tx, ctx, work);
  tellStopped(state, tx, ctx, work);
  dropWork(tx, document);
}
