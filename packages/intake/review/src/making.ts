// Where the making of what is worked out of a document stands (`state.ts`, table 3): what falls due, a run's claim on
// one document and how it ends, and what a reader is told of it.
import { type CaptureFeedPosition, documentsDue } from "@civicsmith/intake-capture";
import { type PagePart, pageParts, wholenessOf } from "@civicsmith/intake-gathering";
import { type Id, type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { NotDerivedYet, PageOverBound } from "../contract.ts";
import { keep, runIn, type State } from "./state.ts";
import { KEPT, MAKING } from "./tables.ts";
import { accept, textOrNull } from "./values.ts";

/** Longer than the platform lets a run go on, so that a claim whose time is past has no run behind it. */
// canon:amzw46 — A claim carries its time and expires by itself
export const CLAIM = 20 * 60_000;
/** How long what waits for files, or for another package's work, is left before it is tried again. */
const WAIT = 5 * 60_000;
/** How many claims in a row may be cut off before a page counts as one that can't be read. */
const TRIES = 3;
const FEED = "documents due";
const PAGE = 200;

export const later = (now: Instant, milliseconds: number): Instant =>
  instantAt(Date.parse(now) + milliseconds, "millisecond");

const positionOf = (state: State): CaptureFeedPosition | null => {
  const held = state.kept(FEED);
  return held === null ? null : (Number(held) as CaptureFeedPosition);
};
export const isFeedAhead = (state: State): boolean =>
  documentsDue(state.given.captureHold, positionOf(state), 1).due.length > 0;
/** Marks due what the feed of `intake/capture` names, with how far it was read. What waits already keeps its turn. */
export function takeFeed(state: State): boolean {
  const { due } = documentsDue(state.given.captureHold, positionOf(state), PAGE);
  if (due.length === 0) return false;
  const now = state.instant();
  state.transact(null, (tx) => {
    for (const { document, position } of due) {
      runIn(
        tx,
        sql`INSERT INTO ${MAKING} (document, state, since, tries) VALUES (${document}, 'due', ${now}, 0) ON CONFLICT (document) DO UPDATE SET since = CASE WHEN state IN ('due', 'claimed') THEN since ELSE excluded.since END, state = 'due', until = NULL, tries = 0`,
      );
      keep(tx, FEED, position);
    }
    return accept(true);
  });
  return true;
}

/** One document as a run holds it: `until` tells its claim from any other. */
export type Claim = {
  readonly document: Id<string>;
  readonly until: Instant;
  /** What its page's copy and links stand made of, `null` for nothing. */
  readonly madeOf: string | null;
  /** The claims before were cut off as often as is borne, so it is only to be ended. */
  readonly isGivenUp: boolean;
};
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function claimNext(state: State): Claim | null {
  const now = state.instant();
  const until = later(now, CLAIM);
  const claimed = state.transact(null, (tx) => {
    const [row] = runIn(
      tx,
      sql`SELECT * FROM ${MAKING} WHERE state IN ('due', 'claimed') AND (until IS NULL OR until <= ${now}) ORDER BY since, document LIMIT 1`,
    );
    if (row !== undefined)
      runIn(
        tx,
        sql`UPDATE ${MAKING} SET state = 'claimed', until = ${until}, tries = tries + 1 WHERE document = ${row.document ?? null}`,
      );
    return accept(row ?? null);
  });
  const row: Row | null = claimed.value;
  if (row === null) return null;
  return {
    document: String(row.document) as Id<string>,
    until,
    madeOf: row.why === null ? textOrNull(row.made_of) : null,
    isGivenUp: Number(row.tries) >= TRIES,
  };
}

type End =
  | { readonly state: "made" }
  | { readonly state: "withheld" }
  | { readonly state: "unmade"; readonly why: Unmade }
  /** It waits for files or for another package, and this claim doesn't count. */
  | { readonly state: "due" };
type Unmade = PageOverBound | "page_unreadable";

/** Ends a claim with all that was made, in one transaction. A document that was expunged meanwhile has no row, and
 *  nothing is written of it; one that fell due again stays due, whatever was written. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function endClaim(state: State, claim: Claim, end: End, write: (tx: Transaction) => void = () => {}): void {
  const { document, until } = claim;
  const waits = end.state === "due" ? later(state.instant(), WAIT) : null;
  state.transact(null, (tx) => {
    if (runIn(tx, sql`SELECT 1 FROM ${MAKING} WHERE document = ${document}`).length === 0) return accept(false);
    write(tx);
    runIn(
      tx,
      sql`UPDATE ${MAKING} SET state = ${end.state}, until = ${waits}, tries = CASE WHEN ${end.state} = 'due' THEN max(tries - 1, 0) ELSE 0 END WHERE document = ${document} AND state = 'claimed' AND until = ${until}`,
    );
    return accept(true);
  });
}
/** Keeps, as a claim ends, what a page's copy and links are made of, or why they can't be made of it. */
export const keepMadeOf = (tx: Transaction, document: string, madeOf: string, why: Unmade | null): void =>
  void runIn(tx, sql`UPDATE ${MAKING} SET made_of = ${madeOf}, why = ${why} WHERE document = ${document}`);

/** The parts of a page as it is read for them; `null` for one that is still to be read, and "no page" for what is
 *  none. */
export function partsOfPage(state: State, document: Id<string>): readonly PagePart[] | null | "no page" {
  const { gathering } = state.given;
  const [whole] = wholenessOf(gathering, [document]);
  if (whole === null || whole === undefined) return "no page";
  // One that can't be read for its parts, or names too many, has none that will come.
  return pageParts(gathering, document) ?? (whole.outstanding === 0 ? [] : null);
}
/** What a page's copy and links are made of beside its bytes, as a key: whether its address was cut back, and which of
 *  its parts are held. */
export const madeOf = (isCut: boolean, parts: readonly PagePart[]): string =>
  sha256(JSON.stringify([isCut, parts.map((part) => [part.address, part.held?.capture ?? null])]));

/** Whether a page's copy and links are made of it as it now stands, and why not. */
export function standsMade(
  state: State,
  document: string,
  isCut: boolean,
  parts: readonly PagePart[] | null,
): "made" | NotDerivedYet | Unmade {
  const [row] = state.rows(sql`SELECT made_of, why FROM ${MAKING} WHERE document = ${document}`);
  if (parts === null || row === undefined || row.made_of !== madeOf(isCut, parts)) return "not_derived_yet";
  return row.why === null ? "made" : (String(row.why) as Unmade);
}
/** Has the feed read from its start again. */
export const forgetFeed = (tx: Transaction): void => void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${FEED}`);
/** Has what is made of a document made anew, whatever it is made of. */
export const dueAnew = (state: State, tx: Transaction, document: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${MAKING} SET state = 'due', since = ${state.instant()}, until = NULL, tries = 0, why = NULL, made_of = NULL, page = NULL, site = NULL WHERE document = ${document}`,
  );
