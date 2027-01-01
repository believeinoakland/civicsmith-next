// What the screen Find reads and remembers, and what it asks of the record.

import type { HeldDocument } from "@civicsmith/intake-review";
import type { Address, Phrase, Reading, ScreenView } from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import type { Turned } from "./parts.ts";
import type { Beside } from "./told-apart.ts";

/** What a search answers, and what tells apart those it found whose names don't. */
export type Found = Answer<"search"> & { readonly beside?: Beside };
/** An answer, with what those are called whom the records it found name by their ids. */
export type FoundNamed = { readonly given: Found; readonly each: readonly Reading<Answer<"labelsOf">>[] };
export type Lane = Found["lanes"][number];
export type Searched = Extract<Lane, { readonly searched: true }>;
export type Browsed = Answer<"browse"> & { readonly beside?: Beside };
export type Shown = Answer<"readSelection">;
export type Held = Answer<"mySelections">[number];

/** An answer, with the documents it names by their ids alone. */
export type Naming<T> = { readonly given: T; readonly each: readonly Reading<HeldDocument>[] };

export type Reads = {
  /** The project the screen was opened for, whose name it says. */
  readonly project: Answer<"projectStanding">;
  /** What can be typed, and what kinds this copy holds. */
  readonly vocabulary: Answer<"vocabulary">;
  readonly themes: Answer<"themes">;
  /** What the member holds together now. */
  readonly mine: Answer<"mySelections">;
  /** What the words find, in every part looked in; and one part alone, further on. */
  readonly found: FoundNamed;
  readonly more: FoundNamed;
  readonly counts: Answer<"countMatches">;
  readonly values: Answer<"countValues">;
  /** What is held, where no words are given; or what was placed in a theme. */
  readonly listed: Browsed;
  /** The team's questions, which that list doesn't hold. */
  readonly asked: Answer<"questions">;
  readonly theme: Naming<Answer<"readTheme">>;
  /** What of the held set the member opened is a thing with a name. */
  readonly within: Naming<Browsed>;
  readonly frontier: Answer<"readFrontier">;
  readonly questions: Answer<"questions">;
};

/** Narrowing: to what changed lately, since an instant told as it was chosen; what the member watches; what somebody
 *  flagged; or what awaits a review. */
export type Narrowed = { readonly is: NarrowedBy; readonly since: string | null } | null;
export type NarrowedBy = "day" | "week" | "month" | "watched" | "flagged" | "awaiting_review";
export type Level = "documents" | "content" | "meaning" | "internet";
export type Part = "not_looked" | "candidates" | "looked";

export type Memory = {
  /** The words looked for, `null` until the member has searched here, when those of the address stand. */
  readonly words: string | null;
  /** Where: everything held, what the project is focused on, or a set held together by its id; `null` until chosen. */
  readonly where: string | null;
  /** The one part of the record looked in, `null` for all of it; and the one kind listed. */
  readonly part: string | null;
  readonly kind: string | null;
  readonly only: Narrowed;
  readonly theme: string | null;
  readonly themesOn: Turned;
  /** By which reading the words are looked for: all of them and nothing wider (`all`), as to look on where that look was
   *  cut; any of them (`any`), as where an answer that was widened is narrowed; or `null` for all of them, and any of
   *  them where that finds nothing. */
  readonly join: "all" | "any" | null;
  /** How often the words were changed here other than by typing them, so that the line to search by shows them. */
  readonly rewritten: number;
  readonly as: "list" | "table";
  readonly order: "changed" | "name" | "kind" | "state";
  readonly turned: Turned;
  /** The part of an answer the member read on in. */
  readonly on: { readonly lane: string; readonly turned: Turned } | null;
  readonly counted: boolean;
  /** The field whose values the member narrows by, with its part of the record. */
  readonly by: { readonly lane: string; readonly field: string } | null;
  /** What was held last, with how much of it was left out; and the held set that is opened, with what became of it. */
  readonly held: Answer<"holdSelection"> | null;
  readonly opened: Shown | null;
  readonly let: number | null;
  /** Whether the item the member last asked a second look at awaited one already, so that their note was not taken. */
  readonly flagStood: boolean;
  readonly cited: readonly string[];
  readonly frontier: { readonly level: Level; readonly part: Part; readonly turned: Turned } | null;
  /** What was missing as the member last pressed something here. */
  readonly missing: Phrase | null;
};
export const BEGINS: Memory = {
  words: null,
  where: null,
  part: null,
  kind: null,
  only: null,
  theme: null,
  themesOn: [],
  join: null,
  rewritten: 0,
  as: "list",
  order: "changed",
  turned: [],
  on: null,
  counted: false,
  by: null,
  held: null,
  opened: null,
  let: null,
  flagStood: false,
  cited: [],
  frontier: null,
  missing: null,
};

export type FindView = ScreenView<Reads, Memory>;

/** The words looked for: those the member gave here, else those the screen was opened with. */
export const wordsOf = ({ secret }: Address, { words }: Memory): string => (words ?? secret ?? "").trim();

/** The set held together that is looked in, by its id. */
export const setLookedIn = ({ where }: Pick<Memory, "where">): string | null =>
  where === null || where === "whole" || where === "focus" ? null : where;
/** What changes as a set is let go, or every one (`null`): one that is held no more is looked in no more. */
export const letGoOf = (memory: Memory, selection: string | null, released: number): Partial<Memory> => {
  const lookedIn = setLookedIn(memory);
  return {
    let: released,
    opened: null,
    held: null,
    ...(lookedIn !== null && (selection === null || selection === lookedIn) && { ...ASKED_ANEW, where: null }),
  };
};
/** Where the member looks. Whoever opens it from a project begins with what that project is focused on. */
// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
export function within({ subject }: Address, memory: Memory) {
  const { where } = memory;
  const selection = setLookedIn(memory);
  if (selection !== null) return { in: "selection", selection } as const;
  return subject !== null && where !== "whole"
    ? ({ in: "focus", project: subject } as const)
    : ({ in: "whole", from: subject } as const);
}

export const onlyOf = ({ only }: Memory) =>
  only === null
    ? null
    : only.since === null
      ? { only: only.is as "watched" | "flagged" | "awaiting_review" }
      : { only: "changed_since" as const, since: only.since };

/** Whether the member lists the team's questions, which are asked of their own keeper. */
export const listsQuestions = ({ kind, theme }: Memory): boolean => kind === "inquiry" && theme === null;

/** What is asked of a search. */
export const askOf = (address: Address, memory: Memory) => ({
  query: wordsOf(address, memory),
  within: within(address, memory),
  only: onlyOf(memory),
  lanes: memory.part === null ? null : [memory.part],
  on: null,
  join: memory.join,
});

/** What changes with another ask: the pages, the counts and what was opened of the last answer. */
export const ASKED_ANEW = {
  turned: [],
  on: null,
  counted: false,
  by: null,
  join: null,
} as const satisfies Partial<Memory>;
