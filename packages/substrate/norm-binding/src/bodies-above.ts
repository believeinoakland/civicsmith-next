// The bodies that a body is part of, at any remove: the one walk of the lines `part_of`, from a body upward.
import type { ValidityBound } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { DateMalformed, EntityUnknown } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { partOn, turnsOf } from "./part-on.ts";
import { oneEach } from "./removed.ts";
import { calendarDate } from "./shapes.ts";
import { BindingState } from "./state.ts";

/** One step up, from a body to one that its lines say it is part of, each as it is read today: every line between the
 *  two; whether it holds on the day asked about, or can't be told; and, where it holds, the lines that show it. */
type Step = {
  readonly from: EntityId;
  readonly to: EntityId;
  readonly lines: readonly C.PartLine[];
  readonly part: "yes" | "not_known";
  readonly by: readonly C.PartLine[];
};

/** What a body leads up to: itself as it is read today; each step there but those that don't hold on the day, none back
 *  to it; each body above with the fewest steps to it; and what went of the lines at any of them. */
export type Walked = {
  readonly start: EntityId;
  readonly steps: readonly Step[];
  readonly above: ReadonlyMap<EntityId, number>;
  readonly removed: readonly RemovedNote[];
};

/** The things by the body each belongs to, in the order given. */
function grouped<T>(all: readonly T[], bodyOf: (one: T) => EntityId): ReadonlyMap<EntityId, readonly T[]> {
  const by = new Map<EntityId, T[]>();
  for (const one of all) {
    const held = by.get(bodyOf(one));
    if (held === undefined) by.set(bodyOf(one), [one]);
    else held.push(one);
  }
  return by;
}

/** A line as it reads where an event that bounds it counts for nothing: it still says that it began or ended there, and the
 *  event gives no day. */
// canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
function lineWithout(line: C.PartLine, without: ReadonlySet<string>): C.PartLine {
  const { from, to } = line.valid.valid;
  const dayless = (bound: ValidityBound): ValidityBound =>
    typeof bound === "object" && bound?.event != null && without.has(bound.event) ? { ...bound, at: null } : bound;
  return { ...line, valid: { ...line.valid, valid: { ...line.valid.valid, from: dayless(from), to: dayless(to) } } };
}

// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
export function walked(
  state: BindingState,
  ctx: CallContext,
  body: EntityId,
  date: string | null,
  without: ReadonlySet<string> = new Set(),
): Walked {
  const { partsOf, readAs } = state.given;
  const start = readAs(body);
  const steps: Step[] = [];
  const removed: RemovedNote[] = [];
  const found = new Map([[start, 0]]);
  // Those found on the way are gone through too, the nearest first: a map gives what is added to it while it is read.
  for (const [from, away] of found) {
    const parts = partsOf(ctx, from);
    removed.push(...parts.removed);
    const between = grouped(
      parts.lines.filter(({ line }) => !without.has(line)).map((line) => lineWithout(line, without)),
      (line) => readAs(line.of),
    );
    for (const [to, lines] of between) {
      if (to === from || to === start) continue;
      const { part, by } = date === null ? { part: "not_known" as const, by: [] } : partOn(lines, date);
      if (part === "no") continue;
      steps.push({ from, to, lines, part, by });
      if (!found.has(to)) found.set(to, away + 1);
    }
  }
  found.delete(start);
  return { start, steps, above: found, removed: oneEach(removed) };
}

/** A body and all that the steps lead to from it, upward or back down. */
function reached(steps: readonly Step[], body: EntityId, way: "up" | "down"): ReadonlySet<EntityId> {
  const [near, far] = way === "up" ? (["from", "to"] as const) : (["to", "from"] as const);
  const leaving = grouped(steps, (step) => step[near]);
  const all = new Set([body]);
  for (const one of all) for (const step of leaving.get(one) ?? []) all.add(step[far]);
  return all;
}

/** The steps on any way from the start to the body, none of them past it. */
function stepsTo(steps: readonly Step[], start: EntityId, body: EntityId): readonly Step[] {
  const before = steps.filter(({ from }) => from !== body);
  const [below, leading] = [reached(before, start, "up"), reached(before, body, "down")];
  return before.filter(({ from, to }) => below.has(from) && leading.has(to));
}

/** Whether a body is part of another by some way that leads on from none of the bodies `closed`, the start among them; with
 *  the lines that show it, or, where that can't be told, every line on such a way. Itself, by no line. */
export function wayTo(
  { start, steps }: Walked,
  to: EntityId,
  closed: ReadonlySet<EntityId> = new Set(),
): { readonly part: "yes" | "not_known" | "no"; readonly lines: readonly PartLineId[] } {
  if (to === start) return { part: "yes", lines: [] };
  const open = steps.filter(({ from }) => !closed.has(from));
  const known = open.filter(({ part }) => part === "yes");
  const named = (lines: readonly C.PartLine[]) => [...new Set(lines.map(({ line }) => line))];
  if (reached(known, start, "up").has(to))
    return { part: "yes", lines: named(stepsTo(known, start, to).flatMap(({ by }) => by)) };
  if (reached(open, start, "up").has(to))
    return { part: "not_known", lines: named(stepsTo(open, start, to).flatMap(({ lines }) => lines)) };
  return { part: "no", lines: [] };
}
type PartLineId = C.PartLine["line"];

/** Whether some way from the start to the body `to` leads through the body `by`, the start itself among these. */
export const leadsThrough = ({ start, steps }: Walked, by: EntityId, to: EntityId): boolean =>
  by !== to && reached(steps, start, "up").has(by) && reached(steps, by, "up").has(to);

// canon:bze10j — That an office is part of a body on a day is shown by the record, on that day or on both sides of it
// canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
export function bodiesAbove(
  bindings: C.NormBindings,
  ctx: CallContext,
  ask: { readonly body: EntityId; readonly date: string | null },
): Outcome<
  {
    readonly above: readonly (C.BodyAbove & { readonly days: readonly string[] })[];
    readonly removed: readonly RemovedNote[];
  },
  EntityUnknown | DateMalformed
> {
  const state = BindingState.of(bindings).serve();
  const asked = state.body(ctx, ask.body);
  if (asked === null) return refuse("entity_unknown");
  if (ask.date !== null && !calendarDate(ask.date)) return refuse("date_malformed");
  const walk = walked(state, ctx, asked, ask.date);
  const turning = new Map(walk.steps.flatMap(({ lines }) => lines.map((line) => [line.line, turnsOf(line)] as const)));
  const told = [...walk.above].map(([body, away]) => {
    const { part, lines } = wayTo(walk, body);
    return {
      away,
      one: {
        ...{ body, lines, part: part === "yes" ? part : ("not_known" as const) },
        days: [...new Set(lines.flatMap((line) => turning.get(line) ?? []))].sort(),
      },
    };
  });
  told.sort((a, b) => a.away - b.away || (a.one.body < b.one.body ? -1 : 1));
  return accept({ above: told.map(({ one }) => one), removed: walk.removed });
}
