// The lane of the timeline: what the team did to press an office, as the call may see it (rule: what is public).
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import { eventOf, type TimelineItem } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { teamDay, zoneOf } from "./days.ts";
import { EFFECTS } from "./effects.ts";
import { endingTold } from "./exit.ts";
import { actionSeen, type Seen, seenIn } from "./eyes.ts";
import { actsDone, escalationRows } from "./listing.ts";
import { State } from "./state.ts";
import { accept } from "./values.ts";

/** What an escalation concerns, as far as the call may see it: the act that broke the norms, one merged into another
 *  being that one, and the office, by what is read in a corrected one's place. */
function concernedBy(state: State, { reader, shown }: Seen): readonly Id<string>[] {
  const { organisations, time } = state.given;
  const act = shown.at(-1)?.act;
  if (act === undefined) return [];
  const event = act.event === null ? null : eventOf(time, reader.ctx, act.event);
  const held = act.event === null ? [] : [event?.ok ? event.value.id : act.event];
  return [...held, officeReadAs(organisations, act.office)];
}
/** Whether a day falls within those asked for; one that can't be told is left in. */
const within = (day: string | null, from: string | null, to: string | null): boolean =>
  day === null || ((from === null || day >= from) && (to === null || day <= to));

// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
export const escalationTimeline: typeof C.escalationTimeline = (handle) => {
  const whole = State.of(handle);
  return (ctx, { over, from, to }) => {
    const state = whole.during(ctx);
    // An office or an event is asked for by any id that is read as it.
    const asked = new Set<string>(
      over.flatMap((id) => {
        const event = eventOf(state.given.time, ctx, id);
        return [id, officeReadAs(state.given.organisations, id as never), ...(event.ok ? [event.value.id] : [])];
      }),
    );
    const zone = zoneOf(state);
    const itemsOf = (one: Seen): readonly TimelineItem[] => {
      const concerns = concernedBy(state, one);
      if (!concerns.some((id) => asked.has(id))) return [];
      return actsDone(state, one.escalation).flatMap(({ did, at, action, ending }) => {
        const { timeline } = EFFECTS[did];
        if (timeline === "never") return [];
        if (timeline === "by_its_action" && (action === null || !actionSeen(state, one.reader, action))) return [];
        const day = teamDay(state, at as Instant);
        if (!within(day, from, to)) return [];
        const when = day === null || zone === null ? null : ({ value: day, precision: "day", zone } as const);
        // An end by its ending, where the call is told that.
        const kind = ending === null ? did : (endingTold(state, one) ?? did);
        return [
          { id: one.escalation, lane: "what_we_did", kind, when, cites: [], concerns, source: "escalations" } as const,
        ];
      });
    };
    const rows = escalationRows(state, { line: null, project: null }, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER);
    return accept(
      rows.flatMap((row) => {
        const one = seenIn(state, ctx, row);
        return one === null ? [] : itemsOf(one);
      }),
    );
  };
};
