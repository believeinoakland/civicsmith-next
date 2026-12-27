// Members' words on whether text of a standard that is sold stands in a document, where Civicsmith can't tell. Which
// standards the team holds, and so whether a word still answers, is judged by whoever asks: nothing here knows of norms.
import type { DocumentNotInUse, DocumentUnknown, NothingCaptured } from "@civicsmith/intake-capture";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { add, RenditionsState } from "./state.ts";
import { SOLD_TEXT_WORD } from "./tables.ts";
import { inUse, type Seen, seenNow } from "./viewer.ts";

/** The word that stands on a document whose file is this one, `null` for none: the newest on that file, whichever
 *  document it was given on, of those the call may see; and where nobody looked at that file, the last on another that
 *  the document had. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function wordOn(state: RenditionsState, ctx: CallContext, document: string, capture: string | null) {
  const rows = state.rows(
    sql`SELECT document, capture, says, by_member, at FROM ${SOLD_TEXT_WORD} WHERE document = ${document} OR capture = ${capture} ORDER BY write_order DESC`,
  );
  const row =
    rows.find(
      (one) =>
        one.capture === capture && (one.document === document || seenNow(state, ctx, String(one.document)) !== null),
    ) ?? rows.find((one) => one.document === document);
  if (row === undefined) return null;
  return {
    says: String(row.says) as C.SoldText,
    by: String(row.by_member) as Actor,
    at: String(row.at) as Instant,
    ofThisFile: String(row.capture) === capture,
  } satisfies C.SoldTextWord;
}
const saidOf = (state: RenditionsState, ctx: CallContext, { document, capture }: Seen): C.SoldTextSaid => ({
  document,
  capture,
  word: wordOn(state, ctx, document, capture),
});

export function soldTextSaid(
  state: RenditionsState,
  ctx: CallContext,
  { document }: { readonly document: string },
): Outcome<C.SoldTextSaid, DocumentUnknown> {
  const seen = seenNow(state, ctx, document);
  return seen === null ? refuse("document_unknown") : accept(saidOf(state, ctx, seen));
}

// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
export function saySoldText(
  state: RenditionsState,
  ctx: CallContext,
  { document, capture, says }: { readonly document: string; readonly capture: string; readonly says: C.SoldText },
): Outcome<C.SoldTextSaid, DocumentUnknown | NothingCaptured | DocumentNotInUse | C.FileReplaced> {
  const usable = inUse(state, ctx, document);
  if (!usable.ok) return usable;
  const { value: seen } = usable;
  if (seen.capture !== capture) return refuse("file_replaced");
  state.write(ctx.caller, (tx) =>
    add(tx, SOLD_TEXT_WORD, {
      word: state.drawn("word"),
      document: seen.document,
      capture,
      says,
      by_member: ctx.caller,
      at: state.instant(),
    }),
  );
  return accept(saidOf(state, ctx, seen));
}

export const soldTextWords: typeof C.soldTextWords = (renditions, ctx, documents) => {
  const state = RenditionsState.of(renditions);
  return documents.map((document) => {
    const seen = seenNow(state, ctx, document);
    return seen === null ? null : wordOn(state, ctx, seen.document, seen.capture);
  });
};
