// The local days a document's captures were retrieved, read from `kernel/provenance`'s receipts of the files of the
// document's live version under the call's sight, in the zone the profiles state (UTC where they state none).
import { localDay } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { readBundle } from "@civicsmith/kernel-record";
import type { NormsState } from "./state.ts";

/** The earliest and latest local days of the document's receipts, or `null` where it has none the call may see (a
 *  member's upload with no receipt, or a capture not registered). */
// canon:p49erd — A known-through date is no later than its source's latest retrieval day, except a member's upload, answered as stated
// canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
export function retrievalDays(
  state: NormsState,
  ctx: CallContext,
  document: string,
): { readonly earliest: string; readonly latest: string } | null {
  const view = readBundle(state.record, ctx, document as Id<string>);
  if (!view.ok) return null;
  const zone = state.zone() ?? "UTC";
  const days: string[] = [];
  for (const file of view.value.files)
    for (const receipt of receiptsOf(state.given.provenance, ctx, file.sha256)) {
      if (receipt.document !== document) continue;
      const day = localDay(String(receipt.at).replace(/\.\d+Z$/, "Z"), zone);
      if (typeof day === "string") days.push(day);
    }
  if (days.length === 0) return null;
  days.sort();
  return { earliest: days[0] as string, latest: days[days.length - 1] as string };
}
