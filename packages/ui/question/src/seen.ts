// What this screen reads and remembers, and which reading of the question stands before the member.

import { alikeIn, askChosen, askPersons, type Chosen } from "@civicsmith/ui-apart";
import {
  type Address,
  type Arguments,
  type Ask,
  type AskedMemory,
  type AskedRead,
  askAsked,
  each,
  look,
  NOTHING_ASKED,
  type OpRef,
  type Phrase,
  type Reading,
  type ScreenView,
  taken,
} from "@civicsmith/ui-shell";
import { type Matter, mattersWanted } from "./matters.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, pageAt, type Turned, valueIn } from "./parts.ts";
import {
  documentAsk,
  type Known,
  knownOf,
  type Leg,
  labelsAsk,
  MARKED_AT_ONCE,
  projectAsk,
  publishedAsk,
  questionAsk,
  type SaidOfWords,
  type Side,
  sidesOf,
  type Target,
  type Told,
  targetOf,
  type Wanted,
  wantedFor,
  wantedOnly,
} from "./targets.ts";

export type Question = Answer<"readQuestion">;
export type Version = Answer<"readVersion">;
export type Stance = Answer<"readStance">;
export type Strength = Answer<"strengthOf">;
export type Listed = Answer<"versionsOf">["items"][number];
type Basis = Question["basis"];

/** An answer, with what was read of the things it names. */
export type Naming<T> = { readonly given: T; readonly each: readonly Reading<Told>[] };

/** What is read of the version a project stands on, once it is known which that is. */
export type StoodOn =
  | { readonly of: "version"; readonly version: Naming<Version> }
  | { readonly of: "strength"; readonly strength: Strength }
  | { readonly of: "bearing"; readonly bearing: Bearing }
  | { readonly of: "leaning"; readonly leaning: Leaning };
/** What is in force that bears on what each leg of a reading rests on; `null` where no lens is in force. */
export type Bearing = Answer<"statementsBearing">;
/** The hunches a reading leans on, those of the questions beneath it among them. */
export type Leaning = Answer<"hunchesToClear">;

export type Reads = {
  /** The work that members asked for about it. */
  readonly askedWork: AskedRead;
  readonly question: Naming<Question>;
  /** What tells those apart whom it is about and who share a name (`alikeAmong`), in their order. */
  readonly aboutApart?: { readonly each: readonly Reading<{ readonly each: readonly Reading<Chosen>[] }>[] };
  /** Its strength as it stands now, by no version. */
  readonly strength: Strength;
  /** The version the member chose to see, and its strength. */
  readonly chosen: Naming<Version>;
  readonly chosenStrength: Strength;
  /** Its readings, with the strength of each that is listed (`listedIn`). */
  readonly versions: { readonly given: Answer<"versionsOf">; readonly each: readonly Reading<Strength>[] };
  /** What differs between the reading shown and the one the member compares it with, and that one. */
  readonly compared: Answer<"compareVersionsOf">;
  readonly comparedWith: Naming<Version>;
  /** What was suggested as a reading, word for word, and nobody has decided on; and each such reading that is listed, with
   *  what it cites (`waitingIn`). */
  readonly offered: Answer<"openSuggestedVersions">;
  readonly suggestedVersions: {
    readonly given: Answer<"versionsOf">;
    readonly each: readonly Reading<Naming<Version>>[];
  };
  /** What of each kind was suggested and set aside; and the one such reading that the member looks at again. */
  readonly offeredAside: Answer<"openSuggestedVersions">;
  readonly proposedAside: Naming<Answer<"openHypothesisProposals">>;
  readonly stepsAside: Reads["stepsProposed"];
  readonly dismissed: Naming<Answer<"dismissedSuggestions">>;
  readonly findsAside: Naming<Answer<"finds">>;
  readonly again: Naming<Version>;
  /** What is marked beside the claims of the readings listed (`claimSides`), and beside what the projects that draw on the
   *  question concluded (`conclusionSides`). */
  readonly claimMarks: { readonly given: Answer<"versionsOf">; readonly each: readonly Reading<Answer<"marksOn">>[] };
  readonly conclusionMarks: {
    readonly given: Answer<"drawingsOf">;
    readonly each: readonly Reading<Answer<"marksOn">>[];
  };
  /** The projects that draw on it, by their names; and the questions that rest on it. */
  readonly drawings: Naming<Answer<"drawingsOf">>;
  readonly resting: Naming<Answer<"restingOn">>;
  /** The hunches members hold in it; those that were suggested; and some of them side by side. */
  readonly hunches: Naming<Answer<"hypotheses">>;
  readonly proposed: Naming<Answer<"openHypothesisProposals">>;
  readonly weighed: Naming<Answer<"weighSideBySide">>;
  /** The member's own private notes, by which they alone see which became a hunch. */
  readonly notes: Answer<"notes">;
  /** The persons in no public role whom the words a member is writing name, each with what tells them
   *  from another of their name. */
  readonly persons: { readonly given: Answer<"personsNamed">; readonly each: readonly Reading<Chosen>[] };
  /** What moved under it, and under every question the team or the project concluded. */
  readonly moved: Naming<Answer<"reevaluationOf">>;
  readonly movedElsewhere: Naming<Answer<"reevaluations">>;
  /** The work toward an answer; what of it was suggested; and what is like the work a member would plan. */
  readonly steps: Naming<Answer<"steps">>;
  readonly stepsProposed: {
    readonly given: Answer<"openStepProposals">;
    readonly each: readonly Reading<Answer<"readStep">>[];
  };
  readonly alike: Answer<"alikeSteps">;
  readonly checks: Answer<"checksOf">;
  /** The themes that what it cites is in, by document; and those there are to place a passage in. */
  readonly themed: { readonly given: Question; readonly each: readonly Reading<InThemes>[] };
  readonly themes: Answer<"themes">;
  /** The project the question was opened from: its name, its bar, and where it stands on the question. */
  readonly project: Answer<"projectStanding">;
  readonly bar: Answer<"projectBar">;
  readonly stance: { readonly given: Stance; readonly each: readonly Reading<StoodOn>[] };
  /** The version the member is about to conclude on, and its strength. */
  readonly concludingOn: Naming<Version>;
  readonly concludingStrength: Strength;
  /** What was done to it lately, by which it is told who reopened or divided it; and a page further back. */
  readonly history: Answer<"questionHistory">;
  readonly earlier: Answer<"questionHistory">;
  /** What would be left, with some of what supports it taken as wrong. */
  readonly whatIf: Strength;
  /** Of the question as it stands now, or of the version the member chose. */
  readonly bearing: Bearing;
  readonly leaning: Leaning;
  /** What the machine suggests of what is held and not vouched for yet. */
  readonly suggestions: Naming<Answer<"heldSuggestions">>;
  readonly court: Answer<"courtNotice">;
  /** What the member looks for to cite, and what is read of the thing they picked. */
  readonly found: Answer<"search">;
  readonly pieces: { readonly given: Answer<"contentOfDocument">; readonly each: readonly Reading<Piece>[] };
  readonly piece: Piece;
  readonly rule: Answer<"readNorm">;
  readonly times: Answer<"occurrencesOf">;
  readonly other: Question;
  /** Other teams' cases, the editions of the one chosen, and the findings of the edition chosen. */
  readonly cases: Answer<"importedCases">;
  readonly editions: Answer<"importedEditions">;
  readonly findings: Answer<"importedFindings">;
  /** Of the one thing cited that is being worked on: what lies inside it, and whether newer copies hold it. */
  readonly inside: Answer<"narrowerParts">;
  readonly newer: Naming<Answer<"newerCopiesOf">>;
  readonly noticed: Naming<Answer<"newerCopiesNoticed">>;
  /** What was done to it lately, with what each thing taken back rested on. */
  readonly removed: Naming<Answer<"questionHistory">>;
};

/** The themes that one document, or a passage of it, is placed in, proposed for, or went from. */
export type InThemes = {
  readonly given: Answer<"themesOf">;
  readonly each: readonly Reading<Answer<"readTheme">>[];
};

/** A place in a document, as an act is given it. */
export type Placed = Exclude<Extract<Arguments<Cite>["rests"], { readonly document: string }>["place"], null>;
type Cite = (typeof OPS)["citeLeg"] extends OpRef<infer A, infer _T, infer _C, infer _N> ? A : never;

/** A passage marked before, with its words. */
export type Piece = Answer<"readContent">;

/** Something picked to be cited: a passage at its place, or a thing of which it is still to be said which part. `at` is
 *  when it was picked, as of which a duty's times are read. */
export type Picked =
  | {
      readonly is: "passage";
      readonly document: string;
      readonly place: Placed;
      readonly name: string;
      readonly words: string;
      readonly of: SaidOfWords;
    }
  | { readonly is: "piece"; readonly document: string; readonly address: string }
  | {
      readonly is: "document" | "question" | "rule" | "calculation" | "duty";
      readonly id: string;
      readonly name: string;
      readonly at: string;
    };

export type Memory = {
  readonly askedWork: AskedMemory;
  /** The reading the member chose to see, `version` being `null` for the question as it stands now; `null` until they
   *  chose, when the one the project stands on is shown. */
  readonly reading: { readonly version: string | null } | null;
  /** Whether all that is cited is shown, and not the first of it alone. */
  readonly every: boolean;
  /** What the member takes as wrong, to see what would be left, and in which reading. */
  readonly without: { readonly version: string | null; readonly legs: readonly string[] } | null;
  /** The thing cited that the member asked to be shown among the others; `null` for none. */
  readonly lit: string | null;
  readonly turned: Turned;
  /** What the member looks for and picked to cite, and that they looked with nothing typed; `null` until they begin. */
  readonly citing: { readonly words: string; readonly picked: Picked | null; readonly empty?: boolean } | null;
  /** The other team's case and edition being cited from. */
  readonly imported: { readonly case: string | null; readonly edition: number | null };
  /** The one passage cited that is being looked into, in which reading, and for what. */
  readonly doing: {
    readonly leg: string;
    readonly version: string | null;
    readonly what: "inside" | "newer";
    readonly document: string;
    readonly address: string;
  } | null;
  /** The sets of reasons that the member's answers come to, to be read back before they are kept. */
  readonly sets: readonly (readonly string[])[] | null;
  /** Whether the member is saying anew what each thing carries, and whether what was taken back is shown. */
  readonly regrouping: boolean;
  /** What is wrong with the answers just read, `null` where nothing is. */
  readonly unfit: Phrase | null;
  readonly removed: boolean;
  /** Whether the readings that were rejected or put out of sight are listed too. */
  readonly everyReading: boolean;
  /** How many times the member asked for more readings than are listed at first. */
  readonly moreReadings: number;
  /** The pages turned to in lists that are read so many at a time: what is suggested, and the cases held. */
  readonly onward: Readonly<Partial<Record<Onward, Turned>>>;
  /** Two readings that are compared, the second being the one shown as they were; `null` for the question as it stands
   *  now. */
  readonly compare: { readonly first: string | null; readonly second: string | null } | null;
  /** The suggested reading set aside that the member looks at again, by its proposal's id. */
  readonly again: string | null;
  /** Whether the hunches that were taken back are listed too, and those set side by side. */
  readonly takenBack: boolean;
  readonly beside: readonly string[] | null;
  readonly besideTurned: Turned;
  /** The words being written that may name somebody in no public role, by their field; and whom an act was refused for. */
  readonly persons: { readonly field: string; readonly words: string; readonly also: readonly string[] } | null;
  /** The version the member is about to conclude on. */
  readonly concluding: { readonly version: string | null };
  /** The version that another is being written from in other words, since nobody can conclude on it as it is worded. */
  readonly rewording: string | null;
  /** How many questions this one is to be divided into. */
  readonly parts: number;
  /** The suggestions, and the question itself (`THIS`), that were refused because taking them up shows them to the whole
   *  team. */
  readonly toOpen: readonly string[];
  /** Whether the themes are shown, and what needs a second look elsewhere. */
  readonly themes: boolean;
  readonly elsewhere: Turned | null;
  /** The work that is planned, by the act that was refused because there is work like it. */
  readonly alike: { readonly key: string; readonly work: string } | null;
  /** The acts that were refused because something they cite is limited, by their keys. */
  readonly limited: readonly string[];
  /** How many acts were done with a form of this screen: each begins blank again after it. */
  readonly done: number;
};
/** What stands for the question itself among what would be opened to the team; no proposal has a blank id. */
export const THIS = "";
export const BEGINS: Memory = {
  askedWork: NOTHING_ASKED,
  reading: null,
  every: false,
  without: null,
  lit: null,
  turned: [],
  citing: null,
  imported: { case: null, edition: null },
  doing: null,
  sets: null,
  regrouping: false,
  unfit: null,
  removed: false,
  everyReading: false,
  moreReadings: 0,
  onward: {},
  compare: null,
  again: null,
  takenBack: false,
  beside: null,
  besideTurned: [],
  persons: null,
  concluding: { version: null },
  rewording: null,
  parts: 2,
  toOpen: [],
  themes: false,
  elsewhere: null,
  alike: null,
  limited: [],
  done: 0,
};

export type QuestionView = ScreenView<Reads, Memory>;

/** The lists whose further pages a member turns to where they stand. */
export type Onward =
  "offered" | "stepsProposed" | "proposed" | "cases" | "offeredAside" | "stepsAside" | "proposedAside" | "findsAside";
export const onwardIn = ({ onward }: Memory, list: Onward): Turned => onward[list] ?? [];

/** How many of the things cited are read at first, and how many acts of its history are shown on a page. */
export const AT_FIRST = 60;
const ACTS = 200;
const MANY = 200;

export const shownOf = (legs: readonly Leg[], every: boolean): readonly Leg[] =>
  every ? legs : legs.slice(0, AT_FIRST);

/** The claims whose marks are wanted beside those of what is cited: that of the version shown, where it was accepted,
 *  and that of the question's own conclusion. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const claimsOf = (question: string, version: string | null, project: string | null): readonly Side[] => [
  ...(version === null ? [] : [{ claim: { question, version } }]),
  ...(project === null ? [] : [{ conclusion: { question, project } }]),
];

/** What is asked to show a basis; the same as it is asked and as its answers are found again. */
const wantedIn = (basis: Basis, every: boolean, claims: readonly Side[]): readonly Wanted[] =>
  wantedFor(shownOf(basis.legs, every), claims);
export const sidesIn = (basis: Basis, every: boolean, claims: readonly Side[]): readonly Side[] =>
  sidesOf(shownOf(basis.legs, every), claims);

/** The questions this one names: those it was divided into, the one it was divided from and that one's others. */
const NAMED = 40;
export const questionsNamedIn = ({ origin, dividedInto }: Question): readonly string[] =>
  [
    ...dividedInto,
    ...(origin.from === "division" ? [...(origin.parent === null ? [] : [origin.parent]), ...origin.siblings] : []),
  ].slice(0, NAMED);
/** What the question is about, by the ids the registry names. */
export const entitiesOf = ({ about }: Question): readonly string[] =>
  about.flatMap((one) => ("entity" in one ? [one.entity] : []));
/** The most of those it is about that are told apart from another of the name at once. */
const APART = 20;
/** Those of them that share a name with another of them. */
// canon:b2hfhj — There is one entity per person across every role and every source
export const alikeAmong = (told: Told): readonly string[] =>
  told.of !== "labels"
    ? []
    : alikeIn(told.labels.flatMap(({ id, label }) => (label === null ? [] : [{ id, label, aliases: [] }])))
        .slice(0, APART)
        .map(({ id }) => id);

/** What is asked for a question as it is read: what its live basis rests on, and what its head names. */
export const claimsWith = (question: Question, project: string | null): readonly Side[] =>
  claimsOf(question.question, question.conclusion?.version ?? null, project);
function wantedBy(question: Question, every: boolean, project: string | null): readonly Wanted[] {
  const entities = entitiesOf(question);
  const all = [
    ...wantedIn(question.basis, every, claimsWith(question, project)),
    ...questionsNamedIn(question).map(questionAsk),
    ...(entities.length === 0 ? [] : [labelsAsk(entities)]),
    ...question.about.flatMap((one) => ("document" in one ? [documentAsk(one.document)] : [])),
    ...(question.publishedIn.length === 0 ? [] : [publishedAsk(question.question)]),
    ...question.documentsAside.map(({ document }) => documentAsk(document)),
    ...[question.askedIn, ...question.waits.map(({ setIn }) => setIn)].flatMap((one) =>
      one === null || one === project ? [] : [projectAsk(one)],
    ),
  ];
  return [...new Map(all.map((one) => [one.key, one])).values()];
}

type Suggested = Pick<Listed, "suggested">;
/** Whether a reading was suggested and nobody has taken it up. */
export const isUntaken = ({ suggested }: Suggested): boolean => suggested?.uptake === null;
/** By what a reading is asked for: its name, or, until somebody takes it up, its proposal's id, since another may have
 *  the name that was suggested. */
export const addressOf = ({ name, suggested }: Suggested & Pick<Listed, "name">): string =>
  suggested?.uptake === null ? String(suggested.proposal) : name;
/** Whether one was suggested and set aside: it stands apart from the other readings, and is none of them. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const isSetAside = (one: Pick<Listed, "suggested" | "state">): boolean =>
  isUntaken(one) && one.state === "rejected";
/** Forgets a suggested reading where the page holds its proposal's id: it has another address once it is decided on. */
export const forgetting = (
  { reading, compare, without }: Memory,
  proposal: string,
): Partial<Pick<Memory, "reading" | "compare" | "without" | "again">> => ({
  again: null,
  ...(reading?.version === proposal && { reading: null }),
  ...((compare?.first === proposal || compare?.second === proposal) && { compare: null }),
  ...(without?.version === proposal && { without: null }),
});

/** The readings that are listed, each with its strength: not those a member rejected or put out of sight, until asked,
 *  and never a suggestion set aside. */
const READINGS = 20;
export const listedIn = ({ everyReading, moreReadings }: Memory, all: readonly Listed[]): readonly Listed[] =>
  all
    .filter((one) => !isSetAside(one) && (everyReading || (!one.hidden && one.state !== "rejected")))
    .slice(0, READINGS * (1 + moreReadings));

/** The readings listed that were suggested, and that nobody has decided on. */
export const isWaiting = (one: Listed): boolean => isUntaken(one) && one.state === "suggested";
export const waitingIn = (memory: Memory, all: readonly Listed[]): readonly Listed[] =>
  listedIn(memory, all).filter(isWaiting);

/** The claims of the readings listed, and the conclusions of the projects that draw on the question with the claims they
 *  took over, as `marksOn` is asked for them; the same as they are asked and as the answers are found again. */
// canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
export const claimSides = (question: string, memory: Memory, all: readonly Listed[]): readonly Side[] =>
  listedIn(memory, all).flatMap((one) =>
    one.claim === null ? [] : [{ claim: { question, version: addressOf(one) } }],
  );
export const conclusionSides = (question: string, { items }: Answer<"drawingsOf">): readonly Side[] =>
  items
    .flatMap(({ project, drawing }) =>
      drawing?.concluded == null ? [] : sidesOfConclusion(question, project, drawing.stands?.version ?? null),
    )
    .slice(0, MARKED_AT_ONCE);
/** A project's conclusion, and the claim of the version it stands on: what is marked beside that holds for it too. */
export const sidesOfConclusion = (question: string, project: string, version: string | null): readonly Side[] => [
  { conclusion: { question, project } },
  ...(version === null ? [] : [{ claim: { question, version } }]),
];
const marksAsked = (sides: readonly Side[]): readonly Ask<Answer<"marksOn">>[] =>
  sides.length === 0 ? [] : [look(OPS.marksOn, { sides })];

/** What a hunch names: the two things it joins, and what else it is about. */
type Joining = {
  readonly joins: { readonly from: Matter; readonly to: Matter } | null;
  readonly about: readonly Matter[];
};
const namedBy = ({ joins, about }: Joining): readonly Matter[] => [
  ...(joins === null ? [] : [joins.from, joins.to]),
  ...about,
];
const namedInHunches = ({ items }: Answer<"hypotheses">) => mattersWanted(items.flatMap(namedBy));
const namedInProposals = (all: Answer<"openHypothesisProposals">) =>
  mattersWanted(all.flatMap(({ proposal }) => [...namedBy(proposal), ...proposal.from.map(({ matter }) => matter)]));
/** The leg of the question's own evidence that cites what exploring found, where it was cited after the find was set aside
 *  and on the side that the find bears. */
export const citedSince = ({ basis }: Question, { found, signal, setAside }: Found): Leg | null =>
  basis.legs.find((leg) => {
    const target = targetOf(leg);
    const cites =
      target.kind === "content"
        ? target.document
        : target.kind === "inquiry"
          ? target.inquiry
          : target.kind === "standard"
            ? target.norm
            : target.kind === "calculation"
              ? target.calculation
              : target.kind === "occurrence"
                ? target.obligation
                : null;
    return (
      setAside !== null &&
      cites === String(found) &&
      Date.parse(leg.at) > Date.parse(setAside.at) &&
      (signal.bears === "unclear" || leg.role === signal.bears)
    );
  }) ?? null;
type Found = Answer<"finds">["items"][number];
const namedInFinds = ({ items }: Answer<"finds">) =>
  mattersWanted(items.flatMap(({ found, heldLater }) => [found, heldLater ?? []].flat().map((record) => ({ record }))));
const namedInWeighing = ({ items }: Answer<"weighSideBySide">) =>
  mattersWanted(items.flatMap(({ weighed }) => ("leg" in weighed ? [] : [weighed])));
const namedInMoves = ({ causes, closed }: Answer<"reevaluationOf">) =>
  wantedOnly(
    [...causes, ...closed.map(({ cause }) => cause)].flatMap(({ target }) =>
      target === null ? [] : [target as unknown as Target],
    ),
  );
const namedInDrawings = ({ items }: Answer<"drawingsOf">) => items.map(({ project }) => projectAsk(project));
const namedInSteps = ({ items }: Answer<"steps">) =>
  [...new Set(items.flatMap(({ takenIn }) => takenIn ?? []))].map(projectAsk);
/** The questions that rest on this one, each once, with whether any of its legs still counts as resting here. */
export const restingHere = ({ items }: Answer<"restingOn">): ReadonlyMap<string, boolean> =>
  items.reduce(
    (all, { question, live }) => all.set(question, live || all.get(question) === true),
    new Map<string, boolean>(),
  );
const namedInResting = (all: Answer<"restingOn">) => [...restingHere(all).keys()].map(questionAsk);
const namedInOthers = ({ items }: Answer<"reevaluations">) => items.map(({ question }) => questionAsk(question));

/** The steps that this question is suggested to refer to. */
export const stepsNamedIn = (all: Answer<"openStepProposals">): readonly string[] => [
  ...new Set(all.flatMap(({ proposal }) => (proposal.propose === "refer" ? [proposal.step] : []))),
];
/** Whether there may be more suggestions open on the question than were read, since each asking answers so many. */
export const isCutShort = (all: readonly unknown[]): boolean => all.length >= MANY;

/** An answer whose things are named by what was asked of it, with how each is found again. */
const NAMES = {
  hunches: namedInHunches,
  proposed: namedInProposals,
  proposedAside: namedInProposals,
  findsAside: namedInFinds,
  weighed: namedInWeighing,
  moved: namedInMoves,
  drawings: namedInDrawings,
  steps: namedInSteps,
  resting: namedInResting,
  movedElsewhere: namedInOthers,
} as const;
type Namer = keyof typeof NAMES;
type GivenTo<Name extends Namer> = Parameters<(typeof NAMES)[Name]>[0];
const withNames = <Name extends Namer>(name: Name, ask: Ask<GivenTo<Name>>): Ask<Naming<GivenTo<Name>>> =>
  each(ask, (answer) => (NAMES[name] as (answer: GivenTo<Name>) => readonly Wanted[])(answer).map((one) => one.ask));
/** What was read of the things that an answer names. */
export const knownIn = <Name extends Namer>(name: Name, { given, each: told }: Naming<GivenTo<Name>>): Known =>
  knownOf((NAMES[name] as (answer: GivenTo<Name>) => readonly Wanted[])(given), told);

/** The documents that the question cites passages of, and those of them whose themes are looked up. */
export const DOCUMENTS = 25;
export const documentsCited = ({ basis }: Question): readonly string[] => [
  ...new Set(
    basis.legs.flatMap((leg) => {
      const target = targetOf(leg);
      return target.kind === "content" && target.document.startsWith("INFO-") ? [target.document] : [];
    }),
  ),
];

type Asked = { readonly [Name in keyof Reads]?: Ask<Reads[Name]> };

/** Where the member looks for something to cite: what is marked already, the words of documents, documents by their
 *  names, the team's questions, rules, duties and calculations. */
const LANES: readonly string[] = [
  "content",
  "passages",
  "documents",
  "question_reading",
  "norms",
  "obligations",
  "analysis",
];
const FOUND = 50;
/** What is asked while the member looks for something to cite, or says which part of it they mean. */
function toCite(memory: Memory): Asked {
  const { citing, imported } = memory;
  const picked = citing?.picked ?? null;
  return {
    ...(citing !== null &&
      picked === null &&
      citing.words !== "" && {
        found: look(OPS.search, {
          ask: {
            query: citing.words,
            within: { in: "whole", from: null },
            only: null,
            lanes: LANES,
            on: null,
            join: null,
          },
          after: null,
          limit: FOUND,
        }),
      }),
    ...(picked?.is === "document" && {
      pieces: each(look(OPS.contentOfDocument, { document: picked.id, after: null, limit: AT_FIRST }), ({ items }) =>
        items.map(({ document, address }) => look(OPS.readContent, { document, address })),
      ),
    }),
    ...(picked?.is === "piece" && {
      piece: look(OPS.readContent, { document: picked.document, address: picked.address }),
    }),
    ...(picked?.is === "rule" && { rule: look(OPS.readNorm, { norm: picked.id }) }),
    ...(picked?.is === "duty" && {
      times: look(OPS.occurrencesOf, { obligation: picked.id, asOf: picked.at, from: null, to: null }),
    }),
    ...(picked?.is === "question" && { other: look(OPS.readQuestion, { question: picked.id }) }),
    cases: look(OPS.importedCases, { after: pageAt(onwardIn(memory, "cases")), limit: MANY }),
    ...(imported.case !== null && {
      editions: look(OPS.importedEditions, { imported: imported.case, after: null, limit: MANY }),
    }),
    ...(imported.case !== null &&
      imported.edition !== null && {
        findings: look(OPS.importedFindings, {
          at: { imported: imported.case, edition: imported.edition },
          after: null,
          limit: MANY,
        }),
      }),
  };
}

/** A newer copy of a document, with how the passage cited stands there. */
type Copy = Answer<"newerCopiesNoticed">[number];
/** How many pieces of a newer copy's text are read from where it is most like what is cited. */
const PIECES = 3;
type Place = Extract<Copy["survives"], { readonly at: unknown }>["at"];
/** Where a newer copy has the passage or what is most like it, `null` where nowhere, where it stands as it stood, or
 *  where that can't be told. */
export const placeIn = ({ survives }: Pick<Copy, "survives">): Place | null =>
  survives !== null && "at" in survives ? survives.at : null;
/** What is asked of newer copies: each document, and then the words of each that has a place like the passage. */
const copiesAsked = (copies: readonly Copy[]): Ask<Told>[] => [
  ...copies.map(({ document }) => documentAsk(document).ask),
  ...copies.flatMap((copy) => {
    const place = placeIn(copy);
    return place === null
      ? []
      : [
          taken(look(OPS.readText, { document: copy.document, from: { place }, limit: PIECES }), (read) => ({
            of: "words" as const,
            read,
          })),
        ];
  }),
];
/** What came of that, copy by copy: its document, and its words where they were asked for. */
export const copiesRead = <One extends Copy>(copies: readonly One[], read: readonly Reading<Told>[]) => {
  const placed = copies.filter((copy) => placeIn(copy) !== null);
  return copies.map((copy, at) => ({
    ...copy,
    held: valueIn(read[at]),
    words: placeIn(copy) === null ? null : asked(read[copies.length + placed.indexOf(copy)]),
  }));
};

/** What is asked of the one passage that the member looks into: the parts inside it that the record points at, or whether
 *  the newer copies of its document hold it, with those the record gave notice of. */
function into(question: string, { doing }: Memory): Asked {
  if (doing === null) return {};
  const { leg, version, what, document, address } = doing;
  return what === "inside"
    ? { inside: look(OPS.narrowerParts, { question, version, leg }) }
    : {
        newer: each(look(OPS.newerCopiesOf, { document, address }), ({ newer }) => copiesAsked(newer)),
        noticed: each(look(OPS.newerCopiesNoticed, { question, version, leg }), copiesAsked),
      };
}

/** What each act of taking something back rested on, so that it can be put back by its words. */
export const takenBack = ({ items }: Answer<"questionHistory">): readonly Leg[] =>
  items.flatMap(({ did, leg, target }) =>
    did === "leg_withdrawn" && leg !== null && target !== null
      ? [
          {
            leg,
            target,
            role: "cuts_against",
            readInPart: false,
            wordsWider: false,
            inherits: null,
            conditions: [],
          } as unknown as Leg,
        ]
      : [],
  );
export const removedKnown = ({ given, each: read }: Naming<Answer<"questionHistory">>): Known =>
  knownOf(wantedFor(takenBack(given), []), read);

const FEW = 50;
/** What is asked of the thinking around a question: its hunches, what relies on it, what moved under it and the work
 *  toward it. */
function around(question: string, project: string | null, memory: Memory, now: () => number): Asked {
  const { beside, besideTurned, elsewhere, persons, alike, takenBack } = memory;
  const page = (list: Onward) => ({ after: pageAt(onwardIn(memory, list)), limit: MANY });
  const open = (list: Onward) => ({ question, request: null, ...page(list) });
  const aside = (list: Onward) => ({ ...open(list), aside: true });
  const withSteps = (ask: Ask<Answer<"openStepProposals">>) =>
    each(ask, (all) => stepsNamedIn(all).map((step) => look(OPS.readStep, { step })));
  return {
    offeredAside: look(OPS.openSuggestedVersions, aside("offeredAside")),
    proposedAside: withNames("proposedAside", look(OPS.openHypothesisProposals, aside("proposedAside"))),
    stepsAside: withSteps(look(OPS.openStepProposals, aside("stepsAside"))),
    dismissed: each(look(OPS.dismissedSuggestions, { questions: [question] }), (all) =>
      all.map(({ document }) => documentAsk(document).ask),
    ),
    findsAside: withNames("findsAside", look(OPS.finds, { questions: [question], aside: true, ...page("findsAside") })),
    ...(memory.again !== null && { again: versionAsk(question, memory.again, memory.every, project) }),
    offered: look(OPS.openSuggestedVersions, open("offered")),
    suggestedVersions: each(look(OPS.versionsOf, { question, after: null, limit: MANY }), ({ items }) =>
      waitingIn(memory, items).map((one) => versionAsk(question, addressOf(one), memory.every, project)),
    ),
    claimMarks: each(look(OPS.versionsOf, { question, after: null, limit: MANY }), ({ items }) =>
      marksAsked(claimSides(question, memory, items)),
    ),
    conclusionMarks: each(look(OPS.drawingsOf, { question, after: null, limit: MANY }), (all) =>
      marksAsked(conclusionSides(question, all)),
    ),
    drawings: withNames("drawings", look(OPS.drawingsOf, { question, after: null, limit: MANY })),
    resting: withNames("resting", look(OPS.restingOn, { on: question, after: null, limit: MANY })),
    hunches: withNames("hunches", look(OPS.hypotheses, { question, withdrawn: takenBack, after: null, limit: MANY })),
    proposed: withNames("proposed", look(OPS.openHypothesisProposals, open("proposed"))),
    notes: look(OPS.notes, { after: null, limit: MANY }),
    ...(beside !== null && {
      weighed: withNames(
        "weighed",
        look(OPS.weighSideBySide, { question, hypotheses: beside, after: pageAt(besideTurned), limit: FEW }),
      ),
    }),
    ...(persons !== null && {
      persons: askPersons(
        look(OPS.personsNamed, { text: persons.words, subjects: persons.also.map((entity) => ({ entity })) }),
        now,
      ),
    }),
    moved: withNames("moved", look(OPS.reevaluationOf, { question })),
    ...(elsewhere !== null && {
      movedElsewhere: withNames(
        "movedElsewhere",
        look(OPS.reevaluations, { project, after: pageAt(elsewhere), limit: READINGS }),
      ),
    }),
    steps: withNames(
      "steps",
      look(OPS.steps, { which: { of: "question", question }, states: null, after: null, limit: FEW }),
    ),
    stepsProposed: withSteps(look(OPS.openStepProposals, open("stepsProposed"))),
    ...(alike !== null && { alike: look(OPS.alikeSteps, { work: alike.work }) }),
    checks: look(OPS.checksOf, { of: { kind: "question", id: question } }),
    ...(memory.themes && {
      themed: each(look(OPS.readQuestion, { question }), (read) =>
        documentsCited(read)
          .slice(0, DOCUMENTS)
          .map((document) =>
            each(look(OPS.themesOf, { document }), ({ themes }) =>
              themes.slice(0, DOCUMENTS).map((theme) => look(OPS.readTheme, { theme, limit: MANY })),
            ),
          ),
      ),
      themes: look(OPS.themes, { words: null, after: null, limit: MANY }),
    }),
  };
}

/** A version by its address (`addressOf`), with what it cites. */
const versionAsk = (question: string, address: string, every: boolean, project: string | null): Ask<Naming<Version>> =>
  each(look(OPS.readVersion, { question, version: address }), ({ basis }) =>
    wantedIn(basis, every, claimsOf(question, address, project)).map(({ ask }) => ask),
  );

export function asks(address: Address, memory: Memory, now: () => number): Asked {
  const question = address.subject ?? "";
  const project = address.within;
  const { reading, every, without, turned } = memory;
  const strength = (version: string | null): Ask<Strength> =>
    look(OPS.strengthOf, { question, version, asPublished: false });
  const version = (name: string) => versionAsk(question, name, every, project);
  const chosen = reading?.version ?? null;
  const history = look(OPS.questionHistory, { question, after: null, limit: ACTS });
  const bearing = (version: string | null) => look(OPS.statementsBearing, { question, version, project });
  const leaning = (version: string | null) => look(OPS.hunchesToClear, { question, version });
  return {
    ...toCite(memory),
    ...into(question, memory),
    ...around(question, project, memory, now),
    askedWork: askAsked({ kind: "question", id: question }, memory.askedWork),
    ...(memory.concluding.version !== null && {
      concludingOn: version(memory.concluding.version),
      concludingStrength: strength(memory.concluding.version),
    }),
    bearing: bearing(chosen),
    leaning: leaning(chosen),
    court: look(OPS.courtNotice, {}),
    suggestions: each(look(OPS.heldSuggestions, { question }), (all) =>
      all.map(({ document }) => documentAsk(document).ask),
    ),
    ...(memory.removed && {
      removed: each(history, (acts) => wantedFor(takenBack(acts), []).map(({ ask }) => ask)),
    }),
    question: each(look(OPS.readQuestion, { question }), (read) =>
      wantedBy(read, every, project).map(({ ask }) => ask),
    ),
    // Nothing more is asked where no two of them share a name.
    aboutApart: each(look(OPS.readQuestion, { question }), (read) => {
      const ids = entitiesOf(read);
      return ids.length < 2
        ? []
        : [each(labelsAsk(ids).ask, (told) => alikeAmong(told).map((id) => askChosen(id, now)))];
    }),
    strength: strength(null),
    versions: each(look(OPS.versionsOf, { question, after: null, limit: MANY }), ({ items }) =>
      listedIn(memory, items).map((one) => strength(addressOf(one))),
    ),
    ...(memory.compare !== null && {
      compared: look(OPS.compareVersionsOf, { question, ...memory.compare }),
      ...(memory.compare.first !== null && { comparedWith: version(memory.compare.first) }),
    }),
    history,
    ...(turned.length > 0 && {
      earlier: look(OPS.questionHistory, { question, after: pageAt(turned), limit: ACTS }),
    }),
    ...(chosen !== null && { chosen: version(chosen), chosenStrength: strength(chosen) }),
    ...(project !== null && {
      project: look(OPS.projectStanding, { project }),
      bar: look(OPS.projectBar, { project, after: null, limit: 1 }),
      stance: each(
        look(OPS.readStance, { project, question, after: null, limit: MANY }),
        (given): readonly Ask<StoodOn>[] => {
          const { stands } = given.stance;
          return [
            ...(stands === null
              ? []
              : [
                  taken(version(stands.version), (read) => ({ of: "version" as const, version: read })),
                  taken(strength(stands.version), (read) => ({ of: "strength" as const, strength: read })),
                  taken(bearing(stands.version), (read) => ({ of: "bearing" as const, bearing: read })),
                  taken(leaning(stands.version), (read) => ({ of: "leaning" as const, leaning: read })),
                ]),
          ];
        },
      ),
    }),
    ...(without !== null && {
      whatIf: look(OPS.whatIf, { question, version: without.version, without: without.legs, grounds: null }),
    }),
  };
}

/** The reading that stands before the member: which version, `null` for the question as it stands now; what it rests on
 *  and what was read of that; and its strength. */
export type Shown = {
  /** Its address (`addressOf`); what it is called stands in `account`. */
  readonly version: string | null;
  /** The version itself, `null` for the question as it stands now. */
  readonly account: Version | null;
  readonly basis: Basis;
  readonly known: Known;
  readonly claims: readonly Side[];
  readonly strength: Reading<Strength>;
  readonly bearing: Reading<Bearing>;
  readonly leaning: Reading<Leaning>;
  /** Of the question as it stands now, shown in place of a version that couldn't be read: what came of reading that. */
  readonly inPlaceOf: Reading<never> | null;
};

/** Which reading is shown: the one the member chose, else the one the project stands on, else the question as it stands
 *  now. That stands in the place of a version that can't be read too, such as one removed for good, since the project's
 *  conclusion and every act on the question hang on neither. While the project's own stance or the version is still being
 *  read, so is the reading; a project that takes no version, or doesn't draw on the question, reads it as it is. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export function readingShown(view: QuestionView, question: Naming<Question>): Reading<Shown> {
  const { address, memory, readings } = view;
  const { every } = memory;
  const project = address.within;
  type Of = Pick<Shown, "strength" | "bearing" | "leaning">;
  const live = (inPlaceOf: Shown["inPlaceOf"]): Reading<Shown> => ({
    is: "read",
    value: {
      version: null,
      account: null,
      basis: question.given.basis,
      known: headKnown(view, question),
      claims: claimsWith(question.given, project),
      strength: readings.strength,
      bearing: readings.bearing,
      leaning: readings.leaning,
      inPlaceOf,
    },
  });
  const of = (read: Reading<Naming<Version>> | undefined, beside: Of): Reading<Shown> => {
    if (read === undefined || read.is === "waiting") return { is: "waiting" };
    if (read.is !== "read") return live(read);
    const { given, each: told } = read.value;
    const version = addressOf(given);
    const claims = claimsOf(question.given.question, version, project);
    return {
      is: "read",
      value: {
        version,
        account: given,
        basis: given.basis,
        known: knownOf(wantedIn(given.basis, every, claims), told),
        claims,
        ...beside,
        inPlaceOf: null,
      },
    };
  };
  const { bearing, leaning } = readings;
  if (memory.reading !== null && memory.reading.version !== null)
    return of(readings.chosen, { strength: readings.chosenStrength ?? { is: "waiting" }, bearing, leaning });
  if (memory.reading === null && project !== null) {
    const { stance } = readings;
    if (stance === undefined || stance.is === "waiting") return { is: "waiting" };
    if (stance.is === "read" && stance.value.given.stance.stands !== null) {
      const { each: told } = stance.value;
      const version = stoodOn(told[0], "version");
      return of(version.is === "read" ? { is: "read", value: version.value.version } : version, {
        strength: through(stoodOn(told[1], "strength"), ({ strength }) => strength),
        bearing: through(stoodOn(told[2], "bearing"), (one) => one.bearing),
        leaning: through(stoodOn(told[3], "leaning"), (one) => one.leaning),
      });
    }
  }
  return live(null);
}
const through = <T, U>(reading: Reading<T>, by: (value: T) => U): Reading<U> =>
  reading.is === "read" ? { is: "read", value: by(reading.value) } : reading;
/** What was read of the version a project stands on, of one kind. */
export function stoodOn<Of extends StoodOn["of"]>(
  reading: Reading<StoodOn> | undefined,
  of: Of,
): Reading<Extract<StoodOn, { readonly of: Of }>> {
  if (reading === undefined) return { is: "waiting" };
  if (reading.is !== "read") return reading;
  return reading.value.of === of
    ? { is: "read", value: reading.value as Extract<StoodOn, { readonly of: Of }> }
    : { is: "waiting" };
}
/** What was read of a project's stance that is of one kind, wherever it stands among the rest. */
export const readOf = <Of extends StoodOn["of"]>(
  all: readonly Reading<StoodOn>[],
  of: Of,
): readonly Extract<StoodOn, { readonly of: Of }>[] =>
  all.flatMap((one) => {
    const read = stoodOn(one, of);
    return read.is === "read" ? [read.value] : [];
  });
/** What was read of all that a version read by itself rests on. */
export const knownOfVersion = (
  { given, each: told }: Naming<Version>,
  question: string,
  every: boolean,
  project: string | null,
): Known => knownOf(wantedIn(given.basis, every, claimsOf(question, addressOf(given), project)), told);
/** What was read of all that the question itself names. */
export const headKnown = ({ address, memory }: QuestionView, { given, each: told }: Naming<Question>): Known =>
  knownOf(wantedBy(given, memory.every, address.within), told);

/** Where the project stands on the question, `null` where it was opened from none or that isn't read. */
export const stanceIn = ({ readings }: QuestionView): Stance | null => valueIn(readings.stance)?.given ?? null;
/** What the project the question was opened from is called, `null` where that isn't known. */
export const projectName = ({ readings }: QuestionView): string | null => valueIn(readings.project)?.name ?? null;
