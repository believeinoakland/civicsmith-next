// What the package declares: itself, its id kind, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Rung } from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type ProjectScope, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { flag, ground, listOf, must, number, oneOf, orNull, parser, text } from "./values.ts";

/** A package's declared name, from its words after `@civicsmith/`. */
export const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-case-preparation");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
export const PREPARATION_ID: IdKind<"PREP"> = must(
  declareIdKind("PREP", "opaque", null, false),
  "the id kind of a prepared case",
);

export const CASE_PREPARATION_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([PREPARATION_ID]),
  dependsOn: Object.freeze(
    ["kernel-notice", "kernel-ops", "kernel-scheduler", "kernel-store", "substrate-organisations"].map(nameOf),
  ),
}) as PackageDeclaration<ProjectScope>;

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session; one that removes for good asks for the password. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: rung === "terminal", effectOutside: false },
      asksPassword: rung === "terminal" ? true : undefined,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const look = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

const opens = oneOf("closed", "team", "public");
const named = { project: text, preparation: text } as const;
/** The most prepared cases one expunging names. */
const AT_ONCE = 200;
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  checkCase: parser<ArgsOf<typeof C.checkCase>>({ project: text, draft: text, opens }),
  prepareCase: parser<ArgsOf<typeof C.prepareCase>>({
    project: text,
    draft: text,
    opens,
    over: text,
    noUndeclaredTie: flag,
  }),
  preparedCases: parser<ArgsOf<typeof C.preparedCases>>({ project: text, after: orNull(text), limit: number }),
  readPrepared: parser<ArgsOf<typeof C.readPrepared>>(named),
  settlePrepared: parser<ArgsOf<typeof C.settlePrepared>>(named),
  agreeToCase: parser<ArgsOf<typeof C.agreeToCase>>(named),
  withholdAgreement: parser<ArgsOf<typeof C.withholdAgreement>>({ ...named, objection: text }),
  endHold: parser<ArgsOf<typeof C.endHold>>({ ...named, reason: text }),
  expungeFromPreparation: parser<ArgsOf<typeof C.expungeFromPreparation>>({
    project: text,
    preparations: (value) => listOf(text, AT_ONCE)(value) && (value as readonly unknown[]).length > 0,
    ground,
    reason: text,
  }),
};

export const checkCase: typeof C.checkCase = look("check_case", PARSE.checkCase);
export const prepareCase: typeof C.prepareCase = act("prepare_case", PARSE.prepareCase, "reversible");
export const preparedCases: typeof C.preparedCases = look("prepared_cases", PARSE.preparedCases);
export const readPrepared: typeof C.readPrepared = look("read_prepared", PARSE.readPrepared);
export const settlePrepared: typeof C.settlePrepared = act("settle_prepared", PARSE.settlePrepared, "reversible");
export const agreeToCase: typeof C.agreeToCase = act("agree_to_case", PARSE.agreeToCase, "reversible");
export const withholdAgreement: typeof C.withholdAgreement = act(
  "withhold_agreement",
  PARSE.withholdAgreement,
  "reasoned",
);
export const endHold: typeof C.endHold = act("end_hold", PARSE.endHold, "reasoned");
export const expungeFromPreparation: typeof C.expungeFromPreparation = act(
  "expunge_from_preparation",
  PARSE.expungeFromPreparation,
  "terminal",
);
