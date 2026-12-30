// What the package declares: itself, its bounds, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { declareOp, type LookNature, type ModelUse, type Op, shapes } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type { QuestionState } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { type Check, flag, isObject, listOf, must, nullOr, number, parser, text } from "./values.ts";

const nameOf = (words: string): PackageName => {
  const parsed = parsePackageName(`@civicsmith/${words}`);
  if (!parsed.ok) throw new Error(`${words} is no package's name`);
  return parsed.value;
};
export const PACKAGE_NAME: PackageName = nameOf("slice-question-reading");
export const BASIS_NAME: PackageName = nameOf("slice-basis");
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const QUESTION_READING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-dimension",
      "kernel-provenance",
      "intake-text",
      "intake-capture",
      "intake-review",
      "intake-sources",
      "substrate-entities",
      "substrate-norms",
      "substrate-ties",
      "substrate-organisations",
      "substrate-obligations",
      "substrate-money",
      "substrate-analysis",
      "slice-content",
      "slice-publication",
      "slice-question-keeping",
      "slice-inquiry",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** The most items one page of a read holds. */
export const INQUIRY_PAGE_MAX: 200 = 200;
/** The most subjects `questionsNaming` is asked of at once. */
export const NAMING_MAX: 200 = 200;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;

/** A read, which a member's session and the assistant may ask. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      owner: PACKAGE_NAME,
      name,
      applies: "one",
      target: null,
      dryRun: false,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );

const oneOf =
  (...codes: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && codes.includes(value);
/** What a question may be asked about: exactly one of the two. */
const subject: Check = (value) => {
  if (!isObject(value)) return false;
  const [kind, ...more] = Object.keys(value);
  return more.length === 0 && (kind === "entity" || kind === "document") && text(value[kind]);
};
const STATES: readonly QuestionState[] = ["surfaced", "open", "deferred", "dismissed", "concluded", "divided"];

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  hunchesToClear: parser<ArgsOf<typeof C.hunchesToClear>>({ question: text, version: nullOr(text) }),
  strengthOf: parser<ArgsOf<typeof C.strengthOf>>({ question: text, version: nullOr(text), asPublished: flag }),
  whatIf: parser<ArgsOf<typeof C.whatIf>>({
    question: text,
    version: nullOr(text),
    without: listOf(text),
    grounds: nullOr(
      listOf(
        (one) =>
          isObject(one) && Object.keys(one).sort().join() === "label,legs" && text(one.label) && listOf(text)(one.legs),
      ),
    ),
  }),
  drawingsOf: parser<ArgsOf<typeof C.drawingsOf>>({ question: text, after: nullOr(text), limit: number }),
  readQuestion: parser<ArgsOf<typeof C.readQuestion>>({ question: text }),
  questions: parser<ArgsOf<typeof C.questions>>({
    states: nullOr(listOf(oneOf(...STATES))),
    about: nullOr(subject),
    project: nullOr(
      (one) =>
        isObject(one) &&
        Object.keys(one).sort().join() === "how,project" &&
        text(one.project) &&
        oneOf("draws", "asked_in")(one.how),
    ),
    after: nullOr(text),
    limit: number,
  }),
  questionsNaming: parser<ArgsOf<typeof C.questionsNaming>>({ about: listOf(subject) }),
  questionHistory: parser<ArgsOf<typeof C.questionHistory>>({ question: text, after: nullOr(text), limit: number }),
  restingOn: parser<ArgsOf<typeof C.restingOn>>({ on: text, after: nullOr(text), limit: number }),
};

const questionAsked = shapes.text("The question's id.");
const versionAsked = shapes.orNull(
  shapes.text("The name of a version of it, or the id of a suggested one; null for its evidence as it stands."),
);
export const hunchesToClear: typeof C.hunchesToClear = look("hunches_to_clear", PARSE.hunchesToClear, {
  purpose: "Lists the hunches a question leans on, its own and those of the questions beneath it.",
  args: shapes.record("Which question.", { question: questionAsked, version: versionAsked }),
});
export const strengthOf: typeof C.strengthOf = look("strength_of", PARSE.strengthOf, {
  purpose:
    "Says what a question's evidence is worth, one answer for how well the documents are established, one for how well they connect, and one for people's own accounts, never joined into one. `removed` names a document from which something was removed that this evidence is read by, and the day: say so, and that the answer is what is left.",
  args: shapes.record("Which question, and for whom.", {
    question: questionAsked,
    version: versionAsked,
    asPublished: shapes.flag("Whether to read it as a published case would, where an unnamed source counts for less."),
  }),
});
export const whatIf: typeof C.whatIf = look("what_if", PARSE.whatIf, {
  purpose:
    "Says what the strength would be without some of the evidence, or with other sets of reasons. It is exploration, and nothing is kept of it. `removed` is as `strength_of` has it.",
  args: shapes.record("Which question, and what to try.", {
    question: questionAsked,
    version: versionAsked,
    without: shapes.list("The keys of the legs to leave out.", shapes.text("A leg's key.")),
    grounds: shapes.orNull(
      shapes.list(
        "The sets of reasons to try in place of those it has; null keeps them.",
        shapes.record("A set of reasons.", {
          label: shapes.text("Its label."),
          legs: shapes.list("The keys of the legs in it.", shapes.text("A leg's key.")),
        }),
      ),
    ),
  }),
});
const afterAsked = shapes.orNull(shapes.text("The position the last page gave; null for the first page."));
const subjectAsked = shapes.either("Something a question is about.", [
  shapes.record("Somebody or something in the registry.", { entity: shapes.text("Its id.") }),
  shapes.record("A document.", { document: shapes.text("Its id.") }),
]);
export const drawingsOf: typeof C.drawingsOf = look("drawings_of", PARSE.drawingsOf, {
  purpose: "Lists the projects that draw on a question, and what each makes of it.",
  args: shapes.record("Which question, and which page.", {
    question: questionAsked,
    after: afterAsked,
    limit: shapes.whole("The most projects to answer, up to 200."),
  }),
});
export const readQuestion: typeof C.readQuestion = look("read_question", PARSE.readQuestion, {
  purpose:
    "Reads a question whole: its words, how it stands, what supports it and what cuts against it, its own conclusion, its waits and its hunches. `removed` on a piece of evidence names a document from which something it is read by was removed, and the day: say so.",
  args: shapes.record("Which question.", { question: questionAsked }),
});
export const questions: typeof C.questions = look("questions", PARSE.questions, {
  purpose: "Lists questions, newest first, by how they stand, what they are about, or a project.",
  args: shapes.record("Which questions, and which page.", {
    states: shapes.orNull(shapes.list("How they stand; null for any.", shapes.word("How a question stands.", STATES))),
    about: shapes.orNull(subjectAsked),
    project: shapes.orNull(
      shapes.record("Only questions of one project.", {
        project: shapes.text("The project's id."),
        how: shapes.word("Whether the project draws on them, or they were asked in it.", ["draws", "asked_in"]),
      }),
    ),
    after: afterAsked,
    limit: shapes.whole("The most questions to answer, up to 200."),
  }),
});
export const questionsNaming: typeof C.questionsNaming = look("questions_naming", PARSE.questionsNaming, {
  purpose:
    "Says of each person, body or document named how many questions are about it, and when the newest was asked.",
  args: shapes.record("Which ones.", { about: shapes.list("Up to 200 of them.", subjectAsked) }),
});
export const questionHistory: typeof C.questionHistory = look("question_history", PARSE.questionHistory, {
  purpose: "Lists what was done to a question, by whom, when and why, newest first.",
  args: shapes.record("Which question, and which page.", {
    question: questionAsked,
    after: afterAsked,
    limit: shapes.whole("The most acts to answer, up to 200."),
  }),
});
export const restingOn: typeof C.restingOn = look("resting_on", PARSE.restingOn, {
  purpose: "Lists the questions that rest on something, such as a document or another question, and by which evidence.",
  args: shapes.record("On what, and which page.", {
    on: shapes.text("The id of what they rest on."),
    after: afterAsked,
    limit: shapes.whole("The most to answer, up to 200."),
  }),
});
