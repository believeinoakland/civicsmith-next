// The consumer `held-references`: each published finding is linked to the question it was divided from, or beside, once
// that question is a finding of a published edition. The later of the two editions to come out is a move of the published
// record either way, so whatever is held is looked at anew after each edition, and never else.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type { PublishedPosition } from "@civicsmith/slice-public-docket";
import { editionsOfFinding, type LinkAs, linkPublished, movesAfter } from "@civicsmith/slice-publication";
import { publicSince, type Signing, signingsOf } from "./signings.ts";
import { runIn, type State } from "./state.ts";
import { KEPT, REFERENCE } from "./tables.ts";
import { accept, must } from "./values.ts";

/** The moves of the published record read of one project in a firing, and the links made. */
const MOVES = 200;
const LINKS = 100;
/** The name under which the position is kept up to which all that a project holds was looked at. */
const LOOKED = "published_moves";

type Reference = {
  readonly signing: Signing;
  readonly finding: Id<"INQ">;
  readonly other: Id<"INQ">;
  readonly as: LinkAs;
};
/** What a project holds of its published editions, the longest held first. */
function heldOf(state: State, project: Id<string>): readonly Reference[] {
  const rows = state.rows(
    project,
    sql`SELECT * FROM ${REFERENCE} WHERE project = ${project} AND linked_at IS NULL ORDER BY place, finding, other`,
  );
  if (rows.length === 0) return [];
  const published = new Map(
    signingsOf(state, project)
      .filter((one) => one.stoppedAt === null && publicSince(state, one) !== null)
      .map((one) => [one.place, one] as const),
  );
  return rows.flatMap((row) => {
    const signing = published.get(Number(row.place));
    if (signing === undefined) return [];
    const { finding, other, link_as: as } = row;
    return [{ signing, finding: String(finding), other: String(other), as: String(as) } as unknown as Reference];
  });
}
function lookedAt(state: State, project: Id<string>): PublishedPosition | null {
  const [row] = state.rows(project, sql`SELECT value FROM ${KEPT} WHERE project = ${project} AND name = ${LOOKED}`);
  return row === undefined ? null : (String(row.value) as PublishedPosition);
}

type Due = { readonly project: Id<string>; readonly held: readonly Reference[]; readonly since: Instant };
/** Each project that holds something and of which something was published since it was looked at, the one that has held
 *  longest first. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
const dueNow = (state: State): readonly Due[] =>
  state.given
    .everyProject()
    .flatMap((project: Id<string>) => {
      const held = heldOf(state, project);
      const [longest] = held;
      if (longest === undefined) return [];
      const isMoved = movesAfter(state.given.publication, lookedAt(state, project), 1).items.length > 0;
      return isMoved ? [{ project, held, since: longest.signing.signedAt }] : [];
    })
    .sort((a, b) => compareInstants(a.since, b.since));

/** Links what a project holds of a question that is published by now, to the edition in which it first came out, so
 *  that a run repeated links it to the same one; and answers how many it linked, at most as many as given. */
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
function link(state: State, { project, held }: Due, most: number): number {
  const { publication } = state.given;
  const first = new Map<string, ReturnType<typeof editionsOfFinding>["items"][number] | undefined>();
  let linked = 0;
  for (const { signing, finding, other, as } of held) {
    if (linked >= most) break;
    if (!first.has(other)) first.set(other, editionsOfFinding(publication, other, null, null, 1).items[0]);
    const to = first.get(other)?.at;
    if (to === undefined) continue;
    const made = linkPublished(publication, { at: signing.as, finding, as, to: { ...to, finding: other } });
    if (!made.ok) continue;
    const { linkedAt } = made.value;
    state.transact(project, null, (tx) => {
      runIn(
        tx,
        sql`UPDATE ${REFERENCE} SET linked_at = ${linkedAt} WHERE project = ${project} AND place = ${signing.place} AND finding = ${finding} AND other = ${other}`,
      );
      return accept(true);
    });
    linked += 1;
  }
  return linked;
}

export const referencesConsumer = (state: State): ConsumerSpec => ({
  name: "held-references",
  // Beside `case-publishing`, after whatever publishes.
  phase: must(parsePhase(8), "the phase"),
  // canon:hbms06 — An idle consumer contributes nothing and cannot hold the alarm open
  wake: (now) => (dueNow(state).length > 0 ? now : null),
  due: (now) => (dueNow(state).length > 0 ? now : null),
  holdsItself: false,
  async run() {
    const due = dueNow(state);
    let left = LINKS;
    const failed: unknown[] = [];
    /** Links what one project holds, as far as what was read of the record goes. */
    const look = (one: Due) => {
      const { items, next } = movesAfter(state.given.publication, lookedAt(state, one.project), MOVES);
      if (items.some((move) => "happened" in move && move.happened === "published")) left -= link(state, one, left);
      // Whatever a full batch left unlinked is looked at again from the same position.
      if (left <= 0) return;
      // canon:18rb1g — The marker that says a piece of work is complete is written last
      if (next !== null)
        state.transact(one.project, null, (tx) => {
          runIn(
            tx,
            sql`INSERT INTO ${KEPT} (project, name, value) VALUES (${one.project}, ${LOOKED}, ${next}) ON CONFLICT (project, name) DO UPDATE SET value = excluded.value`,
          );
          return accept(true);
        });
    };
    for (const one of due) {
      if (left <= 0) break;
      try {
        look(one);
      } catch (error) {
        // A project that throws stops none of the others, and is told of once they are done.
        failed.push(error);
      }
    }
    if (failed.length > 0) throw failed[0];
    return { endedRows: due.length > 0 };
  },
});
