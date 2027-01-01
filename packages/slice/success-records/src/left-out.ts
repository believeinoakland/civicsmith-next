// The rules that a case's owners left out of it though Civicsmith states the opposite of what the case states of the same
// act (rule: the owners choose). Whether one is told of by its name is asked as though the owners had put it in: it is
// named where its outcome would then be stated, and else the case says that something was left out, and no more.
import type { OutcomeKind } from "@civicsmith/found-rule-questions";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CarriedInCase, RulesAsked } from "@civicsmith/slice-case-checks";
import type { DeterminationHeld } from "@civicsmith/slice-determinations";
import { actKey } from "./earlier.ts";
import { heldFor } from "./once.ts";
import { asking, type Ruled, ruled } from "./ruling.ts";
import type { State } from "./state.ts";
import { type Determined, type IsStated, onFindings, ruleKey } from "./stating.ts";
import { isBreachHeldBack } from "./withdrawn.ts";

/** One rule left out so: `at`, the first determination that the case states and that says the opposite; the determination
 *  it is of, cut to that rule; how the case would state it; and whether it is named. */
export type LeftOut = {
  readonly at: number;
  readonly held: DeterminationHeld;
  readonly one: Ruled;
  readonly isNamed: boolean;
};
const OPPOSITE: Readonly<Partial<Record<OutcomeKind, OutcomeKind>>> = {
  followed: "not_followed",
  not_followed: "followed",
};

/** Of the project's own determinations that stand and rest on a finding of the case, each rule, once for an act, that reads
 *  the other way than `stated` does, in the order of these and then of their citations; `unread` where that can't be told.
 *  Its papers are asked about by `can`, as those of a rule that is chosen are. One whose words wait for a copy isn't named,
 *  since nobody is asked to make it; nor is a breach that no case states while the event behind its cure is withdrawn. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
export function leftOutIn(
  state: State,
  project: Id<string>,
  of: RulesAsked,
  isStated: IsStated,
  can: CarriedInCase,
  stated: readonly Determined[],
): readonly LeftOut[] | "unread" {
  const acts = stated.map(({ held }) => actKey(held));
  const says = stated.map(({ rules }) => new Set(rules.flatMap(({ rule, reads }) => ("none" in rule ? [] : [reads]))));
  const isPointed = says.some((all) => all.has("followed") || all.has("not_followed"));
  if (!isPointed) return [];
  const keyOf = (act: string, { norm, portion }: Pick<Ruled["of"], "norm" | "portion">) =>
    JSON.stringify([act, norm, portion]);
  const told = new Set(stated.flatMap(({ rules }, at) => rules.map((one) => keyOf(acts[at] ?? "", one.of))));
  // One that its owners put in isn't left out by them, though it isn't in the case.
  const chosen = new Set(of.rules.map(ruleKey));
  const found: LeftOut[] = [];
  for (const { determination, is } of onFindings(state, project, of, isStated)) {
    if (is === "unread") return "unread";
    if (is !== "live") continue;
    const read = heldFor(state, project, determination);
    if (read === null) return "unread";
    const act = actKey(read);
    for (const norm of read.norms) {
      const other = norm.reads === null ? undefined : OPPOSITE[norm.reads];
      const at = other === undefined ? -1 : says.findIndex((all, place) => acts[place] === act && all.has(other));
      const its = stated[at];
      if (its === undefined || told.has(keyOf(act, norm)) || chosen.has(ruleKey({ ...norm, determination }))) continue;
      told.add(keyOf(act, norm));
      const held = { ...read, norms: [norm] };
      // The case lists none of its papers, and gives none of its words.
      const listed = (document: Id<string>) => can.listed(document)?.sha256 ?? sha256(document);
      const one = ruled(state, held, asking(state, held, norm, can), can, its.act, listed);
      if (one === null) continue;
      const isNamed =
        !("none" in one.rule) &&
        one.reads === norm.reads &&
        !isBreachHeldBack(state, project, { ...norm, determination });
      found.push({ at, held, one, isNamed });
    }
  }
  const order = ({ rule }: Ruled) => `${rule.citedAs} ${rule.portion ?? ""}`;
  return found.sort((a, b) => a.at - b.at || (order(a.one) < order(b.one) ? -1 : 1));
}
