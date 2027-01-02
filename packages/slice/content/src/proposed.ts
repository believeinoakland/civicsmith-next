// The pieces that are a run's proposal so far: which runs marked them, kept until a member uses one, and whom they are
// told to.
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type FreeWords, freeWordsOf, type MadeBy, proposalsTold } from "@civicsmith/kernel-work";
import type { Piece } from "./pieces.ts";
import { type ContentState, runIn } from "./state.ts";
import { PIECE, PROPOSED } from "./tables.ts";

/** Each text that `proposeCitable` takes is held to the document it names. */
export const CITABLE_FREE_WORDS: FreeWords = freeWordsOf<{
  readonly document: string;
  readonly place: JsonValue;
  readonly quote: string | null;
}>({ document: null, place: null, quote: null });

type Named = Pick<Piece, "document" | "address">;
type Placed = Pick<Piece, "document" | "canon">;

/** Whether a piece is no more than what runs proposed: the assistant made it, and no member has used it since. */
export const isProposed = (state: ContentState, { document, address }: Named): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${PROPOSED} WHERE document = ${document} AND address = ${address} LIMIT 1`) !==
  null;

/** Keeps that the run of a call proposed a piece, by when it first did. */
export function keepProposed(state: ContentState, tx: Transaction, { document, address }: Named, ctx: CallContext) {
  const run = ctx.run?.id ?? ctx.caller;
  runIn(
    tx,
    sql`INSERT OR IGNORE INTO ${PROPOSED} (document, address, run, at) VALUES (${document}, ${address}, ${run}, ${state.instant()})`,
  );
}

/** Whether any piece of a place is no more than that, one of an earlier reading too. */
export const isPlaceProposed = (state: ContentState, { document, canon }: Placed): boolean =>
  state.row(
    sql`SELECT 1 AS held FROM ${PROPOSED} o JOIN ${PIECE} p ON p.document = o.document AND p.address = o.address WHERE o.document = ${document} AND p.canon = ${canon} LIMIT 1`,
  ) !== null;

/** Has a place's pieces be the team's, as a member uses one: what runs proposed them is kept no more. Those of an earlier
 *  reading too, since whoever cites one by its address asks for its place as it reads now, and cites it all the same. */
export function takeUp(tx: Transaction, { document, canon }: Placed): void {
  runIn(
    tx,
    sql`DELETE FROM ${PROPOSED} WHERE document = ${document} AND address IN (SELECT address FROM ${PIECE} WHERE document = ${document} AND canon = ${canon})`,
  );
}

/** What tells for one answer to a call whether it is told of a piece: of any but one that runs alone proposed, and of
 *  such a one where it may be told that one of them did. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function telling(
  state: ContentState,
  ctx: CallContext,
): (piece: Pick<Piece, "document" | "address" | "madeBy">) => boolean {
  const tells = proposalsTold(state.given.work, ctx, CITABLE_FREE_WORDS);
  const proposed = new Map<string, ReadonlyMap<string, readonly MadeBy[]>>();
  const proposedIn = (document: string): ReadonlyMap<string, readonly MadeBy[]> => {
    const known = proposed.get(document);
    if (known !== undefined) return known;
    const found = new Map<string, MadeBy[]>();
    for (const row of state.rows(sql`SELECT address, run, at FROM ${PROPOSED} WHERE document = ${document}`)) {
      const made = found.get(String(row.address)) ?? [];
      found.set(String(row.address), made);
      made.push({ by: String(row.run), machine: true, at: String(row.at) as Instant });
    }
    proposed.set(document, found);
    return found;
  };
  return ({ document, address, madeBy }) => {
    const by = madeBy === "assistant" ? proposedIn(document).get(address) : undefined;
    return by === undefined || by.some((made) => tells(made, { proposal: address as string }) !== null);
  };
}
