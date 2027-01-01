// What Civicsmith calls an act, for a page, a letter and a case alike, by the details told of it alone, so that whoever
// reads a case makes the same words again. They stand in what an owner signs, and are versioned with the case's format.
import type { ActNamed, ThingNamed } from "@civicsmith/found-rule-questions";

/** An act, by the kind of its event: the record gives an event no name of its own. */
export const KINDS = Object.freeze({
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
const isKind = (kind: string): kind is keyof typeof KINDS => Object.hasOwn(KINDS, kind);
const kindCalled = (kind: string | null): string => (kind !== null && isKind(kind) ? KINDS[kind] : KINDS.other);

type Days = NonNullable<ActNamed["days"]>;
const daysIn = (month: string): number => {
  const [year = 0, of = 0] = month.split("-").map(Number);
  return new Date(Date.UTC(year, of, 0)).getUTCDate();
};
/** Days as they are written: whole years and whole months as such, for a paper that gives a month gives no day. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
function ofDays({ first, last }: Days): string {
  const [from, to] = [first.slice(0, 7), last.slice(0, 7)];
  const isOfMonths = first.endsWith("-01") && last === `${to}-${String(daysIn(to)).padStart(2, "0")}`;
  const isOfYears = isOfMonths && from.endsWith("-01") && to.endsWith("-12");
  const length = isOfYears ? 4 : isOfMonths ? 7 : 10;
  const [begins, ends] = [first.slice(0, length), last.slice(0, length)];
  return begins === ends ? begins : `${begins} to ${ends}`;
}

/** The most things of one part that the words name; the data has them all. */
const NAMED = 3;
const listed = (all: readonly string[]): string => {
  const [last = "", ...before] = [...all].reverse();
  return before.length === 0 ? last : `${before.reverse().join(", ")} and ${last}`;
};
/** Whether a name has a number in it as it stands, and not as a part of another. */
const holds = (name: string, value: string): boolean => {
  const its = value.replace(/[.*+?^${}()|[\]\\/]/gu, "\\$&");
  const [before, after] = ["(?<![\\p{L}\\p{N}/-]|\\p{N}[.,:_])", "(?![\\p{L}\\p{N}/-]|[.,:_]\\p{N})"];
  return value !== "" && new RegExp(`${before}${its}${after}`, "u").test(name);
};
/** A thing by its name, with each number that the name doesn't hold; a person by neither (`ActNamed`). */
export const thingCalled = ({ name, numbers }: ThingNamed): string => {
  const rest = numbers.filter(({ value }) => name === null || !holds(name, value)).map(({ value }) => value);
  if (name === null) return rest.length === 0 ? "a person" : `number ${listed(rest)}`;
  return rest.length === 0 ? name : `${name} (number ${listed(rest)})`;
};
const things = (all: readonly ThingNamed[]): string =>
  listed([...all.slice(0, NAMED).map(thingCalled), ...(all.length > NAMED ? [`${all.length - NAMED} more`] : [])]);
const lower = (words: string): string => `${words.slice(0, 1).toLowerCase()}${words.slice(1)}`;
/** Whose numbers a proceeding's is, within the scheme of its register's entries: data, and no words. */
const NUMBERS_OF = / \([^()\s/]+\/[^()\s/]+\/[^()\s]+\)$/u;

/** What nobody is told is missing of a meeting. */
const CONCERNS_NOTHING = "meeting";
/** What is missing of the three without which two acts read alike. */
function missingOf({ kind, days, concerned }: ActNamed): readonly string[] {
  return [
    ...(kind === null ? ["its kind"] : []),
    ...(days === null ? ["its day"] : []),
    ...(concerned.length === 0 && kind !== CONCERNS_NOTHING ? ["what it concerned"] : []),
  ];
}

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export function actCalled(act: ActNamed): string {
  const { kind, days, concerned, parties, within, rows } = act;
  const parts = [kindCalled(kind)];
  if (days !== null) parts.push(` of ${ofDays(days)}`);
  if (parties.length > 0) parts.push(` ${kind === "award" ? "to" : "with"} ${things(parties)}`);
  if (concerned.length > 0) parts.push(`, concerning ${things(concerned)}`);
  if (within !== null) {
    const its = lower(within.kind === null ? "A larger event" : kindCalled(within.kind));
    const on =
      within.days === null
        ? ""
        : days !== null && ofDays(days) === ofDays(within.days)
          ? " of the same day"
          : ` of ${ofDays(within.days)}`;
    parts.push(`, ${within.kind === "meeting" || within.kind === "hearing" ? "at" : "within"} ${its}${on}`);
  }
  for (const { scheme, value } of rows) parts.push(`, entered as ${value} in ${scheme.replace(NUMBERS_OF, "")}`);
  const missing = missingOf(act);
  if (missing.length > 0) parts.push(` (${listed(missing)} ${missing.length > 1 ? "aren't" : "isn't"} given here)`);
  return parts.join("");
}
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const thingsUnnamed = ({ concerned, parties }: ActNamed): readonly string[] =>
  [concerned, parties].flatMap((all) => all.slice(NAMED).map(thingCalled));
