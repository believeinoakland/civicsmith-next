// Why the case states no outcome of a rule, for its owners alone: `null` where something stands in the way that this call
// may not see, or couldn't have seen as it went, and then no more is told, not even that.
import type { RuleUnstated } from "@civicsmith/slice-case-check-forms";
import type { StatedInCase } from "@civicsmith/slice-case-checks";
import type { DeterminationHeld, NormShown } from "@civicsmith/slice-determinations";
import type { Ruled } from "./ruling.ts";

type NotPublishable = Extract<RuleUnstated, { readonly is: "not_publishable" }>;
const unreadOf = (norm: NormShown) => [...new Set(norm.answers.flatMap(({ unread }) => unread))];
/** The questions that a removal holds; `""` stands for the act's days and for how the rule stood. */
function heldOf({ act }: DeterminationHeld, norm: NormShown): NotPublishable["held"] {
  const isHeld = (why: readonly string[] | undefined) => why?.includes("evidence_removed") === true;
  const questions = norm.answers.filter(({ reads }) => isHeld(reads?.why));
  const states = "by" in norm.shows ? norm.shows.worked.states : null;
  const isRule =
    states?.is === "undetermined" &&
    states.missing.some(({ needs, why }) => isHeld(why) && !(typeof needs === "object" && "question" in needs));
  const went = [...act.removed, ...(norm.inForce?.removed ?? []), ...(norm.binds?.removed ?? [])];
  return [
    ...questions.map(({ question, removed }) => ({ question, gone: removed !== null })),
    ...(isRule ? [{ question: "", gone: went.length > 0 }] : []),
  ];
}
/** `own` is the determination as the call reads it. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function whyUnstated(
  held: DeterminationHeld,
  own: DeterminationHeld | null,
  { of, norm, rule, asked, holdBack, reasonsGone }: Ruled,
  stated: StatedInCase,
): RuleUnstated | null {
  const refused = [...new Set([...asked, ...holdBack])]
    .sort()
    .map((document) => ({ document, why: stated.whyNot(document, of) }));
  const cannotGo = refused.flatMap(({ document, why }) =>
    why === null || why === "not_told" ? [] : [{ document, why }],
  );
  const its = own?.norms.find((one) => one.norm === norm.norm && one.portion === norm.portion);
  if (own === null || its === undefined || refused.some(({ why }) => why === "not_told")) return null;
  const unread = unreadOf(norm);
  const all = heldOf(held, norm);
  const told = new Set([...unreadOf(its), ...heldOf(own, its).map(({ question }) => `held ${question}`)]);
  if (![...unread, ...all.map(({ question }) => `held ${question}`)].every((one) => told.has(one))) return null;
  if (rule.words === null)
    return { is: "none" in norm.shows && norm.shows.none === "words_unread" ? "words_unread" : "words_not_given" };
  if (reasonsGone.length > 0) return { is: "reason_gone", questions: reasonsGone };
  return { is: "not_publishable", cannotGo, unread, held: all };
}
