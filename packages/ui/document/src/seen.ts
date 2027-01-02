// What the screen Document reads and remembers, for the files that draw its parts.

import type { ArchiveSaveChoice } from "@civicsmith/intake-fetch";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { Found } from "@civicsmith/ui-apart";
import {
  type Ask,
  type AskedMemory,
  type AskedRead,
  NOTHING_ASKED,
  type needs,
  type Phrase,
  type Reading,
  type ScreenView,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import type { Placed, Turned, WithProjects } from "./parts.ts";
import type { ApartReads, Finds } from "./picking.ts";

/** An answer, with the reading of what was asked of it in turn. */
export type With<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };

/** Readings, with what each entity is called that the figures they tell of are of. */
export type WithSubjects<T> = T & { readonly called: Reading<Answer<"labelsOf">> | undefined };

export type Text = Answer<"textOf">;
export type Words = Answer<"readText">;
export type Lines = Answer<"linesOf">;
export type Unread = Answer<"unreadOf">;
export type Versions = Answer<"heldAt">;
export type Version = Versions["items"][number];
export type Links = With<Answer<"linksOf">, HeldDocument>;
export type Link = Links["given"]["items"][number];
export type Pieces = With<Answer<"contentOfDocument">, Answer<"marksOn">>;
export type Resting = With<Answer<"restingOn">, Answer<"readQuestion">>;
export type Beside = Answer<"besideText">;
export type BesideKind = Beside["items"][number]["of"];

/** What the screen reads. What stands behind something the member has yet to ask for is asked once they do. */
export type Reads = {
  /** The work that members asked for about it. */
  readonly askedWork: AskedRead;
  /** The document, and, where it is of an address, every document held of that address. */
  readonly document: With<Answer<"heldDocument">, Versions>;
  /** The projects it is limited to that the member sees. */
  readonly limits: With<HeldDocument, Answer<"projectStanding">>;
  /** Of a document limited to projects: who holds it, and what each project that it is told to be limited to is called. */
  readonly confided: With<HeldDocument, WithProjects<Answer<"limitedDocuments">>>;
  /** Of a document limited to projects, for its holder alone: what an AI's own look through it came to. */
  readonly looked: With<HeldDocument, With<Answer<"limitedDocuments">, Answer<"limitedLook">>>;
  /** What its holder may share it with, once they ask to: the questions it may bear on, each with the projects that
   *  work on it; their own projects, and those anybody may learn of, page by page; and the members by what is typed, once they ask to hand it on. */
  readonly bearings: Answer<"limitedBearings">;
  readonly ownProjects: Answer<"ownProjects">;
  readonly listed: With<Answer<"directory">, Answer<"directory">>;
  readonly members: Answer<"membersByHandle">;
  /** Why it was brought in, with the documents that hold its data in a later or more final state. */
  readonly brought: With<Answer<"whyBroughtIn">, HeldDocument>;
  readonly text: Text;
  readonly words: Words;
  /** The same words, and with them, of a document with pages, where the lines of the page stand, and, of a page of many,
   *  the next of them. */
  readonly lines: With<Words, With<Lines, Lines>>;
  readonly unread: Unread;
  readonly resting: Resting;
  readonly pieces: Pieces;
  /** Those of the same passages at whose place more may stand than was read, with their words, which tell whether
   *  anything was. */
  readonly inPart: PiecesRead;
  readonly links: Links;
  readonly verdicts: Answer<"linkVerdicts">;
  readonly parts: Answer<"partsOf">;
  readonly arrivals: Answer<"sourcesOf">;
  /** Whether the team's record was ever put back from a copy, once the member says who gave it. */
  readonly sourceParts: Answer<"sourcePartStanding">;
  /** What was last said to show it genuine, whoever gave it. */
  readonly genuine: Answer<"shownGenuineStated">;
  readonly seen: Answer<"observationsOf">;
  readonly accounts: Answer<"captureAccounts">;
  /** The other copy set beside this one: its words at the same page, and what changed between the two. */
  readonly otherWords: Words;
  readonly change: Answer<"compareCaptures">;
  readonly pictures: Answer<"picturesOf">;
  readonly beside: Beside;
  readonly readings: Answer<"readingsOf">;
  readonly pages: Answer<"pagesOf">;
  /** What a member needs before they vouch for the copy. */
  readonly review: Answer<"reviewForRelease">;
  /** The open questions a passage may be cited in, once one is chosen. */
  readonly questions: Answer<"questions">;
  /** The marked passage the member opened, with its words. */
  readonly piece: PieceRead;
  readonly typings: Answer<"typingsOf">;
  readonly proposals: WithSubjects<Answer<"openReadingProposals">>;
  /** Those that members set aside. */
  readonly proposalsAside: WithSubjects<Answer<"openReadingProposals">>;
  /** What members stated of it under their own name. */
  readonly stated: WithSubjects<Answer<"statedReadings">>;
  /** What reading it again would take, and what having pages transcribed would. */
  readonly rereading: Answer<"rereadCost">;
  readonly transcribing: Answer<"transcriptionCost">;
  /** The accounts that may pay for the assistant's work, and what the AIs and those who receive what is sent are
   *  called. */
  readonly payers: Answer<"myAi">;
  readonly ais: Answer<"aiCatalog">;
  /** Each leg on it with the newer copies it was told of; and those a member asked for, of one leg. */
  readonly noticed: With<Answer<"restingOn">, Answer<"newerCopiesNoticed">>;
  readonly newer: Answer<"newerCopiesOf">;
  /** Whom its words name, with what each is called; and the documents that name one of them too. */
  readonly names: With<Answer<"resolutionsFor">, Answer<"labelsOf">>;
  /** The parts of it in which names were looked for, and what came of that. */
  readonly interpreted: Answer<"interpretedParts">;
  readonly naming: With<Answer<"documentsNaming">, HeldDocument>;
  /** The amounts of money read from its words, with what each is called. */
  readonly figures: With<Answer<"factsFromPassage">, Answer<"factLabelsOf">>;
  /** That something read of it went with a passage: of whom it names; and of the figures, the tables and the dates read
   *  from it. */
  readonly namesWent: Answer<"referencesRemoved">;
  readonly figuresWent: Answer<"datesRemoved">;
  readonly tablesWent: Answer<"datesRemoved">;
  readonly datesWent: Answer<"datesRemoved">;
  readonly asserted: With<Answer<"asserted">, HeldDocument>;
  readonly drawn: With<Answer<"connectionsOf">, HeldDocument>;
  readonly placed: With<Answer<"themesOf">, Answer<"readTheme">>;
  /** The matches with a posted copy that members recorded of it, on either side, those taken back too. */
  readonly matched: With<Answer<"matchesRecorded">, HeldDocument>;
  /** The systems that the team's places name, among which a member says where it came from. */
  readonly origins: Answer<"originsDeclared">;
  readonly redactions: Answer<"redactionsOf">;
  /** That it was removed for good, refused of one that is held and of one the member could never see. */
  readonly wentForGood: Answer<"removalTold">;
  /** The letters that hold words of it, as far as the member sees them, and what the action of each is called. */
  readonly letters: With<Answer<"lettersQuoting">, Answer<"readAction">>;
  /** Once a removal was refused for a hold: those that stand on each project it is limited to, as far as the member sees. */
  readonly holdsOn: With<HeldDocument, Answer<"litigationHolds">>;
  /** Who watches its address, as far as the member sees; and what each act on it needs of them. */
  readonly watches: WithProjects<Answer<"watches">>;
  /** The team's setting on asking a public archive to save what a watch brings in. */
  readonly saving: Answer<"archiveSaving">;
  readonly needs: ReturnType<typeof needs> extends Ask<infer Needs> ? Needs : never;
  readonly photo: Answer<"photoMarks">;
  /** What was looked for by name: documents, subjects or themes. */
  readonly found: Answer<"search">;
  readonly subjects: Found;
  /** What tells each subject chosen here from another of its name. */
  readonly [chosen: `apart:${string}`]: ApartReads[`apart:${string}`];
  readonly themes: Answer<"themes">;
  /** The marked passages of this document and of another, with their words, as two of them are set against each other. */
  readonly mine: PiecesRead;
  readonly theirs: PiecesRead;
};
export type PieceRead = Answer<"readContent">;
export type PiecesRead = With<Answer<"contentOfDocument">, PieceRead>;

/** What of a list is shown: the pages turned to. The passages of another document (`theirs`) are turned by its id, since a
 *  position in one says nothing in the next. */
export type ListName =
  | "unread"
  | "resting"
  | "pieces"
  | "typings"
  | "proposals"
  | "proposalsAside"
  | "stated"
  | "drawn"
  | "matched"
  | "links"
  | "parts"
  | "seen"
  | "holds"
  | "readings"
  | "pages"
  | "versions"
  | "mine"
  | `theirs-${string}`
  | "naming";

export type Memory = {
  readonly askedWork: AskedMemory;
  readonly view: "page" | "copies";
  /** The page the member went to, from zero; `null` until they have, and for a document without pages. */
  readonly page: number | null;
  /** How far the member read on, from the page they are at or from the start. */
  readonly on: Turned;
  /** The copy set beside this one, and when each of the two was served, by which the earlier is told. */
  readonly against: { readonly document: string; readonly earlier: boolean } | null;
  readonly turned: Partial<Readonly<Record<ListName, Turned>>>;
  /** What the file holds beside its text that the member asked to see. */
  readonly holds: BesideKind | "pictures" | null;
  /** How the text was read, which the member asked to see. */
  readonly how: "readings" | "pages" | null;
  /** The link the member is about to follow out of the record, and the one whose verdicts they asked for. */
  readonly leaving: number | null;
  readonly judged: number | null;
  /** The passage the member chose on the page, to be cited or marked. */
  readonly passage: Chosen | null;
  /** What is known of the lines of the page that the member means by it. */
  readonly lines: LinesMeant | null;
  /** The one row or part opened to be acted on: its kind, and which. */
  readonly open: Opened | null;
  readonly finds: Finds;
  /** What the member is about to do about who may see it; how many further pages of projects they turned to, each by the
   *  project it is read after; and what they typed of a member's handle. */
  readonly confiding: "limit" | "share" | "hand" | null;
  readonly listedOn: readonly string[];
  readonly handle: string | null;
  /** What of it is to be read again, and the pages and the account for having them transcribed: the cost of each is then
   *  shown. */
  readonly reread: "unread" | "pictures" | "whole" | null;
  readonly transcribe: { readonly pages: readonly number[]; readonly account: string } | null;
  /** How many of the names are shown; and how many times the member said here who one is, by which the fields for the
   *  next begin empty. */
  readonly names: number;
  readonly testified: number;
  /** The match the member is about to say is wrong, and whom it is a match to. */
  readonly wrong: { readonly match: string; readonly entity: string } | null;
  /** Whether the member is writing why it was brought in, where that is asked for; and how many times they said so here,
   *  by which the line for the next begins empty. */
  readonly reasoning: boolean;
  readonly reasoned: number;
  /** What the member says of the document's figures, as far as they have. */
  readonly stating: Stating;
  /** What is to be covered in a copy, as far as the member has said; how many times something was added to it, by which
   *  the fields for the next begin empty; and what was missing as they last pressed to add. */
  readonly covers: readonly Cover[];
  readonly coversAdded: number;
  readonly coverMissing: Phrase | null;
  /** What the member said stays readable elsewhere, each by its key, with its words, `null` for what no words tell. */
  readonly stays: readonly Stays[];
  /** What came of the last asking for a timestamp or a public copy; and a passage in another language, which is kept
   *  nowhere else. */
  readonly attested: Answer<"requestTimestamp"> | Answer<"requestArchiveSave"> | null;
  readonly translated: Answer<"translateContent"> | null;
  /** What came of removing it for good, which nothing here can answer afterwards. */
  readonly expunged: Answer<"expungeDocument"> | null;
  /** Whether the last removal was refused since a litigation hold covers it. */
  readonly isHeldBack: boolean;
  /** Whether a public archive is asked to save what the watch being set up brings in. */
  readonly save: ArchiveSaveChoice;
  /** Whether the member asked here for a watch and was told of one they may not see: that the address is watched. */
  readonly watchUnseen: boolean;
  /** Whether the member had its address looked at here. What is found settles by itself after the act was answered, so how
   *  the source stands is then asked again while the page is before them. */
  readonly lookedNow: boolean;
};
/** A passage of the page: its key there, its place, and its words, as they are shown and as the document has them. */
export type Chosen = {
  readonly key: string;
  readonly place: Placed;
  readonly text: string;
  readonly own: string;
};
/** Lines of a page that follow each other, by the first and the last, counted from zero among those that aren't blank. */
export type LineRange = readonly [first: number, last: number];
/** Of the passage whose key is `on`, and of no other: which lines of its page it is, `null` for the page whole; and, of
 *  the page, why the words selected on it marked no line: they stand in several, which are `among`, or in too many to
 *  choose from, or in such as can't be cited by themselves. */
export type LinesMeant = {
  readonly on: string;
  readonly at: LineRange | null;
  readonly among: readonly LineRange[];
  readonly why: "which" | "many" | "apart" | null;
};
/** The words that say what the figures count, for which period and how settled they are, each a passage of the page; the
 *  part of the document that holds them, with its words where it is a passage, `null` for the whole; whom or where they are of; and how many times the member said so here, by which the fields for the next begin empty. */
export type Stating = {
  readonly measures: Chosen | null;
  readonly period: Chosen | null;
  readonly standing: Chosen | null;
  readonly part: { readonly place: Placed; readonly words: string | null } | null;
  readonly of: readonly { readonly id: string; readonly name: string }[];
  readonly stated: number;
};
export const STATES_NOTHING: Stating = { measures: null, period: null, standing: null, part: null, of: [], stated: 0 };
export type Opened =
  | { readonly is: "piece"; readonly address: string }
  | { readonly is: "part"; readonly digest: string }
  | { readonly is: "arrival"; readonly at: string }
  | { readonly is: "newer"; readonly question: string; readonly leg: string; readonly address: string }
  | { readonly is: "name"; readonly key: string | null; readonly label: string }
  | { readonly is: "contradicts" };
/** What stays readable elsewhere in a copy: its key, and its words. */
export type Stays = { readonly key: string; readonly says: string | null };
/** One place to be covered, of what class and why. */
export type Cover = {
  readonly place: { readonly at: "extent"; readonly extent: Placed } | { readonly at: "page"; readonly page: number };
  readonly class: string;
  readonly reason: string;
};

export type DocumentView = ScreenView<Reads, Memory>;
/** How many names are shown at first, and more at each press. */
export const NAMES = 20;
export const BEGINS: Memory = {
  askedWork: NOTHING_ASKED,
  view: "page",
  page: null,
  on: [],
  against: null,
  turned: {},
  holds: null,
  how: null,
  leaving: null,
  judged: null,
  passage: null,
  lines: null,
  open: null,
  finds: null,
  confiding: null,
  listedOn: [],
  handle: null,
  reread: null,
  transcribe: null,
  names: NAMES,
  testified: 0,
  wrong: null,
  reasoning: false,
  reasoned: 0,
  stating: STATES_NOTHING,
  covers: [],
  coversAdded: 0,
  coverMissing: null,
  stays: [],
  attested: null,
  translated: null,
  expunged: null,
  isHeldBack: false,
  save: "team_setting",
  watchUnseen: false,
  lookedNow: false,
};

/** What it takes to set another copy beside this one: the two told apart by when their source served them. */
export const againstOf = (other: Version, own: Version): NonNullable<Memory["against"]> => ({
  document: other.document,
  earlier: other.at < own.at || (other.at === own.at && other.document < own.document),
});

/** The pages a member turned to in one of the lists, and what turns them. */
export const turnedIn = ({ turned }: Memory, name: ListName): Turned => turned[name] ?? [];
export const turner =
  ({ memory, remember }: DocumentView, name: ListName) =>
  (to: Turned): void =>
    remember({ turned: { ...memory.turned, [name]: to } });
