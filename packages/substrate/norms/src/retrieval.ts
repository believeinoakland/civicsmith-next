// When a document's captures were retrieved, read from `kernel/provenance`'s receipts of the files of the document's
// live version under the call's sight, as local days in the zone the profiles state. Where they state none, a day is
// told only as far as it is the same in every zone.
import { localDay } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { readBundle } from "@civicsmith/kernel-record";
import { addDays } from "./shapes.ts";
import type { NormsState } from "./state.ts";

/** The zones furthest behind and ahead of UTC. */
const FURTHEST = ["Etc/GMT+12", "Etc/GMT-14"] as const;

/** The first and the last local day an instant may fall on: one, where the profiles state a zone. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function localDays(state: NormsState, instant: number): { readonly first: string; readonly last: string } {
  const zone = state.zone();
  const at = `${new Date(instant).toISOString().slice(0, 19)}Z`;
  const [first, last] = (zone === null ? FURTHEST : [zone, zone]).map((one) => localDay(at, one));
  if (typeof first !== "string" || typeof last !== "string")
    throw new TypeError("norms: a receipt's instant or the profiles' zone was refused");
  return { first, last };
}

/** The instants the document's bytes were retrieved, oldest first: none where it has no receipt the call may see (a
 *  member's upload with no receipt, or a capture not registered). */
function retrievals(state: NormsState, ctx: CallContext, document: string): readonly number[] {
  const view = readBundle(state.record, ctx, document as Id<string>);
  if (!view.ok) return [];
  return view.value.files
    .flatMap((file) => receiptsOf(state.given.provenance, ctx, file.sha256))
    .filter((receipt) => receipt.document === document)
    .map((receipt) => Date.parse(receipt.at))
    .sort((a, b) => a - b);
}

/** The latest day known not to be later than the local day of the document's last retrieval, or `null` where it has no
 *  receipt. */
// canon:p49erd — A known-through date is no later than its source's latest retrieval day, except a member's upload, answered as stated
export function lastRetrievalDay(state: NormsState, ctx: CallContext, document: string): string | null {
  const last = retrievals(state, ctx, document).at(-1);
  return last === undefined ? null : localDays(state, last).first;
}

/** The band of days between two captures' retrievals: after the last of the earlier's that came before the later's, and
 *  by the later's. The receipts say which came first, whichever is given first; where one has none, the order given
 *  does; and where they don't tell the two apart, both are `null`. */
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
export function retrievalsBetween(
  state: NormsState,
  ctx: CallContext,
  earlier: string,
  later: string,
): { readonly after: string | null; readonly through: string | null } {
  const [given, next] = [retrievals(state, ctx, earlier), retrievals(state, ctx, later)];
  const pair = (from: readonly number[], to: readonly number[]) => {
    const through = to.find((one) => from[0] !== undefined && one > from[0]);
    return through === undefined ? null : { after: from.findLast((one) => one < through), through };
  };
  const band =
    given.length === 0 || next.length === 0
      ? { after: given.at(-1), through: next[0] }
      : (pair(given, next) ?? pair(next, given));
  const through = band?.through === undefined ? null : localDays(state, band.through).last;
  const after = band?.after === undefined ? null : localDays(state, band.after).first;
  // Of two retrieved on one day, that day is the one the version started on.
  return { after: after !== null && after === through ? addDays(after, -1) : after, through };
}
