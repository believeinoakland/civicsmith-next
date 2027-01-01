// Why a case leaves an outcome out, as far as the record tells it without a case: that it holds no more, or that what was
// linked as showing an act undone could be shown in no case. What a case itself adds, `for-cases.ts` and `undone.ts` say.
//
// Each is told by what the call reads of the cure, the harm or the success on the act's own page, and by no more: where
// that gives no cause, it is said alone that the outcome doesn't hold.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { consequenceOf, cureOf } from "@civicsmith/slice-breach-effects";
import type { OutcomeOut } from "@civicsmith/slice-case-check-forms";
import { heldFor } from "./once.ts";
import { type Carried, isShownNoMore, outcomeRefused } from "./outcomes.ts";
import type { Gathered } from "./own-acts.ts";
import { statedIn } from "./ruling.ts";
import type { State } from "./state.ts";
import { isPartKept } from "./stating.ts";
import { replacedBy } from "./successes.ts";
import { daysOut, outFor, undoingRead } from "./undone.ts";
import { mayTellGone, outcomeGone, outcomeLost } from "./withdrawn.ts";
import { writtenIn } from "./words.ts";

/** What a cure that stands no more says of itself (`because` of `CureShown`), in the words of a case. */
const STANDS_NOT: Readonly<Partial<Record<string, OutcomeOut["why"]>>> = {
  breach_reads_otherwise: "breach_no_more",
  act_reads_otherwise: "later_act_otherwise",
  order_untold: "order_untold",
  not_the_office: "not_the_office",
  document_gone: "passage_gone",
};
/** Whether an event that a cure or a harm goes by was withdrawn for the call, as recorded by mistake. */
function isWithdrawnFor({ given: { effects } }: State, ctx: CallContext, { kind, id }: Carried["of"]): boolean {
  if (kind === "success") return false;
  if (kind === "cure") {
    const cure = cureOf(effects, ctx, id);
    return cure.ok && cure.value.because === "event_withdrawn";
  }
  const part = consequenceOf(effects, ctx, id);
  return part.ok && part.value.stirred.includes("event_withdrawn");
}
/** Whether no case goes by an outcome for an event that was withdrawn, of which the call could see what was. */
const isGoneFor = (state: State, ctx: CallContext, project: Id<string>, of: Carried["of"]): boolean => {
  const gone = outcomeGone(state, project, of);
  return gone !== null && mayTellGone(state, ctx, gone);
};
/** Why an outcome carried holds no more. `gathered` has what shows each success. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function whyOver(
  state: State,
  ctx: CallContext,
  { carried, project, of }: Carried,
  gathered: ReadonlyMap<string, Gathered>,
): OutcomeOut {
  const { effects, whole } = state.given;
  if (writtenIn(state, carried)("says")?.gone === "expunged") return outFor("words_removed");
  // Told first, and alike whatever a paper out of the call's sight still holds of that event.
  if (isWithdrawnFor(state, ctx, of) || isGoneFor(state, ctx, project, of)) return outFor("event_withdrawn");
  const lost = outcomeLost(state, project, of);
  // What showed it was removed for good (`removed` tells of it), so that nothing is left to read or to link anew.
  if (lost === null && isShownNoMore(state, of)) return outFor("over");
  if (of.kind === "success") {
    if (replacedBy(state, of.id) !== null) return outFor("newer_success");
    const refused = outcomeRefused(state, whole(), project, of, gathered);
    // What shows it can't be told now, which doesn't say that it holds no more.
    if (refused?.code === "own_acts_unreadable") return outFor("breach_not_stated");
    return outFor(refused?.code === "cause_own_act_only" ? "own_acts_alone" : "over");
  }
  if (of.kind === "cure") {
    const cure = cureOf(effects, ctx, of.id);
    if (!cure.ok) return outFor("over");
    const { ended, because, by } = cure.value;
    if (ended !== null) return outFor("cure_ended");
    // Nothing that all of the project see attests the act any more. Who reads the cure still sees another paper of it, by which
    // the evidence shows what it did: no case can state it, and that it shows otherwise now would be untrue.
    if (lost !== null) return outFor("breach_not_stated");
    const why = STANDS_NOT[because ?? ""] ?? "over";
    const isOfPaper = "undone" in by && (why === "not_the_office" || why === "passage_gone");
    return outFor(why, isOfPaper ? by.undone.document : null);
  }
  const part = consequenceOf(effects, ctx, of.id);
  if (!part.ok) return outFor("over");
  const [latest] = part.value.addressed;
  if (part.value.replacedBy !== null) return outFor("harm_replaced");
  if (latest?.why.act !== of.statement) return outFor("statement_replaced");
  if (lost !== null) return outFor("breach_not_stated");
  return outFor(part.value.breachReads === "not_followed" ? "over" : "breach_no_more");
}

/** Why no case could state an outcome that holds: an event that it goes by was withdrawn, though a paper that not all of the
 *  project may see still holds it; or, of an act undone, by what was linked and by the days as the record has them;
 *  `null` where the record keeps none back, and for any other outcome. Of the act's days nothing is said to a call from
 *  which a part of that act is kept. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export function whyInNoCase(state: State, ctx: CallContext, { project, of }: Carried): OutcomeOut | null {
  if (isGoneFor(state, ctx, project, of)) return outFor("event_withdrawn");
  const cure = of.kind === "cure" ? cureOf(state.given.effects, ctx, of.id) : null;
  if (!cure?.ok || !("undone" in cure.value.by)) return null;
  const read = undoingRead(state, of.id);
  if (!("on" in read)) return read;
  const { breach, norm, portion } = cure.value;
  const held = heldFor(state, project, breach);
  if (norm === null || held === null || isPartKept(state, ctx, held)) return null;
  const statement = statedIn(state, held, { norm, portion }, null);
  return statement === null ? null : daysOut(read, statement);
}
