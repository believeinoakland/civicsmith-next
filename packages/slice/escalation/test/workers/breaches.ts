// What the cases do again and again: a breach of two rules that a member determined, and what comes after it.
import type { Id } from "@civicsmith/kernel-grammar";
import { linkCure, recordConsequence } from "@civicsmith/slice-breach-effects";
import { type DeterminationId, determine, type FindingAsked, supersede } from "@civicsmith/slice-determinations";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { declareNorm, recordKnownThrough } from "@civicsmith/substrate-norms";
import { holdEvent } from "@civicsmith/substrate-time";
import { at, START, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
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
export type Breach = OneOfEach & { readonly vote: string; readonly says: Piece; readonly did: Piece };
const day = (text: string) => ({ value: text, precision: "day", zone: "America/Halifax" });
const cited = async (w: World, one: OneOfEach, who: Who) => ({
  says: await passage(w, one.document, 0, who),
  did: await passage(w, one.document, 1, who),
});
const normsOf = ({ norm, vote, says, did }: Omit<Breach, keyof OneOfEach> & { norm: string }, finds: Finds) =>
  (
    [
      [norm, finds.publish],
      [vote, finds.vote],
    ] as const
  ).flatMap(([id, outcome]) =>
    outcome === undefined
      ? []
      : [
          {
            ...{ norm: id, portion: null, outcome },
            questions: outcome === "unclear" ? [{ ask: wrote("When was the lease due?"), acknowledged: [] }] : [],
            rows: [
              {
                requires: says,
                did: { piece: did },
                reading: outcome === "compliant" ? "aligns" : "diverges",
                note: null,
              },
            ],
          },
        ],
  ) as never;
export async function breach(w: World, project: Id<string> = TIPS, who: Who = "ann"): Promise<Breach> {
  const one = await oneOfEach(w, { project, who });
  const cites = { document: one.document, extent: paragraph(0) };
  const vote = await w.done(who, declareNorm, {
    ...{ citation: "Harbour Ordinance 9", kind: "ordinance", issuer: { entity: one.office } },
    ...{
      held: { state: "text", text: [cites] },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
    },
    ...{
      period: { start: { stated: true, date: day("2020-01-01"), cites }, end: { stated: false } },
      basis: { enactment: cites },
    },
    ...{ supersedes: null, reason: "It binds the office too.", inquiry: null, restrictedTo: null, detail: null },
  } as never);
  await w.done(who, recordKnownThrough, {
    norm: vote.id,
    through: at(START).slice(0, 10),
    source: cites,
    reason: "It was read.",
  } as never);
  await w.done(who, recordImposition, {
    norm: vote.id,
    body: one.office,
    by: { norm: vote.id, path: null },
    cites,
    reason: "It names it.",
  } as never);
  const pieces = { vote: vote.id, ...(await cited(w, one, who)) };
  const both = { ...one, ...pieces };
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
  const { determination } = await w.done(who, supersede, {
    determination: place,
    by: {
      act: { event: one.event, office: one.office, shownBy: [one.did] },
      ...{ cause: null, comparison: null },
      findings,
      norms: normsOf(one, finds),
    },
    reason: wrote("We looked again."),
  } as never);
  return determination as DeterminationId;
}
/** A later act of the office, found in a project to comply with both rules. */
export async function laterAct(w: World, one: Breach, project: Id<string>, who: Who = "ann"): Promise<DeterminationId> {
  await breathe();
  const event = await w.done(who, holdEvent, {
    ...{ kind: "discretion", status: "scheduled", where: null, concerns: [one.office], within: null },
    attestation: { testimony: { basis: "I was there too.", date: day("2026-05-20") } },
  } as never);
  const { determination } = await w.done(who, determine, {
    ...{ project, act: { event: event.id, office: one.office, shownBy: [one.did] }, cause: null, comparison: null },
    findings: [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }],
    norms: normsOf(one, { publish: "compliant", vote: "compliant" }),
  } as never);
  return determination;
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
