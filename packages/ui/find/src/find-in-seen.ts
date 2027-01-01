// What the screen Find in this reads and remembers.

import type { Address, Phrase, Reading, ScreenView } from "@civicsmith/ui-shell";
import type { Chosen, Looking } from "./choosing.ts";
import type { Answer } from "./ops.ts";
import { isDocument, isProject, type Placed, type Turned } from "./parts.ts";

export type Found = Answer<"findInThis">;
export type Match = Found["matches"][number];
export type Kind = Match["kind"];
/** What can be looked for by its kind; a name or a phrase is looked for beside them. */
export const KINDS = ["people", "money", "dates", "requirements", "events"] as const satisfies readonly Kind[];

/** What is done with a match, one at a time: each is recorded by the act that makes that kind of fact. */
export type Doing = "person" | "dated" | "norm" | "money" | "table" | "cite";

export type Reads = {
  readonly document: Answer<"heldDocument">;
  readonly project: Answer<"projectStanding">;
  /** The project it was opened from, which the member may turn to. */
  readonly around: Answer<"projectStanding">;
  readonly mine: Answer<"mySelections">;
  readonly questions: Answer<"questions">;
  readonly zone: Answer<"teamZone">;
  /** A page of what is found, with what those it names are called. */
  readonly found: { readonly given: Found; readonly each: readonly Reading<Answer<"labelsOf">>[] };
  /** The cells of the table that is being declared. */
  readonly cells: Answer<"cellsIn">;
  /** The passages found for where a document says how settled a figure is. */
  readonly passages: Answer<"search">;
};

export type Memory = {
  /** What was last asked, `null` until the member has. */
  readonly asked: { readonly kinds: readonly Kind[]; readonly term: string | null } | null;
  readonly turned: Turned;
  readonly missing: Phrase | null;
  readonly open: { readonly key: string; readonly doing: Doing } | null;
  /** Where the words stand that say how settled the figure being recorded is, if not where the match is: which match it is
   *  for, and what is looked for and chosen. */
  readonly settledBy: { readonly key: string; readonly looking: Looking; readonly chosen: Chosen | null } | null;
  /** What was recorded here, by the match it was recorded from; of a date or a fact about a person, whether the passage
   *  was found to state it as it was entered; and whether a date isn't kept with the question chosen for it (`apart`). */
  readonly done: readonly {
    readonly key: string;
    readonly doing: Doing;
    readonly inText?: boolean | null;
    readonly apart?: true;
  }[];
  /** The standing question asked here last, once it is kept. */
  readonly kept: Answer<"askStanding"> | null;
};
export const BEGINS: Memory = {
  asked: null,
  turned: [],
  missing: null,
  open: null,
  settledBy: null,
  done: [],
  kept: null,
};

export type FindInView = ScreenView<Reads, Memory>;

/** Where it looks, by the id its address has: a document, a project's own, or what the member holds together. */
export const lookedIn = ({ subject }: Address) =>
  subject === null
    ? null
    : isDocument(subject)
      ? { in: "documents" as const, documents: [subject] }
      : isProject(subject)
        ? { in: "focus" as const, project: subject }
        : { in: "selection" as const, selection: subject };

/** The key a table is opened by to be declared: its document and its place, by which its cells are read. */
export const tableKey = ({ document, place }: Match): string => JSON.stringify({ document, part: place });
export const tableAt = (key: string) => JSON.parse(key) as { readonly document: string; readonly part: Placed };
