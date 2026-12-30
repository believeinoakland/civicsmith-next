// What the cases do again and again: a breach of two rules that a member determined, and what comes after it.
import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import { mayStandOutside } from "@civicsmith/slice-action";
import { linkCure, recordConsequence, reviseConsequence } from "@civicsmith/slice-breach-effects";
import { type DeterminationId, type FindingAsked, statementOf } from "@civicsmith/slice-determinations";
import { holdEvent } from "@civicsmith/substrate-time";
import { TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { arrivedAt, bring } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { determinationsOf } from "@civicsmith/world-actions";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { canceled, type Judged, judged, type Rule, ruleOf } from "@civicsmith/world-determinations/cases";
import {
  changePursuit,
  type EscalationEnding,
  type EscalationShown,
  endEscalation,
  openEscalation,
  type PursuitChange,
} from "../../contract.ts";
import { actionsOf } from "./family.ts";

export const wrote = (words: string) => ({ words, drafted: null });
export const WHY = wrote("Leases must be published.");
type Outcome = "compliant" | "noncompliant" | "unclear";
/** What a determination finds of each of the two rules; one left out isn't judged. */
export type Finds = { readonly publish?: Outcome; readonly vote?: Outcome };

type Piece = Awaited<ReturnType<typeof passage>>;
/** A breach: one of each thing, a second rule, and the determination that finds both broken. */
export type Breach = OneOfEach & {
  readonly project: Id<string>;
  readonly second: Rule;
  readonly vote: string;
  readonly did: Piece;
};
const day = (text: string) => ({ value: text, precision: "day", zone: "America/Halifax" });
/** Has a member judge an act of the office's by the rules that something is found of. */
async function found(w: World, one: Breach, finds: Finds, more: Partial<Judged>, who: Who): Promise<DeterminationId> {
  const [first, ...beside] = [
    { rule: one.rule, outcome: finds.publish },
    { rule: one.second, outcome: finds.vote },
  ].flatMap(({ rule, outcome }) => (outcome === undefined ? [] : [{ rule, outcome }]));
  if (first === undefined) throw new TypeError("neither rule is judged by");
  const { project, event, office, did } = one;
  const of = {
    project,
    event,
    office,
    shownBy: [did],
    findings: [heldIn(one)],
    asks: "When was the lease due?",
    beside,
  };
  return judged(w, { ...of, rule: first.rule, ...more }, first.outcome, who);
}
export async function breach(w: World, project: Id<string> = TIPS, who: Who = "ann"): Promise<Breach> {
  const one = await oneOfEach(w, { project, who });
  // Another board asks the same of the act, so one can be kept and the other broken.
  const second = await ruleOf(w, "board", one.office);
  const both = { ...one, project, second, vote: second.norm, did: await passage(w, one.document, 1, who) };
  return { ...both, determination: await judgedAnew(w, both, { publish: "noncompliant", vote: "noncompliant" }, who) };
}
/** The platform ends a storage operation that never yields, as acts one after the other in a case are. */
export const breathe = () => new Promise((go) => setTimeout(go, 0));

/** The finding of a prepared case that a breach is judged by, where a case says no other. */
export const heldIn = ({ question }: Pick<Breach, "question">, preparation = "PREP-2026-aaaaaaaaaaaaaaaa") =>
  ({ from: "held", preparation, finding: question }) as const;
/** A finding of the project's that is published. */
export async function publishedIn(w: World, project: Id<string>, who: Who = "ann"): Promise<FindingAsked> {
  const words = "Was the lease ever posted?";
  const paper = await bring(w, "The minutes say that no lease was posted.", {}, who);
  const { question, claim } = await concluded(w, words, "It was not", paper.document, {}, who);
  const edition = await published(w, { project, question, papers: [paper], claim } as never);
  return { from: "published", ...edition, finding: question };
}
/** A member judges the act anew, and the determination takes the place of the last. */
export async function judgedAnew(
  w: World,
  one: Breach,
  finds: Finds,
  who: Who = "ann",
  place = one.determination,
  findings: readonly FindingAsked[] = [heldIn(one)],
) {
  await breathe();
  return found(w, one, finds, { inPlaceOf: place, findings, reason: wrote("We looked again.") }, who);
}
/** A later act of the office, found in a project to comply with both rules. */
export async function laterAct(w: World, one: Breach, project: Id<string>, who: Who = "ann"): Promise<DeterminationId> {
  await breathe();
  const event = await w.done(who, holdEvent, {
    ...{ kind: "discretion", status: "scheduled", where: null, concerns: [one.office], within: null },
    attestation: { testimony: { basis: "I was there too.", date: day("2026-05-20") } },
  } as never);
  return found(w, one, { publish: "compliant", vote: "compliant" }, { project, event: event.id }, who);
}
/** Has the office cancel the act by a paper of its own, and a member link that as the cure of a breach by it. */
export async function undone(
  w: World,
  one: Breach,
  norm: string,
  determination = one.determination,
  on = "2026-08-04",
) {
  await breathe();
  const { document, piece } = await canceled(w, { on, by: one.office });
  const breach = { breach: determination, norm, portion: null };
  const { cure } = await w.done("ann", linkCure, { ...breach, cure: { undone: piece }, why: null });
  return { document, piece, cure: cure.cure };
}
export const cured = async (w: World, breach: string, norm: string, by: string, who: Who = "ann") =>
  (await w.done(who, linkCure, { breach, norm, portion: null, cure: { by }, why: null })).cure.cure;
const part = (norm: string, amount: string, how: string) => ({
  ...{
    norm,
    portion: null,
    affected: { is: "class", says: wrote("The harbour's tenants"), entity: null },
    measure: { in: "people" },
  },
  ...{
    extent: { state: "assessed", least: amount, most: amount, how: wrote(how), restsOn: [] },
    period: { from: null, to: null },
    followsBy: null,
  },
});
/** What the breach of one rule did: seven were turned away. */
export const did = async (w: World, determination: string, norm: string) =>
  (await w.done("ann", recordConsequence, { determination, states: part(norm, "7", "Counted.") } as never)).consequence
    .consequence;
/** The breach of one rule did no harm, or what was recorded of it (`before`) is settled as that. */
export const harmless = (
  w: World,
  determination: string,
  norm: string,
  who: Who = "ann",
  before: string | null = null,
) => {
  const states = part(norm, "0", "Nobody was turned away.");
  return before === null
    ? w.done(who, recordConsequence, { determination, states } as never)
    : w.done(who, reviseConsequence, { consequence: before, states, reason: wrote("There was no breach.") } as never);
};

// ---- what may be told outside ----

/** The papers that a statement rests on and that may not stand outside the team; or why there is no statement at all. */
export async function inTheWay(w: World, determination: string, norm: string): Promise<readonly string[] | string> {
  const kept: string[] = [];
  const of = { norm: norm as never, portion: null };
  const answer = statementOf(determinationsOf(w), await w.as("ann"), determination, of, (document) => {
    const may = mayStandOutside(actionsOf(w), document);
    if (!may) kept.push(document);
    return may;
  });
  return answer.ok || kept.length > 0 ? kept : String(answer.facts?.[0]?.code);
}
/** Says of every paper that what is stated of a norm rests on that no one gave it, so that it may stand outside. */
export async function tellable(w: World, determination: string, ...norms: readonly string[]) {
  for (const norm of norms) {
    for (const document of await inTheWay(w, determination, norm)) {
      await breathe();
      await noOneGave(w, document);
    }
    assert.deepEqual(await inTheWay(w, determination, norm), []);
  }
}
export const noOneGave = (w: World, document: string) =>
  w.done("ann", recordGiver, {
    ...{ document, arrived: arrivedAt(w, document), giver: "no_one" },
    reason: "It lay on the counter.",
  });

// ---- escalations ----

export async function open(w: World, determination: string, who: Who = "ann"): Promise<EscalationShown> {
  await breathe();
  return (await w.done(who, openEscalation, { determination, reason: WHY })).escalation;
}
export const change = (one: EscalationShown, to: PursuitChange) => ({
  ...{ escalation: one.escalation, seen: one.seen, change: to },
  reason: wrote(`So we ${to} it.`),
});
export async function changed(w: World, one: EscalationShown, to: PursuitChange, who: Who = "ann") {
  await breathe();
  return (await w.done(who, changePursuit, change(one, to))).escalation;
}
export const ending = (one: EscalationShown, as: EscalationEnding) => ({
  ...{ escalation: one.escalation, seen: one.seen, ending: as },
  reason: wrote("It is over."),
});
export async function ended(w: World, one: EscalationShown, as: EscalationEnding, who: Who = "ann") {
  await breathe();
  return (await w.done(who, endEscalation, ending(one, as))).escalation;
}
