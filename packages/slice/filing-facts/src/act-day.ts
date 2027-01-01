// Of which day a text says that an act was: that of Civicsmith's statement, or else the event's own. An event dated by an
// instant is held in UTC, so its value as it stands may name the day after.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import { mayStandOutside } from "@civicsmith/slice-action";
import { type DeterminationHeld, statementOf } from "@civicsmith/slice-determinations";
import { daysGiven } from "@civicsmith/slice-norm-answers";
import { dateGiven, type Event, isDayUnfound } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { State } from "./state.ts";
import { zoneIn } from "./view.ts";

type Days = { readonly first: string; readonly last: string };
/** The one day that all of these are; `null` where they are of two. */
const oneOf = (all: readonly (Days | null)[]): string | null => {
  const days = new Set(all.flatMap((one) => (one === null ? [null] : [one.first, one.last])));
  const [day = null] = days;
  return days.size === 1 ? day : null;
};

/** The day of a determination's act, and the documents that give it beside those of the event; `null` where it can't be
 *  told, or is one of two. It is the day that the statements for outside of its norms go by (`statementOf`); where there is
 *  none, the event's, in the zone that the outcomes are worked out in, else the team's. The days that an outcome goes by
 *  are told by nothing here where no statement may go: papers count for them that may not. A date by its month or year
 *  alone is as the event gives it. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function actDay(
  facts: C.FilingFacts | State,
  { determination, norms }: Pick<DeterminationHeld, "determination" | "norms">,
  event: Pick<Event, "kind" | "when" | "putOff" | "status">,
): { readonly when: DateTime; readonly by: readonly Id<string>[] } | null {
  const { actions, determinations, jurisdiction, whole } = State.of(facts).given;
  const zones = new Set(norms.flatMap(({ dated }) => (dated === null ? [] : [dated.zone])));
  const team = zoneIn(jurisdiction().view);
  const [zone = team] = zones;
  const stated = norms.flatMap(({ norm, portion }) => {
    const one = statementOf(determinations, whole(), determination, { norm, portion }, (document) =>
      mayStandOutside(actions, document),
    );
    return one.ok && one.value.from.by.act !== null ? [one.value] : [];
  });
  if (stated.length > 0) {
    const day = oneOf(stated.map((one) => one.from.by.act));
    if (day === null || zone === null) return null;
    const by = stated.flatMap((one) => one.actShownBy.map(({ passage }) => passage.document));
    return { when: { value: day, precision: "day", zone } as DateTime, by: [...new Set(by)] };
  }
  const given = dateGiven(event);
  if (given === null) return null;
  if ("value" in given && /^\d{4}(?:-\d\d)?$/.test(given.value)) return { when: given as DateTime, by: [] };
  if (zone === null) {
    const isDay = "value" in given && /^\d{4}-\d\d-\d\d$/.test(given.value);
    return isDay ? { when: given as DateTime, by: [] } : null;
  }
  const day = oneOf((zones.size === 0 ? [zone] : [...zones]).map((one) => daysGiven(given, one)));
  return day === null ? null : { when: { value: day, precision: "day", zone } as DateTime, by: [] };
}
/** The same as a text may say it: no day of the event's own that the passage cited for it was found not to give. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function actDayTold(state: State, held: Parameters<typeof actDay>[1], event: Event): ReturnType<typeof actDay> {
  const day = actDay(state, held, event);
  const isOwn = day !== null && day.by.length === 0;
  return isOwn && isDayUnfound(state.given.time, state.given.whole(), event) ? null : day;
}
