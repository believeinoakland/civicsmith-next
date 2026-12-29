// Whether an event lies within a trigger's condition, by the amounts held of it: the one place where it is judged.
import { type Figure, relate } from "@civicsmith/found-calc";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { ConditionLimit, ConditionUndetermined, HeldAgainst, TriggerCondition } from "../contract.ts";

type Lies =
  { readonly lies: "within" | "outside" } | { readonly lies: "undetermined"; readonly why: ConditionUndetermined };
type Held = AsJson<Figure>;

/** A limit with every state of its figure, and the side of it on which an amount lies outside. */
type Side = { readonly states: readonly Held[]; readonly including: boolean; readonly outside: "lower" | "higher" };

const related = (figure: Held, limit: Held) => relate(figure as unknown as Figure, limit as unknown as Figure);

/** Whether the two aren't compared, being of two currencies or units. */
// canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
function differs(figure: Held, limit: Held): boolean {
  const answer = related(figure, limit);
  return typeof answer !== "string" && "code" in answer && answer.code === "unit_mismatch";
}

/** Whether a figure lies outside a limit, or doesn't, by each state of that; `null` where they don't agree or one can't
 *  tell. */
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
function isOutside(figure: Held, { states, including, outside }: Side): boolean | null {
  const by = new Set(
    states.map((limit) => {
      const answer = related(figure, limit);
      return typeof answer === "string" ? answer === outside || (answer === "equal" && !including) : null;
    }),
  );
  const [one = null] = by;
  return by.size === 1 ? one : null;
}

const undetermined = (why: ConditionUndetermined): Lies => ({ lies: "undetermined", why });

// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:1atyyt — A fact's adjustments are answered beside it, never netted into it
export function conditionStands({ from, upTo }: TriggerCondition, held: HeldAgainst): Lies {
  const side = (
    limit: ConditionLimit | null,
    states: readonly Held[] | null | undefined,
    outside: Side["outside"],
  ): Side | null => (limit === null ? null : { states: states ?? [], including: limit.including, outside });
  const [lower, upper] = [side(from, held.from, "lower"), side(upTo, held.upTo, "higher")];
  const sides = [lower, upper].filter((one) => one !== null);
  if (sides.length === 0 || sides.some(({ states }) => states.length === 0)) return undetermined("limit_not_held");
  const figures = held.figures.filter((states) => states.length > 0);
  const states = figures.flat();
  if (states.length === 0) return undetermined("amount_not_held");
  if (states.some((state) => sides.some((one) => one.states.some((limit) => differs(state, limit)))))
    return undetermined("currency_differs");
  const unsettled = undetermined("amount_unsettled");
  if (held.adjusted) return unsettled;
  if (figures.length === 1) {
    if (states.every((state) => sides.every((one) => isOutside(state, one) === false))) return { lies: "within" };
    if (states.every((state) => sides.some((one) => isOutside(state, one) === true))) return { lies: "outside" };
    return unsettled;
  }
  // What several come to together is no less than each, as long as none takes anything away.
  if (states.some(({ sign }) => sign === "-")) return unsettled;
  if (upper !== null) return states.every((one) => isOutside(one, upper) === true) ? { lies: "outside" } : unsettled;
  return lower !== null && states.every((one) => isOutside(one, lower) === false) ? { lies: "within" } : unsettled;
}
