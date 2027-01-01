// What is told onward: the feed of what happened to determinations, and that of the expungings a hold didn't stop.
// Both are written in the transaction that writes what they tell of.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type ExpungeGround, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { isUnpublished, pinPublished } from "./findings.ts";
import { latestLook, restsAt } from "./kept.ts";
import { idOf, keep, runIn, State } from "./state.ts";
import { CHANGED, RESTS, UNDER_HOLD } from "./tables.ts";
import { limitOf } from "./values.ts";

const LAST = "last position";
/** The next position of either feed. It is made of the clock, so that it is past every one given before in a copy put
 *  back too, in which neither feed nor the last position is; and it never stands still where the clock does. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
function nextPosition(state: State, tx: Transaction): number {
  const next = Math.max(Number(state.kept(LAST) ?? 0) + 1, state.given.clock.now() * 1000);
  keep(tx, LAST, next);
  return next;
}
/** Tells of a determination, by the values of `EFFECTS`, and whether it rests on a held finding not yet published from
 *  then on. So whatever changes what it rests on is written before it is told. `causes` are the acts by which a cause was
 *  said, as the feed gives them. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export function tell(
  state: State,
  tx: Transaction,
  one: { readonly determination: string; readonly project: string },
  did: C.DeterminationsChanged["did"],
  causes: readonly string[] | null = null,
): void {
  const rests = restsAt(state, latestLook(state, one.determination).act);
  const unpublished = rests.some(({ pin }) => isUnpublished(state, pin)) ? 1 : 0;
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, determination, project, did, at, unpublished, causes) VALUES (${nextPosition(state, tx)}, ${one.determination}, ${one.project}, ${did}, ${state.instant()}, ${unpublished}, ${causes === null ? null : JSON.stringify(causes)})`,
  );
}
/** Has each held finding whose case was published rest from then on on the edition, at every look, and tells it once of
 *  a determination that rested on it at the latest, one that another took the place of too. A look asks it before
 *  it is written, since nothing tells afterwards that the case was out by then; and a superseding, so that this is told
 *  while the determination is still the last of its line. */
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export function takeEditions(
  state: State,
  tx: Transaction,
  kept: { readonly determination: string; readonly project: string },
): void {
  const look = latestLook(state, kept.determination).act;
  let cameOut = false;
  for (const row of state.rows(
    sql`SELECT act, place, pin FROM ${RESTS} WHERE determination = ${kept.determination} AND arm = 'held' ORDER BY act, place`,
  )) {
    const [act, place] = [String(row.act), Number(row.place)];
    const now = pinPublished(state, String(row.pin) as C.FindingPin);
    if (now === null) continue;
    const { arm, work, finding } = now.named;
    runIn(
      tx,
      sql`UPDATE ${RESTS} SET arm = ${arm}, work = ${work}, finding = ${finding}, pin = ${now.pin} WHERE act = ${act} AND place = ${place}`,
    );
    cameOut ||= act === look;
  }
  if (cameOut) tell(state, tx, kept, "republished");
}
/** Tells that an expunging went on while a hold stood over `over`, or could not be asked; of one that no hold covered,
 *  nothing. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function tellUnderHold(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  one: { readonly project: string; readonly over: string; readonly ground: ExpungeGround; readonly hold: HoldAnswer },
): void {
  if (one.hold.stands === false) return;
  const hold = one.hold.stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, project, over, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx)}, ${one.project}, ${one.over}, ${one.ground.ground}, ${ctx.caller}, ${state.instant()}, ${hold})`,
  );
}

// ---- as they are read ----

const PAGE_MAX = 500;
/** The rows of one of the two after a position, and the position to read on from: the one given where none follows. */
function rowsAfter(state: State, table: typeof CHANGED, after: C.DeterminationsPosition | null, limit: number) {
  const rows = state.rows(
    sql`SELECT * FROM ${table} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, PAGE_MAX)}`,
  );
  const last = rows.at(-1);
  return { rows, next: last === undefined ? after : (Number(last.position) as C.DeterminationsPosition) };
}
export const determinationsChangedAfter: typeof C.determinationsChangedAfter = (handle, after, limit) => {
  const { rows, next } = rowsAfter(State.of(handle), CHANGED, after, limit);
  const changes = rows.map((row) => ({
    position: Number(row.position) as C.DeterminationsPosition,
    determination: String(row.determination) as C.DeterminationId,
    project: idOf(row.project),
    did: String(row.did) as C.DeterminationsChanged["did"],
    at: String(row.at) as Instant,
    restsOnUnpublished: row.unpublished === null ? null : row.unpublished === 1,
    causes: row.causes === null ? null : (JSON.parse(String(row.causes)) as readonly C.DeterminationActId[]),
  }));
  return { changes, next };
};
export const determinationsExpungedUnderHold: typeof C.determinationsExpungedUnderHold = (handle, after, limit) => {
  const { rows, next } = rowsAfter(State.of(handle), UNDER_HOLD, after, limit);
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.DeterminationsPosition,
    project: idOf(row.project),
    over: idOf(row.over),
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next };
};
