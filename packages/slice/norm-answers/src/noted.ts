// The noting of an act and a norm: by each act here, before it writes and after, and by the consumer. It compares what the
// evidence shows with what was noted, and writes what is new: the outcome it had, each removal and whether it holds, and the
// feed's entry, together. A document that is gone for good takes its pieces with it.
import { canonicalJson, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { countsHere, isGone } from "./counts.ts";
import { placesIn, placesRow } from "./found.ts";
import { asksOf } from "./laid.ts";
import { type EachNoted, type NotedRow, notedOf } from "./noted-row.ts";
import { ACT_DAYS, outcomeOf, type Part, RULE, type WorkedOut, type Working, workingOf } from "./outcome.ts";
import { type Pair, spellingsOf } from "./spelling.ts";
import { laidStill } from "./standing.ts";
import { idOf, runIn, type State } from "./state.ts";
import { CHANGED, FOUND, HAD, LAID_DOCUMENT, LAID_PIECE, LEFT_OUT_PIECE, NOTED, PAIR, REMOVED } from "./tables.ts";
import { written } from "./values.ts";

export const keepPair = (tx: Transaction, { pair, project, event, office, norm, portion }: Pair): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${PAIR} (pair, project, event, office, norm, portion) VALUES (${pair}, ${project}, ${event}, ${office}, ${norm}, ${portion}) ON CONFLICT (pair) DO NOTHING`,
  );
export const tell = (
  tx: Transaction,
  { pair, project }: Pair,
  told: { readonly did: C.NormAnswersChanged["did"]; readonly had: string | null; readonly by: Actor | null },
  at: Instant,
): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (project, pair, did, had, by_actor, at) VALUES (${project}, ${pair}, ${told.did}, ${told.had}, ${told.by}, ${at})`,
  );

/** All by which an act and a norm were worked out, as one digest. */
export function stoodBy(state: State, working: Working): string {
  if ("none" in working) return state.sealed("none", working.none);
  const { list, asked, parts } = working;
  const { answers, stands, by } = asked;
  const all = { ref: list.ref, answers, stands, act: by.act, corrected: by.corrected, level: by.level };
  return state.sealed(
    canonicalJson(all as unknown as JsonValue),
    [...parts.values()].map(({ digest }) => digest).join(),
  );
}

/** A document gone for good is removed from what was laid: its id and its day stay. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function clearGone(state: State, tx: Transaction, { rows }: Working, at: Instant): void {
  for (const { laid, slots } of rows.laid)
    for (const { document } of slots.filter(({ gone, document }) => gone === null && isGone(state, document))) {
      runIn(tx, sql`UPDATE ${LAID_DOCUMENT} SET gone = ${at} WHERE laid = ${laid} AND document = ${document}`);
      runIn(tx, sql`DELETE FROM ${LAID_PIECE} WHERE laid = ${laid} AND document = ${document}`);
      runIn(tx, sql`DELETE FROM ${FOUND} WHERE document = ${document}`);
    }
  for (const { act } of rows.leftOut)
    for (const row of state.rows(sql`SELECT DISTINCT document FROM ${LEFT_OUT_PIECE} WHERE act = ${act}`))
      if (isGone(state, String(row.document)))
        runIn(tx, sql`DELETE FROM ${LEFT_OUT_PIECE} WHERE act = ${act} AND document = ${String(row.document)}`);
}
/** Notes each removal once, with whether it holds; and drops what was noted of a document that counts again. */
function noteRemovals(state: State, tx: Transaction, { pair, rows, list, parts }: WorkedOut, at: Instant): void {
  for (const { key, lost, held } of parts.values()) {
    const missing = new Set(lost.map(({ document }) => document));
    for (const { n, holds, document } of rows.removed.filter((one) => one.key === key)) {
      const isBack = holds ? !missing.has(document) : countsHere(state, null, pair.project, document);
      if (isBack) runIn(tx, sql`DELETE FROM ${REMOVED} WHERE n = ${n}`);
      else if (holds && !held) runIn(tx, sql`UPDATE ${REMOVED} SET holds = 0 WHERE n = ${n}`);
    }
    for (const { document, place } of lost.filter(({ isNew }) => isNew))
      runIn(
        tx,
        sql`INSERT INTO ${REMOVED} (project, pair, question, document, at, place, list, version, for_good, holds) VALUES (${pair.project}, ${pair.pair}, ${key}, ${document}, ${at}, ${place}, ${list.ref.list}, ${list.ref.version}, ${isGone(state, document) ? 1 : 0}, ${held ? 1 : 0})`,
      );
  }
}
/** What is noted of each thing: how it reads now, and of one that is held as it read before. */
const eachOf = (parts: Iterable<Part>, before: NotedRow | null): EachNoted =>
  Object.fromEntries(
    [...parts].map(({ key, digest, counted, unread, held }) => {
      const was = before?.each[key];
      if (!held) return [key, { d: digest, c: counted, u: unread }];
      const join = (one: readonly string[] = [], other: readonly string[] = []) =>
        [...new Set([...one, ...other])].sort();
      return [key, { d: was?.d ?? "", c: join(was?.c, counted), u: join(was?.u, unread) }];
    }),
  );

type Moved = Pick<C.OutcomeHad, "moved" | "by">;
/** What changed as an outcome came to be another: the list; each question that came to read otherwise, by the documents
 *  that came to it or went; or else the norm, whom it binds or the act's day. */
// canon:kx7enk — An escalation can end with "no breach", which says what the evidence now shows, by what, and since when
function movedBy(working: Working, before: NotedRow): Moved {
  const list = "none" in working ? null : working.list.ref;
  if ((list?.list ?? null) !== before.list || (list?.version ?? null) !== before.version)
    return { moved: "list", by: [] };
  const parts = "none" in working ? [] : [...working.parts.values()];
  const by = parts
    .filter(({ key }) => key !== ACT_DAYS && key !== RULE)
    .flatMap(({ key, digest, counted, unread, held }) => {
      const was = before.each[key];
      if (was?.d === digest && !held) return [];
      const [now, then] = [new Set([...counted, ...unread]), new Set([...(was?.c ?? []), ...(was?.u ?? [])])];
      const other = [...new Set([...now, ...then])].filter((one) => now.has(one) !== then.has(one)).sort();
      return [{ question: key, documents: (other.length > 0 ? other : [...now].sort()).map(idOf) }];
    });
  return by.length === 0 ? { moved: "norm", by } : { moved: "answer", by };
}

/** Whose act it is and whether it did something that the feed tells of even where nothing reads otherwise. */
export type Doing = { readonly by: Actor | null; readonly did: boolean };
/** Notes how things stand in this transaction, and tells what is new. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
export function note(state: State, tx: Transaction, pair: Pair, { by, did }: Doing): Working {
  const at = state.instant();
  const before = notedOf(state, pair);
  const working = workingOf(state, null, pair);
  keepPair(tx, pair);
  const list = "none" in working ? null : working.list.ref;
  if (!("none" in working)) noteRemovals(state, tx, working, at);
  clearGone(state, tx, working, at);
  const [outcome, stood] = [outcomeOf(working), stoodBy(state, working)];
  const isOther = before !== null && before.outcome !== outcome;
  if (isOther) {
    const { moved, by: what } = movedBy(working, before);
    runIn(
      tx,
      sql`INSERT INTO ${HAD} (project, pair, outcome, list, version, from_at, until_at, moved, by_what, documents) VALUES (${pair.project}, ${pair.pair}, ${before.outcome}, ${before.list}, ${before.version}, ${before.since}, ${at}, ${moved}, ${written(what)}, ${written(before.documents)})`,
    );
    tell(tx, pair, { did: "restated", had: before.outcome, by }, at);
  } else if (did || (before !== null && before.stood !== stood)) tell(tx, pair, { did: "answered", had: null, by }, at);
  // While a norm has no list nothing is compared, and what was noted of its answers stays to be compared with later.
  const parts = "none" in working ? null : [...working.parts.values()];
  const each = parts === null ? (before?.each ?? {}) : eachOf(parts, before);
  const documents = [...new Set((parts ?? []).flatMap(({ counted }) => counted))].sort();
  const since = before === null || isOther ? at : before.since;
  for (const one of spellingsOf(state, pair)) runIn(tx, sql`DELETE FROM ${NOTED} WHERE pair = ${one}`);
  runIn(
    tx,
    sql`INSERT INTO ${NOTED} (pair, project, list, version, outcome, since, stood, each, documents) VALUES (${pair.pair}, ${pair.project}, ${list?.list ?? null}, ${list?.version ?? null}, ${outcome}, ${since}, ${stood}, ${written(each)}, ${written(documents)})`,
  );
  if (!("none" in working)) keepPlaces(state, tx, working);
  return working;
}
/** Keeps where what a question asks stands in each document of one act alone, so that a read needn't search again. */
function keepPlaces(state: State, tx: Transaction, { list, rows }: WorkedOut): void {
  for (const { question, settledBy } of list.list.questions) {
    const ofOneAct = new Set(settledBy.filter((one) => one.ofOneAct).map(({ document }) => document));
    const slots = laidStill(rows, question).flatMap((one) => (one.lays === "look" ? [] : one.slots));
    for (const { document, as } of slots)
      if (ofOneAct.has(as) && !isGone(state, document)) {
        const asks = asksOf(list, question);
        runIn(tx, placesRow(document, asks, placesIn(state, document, asks)));
      }
  }
}
