// What the packages above ask by the handle: what changed between two sides; and the reader the composition root gives
// capture of what rests here on a document.
import type { RestingReader } from "@civicsmith/intake-withholding";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Candidate, candidateHeld, candidateRead, isNoConflict, seesWhole, standingOf } from "./candidate.ts";
import { FEED_MOST } from "./limits.ts";
import { Eyes } from "./sight.ts";
import { ContradictionState } from "./state.ts";
import { ACT, ASKING, CANDIDATE, CHANGED, EVIDENCE, LOST, SIDE } from "./tables.ts";
import { limitOf } from "./values.ts";

// canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function contradictionsChangedAfter(
  contradictions: C.Contradictions,
  after: C.ContradictionPosition | null,
  limit: number,
) {
  const state = ContradictionState.of(contradictions);
  const rows = state.rows(
    sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const whole = Eyes.whole(state);
  const readFrom = (side: C.Side) => ("amount" in side ? whole.documentsOf(side) : []);
  const changes = rows.flatMap((row): readonly C.ContradictionChanged[] => {
    const one = candidateHeld(state, String(row.candidate));
    if (one === null || one.hides || isNoConflict(one) || !seesWhole(whole, one)) return [];
    const { weight, state: stands, decided } = standingOf(whole, one);
    return [
      {
        position: Number(row.position) as C.ContradictionPosition,
        candidate: one.id,
        a: one.a,
        b: one.b,
        held: { a: whole.isHeld(one.a), b: whole.isHeld(one.b) },
        readFrom: { a: readFrom(one.a), b: readFrom(one.b) },
        weight,
        state: stands,
        stale: stands === "resolved" ? (decided?.said.wrong ?? null) : null,
        raised: one.at,
        at: String(row.at) as Instant,
      },
    ];
  });
  // What is left out is passed all the same, so that a reader never stops at it.
  const last = rows.at(-1);
  return { changes, next: last === undefined ? after : (Number(last.position) as C.ContradictionPosition) };
}

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function conflictsGone(
  contradictions: C.Contradictions,
  read: ReadonlySet<C.ContradictionPosition>,
): readonly C.ConflictGone[] {
  const state = ContradictionState.of(contradictions);
  const isUnread = ({ last }: Row): boolean => last == null || !read.has(Number(last) as C.ContradictionPosition);
  const removed = state.rows(sql`SELECT raised, went, last FROM ${LOST} ORDER BY raised`).filter(isUnread);
  // One whose side is gone is answered to nobody from then on, however long its removal waits.
  const whole = Eyes.whole(state);
  const waiting = state
    .rows(
      sql`SELECT c.*, (SELECT max(position) FROM ${CHANGED} h WHERE h.candidate = c.candidate) AS last FROM ${CANDIDATE} c WHERE c.gave_way = 0 AND c.hides = 0 ORDER BY c.n`,
    )
    .filter(isUnread)
    .map(candidateRead)
    .filter((one) => !isNoConflict(one) && !seesWhole(whole, one));
  return [
    ...removed.map((row) => ({ raised: String(row.raised) as Instant, went: String(row.went) as Instant })),
    ...waiting.map((one) => ({ raised: one.at, went: null })),
  ];
}

/** Whether a member raised a conflict or did anything on it, asking to resolve it included: what a machine alone found rests on nothing. */
const isMembers = (state: ContradictionState, { id, machine }: Candidate): boolean =>
  !machine ||
  state.row(
    sql`SELECT 1 AS held FROM ${ACT} WHERE candidate = ${id} UNION SELECT 1 FROM ${ASKING} WHERE candidate = ${id}`,
  ) !== null;

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader = (contradictions: C.Contradictions): RestingReader => {
  const state = ContradictionState.of(contradictions);
  return (documents, within) => {
    const whole = Eyes.whole(state);
    /** Whether somebody outside every one of the projects may see a side. */
    const isSeenOutside = (side: C.Side): boolean => {
      const limits = whole.limitedTo(side);
      return limits === null || !limits.every((project) => within.includes(project));
    };
    const named = JSON.stringify(documents);
    return state
      .rows(
        sql`SELECT candidate FROM ${SIDE} WHERE document IN (SELECT value FROM json_each(${named})) UNION SELECT candidate FROM ${EVIDENCE} WHERE named IN (SELECT value FROM json_each(${named})) ORDER BY 1`,
      )
      .flatMap((row): readonly Id<string>[] => {
        const one = candidateHeld(state, String(row.candidate));
        if (one === null || one.hides || isNoConflict(one) || !isMembers(state, one)) return [];
        // One a side of which was expunged is told of to nobody, however long its removal waits.
        if (!seesWhole(whole, one)) return [];
        return isSeenOutside(one.a) && isSeenOutside(one.b) ? [one.id] : [];
      });
  };
};
