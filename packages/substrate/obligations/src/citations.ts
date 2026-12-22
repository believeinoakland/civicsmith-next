// What an act newly cites, asked of the record before anything is written: whether each document is released for use, and
// whether it holds the passage. What is held already is never asked again, so a read of it answers whatever became of
// its document since.
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible, readPassage } from "@civicsmith/kernel-record";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { PassageUndetermined } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import type { ObligationsState } from "./state.ts";

/** The codes asking the record of a citation answers. */
export type CitationCode = "passage_unknown" | "document_not_in_use" | "passages_unreadable";

/** A passage's one key: its document and extent, whatever the order of their parts. */
export const passageKey = (passage: CitedPassage): string => canonicalJson(passage as unknown as JsonValue);

/** Asks the record of each passage once: refused where its document is not seen, not released for use or does not hold
 *  it, or where no passage can be judged at all; else those it could not place, each said to be undetermined. A
 *  document cited whole (a matter's) is asked only for its use. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function judgeCitations(
  state: ObligationsState,
  ctx: CallContext,
  passages: readonly CitedPassage[],
  document: string | null = null,
): Promise<Outcome<readonly PassageUndetermined[], CitationCode, OffendingItems>> {
  if (document !== null) {
    const held = heldAndVisible(state.record, ctx, document as Id<string>);
    if (held.ok && held.value.held === "bundle" && !held.value.inUse) return notInUse(document);
  }
  const undetermined: PassageUndetermined[] = [];
  for (const passage of new Map(passages.map((one) => [passageKey(one), one])).values()) {
    const read = await readPassage(
      state.record,
      ctx,
      { document: passage.document as unknown as Id<string>, extent: passage.extent as unknown as JsonValue },
      null,
    );
    if (!read.ok) return read.code === "document_not_in_use" ? notInUse(passage.document) : refuse(read.code);
    if (read.value.holds === false) return refuse("passage_unknown");
    if (read.value.holds === null)
      undetermined.push({ passage, within: "undetermined", level: "content", why: "reader_cannot_tell" });
  }
  return accept(undetermined);
}

const notInUse = (document: string) => refuse("document_not_in_use", { items: [document as Id<string>] });
