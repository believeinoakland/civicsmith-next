// What these screens share: their addresses, what a document is called and why it has its grade, places in a document,
// and the pages of a list.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { GradeNote, HeldFrom } from "@civicsmith/intake-capture";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { UnitShown } from "@civicsmith/intake-text";
import {
  type Address,
  type Ask,
  called,
  each,
  grade,
  identifier,
  type Liking,
  layout,
  link,
  list,
  look,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type RemovedFrom,
  removedSaid,
  said,
  screenAddress,
  taken,
  thing,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";

/** The address parts of each screen. */
export const AT = {
  document: ["app", "document", ":subject", ":within"],
  contradiction: ["app", "contradiction", ":subject", ":within"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** The page of `ui/action` that lists the litigation holds a member may see (its contract states it). */
export const HOLDS = "/app/litigation-hold";

/** The addresses of `ui/intake`'s screens that a document leads to (its contract states them). */
export const INTAKE = {
  file: ["app", "file", ":subject", ":within"],
  archive: ["app", "archive", ":subject"],
  held: ["app", "held", ":subject"],
  watched: ["app", "watched", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;
/** The addresses of `ui/find`'s screens that a document leads to (its contract states them). */
export const FIND = {
  findIn: ["app", "find-in", ":subject", ":within"],
  explore: ["app", "explore", ":subject"],
  registers: ["app", "registers", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** Where an act of an office is set beside the rules it was under, from what a question found (`ui/matter`). */
export const matterFrom = (question: string): string =>
  screenAddress(["app", "matter", ":subject", ":within"], { subject: "new", within: question });

/** The way to another file held with a document, by its digest: a part of a page, or a redacted copy not yet approved.
 *  Its page shows it as far as it may be seen. */
export const fileWith = (document: string, digest: string, words: Phrase): View =>
  link(screenAddress(INTAKE.file, { subject: document, within: digest }), said(words));

/** Whether an id that an address carries is a project's (`PROJ` of `kernel/authority`). */
export const isProject = (id: string): boolean => id.startsWith("PROJ-");

/** An instant or a name that stands inside what another package answers as plain data (`AsData`), whose type then says
 *  every part of a text and no longer that it is one. */
export const asText = (given: { readonly charAt: unknown }): string => given as unknown as string;

/** That something read in a letter was removed, beside what may lack it; on that letter's own page, without a link. */
export const wentFrom = (
  {
    address: { subject },
    liking,
  }: { readonly address: Pick<Address, "subject">; readonly liking: Pick<Liking, "language"> },
  removed: readonly RemovedFrom[],
): View | null =>
  removedSaid(
    removed,
    (letter) => (letter === subject ? null : screenAddress(AT.document, { subject: letter })),
    liking.language,
  );

export const space = called(" ");
/** Several said one after another, a separator between each two. */
export const joined = (all: readonly View[], by = ", "): View =>
  together(...all.flatMap((one, at) => (at === 0 ? [one] : [called(by), one])));
/** Sentences one after another. */
export const sentences = (...all: readonly (View | null)[]): View =>
  joined(
    all.filter((one) => one !== null),
    " ",
  );
/** Small facts of one line, as a row's `beneath` sets them apart. */
export const line = (...all: readonly (View | null)[]): View =>
  joined(
    all.filter((one) => one !== null),
    " · ",
  );

/** The value of a choice among things that have no id of their own, made of what tells each from the others. A place in
 *  the list would name another thing once the list is read again, and the choice would pass to it unseen. */
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
export const valueOf = (...made: readonly unknown[]): string => JSON.stringify(made);
/** Each of several once, by its value. */
export const onceEach = <T>(all: readonly T[], value: (one: T) => string): readonly T[] => [
  ...new Map(all.map((one) => [value(one), one])).values(),
];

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

// ---- a project ----

/** Where the member stands in each project that something names: it gives the name of one they see, and refuses any other
 *  as though there were none. */
export type Standings = readonly (Reading<Answer<"projectStanding">> | undefined)[];
export type WithProjects<T> = T & { readonly standings: Standings };
export const standingOf = (project: string) => look(OPS.projectStanding, { project });
/** Asks the same, and with it where the member stands in every project that the answer names by its id. */
export const withProjects = <T>(ask: Ask<T>, named: (answer: T) => readonly (string | null)[]): Ask<WithProjects<T>> =>
  taken(
    each(ask, (answer) => [...new Set(named(answer))].filter((one) => one !== null).map(standingOf)),
    ({ given, each: standings }) => ({ ...given, standings }),
  );
/** A project by its name, which leads to its page. One whose name the member isn't given is told by `words` alone, so that
 *  nothing says whether there is one they may not see. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function projectNamed(id: string, standings: Standings, words: Phrase = "screen.held.a-project"): View {
  const held = standings.find((one) => one?.is === "read" && String(one.value.project) === id);
  if (held?.is !== "read") return said(words);
  const name = called(held.value.name);
  return thing({ kind: "project", id, name, card: [name, said("screen.add.project-card")] });
}

// ---- a document ----

type Naming = Pick<HeldDocument, "name" | "address" | "uncaptured">;
/** What a document is called, as text: the name it came with, else its address, else how a source not captured is
 *  described; empty where it has none of these. */
export const namedAs = ({ name, address, uncaptured }: Naming): string => name?.trim() || address || uncaptured || "";
/** A document by its name, which leads to its page. */
export const documentNamed = (held: HeldDocument): View => {
  const name = namedAs(held);
  const shown = name === "" ? said("screen.intake.no-name") : called(name);
  return thing({
    kind: "document",
    id: held.document,
    name: shown,
    card: [shown, ...(held.address === null ? [] : [identifier(held.address)]), said("screen.intake.document-card")],
  });
};
/** A document of which only the id is known here. */
export const documentAt = (document: string, words: Phrase = "screen.intake.open-it"): View =>
  thing({ kind: "document", id: document, name: said(words), card: [said("screen.intake.document-card")] });

/** A document by its name where it was read among those given, else by the way to it alone. */
export const documentAmong = (id: string, read: readonly Reading<HeldDocument>[]): View => {
  const held = read.find((one) => one.is === "read" && one.value.document === id);
  return held?.is === "read" ? documentNamed(held.value) : documentAt(id);
};

/** Whether an act on each of several was done of every one. What was refused of one is told beside the act that did it, so
 *  the act stays where it was pressed until then. */
// canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
export const allDone = (each: readonly { readonly outcome: { readonly ok: boolean } }[]): boolean =>
  each.every(({ outcome }) => outcome.ok);

/** Whether a copy can be vouched for at all, by its letter (`GradeTooLow` of `intake/review`). */
export const mayBeVouchedFor = ({ grade: { letter } }: Pick<HeldDocument, "grade">): boolean => letter === "B";

const KIBIBYTE = 1_024;
/** What states something, by its id: a document, a question or a project by the way to it, anything else by its id. */
export function statedBy(id: string, words: Phrase, standings: Standings): View {
  if (id.startsWith("INFO-")) return documentAt(id, words);
  if (id.startsWith("INQ-"))
    return thing({
      kind: "question",
      id,
      name: said("screen.document.a-question"),
      card: [said("screen.document.question-card")],
    });
  return isProject(id) ? projectNamed(id, standings) : identifier(id);
}

/** A size as people read one. */
export function sizeOf(bytes: number): View {
  if (bytes < KIBIBYTE) return said({ key: "screen.intake.size-small", values: { size: bytes } });
  const [size, key] =
    bytes < KIBIBYTE ** 2
      ? ([bytes / KIBIBYTE, "screen.intake.size-kb"] as const)
      : bytes < KIBIBYTE ** 3
        ? ([bytes / KIBIBYTE ** 2, "screen.intake.size-mb"] as const)
        : ([bytes / KIBIBYTE ** 3, "screen.intake.size-gb"] as const);
  return said({ key, values: { size: size < 10 ? Math.round(size * 10) / 10 : Math.round(size) } });
}

/** Why a capture has its grade, a sentence for each thing it rests on. */
// canon:a91wgz — Document
export const whyGrade = (note: GradeNote): readonly View[] => [
  together(said("screen.intake.grade-is"), space, said(codeWord("capture", note.rests)), called(".")),
  ...(note.by === null ? [] : [said({ key: "screen.intake.grade-by", values: { member: note.by } })]),
  ...(note.unprotected ? [said("screen.intake.grade-unprotected")] : []),
  ...(note.lowered ? [said("screen.intake.grade-lowered")] : []),
  said(note.coAttested ? "screen.intake.attested" : "screen.intake.not-attested"),
  ...(note.owed.length === 0
    ? []
    : [
        together(
          said("screen.intake.grade-owed"),
          space,
          joined(note.owed.map((one) => said(codeWord("capture", one)))),
          called("."),
        ),
      ]),
  said(codeWord("capture", note.gap)),
];
/** A capture's grade, and why it is that one. */
export const gradeOf = (note: GradeNote): View =>
  grade({ scale: "capture", letter: note.letter, because: whyGrade(note).map((one) => paragraph(one)) });

/** Why a document or a file is out of use now. */
export const heldWhy = (why: HeldFrom): View => {
  const word =
    foreignCodeWord("@civicsmith/intake-file-safety" as never, why) ??
    foreignCodeWord("@civicsmith/kernel-record" as never, why);
  return word === null ? undetermined(said("screen.document.held-unworded")) : said(word);
};

/** What a redacted copy leaves out that nobody marked, said wherever the copy is, or its reader would think it whole. */
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export const alsoLeftOut = (leftOut: NonNullable<HeldDocument["redacted"]>["leftOut"]): View | null =>
  leftOut.length === 0
    ? null
    : together(
        layout("small", said("screen.document.copy-left-out")),
        list(leftOut.map((one) => said(codeWord("redaction", one)))),
      );

/** The kinds of unit that need no word of what they are: the running text itself. */
export const RUNNING: ReadonlySet<UnitShown["kind"]> = new Set([
  "body",
  "heading",
  "table-row",
  "table-cell",
  "sheet-rows",
]);

// ---- a place in a document ----

/** The place that is all of a document. */
export const WHOLE_DOCUMENT = { kind: "document", ref: "the document" } as const;
/** A place as the ops answer one: its kind, how a person reads it, its page where it has one, counted from zero, and the
 *  rectangle that it is of that page; and of cells their sheet, and which they are. */
export type Placed = {
  readonly kind: string;
  readonly ref: string;
  readonly page?: number;
  readonly rect?: readonly number[];
  readonly sheet?: string;
  readonly cell?: string;
  readonly range?: string;
};
/** The page a place stands on, from zero, or `null` where its document has none. */
export const pageOf = (place: Placed): number | null => place.page ?? null;
/** What the reader of a file of one table, as a CSV file is, calls its sheet, which the file itself has no name for. */
const NO_SHEET = "csv";
/** A place as it is said: a page by its number, or a part of it, cells of a file of one table by theirs, and any other as
 *  its reader names it. */
export const placeOf = (place: Placed): View => {
  const page = pageOf(place);
  if (place.kind === "document") return said("screen.document.whole");
  if (place.sheet === NO_SHEET && place.range !== undefined)
    return said({ key: "screen.document.cells", values: { cells: place.range } });
  if (place.sheet === NO_SHEET && place.cell !== undefined)
    return said({ key: "screen.document.cell", values: { cell: place.cell } });
  if (page === null) return called(place.ref);
  const isPart = place.kind === "pdf-page" && place.rect !== undefined;
  return said({ key: isPart ? "screen.document.part-of-page" : "screen.document.page", values: { page: page + 1 } });
};
