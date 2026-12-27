// What an act newly cites, asked of the record before anything is written: whether each document is released for use, and
// whether it holds the passage. What is held already is never asked again, so a read of it answers whatever became of
// its document since.
import type { Id, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { CaptureRead } from "@civicsmith/substrate-datasets";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { PassageUndetermined } from "@civicsmith/substrate-obligations";
import { accept, refuse } from "./outcome.ts";
import { CODES_OF, over, passedOn } from "./refusals.ts";
import type { AnalysisState } from "./state.ts";

/** The codes asking the record of a passage answers. */
export type CitationCode = "passage_unknown" | "document_not_in_use" | "passages_unreadable";

/** Asks the record of a passage: refused where its document is not seen; where nothing in it can be cited now, saying
 *  why; where it does not hold the passage, saying what the passage is outside; or where no passage can be judged at
 *  all. Else nothing, or that it is undetermined whether the document holds it, at which level and why. It is judged by
 *  the file that stands as it is answered. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:8t6pj7 — An input bound to no source is testimony, at grade D
export const judgePassage = (state: AnalysisState, ctx: CallContext, passage: CitedPassage) =>
  asFilesStand(
    state,
    () => judgedNow(state, ctx, passage),
    () => [passage.document],
  );

/** Judges a passage by the document's file as it stands when it is asked. */
async function judgedNow(
  state: AnalysisState,
  ctx: CallContext,
  passage: CitedPassage,
): Promise<Outcome<readonly PassageUndetermined[], CitationCode, OffendingItems>> {
  const document = passage.document as Id<string>;
  const read = await readPassage(state.record, ctx, { document, extent: passage.extent as unknown as JsonValue }, null);
  if (!read.ok)
    return read.code === "document_not_in_use" ? heldOut([document], read.heldFor ?? null) : refuse(read.code);
  const { bounds } = read.value;
  if (!bounds.ok) return refuse("passage_unknown", { items: [document], outside: bounds });
  if (bounds.within === "inside") return accept([]);
  return accept([{ passage, within: bounds.within, level: bounds.level, why: bounds.why }]);
}

/** Judges what an act is to write, and judges it again where a file of a document that it rests on gave way meanwhile:
 *  the same place may hold other words since, and what is written then would count as read in the copy. The act writes
 *  in the same turn, dated by `nowOf` the same documents. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export async function asFilesStand<T>(
  state: AnalysisState,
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

/** Reads a capture for an act that newly cites it, at most the bytes given (0 for none, to ask only whether it may be
 *  cited): refused where it is not held or not seen; where its document is not released for use; or, by the code given,
 *  where it is over the bound, naming its size and the bound. Any other refusal of the reader carries its code. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export async function readCapture<Over extends string>(
  state: AnalysisState,
  ctx: CallContext,
  capture: string,
  bound: number,
  code: Over,
): Promise<Outcome<CaptureRead, "capture_unknown" | "document_not_in_use" | Over | "port_refused", OffendingItems>> {
  const read = await state.captures(ctx, capture as Sha256Hex, bound);
  if (read.ok) return heldOutOfUse(state, ctx, [read.value.document]) ?? read;
  if (read.code === "capture_unknown") return refuse("capture_unknown");
  if (read.code === "document_not_in_use") return notInUse(state, ctx, read.items ?? []);
  if (read.code === "capture_over") return over(code, read.size ?? null, bound);
  return passedOn("port_refused", read.code, CODES_OF.captures);
}

/** The refusal of the documents given that are held and not released for use, naming them; `null` where none is. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function heldOutOfUse(state: AnalysisState, ctx: CallContext, documents: readonly string[]) {
  const waiting = [...new Set(documents)].filter((document) => {
    const held = heldAndVisible(state.record, ctx, document as Id<string>);
    return held.ok && held.value.held === "bundle" && !held.value.inUse;
  });
  return waiting.length === 0 ? null : notInUse(state, ctx, waiting);
}

/** The refusal of documents not in use, with why where it is one alone: of several, no reason would say whose it is. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
function notInUse(state: AnalysisState, ctx: CallContext, documents: readonly string[]) {
  const [first, ...more] = documents as readonly Id<string>[];
  const held = first === undefined || more.length > 0 ? null : heldAndVisible(state.record, ctx, first);
  const why = held?.ok && held.value.held === "bundle" ? held.value.heldFor : null;
  return heldOut(documents.slice(0, 50) as Id<string>[], why);
}

const heldOut = (items: readonly Id<string>[], heldFor: string | null) =>
  refuse("document_not_in_use", { items, ...(heldFor === null ? {} : { heldFor }) });
