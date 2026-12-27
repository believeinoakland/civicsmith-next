// What a determination being made holds until it is recorded, and what is read to make it from: the act and whose it was,
// what shows it, the findings, the rules, and what a machine or a contradiction already set side by side.

import type { FindingAsked, NormOutcome } from "@civicsmith/slice-determinations";
import { type Address, type Arguments, type Ask, each, look, type Reading, type View } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { isProject, isQuestion, NEW } from "./parts.ts";
import { type Named, type Piece, type With, withThings } from "./things.ts";

/** Something chosen, with how it is shown. */
export type Chosen = { readonly id: string; readonly shown: View };
export type Picked = Piece & { readonly shown: View };
/** One comparison of a rule with what was done: the words of the rule; how what was done is shown; and by what. */
export type RowMade = {
  readonly key: string;
  readonly requires: Picked | null;
  readonly how: "piece" | "calculation" | "none" | null;
  readonly did: Picked | null;
  readonly calculation: string | null;
};
/** One rule the act is judged against: the documents its text is in; the part of it, `whole` for all of it; the rows; and
 *  the outcome the member chose, `null` until they do. */
export type RuleMade = {
  readonly key: string;
  readonly norm: string;
  readonly shown: View;
  readonly texts: readonly string[];
  readonly portion: string | null;
  readonly rows: readonly RowMade[];
  readonly outcome: NormOutcome | null;
};
export const WHOLE = "whole";
/** What is looked for, and for which choice: by words, or among the passages marked in a document, with its name where
 *  that is known. */
export type Looking = {
  readonly slot: string;
  readonly words: string;
  readonly document: string | null;
  readonly name: View | null;
} | null;
export type Making = {
  /** The determination this one takes the place of, `null` for none. */
  readonly inPlaceOf: string | null;
  readonly project: string | null;
  readonly office: Chosen | null;
  readonly event: Chosen | null;
  readonly shownBy: readonly Picked[];
  /** The findings an earlier determination rests on, which stand ticked to begin with. */
  readonly rested: readonly string[];
  readonly rules: readonly RuleMade[];
  readonly causeBy: readonly Picked[];
  readonly comparison: string | null;
  /** Which side of a contradiction the member says states the rule. */
  readonly side: "a" | "b" | null;
  readonly looking: Looking;
  /** Counts what was added, so that each has fields of its own. */
  readonly next: number;
};
export const NOTHING_YET: Making = {
  inPlaceOf: null,
  project: null,
  office: null,
  event: null,
  shownBy: [],
  rested: [],
  rules: [],
  causeBy: [],
  comparison: null,
  side: null,
  looking: null,
  next: 0,
};
export const emptyRow = (key: string): RowMade => ({ key, requires: null, how: null, did: null, calculation: null });

/** Why a finding of another team's may be missing from those listed, since only so many of its cases are read. */
type Cases<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };
type Published = With<Answer<"readCase">>;
export type MakingReads = {
  /** The question a determination is made from, and the two sides of the contradiction it came of. */
  readonly from?: Answer<"readQuestion">;
  readonly sides?: Answer<"comparisonFrom">;
  readonly bodies?: Answer<"subjectsNamed">;
  readonly events?: Answer<"eventsFor">;
  readonly rules?: Answer<"normsIn">;
  readonly parts?: With<Answer<"namesOfNorms">>;
  readonly documents?: Answer<"search">;
  readonly pieces?: Cases<Answer<"contentOfDocument">, Answer<"readContent">>;
  readonly published?: Cases<Answer<"listCases">, Published>;
  readonly prepared?: With<Answer<"preparedCases">>;
  readonly imported?: Cases<Answer<"importedCases">, Answer<"importedFindings">>;
  readonly questions?: Answer<"questions">;
  readonly calculations?: Answer<"calculationsOf">;
  readonly comparisons?: With<Answer<"openComparisons">>;
};

/** How many of each are listed to choose from, and how many cases are opened for their findings. */
export const LISTED = 50;
const OPENED = 20;
/** Whose acts are judged: an office, or a body that acts as one. */
const OFFICES = ["office", "body", "institution"] as const;

export const namedByComparisons = (all: Answer<"openComparisons">): Named => ({
  labels: all.map(({ proposal }) => proposal.office),
  events: all.map(({ proposal }) => proposal.event),
  norms: all.flatMap(({ proposal }) => proposal.norms.map(({ norm }) => norm)),
  pieces: all.flatMap(({ proposal }) =>
    proposal.norms.flatMap(({ rows }) =>
      rows.flatMap(({ requires, did }) => [requires, ...(did !== null && "piece" in did ? [did.piece] : [])]),
    ),
  ),
});
export const namedByCase = ({ findings }: Answer<"readCase">): Named => ({
  questions: findings.map(({ question }) => String(question)),
});
export const namedByPrepared = ({ items }: Answer<"preparedCases">): Named => ({
  questions: items.flatMap(({ findings }) => findings.map(({ finding }) => String(finding))),
});
export const namedByNames = (all: Answer<"namesOfNorms">): Named => ({ norms: all.map(({ id }) => id) });

/** The project a determination is made for: the address's, or, from a question, the one the member chose. */
export const projectIn = (address: Address, making: Making | null): string | null =>
  address.subject === NEW && address.within !== null && isProject(address.within)
    ? address.within
    : (making?.project ?? null);

/** What is asked while a determination is being made, and no more than is needed yet. */
export function askMaking(address: Address, making: Making | null): object {
  const question =
    address.subject === NEW && address.within !== null && isQuestion(address.within) ? address.within : null;
  const made = making ?? (address.subject === NEW ? NOTHING_YET : null);
  if (made === null) return {};
  const project = projectIn(address, made);
  const { looking } = made;
  const words = looking?.words ?? "";
  return {
    ...(question !== null && {
      from: look(OPS.readQuestion, { question }),
      sides: look(OPS.comparisonFrom, { question, standard: made.side ?? "a" }),
    }),
    ...(address.subject === NEW && {
      comparisons: withThings(
        look(OPS.openComparisons, { request: null, after: null, limit: LISTED }),
        namedByComparisons,
      ),
    }),
    ...(looking?.slot === "office" &&
      words !== "" && {
        bodies: look(OPS.subjectsNamed, { words, kinds: OFFICES, after: null, limit: LISTED }),
      }),
    ...(made.office !== null &&
      made.event === null && {
        events: look(OPS.eventsFor, {
          entity: made.office.id,
          kinds: null,
          from: null,
          to: null,
          after: null,
          limit: LISTED,
        }),
      }),
    ...(looking?.slot === "rule" &&
      words !== "" && {
        rules: look(OPS.normsIn, {
          kind: null,
          instrument: null,
          path: null,
          citation: words,
          at: null,
          after: null,
          limit: LISTED,
        }),
      }),
    ...(made.rules.length > 0 && {
      parts: withThings(
        look(OPS.namesOfNorms, { ids: [...new Set(made.rules.map(({ norm }) => norm))] }),
        namedByNames,
      ),
    }),
    ...askLooking(looking),
    ...(project !== null && { questions: askQuestions(project), calculations: askCalculations(project) }),
    ...askFindings(project),
  } satisfies { readonly [K in keyof MakingReads]: Ask<MakingReads[K]> | undefined } as object;
}

/** Where a passage is looked for: the documents whose name fits, or the passages marked in the one that was opened. */
export const askLooking = (looking: Looking): object =>
  looking === null || ["office", "rule"].includes(looking.slot)
    ? {}
    : looking.document === null
      ? looking.words === ""
        ? {}
        : {
            documents: look(OPS.search, {
              ask: {
                query: looking.words,
                within: { in: "whole", from: null },
                only: null,
                lanes: ["documents"],
                on: null,
                join: null,
              },
              after: null,
              limit: LISTED,
            }),
          }
      : {
          pieces: each(
            look(OPS.contentOfDocument, { document: looking.document, after: null, limit: LISTED }),
            ({ items }) =>
              items.map(({ document, address: at }) =>
                look(OPS.readContent, { document: String(document), address: String(at) }),
              ),
          ),
        };
/** The questions a project draws on, and its calculations, for a menu. */
export const askQuestions = (project: string) =>
  look(OPS.questions, {
    states: null,
    about: null,
    project: { project, how: "draws" },
    after: null,
    limit: LISTED,
  });
export const askCalculations = (project: string) =>
  look(OPS.calculationsOf, { focus: project, input: null, after: null, limit: LISTED });
/** The findings that may be rested on in a project, `null` for those of other teams alone. */
export const askFindings = (project: string | null): object => ({
  ...(project !== null && {
    published: each(look(OPS.listCases, { project: project as never, after: null, limit: OPENED }), ({ cases }) =>
      cases.map(({ case: id }) => withThings(look(OPS.readCase, { case: id, edition: null }), namedByCase)),
    ),
    prepared: withThings(look(OPS.preparedCases, { project, after: null, limit: OPENED }), namedByPrepared),
  }),
  imported: each(look(OPS.importedCases, { after: null, limit: OPENED }), ({ items }) =>
    items
      .filter(({ newest }) => newest !== null)
      .map(({ imported, newest }) =>
        look(OPS.importedFindings, {
          at: { imported: String(imported), edition: newest?.edition ?? 0 },
          after: null,
          limit: LISTED,
        }),
      ),
  ),
});

/** A finding that may be rested on, by its own ids, as the value of a choice. */
export type Rested = Arguments<FindingAsked>;
export const restedKey = (one: Rested): string => JSON.stringify(one);
