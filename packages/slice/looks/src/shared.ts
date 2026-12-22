// What an export takes of members' leads. Every lead is kept, with its looks, in tables that are never exported; the
// rows of one shared with a project stand a second time in tables that are, so that which leads leave is settled by
// the tables they stand in. Once a copy is put back the rows are written the other way.
import type { Instant } from "@civicsmith/kernel-grammar";
import {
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
  SHARED_LEAD,
  SHARED_LEAD_ANSWERED,
  SHARED_LEAD_LOOK,
  SHARED_LEAD_LOOK_WORDS,
  SHARED_LEAD_WORDS,
} from "./tables.ts";

/** The tables one keeping of leads stands in. */
type Kept = Readonly<Record<"lead" | "words" | "look" | "lookWords" | "answered", TableDeclaration>>;

const EVERY: Kept = {
  lead: LEAD,
  words: LEAD_WORDS,
  look: LEAD_LOOK,
  lookWords: LEAD_LOOK_WORDS,
  answered: LEAD_ANSWERED,
};
const SHARED: Kept = {
  lead: SHARED_LEAD,
  words: SHARED_LEAD_WORDS,
  look: SHARED_LEAD_LOOK,
  lookWords: SHARED_LEAD_LOOK_WORDS,
  answered: SHARED_LEAD_ANSWERED,
};

/** How many rows are read at a time. */
const BATCH = 100;

/** Writes into one keeping every row of a lead that the other holds and it does not, in the order they were written. */
function carry(tx: Transaction, from: Kept, to: Kept, lead: string): void {
  const key = leadKey(lead);
  const rows = (table: TableDeclaration, next: (after: SqlValue) => Statement): void => {
    for (let after: SqlValue = 0; ; ) {
      const page = runIn(tx, next(after));
      for (const { write_order: _, ...row } of page) add(tx, table, row);
      if (page.length < BATCH) return;
      after = page.at(-1)?.write_order ?? 0;
    }
  };
  rows(
    to.lead,
    (after) =>
      sql`SELECT f.* FROM ${from.lead} AS f WHERE f.id = ${lead} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${to.lead} AS t WHERE t.id = f.id) LIMIT ${BATCH}`,
  );
  rows(
    to.words,
    (after) =>
      sql`SELECT f.* FROM ${from.words} AS f WHERE f.lead = ${lead} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${to.words} AS t WHERE t.lead = f.lead) LIMIT ${BATCH}`,
  );
  rows(
    to.look,
    (after) =>
      sql`SELECT f.* FROM ${from.look} AS f WHERE f.subject_key = ${key} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${to.look} AS t WHERE t.id = f.id) ORDER BY f.write_order LIMIT ${BATCH}`,
  );
  rows(
    to.lookWords,
    (after) =>
      sql`SELECT f.* FROM ${from.lookWords} AS f JOIN ${from.look} AS l ON l.id = f.look WHERE l.subject_key = ${key} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${to.lookWords} AS t WHERE t.look = f.look) ORDER BY f.write_order LIMIT ${BATCH}`,
  );
  rows(
    to.answered,
    (after) =>
      sql`SELECT f.* FROM ${from.answered} AS f JOIN ${from.look} AS l ON l.id = f.earlier WHERE l.subject_key = ${key} AND f.write_order > ${after} AND NOT EXISTS (SELECT 1 FROM ${to.answered} AS t WHERE t.earlier = f.earlier) ORDER BY f.write_order LIMIT ${BATCH}`,
  );
}

/** Whether a lead stands where an export takes it. */
export const isShared = (tx: Transaction, lead: string): boolean =>
  runIn(tx, sql`SELECT 1 FROM ${SHARED_LEAD} WHERE id = ${lead}`).length > 0;

/** Writes what is held of a lead shared with a project, and is not yet, where an export takes it. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export const carryShared = (tx: Transaction, lead: string): void => carry(tx, EVERY, SHARED, lead);

const system = () => must(parseActor(PACKAGE_NAME), "the system's name");

/** Carries every lead shared before an export took any, once, as looks starts: a table's own migration cannot read
 *  another table's rows. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export function carryEarlierShared(state: LooksState): void {
  const waiting = state.rows(
    sql`SELECT DISTINCT s.lead FROM ${LEAD_SHARE} AS s JOIN ${LEAD} AS l ON l.id = s.lead WHERE NOT EXISTS (SELECT 1 FROM ${SHARED_LEAD} AS t WHERE t.id = s.lead)`,
  );
  if (waiting.length === 0) return;
  state.act(system(), (tx) => {
    for (const row of waiting) carryShared(tx, String(row.lead));
    return accept(true);
  });
}

// ---- once a copy is put back ----

/** How many leads one call of the rebuild writes. */
const LEADS_AT_ONCE = 50;

// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
export function looksRebuild(looks: Looks): OwnerRebuild {
  const state = LooksState.of(looks);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    rebuild: (after: string | null): string | null => {
      const leads = state.rows(
        sql`SELECT id, write_order FROM ${SHARED_LEAD} WHERE write_order > ${Number(after ?? 0)} ORDER BY write_order LIMIT ${LEADS_AT_ONCE}`,
      );
      if (leads.length > 0)
        state.act(system(), (tx) => {
          for (const row of leads) carry(tx, SHARED, EVERY, String(row.id));
          return accept(true);
        });
      return leads.length < LEADS_AT_ONCE ? null : String(leads.at(-1)?.write_order);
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
