// The readings members stated, read from their rows, each quotation held to what the document's reading has now.
import type { Extent } from "@civicsmith/found-passages";
import type { InformationId } from "@civicsmith/intake-capture";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Row } from "@civicsmith/kernel-store";
import type { ReadingContent, StatedReading, StatedReadingId } from "../contract.ts";
import { textAt } from "./cited.ts";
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

/** Whether a document's current reading has a text at a place still; `null` where nothing is read there now. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
export function stillThere(
  state: AcquisitionState,
  reading: ReadingRow | null,
  place: unknown,
  quotes: readonly string[],
): boolean | null {
  if (reading === null || reading.state === "refused") return null;
  const text = textAt(state, reading, place as Extent);
  return text === "" ? null : quotes.every((quote) => text.includes(quote));
}

const quotesOf = (holds: Exclude<HoldsKept, { of: "names" }>): readonly string[] =>
  holds.of === "table" ? holds.cells.map(({ text }) => text).filter((text) => text !== "") : [];

export function statedOf(state: AcquisitionState, _ctx: CallContext, row: Row): StatedReading {
  const document = String(row.document);
  const reading = currentReading(state, document);
  const kept = json<HoldsKept>(row.holds);
  const holds: StatedReading["holds"] =
    kept.of === "names"
      ? {
          of: "names",
          names: kept.names.map((name) => ({ ...name, still: stillThere(state, reading, name.place, [name.quote]) })),
        }
      : ({ ...kept, still: stillThere(state, reading, kept.place, quotesOf(kept)) } as StatedReading["holds"]);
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
