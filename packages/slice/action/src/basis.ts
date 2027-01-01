// What an action rests on or advances, and which of Civicsmith's statements it may carry: each thing named is one that the
// call may see; and a statement is one that would be given now, to somebody outside the team.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { parsePortionPath } from "@civicsmith/found-passages";
import { INFORMATION, INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, WouldRefuse } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import {
  type AcceptedCase,
  type ActionSays,
  caseStating,
  determinationShown,
  mayStandOutside,
} from "@civicsmith/slice-action-keeping";
import {
  type DeterminationHeld,
  type DeterminationUnknown,
  determinationOf,
  determinationsHeld,
  statementOf,
} from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import { successOf } from "@civicsmith/slice-success-records";
import type * as C from "../contract.ts";
import { curesOutside } from "./cured.ts";
import type { State } from "./state.ts";
import { accept, atField, type Field, listRefused, type Refusal, refuse, spelled, told } from "./values.ts";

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
/** What a refusal tells of the statement it is of: two on one norm are told apart by the portion alone. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function ofStatement({ determination, norm, portion }: C.StatesAsked, documents: readonly string[] = []) {
  const { items = [], facts = [] } = atField("states", determination, norm, ...documents);
  return { items, facts: portion === null ? facts : [...facts, { name: "portion", value: portion }] };
}
export type Stated = {
  readonly refused: readonly WouldRefuse<DeterminationUnknown | C.StatementRefused | C.TooMany>[];
  readonly kept: readonly C.StatementKept[];
  /** The determination of each, once, which the action then rests on. */
  readonly determinations: readonly DeterminationHeld[];
  /** The cases of other teams by which one of them stands, each once. */
  readonly relied: readonly AcceptedCase[];
};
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
  if (over !== null) return { refused: [asWould(over)], kept: [], determinations: [], relied: [] };
  const { determinations } = state.given;
  const ids = [...new Set(asked.map(({ determination }) => determination))];
  const seen = determinationsHeld(determinations, ctx, ids);
  const [refused, kept]: [Stated["refused"][number][], C.StatementKept[]] = [[], []];
  const relied = new Map<string, AcceptedCase>();
  for (const one of asked) {
    const held = seen[ids.indexOf(one.determination)] ?? null;
    if (held === null) {
      refused.push({ code: "determination_unknown", ...atField("states", one.determination) });
      continue;
    }
    const norm = held.norms.find(({ norm, portion }) => statementKey({ ...one, norm, portion }) === statementKey(one));
    if (norm === undefined) {
      refused.push({ code: "statement_unknown", ...ofStatement(one) });
      continue;
    }
    const none = (why: string, documents: readonly string[] = []) => {
      const { items, facts } = ofStatement(one, documents);
      refused.push({ code: "no_statement", items, facts: [...facts, told("reason", why)] });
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
      const cured = gave === "not_followed" ? curesOutside(state, ctx, of) : null;
      if (cured !== null && "none" in cured) {
        none(cured.none, cured.inTheWay);
        continue;
      }
      const by = gave === "not_followed" ? caseStating(state.handle, of, ctx) : null;
      if (gave === "not_followed" && by === null) none("no_case");
      else kept.push({ ...of, gave });
      if (by !== null && "accepted" in by) relied.set(spelled(by.accepted), by.accepted);
      continue;
    }
    const why = reasonOf(stated);
    none(why, why === "not_publishable" ? [...inTheWay] : []);
  }
  const carried = new Set<string>(kept.map(({ determination }) => determination));
  return {
    ...{ refused, kept, relied: [...relied.values()] },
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

// ---- to whom it may be ----

/** Why an action may not be to whom it is, where Civicsmith's statement on it tells of a breach. Asking, seeking and
 *  enforcing the team's own request tell of none, and are never held back. */
// canon:e75rf0 — An action that carries Civicsmith's statement that a rule was not followed is addressed to an office, and one about a person's statutory duty to the office that enforces it
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
export const officeNeeded = (told: {
  /** Whether a statement it carries gave that a norm was not followed. */
  readonly tells: boolean;
  readonly toOffice: boolean;
}): Refusal<C.BreachNeedsOffice> | null =>
  told.tells && !told.toOffice ? refuse("breach_needs_office", atField("to")) : null;

/** A day as it is given, or why it is none. */
export const dayOf = (given: string, field: Field): Outcome<string, C.DayMalformed, OffendingItems> =>
  isCalendarDate(given) ? accept(given) : refuse("day_malformed", atField(field));
