// What Another team's case reads and remembers, and what the things on it are called: a team, an edition, a finding, words
// that were removed.

import { codeWord } from "@civicsmith/edge-words";
import type { AcceptanceGiven, CheckList, Gap, ImportedFinding, PublisherMove, Words } from "@civicsmith/slice-import";
import {
  type Address,
  type Ask,
  called,
  each,
  expunged,
  layout,
  look,
  type Phrase,
  type Reading,
  refreshed,
  type ScreenView,
  said,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Finding, searchFor } from "./finding-document.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { asked, byAndWhen, importedAt, line, pageAt, publicCase, type Turned, valueIn, way } from "./parts.ts";
import type { Ground } from "./removing.ts";

export type Case = Answer<"importedCase">;
export type Edition = Answer<"importedEdition">;
export type Listed = Answer<"importedEditions">["items"][number];
export type Bringing = Answer<"bringings">["items"][number];
export type Weighed = Answer<"weighImported">;
export type Flag = Edition["flags"][number];
type Beside<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };
/** Every gap of the edition, page after page. */
export interface Gaps {
  readonly given: Answer<"importedGaps">;
  readonly each: readonly Reading<Gaps>[];
}

/** What is asked of an edition once it is known which it is, in this order. */
type OfEdition = readonly [
  findings: Answer<"importedFindings">,
  gaps: Gaps,
  against: Weighed,
  materials: Answer<"importedMaterials">,
  calculations: Answer<"importedCalculations">,
  reruns: Answer<"reruns">,
  weighed: Weighed,
  list: Answer<"importedCheck">,
];
/** Where the answer of each stands among them. The last two are asked only once the member chose a lens, or a list of the
 *  check, and `list` stands where the one before it would, where that isn't asked. */
const PLACE = {
  findings: 0,
  gaps: 1,
  against: 2,
  materials: 3,
  calculations: 4,
  reruns: 5,
  weighed: 6,
  list: 7,
} as const;

export type Reads = {
  readonly court: Answer<"courtNotice">;
  readonly own: Answer<"ownProjects">;
  readonly cases?: Answer<"importedCases">;
  readonly bringings?: Answer<"bringings">;
  readonly case?: Case;
  readonly editions?: Answer<"importedEditions">;
  readonly edition?: Beside<Edition, OfEdition[number]>;
  readonly watch?: Answer<"docketWatch">;
  readonly entries?: Answer<"docketSeen">;
  readonly history?: Answer<"importHistory">;
  /** Asked where the address names an edition by its own id: the editions of every case held. */
  readonly whose?: Beside<Answer<"importedCases">, Answer<"importedEditions">>;
  /** Asked once a project was chosen whose question is to rest on a finding. */
  readonly questions?: Answer<"stances">;
  readonly found?: Answer<"search">;
};

export type Into = Taken<"importFromAddress">["into"];
/** The lists of this screen that have pages. */
export type Paged =
  "cases" | "bringings" | "editions" | "findings" | "materials" | "calculations" | "entries" | "history" | "list";
export type Memory = Finding & {
  readonly turned: Readonly<Partial<Record<Paged, Turned>>>;
  /** Which form stands open, one at a time. */
  readonly open: string | null;
  /** Where a case is to go that did not fit where it was brought in first, and that it is wanted though it was removed. */
  readonly anew: { readonly into: Into; readonly again: boolean } | null;
  readonly sending: { readonly part: number; readonly of: number } | null;
  /** What the last accepting came to. */
  readonly accepted: AcceptanceGiven | null;
  /** What the last removing left elsewhere. */
  readonly left: Pick<Answer<"expungeImported">, "stillFiled" | "copiesLeft"> | null;
  readonly list: CheckList | null;
  /** Under which lens the case is read, beside as it was published; and whose bar and lens it is set against, a project's
   *  or, with none, the team's. */
  readonly lens: "removed" | "own" | null;
  readonly under: string | null;
  readonly project: string | null;
  readonly question: string | null;
  readonly removing: string | null;
  readonly ground: Ground | null;
  readonly done: number;
};
export const NOTHING: Memory = {
  ...{ looked: "", document: null, turned: {}, open: null, anew: null, sending: null, accepted: null, left: null },
  ...{ list: null, lens: null, under: null, project: null, question: null, removing: null, ground: null, done: 0 },
};
export type ImportedView = ScreenView<Reads, Memory>;
/** What stands open is closed and its fields are empty, once something was done here. */
export const closed = ({ memory }: Pick<ImportedView, "memory">): Partial<Memory> => ({
  ...{ open: null, anew: null, sending: null, looked: "", document: null, removing: null, ground: null },
  done: memory.done + 1,
});

const MOST = 200;
/** How many pages of an edition's gaps are read, each of the most a read gives. */
const PAGES = 5;

export const isCase = (id: string | null): boolean => id?.startsWith("IMPT-") === true;
export const isEdition = (id: string | null): boolean => id?.startsWith("IMPE-") === true;
export const isBringing = (id: string | null): boolean => id?.startsWith("BRING-") === true;

type At = Taken<"importedFindings">["at"];
const gapsFrom = (at: At, after: string | null, pages: number): Ask<Gaps> =>
  each(look(OPS.importedGaps, { at, finding: null, after, limit: MOST }), ({ next }) =>
    next === null || pages === 0 ? [] : [gapsFrom(at, next, pages - 1)],
  );

type Asks = { readonly [K in keyof Reads]: Ask<Reads[K]> };
function ofCase(imported: string, edition: number | null, memory: Memory): Partial<Asks> {
  const on = (list: Paged) => ({ after: pageAt(memory.turned[list] ?? []), limit: MOST });
  return {
    case: refreshed(look(OPS.importedCase, { imported })),
    editions: look(OPS.importedEditions, { imported, ...on("editions") }),
    edition: each<Edition, OfEdition[number]>(refreshed(look(OPS.importedEdition, { imported, edition })), (one) => {
      const at = { imported, edition: one.edition };
      const { lens, list, under } = memory;
      return [
        look(OPS.importedFindings, { at, ...on("findings") }),
        gapsFrom(at, null, PAGES),
        look(OPS.weighImported, { at, lens: "as_published", under }),
        look(OPS.importedMaterials, { at, ...on("materials") }),
        look(OPS.importedCalculations, { at, ...on("calculations") }),
        look(OPS.reruns, { project: null, of: at, after: null, limit: MOST }),
        ...(lens === null ? [] : [look(OPS.weighImported, { at, lens, under })]),
        ...(list === null ? [] : [look(OPS.importedCheck, { at, list, ...on("list") })]),
      ];
    }),
    watch: look(OPS.docketWatch, { imported }),
    entries: look(OPS.docketSeen, { imported, ...on("entries") }),
    history: look(OPS.importHistory, { imported, ...on("history") }),
  } as Partial<Asks>;
}

export function asks({ subject, within }: Address, memory: Memory): Asks {
  const { looked, project, turned } = memory;
  const on = (list: Paged) => ({ after: pageAt(turned[list] ?? []), limit: MOST });
  const edition = Number(within);
  return {
    court: look(OPS.courtNotice, {}),
    own: look(OPS.ownProjects, {}),
    ...(subject !== null && isCase(subject)
      ? ofCase(subject, Number.isSafeInteger(edition) && edition > 0 ? edition : null, memory)
      : isEdition(subject)
        ? {
            whose: each(look(OPS.importedCases, { after: null, limit: MOST }), ({ items }) =>
              items.map(({ imported }) => look(OPS.importedEditions, { imported, after: null, limit: MOST })),
            ),
          }
        : {
            cases: refreshed(look(OPS.importedCases, on("cases"))),
            bringings: refreshed(look(OPS.bringings, on("bringings"))),
          }),
    ...(project !== null && { questions: look(OPS.stances, { project, states: null, after: null, limit: MOST }) }),
    ...(looked !== "" && { found: searchFor(looked) }),
  } as Asks;
}

// ---- the parts of what was read ----

/** One of the readings that are asked of the edition, as it stands. */
export function partOf<K extends keyof typeof PLACE>(
  { readings, memory }: Pick<ImportedView, "readings" | "memory">,
  which: K,
): Reading<OfEdition[(typeof PLACE)[K]]> {
  const whole = asked(readings.edition);
  const place = which === "list" && memory.lens === null ? PLACE.weighed : PLACE[which];
  return (whole.is === "read" ? (whole.value.each[place] ?? { is: "waiting" }) : whole) as Reading<
    OfEdition[(typeof PLACE)[K]]
  >;
}
export const editionIn = ({ readings }: Pick<ImportedView, "readings">): Edition | null =>
  valueIn(asked(readings.edition))?.given ?? null;
export const caseIn = ({ readings }: Pick<ImportedView, "readings">): Case | null => valueIn(asked(readings.case));
/** The findings on the page shown, `null` while they aren't known. */
export const findingsIn = (view: ImportedView): readonly ImportedFinding[] | null =>
  valueIn(partOf(view, "findings"))?.items ?? null;

/** Every gap that was read, and whether these are all. */
export function gapsIn(view: ImportedView): { readonly all: readonly Gap[]; readonly isWhole: boolean } {
  const from = (read: Reading<Gaps>): readonly [readonly Gap[], boolean] => {
    if (read.is !== "read") return [[], false];
    const { given, each: rest } = read.value;
    if (given.next === null) return [given.items, true];
    const [more, isWhole] = from(rest[0] ?? { is: "unreached" });
    return [[...given.items, ...more], isWhole];
  };
  const [all, isWhole] = from(partOf(view, "gaps"));
  return { all, isWhole };
}

export const atOf = ({ imported, edition }: { readonly imported: string; readonly edition: number }): At => ({
  imported,
  edition,
});
/** The projects the reader works in. */
export const workedIn = ({ readings }: Pick<ImportedView, "readings">) =>
  (valueIn(readings.own) ?? []).filter(({ position }) => position === "joined" || position === "owner");

// ---- what things are called ----

/** A team by the name its case was published under, always with its short name, since nobody signed the first. */
// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
export const teamNamed = ({ team, displayName }: Pick<Case, "team" | "displayName">): View =>
  called(displayName === null ? String(team) : `${displayName} (${team})`);
export const editionSaid = (edition: number): View => said({ key: "screen.published.edition", values: { edition } });
export const editionWay = (imported: string, edition: number): View =>
  way(importedAt(imported, edition), { key: "screen.published.edition", values: { edition } } as Phrase);

type Gone = Exclude<Words, string>;
/** That words were removed for good: by whom, when, and on what ground. */
// canon:tnxf4b — The removal of cited material is never silent
export const goneSaid = ({ expungedBy, at, ground }: Gone): View =>
  layout("stack", expunged, layout("small", line(said(codeWord("store", ground)), byAndWhen(expungedBy, at))));
export const wordsSaid = (words: Words): View => (typeof words === "string" ? written(words) : goneSaid(words));

const which = (editions: number | { readonly through: number }): View =>
  typeof editions === "number"
    ? editionSaid(editions)
    : said({ key: "screen.docket-public.every-edition", values: { edition: editions.through } });
/** What a publisher did, with what shows it. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export function moveSaid(move: PublisherMove): View {
  const entry = move.entry === null ? null : said({ key: "screen.docket-public.entry", values: { n: move.entry } });
  return layout(
    "stack",
    layout(
      "small",
      line(
        said(codeWord("import-keeping", move.happened)),
        move.happened === "new_edition" ? editionSaid(move.edition) : which(move.editions),
        move.happened === "new_edition" ? said(codeWord("import-keeping", move.verifiedBy)) : null,
        entry,
      ),
    ),
    move.happened === "new_edition"
      ? move.whatChanged === null
        ? null
        : "expungedBy" in move.whatChanged
          ? goneSaid(move.whatChanged)
          : layout("stack", ...move.whatChanged.map(written))
      : wordsSaid(move.reason),
    move.happened === "new_edition" && move.takenBack !== null ? said("screen.project.rerun-newer-back") : null,
    // A key that isn't listed is said wherever what it signed is shown.
    layout("small", said(codeWord("import-keeping", move.key))),
  );
}

/** One of the team's own published cases. */
export const ownCase = (of: string, edition: number): View =>
  way(publicCase(of, edition), { key: "screen.published.edition-of", values: { edition, case: of } } as Phrase);
