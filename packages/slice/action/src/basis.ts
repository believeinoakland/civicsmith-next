// What an action rests on or advances, and what carries a claim that a norm was broken: each thing named is one that the
// call may see, and a claim is carried by a determination that stands and finds a breach, or by a ground of an override.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { INFORMATION, INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, WouldRefuse } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import type { ActionSays } from "@civicsmith/slice-action-keeping";
import { breachStands, type DeterminationHeld, determinationOf } from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import { successOf } from "@civicsmith/slice-success-records";
import type * as C from "../contract.ts";
import { type State, today } from "./state.ts";
import { accept, atField, type Field, listRefused, type Refusal, refuse, TEXT_MAX, told, wordingOf } from "./values.ts";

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
    const { determination } = held.value;
    const breach = breachStands(determinations, determination);
    return breach === null
      ? refuse("determination_unknown")
      : accept({ on: { determination, breach }, determination: held.value });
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

// ---- the claim that a norm was broken ----

/** Whether something it rests on carries the claim. What it only advances carries nothing. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
export const isCarried = (rests: readonly C.BasisShown[]): boolean =>
  rests.some(({ on, as }) => as === "rests_on" && "determination" in on && on.breach.is === "live");

const GROUNDS: readonly C.OverrideGroundAsked["ground"][] = Object.freeze(["legal_deadline", "irreversible_act"]);
/** Why an action may not claim what it does. Asking, seeking and enforcing the team's own request claim nothing, and are
 *  never asked for a ground. */
// canon:6k13t3 — An override without one of the two grounds is refused, naming the two grounds
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
export function claimRefused(claim: {
  readonly claims: boolean;
  readonly carried: boolean;
  readonly toOffice: boolean;
}): readonly WouldRefuse<C.BreachUngrounded | C.BreachNeedsOffice>[] {
  if (!claim.claims) return [];
  const facts = GROUNDS.map((code) => told("ground", code));
  return [
    ...(claim.carried ? [] : [{ code: "breach_ungrounded", facts } as const]),
    // canon:e75rf0 — An action asserting a breach is addressed to an office, and one about a person's statutory duty to the office that enforces it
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
