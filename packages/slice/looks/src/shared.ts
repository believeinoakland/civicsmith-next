// What an export takes of members' leads. Every lead is kept, with its looks, in tables that are never exported; the
// rows of one shared with a project stand a second time in one table that is, so that which leads leave is settled by
// what stands in it. Once a copy is put back the rows are written the other way.
import { canonicalJson, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import {
  append,
  type OwnerRebuild,
  parseActor,
  type Row,
  type SqlValue,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { LeadsLeftOut, Looks } from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { restartFeed } from "./log.ts";
import { keepOpening } from "./missing.ts";
import { accept, must } from "./outcome.ts";
import { leadKey, msOf } from "./shapes.ts";
import { add, LooksState, runIn } from "./state.ts";
import {
  LEAD,
  LEAD_ANSWERED,
  LEAD_LOOK,
  LEAD_LOOK_WORDS,
  LEAD_SHARE,
  LEAD_WORDS,
  SHARE_REASON,
  SHARED_LEAD,
} from "./tables.ts";

/** How many rows are read at a time. */
const BATCH = 100;

/** One table that holds a part of every lead: the column that tells its rows of one lead apart, and the rows of a lead
 *  past a position that do not stand a second time yet, in the order they were written. */
type Part = {
  readonly table: TableDeclaration;
  readonly id: string;
  readonly waiting: (lead: string, after: SqlValue) => Statement;
};

/** The parts of a lead, in the order they are written: what is said of a row comes after it. */
const PARTS: readonly Part[] = [
  {
    table: LEAD,
    id: "id",
    waiting: (lead, after) =>
      sql`SELECT f.* FROM ${LEAD} AS f WHERE f.id = ${lead} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${SHARED_LEAD} AS t WHERE t.part = ${LEAD.name} AND t.id = f.id) ORDER BY f.write_order LIMIT ${BATCH}`,
  },
  {
    table: LEAD_WORDS,
    id: "lead",
    waiting: (lead, after) =>
      sql`SELECT f.* FROM ${LEAD_WORDS} AS f WHERE f.lead = ${lead} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${SHARED_LEAD} AS t WHERE t.part = ${LEAD_WORDS.name} AND t.id = f.lead) ORDER BY f.write_order LIMIT ${BATCH}`,
  },
  {
    table: LEAD_SHARE,
    id: "project",
    waiting: (lead, after) =>
      sql`SELECT f.* FROM ${LEAD_SHARE} AS f WHERE f.lead = ${lead} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${SHARED_LEAD} AS t WHERE t.part = ${LEAD_SHARE.name} AND t.id = f.project AND t.lead = f.lead) ORDER BY f.write_order LIMIT ${BATCH}`,
  },
  {
    table: SHARE_REASON,
    id: "project",
    waiting: (lead, after) =>
      sql`SELECT f.* FROM ${SHARE_REASON} AS f WHERE f.lead = ${lead} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${SHARED_LEAD} AS t WHERE t.part = ${SHARE_REASON.name} AND t.id = f.project AND t.lead = f.lead) ORDER BY f.write_order LIMIT ${BATCH}`,
  },
  {
    table: LEAD_LOOK,
    id: "id",
    waiting: (lead, after) =>
      sql`SELECT f.* FROM ${LEAD_LOOK} AS f WHERE f.subject_key = ${leadKey(lead)} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${SHARED_LEAD} AS t WHERE t.part = ${LEAD_LOOK.name} AND t.id = f.id) ORDER BY f.write_order LIMIT ${BATCH}`,
  },
  {
    table: LEAD_LOOK_WORDS,
    id: "look",
    waiting: (lead, after) =>
      sql`SELECT f.* FROM ${LEAD_LOOK_WORDS} AS f JOIN ${LEAD_LOOK} AS l ON l.id = f.look WHERE l.subject_key = ${leadKey(lead)} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${SHARED_LEAD} AS t WHERE t.part = ${LEAD_LOOK_WORDS.name} AND t.id = f.look) ORDER BY f.write_order LIMIT ${BATCH}`,
  },
  {
    table: LEAD_ANSWERED,
    id: "earlier",
    waiting: (lead, after) =>
      sql`SELECT f.* FROM ${LEAD_ANSWERED} AS f JOIN ${LEAD_LOOK} AS l ON l.id = f.earlier WHERE l.subject_key = ${leadKey(lead)} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${SHARED_LEAD} AS t WHERE t.part = ${LEAD_ANSWERED.name} AND t.id = f.earlier) ORDER BY f.write_order LIMIT ${BATCH}`,
  },
];

/** Whether a lead stands where an export takes it. */
export const isShared = (tx: Transaction, lead: string): boolean =>
  runIn(tx, sql`SELECT 1 FROM ${SHARED_LEAD} WHERE part = ${LEAD.name} AND id = ${lead}`).length > 0;

/** Writes what is held of a lead shared with a project, and is not yet, where an export takes it. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export function carryShared(state: LooksState, tx: Transaction, lead: string): void {
  keepOpening(state, tx);
  for (const { table, id, waiting } of PARTS)
    for (let after: SqlValue = 0; ; ) {
      const page = runIn(tx, waiting(lead, after));
      // No column of these tables holds bytes, so a row is JSON as it stands.
      for (const { write_order: _, ...row } of page)
        add(tx, SHARED_LEAD, { part: table.name, id: String(row[id]), lead, row: canonicalJson(row as JsonValue) });
      if (page.length < BATCH) break;
      after = page.at(-1)?.write_order ?? 0;
    }
}

/** The keys under which a row of one part of a lead, named by its own key, stands a second time: one, or none. */
export function sharedKeys(tx: Transaction, table: TableDeclaration, key: Row): readonly Row[] {
  const part = PARTS.find((one) => one.table === table);
  if (part === undefined) return [];
  const { lead = null } = key;
  return runIn(
    tx,
    sql`SELECT part, id, lead FROM ${SHARED_LEAD} WHERE part = ${table.name} AND id = ${key[part.id] ?? null} AND lead = coalesce(${lead}, lead)`,
  );
}

const system = () => must(parseActor(PACKAGE_NAME), "the system's name");

/** Carries every lead shared before an export took any, once, as looks starts: a table's own migration cannot read
 *  another table's rows. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export function carryEarlierShared(state: LooksState): void {
  const waiting = state.rows(
    sql`SELECT DISTINCT s.lead FROM ${LEAD_SHARE} AS s JOIN ${LEAD} AS l ON l.id = s.lead WHERE NOT EXISTS (SELECT 1 FROM ${SHARED_LEAD} AS t WHERE t.part = ${LEAD.name} AND t.id = s.lead)`,
  );
  if (waiting.length === 0) return;
  state.act(system(), (tx) => {
    for (const row of waiting) carryShared(state, tx, String(row.lead));
    return accept(true);
  });
}

// ---- once a copy is put back ----

// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export function looksRebuild(looks: Looks): OwnerRebuild {
  const state = LooksState.of(looks);
  const tables = new Map(PARTS.map(({ table }) => [String(table.name), table]));
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    inPart: Object.freeze([...tables.keys()]),
    rebuild: (after: string | null): string | null => {
      const rows = state.rows(
        sql`SELECT part, row, write_order FROM ${SHARED_LEAD} WHERE write_order > ${Number(after ?? 0)} ORDER BY write_order LIMIT ${BATCH}`,
      );
      const isDone = rows.length < BATCH;
      state.act(system(), (tx) => {
        for (const { part, row } of rows) {
          const table = tables.get(String(part));
          if (table === undefined) throw new TypeError(`looks: a shared lead has no part ${part}`);
          // One written by an earlier call is held already.
          must(append(tx, table, JSON.parse(String(row)) as Row), "a row of a shared lead");
        }
        if (isDone) restartFeed(tx);
        return accept(true);
      });
      return isDone ? null : String(rows.at(-1)?.write_order);
    },
  });
}

// ---- what is left out ----

const leftOutAt = (lead: Row, at: number): boolean =>
  Number(lead.ms) <= at && (lead.shared === null || msOf(String(lead.shared) as Instant) >= at);

// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export function leadsLeftOut(looks: Looks): LeadsLeftOut {
  const state = LooksState.of(looks);
  return Object.freeze({
    owner: PACKAGE_NAME,
    what: "private_leads" as const,
    table: SHARED_LEAD.name,
    of: (member, at) => {
      const leads = state.rows(
        sql`SELECT l.ms, (SELECT s.at FROM ${LEAD_SHARE} AS s WHERE s.lead = l.id ORDER BY s.write_order LIMIT 1) AS shared FROM ${LEAD} AS l WHERE l.author = ${member}`,
      );
      return at.map(msOf).map((then) => leads.filter((lead) => leftOutAt(lead, then)).length);
    },
  });
}
