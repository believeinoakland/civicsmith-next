// What the screen Document reads and remembers, for the files that draw its parts.

import type {
  besideText,
  compareCaptures,
  pagesOf,
  picturesOf,
  readingsOf,
  readText,
  textOf,
  unreadOf,
} from "@civicsmith/intake-acquisition";
import type {
  captureAccounts,
  HeldDocument,
  heldAt,
  heldDocument,
  linksOf,
  linkVerdicts,
  observationsOf,
  partsOf,
} from "@civicsmith/intake-capture";
import type { sourcesOf } from "@civicsmith/intake-sources";
import type { contentOfDocument } from "@civicsmith/slice-content";
import type { marksOn } from "@civicsmith/slice-contradiction";
import type { readQuestion, restingOn } from "@civicsmith/slice-inquiry";
import type { Reading, ScreenView } from "@civicsmith/ui-shell";
import type { AnswerOf } from "./ops.ts";
import type { Turned } from "./parts.ts";

/** An answer, with the reading of what was asked of it in turn. */
type With<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };

export type Text = AnswerOf<typeof textOf>;
export type Words = AnswerOf<typeof readText>;
export type Unread = AnswerOf<typeof unreadOf>;
export type Versions = AnswerOf<typeof heldAt>;
export type Version = Versions["items"][number];
export type Links = With<AnswerOf<typeof linksOf>, HeldDocument>;
export type Link = Links["given"]["items"][number];
export type Pieces = With<AnswerOf<typeof contentOfDocument>, AnswerOf<typeof marksOn>>;
export type Resting = With<AnswerOf<typeof restingOn>, AnswerOf<typeof readQuestion>>;
export type Beside = AnswerOf<typeof besideText>;
export type BesideKind = Beside["items"][number]["of"];

/** What the screen reads. What stands behind something the member has yet to ask for is asked once they do. */
export type Reads = {
  /** The document, and, where it is of an address, every document held of that address. */
  readonly document: With<AnswerOf<typeof heldDocument>, Versions>;
  readonly text: Text;
  readonly words: Words;
  readonly unread: Unread;
  readonly resting: Resting;
  readonly pieces: Pieces;
  readonly links: Links;
  readonly verdicts: AnswerOf<typeof linkVerdicts>;
  readonly parts: AnswerOf<typeof partsOf>;
  readonly arrivals: AnswerOf<typeof sourcesOf>;
  readonly seen: AnswerOf<typeof observationsOf>;
  readonly accounts: AnswerOf<typeof captureAccounts>;
  /** The other copy set beside this one: its words at the same page, and what changed between the two. */
  readonly otherWords: Words;
  readonly change: AnswerOf<typeof compareCaptures>;
  readonly pictures: AnswerOf<typeof picturesOf>;
  readonly beside: Beside;
  readonly readings: AnswerOf<typeof readingsOf>;
  readonly pages: AnswerOf<typeof pagesOf>;
};

/** What of a list is shown: the pages turned to. */
export type ListName =
  "unread" | "resting" | "pieces" | "links" | "parts" | "seen" | "holds" | "readings" | "pages" | "versions";

export type Memory = {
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
};

export type DocumentView = ScreenView<Reads, Memory>;
export const BEGINS: Memory = {
  view: "page",
  page: null,
  on: [],
  against: null,
  turned: {},
  holds: null,
  how: null,
  leaving: null,
  judged: null,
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
