// What these screens share: their addresses, what each thing the record holds is called, places in a document, and the
// pages of a list.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  called,
  field,
  gap,
  grade,
  identifier,
  type Liking,
  layout,
  link,
  type Missing,
  origin,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type RemovedFrom,
  removedSaid,
  said,
  screenAddress,
  tag,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";

/** The address parts of each screen. */
export const AT = {
  find: ["app", "find", ":subject"],
  findIn: ["app", "find-in", ":subject", ":within"],
  ask: ["app", "ask", ":subject"],
  explore: ["app", "explore", ":subject"],
  registers: ["app", "registers", ":subject", ":within"],
} as const satisfies Readonly<Record<string, readonly string[]>>;
/** The address of `ui/intake`'s screen that brings material in (its contract states it). */
export const ADD = "/app/add";
/** The address of `ui/intake`'s screen of leads (its contract states it). */
export const LEADS = "/app/leads";
/** The address of `ui/subjects`' Money trail of somebody or something (its contract states it). */
export const moneyAt = (entity: string): string => `/app/money/${encodeURIComponent(entity)}`;

/** One of these addresses with words to begin with, which stand after the `#`: a server is never told them, and the
 *  browser's history keeps none. */
// canon:crnvxr — Find
export const withWords = (address: string, words: string): string => `${address}#${encodeURIComponent(words)}`;

/** Whether an id is a project's, a document's or a question's. */
export const isProject = (id: string): boolean => id.startsWith("PROJ-");
export const isDocument = (id: string): boolean => id.startsWith("INFO-");
export const isQuestion = (id: string): boolean => id.startsWith("INQ-");

/** What another package answers as plain data (`AsData`), whose type then says every part of a text and no longer that
 *  it is one. */
export const asText = (given: { readonly charAt: unknown }): string => given as unknown as string;

/** What is asked only at times, as it stands: still awaited where it was asked just now. */
export const asked = <T>(reading: Reading<T> | undefined): Reading<T> => reading ?? { is: "waiting" };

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
/** What a member typed, `null` where that is nothing. */
export const orNull = (typed: string): string | null => typed.trim() || null;

/** The value of a choice that has no id of its own, made of what tells it from the others. */
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
export const valueOf = (...made: readonly unknown[]): string => JSON.stringify(made);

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

// ---- a document ----

export type Told = Answer<"search">["documents"][number];
/** What is told of the data of a document in a list. */
export type DataTold = Told["data"];
/** What a document is called: the name it came with, else its address, else how a source not captured is described. */
export const namedAs = ({ name, address, uncaptured }: Pick<Told, "name" | "address" | "uncaptured">): string =>
  name?.trim() || address || uncaptured || "";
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
export const documentAt = (document: string, words: Phrase = "screen.document.a-document"): View =>
  thing({ kind: "document", id: document, name: said(words), card: [said("screen.intake.document-card")] });
/** A document among those an answer told of, or as one of which only the id is known. */
export const documentOf = (documents: readonly Told[], id: string): View => {
  const held = documents.find(({ document }) => document === id);
  return held === undefined ? documentAt(id) : documentNamed(held);
};

/** A document among those that were asked for by their ids, by its name once it is read. */
export const documentAmong = (each: readonly Reading<HeldDocument>[], id: string): View => {
  const held = each.flatMap((one) => (one.is === "read" ? [one.value] : [])).find(({ document }) => document === id);
  return held === undefined ? documentAt(id) : documentNamed(held);
};

/** A capture's grade, and why it is that one. */
// canon:q3x3jw — A grade says how easily someone else could check the thing, never whether it is true
export const gradeOf = ({ letter, rests, gap: lacks }: Told["grade"]): View =>
  grade({
    scale: "capture",
    letter,
    because: [
      paragraph(said("screen.intake.grade-is"), space, said(codeWord("capture", rests)), called(".")),
      paragraph(said(codeWord("capture", lacks))),
    ],
  });

/** What has to be known of a document wherever its words or its name are shown: that it is out of use, and why; that
 *  only part of its text could be read; and that its file was held back once and released. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export function standsSo(held: Told): readonly View[] {
  const why =
    held.heldFrom === null
      ? null
      : (foreignCodeWord("@civicsmith/intake-file-safety" as never, held.heldFrom) ??
        foreignCodeWord("@civicsmith/kernel-record" as never, held.heldFrom));
  return [
    ...(held.heldFrom === null
      ? []
      : [
          tag("screen.find.out-of-use", { as: "attention" }),
          why === null ? undetermined(said("screen.document.held-unworded")) : said(why),
        ]),
    ...(held.text.text === "read" && held.text.complete === "partial" ? [said("screen.find.read-in-part")] : []),
    ...(held.releases.length === 0 ? [] : [said("screen.find.was-released")]),
    settledSo(held.data),
  ].filter((one) => one !== null);
}

/** The most characters shown of the words by which a document says how settled its figures are. */
const QUOTED = 90;
/** The words of a source by which something is said of it, as a quotation. */
export const inItsWords = (words: string | null): View => {
  if (words === null) return called("");
  const plain = words.replace(/\s+/g, " ").trim();
  return called(`“${plain.length > QUOTED ? `${plain.slice(0, QUOTED)}…` : plain}”`);
};
/** How settled a document says its figures are, or that nobody has said yet; nothing of one that is out of use, which is
 *  said of it already. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:8ghvb1 — Undetermined is a first-class answer
export function settledSo({ standing }: DataTold): View | null {
  if (standing === null) return null;
  return together(
    said("screen.find.settled"),
    space,
    typeof standing === "string"
      ? undetermined(said(codeWord("interpretation", standing)))
      : together(said(codeWord("calc.standing", standing.is)), space, inItsWords(standing.quote)),
  );
}

/** What is said of a document whose figures the team holds in a later or more final state: which document has them so,
 *  by its name where the list has it too (`nameOf`), and why this one was brought in, or that nobody has said yet. A
 *  reason that was given is said to whoever reads the document. Where a later state can't be told, that is said, but not
 *  of one whose figures nobody has read, which `settledSo` says. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:8ghvb1 — Undetermined is a first-class answer
export function besideLater({ standing, brought }: DataTold, nameOf: (id: string) => View | null): View | null {
  const { why, reasons, later: told } = brought;
  const later = [...new Map((told ?? []).map((one) => [one.document, one])).values()];
  const here = later.flatMap(({ document }) => nameOf(document) ?? []);
  const [first] = later;
  const [given] = reasons;
  const link =
    first === undefined
      ? told === null && standing !== "not_read"
        ? undetermined(said("screen.find.later-untold"))
        : null
      : here.length > 0
        ? together(said("screen.find.earlier-of"), space, joined(here))
        : sentences(
            said("screen.document.brought-later"),
            together(said(codeWord("calc.standing", first.standing)), space, inItsWords(first.words)),
            documentAt(first.document, "screen.find.later-open"),
          );
  const others = later.length - Math.max(here.length, 1);
  const reason =
    given !== undefined
      ? together(said({ key: "screen.find.brought-by", values: { member: given.by } }), space, written(given.reason))
      : first === undefined || why === "none_needed"
        ? null
        : said(codeWord("review.why-brought-in", why));
  return link === null && reason === null
    ? null
    : layout(
        "small",
        line(link, others > 0 ? said({ key: "screen.find.later-more", values: { count: others } }) : null, reason),
      );
}
/** The same of a document that an answer tells of, beside the others it tells of. */
export const besideTold = ({ data }: Told, documents: readonly Told[]): View | null =>
  besideLater(data, (id) => (documents.some(({ document }) => document === id) ? documentOf(documents, id) : null));

// ---- a place in a document ----

/** A place as the ops answer one: its kind, how a person reads it, its page where it has one, counted from zero, and of
 *  cells their sheet and which they are. */
export type Placed = {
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
export function placeOf({ kind, ref, page, sheet, cell, range }: Placed): View {
  if (kind === "document") return said("screen.document.whole");
  if (sheet === NO_SHEET && range !== undefined)
    return said({ key: "screen.document.cells", values: { cells: range } });
  if (sheet === NO_SHEET && cell !== undefined) return said({ key: "screen.document.cell", values: { cell } });
  return page === undefined ? called(ref) : said({ key: "screen.document.page", values: { page: page + 1 } });
}

/** What is said of words that are not simply the document's own text: that they stand beside it, that the file hides
 *  them, and that a machine read them. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
export const saidOver = (words: {
  readonly says: "document" | "envelope";
  readonly hidden: boolean;
  readonly machineRead: boolean;
}): readonly View[] => [
  ...(words.says === "envelope" ? [said("screen.document.beside-the-text")] : []),
  ...(words.hidden ? [said("screen.document.hidden")] : []),
  ...(words.machineRead ? [origin({ by: "machine", facts: said("screen.document.machine-read") })] : []),
];

// ---- what else the record holds ----

/** The kinds the record keeps that these screens name, each as it is called, and the kind by which a screen opens it. */
const KINDS: Readonly<Record<string, readonly [name: Phrase, opens: string]>> = {
  document: ["screen.find.kind-document", "document"],
  subject: ["screen.find.kind-subject", "entity"],
  inquiry: ["screen.find.kind-question", "question"],
  observation: ["screen.find.kind-observation", "observation"],
  action: ["screen.find.kind-action", "action"],
  plan: ["screen.find.kind-plan", "plan"],
  follow: ["screen.find.kind-follow", "follow"],
  determination: ["screen.find.kind-determination", "determination"],
};
/** What a kind of thing is called. */
export const kindNamed = (kind: string): Phrase => KINDS[kind]?.[0] ?? "screen.find.kind-other";
/** The kinds a member may choose among in a list of what is held, of those that this copy holds at all. A watched address
 *  is none: it is told to no search and no list but its own page's. */
export const kindsAmong = (held: readonly string[]): readonly string[] =>
  Object.keys(KINDS).filter((kind) => kind !== "observation" && (kind === "subject" || held.includes(kind)));

/** The kind by which a member's own mark and the team's flags name a thing, `null` where none can be set on it. A kind
 *  that `slice/watches` doesn't read itself is markable only once its owner has registered it there
 *  (`registerMarkable`), and until then every mark on one is refused; so a kind joins these when it is registered, as
 *  those of questions, actions and plans are. */
// canon:crnvxr — Find
export const markedKind = (kind: string): string | null =>
  ["document", "subject", "follow", "inquiry", "action", "plan"].includes(kind) ? (KINDS[kind]?.[1] ?? null) : null;

/** What is said in place of a name of something listed that has none: a document's address, or the first words of what
 *  somebody wrote. */
type Nameless = {
  readonly address?: string;
  readonly begins?: { readonly text: string; readonly machineWritten: boolean };
};
/** Something listed, by its name, else by what tells it from others. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const listedNamed = ({
  kind,
  id,
  name,
  address,
  begins,
}: Nameless & Record<"kind" | "id", string> & { readonly name: string | null }): View => {
  if (name !== null && name.trim() !== "") return itemNamed(kind, id, name);
  if (address !== undefined) return itemNamed(kind, id, address);
  if (begins === undefined) return itemNamed(kind, id, null);
  const shown = itemNamed(kind, id, inShort(begins.text));
  return begins.machineWritten ? together(shown, space, origin({ by: "machine" })) : shown;
};
/** The most characters of what stands in a name's place. */
const NAME_MOST = 90;
export const inShort = (text: string): string => {
  const plain = text.replace(/\s+/g, " ").trim();
  return plain.length > NAME_MOST ? `${plain.slice(0, NAME_MOST)}…` : plain;
};

/** Something held, by its name. */
export const itemNamed = (kind: string, id: string, name: string | null): View => {
  const shown = name === null || name.trim() === "" ? said("screen.find.no-title") : called(name);
  return thing({ kind: KINDS[kind]?.[1] ?? kind, id, name: shown, card: [shown, said(kindNamed(kind))] });
};

const OWNERS: Readonly<Record<string, string>> = {
  document: "@civicsmith/intake-capture",
  inquiry: "@civicsmith/slice-inquiry",
  action: "@civicsmith/slice-action",
  plan: "@civicsmith/slice-plans",
  follow: "@civicsmith/slice-following",
};
/** Where a thing stands, in its owner's words. */
export function stateOf(kind: string, state: string): View {
  const word =
    foreignCodeWord((OWNERS[kind] ?? OWNERS.document) as never, state) ??
    foreignCodeWord("@civicsmith/kernel-record" as never, state);
  return word === null ? called(state.replaceAll("_", " ")) : tag(word);
}

/** What a part of the record is called, as a search looks in it. */
const LANES: Readonly<Record<string, readonly [name: Phrase, looks: Phrase]>> = {
  documents: ["screen.find.lane-documents", "screen.find.lane-documents-looks"],
  passages: ["screen.find.lane-passages", "screen.find.lane-passages-looks"],
  team: ["screen.find.lane-team", "screen.find.lane-team-looks"],
  content: ["screen.find.lane-content", "screen.find.lane-content-looks"],
  subjects: ["screen.find.lane-subjects", "screen.find.lane-subjects-looks"],
  money: ["screen.find.lane-money", "screen.find.lane-records-looks"],
  time: ["screen.find.lane-time", "screen.find.lane-records-looks"],
  organisations: ["screen.find.lane-organisations", "screen.find.lane-records-looks"],
  people: ["screen.find.lane-people", "screen.find.lane-records-looks"],
  norms: ["screen.find.lane-norms", "screen.find.lane-records-looks"],
  contracts: ["screen.find.lane-contracts", "screen.find.lane-records-looks"],
  obligations: ["screen.find.lane-obligations", "screen.find.lane-records-looks"],
  judgments: ["screen.find.lane-judgments", "screen.find.lane-records-looks"],
  ties: ["screen.find.lane-ties", "screen.find.lane-records-looks"],
  analysis: ["screen.find.lane-calculations", "screen.find.lane-records-looks"],
  calendar: ["screen.find.lane-calendar", "screen.find.lane-records-looks"],
  understanding: ["screen.find.lane-hypotheses", "screen.find.lane-records-looks"],
  question_reading: ["screen.find.lane-questions", "screen.find.lane-questions-looks"],
};
export const laneNamed = (lane: string): Phrase => LANES[lane]?.[0] ?? "screen.find.lane-other";
export const laneLooks = (lane: string): Phrase => LANES[lane]?.[1] ?? "screen.find.lane-records-looks";

/** A value that a record of a part shows: in its owner's words where it is one of their codes, else as it is held. */
export const valueShown = (lane: string, value: string | number | boolean): View => {
  const word =
    typeof value === "string"
      ? (foreignCodeWord(`@civicsmith/substrate-${lane}` as never, value) ??
        foreignCodeWord(`@civicsmith/slice-${lane.replaceAll("_", "-")}` as never, value))
      : null;
  return word === null ? called(String(value)) : said(word);
};

/** That nobody has looked, as a named term. */
// canon:crnvxr — Find
export const nobodyLooked = gap("nobody");

/** Ways on from one thing found, in a line that opens. */
export const waysFrom = (...ways: readonly (readonly [address: string, icon: "search" | "subject", words: Phrase])[]) =>
  layout("links", ...ways.map(([address, icon, words]) => link(address, withIcon(icon, said(words)))));
/** The address by which connections are followed from a thing. */
export const exploring = (id: string): string => screenAddress(AT.explore, { subject: id });

// ---- citing something in a question ----

type Questions = Answer<"questions">;
/** The question something is cited in, or recorded for. Where there are more than are listed, that is said beside any
 *  other help; and where none is open, that. */
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
export const questionField = (name: string, label: Phrase, { items, next }: Questions, help?: Phrase): View =>
  items.length === 0
    ? layout("small", said("screen.document.no-open-questions"))
    : field({
        name,
        label,
        help: [
          ...(help === undefined ? [] : [help]),
          ...(next !== null ? (["screen.document.cite-in-latest"] as const) : []),
          ...(help === undefined && next === null ? (["screen.document.cite-in-help"] as const) : []),
        ],
        takes: { one: items.map(({ question, words }) => ({ value: question, words: called(words) })) },
        choices: "menu",
      });
/** How it bears on the question, which is the member's to say. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const roleField = (name: string): View =>
  field({
    name,
    label: "screen.document.cite-role",
    takes: {
      one: (["supports", "cuts_against"] as const).map((role) => ({
        value: role,
        words: said(codeWord("basis", role)),
      })),
    },
    choices: "plain",
  });
type Rests = { readonly document: string; readonly place: Placed | null };
/** What citing takes: what is cited, in the question and the role chosen; or what of them is missing. */
export function cited(rests: Rests, question: string | null, role: string | null) {
  const missing = (what: Phrase): Missing => ({ missing: what });
  if (question === null) return missing("screen.document.cite-in-needed");
  if (role !== "supports" && role !== "cuts_against") return missing("screen.document.cite-role-needed");
  return {
    question,
    rests,
    role: role as "supports" | "cuts_against",
    stated: { capture: null, connection: null },
    hunch: false,
    note: null,
    drafted: null,
    limited: false,
  };
}
