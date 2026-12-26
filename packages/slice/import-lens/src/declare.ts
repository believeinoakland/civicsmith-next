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
import { RERUN_ID } from "./ids.ts";
import { modelUse } from "./model-uses.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import * as S from "./shapes.ts";
import { parser } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  ...["grammar", "store", "ops", "authority", "provenance"].map((name) => `kernel-${name}`),
  "intake-withholding",
  ...["basis", "bias", "case-document", "import", "import-keeping", "inquiry"].map((name) => `slice-${name}`),
  "tool-case-checker",
];

export const IMPORT_LENS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([RERUN_ID]),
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

const { text, flag, orNull, number, at } = S;
const page = { after: orNull(text), limit: number };
const under = orNull(text);

/** The parser of each op's arguments, by the op. */
export const PARSE = {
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
  expungeAppliedWords: parser<ArgsOf<typeof C.expungeAppliedWords>>({
    application: text,
    ground: S.ground,
    reason: text,
  }),
  startRerun: parser<ArgsOf<typeof C.startRerun>>({ project: text, at }),
  endRerun: parser<ArgsOf<typeof C.endRerun>>({ rerun: text }),
  pairFinding: parser<ArgsOf<typeof C.pairFinding>>({ rerun: text, finding: text, question: text, paired: flag }),
  readRerun: parser<ArgsOf<typeof C.readRerun>>({ rerun: text, ...page }),
  reruns: parser<ArgsOf<typeof C.reruns>>({ project: orNull(text), of: orNull(at), ...page }),
};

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
export const expungeAppliedWords: typeof C.expungeAppliedWords = authored(
  "expunge_applied_words",
  PARSE.expungeAppliedWords,
  "terminal",
  true,
);
export const startRerun: typeof C.startRerun = authored("start_rerun", PARSE.startRerun, "reversible");
export const endRerun: typeof C.endRerun = authored("end_rerun", PARSE.endRerun, "reversible");
export const pairFinding: typeof C.pairFinding = authored("pair_finding", PARSE.pairFinding, "reversible");
export const readRerun: typeof C.readRerun = look("read_rerun", PARSE.readRerun);
export const reruns: typeof C.reruns = look("reruns", PARSE.reruns);
