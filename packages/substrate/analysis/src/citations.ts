// What an act newly cites, asked of the record before anything is written: whether each document is released for use, and
// whether it holds the passage. What is held already is never asked again, so a read of it answers whatever became of
// its document since.
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible, readPassage } from "@civicsmith/kernel-record";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { PassageUndetermined } from "@civicsmith/substrate-obligations";
import { accept, refuse } from "./outcome.ts";
import type { AnalysisState } from "./state.ts";

/** The codes asking the record of a passage answers. */
export type CitationCode = "passage_unknown" | "document_not_in_use" | "passages_unreadable";

/** Asks the record of a passage: refused where its document is not seen, not released for use or does not hold it, or
 *  where no passage can be judged at all; else nothing, or that it is undetermined whether the document holds it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:8t6pj7 — An input bound to no source is testimony, at grade D
export async function judgePassage(
  state: AnalysisState,
  ctx: CallContext,
  passage: CitedPassage,
): Promise<Outcome<readonly PassageUndetermined[], CitationCode, OffendingItems>> {
  const read = await readPassage(
    state.record,
    ctx,
    { document: passage.document as unknown as Id<string>, extent: passage.extent as unknown as JsonValue },
    null,
  );
  if (!read.ok) return read.code === "document_not_in_use" ? notInUse([passage.document]) : refuse(read.code);
  if (read.value.holds === false) return refuse("passage_unknown");
  return accept(
    read.value.holds === null ? [{ passage, within: "undetermined", level: "content", why: "reader_cannot_tell" }] : [],
  );
}

/** The refusal of the documents given that are held and not released for use, naming them; `null` where none is. What
 *  is no document, a calculation or an event among the ids of a set, has no use to be released for. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function heldOutOfUse(state: AnalysisState, ctx: CallContext, documents: readonly string[]) {
  const waiting = documents.filter((document) => {
    const held = heldAndVisible(state.record, ctx, document as Id<string>);
    return held.ok && held.value.held === "bundle" && !held.value.inUse;
  });
  return waiting.length === 0 ? null : notInUse(waiting);
}

const notInUse = (documents: readonly string[]) =>
  refuse("document_not_in_use", { items: documents.slice(0, 50) as Id<string>[] });
