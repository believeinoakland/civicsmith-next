// What an act newly cites, asked of the record before anything is written: whether each document is released for use. What
// is held already is never asked again, so a read of it answers whatever became of its document since.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { CaptureRead } from "../contract.ts";
import { refuse } from "./outcome.ts";
import { CODES_OF, over, passedOn } from "./refusals.ts";
import type { DatasetsState } from "./state.ts";

/** Reads a capture for an act that newly cites it, at most the bytes given: refused where it is not held or
 *  not seen; where its document is not released for use; or where it is over the bound, naming its size and the bound.
 *  Any other refusal of the reader carries its code. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export async function readCapture(
  state: DatasetsState,
  ctx: CallContext,
  capture: string,
  bound: number,
): Promise<
  Outcome<CaptureRead, "capture_unknown" | "document_not_in_use" | "table_over" | "port_refused", OffendingItems>
> {
  const read = await state.captures(ctx, capture as Sha256Hex, bound);
  if (read.ok) return heldOutOfUse(state, ctx, [read.value.document]) ?? read;
  if (read.code === "capture_unknown") return refuse("capture_unknown");
  if (read.code === "document_not_in_use") return notInUse(state, ctx, read.items ?? []);
  if (read.code === "capture_over") return over("table_over", read.size ?? null, bound);
  return passedOn("port_refused", read.code, CODES_OF.captures);
}

/** Whether the record holds a bundle of that id and the call may see it: a row (an entity, an event) is no
 *  document. */
export function isBundle(state: DatasetsState, ctx: CallContext, id: string): boolean {
  const held = heldAndVisible(state.record, ctx, id as Id<string>);
  return held.ok && held.value.held === "bundle";
}

/** The refusal of the documents given that are held and not released for use, naming them; `null` where none is. What
 *  is no document, a calculation or an event among the ids of a set, has no use to be released for. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function heldOutOfUse(state: DatasetsState, ctx: CallContext, documents: readonly string[]) {
  const waiting = [...new Set(documents)].filter((document) => {
    const held = heldAndVisible(state.record, ctx, document as Id<string>);
    return held.ok && held.value.held === "bundle" && !held.value.inUse;
  });
  return waiting.length === 0 ? null : notInUse(state, ctx, waiting);
}

/** The refusal of documents not in use, with why where it is one alone: of several, no reason would say whose it is. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
function notInUse(state: DatasetsState, ctx: CallContext, documents: readonly string[]) {
  const [first, ...more] = documents as readonly Id<string>[];
  const held = first === undefined || more.length > 0 ? null : heldAndVisible(state.record, ctx, first);
  const why = held?.ok && held.value.held === "bundle" ? held.value.heldFor : null;
  return heldOut(documents.slice(0, 50) as Id<string>[], why);
}

const heldOut = (items: readonly Id<string>[], heldFor: string | null) =>
  refuse("document_not_in_use", { items, ...(heldFor === null ? {} : { heldFor }) });
