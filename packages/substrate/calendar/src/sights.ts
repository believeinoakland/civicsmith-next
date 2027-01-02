// An event as each reader reads its day: by the attestation that governs among those they see, which for some is another
// than in the whole record. The overdue scan keeps what each of them goes by (`src/observed.ts`).
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import { type CallContext, type Sight, sightWithin } from "@civicsmith/kernel-ops";
import {
  type Attestation,
  type Event,
  eventListed,
  eventOffs,
  type LimitedTo,
  limitedTo,
} from "@civicsmith/substrate-time";
import type { CalendarState } from "./state.ts";

/** An event with a day, as whoever sees as much as `ctx` reads it: by which attestation, and who could see that one. */
export type DayRead = {
  readonly event: Event;
  readonly when: NonNullable<Event["when"]>;
  readonly governing: Attestation;
  readonly limited: LimitedTo;
  readonly ctx: CallContext;
};

/** The call over those of its projects, a project that it only reads being so still, with these kept away from it. */
const as = (ctx: CallContext, projects: readonly Id<string>[], keptAway: readonly Id<string>[]): CallContext => {
  const sight: Sight = { ...sightWithin(ctx.sight, projects), ...(keptAway.length > 0 && { keptAway }) };
  return { ...ctx, sight } as unknown as CallContext;
};

/** Every project that an attestation of an event, or of whether it was off, is limited to. */
const projectsOf = (state: CalendarState, ctx: CallContext, event: Event): readonly Id<string>[] => {
  const limits = event.attestations.map(({ id }) => limitedTo(state.time, id));
  const ofOffs = Object.values(eventOffs(state.time, ctx, event.id)?.limited ?? {});
  return [...new Set([...limits, ...ofOffs].flat(2))].sort();
};

/** The widest sights that are within the call's and don't see what is limited so: each is without the projects of one of
 *  its documents, or, where that is limited to several, has one of them kept away. Whoever doesn't see it sees no more
 *  than one of these. */
const without = (ctx: CallContext, to: LimitedTo, every: () => readonly Id<string>[]): readonly CallContext[] => {
  const { projects, keptAway = [] } = ctx.sight;
  const held = projects === "all" ? every() : projects;
  return to.flatMap((limit) => [
    as(
      ctx,
      held.filter((one) => !limit.includes(one)),
      keptAway,
    ),
    ...(limit.length < 2 ? [] : limit).map((away) =>
      as(
        ctx,
        held.filter((one) => one !== away),
        [...new Set([...keptAway, away])].sort(),
      ),
    ),
  ]);
};

/** In the order in which their attestations govern: one that another's sight sees, and doesn't go by, governs after it. */
function inOrder(reads: readonly DayRead[]): readonly DayRead[] {
  const left = [...reads];
  const ordered: DayRead[] = [];
  while (left.length > 0) {
    const first = left.findIndex(
      ({ governing: { id } }) =>
        !left.some(({ event, governing }) => governing.id !== id && event.attestations.some((one) => one.id === id)),
    );
    ordered.push(...left.splice(Math.max(first, 0), 1));
  }
  return ordered;
}

/** Each day that someone within the call's sight reads of an event, in the order in which they govern: a reader goes by
 *  the first whose attestation they see. One alone, read once, wherever every member sees what governs; and none after
 *  the first that every member sees. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function daysRead(state: CalendarState, ctx: CallContext, item: Id<string>): readonly DayRead[] {
  let every: readonly Id<string>[] | null = null;
  const reads: DayRead[] = [];
  const asked = new Set<string>();
  const waiting = [ctx];
  for (let own = waiting.shift(); own !== undefined; own = waiting.shift()) {
    const event = eventListed(state.time, own, item);
    const governing = event?.attestations.find((one) => one.governs);
    if (event === null || event.when === null || governing === undefined) continue;
    const limited = limitedTo(state.time, governing.id);
    reads.push({ event, when: event.when, governing, limited, ctx: own });
    for (const next of without(own, limited, () => (every ??= projectsOf(state, ctx, event)))) {
      const sight = canonicalJson(next.sight as unknown as JsonValue);
      if (asked.has(sight)) continue;
      asked.add(sight);
      waiting.push(next);
    }
  }
  return inOrder(reads);
}
