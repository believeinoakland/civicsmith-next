// What happens beneath a plan in the cases: a breach of two rules that a member determined and what comes after it, its
// escalations, a duty, and the letters of actions.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import { ACTION_PACKAGE, type ActionId, type EntryId } from "@civicsmith/slice-action";
import {
  type ActionOpening,
  type ActionSays,
  type ActionWrite,
  type EntryKept,
  openAction,
  writeAction,
} from "@civicsmith/slice-action-keeping";
import { linkCure, recordConsequence } from "@civicsmith/slice-breach-effects";
import { type DeterminationId, determine, supersede } from "@civicsmith/slice-determinations";
import {
  changePursuit,
  type EscalationEnding,
  type EscalationShown,
  endEscalation,
  openEscalation,
  type PursuitChange,
} from "@civicsmith/slice-escalation";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { declareNorm, recordKnownThrough } from "@civicsmith/substrate-norms";
import { declareObligation, matchOccurrence, occurrencesOf } from "@civicsmith/substrate-obligations";
import { askForDate, holdEvent } from "@civicsmith/substrate-time";
import { at, id, START, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { keepingOf } from "./family.ts";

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

/** A member judges the act anew, and the determination takes the place of the last. */
export async function judgedAnew(w: World, one: Breach, finds: Finds, who: Who = "ann", place = one.determination) {
  await breathe();
  const { determination } = await w.done(who, supersede, {
    determination: place,
    by: {
      act: { event: one.event, office: one.office, shownBy: [one.did] },
      ...{ cause: null, comparison: null },
      findings: [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }],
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

// ---- a duty ----

const inTown = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
/** A duty of an office, set running on a day and due on another. */
export async function duty(
  w: World,
  obligor: string,
  set: string,
  due: string,
  trigger: unknown = { kind: "date", date: inTown(set) },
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
      source: { kind: "dependency", why: "The council meets after it." },
      ...{ trigger, due: { basis: "window", date: inTown(due) } },
    },
  } as never);
  return obligation;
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
