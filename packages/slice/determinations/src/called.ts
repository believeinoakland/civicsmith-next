// What Civicsmith calls an act, for a page, a letter and a case alike; and the statement of a norm as it is shown.
import { ruleList } from "@civicsmith/found-jurisdictions";
import type { RuleList, Worked } from "@civicsmith/found-rule-questions";
import { civicsmithSays } from "@civicsmith/slice-case-facts";
import type { NormRead } from "@civicsmith/slice-norm-answers";
import { entityOf } from "@civicsmith/substrate-entities";
import { type Event, type EventKind, eventOf } from "@civicsmith/substrate-time";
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
const GIVEN = new RegExp(`^(${DAY})(?:T[\\d:]+)?$`, "u");
const BETWEEN = new RegExp(`^(${DAY})/(${DAY})$`, "u");
/** The day is written as the event gives it, however exact that is, and both where it lies between two. One given as
 *  doubtful, or with an open end, is named by none: a day written here is read as the day. */
export function actCalled({ kind, when }: Event): string {
  const value = when === null ? "" : String((when as { readonly value: unknown }).value);
  const [, first, last = null] = GIVEN.exec(value) ?? BETWEEN.exec(value) ?? [];
  if (first === undefined) return KINDS[kind];
  return `${KINDS[kind]} of ${last === null ? first : `${first} to ${last}`}`;
}
/** The whole of what Civicsmith says of a norm, by the list that it is read by; `null` where none is stated. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination
export function saysOf({ state, ctx }: Eyes, act: { readonly event: string; readonly office: string }, read: NormRead) {
  const { shows } = read;
  if (!("by" in shows)) return null;
  const held = ruleList(shows.by.list);
  const event = eventOf(state.given.time, ctx, act.event);
  const office = entityOf(state.given.entities, ctx, act.office);
  if (held === null || held.sha256 !== shows.by.sha256 || !event.ok || !office.ok) return null;
  return civicsmithSays(held.holds as unknown as RuleList, shows.worked as unknown as Worked, {
    what: actCalled(event.value),
    office: office.value.label,
    reaches: shows.reaches,
    leftOut: shows.aboutOthers,
  });
}
