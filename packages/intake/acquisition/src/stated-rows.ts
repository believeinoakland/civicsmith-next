// The readings members stated, read from their rows, each quotation held to what the document's reading has now.
import type { Extent } from "@civicsmith/found-passages";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Row } from "@civicsmith/kernel-store";
import type { ReadingContent, StatedReading, StatedReadingId } from "../contract.ts";
import { quotesAt, wordsAt } from "./cited.ts";
import { currentReading, type ReadingRow } from "./rows.ts";
import type { AcquisitionState } from "./state.ts";
import { json, jsonOrNull, textOrNull } from "./values.ts";

/** What a stated reading holds, as it was held: what stands behind each thing is worked out once, as it is stated. */
export type HoldsKept =
  | {
      readonly of: "names";
      readonly names: readonly Omit<Extract<StatedReading["holds"], { of: "names" }>["names"][number], "still">[];
    }
  | (Exclude<ReadingContent, { of: "names" }> & {
      readonly stands: Extract<StatedReading["holds"], { of: "cleaned" }>["stands"];
    });

/** Whether a document's current reading has each of some quotations at its place still; `null` for one where nothing is
 *  read there now. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
const namesStill = (
  state: AcquisitionState,
  reading: ReadingRow | null,
  names: readonly { readonly place: unknown; readonly quote: string }[],
): readonly (boolean | null)[] =>
  reading === null || reading.state === "refused"
    ? names.map(() => null)
    : quotesAt(
        state,
        reading,
        names.map(({ place, quote }) => ({ place: place as Extent, quote })),
      ).map((there) => (there === null ? null : there !== false));

/** The same of all the words of one table or text at its one place. */
function wordsStill(
  state: AcquisitionState,
  reading: ReadingRow | null,
  place: unknown,
  words: readonly string[],
): boolean | null {
  if (reading === null || reading.state === "refused") return null;
  const found = wordsAt(state, reading, place as Extent, words);
  return found === null ? null : words.every((one) => found.has(one));
}

const quotesOf = (holds: Exclude<HoldsKept, { of: "names" }>): readonly string[] =>
  holds.of === "table" ? holds.cells.map(({ text }) => text).filter((text) => text !== "") : [];

export function statedOf(state: AcquisitionState, _ctx: CallContext, row: Row): StatedReading {
  const document = String(row.document);
  const reading = currentReading(state, document);
  const kept = json<HoldsKept>(row.holds);
  const still = kept.of === "names" ? namesStill(state, reading, kept.names) : [];
  const holds: StatedReading["holds"] =
    kept.of === "names"
      ? { of: "names", names: kept.names.map((name, n) => ({ ...name, still: still[n] ?? null })) }
      : ({ ...kept, still: wordsStill(state, reading, kept.place, quotesOf(kept)) } as StatedReading["holds"]);
  return {
    stated: String(row.stated) as StatedReadingId,
    document: document as InformationId,
    by: String(row.member) as Actor,
    at: String(row.at) as Instant,
    holds,
    from: jsonOrNull(row.taken_from),
    justification: textOrNull(row.justification),
    withdrawn:
      row.withdrawn_at === null
        ? null
        : { at: String(row.withdrawn_at) as Instant, reason: String(row.withdrawn_reason) },
  };
}
