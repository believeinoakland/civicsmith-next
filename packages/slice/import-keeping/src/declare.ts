// What this package declares: itself, and its ops with the parsers their arguments enter by from outside.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallerClass, declareOp, type LookNature, type Op } from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { IMPORT_ID, IMPORTED_EDITION_ID } from "./ids.ts";
import { CHECK_LISTS } from "./limits.ts";
import { USES } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import { at, number, orNull, parser, text, word } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  ...["authority", "grammar", "ops", "provenance", "record", "scheduler", "store"].map((name) => `kernel-${name}`),
  "found-signatures",
  ...["capture", "fetch", "file-safety", "gathering", "withholding"].map((name) => `intake-${name}`),
  ...["basis", "case-document", "case-facts", "case-judging", "public-docket", "public-read", "publication"].map(
    (name) => `slice-${name}`,
  ),
  "tool-case-checker",
];

export const IMPORT_KEEPING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([IMPORT_ID, IMPORTED_EDITION_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;

// ---- the ops ----

type Parser<A> = ReturnType<typeof parser<A>>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
function look<A, T extends JsonValue, Codes extends string>(
  name: keyof typeof USES,
  parse: Parser<A>,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      applies: "one",
      target: null,
      dryRun: false,
      classes: LOOKERS,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<A, Codes>,
      model: USES[name],
    }),
    `the op ${name}`,
  );
}

const page = { at, after: orNull(text), limit: number };
/** The parser of each op's arguments, by the op. */
export const PARSE = {
  importedCheck: parser<ArgsOf<typeof C.importedCheck>>({ ...page, list: word(...CHECK_LISTS) }),
  importedGaps: parser<ArgsOf<typeof C.importedGaps>>({ ...page, finding: orNull(text) }),
  importedCalculations: parser<ArgsOf<typeof C.importedCalculations>>(page),
  importedMaterials: parser<ArgsOf<typeof C.importedMaterials>>(page),
};
export const importedCheck: typeof C.importedCheck = look("imported_check", PARSE.importedCheck);
export const importedGaps: typeof C.importedGaps = look("imported_gaps", PARSE.importedGaps);
export const importedCalculations: typeof C.importedCalculations = look(
  "imported_calculations",
  PARSE.importedCalculations,
);
export const importedMaterials: typeof C.importedMaterials = look("imported_materials", PARSE.importedMaterials);
