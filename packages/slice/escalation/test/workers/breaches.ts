// What the cases do again and again: a breach of two rules that a member determined, and what comes after it.
import type { Id } from "@civicsmith/kernel-grammar";
import { linkCure, recordConsequence } from "@civicsmith/slice-breach-effects";
import type { DeterminationId, FindingAsked } from "@civicsmith/slice-determinations";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { declareNorm, recordKnownThrough } from "@civicsmith/substrate-norms";
import { holdEvent } from "@civicsmith/substrate-time";
import { at, START, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { type Judged, judged, type Rule } from "@civicsmith/world-determinations/cases";
import {
  changePursuit,
  type EscalationEnding,
  type EscalationShown,
  endEscalation,
  openEscalation,
  type PursuitChange,
} from "../../contract.ts";

export const wrote = (words: string) => ({ words, drafted: null });
export const WHY = wrote("Leases must be published.");
type Outcome = "compliant" | "noncompliant" | "unclear";
/** What a determination finds of each of the two rules; one left out isn't judged. */
export type Finds = { readonly publish?: Outcome; readonly vote?: Outcome };

type Piece = Awaited<ReturnType<typeof passage>>;
/** A breach: one of each thing, a second rule, and the determination that finds both broken. */
export type Breach = OneOfEach & { readonly second: Rule; readonly vote: string; readonly did: Piece };
const day = (text: string) => ({ value: text, precision: "day", zone: "America/Halifax" });
/** Has a member judge an act of the office's by the rules that something is found of. */
async function found(w: World, one: Breach, finds: Finds, more: Partial<Judged>, who: Who): Promise<DeterminationId> {
  const [first, ...beside] = [
    { rule: one.rule, outcome: finds.publish },
    { rule: one.second, outcome: finds.vote },
  ].flatMap(({ rule, outcome }) => (outcome === undefined ? [] : [{ rule, outcome }]));
  if (first === undefined) throw new TypeError("neither rule is judged by");
  const { event, office, did } = one;
  const of = { event, office, shownBy: [did], findings: [heldIn(one)], asks: "When was the lease due?", beside };
  return judged(w, { ...of, rule: first.rule, ...more }, first.outcome, who);
}
/** A second rule, which one act can keep or break beside the first: neither of the rules that have a list would do. */
async function ordinance(w: World, office: string, who: Who): Promise<Rule> {
  const { document } = await bring(w, "Harbour Ordinance 9: a lease is put to a vote.", {}, who);
  const cites = { document, extent: paragraph(0) };
  const { id: norm } = await w.done(who, declareNorm, {
    ...{ citation: "Harbour Ordinance 9", kind: "ordinance", issuer: { entity: office }, basis: { enactment: cites } },
    held: { state: "text", text: [cites] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: true, date: day("2020-01-01"), cites }, end: { stated: false } },
    ...{ supersedes: null, reason: "It binds the office too.", inquiry: null, restrictedTo: null, detail: null },
  } as never);
  const through = at(START).slice(0, 10);
  await w.done(who, recordKnownThrough, { norm, through, source: cites, reason: "It was read." } as never);
  const by = { norm, path: null };
  await w.done(who, recordImposition, { norm, body: office, by, cites, reason: "It names it." } as never);
  return { norm, document };
}
export async function breach(w: World, project: Id<string> = TIPS, who: Who = "ann"): Promise<Breach> {
  const one = await oneOfEach(w, { project, who });
  const second = await ordinance(w, one.office, who);
  const both = { ...one, second, vote: second.norm, did: await passage(w, one.document, 1, who) };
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
export const cured = async (w: World, breach: string, norm: string, by: string, who: Who = "ann") =>
  (await w.done(who, linkCure, { breach, norm, portion: null, by, why: null })).cure.cure;
/** The breach of one rule is judged to have done no harm. */
export const harmless = (w: World, determination: string, norm: string, who: Who = "ann") =>
  w.done(who, recordConsequence, {
    determination,
    states: {
      ...{
        norm,
        portion: null,
        affected: { is: "class", says: wrote("The harbour's tenants"), entity: null },
        measure: { in: "people" },
      },
      ...{
        extent: { state: "assessed", least: "0", most: "0", how: wrote("Nobody was turned away."), restsOn: [] },
        period: { from: null, to: null },
        followsBy: null,
      },
    },
  } as never);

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
