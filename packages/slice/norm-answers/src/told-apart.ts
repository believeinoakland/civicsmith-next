// Whether something that a call sees tells otherwise what a case says of a rule or of an act by the project's own papers: how
// the rule stood on the days by which the case judges by it, with the other laws of its list; and when the act was. A case
// says that a record not shown disagrees where the whole record does (`slice/case-checks`), and warns each owner of what
// they see themselves. What tells of another day is no question of the rule, and is told once, of the act.
import type { CallContext } from "@civicsmith/kernel-ops";
import { daysToAsk } from "@civicsmith/substrate-norm-binding";
import type * as C from "../contract.ts";
import { actHeld, type Days } from "./act.ts";
import { allSeen, ownSight } from "./counts.ts";
import { holdingLaw, listOf } from "./list.ts";
import { eventNow, officeNow } from "./spelling.ts";
import { State } from "./state.ts";
import { zoneOf } from "./then.ts";
import { isOtherwise, type Rule, stoodTo, turnsTo } from "./told-otherwise.ts";

/** Each day of some stretches on which how one of these rules stands may turn, to either sight. */
function daysOf(state: State, sights: readonly CallContext[], rules: readonly Rule[], spans: readonly Days[]) {
  const isOneDay = spans.every(({ first, last }) => first === last);
  const turns = isOneDay ? [] : sights.flatMap((sight) => rules.flatMap((rule) => turnsTo(state, sight, rule)));
  return new Set(spans.flatMap((span) => daysToAsk(span, turns)));
}
/** Whether a law of the list was in force to a sight on a day, by each norm that holds it, which must agree: `null` where they
 *  don't, or one of them isn't known. One that was overridden stood. */
function lawStood(state: State, sight: CallContext, holding: readonly Rule[], day: string): boolean | null {
  const all = new Set(
    holding.map((one) => {
      const { force } = stoodTo(state, sight, one, day);
      return force === null ? null : force !== "not_in_force";
    }),
  );
  const [first = null] = all;
  return all.size === 1 ? first : null;
}

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:8ghvb1 — Undetermined is a first-class answer
export const ruleToldApart: typeof C.ruleToldApart = (handle, ctx, given, { days: spans, outcomeOf }) => {
  const state = State.of(handle).during(ctx);
  const rule = { ...given, office: officeNow(state, given.office) };
  const own = ownSight(state, rule.project);
  const sights = [own, ctx];
  const isApart = [...daysOf(state, sights, [rule], spans)].some((day) =>
    isOtherwise(stoodTo(state, own, rule, day), stoodTo(state, ctx, rule, day)),
  );
  if (isApart || outcomeOf === null) return isApart;
  const held = listOf(state, null, { ...rule, event: eventNow(state, outcomeOf) });
  if ("none" in held) return false;
  return held.list.laws.some((law) => {
    const holding: readonly Rule[] = holdingLaw(state, null, rule, law);
    return [...daysOf(state, sights, holding, spans)].some((day) => {
      const stood = lawStood(state, own, holding, day);
      return stood !== null && stood !== lawStood(state, ctx, holding, day);
    });
  });
};

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export const actToldApart: typeof C.actToldApart = (handle, ctx, act) => {
  const state = State.of(handle).during(ctx);
  const zone = zoneOf(state);
  const own = zone === null ? null : actHeld(state, null, act, zone).days;
  if (zone === null || own === null) return false;
  const all = actHeld(state, null, act, zone, (documents) => allSeen(state, ctx, documents), own);
  return all.days === null || all.days.first < own.first || all.days.last > own.last;
};
