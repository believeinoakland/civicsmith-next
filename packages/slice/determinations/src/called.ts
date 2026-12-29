// What Civicsmith calls an act, for a page, a letter and a case alike; and the statement of a norm as it is shown.
import { ruleList } from "@civicsmith/found-jurisdictions";
import type { RuleList, Worked } from "@civicsmith/found-rule-questions";
import { civicsmithSays } from "@civicsmith/slice-case-facts";
import { type ActDated, daysGiven, type NormRead } from "@civicsmith/slice-norm-answers";
import { entityOf } from "@civicsmith/substrate-entities";
import { dateGiven, type EventKind, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";

/** An act, by the kind of its event: the record gives an event no name of its own. */
const KINDS: Readonly<Record<EventKind, string>> = Object.freeze({
  meeting: "A meeting",
  vote: "A vote",
  adoption: "An adoption",
  enactment: "An enactment",
  signing: "A signing",
  award: "An award",
  payment: "A payment",
  transfer: "A transfer",
  filing: "A filing",
  order: "An order",
  hearing: "A hearing",
  issuance: "An issuance",
  publication: "A publication",
  statement: "A statement",
  communication: "A communication",
  appointment: "An appointment",
  departure: "A departure from office",
  inspection: "An inspection",
  discretion: "A use of discretion",
  waiver: "A waiver",
  assessment: "An assessment",
  renewal: "A renewal",
  termination: "A termination",
  expiry: "An expiry",
  other: "An act",
});
const DAY = "\\d{4}(?:-(?:0[1-9]|1[0-2])(?:-\\d{2})?)?";
const GIVEN = new RegExp(`^(${DAY})$`, "u");
const TIME = /^\d{4}-\d{2}-\d{2}T[\d:]+$/u;
const BETWEEN = new RegExp(`^(${DAY})/(${DAY})$`, "u");
/** The days that the outcome goes by, where it goes by others than the event gives, as where two papers give two. Else the
 *  day is written as the event gives it, however exact that is, and both where it lies between two; and a time by its day
 *  in the zone of the outcome, or by none where that isn't known. One given as doubtful, or with an open end, is named by
 *  none: a day written here is read as the day. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function actCalled(event: Parameters<typeof C.actCalled>[0], dated: ActDated | null): string {
  const when = dateGiven(event);
  const value = when?.value ?? "";
  const own = when === null || dated === null ? null : daysGiven(when, dated.zone);
  const goesBy = dated?.days ?? null;
  const isOther = goesBy !== null && (goesBy.first !== own?.first || goesBy.last !== own.last);
  const [, first, last = first] = GIVEN.exec(value) ?? BETWEEN.exec(value) ?? [];
  const days = isOther ? goesBy : TIME.test(value) ? own : first === undefined ? null : { first, last };
  if (days === null) return KINDS[event.kind];
  return `${KINDS[event.kind]} of ${days.first === days.last ? days.first : `${days.first} to ${days.last}`}`;
}
/** The whole of what Civicsmith says of a norm, by the list that it is read by; `null` where none is stated. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export function saysOf({ state, ctx }: Eyes, act: { readonly event: string; readonly office: string }, read: NormRead) {
  const { shows } = read;
  if (!("by" in shows)) return null;
  const held = ruleList(shows.by.list);
  const event = eventOf(state.given.time, ctx, act.event);
  const office = entityOf(state.given.entities, ctx, act.office);
  if (held === null || held.sha256 !== shows.by.sha256 || !event.ok || !office.ok) return null;
  return civicsmithSays(held.holds as unknown as RuleList, shows.worked as unknown as Worked, {
    what: actCalled(event.value, read.dated),
    office: office.value.label,
    reaches: shows.reaches,
    leftOut: shows.aboutOthers,
  });
}
