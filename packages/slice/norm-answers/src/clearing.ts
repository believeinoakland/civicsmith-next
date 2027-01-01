// Clearing what of a document gone for good is held here: the pieces laid and left out, the amounts of which a member said
// what they are, who handed it over, and the digest of its file. It follows the document's removal, and so goes the way that
// went: while a litigation hold stands, a locked copy stays where one stayed of the document. The consumer does it in its
// round, before it notes how things stand; an act, which waits for no hold, leaves it to that.
import { wholeExpunging } from "@civicsmith/kernel-record";
import { askHoldOf, sql } from "@civicsmith/kernel-store";
import { isGone } from "./counts.ts";
import type { Pair } from "./spelling.ts";
import { rowsOf } from "./standing.ts";
import { idOf, runIn, type State } from "./state.ts";
import { FOUND, HANDED, LAID_PIECE, LEFT_OUT_PIECE, SUM, WORDS } from "./tables.ts";
import { accept } from "./values.ts";

/** What is held for an act and a norm of documents that are gone for good, and is to be cleared. */
function leftOf(state: State, pair: Pair) {
  const { laid, leftOut, sums, handed } = rowsOf(state, pair);
  const isIn = (table: typeof LAID_PIECE, column: "laid" | "act", of: number | string, document: string) =>
    state.row(
      column === "laid"
        ? sql`SELECT 1 AS one FROM ${table} WHERE laid = ${of} AND document = ${document} LIMIT 1`
        : sql`SELECT 1 AS one FROM ${table} WHERE act = ${of} AND document = ${document} LIMIT 1`,
    ) !== null;
  const pieces = laid.flatMap(({ laid: of, slots }) =>
    slots.filter(({ document }) => isIn(LAID_PIECE, "laid", of, document)).map(({ document }) => ({ of, document })),
  );
  const outs = leftOut.flatMap(({ act }) =>
    state
      .rows(sql`SELECT DISTINCT document FROM ${LEFT_OUT_PIECE} WHERE act = ${act}`)
      .map((row) => ({ act, document: String(row.document) })),
  );
  const amounts = sums.filter(({ sum }) => sum !== "");
  const papers = handed.filter(({ digest }) => digest !== null);
  const documents = [...new Set([...pieces, ...outs, ...amounts, ...papers].map(({ document }) => document))];
  return documents
    .filter((document) => isGone(state, document))
    .map((document) => {
      const its = (one: { readonly document: string }): boolean => one.document === document;
      return { document, pieces: pieces.filter(its), outs: outs.filter(its), papers: papers.filter(its) };
    });
}

// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export async function clearGone(state: State, pair: Pair): Promise<void> {
  for (const { document, pieces, outs, papers } of leftOf(state, pair)) {
    const follows = idOf(document);
    const act = wholeExpunging(state.given.record, follows);
    const asking = { over: { form: "whole" }, follows, ...(act !== null && { ground: act.ground.ground }) } as const;
    await askHoldOf(state.given.store, asking, () =>
      state.transact(null, (tx) => {
        for (const { of } of pieces)
          runIn(tx, sql`DELETE FROM ${LAID_PIECE} WHERE laid = ${of} AND document = ${document}`);
        for (const { act: of } of outs)
          runIn(tx, sql`DELETE FROM ${LEFT_OUT_PIECE} WHERE act = ${of} AND document = ${document}`);
        runIn(tx, sql`DELETE FROM ${FOUND} WHERE document = ${document}`);
        runIn(tx, sql`UPDATE ${SUM} SET sum = '' WHERE document = ${document} AND sum <> ''`);
        for (const { act: of } of papers) {
          runIn(tx, sql`UPDATE ${HANDED} SET digest = NULL WHERE act = ${of}`);
          runIn(tx, sql`DELETE FROM ${WORDS} WHERE act = ${of}`);
        }
        return accept(true);
      }),
    );
  }
}
