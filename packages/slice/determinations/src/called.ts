// What Civicsmith calls an act, for a page, a letter and a case alike.
import type { ActDetail, ActNamed, ThingNamed } from "@civicsmith/found-rule-questions";
import { type ActDated, daysGiven } from "@civicsmith/slice-norm-answers";
import type { Event, EventKind } from "@civicsmith/substrate-time";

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
export function daysCalled(when: Event["when"], dated: ActDated | null): ActDated["days"] {
  const value = when?.value ?? "";
  const own = when === null || dated === null ? null : daysGiven(when, dated.zone);
  const goesBy = dated?.days ?? null;
  const isOther = goesBy !== null && (goesBy.first !== own?.first || goesBy.last !== own.last);
  const [, first, last] = GIVEN.exec(value) ?? BETWEEN.exec(value) ?? [];
  return isOther ? goesBy : TIME.test(value) ? own : first === undefined ? null : { first, last: last ?? first };
}
const ofDays = ({ first, last }: NonNullable<ActDated["days"]>): string =>
  first === last ? first : `${first} to ${last}`;

/** The most things of one part that the words name; the data has them all. */
const NAMED = 3;
const listed = (all: readonly string[]): string => {
  const [last = "", ...before] = [...all].reverse();
  return before.length === 0 ? last : `${before.reverse().join(", ")} and ${last}`;
};
/** A thing by its name, with each number that the name doesn't hold; a person by neither (`acting.ts`). */
const thing = ({ name, numbers }: ThingNamed): string => {
  const rest = numbers.filter(({ value }) => name === null || !name.includes(value)).map(({ value }) => value);
  if (name === null) return rest.length === 0 ? "a person" : `number ${listed(rest)}`;
  return rest.length === 0 ? name : `${name} (number ${listed(rest)})`;
};
const things = (all: readonly ThingNamed[]): string =>
  listed([...all.slice(0, NAMED).map(thing), ...(all.length > NAMED ? [`${all.length - NAMED} more`] : [])]);
const lower = (words: string): string => `${words.slice(0, 1).toLowerCase()}${words.slice(1)}`;
/** Whose numbers a proceeding's is, within the scheme of its register's entries: data, and no words. */
const NUMBERS_OF = / \([^()\s/]+\/[^()\s/]+\/[^()\s]+\)$/u;
const LACKING = { kind: "its kind", day: "its day", concerned: "what it concerned" } as const;

/** What an act is called, by the details told of it; `days` are those of the act as they are written, and `larger` those
 *  of the event it was within. What is missing is said of the kind, the day and what it concerned, in the same words
 *  whether the record lacks it or it may not be told here; the rest is only given. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export function actCalled(
  { kind, concerned, parties, within, rows }: ActNamed,
  days: ActDated["days"],
  larger: ActDated["days"],
  lacks: readonly ActDetail[],
): string {
  const parts = [kind === null ? KINDS.other : KINDS[kind as EventKind]];
  if (days !== null) parts.push(` of ${ofDays(days)}`);
  if (parties.length > 0) parts.push(` ${kind === "award" ? "to" : "with"} ${things(parties)}`);
  if (concerned.length > 0) parts.push(`, concerning ${things(concerned)}`);
  if (within !== null) {
    const its = lower(within.kind === null ? "A larger event" : KINDS[within.kind as EventKind]);
    const on =
      larger === null
        ? ""
        : days !== null && ofDays(days) === ofDays(larger)
          ? " of the same day"
          : ` of ${ofDays(larger)}`;
    parts.push(`, ${within.kind === "meeting" || within.kind === "hearing" ? "at" : "within"} ${its}${on}`);
  }
  for (const { scheme, value } of rows) parts.push(`, entered as ${value} in ${scheme.replace(NUMBERS_OF, "")}`);
  const missing = (["kind", "day", "concerned"] as const)
    .filter((one) => lacks.includes(one))
    .map((one) => LACKING[one]);
  if (missing.length > 0) parts.push(` (${listed(missing)} ${missing.length > 1 ? "aren't" : "isn't"} given here)`);
  return parts.join("");
}
