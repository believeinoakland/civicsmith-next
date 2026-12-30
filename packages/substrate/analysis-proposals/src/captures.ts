// What a proposal newly cites, asked of the record before anything is written: whether each document is released for
// use. What is held already is never asked again, so a read of it answers whatever became of its document since.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { accept, refuse } from "./outcome.ts";
import type { ProposalsState } from "./state.ts";

/** Judges what an act is to write, and judges it again where a file of a document that it rests on gave way meanwhile:
 *  the same place may hold other words since, and what is written then would count as read in the copy. The act writes
 *  in the same turn, dated by `nowOf` the same documents. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export async function asFilesStand<T>(
  state: ProposalsState,
  judge: () => Promise<T>,
  documents: (judged: T) => readonly string[],
): Promise<T> {
  const began = state.nowMs();
  // One that gave way in the very millisecond may have done so before or since, so the first is judged again.
  for (let known = 0; ; ) {
    const judged = await judge();
    const now = state.gaveWay(documents(judged), began).length;
    if (now === known) return judged;
    known = now;
  }
}

/** The document of a capture, whose bytes are not asked for: refused where the document is not released for use; and
 *  `capture_unknown` where the capture is not held or not seen, or its reader refuses it otherwise. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export async function documentOf(
  state: ProposalsState,
  ctx: CallContext,
  capture: string,
): Promise<Outcome<string, "capture_unknown" | "document_not_in_use", OffendingItems>> {
  const read = await state.captures(ctx, capture as Sha256Hex, 0);
  if (read.ok) return heldOutOfUse(state, ctx, read.value.document) ?? accept(read.value.document);
  return read.code === "document_not_in_use"
    ? notInUse(state, ctx, read.items ?? [])
    : refuse<"capture_unknown", OffendingItems>("capture_unknown");
}

/** The refusal of a document that is held and not released for use, naming it; `null` where it is released. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function heldOutOfUse(state: ProposalsState, ctx: CallContext, document: string) {
  const held = heldAndVisible(state.record, ctx, document as Id<string>);
  const isWaiting = held.ok && held.value.held === "bundle" && !held.value.inUse;
  return isWaiting ? notInUse(state, ctx, [document as Id<string>]) : null;
}

/** The refusal of documents not in use, with why where it is one alone: of several, no reason would say whose it is. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
function notInUse(state: ProposalsState, ctx: CallContext, documents: readonly Id<string>[]) {
  const [first, ...more] = documents;
  const held = first === undefined || more.length > 0 ? null : heldAndVisible(state.record, ctx, first);
  const heldFor = held?.ok && held.value.held === "bundle" ? held.value.heldFor : null;
  const items = documents.slice(0, 50);
  return refuse<"document_not_in_use", OffendingItems>("document_not_in_use", {
    items,
    ...(heldFor === null ? {} : { heldFor }),
  });
}
