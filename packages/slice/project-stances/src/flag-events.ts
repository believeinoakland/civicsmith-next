// What stands under the record's flag on something a project keeps, whichever package keeps it. The flag of a bundle in a
// project's scope has the instant of the replay that set it, by which no act on a question can be found. So the replay
// keeps when each cascade was set off (`keepReplayed`), and by that `slice/question-reading` says who may be told: of an
// event while the flag stands, and of a member's look at it for as long as that is kept.
import { canonicalJson, type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CascadeEvent, type CascadeSetOff, flagOn, type ReevaluationFlag } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { INQUIRY_ID } from "@civicsmith/slice-inquiry";
import { movesOn, movesSeen } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { thingsSeen } from "./seen.ts";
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

const isActOnQuestion = ({ cause, source }: CascadeEvent): boolean =>
  cause === "source_status" && parseId(INQUIRY_ID, source).ok;

/** An event's name: a digest of what came under the flag, when, and which cascade brought it. */
const nameOf = ({ at, event }: Event, setOff: Instant | null): string =>
  sha256(canonicalJson(["flagged", event.source, event.cause, at, setOff])).slice(0, 32);
/** Whether a call may be told of the acts on a question that set cascades off then, in the order given. */
function actsSeen(
  { given: { reading, whole } }: State,
  ctx: CallContext,
  question: Id<string>,
  setOff: readonly Instant[],
): readonly C.FlagLookSeen[] {
  const told = movesSeen(reading, ctx, question, setOff);
  const byAnybody = movesSeen(reading, whole(), question, setOff);
  return setOff.map((_, i) => (told[i] === "seen" ? "seen" : byAnybody[i] === "seen" ? "withheld" : "nobody"));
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
    if (!isActOnQuestion(event)) for (const when of setOff.length > 0 ? setOff : [null]) add(when, "not_asked");
    else if (setOff.length === 0) add(null, "nobody");
    else {
      const seen = actsSeen(state, ctx, event.source, setOff);
      setOff.forEach((when, i) => {
        add(when, seen[i] ?? "nobody");
      });
    }
  }
  return [...found.values()];
};

type ActOnQuestion = { readonly question: Id<string>; readonly setOff: Instant };
/** The acts on questions that brought events under the flag of a bundle, by the events' names. */
function actsReplayed(state: State, project: Id<string>, bundle: Id<string>): ReadonlyMap<string, ActOnQuestion> {
  const acts = new Map<string, ActOnQuestion>();
  for (const row of state.rows(project, sql`SELECT * FROM ${REPLAYED} WHERE bundle = ${bundle}`)) {
    const event = { source: row.source, cause: row.cause } as CascadeEvent;
    const setOff = String(row.set_off) as Instant;
    if (isActOnQuestion(event))
      acts.set(nameOf({ at: String(row.gained) as Instant, event }, setOff), { question: event.source, setOff });
  }
  return acts;
}

// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const flagLookSeen: typeof C.flagLookSeen = (stances, ctx, project, bundle, settled) => {
  const state = State.of(stances);
  const acts = actsReplayed(state, project, bundle);
  // One that is no act on a question is told to whoever is told of the flag.
  const seen = settled.map((name) => {
    const act = acts.get(name);
    return act === undefined ? "seen" : (actsSeen(state, ctx, act.question, [act.setOff])[0] ?? "nobody");
  });
  return seen.includes("seen") ? "seen" : seen.includes("withheld") ? "withheld" : "nobody";
};

// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const flagLookPurged: typeof C.flagLookPurged = (stances, project, bundle, settled, purged) => {
  const state = State.of(stances);
  const { reading, whole } = state.given;
  if (thingsSeen(stances, whole(), [purged])[0] !== "untold") return false;
  const acts = actsReplayed(state, project, bundle);
  const isOnIt = settled.some((name) => {
    const act = acts.get(name);
    if (act === undefined) return false;
    return act.question === purged || movesOn(reading, act.question, [act.setOff])[0]?.includes(purged) === true;
  });
  return isOnIt && flagLookSeen(stances, whole(), project, bundle, settled) === "nobody";
};
