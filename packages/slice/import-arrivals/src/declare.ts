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
import { BRINGING_ID, DOCKET_WATCH_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  "found-signatures",
  "intake-capture",
  "intake-fetch",
  "intake-file-safety",
  "intake-review",
  "intake-withholding",
  "kernel-authority",
  "kernel-grammar",
  "kernel-notice",
  "kernel-ops",
  "kernel-provenance",
  "kernel-scheduler",
  "kernel-store",
  "slice-case-document",
  "slice-case-judging",
  "slice-import",
  "slice-import-keeping",
  "slice-public-docket",
  "slice-public-read",
  "slice-question-reading",
  "slice-standing-acts",
  "tool-case-checker",
];

export const IMPORT_ARRIVALS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([BRINGING_ID, DOCKET_WATCH_ID]),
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
  watchDocket: parser<ArgsOf<typeof C.watchDocket>>({ imported, publisher: orNull(text) }),
  stopWatching: parser<ArgsOf<typeof C.stopWatching>>({ imported }),
  readDocketNow: parser<ArgsOf<typeof C.readDocketNow>>({ imported }),
  docketWatch: parser<ArgsOf<typeof C.docketWatch>>({ imported }),
  docketSeen: parser<ArgsOf<typeof C.docketSeen>>({ imported, ...page }),
  expungeDocketEntry: parser<ArgsOf<typeof C.expungeDocketEntry>>({
    imported,
    entry: whole(1),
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
export const watchDocket: typeof C.watchDocket = authored("watch_docket", PARSE.watchDocket, "reversible");
export const stopWatching: typeof C.stopWatching = authored("stop_watching", PARSE.stopWatching, "reversible");
export const readDocketNow: typeof C.readDocketNow = authored("read_docket_now", PARSE.readDocketNow, "reversible");
export const docketWatch: typeof C.docketWatch = look("docket_watch", PARSE.docketWatch);
export const docketSeen: typeof C.docketSeen = look("docket_seen", PARSE.docketSeen);
export const expungeDocketEntry: typeof C.expungeDocketEntry = authored(
  "expunge_docket_entry",
  PARSE.expungeDocketEntry,
  "terminal",
  true,
);
