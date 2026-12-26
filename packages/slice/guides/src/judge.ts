// What a guide's text is refused for: its form, the kind it is for, a route with no source, and, by the registered
// check, words that would loosen a rule of the assistant's.
import { contentTypes } from "@civicsmith/found-recognisers";
import type {
  DocumentKind,
  GuideBody,
  GuideFault,
  GuideLanguageUnlisted,
  GuidePlace,
  GuideTextCode,
  RulesCheck,
  WithheldFromAssistant,
} from "../contract.ts";
import { GUIDE_LIMITS } from "./limits.ts";
import { shown, shows } from "./shapes.ts";

// canon:x0m0ts — The three axes
export const DOCUMENT_KINDS: readonly string[] = Object.freeze(contentTypes.map((type) => type.key));

/** What a guide's text is judged by beside itself: the kinds of action a member can start now, and the rules check. */
export type Judges = { readonly actionKinds: () => readonly string[]; readonly rules: RulesCheck | null };

/** A letter of `[a-z]` and then any of `[a-z0-9_]`. */
const OUTCOME = /^[a-z][a-z0-9_]*$/;

/** Whether a text is one line of whole plain text of at most `most` characters. */
const isLine = (text: string, most: number): boolean =>
  text.length <= most && !/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}]/u.test(text);

const lineOk = (text: string | null, most: number): boolean => text === null || (isLine(text, most) && shows(text));

const outcomesOk = (after: readonly string[]): boolean =>
  after.length <= GUIDE_LIMITS.outcomes &&
  new Set(after).size === after.length &&
  after.every((one) => one.length <= GUIDE_LIMITS.outcome && OUTCOME.test(one));

function* kindFaults(body: GuideBody, judges: Judges): Generator<GuideFault> {
  if (body.purpose === "procedure") {
    // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
    if (!judges.actionKinds().includes(body.action)) yield { item: null, field: "action", code: "action_kind_unknown" };
  } else if (body.document.by === "named") {
    if (!lineOk(body.document.name, GUIDE_LIMITS.kindName))
      yield { item: null, field: "document", code: "guide_malformed" };
  } else if (!DOCUMENT_KINDS.includes(body.document.key))
    yield { item: null, field: "document", code: "document_kind_unknown" };
}

/** The faults of a guide's text that turn on no rules check: the whole guide's first, then item by item. */
function* formFaults(body: GuideBody, judges: Judges): Generator<GuideFault> {
  if (body.items.length < 1 || body.items.length > GUIDE_LIMITS.items)
    yield { item: null, field: null, code: "guide_malformed" };
  yield* kindFaults(body, judges);
  if (body.purpose === "reading") {
    for (const [item, held] of body.items.entries())
      for (const field of ["label", "lookFor", "where"] as const)
        if (!lineOk(held[field], GUIDE_LIMITS[field])) yield { item, field, code: "guide_malformed" };
    return;
  }
  for (const [item, held] of body.items.entries()) {
    for (const field of ["route", "expect"] as const)
      if (!lineOk(held[field], GUIDE_LIMITS[field])) yield { item, field, code: "guide_malformed" };
    // canon:0g18m6 — Procedure guide
    if (!shows(held.citation)) yield { item, field: "citation", code: "route_unsourced" };
    else if (!isLine(held.citation, GUIDE_LIMITS.citation)) yield { item, field: "citation", code: "guide_malformed" };
    if (!outcomesOk(held.after)) yield { item, field: "after", code: "guide_malformed" };
  }
}

/** What the registered check answers of a guide. One that throws, or answers neither a list of places nor that it can't
 *  read the guide, is a defect and throws here. */
function answered(body: GuideBody, rules: RulesCheck): readonly GuidePlace[] | GuideLanguageUnlisted {
  const found: unknown = rules(body);
  if (found === "language_unlisted") return found;
  if (!Array.isArray(found)) throw new TypeError("guides: the rules check answered no list of places");
  return found;
}

/** The places the registered check finds, none while none is registered, and none of a guide it can't read, which is no
 *  fault in it. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
function loosened(body: GuideBody, rules: RulesCheck | null): readonly GuidePlace[] {
  const found = rules === null ? [] : answered(body, rules);
  return found === "language_unlisted" ? [] : found;
}

/** The codes a guide's text is refused with, each once, in the order an act meets them: its form's, then the rules'.
 *  Read lazily, so an act that stops at the first asks the rules check only of a text whose form passes. */
export function* textRefusals(body: GuideBody, judges: Judges): Generator<GuideTextCode> {
  const met = new Set<GuideTextCode>();
  for (const { code } of formFaults(body, judges)) {
    if (!met.has(code)) yield code;
    met.add(code);
  }
  if (loosened(body, judges.rules).length > 0) yield "guide_loosens_rules";
}

/** The same, where a rules check that fails is passed over: for what an act is published to need, so that a failing
 *  check hides nothing of what every other act on the guide needs. The act itself asks again, and throws. */
// canon:wfft93 — The reading-guide library is kept apart from the assistant, so a team without AI has it too
export function* textRefusalsRead(body: GuideBody, judges: Judges): Generator<GuideTextCode> {
  yield* textRefusals(body, { ...judges, rules: null });
  if (withheld(body, judges.rules) === "loosens_rules") yield "guide_loosens_rules";
}

const FIELDS: readonly (string | null)[] = [
  null,
  "document",
  "action",
  "label",
  "lookFor",
  "where",
  "route",
  "expect",
  "citation",
  "after",
];

/** Every fault in a guide's text with its place, in the order of the items, the whole guide's first. */
export function faultsIn(body: GuideBody, judges: Judges): readonly GuideFault[] {
  const rules = loosened(body, judges.rules).map(
    (place) => ({ item: place.item, field: place.field, code: "guide_loosens_rules" }) as GuideFault,
  );
  const at = (fault: GuideFault): number => (fault.item === null ? -1 : fault.item);
  return [...formFaults(body, judges), ...rules].sort(
    (a, b) => at(a) - at(b) || FIELDS.indexOf(a.field) - FIELDS.indexOf(b.field),
  );
}

/** Why the assistant is not given a guide of this text now, or `null` when it is. A check that fails withholds it, and so
 *  does one that can't read it. */
// canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
export function withheld(body: GuideBody, rules: RulesCheck | null): WithheldFromAssistant | null {
  if (rules === null) return "rules_unread";
  try {
    const found = answered(body, rules);
    if (found === "language_unlisted") return found;
    return found.length > 0 ? "loosens_rules" : null;
  } catch {
    return "rules_unread";
  }
}

/** The text two guides for the same kind of document share: a named kind's without its letter case and spacing. Case is
 *  Unicode's own, the same in every language: lowered first, since a capital sharp s has no capital to be raised to,
 *  and composed again last, since some letters come apart as they change case. */
// canon:ex610y — Reading guide
export const documentKey = (document: DocumentKind): string =>
  document.by === "recognized"
    ? `recognized ${document.key}`
    : `named ${document.name.normalize("NFC").replace(/\s+/gu, "").toLowerCase().toUpperCase().toLowerCase().normalize("NFC")}`;

export const actionKey = (action: string): string => `action ${action}`;

/** The text two guides for the same kind of document or of action share. */
export const kindKey = (body: GuideBody): string =>
  body.purpose === "reading" ? documentKey(body.document) : actionKey(body.action);

/** Every text of a guide's items that shows something, as it shows. A route's outcomes are codes, not words. */
const wordsOf = (body: GuideBody): readonly string[] =>
  body.items.flatMap((item) => Object.values(item).flatMap((text) => (typeof text === "string" ? [shown(text)] : [])));

/** Whether a guide says nothing another does not: every text in it is one of the other's, whatever their order, their
 *  spacing and what is left out. */
// canon:eg4sh8 — Where accepting would make a member vouch for a legal or authored statement, the member writes it in their own words
export function addsNoWords(body: GuideBody, to: GuideBody): boolean {
  const held = new Set(wordsOf(to));
  return wordsOf(body).every((text) => text === "" || held.has(text));
}
