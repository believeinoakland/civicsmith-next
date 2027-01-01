// Civicsmith's own statement for outside the team (the contract's head, "Civicsmith's statement in a text"): what it says
// now, which of them an action carries, and which norms a text names. Nothing here words an outcome: `civicsmithSays` does.
import { ruleList } from "@civicsmith/found-jurisdictions";
import type { OutcomeKind, RuleList } from "@civicsmith/found-rule-questions";
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { restsOf as giverOf } from "@civicsmith/intake-sources";
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type CureBeside, curesOutside, mayStandOutside, statementsCarried } from "@civicsmith/slice-action";
import { civicsmithSays } from "@civicsmith/slice-case-facts";
import { OBSERVATION_ID, type PieceNamed } from "@civicsmith/slice-content";
import {
  actNamed,
  type DeterminationId,
  type NormShown,
  type Statement,
  statementOf,
} from "@civicsmith/slice-determinations";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { actionWhole, determinationRead, determinationsUnder, determinationWhole, idsWithin } from "./rests.ts";
import type { Eyes } from "./sight.ts";
import { State } from "./state.ts";
import { accept, asJson, refuse, spelled } from "./values.ts";

/** Of which determination, norm and portion a statement is. */
export type Of = Pick<NormShown, "norm" | "portion"> & { readonly determination: DeterminationId };
export const ofKey = ({ determination, norm, portion }: Of): string => canonicalJson([determination, norm, portion]);

/** A statement as Civicsmith gives it now for outside the team: its paragraph, whole, with what put a breach right; the
 *  outcome and the part it speaks of; the documents it was worked out from, and the passages of them; and those of which it
 *  gives words or an amount, with which it goes. A day, or that a record is silent, is only known by a document. */
export type StatedNow = Of & {
  readonly reads: OutcomeKind;
  readonly part: Statement["from"]["list"]["part"];
  readonly says: string;
  /** The end of it that tells what put the breach right, by the word of whoever linked that; empty where nothing did. */
  readonly beside: string;
  readonly documents: readonly Id<string>[];
  readonly pieces: readonly PieceNamed[];
  readonly gives: readonly Id<string>[];
};
type Reason = "not_live" | "not_stated" | "withheld" | "not_publishable" | "cure_withdrawn";
/** Why there is none, and the documents that may not be told of outside. */
export type NoneNow = { readonly none: Reason; readonly inTheWay: readonly Id<string>[] };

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
/** The passages that show the act, and those laid before the norm's questions that stand, of those documents that the
 *  statement was worked out from, as pieces: the statement itself names them by where they stand in the text. One laid
 *  anew, as to mend a slip, has given way and shows nothing. */
function piecesOf(state: State, of: Of, documents: readonly Id<string>[]): readonly PieceNamed[] {
  const held = determinationWhole(state, of.determination);
  const norm = held?.norms.find((one) => one.norm === of.norm && one.portion === of.portion);
  const pieces = [
    ...(held?.act.shownBy ?? []),
    ...(norm?.answers ?? []).flatMap(({ laid }) => laid.flatMap((one) => (one.is === "stands" ? one.pieces : []))),
  ].filter(({ document }) => documents.includes(document));
  const named = pieces.map(({ document, address }) => ({ document, address }));
  return [...new Map(named.map((one) => [canonicalJson(asJson(one)), one] as const)).values()];
}
/** What Civicsmith states now of one norm of a determination for outside the team, as a call is told of it. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export function statedTo(state: State, ctx: CallContext, of: Of): StatedNow | NoneNow {
  const { actions, determinations } = state.given;
  const inTheWay = new Set<Id<string>>();
  const stated = statementOf(determinations, ctx, of.determination, of, (document) => {
    const may = mayStandOutside(actions, document);
    if (!may) inTheWay.add(document);
    return may;
  });
  if (!stated.ok) return { none: reasonOf(stated), inTheWay: [...inTheWay] };
  const mine = worded(state, stated.value, of);
  if (mine === null) return { none: "not_stated", inTheWay: [] };
  const cured = mine.reads === "not_followed" ? curesOutside(actions, ctx, of) : { cures: [] };
  if ("none" in cured) return cured;
  const each = cured.cures.map((one) => cureSaid(state, one, of));
  // What put the breach right can't be worded as it stands, and the breach isn't stated without it.
  if (each.includes(null)) return { none: "not_stated", inTheWay: [] };
  const cures = each.flatMap((one) => one ?? []);
  const all = [mine, ...cures];
  const once = <T>(many: readonly T[]): readonly T[] => [...new Set(many)];
  const pieces = all.flatMap((one) => one.pieces);
  return {
    ...{ determination: of.determination, norm: of.norm, portion: of.portion, reads: mine.reads, part: mine.part },
    says: spelled(`Civicsmith states what the evidence shows: ${all.map(({ says }) => says).join(" ")}`),
    beside: spelled(cures.map(({ says }) => says).join(" ")),
    documents: once(all.flatMap(({ documents }) => documents)).toSorted(),
    pieces: [...new Map(pieces.map((one) => [canonicalJson(asJson(one)), one] as const)).values()],
    gives: once(all.flatMap(({ gives }) => gives)).toSorted(),
  };
}
type Worded = Pick<StatedNow, "says" | "documents" | "pieces" | "gives">;
/** A statement in Civicsmith's words, with what it was worked out from; `null` where they can't be told. */
function worded(state: State, statement: Statement, of: Of): (Worded & Pick<StatedNow, "reads" | "part">) | null {
  const { actions, determinations, entities, whole } = state.given;
  const { from, worked, reaches, leftOut, by } = statement;
  const list = ruleList(by.list);
  const office = entityOf(entities, whole(), statement.office);
  const held = determinationWhole(state, of.determination);
  const norm = held?.norms.find((one) => one.norm === of.norm && one.portion === of.portion);
  if (list === null || list.sha256 !== by.sha256 || held === null || !office.ok) return null;
  const zone = norm?.dated?.zone ?? null;
  const others = new Set(leftOut.filter(({ why }) => why === "another_act").map(({ document }) => document));
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  const act = actNamed(
    determinations,
    { project: held.project, event: statement.event, office: statement.office },
    zone === null ? null : { zone, days: from.by.act },
    null,
    (passages) => passages.every(({ document }) => mayStandOutside(actions, document as Id<string>)),
  );
  const says = civicsmithSays(list.holds as unknown as RuleList, worked, {
    what: act.what,
    office: office.value.label,
    reaches,
    leftOut: others.size,
  });
  const { list: _, ...answered } = from;
  const known = documentsWithin([answered, statement.actShownBy, statement.datedBy, leftOut]);
  const documents = [...new Set([...known, ...act.from])];
  return {
    ...{ says, reads: worked.states.is, part: from.list.part, documents },
    pieces: piecesOf(state, of, documents),
    gives: [...givesFrom(statement), ...act.from],
  };
}
/** What put a breach right, as it stands beside the breach: that the office undid the act, and never that the rule was
 *  followed; or a later act, by Civicsmith's own statement of it, whole. Each was linked by a member, which it says. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
// canon:c3fsvd — Cure
function cureSaid(state: State, cure: CureBeside, of: Of): Worded | null {
  const lead = "What came of it, by the team's word:";
  if ("undone" in cure) {
    const { document, address } = cure.undone;
    const dated = cure.on === null ? "dated after it" : `of ${cure.on}`;
    return {
      says: `${lead} the office undid the act. Its own document ${dated} shows it.`,
      ...{ documents: [document], pieces: [{ document, address }], gives: [] },
    };
  }
  const { determination } = cure.followed;
  const later = worded(state, cure.followed, { determination, norm: of.norm, portion: of.portion });
  return later === null
    ? null
    : { ...later, says: `${lead} another act of the office, of which the evidence shows this. ${later.says}` };
}
const REASONS: readonly Reason[] = ["not_live", "not_stated", "withheld", "not_publishable"];
/** Why there is none, by the fact it is told by; one that isn't known here is told as withheld. */
const reasonOf = ({ facts = [] }: OffendingItems): Reason =>
  REASONS.find((one) => facts.some((fact) => fact.name === "reason" && "code" in fact && fact.code === one)) ??
  "withheld";
/** The same for the whole record. */
export const statedNow = (state: State, of: Of): StatedNow | NoneNow =>
  state.once(null, `stated ${ofKey(of)}`, () => statedTo(state, state.given.whole(), of));

/** What the action carries, each with how it stands there. */
export const carriedBy = (state: State, action: string) =>
  state.once(null, `carried ${action}`, () =>
    statementsCarried(state.given.actions, action as Id<string>, state.given.whole()),
  );
/** Whether a call is told what a statement that the action carries gave, by the action as it reads to that call. */
export const isCarriedTold = ({ action }: Eyes, of: Of): boolean =>
  action?.states.some((one) => ofKey(one) === ofKey(of) && one.gave !== null) === true;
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

/** Whether a statement rests on one of these documents, of those that a call sees, from somebody who may not be named
 *  outside. */
// canon:gf3b1j — No outcome is stated outside the team on a withheld source's document before the document is shown to be genuine
export function hasUnnamedSource(eyes: Eyes, documents: readonly Id<string>[]): boolean {
  const { sources, whole } = eyes.state.given;
  if (sources === undefined) return false;
  const before = eyes.withheld;
  const seen = documents.filter((document) => eyes.sees(document));
  // Nothing is said to be withheld of what is only judged.
  eyes.withheld = before;
  return seen.some((document) => {
    const giver = giverOf(sources, whole(), document, "public");
    return !giver.ok || (giver.value !== "no_source" && giver.value !== "named");
  });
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
