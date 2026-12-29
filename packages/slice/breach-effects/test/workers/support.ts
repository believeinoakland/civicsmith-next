// What the cases do again and again: an event, a published finding, and what a breach is judged on.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type DeterminationAsked, readDetermination, reevaluate } from "@civicsmith/slice-determinations";
import { recordFact } from "@civicsmith/substrate-money";
import { declareNorm } from "@civicsmith/substrate-norms";
import { attest, chooseGoverning, holdEvent, readEvent } from "@civicsmith/substrate-time";
import { DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { officeOf, ruleOf } from "@civicsmith/world-determinations/cases";
import { type ConsequenceAsked, recordConsequence, reviseConsequence } from "../../contract.ts";

/** The zone of the world's team. */
export const ZONE = "America/Halifax";
export const day = (written: string) => ({ value: written, precision: "day", zone: ZONE });

/** An event a member saw, on a day or a span of days, or on none. */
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
export async function placed(w: World, its: string, date: JsonValue): Promise<void> {
  const before = await w.done("ann", readEvent, { event: its });
  const held = await w.done("ann", attest, { event: its, attestation: { testimony: { basis: "The clerk.", date } } });
  const known = before.attestations.map(({ id }) => id);
  const added = held.attestations.find(({ id }) => !known.includes(id));
  await w.done("ann", chooseGoverning, { event: its, attestation: added?.id ?? "", reason: "The clerk knows." });
}
/** A policy of an office's whose text is a document of the team's, and further documents besides, and by which nothing is
 *  judged. */
export async function norm(w: World, citation: string, office: string, beside: readonly string[] = []) {
  const { document } = await bring(w, `${citation}: a lease is put to a vote.`);
  const bound = (date: string) => ({
    stated: true,
    date: day(date),
    cites: { document, extent: paragraph(0) },
  });
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "policy", issuer: { entity: office } },
    held: { state: "text", text: [document, ...beside].map((one) => ({ document: one, extent: paragraph(0) })) },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound("2000-01-01"), end: bound("2030-12-31") },
    ...{ basis: null, supersedes: null, reason: "The port measures itself by it.", inquiry: null, restrictedTo: null },
    detail: null,
  } as never);
  return { norm: id as string };
}

/** A question the team concluded, in a published case of the project's. */
export async function finding(w: World, words = "Was the lease put to a vote?") {
  const paper = await bring(w, `The minutes, on this: ${words}`);
  const its = await concluded(w, words, "It was not", paper.document);
  const about = { project: TIPS, question: its.question as string, papers: [paper], claim: its.claim } as const;
  const publish = (of?: Parameters<typeof published>[2]) => published(w, about, of);
  return { question: its.question as string, document: paper.document as string, publish };
}
export { entity };

export const says = (words: string) => ({ words, drafted: null });

export const seenBy = async (w: World, id: string, who: Who = "ann") =>
  (await w.done(who, readDetermination, { determination: id })).determination;
/** Has a member look at one again, by how it read to them, and answers how it reads then, or why it is refused. */
export async function looked(
  w: World,
  id: string,
  findings: DeterminationAsked["findings"] | null = null,
  who: Who = "ann",
) {
  const { seen } = await seenBy(w, id, who);
  return w.ask(who, reevaluate, { determination: id, seen, findings, reason: says("It is as we found it.") });
}

type Sides = { readonly payer: string; readonly payee: string };
/** A payment read from a document of its own, whose source says how settled it is; limited to a project where one is
 *  given. */
export async function paid(w: World, amount: string, sides: Sides, standing: string, only: typeof DUES | null = null) {
  const { document } = await bring(w, `Paid ${amount} for the dredging, ${standing}.`);
  if (only !== null) await limit(w, document, [only]);
  const passage = { document, extent: paragraph(0) };
  const { fact } = await w.done("ann", recordFact, {
    figure: amount,
    kind: "payment",
    phase: "actual",
    stage: "paid",
    adjusts: null,
    standing: { standing, words: standing, passage },
    basis: "cash",
    period: { period: day("2026-03-01") },
    debtPart: null,
    payer: { stated: true, entity: sides.payer },
    payee: { stated: true, entity: sides.payee },
    balanceClass: null,
    buys: null,
    concerns: [],
    source: { passage },
    method: "typed",
    inquiry: null,
  } as never);
  return fact as string;
}

/** An office that adopted a rule, an act of its, and a published finding: what a breach of the rule is judged on. */
export async function begun(w: World) {
  const office = await officeOf(w);
  const { withdraw, ...its } = await ruleOf(w, "contracts", office);
  const act = await event(w, day("2026-06-03"));
  const found = await finding(w);
  const edition = await found.publish();
  const asked = { from: "published", ...edition, finding: found.question } as const;
  const of = { event: act, office, findings: [asked], rule: its };
  return { office, its, withdraw, act, found, edition, of };
}

/** A part of a harm as a member states it: some 1,000 to 2,500 dollars, over June, of the tenants, and of a cause that
 *  nobody has shown. */
export const partOf = (its: { readonly norm: string }, given: Partial<ConsequenceAsked> = {}): ConsequenceAsked => ({
  norm: its.norm,
  portion: null,
  affected: { is: "class", says: says("The harbour's tenants."), entity: null },
  measure: { in: "money", currency: "usd" },
  extent: { state: "assessed", least: "1000", most: "2500.50", how: says("From the rents."), restsOn: [] },
  period: { from: "2026-06-01", to: "2026-06-30" },
  followsBy: null,
  ...given,
});
/** Has a member record a part on a determination, or in another's place, and answers it as it then reads. */
export const recorded = async (w: World, determination: string, states: ConsequenceAsked, who: Who = "ann") =>
  (await w.done(who, recordConsequence, { determination, states })).consequence;
export const revised = async (w: World, consequence: string, states: ConsequenceAsked, who: Who = "ann") =>
  (await w.done(who, reviseConsequence, { consequence, states, reason: says("It was misread.") })).consequence;
