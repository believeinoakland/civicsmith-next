// What is said beside a side wherever it is shown, worked out at each showing from the candidates it is a side of, and
// never written on it.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { candidateHeld, candidatesIn, isNoConflict, removedSeen, seesWhole } from "./candidate.ts";
import { isGone, namesOf, togetherOf } from "./given-way.ts";
import { holdersOf } from "./holders.ts";
import { MARKED_MAX, MARKS_MOST } from "./limits.ts";
import { type Met, markOf } from "./marking.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { amountSide, claimSide, passageSide, sideKey } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { ContradictionState, isSession, isSystem } from "./state.ts";
import { stoodBeside, stoodHere } from "./stood.ts";
import { SIDE } from "./tables.ts";
import { toldOf, unseenStanding } from "./unseen.ts";
import { plain } from "./values.ts";

/** The conflicts with a side of one of these names. */
const withSides = ({ state }: Eyes, keys: readonly string[]): readonly Met[] =>
  state
    .rows(
      sql`SELECT DISTINCT candidate, side FROM ${SIDE} WHERE side_key IN (SELECT value FROM json_each(${JSON.stringify(keys)})) ORDER BY candidate, side`,
    )
    .flatMap((row) => {
      const one = candidateHeld(state, String(row.candidate));
      return one === null || isNoConflict(one) ? [] : [{ one, name: row.side === "b" ? "b" : "a" } as const];
    });

/** The candidates a side is a side of, whoever may see them: a conclusion also by the claim of the version it stands
 *  on, whose words it is; and a passage by those it lies in and those in it. */
export function sidedBy(eyes: Eyes, side: C.Side): readonly Met[] {
  const { state } = eyes;
  const keys = [sideKey(side)];
  if ("conclusion" in side) keys.push(sideKey(claimSide(side.conclusion.question, side.conclusion.version)));
  if ("passage" in side) {
    const { document, address } = side.passage;
    // One that went with the letter's old file is known by what stands for its address, whether or not that is kept yet.
    const its = new Set(namesOf(state, side.passage).map((one) => one.address));
    const namedAs = (held: string): boolean =>
      its.size > 1 &&
      namesOf(state, { ...side.passage, address: held as typeof address }).some((one) => one.address === address);
    for (const row of state.rows(
      sql`SELECT DISTINCT side_key, address FROM ${SIDE} WHERE kind = 'passage' AND document = ${document}`,
    )) {
      const held = String(row.address);
      if (its.has(held as typeof address) || namedAs(held)) keys.push(String(row.side_key));
      else if (eyes.isWithin(passageSide(document, held), side)) keys.push(String(row.side_key));
    }
  }
  return withSides(eyes, keys);
}
/** The conflicts on an amount that whoever cites a passage rests on by it, since an amount is cited by nothing else. */
export function amountsOn(eyes: Eyes, passage: C.Side): readonly Met[] {
  const document = eyes.documentOf(passage);
  const near = JSON.stringify(document === null ? [] : candidatesIn(eyes.state, [document]));
  const rows = eyes.state.rows(
    sql`SELECT DISTINCT side_key, fact FROM ${SIDE} WHERE kind = 'amount' AND candidate IN (SELECT value FROM json_each(${near}))`,
  );
  const on = rows.filter(({ fact }) => eyes.restsOn(passage, amountSide(String(fact))));
  return withSides(
    eyes,
    on.map((row) => String(row.side_key)),
  );
}
/** The conflicts of a letter that whoever cites a passage of its old file may have rested on, and that nothing tells any
 *  more: on another passage that went with it, which may have overlapped, or, with `amounts`, on an amount. */
// canon:tnxf4b — The removal of cited material is never silent
export function lostOn(eyes: Eyes, cited: C.Side, met: readonly Met[], amounts: boolean): readonly Met[] {
  const { state, whole } = eyes;
  if (!("passage" in cited) || whole.placeOf(cited) !== null) return [];
  const { document } = cited.passage;
  const known = new Set(met.map(({ one }) => one.id));
  return candidatesIn(state, [document]).flatMap((id): readonly Met[] => {
    const one = candidateHeld(state, id);
    if (one === null || known.has(one.id) || isNoConflict(one) || !isGone(state, document, one.at)) return [];
    const name = (["a", "b"] as const).find((each) => {
      const side = one[each];
      const isKind = "passage" in side || (amounts && "amount" in side);
      return isKind && whole.documentOf(side) === document && !whole.isHeld(side);
    });
    return name === undefined || !seesWhole(eyes, one) ? [] : [{ one, name }];
  });
}
/** The conflicts on any portion of a norm, on which whoever cites the whole of it rests. */
export const portionsOf = (eyes: Eyes, norm: string): readonly Met[] =>
  withSides(
    eyes,
    eyes.state.rows(sql`SELECT DISTINCT side_key FROM ${SIDE} WHERE norm = ${norm}`).map((row) => String(row.side_key)),
  );

/** The marks of a conflict whose other side the call may not see, one for each of the caller's projects that holds this
 *  one. They are for a member's own session. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
function unseenMarks(eyes: Eyes, { one, name }: Met): readonly C.SideMark[] {
  if (!isSession(eyes.ctx)) return [];
  return holdersOf(eyes.whole, one[name])
    .filter(({ project }) => eyes.takesPart(project))
    .flatMap(({ project }): readonly C.SideMark[] => {
      const told = toldOf(eyes, one, project);
      if (told === null || told.seesBoth || told.name !== name) return [];
      const standing = unseenStanding(told);
      if (standing === "ended") return [];
      return [{ candidate: one.id, mark: standing === "stands" ? "unseen" : "found_wrong_unseen", project }];
    });
}

/** The order marks are answered in: a duty's first. */
const RANK: Readonly<Record<C.SideMark["mark"], number>> = {
  in_tension: 0,
  unseen: 1,
  explained: 2,
  stale: 3,
  found_wrong_unseen: 4,
  held_irreconcilable: 5,
  qualified: 6,
  plurality: 7,
  lead: 8,
};

// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
// canon:8ghvb1 — Undetermined is a first-class answer
function marksOf(
  eyes: Eyes,
  side: C.SideRestedOn | null,
  conflicts: readonly Met[],
  lost: readonly Met[],
  stood: readonly RemovedNote[],
): C.SideMarks {
  const isWholeNorm = side !== null && "rule" in side && side.rule.portion === null;
  const isInKept = side !== null && !isWholeNorm && eyes.isInKept(side as C.Side);
  const removed = [stood];
  const met = conflicts.flatMap((one) => {
    if (!seesWhole(eyes, one.one)) return unseenMarks(eyes, one);
    const mark = markOf(eyes, one);
    if (mark === null) return [];
    removed.push(removedSeen(eyes, one.one.id));
    return [mark];
  });
  for (const one of lost) if (markOf(eyes, one) !== null) removed.push(removedSeen(eyes, one.one.id));
  const went = togetherOf(removed);
  // A passage in which both sides of one candidate lie has a mark that is the same of either once.
  const marks = [...new Map(met.map((mark) => [canonicalJson(plain(mark)), mark])).values()];
  marks.sort((one, other) => RANK[one.mark] - RANK[other.mark]);
  // What the system's own call reads is shown to nobody, and what is told by it may turn on any one of them.
  const most = isSystem(eyes.ctx) ? marks.length : MARKS_MOST;
  return {
    marks: marks.slice(0, most),
    more: marks.length > most,
    ...(went.length > 0 && { removed: went }),
    ...(isInKept && { membersOnly: true }),
  };
}

export async function marksRun(
  state: ContradictionState,
  ctx: CallContext,
  { sides }: { readonly sides: readonly C.SideAsked[] },
): Answer<readonly C.SideMarks[], ArgumentsMalformed | C.SidesOver> {
  if (sides.length > MARKED_MAX) return refuse("sides_over");
  const eyes = new Eyes(state, ctx);
  const here = stoodHere(eyes);
  return accept(
    sides.map((asked) => {
      const side = eyes.named(asked);
      if (side === null) return marksOf(eyes, null, [], [], []);
      const met = sidedBy(eyes, side);
      return marksOf(eyes, side, met, lostOn(eyes, side, met, false), stoodBeside(eyes, here, side, false));
    }),
  );
}

/** The conflicts on what a leg names, all of it. Of a norm named whole each portion is judged by itself, so that one the
 *  call may not see puts no mark on it. */
function restedOn(eyes: Eyes, side: C.SideRestedOn): readonly Met[] {
  if ("rule" in side && side.rule.portion === null) return portionsOf(eyes, side.rule.norm);
  const named = side as C.Side;
  if (!eyes.sees(named)) return [];
  return "passage" in named ? [...sidedBy(eyes, named), ...amountsOn(eyes, named)] : sidedBy(eyes, named);
}

export function tensionsOn(
  contradictions: C.Contradictions,
  ctx: CallContext,
  sides: readonly C.SideRestedOn[],
): readonly C.SideMarks[] {
  if (sides.length > MARKED_MAX)
    throw new TypeError("contradiction: more sides were asked about than one asking takes");
  const eyes = new Eyes(ContradictionState.of(contradictions), ctx);
  const here = stoodHere(eyes);
  return sides.map((side) => {
    const met = restedOn(eyes, side);
    const lost = "passage" in side && eyes.sees(side) ? lostOn(eyes, side, met, true) : [];
    return marksOf(eyes, side, met, lost, stoodBeside(eyes, here, side, true));
  });
}
