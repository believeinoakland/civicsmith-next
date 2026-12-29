// What is done as a document is taken away, or is to be limited: what was drawn from one that is expunged goes with it;
// and what met one, and is seen by others than those it would be limited to, is named.
import type { DocumentForgetter } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { expunge, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ASKED_MOST, isSeenOutside, kindOf, runIn, State } from "./state.ts";
import { LEFT_OUT, LOOK, PORTAL, RECORD } from "./tables.ts";
import { must, pieces } from "./values.ts";

/** Removes what is drawn from a document: what it listed, the records it gave, and the rows of it left out. The looks
 *  that met it name it still, by its id alone. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:sygewt — Every look is recorded, including one that found nothing
export const forget =
  (state: State): DocumentForgetter =>
  (tx, document, ground, by, hold) => {
    const own = state.join(tx);
    for (const table of [PORTAL, RECORD, LEFT_OUT])
      if (runIn(own, sql`SELECT 1 AS held FROM ${table} WHERE document = ${document} LIMIT 1`).length > 0)
        must(expunge(own, table, { document }, ground, by, hold), "removing what a document gave");
  };

/** The slot is asked here with nothing caught: where it can't be told who sees something, nothing may be limited. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const followsResting: typeof C.followsResting = (handle) => {
  const state = State.of(handle);
  return (documents, within) => {
    const asked = JSON.stringify(documents);
    const met = state
      .rows(
        sql`SELECT followed FROM ${LOOK} WHERE document IN (SELECT value FROM json_each(${asked}))
            UNION SELECT followed FROM ${LOOK} WHERE before IN (SELECT value FROM json_each(${asked}))`,
      )
      .map((row) => String(row.followed) as C.FollowedId);
    const { source } = state;
    if (source === null) return met.length === 0 ? [] : null;
    /** Those of some ids that rest on one of the documents, and are seen by others. */
    const outside = (ids: readonly C.FollowedId[], rests: (one: C.Followed) => boolean): readonly Id<string>[] =>
      pieces(ids, ASKED_MOST)
        .flatMap((some) => source.standing(some))
        .filter((one): one is C.Followed => one !== null && rests(one) && isSeenOutside(one, within))
        .map(({ followed }) => followed);
    const found = new Set(outside(met, () => true));
    // A policy's watch rests on the copy its text was read from, though no look may have met it yet.
    for (let after: C.FollowedId | null = null; ; ) {
      const page: readonly C.FollowedId[] = source.kept(after, ASKED_MOST);
      const policies = page.filter((id) => kindOf(id) === "policies");
      for (const id of outside(policies, ({ reads }) => reads.of === "policy" && documents.includes(reads.text)))
        found.add(id);
      after = page.at(-1) ?? null;
      if (after === null) return [...found];
    }
  };
};
