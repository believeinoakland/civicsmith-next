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
import { BRINGING_ID, DOCKET_WATCH_ID, IMPORT_ID, IMPORTED_EDITION_ID, RERUN_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  ...["grammar", "store", "ops", "record", "authority", "provenance", "scheduler", "notice"].map(
    (name) => `kernel-${name}`,
  ),
  "found-signatures",
  ...["fetch", "capture", "file-safety", "gathering", "review", "withholding"].map((name) => `intake-${name}`),
  ...[
    "basis",
    "bias",
    "case-document",
    "inquiry",
    "public-read",
    "publication",
    "question-reading",
    "standing-acts",
  ].map((name) => `slice-${name}`),
  "tool-case-checker",
];

export const IMPORT_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([IMPORT_ID, IMPORTED_EDITION_ID, BRINGING_ID, DOCKET_WATCH_ID, RERUN_ID]),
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
const under = orNull(text);
const bringing = text;

/** The parser of each op's arguments, by the op. */
export const PARSE = {
  importFromAddress: parser<ArgsOf<typeof C.importFromAddress>>({
    address: text,
    edition: orNull(whole(1)),
    into: S.into,
    again: flag,
  }),
  openBringing: parser<ArgsOf<typeof C.openBringing>>({ what: S.bringingFor, publisher: orNull(text) }),
  addFile: parser<ArgsOf<typeof C.addFile>>({ bringing, name: orNull(text), bytes: whole(1) }),
  putPiece: parser<ArgsOf<typeof C.putPiece>>({ bringing, file: whole(1), index: whole(0), bytes: S.bytes }),
  finishFiles: parser<ArgsOf<typeof C.finishFiles>>({ bringing }),
  completeWith: parser<ArgsOf<typeof C.completeWith>>({ at, document: text }),
  bringings: parser<ArgsOf<typeof C.bringings>>(page),
  takeUpBringing: parser<ArgsOf<typeof C.takeUpBringing>>({ bringing }),
  stopBringing: parser<ArgsOf<typeof C.stopBringing>>({ bringing }),
  checkAgain: parser<ArgsOf<typeof C.checkAgain>>({ at, publisher: orNull(text) }),
  importedCases: parser<ArgsOf<typeof C.importedCases>>(page),
  importedCase: parser<ArgsOf<typeof C.importedCase>>({ imported }),
  importedEditions: parser<ArgsOf<typeof C.importedEditions>>({ imported, ...page }),
  importedEdition: parser<ArgsOf<typeof C.importedEdition>>({ imported, edition: orNull(whole(1)) }),
  importedCheck: parser<ArgsOf<typeof C.importedCheck>>({
    at,
    list: S.word("signatures", "differs", "missing", "otherCopies", "restsOn"),
    ...page,
  }),
  importedFindings: parser<ArgsOf<typeof C.importedFindings>>({ at, ...page }),
  importedGaps: parser<ArgsOf<typeof C.importedGaps>>({ at, finding: orNull(text), ...page }),
  importedCalculations: parser<ArgsOf<typeof C.importedCalculations>>({ at, ...page }),
  importedMaterials: parser<ArgsOf<typeof C.importedMaterials>>({ at, ...page }),
  fileMaterials: parser<ArgsOf<typeof C.fileMaterials>>({ at, reason: text }),
  weighImported: parser<ArgsOf<typeof C.weighImported>>({
    at,
    lens: S.word("as_published", "removed", "own"),
    under,
  }),
  applyOwnStatement: parser<ArgsOf<typeof C.applyOwnStatement>>({
    at,
    under,
    finding: text,
    leg: number,
    by: S.statement,
    effect: S.effect,
    reason: text,
  }),
  takeOffStatement: parser<ArgsOf<typeof C.takeOffStatement>>({ application: text, reason: text }),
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
  watchDocket: parser<ArgsOf<typeof C.watchDocket>>({ imported, publisher: orNull(text) }),
  stopWatching: parser<ArgsOf<typeof C.stopWatching>>({ imported }),
  readDocketNow: parser<ArgsOf<typeof C.readDocketNow>>({ imported }),
  docketWatch: parser<ArgsOf<typeof C.docketWatch>>({ imported }),
  docketSeen: parser<ArgsOf<typeof C.docketSeen>>({ imported, ...page }),
  startRerun: parser<ArgsOf<typeof C.startRerun>>({ project: text, at }),
  endRerun: parser<ArgsOf<typeof C.endRerun>>({ rerun: text }),
  pairFinding: parser<ArgsOf<typeof C.pairFinding>>({ rerun: text, finding: text, question: text, paired: flag }),
  readRerun: parser<ArgsOf<typeof C.readRerun>>({ rerun: text, ...page }),
  reruns: parser<ArgsOf<typeof C.reruns>>({ project: orNull(text), of: orNull(at), ...page }),
  expungeImported: parser<ArgsOf<typeof C.expungeImported>>({
    at: S.record({ imported: text, edition: orNull(whole(1)) }),
    what: S.place,
    ground: S.ground,
    reason: text,
  }),
};

export const importFromAddress: typeof C.importFromAddress = authored(
  "import_from_address",
  PARSE.importFromAddress,
  "reversible",
);
export const openBringing: typeof C.openBringing = authored("open_bringing", PARSE.openBringing, "reversible");
export const addFile: typeof C.addFile = authored("add_file", PARSE.addFile, "reversible");
export const putPiece: typeof C.putPiece = authored("put_piece", PARSE.putPiece, "reversible");
export const finishFiles: typeof C.finishFiles = authored("finish_files", PARSE.finishFiles, "reversible");
export const completeWith: typeof C.completeWith = authored("complete_with", PARSE.completeWith, "reversible");
export const bringings: typeof C.bringings = look("bringings", PARSE.bringings);
export const takeUpBringing: typeof C.takeUpBringing = authored("take_up_bringing", PARSE.takeUpBringing, "reversible");
export const stopBringing: typeof C.stopBringing = authored("stop_bringing", PARSE.stopBringing, "reversible");
export const checkAgain: typeof C.checkAgain = authored("check_again", PARSE.checkAgain, "reversible");
export const importedCases: typeof C.importedCases = look("imported_cases", PARSE.importedCases);
export const importedCase: typeof C.importedCase = look("imported_case", PARSE.importedCase);
export const importedEditions: typeof C.importedEditions = look("imported_editions", PARSE.importedEditions);
export const importedEdition: typeof C.importedEdition = look("imported_edition", PARSE.importedEdition);
export const importedCheck: typeof C.importedCheck = look("imported_check", PARSE.importedCheck);
export const importedFindings: typeof C.importedFindings = look("imported_findings", PARSE.importedFindings);
export const importedGaps: typeof C.importedGaps = look("imported_gaps", PARSE.importedGaps);
export const importedCalculations: typeof C.importedCalculations = look(
  "imported_calculations",
  PARSE.importedCalculations,
);
export const importedMaterials: typeof C.importedMaterials = look("imported_materials", PARSE.importedMaterials);
export const fileMaterials: typeof C.fileMaterials = authored("file_materials", PARSE.fileMaterials, "reasoned");
export const weighImported: typeof C.weighImported = look("weigh_imported", PARSE.weighImported);
export const applyOwnStatement: typeof C.applyOwnStatement = authored(
  "apply_own_statement",
  PARSE.applyOwnStatement,
  "reasoned",
);
export const takeOffStatement: typeof C.takeOffStatement = authored(
  "take_off_statement",
  PARSE.takeOffStatement,
  "reasoned",
);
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
export const watchDocket: typeof C.watchDocket = authored("watch_docket", PARSE.watchDocket, "reversible");
export const stopWatching: typeof C.stopWatching = authored("stop_watching", PARSE.stopWatching, "reversible");
export const readDocketNow: typeof C.readDocketNow = authored("read_docket_now", PARSE.readDocketNow, "reversible");
export const docketWatch: typeof C.docketWatch = look("docket_watch", PARSE.docketWatch);
export const docketSeen: typeof C.docketSeen = look("docket_seen", PARSE.docketSeen);
export const startRerun: typeof C.startRerun = authored("start_rerun", PARSE.startRerun, "reversible");
export const endRerun: typeof C.endRerun = authored("end_rerun", PARSE.endRerun, "reversible");
export const pairFinding: typeof C.pairFinding = authored("pair_finding", PARSE.pairFinding, "reversible");
export const readRerun: typeof C.readRerun = look("read_rerun", PARSE.readRerun);
export const reruns: typeof C.reruns = look("reruns", PARSE.reruns);
export const expungeImported: typeof C.expungeImported = authored(
  "expunge_imported",
  PARSE.expungeImported,
  "terminal",
  true,
);
