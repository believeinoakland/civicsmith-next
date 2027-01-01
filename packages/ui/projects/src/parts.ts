// What these screens share: their addresses, what a project, a question and a document are called, words a member wrote,
// the notice of what a court can reach, and the pages of a list.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { Written } from "@civicsmith/slice-project-stances";
import {
  called,
  expunged,
  field,
  gap,
  identifier,
  type Liking,
  layout,
  loading,
  moment,
  type Phrase,
  press,
  type Reading,
  removedSaid,
  type SendStep,
  said,
  screenAddress,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";

/** The address parts of each screen. */
export const AT = {
  projects: ["app", "projects"],
  themes: ["app", "themes", ":subject"],
  project: ["app", "project", ":subject"],
  dashboard: ["app", "project-dashboard", ":subject"],
  objective: ["app", "objective", ":subject"],
  aside: ["app", "project-aside", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;
/** The address of `ui/find`'s screen that searches the record (its contract states it). */
export const FIND = "/app/find";
/** The address of `ui/subjects`' screen where a calculation begins, and what is proposed in analysis stands (its contract
 *  states it). */
export const CALCULATION = "/app/calculation";
/** The address of `ui/matter`'s screen where an act is set beside rules; the project it is for comes after it (its
 *  contract states it). */
export const NEW_MATTER = "/app/matter/new";
/** The address of `ui/subjects`' screen that lists the rules held and those proposed for no project; and its address parts
 *  of the list with what was proposed for one, and of an office's power (its contract states them). */
export const STANDARD = "/app/standard";
export const STANDARD_OF = ["app", "standard", ":subject"] as const;
export const POWER = ["app", "power", ":subject"] as const;
/** The address parts of `ui/ai`'s screen of a project's AI (its contract states it). */
export const PROJECT_AI = ["app", "project-ai", ":subject"] as const;

/** What is asked only at times, as it stands: still awaited where it was asked just now. */
export const asked = <T>(reading: Reading<T> | undefined): Reading<Exclude<T, undefined>> =>
  (reading ?? { is: "waiting" }) as Reading<Exclude<T, undefined>>;

export const space = called(" ");
/** Several said one after another, a separator between each two. */
export const joined = (all: readonly (View | null)[], by = ", "): View => {
  const shown = all.filter((one) => one !== null);
  return together(...shown.flatMap((one, at) => (at === 0 ? [one] : [called(by), one])));
};
/** Small facts of one line. */
export const line = (...all: readonly (View | null)[]): View => joined(all, " · ");
/** Sentences one after another. */
export const sentences = (...all: readonly (View | null)[]): View => joined(all, " ");
/** By whom something was done, where that is told, and when. */
export const byAndWhen = ({ by, at }: { readonly by: string | null; readonly at: string }): View =>
  line(by === null ? null : said({ key: "screen.project.by", values: { member: by } }), moment(at));
/** What a member typed, `null` where that is nothing. */
export const orNull = (typed: string): string | null => typed.trim() || null;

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

/** How many questions are a project's, of those the reader may see, wherever they stand; one it left is none of its
 *  own. */
export const questionsIn = ({ open, concluded, deferred, dismissed }: Answer<"readProject">["questions"]): number =>
  open + concluded + deferred + dismissed;

/** That a list holds nothing, said only where nothing of it is withheld: else what stands beneath says that alone. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const noneOf = (words: Phrase, withheld: boolean): View | null =>
  withheld ? null : layout("note", said(words));

// ---- a day within a sentence ----

const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** The values of an item's sentence, a day among them written out as the member's language writes one: the packages give
 *  each as `YYYY-MM-DD`, and a sentence takes no more than text. */
// canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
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

// ---- what things are called ----

/** A project by its name, which leads to its page. */
export const projectNamed = (id: string, name: string): View =>
  thing({ kind: "project", id, name: called(name), card: [called(name), said("screen.projects.card")] });
/** A theme by its name, which leads to its page, with its test on its card. */
export const themeNamed = ({ id, name, test }: Answer<"themes">["items"][number]): View =>
  thing({
    kind: "theme",
    id,
    name: called(name),
    card: [called(name), together(said("screen.themes.belongs"), space, written(test)), said("screen.themes.never")],
  });

/** Somebody or something of the registry, by its label among those asked for. */
export const subjectAmong = (labels: Answer<"labelsOf">, id: string): View => {
  const label = labels.find((one) => one.id === id)?.label ?? null;
  const name = label === null ? said("screen.project.somebody") : called(label);
  return thing({ kind: "entity", id, name, card: [name, said("screen.find.kind-subject")] });
};
/** Words as an act takes them, a member's own. */
export const worded = (words: string) => ({ words, drafted: null });

/** A document among those asked for by their ids, by the name it came with, else its address, else how a source not
 *  captured is described; by what it is where nothing is known of it here. */
export const documentAmong = (each: readonly Reading<HeldDocument>[], id: string): View => {
  const held = each.flatMap((one) => (one.is === "read" ? [one.value] : [])).find(({ document }) => document === id);
  const name = held?.name?.trim() || held?.address || held?.uncaptured || "";
  const shown =
    held === undefined
      ? said("screen.document.a-document")
      : name === ""
        ? said("screen.intake.no-name")
        : called(name);
  return thing({
    kind: "document",
    id,
    name: shown,
    card: [
      ...(held === undefined ? [] : [shown]),
      ...(held?.address ? [identifier(held.address)] : []),
      said("screen.intake.document-card"),
    ],
  });
};
/** That something read in a letter was removed, beside what may lack it. */
export const wentFrom = (
  { liking }: { readonly liking: Pick<Liking, "language"> },
  removed: Parameters<typeof removedSaid>[0],
): View | null =>
  removedSaid(
    removed,
    (letter) => screenAddress(["app", "document", ":subject"], { subject: letter }),
    liking.language,
  );
/** Of what the work list says went, what no need of the condition says already where it stands on the same page: the list
 *  tells it of all of them together. */
export const untoldIn = (
  work: Reading<Pick<Answer<"readProject">, "progress">>,
  removed: Parameters<typeof removedSaid>[0],
): Parameters<typeof removedSaid>[0] => {
  const told = work.is === "read" ? work.value.progress.needs.flatMap((need) => need.removed) : [];
  return removed.filter((one) => !told.some(({ document, on }) => document === one.document && on >= one.on));
};
/** A place as the ops answer one: its kind, how a person reads it, its page where it has one, counted from zero, and of
 *  cells their sheet and which they are. */
type Placed = {
  readonly kind: string;
  readonly ref: string;
  readonly page?: number;
  readonly sheet?: string;
  readonly cell?: string;
  readonly range?: string;
};
/** What the reader of a file of one table, as a CSV file is, calls its sheet, which the file itself has no name for. */
const NO_SHEET = "csv";
/** A place as it is said: a page by its number, cells of a file of one table by theirs, any other as its reader names
 *  it. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export const placeOf = ({ kind, ref, page, sheet, cell, range }: Placed): View => {
  if (kind === "document") return said("screen.document.whole");
  if (sheet === NO_SHEET && range !== undefined)
    return said({ key: "screen.document.cells", values: { cells: range } });
  if (sheet === NO_SHEET && cell !== undefined) return said({ key: "screen.document.cell", values: { cell } });
  return page === undefined ? called(ref) : said({ key: "screen.document.page", values: { page: page + 1 } });
};

/** Words a member wrote in a project, or why they are not there. */
// canon:2fvj3r — Expunging
export const wordsOf = ({ words, gone }: Written): View =>
  gone === null
    ? written(words)
    : gone === "expunged"
      ? expunged
      : gone === "source"
        ? together(gap("withheld"), space, said(codeWord("project-stances", gone)))
        : said(codeWord("project-stances", gone));

/** The most characters of a comment or a reason beside an act of a project's life (`Remark` of `kernel/authority`). */
export const REMARK_MAX = 1_000;
/** What a member wrote beside such an act: `words` names it while it is held. */
// canon:2fvj3r — Expunging
export const remarkOf = (says: string | null, words: string | null): View | null =>
  says !== null ? written(says) : words === "expunged" ? expunged : null;
/** The reason given for removing an owner, on which a vote is open; `null` is one that was expunged. */
// canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
export const reasonGiven = (reason: string | null): View =>
  layout("small", said("screen.project.owner-why"), space, remarkOf(reason, "expunged"));

/** What is said of choices taken from readings, each with whether it is known to be of a part alone: in the place of the
 *  choices, where none is there and one of the readings hasn't come or can't be had, so that nobody is told that there
 *  is none; and beside them, where some may be missing. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function choicesOf(...all: readonly (readonly [Reading<unknown>, isPart: boolean])[]) {
  const isUnread = all.some(([{ is }]) => is === "refused" || is === "unreached");
  const isPart = all.some(([, is]) => is);
  const beside = isUnread
    ? layout("small", said("screen.project.choices-unread"))
    : isPart
      ? layout("small", said("screen.project.choices-part"))
      : null;
  return { beside, instead: all.some(([{ is }]) => is === "waiting") ? loading : beside };
}

/** Choosing one of some members, by handle. */
export const membersToChoose = (name: string, all: readonly { readonly member: string }[]): View =>
  field({
    name,
    label: "screen.project.member",
    takes: { one: all.map(({ member }) => ({ value: member, words: called(member) })) },
    choices: "menu",
  });

// ---- what a court can reach ----

const isUntold = (notice: Reading<Answer<"courtNotice">>, act: string): boolean =>
  notice.is === "read" && notice.value.tell === true && !notice.value.told.some(({ occasion }) => occasion === act);
/** The same words once above several acts, such as those of a list's rows, while the member did one of them never yet. */
export const courtBeforeAny = (notice: Reading<Answer<"courtNotice">>, ...acts: readonly string[]): View | null =>
  acts.some((act) => isUntold(notice, act)) ? layout("note", said("screen.setup.court-says")) : null;
/** That a court can reach what is not public, once, before a member's first act of a kind, where the team chose so: what
 *  stands beside the act, and what its press also does. `act` is the op's name. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export function courtBefore(notice: Reading<Answer<"courtNotice">>, act: string) {
  return {
    note: courtBeforeAny(notice, act),
    after: isUntold(notice, act)
      ? {
          next: async (_answer: unknown, _given: unknown, send: SendStep): Promise<void> => {
            await send(OPS.toldOfCourt, { occasion: act });
          },
        }
      : {},
  };
}
