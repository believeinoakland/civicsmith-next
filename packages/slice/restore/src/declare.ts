// What restore declares: its package, and its ops with the parsers their arguments enter by from outside. A parser
// checks only each argument's type; what each holds is judged by the op itself.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type HeadScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type { ArgumentsMalformed } from "@civicsmith/slice-export";
import type * as C from "../contract.ts";
import { must, refuse } from "./outcome.ts";
import { PACKAGE_NAME, TABLES } from "./tables.ts";

const named = (name: string) => must(parsePackageName(`@civicsmith/${name}`), `the package name ${name}`);

export const RESTORE_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("intake-source-parts"),
    named("kernel-credentials"),
    named("kernel-grammar"),
    named("kernel-notice"),
    named("kernel-ops"),
    named("kernel-store"),
    named("slice-export"),
  ]),
}) as PackageDeclaration<HeadScope>;

// ---- parsers ----

type Judge = (value: unknown) => boolean;
const text: Judge = (value) => typeof value === "string";
const textOrNull: Judge = (value) => value === null || typeof value === "string";
const whole: Judge = (value) => Number.isSafeInteger(value) && (value as number) >= 0;

type Fields = Readonly<Record<string, Judge>>;

/** The arguments of the given fields: an object holding each, of its type, and nothing else. */
const parser =
  <A>(fields: Fields) =>
  (input: unknown): Outcome<A, ArgumentsMalformed> => {
    if (typeof input !== "object" || input === null || Array.isArray(input)) return refuse("arguments_malformed");
    const given = input as { readonly [name: string]: unknown };
    const isWhole =
      Object.keys(given).every((name) => Object.hasOwn(fields, name)) &&
      Object.entries(fields).every(([name, judge]) => Object.hasOwn(given, name) && judge(given[name]));
    return isWhole ? { ok: true, value: { ...given } as A } : refuse("arguments_malformed");
  };

const nothing = (): Outcome<Record<never, never>, never> => ({ ok: true, value: {} });

// ---- ops ----

/** Each op's parser, which its handler runs too, so that a package's call is held to the checks of one from outside. */
const PARSERS = new Map<unknown, unknown>();

/** The parser an op's arguments enter by. */
export const parserOf = <A, T extends JsonValue, R extends string, N extends AuthoredNature | LookNature>(
  op: Op<A, T, R, N>,
): ((input: unknown) => Outcome<A, R>) => PARSERS.get(op) as (input: unknown) => Outcome<A, R>;

const parsedBy = <O>(op: O, parse: unknown): O => {
  PARSERS.set(op, parse);
  return op;
};

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
const OPERATOR: readonly CallerClass[] = ["operator"];
const SESSION: readonly CallerClass[] = ["interface"];

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const BEGINS: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
// What is given and written was decided when the restoration was begun.
const GOES_ON: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };

const SPEC = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

const authoredOp = <A, T extends JsonValue, R extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, R>,
  weight: Weight = GOES_ON,
): Op<A, T, R, AuthoredNature> =>
  parsedBy(
    must(
      declareOp<A, "one", T, R, AuthoredNature>({
        ...SPEC,
        name,
        classes: OPERATOR,
        nature: "authored",
        weight,
        parse,
      }),
      `the op ${name}`,
    ),
    parse,
  );

const lookOp = <A, T extends JsonValue, R extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, R>,
  classes: readonly CallerClass[] = OPERATOR,
): Op<A, T, R, LookNature> =>
  parsedBy(
    must(declareOp<A, "one", T, R, LookNature>({ ...SPEC, name, classes, nature: "look", parse }), `the op ${name}`),
    parse,
  );

const PAGE: Fields = { scope: text, owner: textOrNull, table: textOrNull, index: whole, body: text };

export const readCopy: typeof C.readCopy = lookOp("read_copy", parser({ manifest: text }));
export const beginRestoration: typeof C.beginRestoration = authoredOp(
  "begin_restoration",
  parser({ manifest: text, fingerprint: textOrNull, reason: text }),
  BEGINS,
);
export const givePart: typeof C.givePart = authoredOp("give_copy_part", parser({ part: whole, body: text }));
export const checkPage: typeof C.checkPage = authoredOp("check_copy_page", parser(PAGE));
const SOURCE_PAGE: Fields = { part: whole, page: whole, body: text };
export const checkSourcePage: typeof C.checkSourcePage = authoredOp("check_source_page", parser(SOURCE_PAGE));
export const giveFile: typeof C.giveFile = authoredOp(
  "give_copy_file",
  parser({ files: text, sha256: text, offset: whole, bytes: text }),
);
export const filesWanted: typeof C.filesWanted = lookOp("copy_files_wanted", nothing);
export const judgeCopy: typeof C.judgeCopy = authoredOp("judge_copy", nothing);
export const writePage: typeof C.writePage = authoredOp("write_copy_page", parser(PAGE));
export const writeSourcePage: typeof C.writeSourcePage = authoredOp("write_source_page", parser(SOURCE_PAGE));
export const completeRestoration: typeof C.completeRestoration = authoredOp("complete_restoration", nothing);
export const letFirstIn: typeof C.letFirstIn = authoredOp(
  "let_first_in",
  parser({ member: text, reason: text }),
  BEGINS,
);
export const firstInChoices: typeof C.firstInChoices = lookOp("first_in_choices", nothing);
export const letInNotices: typeof C.letInNotices = lookOp("let_in_notices", nothing, SESSION);
export const restorationProgress: typeof C.restorationProgress = lookOp("restoration_progress", nothing);
export const restorationLog: typeof C.restorationLog = lookOp("restoration_log", nothing, SESSION);
