// What other packages fill after the start, each once, and how each is asked: read at every use and never kept, and
// one that is empty, or throws, answers what lets nothing through. Its owner's file gives the contract each.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import type { UseReader } from "@civicsmith/kernel-record";
import type { Actor, PackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export { gradeOf } from "./grade.ts";
export { newerDocuments } from "./held.ts";
export { rawFiles } from "./keep.ts";

// canon:pbcnpm — Grade B is the bytes as fetched, hashed at receipt, with locator and instant
// canon:gz47p3 — No surface displays the top capture grade for a direct capture
export const FETCHED_CEILING = "B";
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
export const RECEIVED_CEILING = "B";

/** The slots as the state holds them, empty at the start. */
export class Slots {
  named: C.NamedRequestReaders | null = null;
  runs: C.RunReader | null = null;
  contested: C.ContestedReader | null = null;
  watched: C.WatchedReader | null = null;
  paid: C.PaidReader | null = null;
  fileUse: UseReader | null = null;
  published: C.PublishedReader | null = null;
  readonly forgetters = new Map<PackageName, C.DocumentForgetter>();
  readonly resting = new Map<PackageName, C.RestingReader>();
}
type One = Exclude<keyof Slots, "forgetters" | "resting">;
const fill = <K extends One, T extends string>(
  handle: C.Capturing,
  slot: K,
  reader: NonNullable<Slots[K]>,
  taken: T,
): Outcome<true, T> => {
  const slots: Slots = State.of(handle).slots;
  if (slots[slot] !== null) return refuse(taken);
  slots[slot] = reader as Slots[K];
  return accept(true);
};

export const registerNamedRequests: typeof C.registerNamedRequests = (handle, readers) =>
  fill(handle, "named", readers, "named_requests_registered");
export const registerRunReader: typeof C.registerRunReader = (handle, reader) =>
  fill(handle, "runs", reader, "run_reader_registered");
export const registerContested: typeof C.registerContested = (handle, reader) =>
  fill(handle, "contested", reader, "contested_reader_registered");
export const registerWatchedReader: typeof C.registerWatchedReader = (handle, reader) =>
  fill(handle, "watched", reader, "watched_reader_registered");
export const registerPaidReader: typeof C.registerPaidReader = (handle, reader) =>
  fill(handle, "paid", reader, "paid_reader_registered");
export const registerFileUse: typeof C.registerFileUse = (handle, reader) =>
  fill(handle, "fileUse", reader, "use_reader_registered");
export const registerPublishedReader: typeof C.registerPublishedReader = (handle, reader) =>
  fill(handle, "published", reader, "published_reader_registered");

export const registerDocumentForgetter: typeof C.registerDocumentForgetter = (handle, owner, forget) => {
  const { given, slots } = State.of(handle);
  if (!given.forgetters.includes(owner)) return refuse("document_forgetter_unexpected");
  if (slots.forgetters.has(owner)) return refuse("document_forgetter_registered");
  slots.forgetters.set(owner, forget);
  return accept(true);
};
export const registerRestingReader: typeof C.registerRestingReader = (handle, owner, reader) => {
  const { given, slots } = State.of(handle);
  if (!given.resting.includes(owner)) return refuse("resting_reader_unexpected");
  if (slots.resting.has(owner)) return refuse("resting_reader_registered");
  slots.resting.set(owner, reader);
  return accept(true);
};

// ---- asking each ----

const asked = <T>(ask: () => T, otherwise: T): T => {
  try {
    return ask();
  } catch {
    return otherwise;
  }
};
/** Whether a document is contested; `null` where it can't be told, which holds it back as one that is. */
export const contestedOf = (state: State, ctx: CallContext, document: Id<string>): boolean | null =>
  asked(() => state.slots.contested?.(ctx, document) ?? null, null);
/** Whether an address was watched all that time with no change; `null` where it can't be told. */
export const watchedOf = (state: State, address: string, from: Instant, to: Instant): boolean | null =>
  asked(() => state.slots.watched?.(address, from, to) ?? null, null);
/** Whether an arrival was marked a paid result: `null` where it can't be told, and `undefined` while nobody keeps marks,
 *  when only what came signed in is lowered. */
export function paidOf(
  state: State,
  document: Id<string>,
  arrival: { readonly by: Actor; readonly at: Instant },
): boolean | null | undefined {
  const reader = state.slots.paid;
  return reader === null ? undefined : asked(() => reader(document, arrival), null);
}
/** The member a run works for, where the call may see the run; `null` withholds it. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const runMember = (state: State, ctx: CallContext, run: RunId): Actor | null =>
  asked(() => state.slots.runs?.(ctx, run)?.member ?? null, null);
