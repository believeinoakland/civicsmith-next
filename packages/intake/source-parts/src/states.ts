// The states of a copy's parts, and of one part where a copy was put back, as the contract's rule has them, in one place:
// each function is one move, and nothing else writes the tables they stand in. A move from a state it isn't made from
// changes nothing and says so.
import type { PartLock } from "@civicsmith/found-part-locks";
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn, type State } from "./state.ts";
import { CHOICE, COPY, OPENED, PAGE, PART_PAGE, PUT_BACK, STAYED_OUT, UNDER_WAY, UNREAD } from "./tables.ts";

// ---- a copy's parts: asked for, made, done with ----

export type CopyState = "asked" | "made" | "done";

/** A copy's parts as they stand. */
export type Copy = {
  readonly copy: string;
  readonly state: CopyState;
  readonly askedAt: Instant;
  readonly until: Instant;
  readonly making: number;
  readonly pages: number;
  readonly locks: readonly PartLock[];
  readonly expunged: string;
  /** A byte for each page of the making, 1 once it was given out. */
  readonly given: Uint8Array;
  /** Whether it is made anew, or `null` until that is settled. */
  readonly anew: boolean | null;
};

/** A copy as it stands. Here alone its state is worked out: what a purge ended is done with, whatever its row says. */
const copyOf = (row: Row): Copy => ({
  copy: String(row.copy),
  state: row.mark !== null ? (String(row.state) as CopyState) : "done",
  askedAt: String(row.asked_at) as Instant,
  until: String(row.until) as Instant,
  making: Number(row.making),
  pages: Number(row.pages ?? 0),
  locks: JSON.parse(String(row.locks ?? "[]")) as readonly PartLock[],
  expunged: String(row.expunged),
  given: row.given instanceof Uint8Array ? row.given : new Uint8Array(),
  anew: row.anew === null ? null : row.anew === 1,
});

export const copyHeld = (state: State, copy: string): Copy | null => {
  const row = state.row(
    sql`SELECT c.*, u.copy AS mark FROM ${COPY} c LEFT JOIN ${UNDER_WAY} u ON u.copy = c.copy WHERE c.copy = ${copy}`,
  );
  return row === null ? null : copyOf(row);
};
/** Every copy that isn't done with, the first asked first. */
export const copiesTaken = (state: State): readonly Copy[] =>
  state
    .rows(sql`SELECT c.*, u.copy AS mark FROM ${COPY} c JOIN ${UNDER_WAY} u ON u.copy = c.copy ORDER BY c.seq`)
    .map(copyOf);

/** Whether the making stands, as far as that is settled. */
export const stands = (copy: Copy): boolean => copy.state === "made" && copy.anew !== true;
/** Whether it is to be settled now: every page was given out, and nobody has asked since. */
export const isToSettle = (copy: Copy): boolean =>
  copy.state === "made" && copy.anew === null && copy.given.every((given) => given === 1);

/** Nobody asked before -> asked for. */
export function askedFor(tx: Transaction, copy: string, until: Instant, at: Instant): void {
  runIn(tx, sql`INSERT INTO ${COPY} (copy, state, asked_at, until) VALUES (${copy}, 'asked', ${at}, ${until})`);
  runIn(tx, sql`INSERT INTO ${UNDER_WAY} (copy) VALUES (${copy})`);
}

/** Asked for -> asked for, with one member's lock in the place of the one they gave before. */
export const chosen = (tx: Transaction, copy: string, member: string, lock: PartLock, at: Instant): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${CHOICE} (copy, member, lock, at) SELECT copy, ${member}, ${lock}, ${at} FROM ${COPY} WHERE copy = ${copy} AND state = 'asked' ON CONFLICT (copy, member) DO UPDATE SET lock = excluded.lock, at = excluded.at`,
  );

/** The parts are made, or made anew: every page goes, of a making that stands no more and of one that was stopped, so that
 *  nothing of either is ever given out. */
export const makingBegun = (tx: Transaction, { copy }: Copy): void =>
  void runIn(tx, sql`DELETE FROM ${PAGE} WHERE copy = ${copy}`);

/** Whether the making that follows the one given is still going on: a making waits, and the copy may be let go of, or a
 *  purge may end it, meanwhile. */
function isStillMade(state: State, { copy, making }: Copy): boolean {
  const held = copyHeld(state, copy);
  return held !== null && held.state !== "done" && held.making === making;
}

/** Keeps one page of the making going on; answers whether the copy is still taken. */
export function pageMade(
  state: State,
  tx: Transaction,
  of: Copy,
  { part, page }: { readonly part: number; readonly page: number },
  sealed: Uint8Array,
): boolean {
  if (!isStillMade(state, of)) return false;
  runIn(
    tx,
    sql`INSERT INTO ${PAGE} (copy, making, part, page, sealed) VALUES (${of.copy}, ${of.making + 1}, ${part}, ${page}, ${sealed})`,
  );
  return true;
}

export type Made = {
  readonly pages: number;
  readonly locks: readonly PartLock[];
  readonly expunged: string;
  /** The members who could see something that is in nobody's part. */
  readonly stayedOut: readonly string[];
};
/** Asked for, or made -> made: the pages kept take the place of those before, all at once. */
export function made(
  state: State,
  tx: Transaction,
  of: Copy,
  { pages, locks, expunged, stayedOut }: Made,
  at: Instant,
): void {
  if (!isStillMade(state, of)) return;
  const { copy, making } = of;
  runIn(
    tx,
    sql`UPDATE ${COPY} SET state = 'made', making = ${making + 1}, pages = ${pages}, locks = ${JSON.stringify(locks)}, expunged = ${expunged}, given = ${new Uint8Array(pages * locks.length)}, anew = NULL WHERE copy = ${copy}`,
  );
  const told = JSON.stringify(stayedOut);
  runIn(
    tx,
    sql`DELETE FROM ${STAYED_OUT} WHERE copy = ${copy} AND member NOT IN (SELECT value FROM json_each(${told}))`,
  );
  runIn(
    tx,
    sql`INSERT INTO ${STAYED_OUT} (copy, member, at) SELECT ${copy}, value, ${at} FROM json_each(${told}) WHERE true ON CONFLICT DO NOTHING`,
  );
}

/** Made -> made: a page was given out. */
export function pageGiven(tx: Transaction, copy: Copy, part: number, page: number): void {
  const at = part * copy.pages + page;
  if (copy.given[at] === 1) return;
  const given = copy.given.slice();
  given[at] = 1;
  runIn(
    tx,
    sql`UPDATE ${COPY} SET given = ${given} WHERE copy = ${copy.copy} AND making = ${copy.making} AND state = 'made'`,
  );
}

/** Made -> made for good, or to be made anew: settled once for each making. */
export const settled = (tx: Transaction, { copy, making }: Copy, anew: boolean): void =>
  void runIn(
    tx,
    sql`UPDATE ${COPY} SET anew = ${anew ? 1 : 0} WHERE copy = ${copy} AND making = ${making} AND state = 'made' AND anew IS NULL`,
  );

/** Asked for, or made -> done with: the locks and the pages go. Who had something that stayed out is still told so, but
 *  where a purge ended the copy before it was let go of: its row says something else than "done", and its mark is gone. */
export function doneWith(tx: Transaction, copy: string): void {
  runIn(
    tx,
    sql`DELETE FROM ${STAYED_OUT} WHERE copy IN (SELECT copy FROM ${COPY} WHERE copy = ${copy} AND state <> 'done') AND copy NOT IN (SELECT copy FROM ${UNDER_WAY})`,
  );
  runIn(tx, sql`DELETE FROM ${UNDER_WAY} WHERE copy = ${copy}`);
  runIn(
    tx,
    sql`UPDATE ${COPY} SET state = 'done', pages = NULL, locks = NULL, expunged = NULL, given = NULL, anew = NULL WHERE copy = ${copy}`,
  );
  runIn(tx, sql`DELETE FROM ${PAGE} WHERE copy = ${copy}`);
  runIn(tx, sql`DELETE FROM ${CHOICE} WHERE copy = ${copy}`);
}

/** The copies of which something of a member's stayed out, and since when that is known, the first asked first: every one
 *  but those that a purge ended. */
export const stayedOutOf = (state: State, member: string): readonly { readonly copy: string; readonly at: string }[] =>
  state
    .rows(
      sql`SELECT s.copy, s.at FROM ${STAYED_OUT} s JOIN ${COPY} c ON c.copy = s.copy WHERE s.member = ${member} AND (c.state = 'done' OR s.copy IN (SELECT copy FROM ${UNDER_WAY})) ORDER BY c.seq`,
    )
    .map(({ copy, at }) => ({ copy: String(copy), at: String(at) }));

// ---- one part, where a copy was put back: closed, open ----

/** Nothing here -> closed, once the copy is said to be put back. */
export function copyKept(tx: Transaction, copy: string, kind: C.TeamCopyKind, taken: Instant, at: Instant): void {
  runIn(
    tx,
    sql`INSERT INTO ${PUT_BACK} (copy, kind, taken, put_back) VALUES (${copy}, ${kind}, ${taken}, ${at}) ON CONFLICT (copy) DO NOTHING`,
  );
}
/** One sealed page of a part that is to be closed here. */
export const partPageKept = (
  tx: Transaction,
  copy: string,
  { making, pages, locks }: C.PartsMade,
  { part, page }: { readonly part: number; readonly page: number },
  sealed: Uint8Array,
): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${PART_PAGE} (copy, part, page, making, parts, pages, lock, state, sealed) VALUES (${copy}, ${part}, ${page}, ${making}, ${locks.length}, ${pages}, ${locks[part] ?? null}, 'closed', ${sealed})`,
  );

/** Closed -> closed: every owner has put back what it can read, and so many rows are left that none can. The part keeps
 *  its pages and its lock, and is opened again from the start. */
export const partUnread = (tx: Transaction, copy: string, member: string, unread: number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${UNREAD} (copy, member, unread) VALUES (${copy}, ${member}, ${unread}) ON CONFLICT (copy, member) DO UPDATE SET unread = excluded.unread`,
  );

/** Closed -> open, for the member whose part it is, once every owner has put back what it holds and nothing is left
 *  unread. Its pages wait for chance to take their place. */
export function partOpened(tx: Transaction, copy: string, part: number, member: string, at: Instant): void {
  runIn(tx, sql`INSERT INTO ${OPENED} (copy, member, at) VALUES (${copy}, ${member}, ${at})`);
  runIn(tx, sql`DELETE FROM ${UNREAD} WHERE copy = ${copy} AND member = ${member}`);
  runIn(tx, sql`UPDATE ${PART_PAGE} SET state = 'opened' WHERE copy = ${copy} AND part = ${part}`);
}
/** One page of an opened part is chance from now on. */
export const pageForgotten = (tx: Transaction, copy: string, part: number, page: number, sealed: Uint8Array): void =>
  void runIn(
    tx,
    sql`UPDATE ${PART_PAGE} SET sealed = ${sealed} WHERE copy = ${copy} AND part = ${part} AND page = ${page} AND state = 'opened'`,
  );
/** The opened part stands under a lock that nobody has the opener of, and nothing tells it from one that is closed. */
export const partForgotten = (tx: Transaction, copy: string, part: number, lock: PartLock): void =>
  void runIn(
    tx,
    sql`UPDATE ${PART_PAGE} SET state = 'closed', lock = ${lock} WHERE copy = ${copy} AND part = ${part} AND state = 'opened'`,
  );
