// Civicsmith's own statement in a text (the contract's head, "Civicsmith's statement in a text"): what it says now, what
// of it a version places, and how that stands. Nothing here words an outcome: `civicsmithSays` does.
import { ruleList } from "@civicsmith/found-jurisdictions";
import type { OutcomeKind, RuleList } from "@civicsmith/found-rule-questions";
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { restsOf as giverOf } from "@civicsmith/intake-sources";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { caseStating, mayStandOutside, statementsCarried } from "@civicsmith/slice-action";
import { civicsmithSays } from "@civicsmith/slice-case-facts";
import { OBSERVATION_ID, type PieceNamed } from "@civicsmith/slice-content";
import {
  actCalled,
  type DeterminationId,
  type NormShown,
  type Statement,
  statementOf,
} from "@civicsmith/slice-determinations";
import { entityOf } from "@civicsmith/substrate-entities";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { fillsHeld, passageWords, type VersionHeld } from "./held.ts";
import type { VersionOf } from "./lines.ts";
import { actionWhole, determinationRead, determinationsUnder, determinationWhole, idsWithin } from "./rests.ts";
import type { Eyes } from "./sight.ts";
import { sentNow } from "./standing.ts";
import { State } from "./state.ts";
import { OUTGOING_STATEMENT } from "./tables.ts";
import { accept, asJson, jsonOf, refuse, spelled } from "./values.ts";

/** Of which determination, norm and portion a statement is. */
export type Of = Pick<NormShown, "norm" | "portion"> & { readonly determination: DeterminationId };
export const ofKey = ({ determination, norm, portion }: Of): string => canonicalJson([determination, norm, portion]);

/** A statement as Civicsmith gives it now for outside the team: its paragraph, whole; the outcome and the part it speaks
 *  of; the documents it was worked out from, and the passages of them; and those of which it gives words or an amount,
 *  with which it goes. A day, or that a record is silent, is only known by a document. */
export type StatedNow = Of & {
  readonly reads: OutcomeKind;
  readonly part: Statement["from"]["list"]["part"];
  readonly says: string;
  readonly documents: readonly Id<string>[];
  readonly pieces: readonly PieceNamed[];
  readonly gives: readonly Id<string>[];
};
type Reason = "not_live" | "not_stated" | "withheld" | "not_publishable";
type NoneNow = { readonly none: Reason; readonly inTheWay: readonly Id<string>[] };

const documentsWithin = (value: unknown): readonly Id<string>[] => [
  ...new Set([...idsWithin(value, INFORMATION_ID), ...idsWithin(value, OBSERVATION_ID)]),
];
/** The documents of which the statement prints words, an amount or a count of votes. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function givesFrom({ from, worked }: Statement): readonly Id<string>[] {
  const laid = new Map(from.answers.flatMap((one) => [...one.laid, ...one.keeper].map((it) => [it.laid, it] as const)));
  const printed = worked.reads.flatMap(({ shown }) =>
    shown.flatMap(({ value, by }) => {
      if (value === null || "day" in value) return [];
      if ("laid" in by) return by.laid;
      return "keeper" in by ? [by.keeper] : [];
    }),
  );
  return [...new Set(printed.flatMap((one) => documentsWithin(laid.get(one) ?? null)))].sort();
}
/** The passages that show the act and that were laid before the norm's questions, of those documents that the statement
 *  was worked out from, as pieces: the statement itself names them by where they stand in the text. */
function piecesOf(state: State, of: Of, documents: readonly Id<string>[]): readonly PieceNamed[] {
  const held = determinationWhole(state, of.determination);
  const norm = held?.norms.find((one) => one.norm === of.norm && one.portion === of.portion);
  const pieces = [
    ...(held?.act.shownBy ?? []),
    ...(norm?.answers ?? []).flatMap(({ laid }) => laid.flatMap((one) => one.pieces)),
  ].filter(({ document }) => documents.includes(document));
  const named = pieces.map(({ document, address }) => ({ document, address }));
  return [...new Map(named.map((one) => [canonicalJson(asJson(one)), one] as const)).values()];
}
/** What Civicsmith states now of one norm of a determination for outside the team, as a call is told of it. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export function statedTo(state: State, ctx: CallContext, of: Of): StatedNow | NoneNow {
  const { actions, determinations, entities, time, whole } = state.given;
  const inTheWay = new Set<Id<string>>();
  const stated = statementOf(determinations, ctx, of.determination, of, (document) => {
    const may = mayStandOutside(actions, document);
    if (!may) inTheWay.add(document);
    return may;
  });
  if (!stated.ok) return { none: reasonOf(stated), inTheWay: [...inTheWay] };
  const statement = stated.value;
  const { from, worked, reaches, leftOut, by } = statement;
  const list = ruleList(by.list);
  const event = eventOf(time, whole(), statement.event);
  const office = entityOf(entities, whole(), statement.office);
  const norm = determinationWhole(state, of.determination)?.norms.find(
    (one) => one.norm === of.norm && one.portion === of.portion,
  );
  if (list === null || list.sha256 !== by.sha256 || !event.ok || !office.ok)
    return { none: "not_stated", inTheWay: [] };
  const zone = norm?.dated?.zone ?? null;
  const others = new Set(leftOut.filter(({ why }) => why === "another_act").map(({ document }) => document));
  const says = civicsmithSays(list.holds as unknown as RuleList, worked, {
    what: actCalled(event.value, zone === null ? null : { zone, days: from.by.act }),
    office: office.value.label,
    reaches,
    leftOut: others.size,
  });
  const { list: _, ...answered } = from;
  const documents = [...documentsWithin([answered, statement.actShownBy, statement.datedBy, leftOut])].sort();
  return {
    ...{ determination: of.determination, norm: of.norm, portion: of.portion },
    ...{ reads: worked.states.is, part: from.list.part },
    says: spelled(`Civicsmith states what the evidence shows: ${says}`),
    documents,
    pieces: piecesOf(state, of, documents),
    gives: givesFrom(statement),
  };
}
const REASONS: readonly Reason[] = ["not_live", "not_stated", "withheld", "not_publishable"];
/** Why there is none, by the fact it is told by; one that isn't known here is told as withheld. */
const reasonOf = ({ facts = [] }: OffendingItems): Reason =>
  REASONS.find((one) => facts.some((fact) => fact.name === "reason" && "code" in fact && fact.code === one)) ??
  "withheld";
/** The same for the whole record. */
export const statedNow = (state: State, of: Of): StatedNow | NoneNow =>
  state.once(null, `stated ${ofKey(of)}`, () => statedTo(state, state.given.whole(), of));

/** The case that states a rule wasn't followed, where that is what is stated: `null` where none does, or none is needed. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
const caseOf = (state: State, now: StatedNow) =>
  now.reads === "not_followed" ? caseStating(state.given.actions, now, state.given.whole()) : null;

/** What the action carries, each with how it stands there. */
export const carriedBy = (state: State, action: string) =>
  state.once(null, `carried ${action}`, () =>
    statementsCarried(state.given.actions, action as Id<string>, state.given.whole()),
  );
/** Whether an action carries a statement that a rule was not followed, whatever it reads since. */
export const tellsOfBreach = (state: State, action: string): boolean =>
  carriedBy(state, action).some(({ gave }) => gave === "not_followed");

/** Whether a norm reads, in a statement that may stand outside the team, as followed or as asking nothing, so that a
 *  sentence that names it as broken would be false. */
export function isCleared(state: State, of: Of): boolean {
  const now = statedNow(state, of);
  return "says" in now && (now.reads === "followed" || now.reads === "asked_nothing");
}
/** The norms that a text of the action names (rule: the norms a text names). */
export function normsNamed(state: State, action: string): readonly Of[] {
  const carried = carriedBy(state, action);
  const broken = carried.filter(({ gave }) => gave === "not_followed");
  if (carried.length > 0) return broken.length > 0 ? broken : carried;
  const all = determinationsUnder(actionWhole(state, action)).flatMap((determination) =>
    (determinationWhole(state, determination)?.norms ?? []).map(({ norm, portion }) => ({
      determination,
      norm,
      portion,
    })),
  );
  const open = all.filter((one) => !isCleared(state, one));
  return open.length > 0 ? open : all;
}

// ---- what a version places ----

/** A statement as a version places it, with its words, `null` once they are removed. */
export type PlacedHeld = Of & {
  readonly documents: readonly Id<string>[];
  readonly pieces: readonly PieceNamed[];
  readonly says: string | null;
};
export function placedIn(state: State, of: VersionHeld): readonly PlacedHeld[] {
  const rows = state.rows(
    sql`SELECT * FROM ${OUTGOING_STATEMENT} WHERE outgoing = ${of.text} AND version = ${of.version} ORDER BY place`,
  );
  if (rows.length === 0) return [];
  const fill = fillsHeld(state, of).find(({ blank }) => blank === "statement");
  const words = fill === undefined || fill.value === null ? [] : passageWords(state, of, fill);
  return rows.map((row, at) => ({
    ...({ determination: row.determination, norm: row.norm, portion: row.portion } as unknown as Of),
    ...{ documents: jsonOf(row.documents), pieces: jsonOf(row.pieces), says: words[at] ?? null },
  }));
}
/** Whether a version has the blank filled, with a statement or with none. */
const isFilled = (state: State, of: VersionHeld): boolean =>
  fillsHeld(state, of).some(({ blank, value }) => blank === "statement" && value !== null);

type Standing = {
  readonly placed: PlacedHeld;
  readonly now: StatedNow | NoneNow;
  readonly stands: NonNullable<C.StatementPlaced["stands"]>;
  readonly statedBy: C.StatementPlaced["statedBy"];
};
const isSent = (state: State, { text, version }: VersionOf): boolean =>
  sentNow(state, text.text)?.version === version.version;
/** Whether the action carries other statements than a version places, or one that reads otherwise there. */
function carriesOthers(state: State, of: VersionOf, placed: readonly PlacedHeld[]): boolean {
  const carried = carriedBy(state, of.text.action);
  const keys = new Set(placed.map(ofKey));
  return carried.length !== placed.length || carried.some((one) => one.stands !== "stands" || !keys.has(ofKey(one)));
}
/** How each statement that a version places stands (rule: Civicsmith's statement in a text). */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:eaw7h9 — Where Civicsmith's statement in a letter already sent has changed since, the letter's page shows both, and nobody has to write again
export function standingOf(state: State, of: VersionOf): readonly Standing[] {
  const placed = placedIn(state, of.version);
  if (placed.length === 0) return [];
  const sent = isSent(state, of);
  const others = !sent && carriesOthers(state, of, placed);
  return placed.map((one) => {
    const now = statedNow(state, one);
    if (!("says" in now)) return { placed: one, now, stands: "gone", statedBy: null };
    const statedBy = sent ? null : caseOf(state, now);
    if (now.says !== one.says || others) return { placed: one, now, stands: "moved", statedBy };
    const lacks = !sent && now.reads === "not_followed" && statedBy === null;
    return { placed: one, now, stands: lacks ? "no_case" : "stands", statedBy };
  });
}
/** Whether a call may be told how a placed statement stands: it sees all that it was worked out from, and all that it
 *  would be now. */
function isTold(eyes: Eyes, { placed, now }: Standing): boolean {
  const { state, ctx } = eyes;
  const documents = [...placed.documents, ...("says" in now ? now.documents : [])];
  const mine = [placed.determination, ...documents].map((one) => eyes.sees(one) || eyes.went(one) !== null);
  if (!mine.every((one) => one)) return false;
  const told = statedTo(state, ctx, placed);
  return "says" in told ? "says" in now && told.says === now.says : told.none !== "withheld";
}
/** The eyes' own answer, by which nothing is said to be withheld of what is only judged. */
function quietly<T>(eyes: Eyes, read: () => T): T {
  const before = eyes.withheld;
  const found = read();
  eyes.withheld = before;
  return found;
}
/** The statements a version places, as a call reads them. */
export const placedShown = (eyes: Eyes, of: VersionOf): readonly C.StatementPlaced[] =>
  standingOf(eyes.state, of).map((one): C.StatementPlaced => {
    const { determination, norm, portion, says, documents } = one.placed;
    const named = { determination, norm, portion, says };
    if (!quietly(eyes, () => isTold(eyes, one))) {
      eyes.withheld = true;
      return { ...named, stands: null, now: null, statedBy: null, from: [], withheld: true };
    }
    const now = "says" in one.now ? one.now.says : null;
    return { ...named, stands: one.stands, now, statedBy: one.statedBy, from: documents, withheld: false };
  });

/** What of the statements of a version doesn't stand: none; or the facts of each, as far as a call is told; and `untold`,
 *  whether that anything doesn't stand is kept from it. A version whose blank stands empty while the action carries a
 *  statement places none of what it must place whole. */
export function notCurrent(
  eyes: Eyes,
  of: VersionOf,
): { readonly facts: readonly RefusalFact[]; readonly untold: boolean } | null {
  const { state } = eyes;
  const fallen = standingOf(state, of).filter(({ stands }) => stands !== "stands");
  if (fallen.length === 0) {
    const isEmpty = !isSent(state, of) && isFilled(state, of.version) && placedIn(state, of.version).length === 0;
    return isEmpty && carriesOthers(state, of, [])
      ? { facts: [{ name: "stands", code: "moved" }], untold: false }
      : null;
  }
  const told = fallen.filter((one) => quietly(eyes, () => isTold(eyes, one)));
  const facts = told.flatMap(({ stands, now }): readonly RefusalFact[] => [
    { name: "stands", code: stands },
    ...("none" in now ? [{ name: "reason", code: now.none } as const] : []),
  ]);
  const hidden: readonly RefusalFact[] = told.length < fallen.length ? [{ name: "reason", code: "withheld" }] : [];
  const all = [...facts, ...hidden].map((one) => [JSON.stringify(one), one] as const);
  return { facts: [...new Map(all).values()], untold: told.length === 0 };
}
/** Whether a statement of a version stands otherwise than as it was placed, as far as a call is told; what may not be told
 *  sets `withheld` alone. */
export function statementsMoved(eyes: Eyes, of: VersionOf): boolean {
  const found = notCurrent(eyes, of);
  if (found?.untold === true) eyes.withheld = true;
  return found !== null && !found.untold;
}
/** Whether a statement of a version rests on a document from somebody who may not be named outside. */
// canon:gf3b1j — No outcome is stated outside the team on a withheld source's document before the document is shown to be genuine
export function hasUnnamedSource(state: State, of: VersionHeld): boolean {
  const { sources, whole } = state.given;
  if (sources === undefined) return false;
  return placedIn(state, of).some(({ documents }) =>
    documents.some((document) => {
      const giver = giverOf(sources, whole(), document, "public");
      return !giver.ok || (giver.value !== "no_source" && giver.value !== "named");
    }),
  );
}

// ---- for a packet ----

// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
export const statementOutside: typeof C.statementOutside = (handle, ctx, { determination, norm, portion }) => {
  const state = State.of(handle);
  const held = determinationRead(state, ctx, determination)?.determination ?? null;
  if (held === null) return refuse("determination_unknown", { items: [determination as Id<string>] });
  const found = statedTo(state, ctx, { determination: held, norm, portion });
  if ("says" in found) return accept({ says: found.says, from: found.documents });
  const { none, inTheWay } = found;
  return refuse("no_statement", {
    items: [held, norm, ...(none === "not_publishable" ? inTheWay : [])],
    facts: [{ name: "reason", code: none }],
  });
};
