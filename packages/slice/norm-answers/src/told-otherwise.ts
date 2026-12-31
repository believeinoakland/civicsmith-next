// Whether a call sees something by which a rule stood otherwise on the days of an act than a project's own papers tell:
// that it was in force, this version of it and not another, or overridden; and that it bound the office. Both are asked of
// the rule's own owners, in two sights and day by day, and on the days that a paper which the call sees gives the act
// besides. It is no outcome, and moves none.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BindingBasis,
  type BindingRead,
  type BindingTurnsOn,
  bindingTurnsOn,
  binds,
  bodiesAbove,
  daysToAsk,
} from "@civicsmith/substrate-norm-binding";
import { inForce, inForceTurns, type NormId } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { actHeld } from "./act.ts";
import { allSeen } from "./counts.ts";
import { officeNow } from "./spelling.ts";
import { State } from "./state.ts";
import { isOutside, zoneOf } from "./then.ts";

type Rule = Parameters<typeof C.isRuleToldOtherwise>[2];
/** How a rule stood to a sight on a day, each `null` where that isn't known. */
type Stood = { readonly force: "in_force" | "overridden" | "not_in_force" | null; readonly binds: string | null };

/** The sight of a project itself, which is no caller's: what is limited to nobody, or to this project. It stays the
 *  scheduler's call, since of a text kept inside the team only that call and a member's own are told of the portions, the
 *  overrides and what says that it was known to be in force. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const ownSight = ({ given }: State, project: string): CallContext =>
  ({
    ...given.whole(),
    sight: { projects: [project as Id<string>], skeleton: [], administers: false },
  }) as unknown as CallContext;

/** Whether something puts a norm in force for the body, if not on the day asked about: then nothing firm is known of it. */
const isAnotherDays = (basis: BindingBasis): boolean =>
  "incorporatedBy" in basis
    ? basis.incorporatedBy.restsOn?.some(isAnotherDays) === true
    : !("benchmark" in basis || "outside" in basis || "kindDefault" in basis);
const boundOf = (read: BindingRead): string | null => {
  const isUnsure = read.answer === "benchmark" && read.restsOn.some(isAnotherDays) && !isOutside(read);
  return isUnsure || read.answer === "undetermined" ? null : read.answer;
};
/** Of a day on which another version was in force this one wasn't. */
const forceOf = (
  { answer, version }: { readonly answer: string; readonly version: NormId | null },
  norm: string,
): Stood["force"] => {
  if (answer === "undetermined") return null;
  if (answer === "not_in_force" || (version !== null && version !== norm)) return "not_in_force";
  return answer === "overridden" ? "overridden" : "in_force";
};
function stoodTo({ given }: State, sight: CallContext, { norm, portion: path, office }: Rule, date: string): Stood {
  const force = inForce(given.norms, sight, { norm, path, date, asRule: path === null });
  const bound = binds(given.bindings, sight, { norm, path, body: office, date });
  return { force: force.ok ? forceOf(force.value, norm) : null, binds: bound.ok ? boundOf(bound.value) : null };
}
/** What the own papers leave open nothing firm is said of, so that nothing tells it otherwise. */
// canon:8ghvb1 — Undetermined is a first-class answer
const isOtherwise = (own: Stood, other: Stood): boolean =>
  (own.force !== null && own.force !== other.force) || (own.binds !== null && own.binds !== other.binds);

const DAY = 86_400_000;
const dayBefore = (day: string): string => new Date(Date.parse(day) - DAY).toISOString().slice(0, 10);
/** The days on which how the rule stands may turn to a sight, with the day before each. */
function turnsTo(state: State, sight: CallContext, rule: Rule): readonly Pick<BindingTurnsOn, "days">[] {
  const { norm, portion: path, office } = rule;
  const { norms, bindings } = state.given;
  const force = inForceTurns(norms, sight, { norm, path, asRule: path === null });
  const days = force.ok ? force.value.days.flatMap((day) => [dayBefore(day), day]) : [];
  const above = bodiesAbove(bindings, sight, { body: office, date: null });
  if (!above.ok) return [{ days }];
  const isBody = (one: Rule["office"]) => officeNow(state, one) === office;
  const leads = bindingTurnsOn(bindings, sight, norm, isBody, above.value.above);
  return [{ days }, ...(leads.ok ? leads.value : [])];
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export const isRuleToldOtherwise: typeof C.isRuleToldOtherwise = (handle, ctx, given, events) => {
  const state = State.of(handle).during(ctx);
  const zone = zoneOf(state);
  if (zone === null) return false;
  const rule = { ...given, office: officeNow(state, given.office) };
  const own = ownSight(state, rule.project);
  const turns = [own, ctx].flatMap((sight) => turnsTo(state, sight, rule));
  return events.some((event) => {
    const act = { project: rule.project, event };
    const here = actHeld(state, ctx, act, zone).days;
    if (here === null) return false;
    const days = daysToAsk(here, turns);
    const stood = days.map((day) => stoodTo(state, own, rule, day));
    if (stood.some((one, n) => isOtherwise(one, stoodTo(state, ctx, rule, days[n] as string)))) return true;
    // A paper that the call sees may give the act another day, on which the rule stood as on none of the project's.
    const seen = actHeld(state, ctx, act, zone, (documents) => allSeen(state, ctx, documents)).days;
    const others = seen === null ? [] : daysToAsk(seen, turns).filter((day) => !days.includes(day));
    return others.some((day) => {
      const there = stoodTo(state, ctx, rule, day);
      return stood.every((one) => isOtherwise(one, there));
    });
  });
};
