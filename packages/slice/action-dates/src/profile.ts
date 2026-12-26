// What is read of the place's profile here: how late a rule's time may start; and what a case's record of actions takes from
// it, and that it moved. A profile changes with a release, of
// which nothing is told here, so what it says is noted, and each change counted, by the consumer: it is asked at every
// start of the program (canon `sdgnch`), and so before anything a release says can be told.
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { actionsChangedAfter } from "@civicsmith/slice-action";
import type { ClockBasis } from "../contract.ts";
import { byKey } from "./basis.ts";
import { keep, type State, zoneOf } from "./state.ts";
import { accept, asJson, isObject, jsonOf } from "./values.ts";

type Said = Readonly<Record<string, string>>;
/** What the profile said of each kind of action, and under `ZONE` in which zone a day is read; how often it was noted
 *  that it had changed; and which of those times it had for each. */
type Noted = {
  readonly said: Said;
  readonly times: number;
  readonly changed: Readonly<Record<string, readonly number[]>>;
};
const ZONE = "";

const kindsOf = (state: State): readonly Readonly<Record<string, unknown>>[] => {
  const { action_kinds: kinds } = state.given.profiles().view;
  return Array.isArray(kinds) ? kinds.filter(isObject) : [];
};
/** The label that the place's profile gives a kind of action, or `null`. */
export const labelOf = (state: State, kind: string): string | null => {
  const label = kindsOf(state).find((one) => one.kind === kind)?.label;
  return typeof label === "string" ? label : null;
};

/** What the place's profile says of how much later than the receipt the time of a basis' rule may start, or `null`: by
 *  how many days (`days`, `count`), `when`, and its citation. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export function startDelayOf(state: State, basis: ClockBasis): Readonly<Record<string, unknown>> | null {
  const { deadlines } = state.given.profiles().view;
  if (!byKey(basis) || !Array.isArray(deadlines)) return null;
  const delay = deadlines.filter(isObject).find((one) => one.rule === basis.rule)?.start_delay;
  return isObject(delay) ? delay : null;
}

const saidNow = (state: State): Said =>
  Object.fromEntries([
    [ZONE, zoneOf(state)],
    ...kindsOf(state).map((one) => [String(one.kind), canonicalJson(asJson([one.label ?? null, one.tier ?? null]))]),
  ]);
function noted(state: State): Noted | null {
  const held = state.kept("profile");
  return held === null ? null : jsonOf<Noted>(held);
}
const same = (one: Said, other: Said): boolean => canonicalJson(asJson(one)) === canonicalJson(asJson(other));

/** Whether what the profile says is still to be noted, which it is of no team that has started no action. */
export function isToNote(state: State): boolean {
  const before = noted(state);
  if (before !== null) return !same(before.said, saidNow(state));
  return actionsChangedAfter(state.given.actions, null, 1).changes.length > 0;
}
export function noteProfile(state: State): void {
  const before = noted(state);
  const said = saidNow(state);
  const times = before === null ? 0 : before.times + 1;
  const changed: Record<string, readonly number[]> = { ...before?.changed };
  if (before !== null)
    for (const one of new Set([...Object.keys(before.said), ...Object.keys(said)]))
      if (before.said[one] !== said[one]) changed[one] = [...(changed[one] ?? []), times];
  state.transact(null, (tx) => accept(keep(tx, "profile", JSON.stringify({ said, times, changed } satisfies Noted))));
}
/** How often the profile was noted to have changed; and, since it had so often, how often in what it says of some kinds,
 *  or `null` where this copy has not noted so many. */
export const timesChanged = (state: State): number => noted(state)?.times ?? 0;
export function changesSince(state: State, since: number, kinds: readonly string[]): number | null {
  if (since > timesChanged(state)) return null;
  const changed = noted(state)?.changed ?? {};
  return new Set([ZONE, ...kinds].flatMap((one) => changed[one] ?? []).filter((time) => time > since)).size;
}
