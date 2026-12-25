// What the package declares: itself and its bounds, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type Op, shapes } from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { drafted, fields, listOf, must, orNull, parser, subject, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-inquiry");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const INQUIRY_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-scheduler",
      "kernel-notice",
      "substrate-norms",
      "slice-question-keeping",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** How long a question the machine surfaced waits for a member, in days. */
export const SURFACED_WAITS_DAYS: 30 = 30;

// ---- the ops ----

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. One that opens a question to the team can never be undone, whatever its rung; it
 *  destroys nothing and gives nobody access, so it asks for no password. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: "reversible" | "reasoned",
  neverUndone = false,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone, effectOutside: false },
      asksPassword: false,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

const acknowledged = listOf(text);
const subjects = listOf(subject);
/** How many things one question may be raised from (`SurfacedFrom`). */
const INSTANCES = { least: 1, most: 200 };

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  personsNamed: parser<ArgsOf<typeof C.personsNamed>>(fields({ text, subjects })),
  openQuestion: parser<ArgsOf<typeof C.openQuestion>>(
    fields({
      question: text,
      project: orNull(text),
      about: subjects,
      requirement: orNull(fields({ norm: text, portion: orNull(text) })),
      acknowledged,
      drafted,
    }),
  ),
  surfaceQuestion: parser<ArgsOf<typeof C.surfaceQuestion>>(
    fields({ question: text, about: subjects, from: fields({ instances: listOf(text, INSTANCES), why: text }) }),
  ),
  takeUpQuestion: parser<ArgsOf<typeof C.takeUpQuestion>>(
    fields({ question: text, words: orNull(text), acknowledged }),
  ),
  takeUpForTeam: parser<ArgsOf<typeof C.takeUpForTeam>>(
    fields({ question: text, seen: text, words: orNull(text), reason: text, acknowledged }),
  ),
  rewordQuestion: parser<ArgsOf<typeof C.rewordQuestion>>(
    fields({ question: text, seen: text, words: text, reason: text, acknowledged, drafted }),
  ),
  tieSubjects: parser<ArgsOf<typeof C.tieSubjects>>(
    fields({ question: text, tie: subjects, untie: subjects, reason: orNull(text), acknowledged }),
  ),
  makeTeamQuestion: parser<ArgsOf<typeof C.makeTeamQuestion>>(fields({ question: text, seen: text, reason: text })),
};

const said = shapes.text;
const about = shapes.list(
  "What it is about, each a person, body, office, place or other thing in the registry, or a document. None is an empty list.",
  shapes.either("One of these.", [
    shapes.record("Something in the registry.", { entity: said("Its id.") }),
    shapes.record("A document.", { document: said("Its id.") }),
  ]),
);
export const personsNamed: typeof C.personsNamed = must(
  declareOp({
    ...base,
    name: "persons_named",
    classes: ["interface", "assistant"],
    nature: "look",
    parse: PARSE.personsNamed,
    model: {
      purpose:
        "Finds the people that a text or its subjects may name for whom the record holds no public role, before the text is written.",
      args: shapes.record("The text and what it is about.", {
        text: said("The text, such as a question or an objective."),
        subjects: about,
      }),
    },
  }),
  "the op persons_named",
);
export const surfaceQuestion: typeof C.surfaceQuestion = must(
  declareOp({
    ...base,
    name: "surface_question",
    classes: ["assistant"],
    nature: "propose",
    parse: PARSE.surfaceQuestion,
    model: {
      purpose:
        "Raises a question for members to judge, from things found alike in this run. Raise one question for all that one check found alike, never one for each.",
      args: shapes.record("The question, and what it rose from.", {
        question: said("The question, as one sentence of at most 500 characters."),
        about,
        from: shapes.record("What it rose from.", {
          instances: shapes.list("The ids of what was found alike.", said("An id."), INSTANCES),
          why: said("Why it is worth asking, in at most 2,000 characters."),
        }),
      }),
    },
  }),
  "the op surface_question",
);
export const openQuestion: typeof C.openQuestion = act("open_question", PARSE.openQuestion, "reversible");
export const takeUpQuestion: typeof C.takeUpQuestion = act("take_up_question", PARSE.takeUpQuestion, "reversible");
export const takeUpForTeam: typeof C.takeUpForTeam = act("take_up_for_team", PARSE.takeUpForTeam, "reasoned", true);
export const rewordQuestion: typeof C.rewordQuestion = act("reword_question", PARSE.rewordQuestion, "reasoned");
export const tieSubjects: typeof C.tieSubjects = act("tie_subjects", PARSE.tieSubjects, "reversible");
export const makeTeamQuestion: typeof C.makeTeamQuestion = act(
  "make_team_question",
  PARSE.makeTeamQuestion,
  "reasoned",
  true,
);
