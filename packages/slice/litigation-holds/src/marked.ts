// Which filings bear a mark of pressure, by the docket's feed alone: as far as `action-holds` read it in the table, and
// from there on read at each look, so that a mark is there from the moment it is made.

import { sql } from "@civicsmith/kernel-store";
import { docketMovedAfter } from "@civicsmith/slice-docket";
import { keep, runIn, type State, unkeep } from "./state.ts";
import { FILING_MARKED } from "./tables.ts";
import { accept } from "./values.ts";

type At = Parameters<typeof docketMovedAfter>[1];
const FEED = "feed/docket";
const PAGE = 100;
const readTo = (state: State): At => {
  const at = state.kept(FEED);
  return at === null ? null : (Number(at) as At);
};

/** The filings marked now, whoever asks. */
export function filingsMarked(state: State): readonly string[] {
  const marked = new Set(state.rows(sql`SELECT filing FROM ${FILING_MARKED}`).map(({ filing }) => String(filing)));
  for (let after = readTo(state); ; ) {
    const { moved } = docketMovedAfter(state.given.docket, after, PAGE);
    for (const one of moved) {
      if (one.happened !== "pressure") continue;
      if (one.kind === null) marked.delete(one.filing);
      else marked.add(one.filing);
    }
    const last = moved.at(-1);
    if (last === undefined) return [...marked];
    after = last.position;
  }
}

export const hasMovedOnDocket = (state: State): boolean =>
  docketMovedAfter(state.given.docket, readTo(state), 1).moved.length > 0;
/** Takes a batch of the feed into the table, with how far it was read. Answers whether there was any. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function takeMarks(state: State, most: number): boolean {
  const { moved } = docketMovedAfter(state.given.docket, readTo(state), most);
  const last = moved.at(-1);
  if (last === undefined) return false;
  state.transact(null, (tx) => {
    for (const one of moved) {
      if (one.happened !== "pressure") continue;
      runIn(tx, sql`DELETE FROM ${FILING_MARKED} WHERE filing = ${one.filing}`);
      if (one.kind !== null) runIn(tx, sql`INSERT INTO ${FILING_MARKED} (filing) VALUES (${one.filing})`);
    }
    keep(tx, FEED, last.position);
    return accept(true);
  });
  return true;
}
/** Has the feed read again from its start. */
export const forgetMarks = (state: State): void =>
  void state.transact(null, (tx) => {
    runIn(tx, sql`DELETE FROM ${FILING_MARKED}`);
    unkeep(tx, FEED);
    return accept(true);
  });
