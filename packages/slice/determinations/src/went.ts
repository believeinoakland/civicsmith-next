// What is taken out here once a document is removed from the record for good: the address of each piece of it, which is a
// digest of what the document held and where, and by which somebody outside could test that the team held it.
import { sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import { isGone } from "./gone.ts";
import { runIn, type State } from "./state.ts";
import { CAUSE, COMPARISON_CONTENT, COMPARISON_WORDS, DETERMINATION, IN_COPY, JUDGED, STOOD } from "./tables.ts";
import { readAs, written } from "./values.ts";

type Row = ReturnType<State["rows"]>[number];
/** What stands in the place of an address that went. */
const NOWHERE = "";
/** The same value, with no address in a document that is gone. A piece is named alike wherever it stands: its document and
 *  its address. */
function without(isGoneNow: (document: string) => boolean, value: unknown): unknown {
  if (Array.isArray(value)) return value.map((one) => without(isGoneNow, one));
  if (typeof value !== "object" || value === null) return value;
  const { document, address } = value as { readonly document?: unknown; readonly address?: unknown };
  if (typeof document === "string" && typeof address === "string" && address !== NOWHERE && isGoneNow(document))
    return { ...value, address: NOWHERE };
  return Object.fromEntries(Object.entries(value).map(([key, one]) => [key, without(isGoneNow, one)]));
}
/** Whether a document is gone, each asked once. */
function goneNow(state: State): (document: string) => boolean {
  const known = new Map<string, boolean>();
  return (document) => {
    const is = known.get(document) ?? isGone(state, document);
    known.set(document, is);
    return is;
  };
}
/** What a column holds in the place of what it held, or `null` where nothing in it goes. */
function anew(isGoneNow: (document: string) => boolean, held: Row[string] | undefined): string | null {
  if (held === null || held === undefined) return null;
  const now = written(without(isGoneNow, readAs(held)));
  return now === written(readAs(held)) ? null : now;
}

/** Takes out of a determination the address of each piece whose document is gone. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:tnxf4b — The removal of cited material is never silent
export function takeAddresses(state: State, tx: Transaction, determination: string): void {
  const isGoneNow = goneNow(state);
  const own = state.row(
    sql`SELECT shown_by, cause_shown_by FROM ${DETERMINATION} WHERE determination = ${determination}`,
  );
  const shownBy = anew(isGoneNow, own?.shown_by);
  if (shownBy !== null)
    runIn(tx, sql`UPDATE ${DETERMINATION} SET shown_by = ${shownBy} WHERE determination = ${determination}`);
  const cause = anew(isGoneNow, own?.cause_shown_by);
  if (cause !== null)
    runIn(tx, sql`UPDATE ${DETERMINATION} SET cause_shown_by = ${cause} WHERE determination = ${determination}`);
  for (const row of state.rows(sql`SELECT n, shown_by FROM ${CAUSE} WHERE determination = ${determination}`)) {
    const now = anew(isGoneNow, row.shown_by);
    if (now !== null) runIn(tx, sql`UPDATE ${CAUSE} SET shown_by = ${now} WHERE n = ${row.n ?? null}`);
  }
  for (const row of state.rows(sql`SELECT place, rows FROM ${JUDGED} WHERE determination = ${determination}`)) {
    const now = anew(isGoneNow, row.rows);
    if (now !== null)
      runIn(
        tx,
        sql`UPDATE ${JUDGED} SET rows = ${now} WHERE determination = ${determination} AND place = ${row.place ?? null}`,
      );
  }
  takePieces(state, tx, determination);
}
/** The same of the pieces pinned for a record, and of how each stood in a newer copy: these say nothing once the document
 *  is gone, and go whole. A copy that is gone tells nothing any more either. */
function takePieces(state: State, tx: Transaction, about: string): void {
  const isGoneNow = goneNow(state);
  for (const row of state.rows(sql`SELECT DISTINCT name FROM ${STOOD} WHERE about = ${about} AND what = 'piece'`)) {
    const [document = ""] = readAs<readonly string[]>(row.name);
    if (isGoneNow(document))
      runIn(tx, sql`DELETE FROM ${STOOD} WHERE about = ${about} AND what = 'piece' AND name = ${row.name ?? null}`);
  }
  for (const row of state.rows(sql`SELECT DISTINCT document FROM ${IN_COPY} WHERE about = ${about}`))
    if (isGoneNow(String(row.document)))
      runIn(tx, sql`DELETE FROM ${IN_COPY} WHERE about = ${about} AND document = ${row.document ?? null}`);
}
/** Takes the same out of every comparison, held apart or drawn on, and why one was set aside, which may quote it. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function takeFromComparisons(state: State, tx: Transaction): void {
  const isGoneNow = goneNow(state);
  for (const table of [COMPARISON_WORDS, COMPARISON_CONTENT] satisfies readonly TableDeclaration[])
    for (const row of state.rows(sql`SELECT proposal, content FROM ${table}`)) {
      const now = anew(isGoneNow, row.content);
      if (now !== null)
        runIn(tx, sql`UPDATE ${table} SET content = ${now}, reason = NULL WHERE proposal = ${row.proposal ?? null}`);
    }
}
