// What these screens share: their addresses, small ways of putting words together, the pages of a list, a day in a
// sentence, and what a thing of the record is called where only its kind and id are known.

import {
  called,
  type Liking,
  layout,
  type Phrase,
  press,
  type Reading,
  type RemovedFrom,
  removedSaid,
  said,
  screenAddress,
  thing,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";

/** The address parts of each screen. */
export const AT = {
  home: ["app", "home"],
  queue: ["app", "queue"],
  more: ["app", "more"],
  elsewhere: ["app", "elsewhere"],
  glossary: ["app", "glossary"],
  spotChecks: ["app", "help", "spot-checks"],
  recordsRequests: ["app", "help", "records-requests"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

export const space: View = called(" ");
/** Several said one after another, a separator between each two; `null` where there is none. */
export function joined(all: readonly ViewPart[], by = ", "): View | null {
  const shown = all.filter((one) => one !== null);
  return shown.length === 0 ? null : together(...shown.flatMap((one, at) => (at === 0 ? [one] : [called(by), one])));
}
/** Small facts of one line. */
export const line = (...all: readonly ViewPart[]): View | null => joined(all, " · ");
/** Sentences one after another. */
export const sentences = (...all: readonly ViewPart[]): View | null => joined(all, " ");

/** That something read in a letter was removed, beside what may lack it. */
export const wentFrom = (
  { liking }: { readonly liking: Pick<Liking, "language"> },
  removed: readonly RemovedFrom[],
): View | null =>
  removedSaid(
    removed,
    (letter) => screenAddress(["app", "document", ":subject"], { subject: letter }),
    liking.language,
  );

/** What a member typed, `null` where that is nothing. */
export const orNull = (typed: string): string | null => typed.trim() || null;

/** What a screen reads only as it is, or not at all: not yet read. */
export const asked = <T>(reading: Reading<T> | undefined): Reading<Exclude<T, undefined>> =>
  (reading ?? { is: "waiting" }) as Reading<Exclude<T, undefined>>;

// ---- pages of a list ----

/** The positions a member has turned to in a list, the last being the page before them; none for its first page. */
export type Turned = readonly string[];
export const pageAt = (turned: Turned): string | null => turned.at(-1) ?? null;
/** The ways to the next page of a list and back, where there is one. `name` tells the list from another here. */
export function turning(name: string, turned: Turned, next: string | null, turn: (to: Turned) => void): View | null {
  if (next === null && turned.length === 0) return null;
  const way = (label: Phrase, icon: "back" | "next", to: Turned): View =>
    press({ key: name, label, means: "screen.intake.page-means", icon, tone: "quiet", does: () => turn(to) });
  return layout(
    "acts",
    turned.length === 0 ? null : way("screen.intake.page-back", "back", turned.slice(0, -1)),
    next === null ? null : way("screen.intake.page-next", "next", [...turned, next]),
  );
}

// ---- a day within a sentence ----

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** The values of an item's sentence, a day among them written out as the member's language writes one: the packages give
 *  each as `YYYY-MM-DD`, and a sentence takes no more than text. */
export const daysWritten = (
  values: Readonly<Record<string, string | number | boolean | null>>,
  language: string,
): Readonly<Record<string, string | number | boolean | null>> =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      name,
      typeof value === "string" && DAY.test(value) && !Number.isNaN(Date.parse(value))
        ? new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(Date.parse(value))
        : value,
    ]),
  );

// ---- a thing of the record ----

/** What a thing is called whose title isn't known, by its kind. */
const NOUNS: Readonly<Record<string, Phrase>> = {
  action: "screen.queue.an-action",
  calculation: "screen.queue.a-calculation",
  case: "screen.queue.a-case",
  contradiction: "screen.queue.a-contradiction",
  determination: "screen.queue.a-determination",
  document: "screen.document.a-document",
  entity: "screen.queue.a-subject",
  escalation: "screen.queue.an-escalation",
  event: "screen.queue.an-event",
  inbox_item: "screen.queue.an-inbox-item",
  lawyers_file: "screen.hold.take-a-file",
  locked_copies_taking: "screen.hold.take-a-request",
  money_fact: "screen.explore.a-payment",
  norm: "screen.explore.a-rule",
  obligation: "screen.explore.a-duty",
  own_lawyers_file: "screen.hold.take-own",
  plan: "screen.queue.a-plan",
  prepared_case: "screen.queue.a-prepared-case",
  project: "screen.held.a-project",
  question: "screen.notes.a-question",
  source: "screen.queue.a-source",
  standing_act: "screen.queue.a-watch",
  step: "screen.queue.a-step",
  team_copy: "screen.queue.a-team-copy",
};
/** What a kind of thing is called, `null` for one that members have no word for. */
export const nounOf = (kind: string): Phrase | null => NOUNS[kind] ?? null;

type Titled = { readonly kind: string; readonly id: string; readonly title: string | null };
/** A thing by its title, a question's in the words it was asked in; else a member by their name, or the thing by what its
 *  kind is called; `null` where nothing can be said of it that anybody would understand. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export function titled({ kind, id, title }: Titled): View | null {
  const noun = nounOf(kind);
  const name =
    title !== null
      ? kind === "question"
        ? written(title)
        : called(title)
      : kind === "member"
        ? called(id)
        : noun === null
          ? null
          : said(noun);
  return name === null
    ? null
    : thing({ kind, id, name, card: [name, title === null || noun === null ? null : said(noun)] });
}
