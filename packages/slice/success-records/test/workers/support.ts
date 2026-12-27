// What the cases do again and again: a piece that shows something, an answered question, a success as a member states
// one, and a breach of a rule with its harm and its cure.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { linkCure, recordConsequence, stateAddressed } from "@civicsmith/slice-breach-effects";
import { concludeQuestion } from "@civicsmith/slice-citing";
import { type DeterminationAsked, determine, type NormOutcome } from "@civicsmith/slice-determinations";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { recordFact } from "@civicsmith/substrate-money";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { declareNorm } from "@civicsmith/substrate-norms";
import { attest, chooseGoverning, holdEvent, readEvent } from "@civicsmith/substrate-time";
import { DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { accepted, concluded } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { type OutcomeCarriedAsked, recordSuccess, type SuccessAsked } from "../../contract.ts";

const ZONE = "America/Halifax";
export const day = (written: string) => ({ value: written, precision: "day", zone: ZONE });
export const says = (words: string) => ({ words, drafted: null });

export const event = async (w: World, date: JsonValue) =>
  (
    await w.done("ann", holdEvent, {
      kind: "award",
      status: "scheduled",
      attestation: { testimony: { basis: "I was there.", date } },
      where: null,
      concerns: [],
      within: null,
    })
  ).id as string;

/** Places an event at another day, which a member says governs. */
export async function placedAt(w: World, its: string, date: string): Promise<void> {
  await governs(w, its, { testimony: { basis: "The clerk.", date: day(date) } });
}
/** Has an event dated by one attestation more, which a member says governs. */
export async function governs(w: World, its: string, attestation: JsonValue): Promise<void> {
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

async function norm(w: World, citation: string, office: string | null = null, datedIn: string | null = null) {
  const { document } = await bring(w, `${citation}: a lease is put to a vote.`);
  const cites = { document: datedIn ?? document, extent: paragraph(0) };
  const bound = (date: string) => ({ stated: true, date: day(date), cites });
  const { id } = await w.done("ann", declareNorm, {
    citation,
    kind: "policy",
    issuer: office === null ? { name: "The League of Ports" } : { entity: office },
    held: { state: "text", text: [{ document, extent: paragraph(0) }] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound("2000-01-01"), end: bound("2030-12-31") },
    basis: null,
    supersedes: null,
    reason: "The port measures itself by it.",
    inquiry: null,
    restrictedTo: null,
    detail: null,
  } as never);
  return { norm: id as string, document: document as string };
}

/** A breach of a rule that binds a board, found on a published finding, and what a later act of the board's is
 *  determined by. A document of its own says when the rule was in force, where one is named. */
export async function breach(w: World, datedIn: string | null = null) {
  const office = await entity(w, "office", "Port Ellery Board");
  const its = await norm(w, "LP 101", null, datedIn);
  const by = await norm(w, "Resolution 7", office);
  await w.done("ann", recordAdoption, {
    norm: its.norm,
    body: null,
    act: { norm: by.norm },
    cites: { document: by.document, extent: paragraph(0) },
    from: { date: "2020-01-01" },
    detail: null,
    reason: "The board adopted it.",
  });
  const found = await foundPublished(w);
  const findings = [{ from: "published", ...found.edition, finding: found.question } as const];
  const minutes = await passage(w, (await bring(w, "The minutes: the lease was signed.")).document);
  const act = await event(w, day("2024-06-03"));
  /** What a judgment by that rule states, of the act found to break it where no other is given. */
  const asked = async (
    outcome: NormOutcome,
    of = act,
    on: DeterminationAsked["findings"] = findings,
  ): Promise<Omit<DeterminationAsked, "project">> => ({
    act: { event: of, office, shownBy: [minutes] },
    findings: on,
    norms: [
      {
        norm: its.norm,
        portion: null,
        outcome,
        rows: [{ requires: await passage(w, its.document, 0), did: { piece: minutes }, reading: "aligns", note: null }],
        questions: [],
      },
    ],
    cause: null,
    comparison: null,
  });
  const determined = async (...of: Parameters<typeof asked>) =>
    (await w.done("ann", determine, { project: TIPS, ...(await asked(...of)) })).determination as string;
  const id = await determined("noncompliant");
  /** A later act of the board's that kept the rule, as the team found. */
  const kept = async () => determined("compliant", await event(w, day("2024-09-10")));
  /** The norm that adopts the rule, and the documents that show the breach by it. */
  const shown = { adopting: by.norm, documents: [its.document, by.document, minutes.document as string] };
  return {
    id,
    act,
    asked,
    determined,
    kept,
    shown,
    norm: its.norm,
    found,
    case: found.edition.case as string,
    minutes,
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
export const cured = async (w: World, its: Breach, by: string, broken = its.id) =>
  (await w.done("ann", linkCure, { breach: broken, norm: its.norm, portion: null, by, why: null })).cure.cure as string;

export const carrying = (what: OutcomeCarriedAsked, its: { readonly case: string }) => ({
  what,
  case: its.case,
  says: says("The board put it right."),
});
