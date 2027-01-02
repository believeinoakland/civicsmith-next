// The rules that a version, or a packet for counsel, speaks of, of which something that a member sees tells otherwise how
// they stood, or that the office put right that one wasn't followed, by what not everyone in the project in which that was
// determined sees, or by a cure that stands no more though nothing shows that it didn't put the breach right. It is judged by that member's own
// sight, told to them alone before the text or the packet leaves, and kept nowhere: no refusal, basis, item, stamp or file
// turns on it.
import { isCuredApart } from "@civicsmith/slice-action";
import type { BlankName } from "@civicsmith/slice-filing-templates";
import { isRuleToldOtherwise } from "@civicsmith/slice-norm-answers";
import { gate } from "@civicsmith/slice-project-stances";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { determinationRead } from "./rests.ts";
import type { Eyes } from "./sight.ts";
import { State } from "./state.ts";
import { carriedBy, normsNamed, ofKey } from "./statement.ts";

/** What a call sees of a rule, and not everyone in the project of its determination: whether something tells otherwise how
 *  it stood on the days of the act it is set beside, or gives that act a day on which it stood otherwise; and whether a
 *  cure was linked to it that not all of them see, or that stands no more though nothing shows that it didn't put the breach
 *  right, which nothing that leaves the team then says. It is told only to one
 *  who sees that project in full, by taking part or as an administrator: to one whom a published case alone lets in, a paper
 *  of the project's that they lack would read as one that says otherwise, and so be told of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function toldOf(
  state: State,
  ctx: Eyes["ctx"],
  { determination, norm, portion }: C.RuleOf,
): { readonly otherwise: boolean; readonly putRight: boolean } {
  const nothing = { otherwise: false, putRight: false };
  const { actions, answers, stances } = state.given;
  const held = determinationRead(state, ctx, determination);
  const rule = held?.norms.find((one) => one.norm === norm && one.portion === portion);
  if (held === null || rule === undefined) return nothing;
  const { project, act } = held;
  if (act.event === null || act.withdrawn === true) return nothing;
  const place = gate(stances, ctx, project);
  if (!place.ok || place.value.reads === "opened") return nothing;
  return {
    otherwise: isRuleToldOtherwise(answers, ctx, { project, norm, portion, office: act.office }, [act.event]),
    putRight: rule.reads === "not_followed" && isCuredApart(actions, ctx, { determination, norm, portion }),
  };
}
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const rulesToldOtherwise: typeof C.rulesToldOtherwise = (handle, ctx, rules, action, blanks) => {
  const state = State.anew(handle);
  const isIn = (blank: BlankName) => action !== null && blanks.includes(blank);
  return otherwiseOf(state, ctx, [
    ...rules,
    ...(isIn("statement") ? carriedBy(state, action as string) : []),
    ...(isIn("norms") ? normsNamed(state, action as string) : []),
  ]);
};
/** Those of some rules of which something is told, each asked once for a determination and named once for each. */
function otherwiseOf(state: State, ctx: Eyes["ctx"], rules: readonly C.RuleOf[]): readonly C.RuleOtherwise[] {
  const asked = new Map(rules.map((one) => [ofKey(one), one] as const));
  const each = [...asked.values()].flatMap((one): readonly C.RuleOtherwise[] => {
    const told = toldOf(state, ctx, one);
    const { norm, portion } = one;
    const read = told.otherwise || told.putRight ? normOf(state.given.norms, ctx, norm) : null;
    if (read?.ok !== true) return [];
    const { citation } = read.value;
    const rule = { norm, portion, citedAs: portion === null ? citation : `${citation}, ${portion}` };
    return [
      ...(told.otherwise ? [{ ...rule, putRight: false }] : []),
      ...(told.putRight ? [{ ...rule, putRight: true }] : []),
    ];
  });
  return [...new Map(each.map((one) => [`${one.norm} ${one.portion} ${one.putRight}`, one] as const)).values()];
}
