// What this screen reads and remembers, and which reading of the question stands before the member.

import { type Address, type Ask, each, look, type Reading, type ScreenView, taken } from "@civicsmith/ui-shell";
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
  | { readonly of: "strength"; readonly strength: Strength };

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
};
export const BEGINS: Memory = { reading: null, every: false, without: null, turned: [] };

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
    ...(question.askedIn === null || question.askedIn === project ? [] : [projectAsk(question.askedIn)]),
  ];
  return [...new Map(all.map((one) => [one.key, one])).values()];
}

export function asks(address: Address, memory: Memory): { readonly [Name in keyof Reads]?: Ask<Reads[Name]> } {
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
  return {
    question: each(look(OPS.readQuestion, { question }), (read) =>
      wantedBy(read, every, project).map(({ ask }) => ask),
    ),
    strength: strength(null),
    versions: look(OPS.versionsOf, { question, after: null, limit: MANY }),
    history: look(OPS.questionHistory, { question, after: null, limit: ACTS }),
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
};

/** Which reading is shown: the one the member chose, else the one the project stands on, else the question as it stands
 *  now. Where the project's own stance is still being read, or where it can't be read, that is so of the reading too,
 *  unless the member chose one; a project that takes no version, or doesn't draw on the question, reads it as it is. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export function readingShown(view: QuestionView, question: Naming<Question>): Reading<Shown> {
  const { address, memory, readings } = view;
  const { every } = memory;
  const project = address.within;
  const of = (read: Reading<Naming<Version>> | undefined, strength: Reading<Strength> | undefined): Reading<Shown> => {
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
        strength: strength ?? { is: "waiting" },
      },
    };
  };
  if (memory.reading !== null && memory.reading.version !== null) return of(readings.chosen, readings.chosenStrength);
  if (memory.reading === null && project !== null) {
    const { stance } = readings;
    if (stance === undefined || stance.is === "waiting") return { is: "waiting" };
    if (stance.is === "read" && stance.value.given.stance.stands !== null) {
      const [version, strength] = stance.value.each;
      return of(
        version?.is === "read" && version.value.of === "version"
          ? { is: "read", value: version.value.version }
          : version?.is === "read"
            ? undefined
            : version,
        strength?.is === "read" && strength.value.of === "strength"
          ? { is: "read", value: strength.value.strength }
          : strength?.is === "read"
            ? undefined
            : strength,
      );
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
    },
  };
}
/** What was read of all that the question itself names. */
export const headKnown = ({ address, memory }: QuestionView, { given, each: told }: Naming<Question>): Known =>
  knownOf(wantedBy(given, memory.every, address.within), told);

/** Where the project stands on the question, `null` where it was opened from none or that isn't read. */
export const stanceIn = ({ readings }: QuestionView): Stance | null => valueIn(readings.stance)?.given ?? null;
/** What the project the question was opened from is called, `null` where that isn't known. */
export const projectName = ({ readings }: QuestionView): string | null => valueIn(readings.project)?.name ?? null;
