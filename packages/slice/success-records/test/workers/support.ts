// What the cases do again and again: a piece that shows something, an answered question, a success as a member states
// one, and a breach of a rule with its harm and its cure.
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { linkCure, recordConsequence, stateAddressed } from "@civicsmith/slice-breach-effects";
import type { DeterminationsForCases } from "@civicsmith/slice-case-checks";
import { concludeQuestion } from "@civicsmith/slice-citing";
import { determinationOf, type NormOutcome } from "@civicsmith/slice-determinations";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { recordFact } from "@civicsmith/substrate-money";
import { attest, chooseGoverning, eventDocuments, holdEvent, readEvent } from "@civicsmith/substrate-time";
import { DUES, TIPS, value, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { accepted, concluded } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { timeOf } from "@civicsmith/world/substrate-time";
import { determinationsOf } from "@civicsmith/world-determinations";
import { type Judged, judged, officeOf, ruleOf } from "@civicsmith/world-determinations/cases";
import { type OutcomeCarriedAsked, recordSuccess, type SuccessAsked } from "../../contract.ts";

const ZONE = "America/Halifax";
export const day = (written: string) => ({ value: written, precision: "day", zone: ZONE });
export const says = (words: string) => ({ words, drafted: null });

/** Lets the runtime write what was stored: every wait in these cases is met in memory, and it gives up a write that waits
 *  half a minute for the end of one event. */
export const rested = () => new Promise<void>((done) => setTimeout(done, 0));

export const event = async (w: World, date: JsonValue, concerns: readonly string[] = []) => {
  await rested();
  const held = await w.done("ann", holdEvent, {
    kind: "award",
    status: "scheduled",
    attestation: { testimony: { basis: "I was there.", date } },
    where: null,
    concerns,
    within: null,
  });
  return held.id as string;
};

/** Places an event at another day, which a member says governs. */
export async function placedAt(w: World, its: string, date: string): Promise<void> {
  await governs(w, its, { testimony: { basis: "The clerk.", date: day(date) } });
}
/** Has an event dated by one attestation more, which a member says governs. */
export async function governs(w: World, its: string, attestation: JsonValue): Promise<void> {
  await rested();
  const before = (await w.done("ann", readEvent, { event: its })).attestations.map(({ id }) => id);
  const held = await w.done("ann", attest, { event: its, attestation });
  const added = held.attestations.find(({ id }) => !before.includes(id));
  await w.done("ann", chooseGoverning, { event: its, attestation: added?.id ?? "", reason: "The clerk knows." });
}

/** A passage of a document of its own, seen by one project alone where one is named. */
export async function piece(w: World, words: string, only: typeof DUES | null = null) {
  const { document } = await bring(w, words);
  const marked = await passage(w, document);
  if (only !== null) await limit(w, document, [only]);
  return { document: document as string, given: { piece: marked } };
}
/** A question the team answered by one document. */
export async function answered(w: World, words: string, document: string) {
  const its = await concluded(w, words, "It was so", document);
  return { ...its, question: its.question as string };
}

/** Has the team answer a question by all its legs as they stand, in a version of the name given. */
export async function answers(w: World, question: string, version = "first") {
  await accepted(w, question, "It was so", version);
  const { seen } = await w.done("ann", readQuestion, { question });
  await w.done("ann", concludeQuestion, {
    question,
    seen,
    version,
    falsifier: { none: true },
    drafted: null,
    againstOffice: { against: false },
  });
}

/** What a member states of the matter given, shown by what is given. */
export const stating = (
  matter: SuccessAsked["matter"],
  shownBy: SuccessAsked["shownBy"],
  more: Partial<SuccessAsked> = {},
): SuccessAsked => ({
  project: TIPS,
  matter,
  says: says("The lease was put to a vote."),
  on: "2026-04-01",
  shownBy,
  figures: [],
  sequence: null,
  cause: null,
  replaces: null,
  ...more,
});
export const recorded = async (w: World, asked: SuccessAsked, who: Who = "ann") =>
  (await w.done(who, recordSuccess, asked)).success;

/** A payment read from a document of its own, seen by one project alone where one is named. */
export async function paid(w: World, amount: string, standing: string, only: typeof DUES | null = null) {
  const { document } = await bring(w, `Paid ${amount} for the dredging, ${standing}.`);
  if (only !== null) await limit(w, document, [only]);
  const cited = { document, extent: paragraph(0) };
  const { fact } = await w.done("ann", recordFact, {
    figure: amount,
    kind: "payment",
    phase: "actual",
    stage: "paid",
    adjusts: null,
    standing: { standing, words: standing, passage: cited },
    basis: "cash",
    period: { period: day("2026-03-01") },
    debtPart: null,
    payer: { stated: true, entity: await entity(w, "office", "Port Board") },
    payee: { stated: true, entity: await entity(w, "institution", "Harbour Works") },
    balanceClass: null,
    buys: null,
    concerns: [],
    source: { passage: cited },
    method: "typed",
    inquiry: null,
  } as never);
  return fact as string;
}

/** A difference worked out from a figure in each of two documents. */
export const calculated = async (w: World, ...from: readonly [string, string]) =>
  (
    await w.done("ann", createCalculation, {
      question: "How many days were left?",
      terms: { counts: "days", population: null, definition: null, measuresOn: null },
      period: { value: "2026", precision: "edtf", zone: ZONE },
      kind: "difference",
      inputs: from.map((document, n) => ({
        name: ["a", "b"][n],
        ref: {
          figure: { value: ["10", "5"][n], sign: "+", precision: "exact" },
          cites: { document, extent: paragraph(0) },
        },
      })),
      recipe: null,
      threshold: null,
      methodNote: null,
      evidenceOf: [],
      focus: null,
    } as never)
  ).id as string;

/** A question answered in a published case of the project's. */
export async function foundPublished(w: World, words = "Was the lease put to a vote?") {
  const paper = await bring(w, `The minutes, on this: ${words}`);
  const its = await concluded(w, words, "It was not", paper.document);
  const about = { project: TIPS, question: its.question as string, papers: [paper], claim: its.claim } as const;
  const publish = (of?: Parameters<typeof published>[2]) => published(w, about, of);
  return { question: its.question as string, document: paper.document as string, publish, edition: await publish() };
}

/** What stands laid before the questions of a determination's rule: each document, and the kind it was laid as. */
export const laidIn = (w: World, determination: string) =>
  value(determinationOf(determinationsOf(w), w.whole(), determination)).norms.flatMap((norm) =>
    norm.answers.flatMap(({ laid }) =>
      laid.flatMap((one) => (one.is === "stands" ? one.documents.map(({ document, as }) => ({ document, as })) : [])),
    ),
  );
/** Removes a document for good, and lets whatever rests on it hear so. */
export async function purge(w: World, document: string): Promise<void> {
  await rested();
  const ground = { ground: "unlawful_to_hold" } as const;
  await w.done("ann", expungeDocument, { document, ground, reason: "It may not be held." } as never);
  await w.settle();
}

type More = Partial<Pick<Judged, "shownBy" | "did" | "asks" | "cause" | "inPlaceOf" | "rule" | "beside">>;
/** A breach of a rule that binds an office, found on a published finding, and what a later act of the office's is judged
 *  by. A document of its own says when the rule was in force, where one is named. */
export async function breach(w: World, datedIn: string | null = null) {
  const office = await officeOf(w);
  const its = await ruleOf(w, "contracts", office, { datedIn });
  const found = await foundPublished(w);
  const findings = [{ from: "published", ...found.edition, finding: found.question } as const];
  const minutes = await passage(w, (await bring(w, "The minutes: the contract was signed.")).document);
  const act = await event(w, day("2024-06-03"));
  /** Judges by that rule the act found to break it, where no other is given. */
  const determined = async (outcome: NormOutcome, of = act, on: Judged["findings"] = findings, more: More = {}) => {
    await rested();
    return judged(w, { event: of, office, findings: on, rule: its, shownBy: [minutes], ...more }, outcome);
  };
  const id = await determined("noncompliant");
  /** The papers that give the day of an act, the contract that shows it among them. */
  const dating = (of: string) => value(eventDocuments(timeOf(w), w.whole(), of));
  /** A later act of the office's that kept the rule, as the team found. */
  const kept = async () => determined("compliant", await event(w, day("2024-09-10")));
  /** The norm that adopts the rule, and the documents that show the breach by it. */
  const documents = [its.document, its.by.document, minutes.document as string, ...dating(act)];
  const shown = { adopting: its.by.norm, documents };
  return {
    ...{ office, withdraw: its.withdraw },
    ...{ id, act, findings, determined, kept, shown, dating, found, minutes },
    ...{ norm: its.norm, citation: its.citation, case: found.edition.case as string },
  };
}
type Breach = Awaited<ReturnType<typeof breach>>;

/** A part of a breach's harm, not yet said to be put right. */
export const harm = async (w: World, its: Breach, determination = its.id) =>
  (
    await w.done("ann", recordConsequence, {
      determination,
      states: {
        norm: its.norm,
        portion: null,
        affected: { is: "class", says: says("The harbour's tenants."), entity: null },
        measure: { in: "money", currency: "usd" },
        extent: { state: "assessed", least: "1000", most: "2500", how: says("From the rents."), restsOn: [] },
        period: { from: "2024-06-01", to: "2024-06-30" },
        followsBy: null,
      },
    })
  ).consequence.consequence as string;
/** What a member says of whether a part was put right. */
export const putRight = (w: World, its: Breach, consequence: string, addressed = true) =>
  w.done("ann", stateAddressed, {
    consequence,
    addressed,
    how: addressed ? "compensated" : null,
    why: says("They were paid."),
    shownBy: [{ piece: its.minutes }],
  });
export const cured = async (w: World, its: Breach, by: string, broken = its.id) => {
  await rested();
  const linked = await w.done("ann", linkCure, {
    breach: broken,
    norm: its.norm,
    portion: null,
    cure: { by },
    why: null,
  });
  return linked.cure.cure as string;
};

export const carrying = (what: OutcomeCarriedAsked, its: { readonly case: string }) => ({
  what,
  case: its.case,
  says: says("The board put it right."),
});

type OfEdition = Awaited<ReturnType<DeterminationsForCases["over"]>>;
/** What of an edition is told as over, or can't be told: without what the record bears out (`OutcomeStands`). */
export const overOnly = (all: OfEdition) =>
  all?.filter(
    (one): one is Exclude<NonNullable<OfEdition>[number], { stands: true }> => one === null || !("stands" in one),
  );
