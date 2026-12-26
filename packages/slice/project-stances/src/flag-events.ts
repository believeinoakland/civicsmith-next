// What stands under the record's flag on something a project keeps, whichever package keeps it. The flag of a bundle in a
// project's scope has the instant of the replay that set it, by which no act on a question can be found. So the replay
// keeps when each cascade was set off (`keepReplayed`), and by that `slice/question-reading` says who may be told.
import { canonicalJson, type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import { type CascadeEvent, type CascadeSetOff, flagOn, type ReevaluationFlag } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { INQUIRY_ID } from "@civicsmith/slice-inquiry";
import { movesSeen } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { runIn, State } from "./state.ts";
import { REPLAYED } from "./tables.ts";
import { must } from "./values.ts";

/** The flag on a document of a project's, or `null`. */
export const flagHeld = (state: State, project: Id<string>, bundle: Id<string>): ReevaluationFlag | null =>
  must(flagOn(state.record(project), state.given.whole(), bundle), "the flag on a document of the project's");

type Event = { readonly at: Instant; readonly event: CascadeEvent };
const eventsOf = ({ setAt, event, later }: ReevaluationFlag): readonly Event[] => [{ at: setAt, event }, ...later];

/** Keeps, in the transaction that replayed a cascade, when it was set off, by the event that each bundle's flag gained.
 *  What was kept for a flag that is gone goes. */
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
    const stand = eventsOf(flag).map(({ at: when }) => when);
    const gained = stand.at(-1) ?? flag.setAt;
    runIn(
      tx,
      sql`DELETE FROM ${REPLAYED} WHERE bundle = ${bundle} AND gained NOT IN (SELECT value FROM json_each(${JSON.stringify(stand)}))`,
    );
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

// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export const flagEventsSeen: typeof C.flagEventsSeen = (stances, ctx, project, flag) => {
  const state = State.of(stances);
  const { reading, whole } = state.given;
  const found = new Map<string, C.FlagEventSeen>();
  for (const one of eventsOf(flag)) {
    const { at, event } = one;
    const add = (setOff: Instant | null, seen: C.FlagEventSeen["seen"]): void => {
      const name = sha256(canonicalJson(["flagged", event.source, event.cause, at, setOff])).slice(0, 32);
      if (!found.has(name)) found.set(name, { name, at, event, seen });
    };
    const setOff = setOffOf(state, project, flag.bundle, one);
    if (!isActOnQuestion(event)) for (const when of setOff.length > 0 ? setOff : [null]) add(when, "not_asked");
    else if (setOff.length === 0) add(null, "nobody");
    else {
      const told = movesSeen(reading, ctx, event.source, setOff);
      const byAnybody = movesSeen(reading, whole(), event.source, setOff);
      setOff.forEach((when, i) => {
        add(when, told[i] === "seen" ? "seen" : byAnybody[i] === "seen" ? "withheld" : "nobody");
      });
    }
  }
  return [...found.values()];
};
