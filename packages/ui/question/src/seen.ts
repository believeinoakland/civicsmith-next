// What this screen reads and remembers, and which reading of the question stands before the member.

import {
  type Address,
  type Arguments,
  type Ask,
  each,
  look,
  type OpRef,
  type Phrase,
  type Reading,
  type ScreenView,
  taken,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { pageAt, type Turned, valueIn } from "./parts.ts";
import {
  documentAsk,
  type Known,
  knownOf,
  type Leg,
  labelsAsk,
  projectAsk,
  questionAsk,
  type Side,
  sidesOf,
  type Told,
  type Wanted,
  wantedFor,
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
  readonly question: Naming<Question>;
  /** Its strength as it stands now, by no version. */
  readonly strength: Strength;
  /** The version the member chose to see, and its strength. */
  readonly chosen: Naming<Version>;
  readonly chosenStrength: Strength;
  readonly versions: Answer<"versionsOf">;
  /** The project the question was opened from: its name, its bar, and where it stands on the question. */
  readonly project: Answer<"projectStanding">;
  readonly bar: Answer<"projectBar">;
  readonly stance: { readonly given: Stance; readonly each: readonly Reading<StoodOn>[] };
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
  readonly noticed: Answer<"newerCopiesNoticed">;
  /** What was done to it lately, with what each thing taken back rested on. */
  readonly removed: Naming<Answer<"questionHistory">>;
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
    }
  | { readonly is: "piece"; readonly document: string; readonly address: string }
  | {
      readonly is: "document" | "question" | "rule" | "calculation" | "duty";
      readonly id: string;
      readonly name: string;
      readonly at: string;
    };

export type Memory = {
  /** The reading the member chose to see, `version` being `null` for the question as it stands now; `null` until they
   *  chose, when the one the project stands on is shown. */
  readonly reading: { readonly version: string | null } | null;
  /** Whether all that is cited is shown, and not the first of it alone. */
  readonly every: boolean;
  /** What the member takes as wrong, to see what would be left, and in which reading. */
  readonly without: { readonly version: string | null; readonly legs: readonly string[] } | null;
  readonly turned: Turned;
  /** What the member looks for and picked to cite; `null` until they begin. */
  readonly citing: { readonly words: string; readonly picked: Picked | null } | null;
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
  /** The acts that were refused because something they cite is limited, by their keys. */
  readonly limited: readonly string[];
  /** How many acts were done with a form of this screen: each begins blank again after it. */
  readonly done: number;
};
export const BEGINS: Memory = {
  reading: null,
  every: false,
  without: null,
  turned: [],
  citing: null,
  imported: { case: null, edition: null },
  doing: null,
  sets: null,
  regrouping: false,
  unfit: null,
  removed: false,
  limited: [],
  done: 0,
};

export type QuestionView = ScreenView<Reads, Memory>;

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

/** What is asked for a question as it is read: what its live basis rests on, and what its head names. */
const claimsWith = (question: Question, project: string | null): readonly Side[] =>
  claimsOf(question.question, question.conclusion?.version ?? null, project);
function wantedBy(question: Question, every: boolean, project: string | null): readonly Wanted[] {
  const entities = entitiesOf(question);
  const all = [
    ...wantedIn(question.basis, every, claimsWith(question, project)),
    ...questionsNamedIn(question).map(questionAsk),
    ...(entities.length === 0 ? [] : [labelsAsk(entities)]),
    ...question.about.flatMap((one) => ("document" in one ? [documentAsk(one.document)] : [])),
    ...question.documentsAside.map(({ document }) => documentAsk(document)),
    ...[question.askedIn, ...question.waits.map(({ setIn }) => setIn)].flatMap((one) =>
      one === null || one === project ? [] : [projectAsk(one)],
    ),
  ];
  return [...new Map(all.map((one) => [one.key, one])).values()];
}

type Asked = { readonly [Name in keyof Reads]?: Ask<Reads[Name]> };

/** Where the member looks for something to cite: what is marked already, the words of documents, documents by their
 *  names, the team's questions, rules, duties and calculations. */
const LANES: readonly string[] = ["content", "passages", "documents", "team", "norms", "obligations", "analysis"];
const FOUND = 50;
/** What is asked while the member looks for something to cite, or says which part of it they mean. */
function toCite({ citing, imported }: Memory): Asked {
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
    cases: look(OPS.importedCases, { after: null, limit: MANY }),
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

/** What is asked of the one passage that the member looks into: the parts inside it that the record points at, or whether
 *  the newer copies of its document hold it, with those the record gave notice of. */
function into(question: string, { doing }: Memory): Asked {
  if (doing === null) return {};
  const { leg, version, what, document, address } = doing;
  return what === "inside"
    ? { inside: look(OPS.narrowerParts, { question, version, leg }) }
    : {
        newer: each(look(OPS.newerCopiesOf, { document, address }), ({ newer }) =>
          newer.map((copy) => documentAsk(copy.document).ask),
        ),
        noticed: look(OPS.newerCopiesNoticed, { question, version, leg }),
      };
}

/** What each act of taking something back rested on, so that it can be put back by its words. */
export const takenBack = ({ items }: Answer<"questionHistory">): readonly Leg[] =>
  items.flatMap(({ did, leg, target }) =>
    did === "leg_withdrawn" && leg !== null && target !== null
      ? [{ leg, target, role: "cuts_against", readInPart: false, wordsWider: false, inherits: null } as unknown as Leg]
      : [],
  );
export const removedKnown = ({ given, each: read }: Naming<Answer<"questionHistory">>): Known =>
  knownOf(wantedFor(takenBack(given), []), read);

export function asks(address: Address, memory: Memory): Asked {
  const question = address.subject ?? "";
  const project = address.within;
  const { reading, every, without, turned } = memory;
  const strength = (version: string | null): Ask<Strength> =>
    look(OPS.strengthOf, { question, version, asPublished: false });
  const version = (name: string): Ask<Naming<Version>> =>
    each(look(OPS.readVersion, { question, version: name }), ({ basis }) =>
      wantedIn(basis, every, claimsOf(question, name, project)).map(({ ask }) => ask),
    );
  const chosen = reading?.version ?? null;
  const history = look(OPS.questionHistory, { question, after: null, limit: ACTS });
  const bearing = (version: string | null) => look(OPS.statementsBearing, { question, version, project });
  const leaning = (version: string | null) => look(OPS.hunchesToClear, { question, version });
  return {
    ...toCite(memory),
    ...into(question, memory),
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
    strength: strength(null),
    versions: look(OPS.versionsOf, { question, after: null, limit: MANY }),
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
        ({ stance }): readonly Ask<StoodOn>[] =>
          stance.stands === null
            ? []
            : [
                taken(version(stance.stands.version), (read) => ({ of: "version" as const, version: read })),
                taken(strength(stance.stands.version), (read) => ({ of: "strength" as const, strength: read })),
                taken(bearing(stance.stands.version), (read) => ({ of: "bearing" as const, bearing: read })),
                taken(leaning(stance.stands.version), (read) => ({ of: "leaning" as const, leaning: read })),
              ],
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
  readonly version: string | null;
  /** The version itself, `null` for the question as it stands now. */
  readonly account: Version | null;
  readonly basis: Basis;
  readonly known: Known;
  readonly claims: readonly Side[];
  readonly strength: Reading<Strength>;
  readonly bearing: Reading<Bearing>;
  readonly leaning: Reading<Leaning>;
};

/** Which reading is shown: the one the member chose, else the one the project stands on, else the question as it stands
 *  now. Where the project's own stance is still being read, or where it can't be read, that is so of the reading too,
 *  unless the member chose one; a project that takes no version, or doesn't draw on the question, reads it as it is. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export function readingShown(view: QuestionView, question: Naming<Question>): Reading<Shown> {
  const { address, memory, readings } = view;
  const { every } = memory;
  const project = address.within;
  type Of = Pick<Shown, "strength" | "bearing" | "leaning">;
  const of = (read: Reading<Naming<Version>> | undefined, beside: Of): Reading<Shown> => {
    if (read === undefined) return { is: "waiting" };
    if (read.is !== "read") return read;
    const { given, each: told } = read.value;
    const claims = claimsOf(question.given.question, given.name, project);
    return {
      is: "read",
      value: {
        version: given.name,
        account: given,
        basis: given.basis,
        known: knownOf(wantedIn(given.basis, every, claims), told),
        claims,
        ...beside,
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
  return {
    is: "read",
    value: {
      version: null,
      account: null,
      basis: question.given.basis,
      known: headKnown(view, question),
      claims: claimsWith(question.given, project),
      strength: readings.strength,
      bearing,
      leaning,
    },
  };
}
const through = <T, U>(reading: Reading<T>, by: (value: T) => U): Reading<U> =>
  reading.is === "read" ? { is: "read", value: by(reading.value) } : reading;
/** What was read of the version a project stands on, of one kind. */
function stoodOn<Of extends StoodOn["of"]>(
  reading: Reading<StoodOn> | undefined,
  of: Of,
): Reading<Extract<StoodOn, { readonly of: Of }>> {
  if (reading === undefined) return { is: "waiting" };
  if (reading.is !== "read") return reading;
  return reading.value.of === of
    ? { is: "read", value: reading.value as Extract<StoodOn, { readonly of: Of }> }
    : { is: "waiting" };
}
/** What was read of all that the question itself names. */
export const headKnown = ({ address, memory }: QuestionView, { given, each: told }: Naming<Question>): Known =>
  knownOf(wantedBy(given, memory.every, address.within), told);

/** Where the project stands on the question, `null` where it was opened from none or that isn't read. */
export const stanceIn = ({ readings }: QuestionView): Stance | null => valueIn(readings.stance)?.given ?? null;
/** What the project the question was opened from is called, `null` where that isn't known. */
export const projectName = ({ readings }: QuestionView): string | null => valueIn(readings.project)?.name ?? null;
