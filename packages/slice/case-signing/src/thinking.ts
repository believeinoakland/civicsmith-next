// What was judged of a project's thinking, and what its published cases withhold the source of (rule: what was judged of
// a thing). Whatever is asked of it is asked here.
import { compareInstants, type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { PreparedCase } from "@civicsmith/slice-case-preparation";
import { publicSince, signingsOf, withheldBy } from "./signings.ts";
import type { State } from "./state.ts";
import { JUDGMENT } from "./tables.ts";

/** An edition a project published: since when, how far its publisher opened the project, and what it withholds. One
 *  withdrawn since still counts. */
export type Published = {
  readonly at: Instant;
  readonly opens: PreparedCase["opens"];
  readonly withheld: readonly Sha256Hex[];
};
/** Every edition of a project that is public, by the published record. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export const publishedOf = (state: State, project: Id<string>): readonly Published[] =>
  signingsOf(state, project).flatMap((signing) => {
    const at = signing.stoppedAt === null ? publicSince(state, signing) : null;
    return at === null ? [] : [{ at, opens: signing.opens, withheld: withheldBy(state, signing) }];
  });

/** Whether what a case opens to the public has moved since the instant it was prepared, by which its text was composed
 *  over what stood before: a thing was judged to tell of a source, in that very instant included, or an edition was
 *  published that withholds one which this case, by the digests given, does not. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
// canon:50fjkk — Opened to the public, a hidden project's thinking crosses with the signed case, labeled as thinking and never relied on
export function movedSince(
  state: State,
  { project, opens, at }: PreparedCase,
  withheld: readonly Sha256Hex[],
): boolean {
  if (opens !== "public") return false;
  const since = (then: Instant) => compareInstants(then, at) >= 0;
  const judged = state.rows(
    project,
    sql`SELECT at FROM ${JUDGMENT} AS last WHERE project = ${project} AND tells = 1 AND NOT EXISTS (SELECT 1 FROM ${JUDGMENT} AS later WHERE later.project = last.project AND later.thing = last.thing AND later.place > last.place)`,
  );
  if (judged.some((row) => since(String(row.at) as Instant))) return true;
  const its = new Set(withheld);
  return publishedOf(state, project).some((one) => since(one.at) && one.withheld.some((digest) => !its.has(digest)));
}
