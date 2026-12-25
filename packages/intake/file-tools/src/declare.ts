// What this package declares: itself, and its ops with the parsers their arguments enter by from outside. A parser
// checks only each argument's type; what each holds is judged by the op.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const FILE_TOOLS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      ...["grammar", "store", "ops", "record", "scheduler", "credentials", "notice", "authority"].map(
        (kernel) => `@civicsmith/kernel-${kernel}`,
      ),
      "@civicsmith/intake-fetch",
      "@civicsmith/intake-file-safety",
      "@civicsmith/intake-withholding",
    ].map(named),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const flag: Check = (value) => typeof value === "boolean";
const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
/** Whether a value is an object whose every field passes. */
const each =
  (check: Check): Check =>
  (value) =>
    isObject(value) && Object.entries(value).every(([key, held]) => text(key) && check(held));

/** Whether a value is an object holding each of the fields given, of its type, and nothing else. */
const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).length === Object.keys(checks).length &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

/** Whether a value is plain JSON of no great depth. */
const plain =
  (depth: number): Check =>
  (value) =>
    value === null ||
    typeof value === "boolean" ||
    text(value) ||
    number(value) ||
    (depth > 0 && Array.isArray(value) && value.every(plain(depth - 1))) ||
    (depth > 0 && each(plain(depth - 1))(value));

function parser<A>(checks: Readonly<Record<string, Check>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  const check = fields(checks);
  return (input) => (check(input) ? accept(input as A) : refuse("arguments_malformed"));
}

// ---- weights ----

// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
const TESTING: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: true };
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };

// ---- ops ----

const SESSION: readonly CallerClass[] = ["interface"];
/** The kind of thing an op here acts on. */
export const TOOL_KIND = "security_tool";

type Spec = {
  readonly name: string;
  readonly args: Readonly<Record<string, Check>>;
  readonly on?: string;
};

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. */
const common = <A, Codes extends string>(spec: Spec) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes: SESSION,
  applies: "one" as const,
  target: spec.on ?? null,
  dryRun: false,
  parse: parser<A>(spec.args) as (input: unknown) => Outcome<A, ArgumentsMalformed & Codes>,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(spec: Spec): Op<A, T, Codes, LookNature> =>
  must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...common<A, Codes>(spec),
      nature: "look",
    }),
    `the op ${spec.name}`,
  );

const authoredOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec & { readonly weighs: Weight },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...common<A, Codes>(spec),
      nature: "authored",
      weight: spec.weighs,
    }),
    `the op ${spec.name}`,
  );

export const toolCatalog: typeof C.toolCatalog = lookOp({ name: "tool_catalog", args: {} });

export const securityTools: typeof C.securityTools = lookOp({ name: "security_tools", args: {} });

export const addSecurityTool: typeof C.addSecurityTool = authoredOp({
  name: "add_security_tool",
  weighs: REVERSIBLE,
  args: {
    offered: text,
    region: orNull(text),
    host: orNull(text),
    settings: each(plain(4)),
    credentials: each(text),
    seen: text,
    keepingConfirmed: flag,
    everyFile: flag,
    monthlyBudget: number,
  },
});

export const testSecurityTool: typeof C.testSecurityTool = authoredOp({
  name: "test_security_tool",
  weighs: TESTING,
  on: TOOL_KIND,
  args: { tool: text },
});

export const removeSecurityTool: typeof C.removeSecurityTool = authoredOp({
  name: "remove_security_tool",
  weighs: REVERSIBLE,
  on: TOOL_KIND,
  args: { tool: text },
});
