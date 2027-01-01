// What stands under the record's flag on something a project keeps, whichever package keeps it. The flag of a bundle in a
// project's scope has the instant of the replay that set it, by which whoever set the cascade off can't find it. So the replay
// keeps when each cascade was set off (`keepReplayed`), and by that `slice/question-reading` says who may be told: of an
// event while the flag stands, and of a member's look at it for as long as that is kept.
import { canonicalJson, type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CascadeEvent, type CascadeSetOff, flagOn, type ReevaluationFlag } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { INQUIRY_ID } from "@civicsmith/slice-inquiry";
import { isFlagEventTold, movesOn } from "@civicsmith/slice-question-reading";
import { eventMovesOn } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { eyesOf } from "./gate.ts";
import { questionSeen, thingsSeen } from "./seen.ts";
import { runIn, State } from "./state.ts";
import { REPLAYED } from "./tables.ts";
import { must } from "./values.ts";

/** The flag on a document of a project's, or `null`. */
export const flagHeld = (state: State, project: Id<string>, bundle: Id<string>): ReevaluationFlag | null =>
  must(flagOn(state.record(project), state.given.whole(), bundle), "the flag on a document of the project's");

type Event = { readonly at: Instant; readonly event: CascadeEvent };
const eventsOf = ({ setAt, event, later }: ReevaluationFlag): readonly Event[] => [{ at: setAt, event }, ...later];

/** Keeps, in the transaction that replayed a cascade, when it was set off, by the event that each bundle's flag gained.
 *  It is kept once the flag is gone, too, since who may be told of a look at it is judged by what it settled. */
// canon:cqpe2q — A cascade flags every direct dependent
export function keepReplayed(
  state: State,
  tx: Transaction,
  project: Id<string>,
  { event, at }: CascadeSetOff,
  flagged: readonly Id<string>[],
): void {
  for (const bundle of flagged) {
    const flag = flagHeld(state, project, bundle);
    if (flag === null) throw new TypeError("project-stances: a bundle that a replay flagged has no flag");
    // Oldest first, as they came, so the last is this one, even where the clock was set back meanwhile.
    const gained = eventsOf(flag).at(-1)?.at ?? flag.setAt;
    runIn(
      tx,
      sql`INSERT INTO ${REPLAYED} (project, bundle, gained, source, cause, set_off) VALUES (${project}, ${bundle}, ${gained}, ${event.source}, ${event.cause}, ${at}) ON CONFLICT DO NOTHING`,
    );
  }
}
/** When each cascade that brought an event was set off: several where they were replayed at one instant, and none where
 *  no replay brought it. */
const setOffOf = (state: State, project: Id<string>, bundle: Id<string>, { at, event }: Event): readonly Instant[] =>
  state
    .rows(
      project,
      sql`SELECT set_off FROM ${REPLAYED} WHERE bundle = ${bundle} AND gained = ${at} AND source = ${event.source} AND cause = ${event.cause} ORDER BY set_off`,
    )
    .map((row) => String(row.set_off) as Instant);

/** An event's name: a digest of what came under the flag, when, and which cascade brought it. */
const nameOf = ({ at, event }: Event, setOff: Instant | null): string =>
  sha256(canonicalJson(["flagged", event.source, event.cause, at, setOff])).slice(0, 32);
/** A cascade as it was set off: what it was over, its cause and its instant. */
type MoveSetOff = CascadeEvent & { readonly at: Instant };
/** Who set a cascade off and says whom it is told to, where sight of its source doesn't settle that. */
function setOffBy({ cause, source }: CascadeEvent): "time" | "question" | null {
  if (cause === "date_moved" || cause === "participant_corrected" || cause === "event_withdrawn") return "time";
  return cause === "source_status" && parseId(INQUIRY_ID, source).ok ? "question" : null;
}
/** Whether a call may be told that a cascade was set off. */
function moveTold({ given: { reading, whole } }: State, ctx: CallContext, move: MoveSetOff): C.FlagEventSeen["seen"] {
  if (setOffBy(move) === null) return "not_asked";
  if (isFlagEventTold(reading, ctx, move)) return "seen";
  return isFlagEventTold(reading, whole(), move) ? "withheld" : "nobody";
}
/** By what whoever is told of a cascade is judged, by id. */
function turnsOn({ given: { reading, time } }: State, move: MoveSetOff): readonly string[] {
  const { source, at } = move;
  const by = setOffBy(move);
  if (by === null) return [];
  return (by === "time" ? eventMovesOn(time, [move]) : movesOn(reading, source, [at]))[0] ?? [];
}

// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export const flagEventsSeen: typeof C.flagEventsSeen = (stances, ctx, project, flag) => {
  const state = State.of(stances);
  const found = new Map<string, C.FlagEventSeen>();
  for (const one of eventsOf(flag)) {
    const { at, event } = one;
    const add = (setOff: Instant | null, seen: C.FlagEventSeen["seen"]): void => {
      const name = nameOf(one, setOff);
      if (!found.has(name)) found.set(name, { name, at, event, seen });
    };
    const setOff = setOffOf(state, project, flag.bundle, one);
    // Of one that no replay brought nobody knows when it was set off, so nobody can be told of it where that is asked.
    if (setOff.length === 0) add(null, setOffBy(event) === null ? "not_asked" : "nobody");
    for (const when of setOff) add(when, moveTold(state, ctx, { ...event, at: when }));
  }
  return [...found.values()];
};

/** The cascades that brought events under the flag of a bundle, by the events' names. */
function movesReplayed(state: State, project: Id<string>, bundle: Id<string>): ReadonlyMap<string, MoveSetOff> {
  const moves = new Map<string, MoveSetOff>();
  for (const row of state.rows(project, sql`SELECT * FROM ${REPLAYED} WHERE bundle = ${bundle}`)) {
    const event = { source: row.source, cause: row.cause } as CascadeEvent;
    const setOff = String(row.set_off) as Instant;
    moves.set(nameOf({ at: String(row.gained) as Instant, event }, setOff), { ...event, at: setOff });
  }
  return moves;
}

/** `flagLookSeen`, which goes by it; or, of a look on a conclusion (`isOnAny`), which settles causes that no replay brought
 *  too, whether the call may be told of what a replay did, and `withheld` where it settled others alone. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export function lookSeen(
  stances: C.ProjectStances,
  ctx: CallContext,
  project: Id<string>,
  bundle: Id<string>,
  settled: readonly string[],
  isOnAny: boolean,
): C.FlagLookSeen {
  const state = State.of(stances);
  const moves = movesReplayed(state, project, bundle);
  const eyes = eyesOf(state, ctx, project);
  const seen = settled.map((name): C.FlagLookSeen => {
    const move = moves.get(name);
    // One that no replay brought was set off in the project itself, over what is the project's own.
    if (move === undefined) return isOnAny ? "withheld" : "seen";
    const told = moveTold(state, ctx, move);
    if (told === "withheld" || told === "nobody") return told;
    const source = eyes.ok ? questionSeen(state, eyes.value, move.source) : "withheld";
    return source === "untold" ? "nobody" : source === "seen" || source === "gone" ? "seen" : "withheld";
  });
  return seen.includes("seen") ? "seen" : seen.includes("withheld") ? "withheld" : "nobody";
}
export const flagLookSeen: typeof C.flagLookSeen = (stances, ctx, project, bundle, settled) =>
  lookSeen(stances, ctx, project, bundle, settled, false);

// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const flagLookPurged: typeof C.flagLookPurged = (stances, project, bundle, settled, purged) => {
  const state = State.of(stances);
  const { whole } = state.given;
  if (thingsSeen(stances, whole(), [purged])[0] !== "untold") return false;
  const moves = movesReplayed(state, project, bundle);
  const isOnIt = settled.some((name) => {
    const move = moves.get(name);
    if (move === undefined) return false;
    return move.source === purged || turnsOn(state, move).includes(purged);
  });
  return isOnIt && flagLookSeen(stances, whole(), project, bundle, settled) === "nobody";
};
