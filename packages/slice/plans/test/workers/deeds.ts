// What happens beneath a plan in the cases: a breach of two rules that a member determined and what comes after it, its
// escalations, a duty, and the letters of actions.

import { recordGiver } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import { ACTION_PACKAGE, type ActionId, actionOf, type EntryId } from "@civicsmith/slice-action";
import {
  type ActionOpening,
  type ActionSays,
  type ActionWrite,
  type EntryKept,
  openAction,
  writeAction,
} from "@civicsmith/slice-action-keeping";
import { linkCure, recordConsequence } from "@civicsmith/slice-breach-effects";
import { type DeterminationId, statementOf } from "@civicsmith/slice-determinations";
import {
  changePursuit,
  type EscalationEnding,
  type EscalationShown,
  endEscalation,
  openEscalation,
  type PursuitChange,
} from "@civicsmith/slice-escalation";
import { declareNorm, holdPortion, normOf, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { declareObligation, matchOccurrence, occurrencesOf } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { id, TIPS, value, type Who, type World } from "@civicsmith/world";
import { arrivedAt, bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { stateInCase } from "@civicsmith/world/stated-cases";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { determinationsOf } from "@civicsmith/world-actions";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { canceled, type Judged, judged, type Rule, ruleOf } from "@civicsmith/world-determinations/cases";
import { actionsOf, keepingOf } from "./family.ts";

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
  const { project, event, office, did, question } = one;
  const findings = [{ from: "held", preparation: id("PREP-2026-aaaaaaaaaaaaaaaa"), finding: question }] as never;
  const of = { project, event, office, shownBy: [did], findings, asks: "When was the lease due?", beside };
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

/** A member judges the act anew, and the determination takes the place of the last. */
export async function judgedAnew(w: World, one: Breach, finds: Finds, who: Who = "ann", place = one.determination) {
  await breathe();
  return found(w, one, finds, { inPlaceOf: place, reason: wrote("We looked again.") }, who);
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
  (await w.done(who, linkCure, { breach, norm, portion: null, cure: { by }, why: null })).cure.cure;
/** Has the office cancel the act by a paper of its own, and a member link that as the cure of a breach by it. */
export async function undone(w: World, one: Breach, norm: string) {
  await breathe();
  const { document, piece } = await canceled(w, { on: "2026-08-04", by: one.office });
  const breach = { breach: one.determination, norm, portion: null };
  await w.done("ann", linkCure, { ...breach, cure: { undone: piece }, why: null });
  return document;
}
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

/** Says of every paper that a determination's statement rests on that no one gave it, and has a case state the same. */
export async function statedInCase(w: World, { norm }: Breach, determination: DeterminationId) {
  const papers = new Set<Id<string>>();
  const of = { norm: id(norm) as never, portion: null };
  statementOf(determinationsOf(w), await w.as("ann"), determination, of, (paper) => {
    papers.add(paper);
    return true;
  });
  for (const document of papers)
    await w.refused("ann", recordGiver, {
      ...{ document, arrived: arrivedAt(w, document), giver: "no_one", reason: "It lay there." },
    });
  stateInCase(w, { determination, norm });
}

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

// ---- a duty ----

const inTown = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
/** A duty of an office, set running on a day and due on another. */
export async function duty(
  w: World,
  obligor: string,
  set: string,
  due: string,
  trigger: unknown = { kind: "date", date: inTown(set) },
  source: unknown = { kind: "dependency", why: "The council meets after it." },
): Promise<string> {
  const none = { obligee: null, actingFor: null, commitsTo: null, enforcer: null, matter: null, delegation: null };
  const { obligation } = await w.done("ann", declareObligation, {
    clause: "By the tenth.",
    fields: {
      ...{
        ...none,
        reviews: null,
        focus: null,
        exceptions: [],
        observers: [],
        reported: [],
        modality: "duty",
        obligor,
      },
      performance: { act: "answer us", moneyFacts: [], reaches: [] },
      ...{ source, trigger, due: { basis: "window", date: inTown(due) } },
    },
  } as never);
  return obligation;
}

type Until = string | { readonly event: string } | null;
/** A rule of an office, in force from a day and until another, or an event, where one is given, in the place of another or
 *  of none. */
export async function ruled(
  w: World,
  office: string,
  {
    from = "2020-01-01",
    until = null,
    supersedes = null,
  }: Partial<Record<"from" | "supersedes", string | null>> & { readonly until?: Until },
): Promise<string> {
  const { document } = await bring(
    w,
    `Harbour Ordinance 9, in force from ${from}: answers are due. It ends: ${JSON.stringify(until)}.`,
  );
  const cites = { document, extent: paragraph(0) };
  const bound = (date: string | null) => (date === null ? { stated: false } : { stated: true, date: day(date), cites });
  const { id: norm } = await w.done("ann", declareNorm, {
    ...{ citation: "Harbour Ordinance 9", kind: "ordinance", issuer: { entity: office }, basis: { enactment: cites } },
    held: { state: "text", text: [cites] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound(from), end: until instanceof Object ? { stated: true, ...until } : bound(until) },
    ...{ supersedes, reason: "It binds the office.", inquiry: null, restrictedTo: null, detail: null },
  } as never);
  return norm;
}
/** A rule of an office that ends with an event, of which everybody is told no more than that it is years ahead. */
export async function lawUntold(w: World, office: string): Promise<{ readonly event: string; readonly norm: string }> {
  const { id: event } = await w.done("ann", holdEvent, {
    ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
    attestation: { testimony: { basis: "The clerk said so.", date: inTown("2030-12-31") } },
  } as never);
  const { document } = await bring(w, "Harbour Ordinance 4: every request is answered in time.");
  const cites = { document, extent: paragraph(0) };
  const { id: norm } = await w.done("ann", declareNorm, {
    ...{ citation: "Harbour Ordinance 4", kind: "ordinance", issuer: { entity: office }, basis: { enactment: cites } },
    held: { state: "text", text: [cites] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: true, date: day("2020-01-01"), cites }, end: { stated: true, event } },
    ...{ supersedes: null, reason: "It binds the office.", inquiry: null, restrictedTo: null, detail: null },
  } as never);
  return { event, norm };
}
/** Has the event fall on a day, by a letter that only some projects see where they are given. */
export async function endsBy(w: World, event: string, on: string, limitedTo: readonly Id<string>[] | null) {
  await breathe();
  const { document } = await bring(w, `The ordinance ends on ${on}.`, limitedTo === null ? {} : { limitedTo });
  const passage = { document, extent: paragraph(0) };
  const read = { passage, kind: "meeting", value: inTown(on), method: "typed" };
  const fact = await w.done("ann", askForDate, read as never);
  const attestation = { datedFact: fact.id, passage };
  const { attestations } = await w.done("ann", attest, { event, attestation } as never);
  const governs = { event, attestation: String(attestations.at(-1)?.id), reason: "The board wrote it later." };
  await w.done("ann", chooseGoverning, governs as never);
}
/** Puts a rule on an action's list of laws, and answers the key it has there. */
export async function under(w: World, action: ActionId, norm: string): Promise<string> {
  const held = value(actionOf(actionsOf(w), await w.as("ann"), action));
  const laws = [{ law: null, level: "city", citation: wrote("Ordinance 4"), norm }] as never;
  await written(w, action, { write: "says", set: "laws", says: { laws }, seen: held.seen, why: WHY });
  const [law] = value(actionOf(actionsOf(w), await w.as("ann"), action)).laws;
  return String(law?.law);
}
/** The first occurrence of a duty under a rule that was in force until a day, set running and due on others. */
export async function underRule(w: World, office: string, until: Until, set: string, due: string) {
  const norm = await ruled(w, office, { until });
  const obligation = await duty(w, office, set, due, undefined, { kind: "norm", norm, path: null });
  const window = { obligation, asOf: "2026-12-22T20:00:00Z", from: null, to: null };
  const occurrence = (await w.done("ann", occurrencesOf, window)).occurrences[0]?.key;
  return { obligation, occurrence: String(occurrence) };
}
/** A duty under a provision of a rule in force for years, that provision alone being repealed from a day. */
export async function underPortion(w: World, office: string, path: string, repealed: string, due: string) {
  const [norm, by] = [await ruled(w, office, { until: "2030-12-31" }), await ruled(w, office, {})];
  const textOf = async (id: string) => {
    const { held } = value(normOf(normsOf(w), await w.as("ann"), id as never));
    if (held.state !== "text" || held.text[0] === undefined) throw new TypeError("the rule holds no text");
    return held.text[0];
  };
  await w.done("ann", holdPortion, { norm, path, passage: await textOf(norm), requires: [] });
  value(
    await writeRelation(lawsOf(w), await w.as("ann"), {
      ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by, path: null }, to: { norm, path } },
      ...{
        cites: await textOf(by),
        effective: { date: repealed },
        detail: null,
        reason: "As it says.",
        proposal: null,
      },
    } as never),
  );
  return { norm, obligation: await duty(w, office, repealed, due, undefined, { kind: "norm", norm, path }) };
}
/** A duty of an office due on 10 January is met on the 11th, as a document tells that only one project sees. */
export async function metLate(w: World, obligation: string, office: string): Promise<void> {
  const window = { obligation, asOf: "2027-01-02T20:00:00Z", from: null, to: null };
  const occurrence = (await w.done("ann", occurrencesOf, window)).occurrences[0]?.key;
  const { document } = await bring(w, "They answered on 11 January.", { limitedTo: [TIPS] });
  const passage = { document, extent: paragraph(0) };
  const read = { passage, kind: "received", value: inTown("2027-01-11"), method: "as printed" };
  const fact = await w.done("ann", askForDate, read);
  const event = await w.done("ann", holdEvent, {
    ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
    attestation: { datedFact: fact.id, passage: null },
  } as never);
  await w.done("ann", matchOccurrence, {
    ...{ obligation, occurrence, reason: "They answered.", event: event.id, exception: null, payment: null },
  } as never);
}

// ---- actions ----

const dayOf = (text: string) => ({ value: text, precision: "day", zone: "America/Halifax" }) as const;
const SILENT = {
  ...{ asks: null, copied: [], partners: [], contact: null, press: null, confidential: false, stake: null },
  ...{ laws: [], claimsBreach: false, override: null, tier: "undetermined", seeks: [], replyOwed: true },
} as const;

type Answer = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };
/** Runs an act as the package that writes actions does, in a transaction of its own. */
async function acting<R extends Answer>(w: World, who: Who, work: (tx: Transaction, ctx: never) => R): Promise<R> {
  await breathe();
  const ctx = await w.as(who);
  const by = { producedBy: { component: ACTION_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller };
  return transact(
    w.holds(ACTION_PACKAGE).store,
    by as never,
    ((tx: Transaction) => work(tx, ctx as never)) as never,
  ) as R;
}
type Opening = Partial<ActionSays> & { readonly project?: Id<string> | null; readonly kind?: string };
/** A member starts an action to the office that acted, resting on its breach, but for what a case says otherwise. */
export async function started(
  w: World,
  { office, determination }: Pick<Breach, "office" | "determination">,
  { project = TIPS, kind = "other", ...says }: Opening = {},
  who: Who = "ann",
): Promise<ActionId> {
  const made = await acting(w, who, (tx, ctx) => ({
    ok: true as const,
    value: openAction(keepingOf(w).writing, tx, ctx, {
      ...({ project, kind, follows: null, step: null, from: null } as Omit<ActionOpening, "says">),
      says: {
        ...{ name: wrote("The lease of the pier"), to: { is: "office", office: id(office) as never } },
        ...SILENT,
        rests: [{ on: { determination }, as: "rests_on" }],
        ...says,
      } as ActionSays,
    }),
  }));
  return value(made).action;
}
export const written = async (w: World, action: ActionId, write: ActionWrite, who: Who = "ann") =>
  value(await acting(w, who, (tx, ctx) => writeAction(keepingOf(w).writing, tx, ctx, action, write)));
const ENTRY: EntryKept = {
  ...{ is: "sent", at: dayOf("2026-12-01"), by: null, held: null, note: null, stage: null, answers: null },
  ...{ spokenBy: null, receipt: null, saidBy: null, came: null, decided: null, fee: null, pressure: null },
};
/** Records a letter, a reply or a silence of a day. */
export async function recorded(
  w: World,
  action: ActionId,
  is: EntryKept["is"],
  on: EntryKept["at"] | string,
  given: Partial<EntryKept> = {},
): Promise<EntryId> {
  const own = is === "received" ? ({ saidBy: "addressee", came: "to_us" } as const) : {};
  const at = typeof on === "string" ? dayOf(on) : on;
  const { entry } = await written(w, action, { write: "entry", entry: { ...ENTRY, is, at, ...own, ...given } });
  if (entry === null) throw new TypeError("no entry was made");
  return entry;
}
export const takenBack = (w: World, action: ActionId, entry: EntryId) =>
  written(w, action, { write: "take_back", entry, why: wrote("It was another letter.") });
