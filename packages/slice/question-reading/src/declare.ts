// What the package declares: itself, its bounds, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { declareOp, type LookNature, type ModelUse, type Op, shapes } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must, nullOr, parser, text } from "./values.ts";

const nameOf = (words: string): PackageName => {
  const parsed = parsePackageName(`@civicsmith/${words}`);
  if (!parsed.ok) throw new Error(`${words} is no package's name`);
  return parsed.value;
};
export const PACKAGE_NAME: PackageName = nameOf("slice-question-reading");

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
      "intake-text",
      "intake-capture",
      "intake-review",
      "intake-sources",
      "substrate-entities",
      "substrate-norms",
      "substrate-ties",
      "substrate-organisations",
      "substrate-obligations",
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

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  hunchesToClear: parser<ArgsOf<typeof C.hunchesToClear>>({ question: text, version: nullOr(text) }),
};

const questionAsked = shapes.text("The question's id.");
const versionAsked = shapes.orNull(
  shapes.text("The name of a version of it, or the id of a suggested one; null for its evidence as it stands."),
);
export const hunchesToClear: typeof C.hunchesToClear = look("hunches_to_clear", PARSE.hunchesToClear, {
  purpose: "Lists the hunches a question leans on, its own and those of the questions beneath it.",
  args: shapes.record("Which question.", { question: questionAsked, version: versionAsked }),
});
