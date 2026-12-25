// What file safety declares: its package, and its ops with the parsers their arguments enter by from outside. A parser
// checks only each argument's type; what each holds is judged by the op.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import * as uses from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const FILE_SAFETY_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      ...[
        "grammar",
        "store",
        "ops",
        "record",
        "provenance",
        "scheduler",
        "credentials",
        "notice",
        "authority",
        "dimension",
      ].map((kernel) => `@civicsmith/kernel-${kernel}`),
      "@civicsmith/intake-fetch",
      "@civicsmith/intake-captured-files",
      "@civicsmith/intake-capture",
      "@civicsmith/intake-gathering",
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
const row: Check = (value) => Number.isSafeInteger(value) && (value as number) >= 1;
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.length <= 200 && value.every(check);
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

/** Which file is asked about, as every item that takes one from outside is given it. */
const asked = { document: text, file: orNull(text) };
export const isFileAsked: Check = fields(asked);
const paged = { after: orNull(text), limit: (value: unknown) => typeof value === "number" };
const from = orNull(fields({ sheet: text, row }));

function parser<A>(checks: Readonly<Record<string, Check>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  const check = fields(checks);
  return (input) => (check(input) ? accept(input as A) : refuse("arguments_malformed"));
}

// ---- weights ----

const rung = (is: Exclude<Weight["rung"], null>): Weight => ({ rung: is, neverUndone: false, effectOutside: false });
/** An act that carries no rung; `effectOutside` where what was sent to an outside tool cannot be taken back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
const without = (ground: "machinery" | "observation", effectOutside: boolean): Weight => ({
  rung: null,
  ground,
  neverUndone: false,
  effectOutside,
});

// ---- ops ----

const SESSION: readonly CallerClass[] = ["interface"];
const BOTH: readonly CallerClass[] = ["interface", "assistant"];
/** The kinds of thing an op here acts on. */
export const HOLD_KIND = "scan_hold";
export const TOOL_KIND = "security_tool";

type Spec = {
  readonly name: string;
  readonly args: Readonly<Record<string, Check>>;
  readonly on?: string;
  readonly model?: ModelUse;
};

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. */
const common = <A, Codes extends string>(spec: Spec, classes: readonly CallerClass[]) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes,
  applies: "one" as const,
  target: spec.on ?? null,
  dryRun: false,
  parse: parser<A>(spec.args) as (input: unknown) => Outcome<A, ArgumentsMalformed & Codes>,
  model: spec.model,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(spec: Spec): Op<A, T, Codes, LookNature> =>
  must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...common<A, Codes>(spec, spec.model === undefined ? SESSION : BOTH),
      nature: "look",
    }),
    `the op ${spec.name}`,
  );

const authoredOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec & { readonly weighs: Weight },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...common<A, Codes>(spec, SESSION),
      nature: "authored",
      weight: spec.weighs,
    }),
    `the op ${spec.name}`,
  );

export const verdictNotes: typeof C.verdictNotes = lookOp({
  name: "verdict_notes",
  args: { ...asked, ...paged },
  model: uses.VERDICT_NOTES_USE,
});

export const standingHolds: typeof C.standingHolds = lookOp({ name: "standing_holds", args: paged });

export const releaseHold: typeof C.releaseHold = authoredOp({
  name: "release_hold",
  weighs: rung("reasoned"),
  on: HOLD_KIND,
  args: { hold: text, reason: text },
});

export const takeBackRelease: typeof C.takeBackRelease = authoredOp({
  name: "take_back_release",
  weighs: rung("reasoned"),
  on: HOLD_KIND,
  args: { hold: text, reason: text },
});

export const fileSafetyOf: typeof C.fileSafetyOf = lookOp({
  name: "file_safety_of",
  args: asked,
  model: uses.FILE_SAFETY_OF_USE,
});

// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const safeView: typeof C.safeView = lookOp({ name: "safe_view", args: { ...asked, from } });

export const askSafeView: typeof C.askSafeView = authoredOp({
  name: "ask_safe_view",
  weighs: without("machinery", false),
  args: asked,
});

export const waitingView: typeof C.waitingView = lookOp({ name: "waiting_view", args: { item: text, from } });

export const askWaitingView: typeof C.askWaitingView = authoredOp({
  name: "ask_waiting_view",
  weighs: without("machinery", false),
  args: { item: text },
});

export const askDeeperCheck: typeof C.askDeeperCheck = authoredOp({
  name: "ask_deeper_check",
  weighs: without("observation", true),
  args: { ...asked, tools: list(text) },
});

export const askSafeCopy: typeof C.askSafeCopy = authoredOp({
  name: "ask_safe_copy",
  weighs: without("machinery", true),
  args: { ...asked, tools: list(text) },
});

export const safeCopyOf: typeof C.safeCopyOf = lookOp({ name: "safe_copy_of", args: asked });

export const toolCatalog: typeof C.toolCatalog = lookOp({ name: "tool_catalog", args: {} });

export const securityTools: typeof C.securityTools = lookOp({ name: "security_tools", args: {} });

export const addSecurityTool: typeof C.addSecurityTool = authoredOp({
  name: "add_security_tool",
  weighs: rung("reversible"),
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
  weighs: without("observation", true),
  on: TOOL_KIND,
  args: { tool: text },
});

export const removeSecurityTool: typeof C.removeSecurityTool = authoredOp({
  name: "remove_security_tool",
  weighs: rung("reversible"),
  on: TOOL_KIND,
  args: { tool: text },
});

export const scannerState: typeof C.scannerState = lookOp({ name: "scanner_state", args: {} });

export const fetchSignatures: typeof C.fetchSignatures = authoredOp({
  name: "fetch_signatures",
  weighs: without("machinery", false),
  args: {},
});
