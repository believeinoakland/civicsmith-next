// Members' words on whether text of a standard that is sold stands in a document, where Civicsmith can't tell. Which
// standards the team holds, and so whether a word still answers, is judged by whoever asks: nothing here knows of norms.
import type { DocumentNotInUse, DocumentUnknown, NothingCaptured } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { add, RenditionsState } from "./state.ts";
import { SOLD_TEXT_WORD } from "./tables.ts";
import { inUse, seenNow } from "./viewer.ts";

/** The word that stands on a document whose file is this one, `null` for none. */
function wordOn(state: RenditionsState, document: string, capture: string | null): C.SoldTextWord | null {
  const row = state.row(
    sql`SELECT capture, says, by_member, at FROM ${SOLD_TEXT_WORD} WHERE document = ${document} ORDER BY write_order DESC LIMIT 1`,
  );
  if (row === null) return null;
  return {
    says: String(row.says) as C.SoldText,
    by: String(row.by_member) as Actor,
    at: String(row.at) as Instant,
    ofThisFile: String(row.capture) === capture,
  };
}
const saidOf = (state: RenditionsState, document: Id<string>, capture: C.SoldTextSaid["capture"]): C.SoldTextSaid => ({
  document,
  capture,
  word: wordOn(state, document, capture),
});

export function soldTextSaid(
  state: RenditionsState,
  ctx: CallContext,
  { document }: { readonly document: string },
): Outcome<C.SoldTextSaid, DocumentUnknown> {
  const seen = seenNow(state, ctx, document);
  return seen === null ? refuse("document_unknown") : accept(saidOf(state, seen.document, seen.capture));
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
  return accept(saidOf(state, seen.document, seen.capture));
}

export const soldTextWords: typeof C.soldTextWords = (renditions, ctx, documents) => {
  const state = RenditionsState.of(renditions);
  return documents.map((document) => {
    const seen = seenNow(state, ctx, document);
    return seen === null ? null : wordOn(state, seen.document, seen.capture);
  });
};
