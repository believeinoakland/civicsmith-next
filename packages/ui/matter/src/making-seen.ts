// What the form holds while an act is set beside its rules, and what is read for it: the act and whose it was, what shows
// it, the findings, the rules with what the evidence shows of each already, and what a machine or a contradiction set side
// by side.

import type { FindingAsked } from "@civicsmith/slice-determinations";
import { askChosen, type Chosen as ChosenRead, type Found as FoundNamed, lookForWhom } from "@civicsmith/ui-apart";
import { type Address, type Arguments, type Ask, each, look, type Reading, type View } from "@civicsmith/ui-shell";
import { LISTED, type Looking } from "./choosing-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { isProject, isQuestion, NEW } from "./parts.ts";
import { type Named, type Piece, toldBy, type With, withThings } from "./things.ts";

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
/** A passage that was found for a question of a rule, and that nobody has laid before it. */
export type Found = { readonly question: string; readonly shown: View };
/** One rule the act is set beside: the documents its text is in; the part of it, `whole` for all of it; the rows, which
 *  may be none; and what a comparison found for its questions. It holds no outcome, and no word on how two things sit. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export type RuleMade = {
  readonly key: string;
  readonly norm: string;
  readonly shown: View;
  readonly texts: readonly string[];
  readonly portion: string | null;
  readonly rows: readonly RowMade[];
  readonly found: readonly Found[];
};
export const WHOLE = "whole";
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
  readonly bodies?: FoundNamed;
  /** What tells the office chosen from another of its name. */
  readonly officeApart?: ChosenRead;
  readonly events?: With<Answer<"eventsFor">>;
  readonly rules?: Answer<"normsIn">;
  readonly parts?: With<Answer<"namesOfNorms">>;
  readonly documents?: Answer<"search">;
  readonly pieces?: Cases<Answer<"contentOfDocument">, Answer<"readContent">>;
  readonly published?: Cases<Answer<"listCases">, Published>;
  readonly prepared?: With<Answer<"preparedCases">>;
  readonly imported?: Cases<Answer<"importedCases">, Answer<"importedFindings">>;
  readonly calculations?: Answer<"calculationsOf">;
  readonly comparisons?: With<Answer<"openComparisons">>;
  /** Those of the project that members set aside. */
  readonly comparisonsAside?: With<Answer<"openComparisons">>;
};

/** How many cases are opened for their findings. */
const OPENED = 20;
/** Whose acts are set beside rules: an office, or a body that acts as one. */
const OFFICES = ["office", "body", "institution"] as const;

/** The passages by which something found would be laid: what it says, or the terms of a look. */
export const piecesLaid = ({ lays }: { readonly lays: Laying }): readonly Piece[] =>
  "terms" in lays ? lays.terms.map(({ piece }) => piece) : [lays.shows];
type Laying = Answer<"openComparisons">[number]["proposal"]["norms"][number]["found"][number]["lays"];
export const namedByComparisons = (all: Answer<"openComparisons">): Named => ({
  labels: all.map(({ proposal }) => proposal.office),
  events: all.map(({ proposal }) => proposal.event),
  norms: all.flatMap(({ proposal }) => proposal.norms.map(({ norm }) => norm)),
  pieces: all
    .flatMap(({ proposal }) =>
      proposal.norms.flatMap(({ rows }) =>
        rows.flatMap(({ requires, did }) => [requires, ...(did !== null && "piece" in did ? [did.piece] : [])]),
      ),
    )
    .concat(all.flatMap(({ proposal }) => proposal.norms.flatMap(({ found }) => found.flatMap(piecesLaid)))),
});
/** The most ids that one call for names takes. */
const LABELS_MAX = 500;
/** The most things whose numbers are asked for, each by a call of its own. */
const NUMBERED_MAX = 20;
/** What the events that an act may be chosen from concerned, and with whom, by name; and what two of one kind and day
 *  concerned that the other didn't, by its numbers too, since two contracts may have one name. More than this are told
 *  less. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const namedByEvents = ({ items }: Answer<"eventsFor">): Named => {
  const isBeside = (one: (typeof items)[number], other: (typeof items)[number]): boolean =>
    one.id !== other.id && one.kind === other.kind && one.when?.value.slice(0, 10) === other.when?.value.slice(0, 10);
  const parting = items.flatMap((one) =>
    items
      .filter((other) => isBeside(one, other))
      .flatMap((other) => one.concerns.filter((id) => !other.concerns.includes(id)).map(String)),
  );
  return {
    labels: [...new Set(items.flatMap(toldBy))].slice(0, LABELS_MAX),
    numbered: [...new Set(parting)].filter((id) => id.startsWith("ENT-")).slice(0, NUMBERED_MAX),
  };
};
export const namedByCase = ({ findings }: Answer<"readCase">): Named => ({
  questions: findings.map(({ question }) => String(question)),
});
export const namedByPrepared = ({ items }: Answer<"preparedCases">): Named => ({
  questions: items.flatMap(({ findings }) => findings.map(({ finding }) => String(finding))),
});
/** The act and one of its rules, as what the evidence shows of them is asked, once the act is chosen. */
export const answersAsked = (
  { office, event }: Making,
  project: string | null,
  { norm, portion }: RuleMade,
): Taken<"readNormAnswers"> | null =>
  office === null || event === null || project === null
    ? null
    : { project, event: event.id, office: office.id, norm, portion: portion === WHOLE ? null : portion };
/** The rules chosen, with what the evidence shows of each already, and the act, whose days an outcome may not go by. */
export const namedByRules =
  (making: Making, project: string | null) =>
  (all: Answer<"namesOfNorms">): Named => ({
    norms: all.map(({ id }) => id),
    events: making.event === null ? [] : [making.event.id],
    answers: making.rules.map((rule) => answersAsked(making, project, rule)).filter((one) => one !== null),
  });

/** The project a determination is made for: the address's, or, from a question, the one the member chose. */
export const projectIn = (address: Address, making: Making | null): string | null =>
  address.subject === NEW && address.within !== null && isProject(address.within)
    ? address.within
    : (making?.project ?? null);

const askComparisons = (which: { readonly about: readonly string[]; readonly aside?: true }) =>
  withThings(look(OPS.openComparisons, { request: null, after: null, limit: LISTED, ...which }), namedByComparisons);

/** The findings that one may rest on: those of a project's cases, published or checked, and of other teams' accepted. */
// canon:zx7qjw — A determination rests on published, held or accepted findings
export const askRests = (project: string | null): object =>
  ({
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
  }) satisfies { readonly [K in keyof MakingReads]: Ask<MakingReads[K]> | undefined };

/** What is asked while a determination is being made, and no more than is needed yet. */
export function askMaking(address: Address, making: Making | null, now: () => number): object {
  const question =
    address.subject === NEW && address.within !== null && isQuestion(address.within) ? address.within : null;
  const made = making ?? (address.subject === NEW ? NOTHING_YET : null);
  if (made === null) return {};
  const project = projectIn(address, made);
  const { looking } = made;
  const words = looking === null ? "" : looking.words;
  return {
    ...(question !== null && {
      from: look(OPS.readQuestion, { question }),
      sides: look(OPS.comparisonFrom, { question, standard: made.side ?? "a" }),
    }),
    ...(address.subject === NEW &&
      project !== null && {
        comparisons: askComparisons({ about: [project] }),
        comparisonsAside: askComparisons({ about: [project], aside: true }),
      }),
    ...(looking?.slot === "office" &&
      words !== "" && {
        bodies: lookForWhom(words, OFFICES, now, LISTED),
      }),
    ...(made.office !== null && { officeApart: askChosen(made.office.id, now) }),
    ...(made.office !== null &&
      made.event === null && {
        events: withThings(
          look(OPS.eventsFor, {
            entity: made.office.id,
            kinds: null,
            from: null,
            to: null,
            after: null,
            limit: LISTED,
          }),
          namedByEvents,
        ),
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
        namedByRules(made, project),
      ),
    }),
    ...(project !== null && {
      calculations: look(OPS.calculationsOf, { focus: project, input: null, after: null, limit: LISTED }),
    }),
    ...askRests(project),
  } satisfies { readonly [K in keyof MakingReads]: Ask<MakingReads[K]> | undefined } as object;
}

/** A finding that may be rested on, by its own ids, as the value of a choice. */
export type Rested = Arguments<FindingAsked>;
export const restedKey = (one: Rested): string => JSON.stringify(one);
