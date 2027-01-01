// What stands behind the reason that a case gives for stating no outcome of a rule, for its owners alone: `null` where
// something stands in the way that this call may not see, or couldn't have seen as it went, and then no more is told, not
// even that. Which reason the case gives is told alike to everybody (`whyUntold` of `ruling.ts`).
import type { RuleUnstated } from "@civicsmith/slice-case-check-forms";
import type { StatedInCase } from "@civicsmith/slice-case-checks";
import type { DeterminationHeld, NormShown } from "@civicsmith/slice-determinations";
import type { Ruled } from "./ruling.ts";

type NotPublishable = Extract<RuleUnstated, { readonly is: "not_publishable" }>;
/** What a read of a norm tells of what stands in its way, each thing by itself. */
function inTheWay({ act }: DeterminationHeld, { answers, shows, inForce, binds }: NormShown): ReadonlySet<string> {
  const isRemoved = (why: readonly string[] | undefined) => why?.includes("evidence_removed") === true;
  const states = "by" in shows ? shows.worked.states : null;
  const missing = states?.is === "undetermined" ? states.missing : [];
  const isRule = missing.some(
    ({ needs, why }) => isRemoved(why) && !(typeof needs === "object" && "question" in needs),
  );
  const went = [...act.removed, ...(inForce?.removed ?? []), ...(binds?.removed ?? [])];
  return new Set([
    ...answers.flatMap(({ question, reads, unread, leftOut }) => [
      ...unread.map((one) => `unread ${one}`),
      ...(isRemoved(reads?.why) ? [`held ${question}`] : []),
      ...leftOut.flatMap(({ checked, says }) => (checked ? [] : [`left out ${says.act}`])),
    ]),
    ...(isRule || went.length > 0 ? [`stood ${isRule} ${went.length > 0}`] : []),
  ]);
}
/** Whether a call may see all that counts for a rule, held back or not, and could have seen what went; `own` is the
 *  determination as the call reads it. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function maySeeBehind(
  held: DeterminationHeld,
  own: DeterminationHeld | null,
  { of, norm, asked, holdBack }: Ruled,
  stated: Pick<StatedInCase, "whyNot">,
): boolean {
  const its = own?.norms.find((one) => one.norm === norm.norm && one.portion === norm.portion);
  if (own === null || its === undefined) return false;
  if ([...asked, ...holdBack].some((document) => stated.whyNot(document, of) === "not_told")) return false;
  const told = inTheWay(own, its);
  return [...inTheWay(held, norm)].every((one) => told.has(one));
}
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export function whyUnstated(
  held: DeterminationHeld,
  own: DeterminationHeld | null,
  one: Ruled,
  stated: StatedInCase,
): RuleUnstated | null {
  if (!maySeeBehind(held, own, one, stated)) return null;
  const { of, norm, rule, asked, wordsIn, holdBack, lacks } = one;
  const none = "none" in rule ? rule.none : null;
  if (none === "words_unread") return { is: "words_unread" };
  const cannotGo = [...new Set([...asked, ...holdBack])].sort().flatMap((document) => {
    const why = stated.whyNot(document, of);
    return why === null || why === "not_told" ? [] : [{ document, why }];
  });
  // Words that are given nowhere because their own document can't go are told by that document, with why: what is left is
  // those that are too long, or whose text is sold.
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  const isHeldBack = cannotGo.some(({ document }) => wordsIn.includes(document));
  if (rule.words === null && !isHeldBack && none !== "unread" && none !== "removed") return { is: "words_not_given" };
  if (none === "removed" && lacks.reasonsGone.length > 0) return { is: "reason_gone", questions: lacks.reasonsGone };
  // A sum of which the words that say what it is were expunged is held by that as a question is by a paper that went.
  const sums = norm.answers.flatMap(({ question, sums: all }) =>
    all.some(({ said }) => said?.gone === "expunged") && !lacks.held.some((its) => its.question === question)
      ? [{ question, gone: true }]
      : [],
  );
  const all: NotPublishable["held"] = [...lacks.held, ...sums];
  return { is: "not_publishable", cannotGo, unread: lacks.unread, held: all };
}
