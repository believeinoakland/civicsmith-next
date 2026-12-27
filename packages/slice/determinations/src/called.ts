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
/** The day is written as the event gives it, however exact that is. */
export function actCalled({ kind, when }: Event): string {
  const day = when === null ? null : String((when as { readonly value: unknown }).value).slice(0, 10);
  return day === null || !/^\d{4}(-\d{2}){0,2}$/.test(day) ? KINDS[kind] : `${KINDS[kind]} of ${day}`;
}
/** The whole of what Civicsmith says of a norm, by the list that it is read by; `null` where none is stated. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing or a case only as Civicsmith's own statement, taken whole from a live determination
export function saysOf({ state, ctx }: Eyes, act: { readonly event: string; readonly office: string }, read: NormRead) {
  const { shows, answers } = read;
  if (!("by" in shows)) return null;
  const held = ruleList(shows.by.list);
  const event = eventOf(state.given.time, ctx, act.event);
  const office = entityOf(state.given.entities, ctx, act.office);
  if (held === null || held.sha256 !== shows.by.sha256 || !event.ok || !office.ok) return null;
  const elsewhere = answers
    .flatMap(({ leftOut }) => leftOut)
    .filter(({ why }) => why === "another_act")
    .flatMap(({ what }) =>
      "document" in what ? [what.document] : what.laid.documents.map(({ document }) => document),
    );
  return civicsmithSays(held.holds as unknown as RuleList, shows.worked as unknown as Worked, {
    what: actCalled(event.value),
    office: office.value.label,
    reaches: shows.reaches,
    leftOut: new Set(elsewhere).size,
  });
}
