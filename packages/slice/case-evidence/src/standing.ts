// What goes through states here, each as one table that stands once as data, and the one function that says which row a
// thing is at. Nothing of it is kept: each is worked out from the rows of `tables.ts` at every read.
import type { CaseMoment } from "@civicsmith/slice-case-facts";

/** One row of a table: what it reads, when, and what moves it on. The first row that fits is the answer. */
type Row<Read extends string, Facts> = {
  readonly reads: Read;
  readonly when: (facts: Facts) => boolean;
  readonly next: readonly { readonly by: string; readonly to: readonly Read[] }[];
};
const standing =
  <Read extends string, Facts>(table: readonly Row<Read, Facts>[]) =>
  (facts: Facts): Read => {
    const row = table.find(({ when }) => when(facts));
    if (row === undefined) throw new TypeError("case-evidence: a table of states has no row for what stands");
    return row.reads;
  };

// ---- how one contribution stands for one edition of one case ----

/** What is known of a contribution: the member's own last choice for this edition, `gone` where it was expunged since;
 *  whether the last published edition of the case showed the very same one, and it may be kept (the publisher's own
 *  never is); and whether its member was asked for this edition. */
export type CreditFacts = {
  readonly chose: "chosen" | "gone" | null;
  readonly shownBefore: boolean;
  readonly asked: boolean;
};
export type CreditStands = "chosen" | "kept_asked" | "kept" | "none";
// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export const CREDIT_TABLE: readonly Row<CreditStands, CreditFacts>[] = [
  {
    reads: "chosen",
    when: ({ chose }) => chose === "chosen",
    next: [
      { by: "chooseCredit", to: ["chosen"] },
      { by: "expunge", to: ["none"] },
    ],
  },
  {
    reads: "kept_asked",
    when: ({ chose, shownBefore, asked }) => chose === null && shownBefore && asked,
    next: [
      { by: "chooseCredit", to: ["chosen"] },
      { by: "expunge", to: ["none"] },
    ],
  },
  {
    reads: "kept",
    when: ({ chose, shownBefore }) => chose === null && shownBefore,
    next: [
      { by: "askForCredits", to: ["kept_asked"] },
      { by: "chooseCredit", to: ["chosen"] },
      { by: "expunge", to: ["none"] },
    ],
  },
  { reads: "none", when: () => true, next: [{ by: "chooseCredit", to: ["chosen"] }] },
];
export const creditStands = standing(CREDIT_TABLE);

// ---- what confirms a document, for one draft ----

/** What is known of what confirms a document: whether it was asked for again for this draft, as the document now stands
 *  in the case, and nothing was put off then that is still to be asked for; whether the case lacks something; and whether a timestamp is owed for a day that has not ended. */
export type ConfirmFacts = { readonly asked: boolean; readonly lacks: boolean; readonly owed: boolean };
export type ConfirmStands = "shown" | "waits" | "asked" | "not_asked";
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export const CONFIRM_TABLE: readonly Row<ConfirmStands, ConfirmFacts>[] = [
  {
    reads: "shown",
    when: ({ lacks }) => !lacks,
    next: [
      { by: "it comes to travel as a copy", to: ["not_asked"] },
      { by: "its timestamp is left out", to: ["not_asked"] },
    ],
  },
  {
    reads: "waits",
    when: ({ asked, owed }) => asked && owed,
    next: [
      { by: "the day ends", to: ["shown", "asked", "not_asked"] },
      { by: "readyEvidence", to: ["shown", "waits", "asked"] },
      { by: "it comes to travel as a copy", to: ["not_asked"] },
    ],
  },
  {
    reads: "asked",
    when: ({ asked }) => asked,
    next: [
      { by: "readyEvidence", to: ["shown", "waits", "asked"] },
      { by: "it comes to travel as a copy", to: ["not_asked"] },
    ],
  },
  { reads: "not_asked", when: () => true, next: [{ by: "readyEvidence", to: ["shown", "waits", "asked"] }] },
];
export const confirmStands = standing(CONFIRM_TABLE);

// ---- a look through one document, for one draft ----

/** What is known of a look: the reading the last one was over, `null` where nobody looked, and the reading now; and
 *  whether it says all that is asked: of a document that was public nothing more, and of any other where anybody can get
 *  it, or whether it lists private persons by race or the like. */
export type LookFacts = { readonly over: string | null; readonly now: string; readonly saysAll: boolean };
export type LookStands = "nobody" | "looked" | "lists_unsaid" | "read_otherwise";
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export const LOOK_TABLE: readonly Row<LookStands, LookFacts>[] = [
  { reads: "nobody", when: ({ over }) => over === null, next: [{ by: "checkHomeDetails", to: ["looked"] }] },
  {
    reads: "looked",
    when: ({ over, now, saysAll }) => over === now && saysAll,
    next: [
      { by: "checkHomeDetails", to: ["looked"] },
      { by: "the document is read otherwise", to: ["read_otherwise"] },
      { by: "it is no longer known to have been public", to: ["lists_unsaid"] },
    ],
  },
  // It counts as nobody: the document may be such a list, and nobody was asked. What was marked is shown again.
  {
    reads: "lists_unsaid",
    when: ({ over, now }) => over === now,
    next: [
      { by: "checkHomeDetails", to: ["looked"] },
      { by: "the document is read otherwise", to: ["read_otherwise"] },
      { by: "it comes to be public", to: ["looked"] },
    ],
  },
  // It counts as nobody: the places a member covered were places in the reading before.
  { reads: "read_otherwise", when: () => true, next: [{ by: "checkHomeDetails", to: ["looked"] }] },
];
export const lookStands = standing(LOOK_TABLE);

// ---- which timestamps a case may show ----

/** One timestamp held of a document: its token's digest; its authority; the instant the token states, or, unreadable,
 *  when it came; when and as what it was asked for; whether that was after every day had ended on which the material
 *  came in; and whether it was for an arrival in which a person gave the document, or its record doesn't say. How one
 *  was asked for is its record's word, and never judged by its date. */
export type Stamp = {
  readonly token: string;
  readonly authority: string;
  readonly at: string;
  readonly asked: string;
  readonly as: "at_capture" | "later" | "day_end";
  readonly dayEnded: boolean;
  readonly forGiven: boolean;
};
/** Which one a case shows: of those that may be shown, the first asked for; one of a day's end only where that is all
 *  that may be shown, or there is no other. */
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export function stampShown(
  stamps: readonly Stamp[],
  may: "any" | "day_end" | { readonly since: string },
): Stamp | null {
  const first = (some: readonly Stamp[]) =>
    [...some].sort((a, b) => (a.asked < b.asked ? -1 : a.asked > b.asked ? 1 : 0))[0] ?? null;
  if (may === "any") return first(stamps.filter(({ as }) => as !== "day_end")) ?? first(stamps);
  if (may === "day_end") return first(stamps.filter(({ dayEnded }) => dayEnded));
  return first(stamps.filter((one) => one.as !== "day_end" && !one.forGiven && one.asked >= may.since));
}

/** Which of those held over the archive that travels with a document a case shows of it: the first asked for, where of the
 *  document's `own` the case shows none, or one asked for later, which would say less than is so. Never one for a coming in
 *  that a person gave, or for the end of its day: an archive travels only where the team fetched it, and such a one would
 *  tell that somebody gave it too. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
export function stampOfArchive(
  stamps: readonly Stamp[],
  may: Parameters<typeof stampShown>[1],
  own: Stamp | null,
): Stamp | null {
  if (may === "day_end") return null;
  const first = stampShown(
    stamps.filter((one) => one.as !== "day_end" && !one.forGiven),
    may,
  );
  return first !== null && (own === null || first.asked < own.asked) ? first : null;
}

/** An instant as a case states it: the day alone where it falls on one whose hours it may not tell. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const statedOn = <Day extends string, At extends string>(
  days: readonly Day[],
  at: At,
  dayOf: (at: At) => Day,
): CaseMoment => (days.includes(dayOf(at)) ? dayOf(at) : at) as unknown as CaseMoment;
