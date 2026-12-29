// What an action rests on or advances, which of Civicsmith's statements it may carry, and what carries a claim that a norm
// was broken: each thing named is one that the call may see; a statement is one that would be given now, to somebody
// outside the team; and a claim is carried by a determination that stands and finds a breach, or by a ground of an override.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { parsePortionPath } from "@civicsmith/found-passages";
import { INFORMATION, INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, WouldRefuse } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { type ActionSays, caseStating, determinationShown, mayStandOutside } from "@civicsmith/slice-action-keeping";
import {
  type DeterminationHeld,
  type DeterminationUnknown,
  determinationOf,
  determinationsHeld,
  statementOf,
} from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import { openToAll } from "@civicsmith/slice-project-stances";
import { successOf } from "@civicsmith/slice-success-records";
import type * as C from "../contract.ts";
import { type State, today } from "./state.ts";
import {
  accept,
  atField,
  type Field,
  listRefused,
  type Refusal,
  refuse,
  spelled,
  TEXT_MAX,
  told,
  wordingOf,
} from "./values.ts";

/** Whether the call may see a document that the record holds. */
export const isDocument = (state: State, ctx: CallContext, document: string): boolean => {
  if (!parseId(INFORMATION_ID, document).ok) return false;
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle" && held.value.type === INFORMATION.name;
};

type Named = C.BasisAsked["on"];
type Stands = {
  readonly on: C.BasisShown["on"];
  /** The determination as it is held, `null` for anything else. */
  readonly determination: DeterminationHeld | null;
};
function named(state: State, ctx: CallContext, on: Named): Outcome<Stands, C.BasisRefused> {
  const { determinations, inquiries, successes } = state.given;
  if ("determination" in on) {
    const held = determinationOf(determinations, ctx, on.determination);
    if (!held.ok) return refuse(held.code);
    const shown = determinationShown(state.handle, ctx, held.value.determination);
    return shown === null ? refuse("determination_unknown") : accept({ on: shown, determination: held.value });
  }
  if ("success" in on) {
    const held = successOf(successes, ctx, on.success);
    return held.ok ? accept({ on: { success: held.value.success }, determination: null }) : refuse(held.code);
  }
  if ("question" in on) {
    const held = questionOf(inquiries, ctx, on.question);
    return held.ok ? accept({ on: { question: held.value.id }, determination: null }) : refuse(held.code);
  }
  return isDocument(state, ctx, on.document)
    ? accept({ on: { document: on.document as Id<"INFO"> }, determination: null })
    : refuse("document_unknown");
}
const idOn = (on: Named): string => Object.values(on)[0] as string;

export type Rested = {
  readonly refused: readonly WouldRefuse<C.BasisRefused | C.TooMany>[];
  readonly shown: readonly C.BasisShown[];
  /** The determinations it rests on, without those it only advances. */
  readonly determinations: readonly DeterminationHeld[];
};
/** Each thing an action is to rest on or advance, judged by itself. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
export function restsOf(state: State, ctx: CallContext, asked: readonly C.BasisAsked[], bound: number): Rested {
  const over = listRefused(
    "rests",
    asked.map(({ on }) => idOn(on)),
    bound,
  );
  if (over !== null) return { refused: [asWould(over)], shown: [], determinations: [] };
  const [refused, shown, determinations]: [WouldRefuse<C.BasisRefused>[], C.BasisShown[], DeterminationHeld[]] = [
    [],
    [],
    [],
  ];
  for (const { on, as } of asked) {
    const stands = named(state, ctx, on);
    if (!stands.ok) {
      refused.push({ code: stands.code, ...atField("rests", idOn(on)) });
      continue;
    }
    shown.push({ on: stands.value.on, as });
    if (as === "rests_on" && stands.value.determination !== null) determinations.push(stands.value.determination);
  }
  return { refused, shown, determinations };
}
/** A refusal, as a preview tells it. */
export const asWould = <K extends string>({ ok: _, ...told }: Refusal<K>): WouldRefuse<K> => told as WouldRefuse<K>;
/** What is shown of a basis, as it is kept. */
export const keptBasis = ({ on, as }: C.BasisShown): ActionSays["rests"][number] => ({
  on: "determination" in on ? { determination: on.determination } : on,
  as,
});

// ---- what Civicsmith states ----

/** A statement by what it is of, by which two are compared: a whole norm and a portion of it are two. */
export const statementKey = ({ determination, norm, portion }: C.StatesAsked): string => {
  const path = portion === null ? null : parsePortionPath(portion);
  return spelled([determination, norm, path === null ? null : path.ok ? path.path : portion]);
};
export type Stated = {
  readonly refused: readonly WouldRefuse<DeterminationUnknown | C.StatementRefused | C.TooMany>[];
  readonly kept: readonly C.StatementKept[];
  /** The determination of each, once, which the action then rests on. */
  readonly determinations: readonly DeterminationHeld[];
};
/** Whether a document that may not stand outside is named to whoever is refused for it: one that they see, and that counts in
 *  the project. That another stands in the way is told without its id. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const isNamed = (state: State, ctx: CallContext, project: string | null, document: Id<string>): boolean =>
  isDocument(state, ctx, document) &&
  (openToAll(state.given.stances, document) ||
    wholeRestriction(state.given.record, document)?.some((one) => one === project) === true);
/** Each statement an action of this project is to carry, judged by itself: what it gives is what the evidence shows now,
 *  worked out from what may stand outside the team. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
export function statesOf(
  state: State,
  ctx: CallContext,
  asked: readonly C.StatesAsked[],
  project: string | null,
  bound: number,
): Stated {
  const over = listRefused("states", asked.map(statementKey), bound);
  if (over !== null) return { refused: [asWould(over)], kept: [], determinations: [] };
  const { determinations } = state.given;
  const ids = [...new Set(asked.map(({ determination }) => determination))];
  const seen = determinationsHeld(determinations, ctx, ids);
  const [refused, kept]: [Stated["refused"][number][], C.StatementKept[]] = [[], []];
  for (const one of asked) {
    const held = seen[ids.indexOf(one.determination)] ?? null;
    if (held === null) {
      refused.push({ code: "determination_unknown", ...atField("states", one.determination) });
      continue;
    }
    const norm = held.norms.find(({ norm, portion }) => statementKey({ ...one, norm, portion }) === statementKey(one));
    if (norm === undefined) {
      refused.push({ code: "statement_unknown", ...atField("states", one.determination, one.norm) });
      continue;
    }
    const none = (why: string, documents: readonly string[] = []) => {
      const { items, facts = [] } = atField("states", one.determination, one.norm, ...documents);
      refused.push({ code: "no_statement", ...(items && { items }), facts: [...facts, told("reason", why)] });
    };
    if (held.project !== project) {
      none("another_project");
      continue;
    }
    const inTheWay = new Set<Id<string>>();
    const stated = statementOf(determinations, ctx, held.determination, norm, (document) => {
      const may = mayStandOutside(state.handle, document);
      if (!may) inTheWay.add(document);
      return may;
    });
    if (stated.ok) {
      const { determination, worked, from } = stated.value;
      const of = { determination, norm: norm.norm, portion: norm.portion, part: from.list.part };
      const gave = worked.states.is;
      // canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
      if (gave === "not_followed" && caseStating(state.handle, of, ctx) === null) none("no_case");
      else kept.push({ ...of, gave });
      continue;
    }
    const why = reasonOf(stated);
    none(why, why === "not_publishable" ? [...inTheWay].filter((id) => isNamed(state, ctx, project, id)) : []);
  }
  const carried = new Set<string>(kept.map(({ determination }) => determination));
  return {
    ...{ refused, kept },
    determinations: seen.filter((one): one is DeterminationHeld => one !== null && carried.has(one.determination)),
  };
}
const REASONS = ["not_live", "not_stated", "withheld", "not_publishable"] as const;
/** Why `slice/determinations` gives no statement, by the fact it tells. One that isn't known here is told as withheld. */
const reasonOf = ({ facts = [] }: OffendingItems): (typeof REASONS)[number] =>
  REASONS.find((one) => facts.some((fact) => fact.name === "reason" && "code" in fact && fact.code === one)) ??
  "withheld";
/** What it rests on, with the determinations of which it carries statements, each once, as `slice/action-keeping` has it of
 *  an action that is held. */
export function withStated(
  state: State,
  ctx: CallContext,
  { shown, determinations }: Pick<Rested, "shown" | "determinations">,
  stated: Pick<Stated, "determinations">,
): Pick<Rested, "shown" | "determinations"> {
  const carried = new Set<string>(stated.determinations.map(({ determination }) => determination));
  const named = shown.map((one) =>
    "determination" in one.on && carried.delete(one.on.determination) ? ({ ...one, as: "rests_on" } as const) : one,
  );
  const more = stated.determinations.flatMap(({ determination }) => {
    const on = carried.has(determination) ? determinationShown(state.handle, ctx, determination) : null;
    return on === null ? [] : [{ on, as: "rests_on" } as const];
  });
  const all = new Map([...determinations, ...stated.determinations].map((one) => [one.determination, one]));
  return { shown: [...named, ...more], determinations: [...all.values()] };
}

// ---- the claim that a norm was broken ----

/** Whether something it rests on carries the claim, as far as the call is told. What it only advances carries nothing. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const isCarried = (rests: readonly C.BasisShown[]): boolean =>
  rests.some(({ on, as }) => as === "rests_on" && "determination" in on && on.breach?.is === "live");

const GROUNDS: readonly C.OverrideGroundAsked["ground"][] = Object.freeze(["legal_deadline", "irreversible_act"]);
/** Why an action may not claim what it does, nor be to whom it is where Civicsmith's statement on it tells of a breach.
 *  Asking, seeking and enforcing the team's own request claim nothing, and are never asked for a ground. */
// canon:6k13t3 — An override without one of the two grounds is refused, naming the two grounds
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
export function claimRefused(claim: {
  readonly claims: boolean;
  /** Whether a statement it carries gave that a norm was not followed. */
  readonly tells: boolean;
  readonly carried: boolean;
  readonly toOffice: boolean;
}): readonly WouldRefuse<C.BreachUngrounded | C.BreachNeedsOffice>[] {
  if (!claim.claims && !claim.tells) return [];
  const facts = GROUNDS.map((code) => told("ground", code));
  return [
    ...(!claim.claims || claim.carried ? [] : [{ code: "breach_ungrounded", facts } as const]),
    // canon:e75rf0 — An action that carries Civicsmith's statement that a rule was not followed is addressed to an office, and one about a person's statutory duty to the office that enforces it
    ...(claim.toOffice ? [] : [{ code: "breach_needs_office", ...atField("to") } as const]),
  ];
}

type Ground = NonNullable<ActionSays["override"]>["ground"];
/** A day as it is given, or why it is none; `from`, the first day it may be. */
export function dayOf(
  given: string,
  field: Field,
  from: string | null = null,
): Outcome<string, C.DayMalformed, OffendingItems> {
  return isCalendarDate(given) && (from === null || given >= from)
    ? accept(given)
    : refuse("day_malformed", atField(field));
}
/** A ground of an override, as it is kept. A deadline that has passed falls before nothing. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
export function groundOf(
  state: State,
  asked: C.OverrideGroundAsked,
): Outcome<Ground, C.TextMalformed | C.DayMalformed, OffendingItems> {
  if (asked.ground === "legal_deadline") {
    const cites = wordingOf(asked.cites, "cites", TEXT_MAX.name);
    if (!cites.ok) return cites;
    const day = dayOf(asked.day, "day", today(state).first);
    return day.ok ? accept({ ground: "legal_deadline", cites: cites.value, day: day.value }) : day;
  }
  const what = wordingOf(asked.what, "what", TEXT_MAX.note);
  if (!what.ok) return what;
  const when = wordingOf(asked.when, "when", TEXT_MAX.note);
  return when.ok ? accept({ ground: "irreversible_act", what: what.value, when: when.value }) : when;
}
