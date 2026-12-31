// The rules that a version, or a packet for counsel, speaks of, of which something that a member sees tells otherwise how
// they stood, and not everyone may see it in the project in which that was determined. It is judged by that member's own
// sight, told to them alone before the text or the packet leaves, and kept nowhere: no refusal, basis, item, stamp or file
// turns on it.
import { actsHere, isRuleToldOtherwise } from "@civicsmith/slice-norm-answers";
import { gate } from "@civicsmith/slice-project-stances";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { fillsHeld, marksHeld } from "./held.ts";
import type { VersionOf } from "./lines.ts";
import { determinationRead } from "./rests.ts";
import { actOnText, type Eyes } from "./sight.ts";
import { sentNow } from "./standing.ts";
import { State } from "./state.ts";
import { carriedBy, normsNamed, type Of, ofKey, placedIn } from "./statement.ts";

/** Each rule that a version speaks of: those of the statements it places; those of its action that it names in the blank
 *  for them; and each of a determination that a sentence of it cites. */
function spokenOf(state: State, ctx: Eyes["ctx"], { text, version }: VersionOf): readonly Of[] {
  const isNaming = fillsHeld(state, version).some(({ blank, value }) => blank === "norms" && value !== null);
  const cited = marksHeld(state, version).flatMap(({ cites }) =>
    cites.flatMap(({ on }) => ("determination" in on ? [on.determination] : [])),
  );
  return [
    ...placedIn(state, version),
    ...(isNaming ? normsNamed(state, text.action) : []),
    ...cited.flatMap((determination) =>
      (determinationRead(state, ctx, determination)?.norms ?? []).map((one) => ({ ...one, determination })),
    ),
  ];
}
/** Whether something that the call sees tells otherwise how a rule stood on the days of the act it is set beside. It is
 *  asked only for one who sees that determination's project in full, by taking part or as an administrator: to one whom a
 *  published case alone lets in, a paper of the project's that they lack would read as one that says otherwise, and so be
 *  told of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function isOtherwise(state: State, ctx: Eyes["ctx"], { determination, norm, portion }: Of): boolean {
  const { answers, stances } = state.given;
  const held = determinationRead(state, ctx, determination);
  if (held === null || held.act.event === null) return false;
  if (!held.norms.some((one) => one.norm === norm && one.portion === portion)) return false;
  const { project, act } = held;
  const place = gate(stances, ctx, project);
  if (!place.ok || place.value.reads === "opened") return false;
  const [here] = actsHere(answers, [{ project, event: held.act.event }], ctx);
  const days = here?.days ?? null;
  return days !== null && isRuleToldOtherwise(answers, ctx, { project, norm, portion, office: act.office }, [days]);
}
/** What a member who may approve a text is told of its rules before they do; nothing to anybody else, and nothing of one
 *  that is sent. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export function rulesOtherwise(state: State, ctx: Eyes["ctx"], of: VersionOf): readonly C.RuleOtherwise[] {
  if (!actOnText(state, ctx, of.text.text).ok || sentNow(state, of.text.text) !== null) return [];
  return otherwiseOf(state, ctx, spokenOf(state, ctx, of));
}
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const rulesToldOtherwise: typeof C.rulesToldOtherwise = (handle, ctx, rules, action, blanks) => {
  const state = State.of(handle);
  const isIn = (blank: C.BlankName) => action !== null && blanks.includes(blank);
  return otherwiseOf(state, ctx, [
    ...rules,
    ...(isIn("statement") ? carriedBy(state, action as string) : []),
    ...(isIn("norms") ? normsNamed(state, action as string) : []),
  ]);
};
/** Those of some rules that are told otherwise, each asked once for a determination and named once. */
function otherwiseOf(state: State, ctx: Eyes["ctx"], rules: readonly Of[]): readonly C.RuleOtherwise[] {
  const asked = new Map(rules.map((one) => [ofKey(one), one] as const));
  const each = [...asked.values()]
    .filter((one) => isOtherwise(state, ctx, one))
    .flatMap(({ norm, portion }): readonly C.RuleOtherwise[] => {
      const read = normOf(state.given.norms, ctx, norm);
      if (!read.ok) return [];
      const { citation } = read.value;
      return [{ norm, portion, citedAs: portion === null ? citation : `${citation}, ${portion}` }];
    });
  return [...new Map(each.map((one) => [`${one.norm} ${one.portion}`, one] as const)).values()];
}
