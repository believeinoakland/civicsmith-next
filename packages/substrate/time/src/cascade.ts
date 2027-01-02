// Setting off `kernel/record`'s cascade when an event's date moves or a participant is corrected: every bundle with an
// edge to the event, held where time's hold is, is flagged in the same commit. The record keeps every such cascade in
// its feed, from which the owners of what other scopes hold, which time's commit cannot reach, replay it there.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cascade } from "@civicsmith/kernel-record";
import { type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CascadeReach, EventId, ParticipantId } from "../contract.ts";
import { standingTo } from "./apart.ts";
import { eventIdOf } from "./events.ts";
import { keepReaders, type Readers } from "./moves-seen.ts";
import { must } from "./outcome.ts";
import { knownAs } from "./put-right.ts";
import { text } from "./shapes.ts";
import { runIn, type TimeState } from "./state.ts";
import { EVENT } from "./tables.ts";

/** One fact whose dependents a cascade is set off over: a moved event, by every id that gives its date (`idsOfEvent`),
 *  and whether the caller is told of it; one that gained or lost somebody, or that was parted from another, so too; one of
 *  which something was withdrawn or brought back, or that is linked to it, and whom that names, each by itself; or a
 *  corrected participant with its event. `readers` are those it is told to
 *  whenever it is asked later. */
export type Moved =
  | {
      readonly event: EventId;
      readonly cause: "date_moved" | "participant_corrected" | "event_withdrawn";
      readonly ids: readonly (EventId | ParticipantId)[];
      readonly isTold: boolean;
      readonly readers: Readers;
    }
  | {
      readonly fact: ParticipantId;
      readonly event: EventId;
      readonly cause: "participant_corrected";
      readonly readers: Readers;
    };

/** Every id that a standing event answers to: its own, and those of the events absorbed into it, however far back. What
 *  cites one of those reads this event by it. */
export const idsOfEvent = (tx: Transaction, event: EventId): readonly EventId[] =>
  runIn(tx, answeringTo(event)).map(({ id }) => text(id) as EventId);
/** The same, as a read asks that writes nothing. */
export const idsRead = (state: TimeState, event: EventId): readonly EventId[] =>
  state.rows(answeringTo(event)).map(({ id }) => text(id) as EventId);
const answeringTo = (event: EventId): Statement =>
  sql`WITH RECURSIVE one (id) AS (SELECT ${event} UNION SELECT e.id FROM ${EVENT} e JOIN one ON e.absorbed_into = one.id) SELECT id FROM one ORDER BY id <> ${event}, id`;

/** Sets off the cascade over each fact, in the caller's transaction, and answers what it reached: a moved event's
 *  dependents, by whichever of its ids they cite it; a corrected participant's, and its event's, which may rest on who
 *  took part without citing the participant; and those of an event that was parted, or that gained or lost somebody. Of a date that only what is hidden from the caller tells of (`isTold`)
 *  nothing is answered, nor of what is another event to the caller than the one it was joined to (`standingTo`). Whom each is told to is kept with it (`keepReaders`). The dependents the record names in another
 *  team-wide scope, which this commit cannot flag, are answered beside the flagged ones. No project scope is read in
 *  time's commit, so every fact is also answered unreached in another scope, which the record's feed carries each to. */
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
// canon:tnxf4b — The removal of cited material is never silent
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function setOff(state: TimeState, tx: Transaction, ctx: CallContext, moved: readonly Moved[]): CascadeReach {
  const flagged = new Set<string>();
  const named = new Set<string>();
  const beyond = new Set<EventId | ParticipantId>();
  const isTheirs = (id: string): boolean => eventIdOf(id) === null || standingTo(state, ctx, id) !== null;
  for (const one of moved) {
    const isOfEvent = "ids" in one;
    const isTold = !isOfEvent || one.isTold;
    const facts = isOfEvent ? one.ids : [one.fact];
    const sources = isOfEvent ? one.ids : [one.fact, ...idsOfEvent(tx, one.event)];
    const readers = one.cause === "date_moved" ? one.readers : { ...one.readers, cause: one.cause };
    for (const source of sources) {
      const since = state.now();
      const reached = must(
        cascade(state.record, tx, ctx, { cause: one.cause, source: source as Id<string> }),
        "the cascade over a held event or participant",
      );
      keepReaders(tx, source, { since, until: state.now() }, readers);
      if (!isTold || !isTheirs(source)) continue;
      for (const bundle of reached.flagged) flagged.add(bundle);
      for (const bundle of reached.unreached) named.add(bundle);
    }
    // Each event by the id that the caller knows it by, once, since a second would tell that another was joined into it.
    if (isTold)
      for (const fact of facts.filter(isTheirs)) beyond.add(knownAs(state, ctx, fact) as EventId | ParticipantId);
  }
  return {
    flagged: [...flagged].sort() as Id<string>[],
    named: [...named].filter((bundle) => !flagged.has(bundle)).sort() as Id<string>[],
    unreached: [...beyond].map((fact) => ({ fact, why: "other_scope" })),
  };
}

/** What nothing moved answers. */
export const NOTHING_MOVED: CascadeReach = { flagged: [], named: [], unreached: [] };
