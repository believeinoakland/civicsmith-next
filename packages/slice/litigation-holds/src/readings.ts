// What the exported rows name; what is done over the tables once a team's copy is put back; and what here rests on
// documents.
import type { Id } from "@civicsmith/kernel-grammar";
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { holdsHeld } from "./held.ts";
import { forgetMarks, takeMarks } from "./marked.ts";
import { skipRemovals } from "./removed.ts";
import { keep, runIn, State } from "./state.ts";
import { CLEARING, DEED, FILING_MARKED, HOLD, KEPT, PRESSURE, TABLES } from "./tables.ts";
import { accept } from "./values.ts";

export const LITIGATION_HOLDS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze(
    Object.fromEntries(
      TABLES.filter((table) => table.exportClass !== "never" && table.derivedFrom.length === 0).map((table) => [
        table.name,
        SAYS_NOTHING,
      ]),
    ),
  ),
  accounts: () => ({ items: [], texts: [] }),
});

const BATCH = 200;
/** A release cut off as the copy was made is finished here: to clear a project once more does no harm. */
const clearAnew = (state: State): void =>
  void state.transact(null, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${CLEARING} (hold, project) SELECT thing, project FROM ${HOLD} WHERE on_is IN ('project', 'case') AND thing IN (SELECT thing FROM ${DEED} WHERE did = 'released') ON CONFLICT (hold) DO NOTHING`,
    );
    return accept(true);
  });

/** That this is a copy put back, and since when: what was locked for a hold placed before stayed where the copy was taken. */
const PUT_BACK = "put-back";
export const putBackAt = (state: State): string | null => state.kept(PUT_BACK);

/** The docket's feed is read again from its start, and each feed of removals passed over to its end. A call does one
 *  batch of one feed, and answers which feed comes next: the docket's, then each source by its place. */
export const litigationHoldsRebuild: typeof C.litigationHoldsRebuild = (handle) => {
  const state = State.of(handle);
  return {
    owner: PACKAGE_NAME,
    tables: [FILING_MARKED.name],
    inPart: [CLEARING.name, KEPT.name],
    rebuild: (after) => {
      const names = [...state.removals.keys()];
      if (after === null) {
        forgetMarks(state);
        clearAnew(state);
        state.transact(null, (tx) => {
          keep(tx, PUT_BACK, state.instant());
          return accept(true);
        });
        return "docket";
      }
      const at = after === "docket" ? -1 : Number(after);
      const name = names[at];
      const isMore = at < 0 ? takeMarks(state, BATCH) : name !== undefined && skipRemovals(state, name, BATCH);
      if (isMore) return after;
      return at + 1 < names.length ? String(at + 1) : null;
    },
  };
};

/** What is seen by somebody of none of those projects, and names one of the documents. A case may be published, which
 *  the whole team then sees, so that a hold on one is always counted. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const holdsResting: typeof C.holdsResting = (handle) => (documents, within) => {
  const state = State.of(handle);
  const isOutside = (project: string | null) => project === null || !(within as readonly string[]).includes(project);
  const named = new Set<string | null>(documents);
  const pressure = state
    .rows(sql`SELECT thing, project, document FROM ${PRESSURE} WHERE document IS NOT NULL`)
    .filter(({ document, project }) => named.has(String(document)) && isOutside(project as string | null))
    .map(({ thing }) => String(thing) as Id<string>);
  const holds = holdsHeld(state)
    .filter(({ on, project }) => "case" in on || isOutside(project))
    .filter(({ notices }) => notices.some(({ document }) => document !== null && named.has(document)))
    .map(({ hold }) => hold);
  return [...pressure, ...holds];
};
