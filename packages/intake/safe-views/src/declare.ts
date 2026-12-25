// What this package declares: itself, and its ops with the parsers their arguments enter by from outside. A parser checks
// only each argument's type; what each holds is judged by the op.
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
export const SAFE_VIEWS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      ...["grammar", "store", "ops", "scheduler", "authority"].map((kernel) => `@civicsmith/kernel-${kernel}`),
      "@civicsmith/intake-fetch",
      "@civicsmith/intake-file-safety",
      "@civicsmith/intake-withholding",
    ].map(named),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const row: Check = (value) => Number.isSafeInteger(value) && (value as number) >= 1;
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
/** Whether a value is an object holding each of the fields given, of its type, and nothing else. */
const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).length === Object.keys(checks).length &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

/** Which file is asked about, as every item that takes one from outside is given it. */
const asked = { document: text, file: orNull(text) };
export const isFileAsked: Check = fields(asked);
const from = orNull(fields({ sheet: text, row }));

function parser<A>(checks: Readonly<Record<string, Check>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  const check = fields(checks);
  return (input) => (check(input) ? accept(input as A) : refuse("arguments_malformed"));
}

// ---- ops ----

const SESSION: readonly CallerClass[] = ["interface"];
/** Having a view made changes nothing of the record. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const MACHINERY: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };

type Spec = { readonly name: string; readonly args: Readonly<Record<string, Check>> };

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. */
const common = <A, Codes extends string>(spec: Spec) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes: SESSION,
  applies: "one" as const,
  target: null,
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

const authoredOp = <A, T extends JsonValue, Codes extends string>(spec: Spec): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...common<A, Codes>(spec),
      nature: "authored",
      weight: MACHINERY,
    }),
    `the op ${spec.name}`,
  );

// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const safeView: typeof C.safeView = lookOp({ name: "safe_view", args: { ...asked, from } });

export const askSafeView: typeof C.askSafeView = authoredOp({
  name: "ask_safe_view",
  args: asked,
});

export const waitingView: typeof C.waitingView = lookOp({ name: "waiting_view", args: { item: text, from } });

export const askWaitingView: typeof C.askWaitingView = authoredOp({
  name: "ask_waiting_view",
  args: { item: text },
});
