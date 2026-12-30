// Which entities the text of each limited document names, looked through once a day by the consumer. It is kept of the
// document alone: that a question, a project or a holder has anything to do with it is written nowhere.
import type { InformationId } from "@civicsmith/intake-capture";
import { limitedHeld } from "@civicsmith/intake-withholding";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { runIn, type State, textOrNull } from "./state.ts";
import { BESIDE, LOOKED, LOOKING, NAMED, READING } from "./tables.ts";
import { accept, must } from "./values.ts";

/** An entity that a document names: by which of its names, and since when that is known here. */
export type NamedHere = {
  readonly document: InformationId;
  readonly entity: EntityId;
  readonly name: string;
  readonly since: Instant;
};
/** The entities that any of some documents names. */
export const entitiesNamed = (state: State, documents: readonly string[]): readonly EntityId[] =>
  state
    .rows(
      sql`SELECT DISTINCT entity FROM ${NAMED} WHERE document IN (SELECT value FROM json_each(${JSON.stringify(documents)}))`,
    )
    .map((row) => String(row.entity) as EntityId);
/** Where any of some entities is named, whoever may see the document. */
export const namesOf = (state: State, entities: readonly EntityId[]): readonly NamedHere[] =>
  state
    .rows(
      sql`SELECT * FROM ${NAMED} WHERE entity IN (SELECT value FROM json_each(${JSON.stringify(entities)})) ORDER BY entity, document`,
    )
    .map((row) => ({
      document: String(row.document) as InformationId,
      entity: String(row.entity) as EntityId,
      name: String(row.name),
      since: String(row.since) as Instant,
    }));

/** Lets go of what is kept of a document's words, as it is removed or as a passage goes from it, what an AI judged of it
 *  included. A look finds what still stands there; nothing says that anything went, since that this was ever kept is told to nobody. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetNamed(tx: Transaction, document: string): void {
  runIn(tx, sql`DELETE FROM ${NAMED} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${LOOKED} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${BESIDE} WHERE document = ${document}`);
  runIn(tx, sql`DELETE FROM ${READING} WHERE document = ${document}`);
}

const DOCUMENTS_AT_ONCE = 20;

/** How far today's look has come: the position it goes on from, `null` for its start; and whether it is over. */
function lookOf(state: State): { readonly after: string | null; readonly isOver: boolean } {
  const { day } = state.today();
  const [row] = state.rows(sql`SELECT * FROM ${LOOKING} WHERE day = ${day}`);
  return row === undefined
    ? { after: null, isOver: false }
    : { after: textOrNull(row.after), isOver: Number(row.over) === 1 };
}
const isAny = (state: State): boolean => {
  const page = limitedHeld(state.given.withholding, state.given.whole(), null, 1);
  return page.ok && page.value.items.length > 0;
};
const isKept = (state: State): boolean => state.rows(sql`SELECT 1 AS one FROM ${LOOKED} LIMIT 1`).length > 0;

/** Keeps what a document names now. A name found before keeps since when it is known. */
function keep(tx: Transaction, document: string, named: readonly { entity: EntityId; name: string }[], now: Instant) {
  const entities = JSON.stringify(named.map(({ entity }) => entity));
  runIn(
    tx,
    sql`DELETE FROM ${NAMED} WHERE document = ${document} AND entity NOT IN (SELECT value FROM json_each(${entities}))`,
  );
  for (const { entity, name } of named)
    runIn(
      tx,
      sql`INSERT INTO ${NAMED} (document, entity, name, since) VALUES (${document}, ${entity}, ${name}, ${now}) ON CONFLICT (document, entity) DO UPDATE SET name = excluded.name`,
    );
}

/** Looks through some more of the limited documents, and answers whether there were any. Of one that was opened or
 *  removed since, nothing is kept once a look has gone through them all. */
function look(state: State, ctx: CallContext): boolean {
  const { withholding } = state.given;
  const { day } = state.today();
  const pageAt = (after: string | null, limit: number) => {
    const page = limitedHeld(withholding, ctx, after, limit);
    return page.ok ? page.value : null;
  };
  let { after } = lookOf(state);
  let page = pageAt(after, DOCUMENTS_AT_ONCE);
  if (page === null) {
    // The position is none any longer, as in a copy put back: the look begins anew.
    after = null;
    page = pageAt(after, DOCUMENTS_AT_ONCE);
  }
  const documents = page?.items ?? [];
  const before = new Map(
    state
      .rows(
        sql`SELECT document, stands FROM ${LOOKED} WHERE document IN (SELECT value FROM json_each(${JSON.stringify(documents)}))`,
      )
      .map((row) => [String(row.document), String(row.stands)]),
  );
  const found =
    documents.length === 0
      ? []
      : (state.subjects?.(
          ctx,
          documents.map((document) => ({ document, was: before.get(document) ?? null })),
        ) ?? []);
  // It may have read fewer than were asked for.
  const next = found.length === documents.length ? (page?.next ?? null) : (pageAt(after, found.length)?.next ?? null);
  const now = state.instant();
  state.transact(null, (tx) => {
    for (const { document, stands, named } of found) {
      if (named !== null) keep(tx, document, named, now);
      runIn(
        tx,
        sql`INSERT INTO ${LOOKED} (document, stands, day) VALUES (${document}, ${stands}, ${day}) ON CONFLICT (document) DO UPDATE SET stands = excluded.stands, day = excluded.day`,
      );
    }
    if (next === null) {
      runIn(tx, sql`DELETE FROM ${LOOKED} WHERE day <> ${day}`);
      runIn(tx, sql`DELETE FROM ${NAMED} WHERE document NOT IN (SELECT document FROM ${LOOKED})`);
    }
    runIn(tx, sql`DELETE FROM ${LOOKING}`);
    runIn(tx, sql`INSERT INTO ${LOOKING} (day, after, over) VALUES (${day}, ${next}, ${next === null ? 1 : 0})`);
    return accept(true);
  });
  return documents.length > 0;
}

/** Looks once a day through every limited document, some at a time. Run twice it writes the same. A team that limits
 *  nothing is never woken. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
// canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
// canon:aqe6nw — What a consumer costs a team
export const namedConsumer = (state: State): ConsumerSpec => {
  const isOwed = (): boolean => state.subjects !== null && !lookOf(state).isOver && (isKept(state) || isAny(state));
  return {
    name: "limited-named" satisfies C.WatchesConsumer,
    // After the documents' text and the references in it, which it reads.
    phase: must(parsePhase(6), "the phase"),
    wake: (now) => {
      if (isOwed()) return now;
      return state.subjects !== null && (isKept(state) || isAny(state)) ? state.today().ends : null;
    },
    due: (now) => (isOwed() ? now : null),
    holdsItself: false,
    run: async (ctx) => ({ endedRows: look(state, ctx) }),
  };
};
