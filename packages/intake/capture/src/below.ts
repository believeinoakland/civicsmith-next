// What others have of a document: what was cut or made from it is told what it becomes as it changes, so that a purge of
// it, which nothing here is told of, leaves them that.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type ArrivalRow, arrivalOf, cutFromCopy, isOwnCopy, type Way } from "./arrivals.ts";
import { gradeHeld, settled, waysOf, waysOfArrival } from "./grade.ts";
import { isPublic } from "./holding.ts";
import type { Came } from "./observed.ts";
import { nextOf, putChanged, putDue, runIn, type State } from "./state.ts";
import { ABOVE, ARRIVAL, COURSE } from "./tables.ts";

/** The arrivals of what was cut or made from a document. */
const madeOf = (state: State, document: string): readonly ArrivalRow[] =>
  state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE from_document = ${document}`).map(arrivalOf);
/** The arrivals of all that was cut or made from a document, at any depth: by every way, or as files of an archive. */
function madeBelow(state: State, document: string, areFiles: boolean): readonly ArrivalRow[] {
  const found = new Map<string, ArrivalRow>();
  const looked = new Set([document]);
  for (const at of looked)
    for (const one of madeOf(state, at)) {
      if (areFiles && one.came !== "unpacked") continue;
      found.set(one.arrival, one);
      looked.add(one.document);
    }
  return [...found.values()];
}

/** Writes to an arrival what it has of the document it was cut from or served with, as that stands now. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
function keepNow(state: State, tx: Transaction, one: ArrivalRow): void {
  const ways = waysOfArrival(state, one);
  if (ways.length === 0) return;
  const fromCopy = one.came === "unpacked" ? Number(cutFromCopy(state, one)) : null;
  runIn(tx, sql`UPDATE ${ARRIVAL} SET kept = ${textOf(ways)}, from_copy = ${fromCopy} WHERE arrival = ${one.arrival}`);
}
const textOf = (ways: readonly Way[]): string => canonicalJson(ways as unknown as JsonValue);
const keepPublic = (tx: Transaction, one: ArrivalRow): void =>
  void runIn(tx, sql`UPDATE ${ARRIVAL} SET public = 1 WHERE arrival = ${one.arrival}`);

/** Writes to what was cut or made from a document what it has of that one, as it stands before it is removed. */
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export function keepForOthers(state: State, tx: Transaction, document: string): void {
  const wasPublic = isPublic(state, document);
  for (const one of madeOf(state, document)) {
    if (wasPublic) keepPublic(tx, one);
    // A copy, and the part of a register's file, have the letter that this one had as they were made.
    if (one.came === "unpacked" || one.came === "with_page") keepNow(state, tx, one);
  }
  // Of whatever rests on an arrival of it, at any depth, the mark it has now is kept, and not whose arrival it was.
  for (const row of state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE instr(kept, ${document}) > 0`)) {
    const { arrival, kept } = arrivalOf(row);
    const ways = (kept ?? []).map((way) => (way.asked?.document === document ? settled(state, way) : way));
    runIn(tx, sql`UPDATE ${ARRIVAL} SET kept = ${textOf(ways)} WHERE arrival = ${arrival}`);
  }
}

/** Takes a document about to change, and answers what tells each file cut from it, once it has, on what its letter now
 *  rests, and whether it is of a copy of the team's. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
export function changing(state: State, document: string): (tx: Transaction) => void {
  const now = () => `${isOwnCopy(state, document)} ${textOf(waysOf(state, document))}`;
  const before = now();
  return (tx) => {
    if (now() !== before) for (const one of madeBelow(state, document, true)) keepNow(state, tx, one);
  };
}

/** Takes a document about to come once more, and answers what is written once it has: a letter that became better, its
 *  own and that of each file cut from it, dated with the arrival that bettered it; and what others keep of it. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
export function comingAgain(
  state: State,
  document: string,
): (tx: Transaction, of: Pick<ArrivalRow, "arrival" | "at">) => void {
  const letterOf = (one: string) => gradeHeld(state, null, one).letter;
  const [wasPublic, tell] = [isPublic(state, document), changing(state, document)];
  // Nothing betters the highest letter here.
  const files = letterOf(document) === "C" ? madeBelow(state, document, true) : [];
  const before = new Map([document, ...files.map((one) => one.document)].map((one) => [one, letterOf(one)]));
  return (tx, { arrival, at }) => {
    for (const [one, was] of before) {
      const now = letterOf(one);
      if (now >= was) continue;
      runIn(
        tx,
        sql`INSERT INTO ${COURSE} (n, document, did, at, letter, because, arrival) VALUES (${nextOf(tx, COURSE)}, ${one}, 'graded', ${at}, ${now}, 'second_sighting', ${arrival})`,
      );
      putChanged(tx, one);
      putDue(tx, one);
    }
    tell(tx);
    if (!wasPublic && isPublic(state, document))
      for (const one of madeBelow(state, document, false)) keepPublic(tx, one);
  };
}

// ---- from where bytes came ----

/** Keeps that a document's bytes came from another: as a file cut from it, or though no arrival says so, by the way
 *  `untoldAs`. All from which that one's came, and all that has this one above it, are told at once, so that it stands
 *  whatever is removed. */
// canon:d5fzkw — Source and disclosure
export function putAbove(state: State, tx: Transaction, document: string, source: string, untoldAs: Came | null): void {
  const flag = ({ untold }: Row): number => Number(untold);
  const isUntold = Number(untoldAs !== null);
  const [kept] = state.rows(sql`SELECT untold, came FROM ${ABOVE} WHERE document = ${document} AND above = ${source}`);
  if (kept !== undefined && flag(kept) >= isUntold && (untoldAs === null || kept.came !== null)) return;
  const over = state
    .rows(sql`SELECT above, untold FROM ${ABOVE} WHERE document = ${source}`)
    .map((row) => [String(row.above), flag(row)] as const);
  const under = state.rows(sql`SELECT document FROM ${ABOVE} WHERE above = ${document}`);
  for (const one of [document, ...under.map((row) => String(row.document))])
    for (const [above, untold] of [[source, isUntold] as const, ...over])
      if (above !== one)
        runIn(
          tx,
          sql`INSERT INTO ${ABOVE} (document, above, untold, came) VALUES (${one}, ${above}, ${untold}, ${one === document && above === source ? untoldAs : null}) ON CONFLICT (document, above) DO UPDATE SET untold = max(untold, excluded.untold), came = coalesce(came, excluded.came)`,
        );
}
