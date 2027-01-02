// Whether what an obligation rests on was displaced, for whoever owes it: an override counts only by a norm that binds
// them on the day. And what it turns on whether such a norm does.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BindingRead,
  type BindingTurnsOn,
  bindingTurnsOn,
  binds,
  bodiesAbove,
  factEvents,
} from "@civicsmith/substrate-norm-binding";
import { type InForceAnswer, type InForceAsk, inForce, type NormId, type Relation } from "@civicsmith/substrate-norms";
import { lineSeenBy } from "@civicsmith/substrate-organisations";
import type { ObligationFields } from "../contract.ts";
import { oneEach } from "./matched.ts";
import { entityIds } from "./rests.ts";
import type { ObligationsState } from "./state.ts";

/** What an obligation rests on and who owes it, or holds the power; `null` where a norm is asked of by itself. */
export type Owed = Pick<ObligationFields, "source"> & { readonly obligor: ObligationFields["obligor"] | null };
export type NormSource = Extract<ObligationFields["source"], { readonly kind: "norm" | "court" }>;

/** Whether a norm that overrides binds whoever owes: it does; the record shows them outside it; or that isn't known, as
 *  where a member's declaration alone makes it a benchmark, which settles nothing. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
const isBound = (read: BindingRead | null): "yes" | "no" | "unsure" =>
  read?.answer === "binds"
    ? "yes"
    : read?.answer === "benchmark" && read.restsOn.some((one) => "outside" in one)
      ? "no"
      : "unsure";

/** A norm's answer, but for the last day before the one asked on which it was known in force: that decides nothing of a
 *  duty, and a change recorded with it would rest on its paper too. */
const unlessLater = (answer: InForceAnswer): InForceAnswer =>
  "boundNotStated" in answer.reason ? { ...answer, reason: { boundNotStated: answer.reason.boundNotStated } } : answer;

/** What a norm answers on a day for whoever owes by it, `null` where it answers nothing. An override by a norm that they are
 *  outside of counts as none; one by a norm that isn't known to bind them displaces nothing surely, so that a duty then
 *  stands with that doubt beside it; and any other that surely displaces it does, whichever was recorded first. A duty that
 *  rests on a whole norm is judged by that whole. What the call is told went of a binding that this was read by goes with
 *  the answer. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:tnxf4b — The removal of cited material is never silent
export function answerFor(
  state: ObligationsState,
  ctx: CallContext,
  { norm, path }: Pick<NormSource, "norm" | "path">,
  obligor: Owed["obligor"],
  date: string,
): InForceAnswer | null {
  const asked = { norm, path, date, asRule: true } as const;
  const answer = (without?: NonNullable<InForceAsk["without"]>): InForceAnswer | null => {
    const read = inForce(state.norms, ctx, without === undefined ? asked : { ...asked, without });
    return read.ok ? unlessLater(read.value) : null;
  };
  if (obligor === null) return answer();
  const bindings = new Map<NormId, BindingRead | null>();
  const boundBy = (by: NormId) => {
    const known = bindings.get(by);
    if (known !== undefined) return isBound(known);
    // By which portion it overrides isn't told here, so one that binds them in part alone isn't known to displace.
    const read = binds(state.bindings, ctx, { norm: by, path: null, body: obligor, date });
    bindings.set(by, read.ok ? read.value : null);
    return isBound(read.ok ? read.value : null);
  };
  const told = answer((by) => boundBy(by) === "no");
  if (told === null) return null;
  const isUnsure = [...bindings.values()].some((read) => isBound(read) === "unsure");
  const sure = isUnsure && told.answer === "overridden" ? answer((by) => boundBy(by) !== "yes") : told;
  const found: InForceAnswer =
    told.answer === "overridden" && sure?.answer !== "overridden"
      ? { ...told, answer: "undetermined", version: null }
      : (sure ?? told);
  const removed = oneEach([...(told.removed ?? []), ...[...bindings.values()].flatMap((read) => read?.removed ?? [])]);
  return removed.length === 0 ? found : { ...found, removed };
}

/** An event that something goes by, and when that was recorded, `null` where that isn't kept: by the id that it was kept by;
 *  or, of what a norm, a relation or an override names (`of`), by the id that the call knows it by. */
export type KeptEvent = { readonly event: string; readonly at: Instant | null; readonly of?: NormId | Relation["id"] };

/** What it turns on, as the call sees it, whether a norm binds whoever owes, on any day: the documents of the facts, of
 *  the lines and of what says that a vote was taken back; the events; the norms that lead to it, itself first, and the laws that impose one or by which one was
 *  adopted, whose own force counts, and the version that a vote enacted by which it took back the one before, since that tells what became of it; the portions by which these do so, `null` for one of which any part counts; and the
 *  days on which it may turn, which are never kept or shown. `kept` answers each event that a fact or a line of these
 *  names, as that was recorded (`waysKnown`): a line expunged has no time. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function bindingBehind(
  state: ObligationsState,
  ctx: CallContext,
  norm: NormId,
  obligor: NonNullable<Owed["obligor"]>,
): {
  readonly documents: readonly string[];
  readonly events: readonly string[];
  readonly norms: readonly NormId[];
  readonly provisions: BindingTurnsOn["provisions"];
  readonly days: readonly string[];
  readonly kept: () => readonly KeptEvent[];
} {
  const ids = entityIds(state, ctx, obligor);
  const above = bodiesAbove(state.bindings, ctx, { body: obligor, date: null });
  const read = bindingTurnsOn(state.bindings, ctx, norm, (one) => ids.has(one), above.ok ? above.value.above : []);
  const turns = read.ok ? read.value : [];
  const lines = turns.flatMap((one) => one.lines.flatMap((line) => lineSeenBy(state.organisations, line) ?? []));
  const next = turns.flatMap(({ reversals }) => reversals.flatMap((one) => one.next ?? []));
  return {
    documents: [
      ...turns.flatMap(({ facts }) => facts.map(({ document }) => document)),
      ...lines.flatMap(({ documents }) => documents),
      ...turns.flatMap(({ reversals }) => reversals.flatMap(({ documents }) => documents)),
    ],
    events: [...turns.flatMap(({ events }) => events), ...lines.flatMap(({ events }) => events)],
    norms: [...new Set([norm, ...turns.flatMap((one) => [one.norm, ...one.laws]), ...next])],
    provisions: turns.flatMap(({ provisions }) => provisions),
    days: turns.flatMap(({ days }) => days),
    kept: () => [
      ...lines.flatMap(({ events, at }) => events.map((event) => ({ event, at }))),
      ...turns.flatMap(({ facts }) => factEvents(state.bindings, facts)),
    ],
  };
}
