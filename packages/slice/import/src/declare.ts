// What this package declares: itself, and its ops with the parsers their arguments enter by from outside. A parser
// checks only what each argument is; what it holds is judged by the act itself.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Rung,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  "intake-capture",
  "intake-fetch",
  "intake-file-safety",
  "intake-withholding",
  "kernel-authority",
  "kernel-grammar",
  "kernel-ops",
  "kernel-provenance",
  "kernel-record",
  "kernel-store",
  "slice-basis",
  "slice-case-document",
  "slice-case-facts",
  "slice-case-judging",
  "slice-import-keeping",
  "slice-inquiry",
  "slice-public-read",
  "slice-question-reading",
  "tool-case-checker",
];

export const IMPORT_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;

// ---- the ops ----

type Parser<A> = (input: unknown) => Outcome<A, ArgumentsMalformed>;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

const LOOKERS: readonly CallerClass[] = ["interface", "assistant"];
const SESSION: readonly CallerClass[] = ["interface"];
const base = (name: string) => ({ owner: PACKAGE_NAME, name, applies: "one", target: null, dryRun: false }) as const;

function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...base(name),
      classes: SESSION,
      nature: "authored",
      weight: { rung, neverUndone: rung === "terminal", effectOutside: false },
      asksPassword,
      parse: parse as (input: unknown) => Outcome<A, Codes>,
    }),
    `the op ${name}`,
  );
}
function look<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...base(name),
      classes: LOOKERS,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<A, Codes>,
      model: modelUse(name),
    }),
    `the op ${name}`,
  );
}

const { text, flag, orNull, list, number, whole, at } = S;
const page = { after: orNull(text), limit: number };
const imported = text;

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  importedCases: parser<ArgsOf<typeof C.importedCases>>(page),
  importedCase: parser<ArgsOf<typeof C.importedCase>>({ imported }),
  importedEditions: parser<ArgsOf<typeof C.importedEditions>>({ imported, ...page }),
  importedEdition: parser<ArgsOf<typeof C.importedEdition>>({ imported, edition: orNull(whole(1)) }),
  importedFindings: parser<ArgsOf<typeof C.importedFindings>>({ at, ...page }),
  importedReasons: parser<ArgsOf<typeof C.importedReasons>>({ at, finding: text, ...page }),
  editionNamed: parser<ArgsOf<typeof C.editionNamed>>({ id: text, finding: orNull(text) }),
  editionsOfDocument: parser<ArgsOf<typeof C.editionsOfDocument>>({ document: text, ...page }),
  fileMaterials: parser<ArgsOf<typeof C.fileMaterials>>({ at, reason: text }),
  acceptImported: parser<ArgsOf<typeof C.acceptImported>>({
    at,
    seen: text,
    findings: S.findings,
    gaps: list(S.stated),
    checked: text,
    reason: text,
    credit: S.word("team", "project", "cover", "name"),
  }),
  withdrawAcceptance: parser<ArgsOf<typeof C.withdrawAcceptance>>({ at, findings: S.findings, reason: text }),
  keepAcceptance: parser<ArgsOf<typeof C.keepAcceptance>>({ at, seen: text, gaps: list(S.stated), reason: text }),
  flagImported: parser<ArgsOf<typeof C.flagImported>>({ at, finding: orNull(text), issue: text }),
  clearFlag: parser<ArgsOf<typeof C.clearFlag>>({ flag: text, reason: text }),
  importHistory: parser<ArgsOf<typeof C.importHistory>>({ imported, ...page }),
  expungeImported: parser<ArgsOf<typeof C.expungeImported>>({
    at: S.record({ imported: text, edition: orNull(whole(1)) }),
    what: S.place,
    ground: S.ground,
    reason: text,
  }),
};

export const importedCases: typeof C.importedCases = look("imported_cases", PARSE.importedCases);
export const importedCase: typeof C.importedCase = look("imported_case", PARSE.importedCase);
export const importedEditions: typeof C.importedEditions = look("imported_editions", PARSE.importedEditions);
export const importedEdition: typeof C.importedEdition = look("imported_edition", PARSE.importedEdition);
export const importedFindings: typeof C.importedFindings = look("imported_findings", PARSE.importedFindings);
export const importedReasons: typeof C.importedReasons = look("imported_reasons", PARSE.importedReasons);
export const editionNamed: typeof C.editionNamed = look("edition_named", PARSE.editionNamed);
export const editionsOfDocument: typeof C.editionsOfDocument = look("editions_of_document", PARSE.editionsOfDocument);
export const fileMaterials: typeof C.fileMaterials = authored("file_materials", PARSE.fileMaterials, "reasoned");
export const acceptImported: typeof C.acceptImported = authored("accept_imported", PARSE.acceptImported, "reasoned");
export const withdrawAcceptance: typeof C.withdrawAcceptance = authored(
  "withdraw_acceptance",
  PARSE.withdrawAcceptance,
  "reasoned",
);
export const keepAcceptance: typeof C.keepAcceptance = authored("keep_acceptance", PARSE.keepAcceptance, "reasoned");
export const flagImported: typeof C.flagImported = authored("flag_imported", PARSE.flagImported, "reasoned");
export const clearFlag: typeof C.clearFlag = authored("clear_flag", PARSE.clearFlag, "reasoned");
export const importHistory: typeof C.importHistory = look("import_history", PARSE.importHistory);
export const expungeImported: typeof C.expungeImported = authored(
  "expunge_imported",
  PARSE.expungeImported,
  "terminal",
  true,
);
