// The standing facts about a norm that a call sees, and when an adoption among them starts.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Row } from "@civicsmith/kernel-store";
import type { EventId } from "@civicsmith/substrate-time";
import { rowSeen } from "./facts.ts";
import type { FactKind } from "./feed.ts";
import { held, type Whose } from "./removed.ts";
import { dayBand, json } from "./shapes.ts";
import type { BindingState } from "./state.ts";

/** The standing facts of the kind about a norm the call sees, for the body or for any, oldest first: each whose own
 *  norms, passage and events the call may see too. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function standing(
  state: BindingState,
  ctx: CallContext,
  kind: FactKind,
  norm: string,
  isBody: Whose,
): readonly Row[] {
  return held(state, kind, norm, isBody).filter((row) => rowSeen(state, ctx, kind, row));
}

/** The local days an adoption may have started, each `null` where that end cannot be told: both where it starts at an
 *  event with no date the call may read. And whether the event that adopts has no such date, as while it is put off,
 *  since what was to be adopted there is not known to have been. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:gak90s — The adopting act is a held norm or a dated event the record holds, and the adoption starts at a date or an event
export function adoptionStart(
  state: BindingState,
  ctx: CallContext,
  row: Row,
): { readonly earliest: string | null; readonly latest: string | null; readonly unadopted: boolean } {
  const start = json<{ date?: string; event?: EventId }>(row.start);
  const when = start.date === undefined ? state.whenOf(ctx, start.event) : null;
  const stated =
    start.date !== undefined
      ? { earliest: start.date, latest: start.date }
      : when === null
        ? { earliest: null, latest: null }
        : dayBand(when);
  const act = json<{ event?: EventId }>(row.act);
  return { ...stated, unadopted: act.event !== undefined && state.whenOf(ctx, act.event) === null };
}

/** Whether an adoption had started by the day, and whether that can't be told; neither where it starts later. */
export function startedBy(
  state: BindingState,
  ctx: CallContext,
  row: Row,
  date: string,
): { readonly started: boolean; readonly unsure: boolean } {
  const { earliest, latest, unadopted } = adoptionStart(state, ctx, row);
  const started = !unadopted && latest !== null && date >= latest;
  return { started, unsure: !started && !(earliest !== null && date < earliest) };
}

/** The events at which an adoption starts or by which it was made. */
export const adoptionEvents = ({ start, act }: Row): readonly EventId[] =>
  [start, act].flatMap((one) => json<{ readonly event?: EventId }>(one).event ?? []);
