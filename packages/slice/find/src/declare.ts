// What find declares: its package, and its ops with the parsers their arguments enter by from outside. A parser checks
// only each argument's type; what each holds is judged by the op.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type Ground,
  type LookNature,
  type ModelUse,
  type Op,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import * as uses from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const FIND_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      ...["authority", "dimension", "grammar", "ops", "provenance", "record", "scheduler", "store"].map(
        (name) => `kernel-${name}`,
      ),
      ...["acquisition", "capture", "file-safety", "interpretation", "review", "text", "withholding"].map(
        (name) => `intake-${name}`,
      ),
      "slice-content",
      "substrate-entities",
    ].map((name) => named(`@civicsmith/${name}`)),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
/** A list no longer than any here may be: how many is too many is refused by its own code. */
const LIST_MOST = 100_000;
const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.length <= LIST_MOST && value.every(check);
const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const any =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));

/** Whether a value is an object holding each of the fields given, of its type, and none but those. */
const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(checks, key)) &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

/** Whether a value is plain JSON of no great depth. */
const plainTo =
  (depth: number): Check =>
  (value) =>
    value === null ||
    typeof value === "boolean" ||
    text(value) ||
    number(value) ||
    (depth > 0 && Array.isArray(value) && value.every(plainTo(depth - 1))) ||
    (depth > 0 &&
      isObject(value) &&
      Object.entries(value).every(([key, held]) => text(key) && plainTo(depth - 1)(held)));
const json = plainTo(8);

const focus = fields({ in: word("focus"), project: text });
const documents = fields({ in: word("documents"), documents: list(text) });
const selection = fields({ in: word("selection"), selection: text });
const whole = fields({ in: word("whole"), from: orNull(text) });
const only = orNull(
  any(
    fields({ only: word("changed_since"), since: text }),
    fields({ only: word("watched", "flagged", "awaiting_review") }),
  ),
);
const askFields = {
  query: text,
  within: any(focus, whole, documents, selection),
  only,
  lanes: orNull(list(text)),
  on: orNull(fields({ from: text, to: text })),
};
const searchFields = { ...askFields, join: orNull(word("all", "any")) };
const ask = any(fields(searchFields), fields({ ...searchFields, tally: (value) => value === false }));
/** One that says by which reading. */
const readAsk = fields({ ...askFields, join: word("all", "any") });
const paged = { after: orNull(text), limit: ((value) => typeof value === "number") as Check };

// ---- ops ----

const SESSION: readonly CallerClass[] = ["interface"];
const BOTH: readonly CallerClass[] = ["interface", "assistant"];
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
const OPERATOR: readonly CallerClass[] = ["operator"];

type Spec = {
  readonly name: string;
  readonly args: Readonly<Record<string, Check>>;
  readonly classes: readonly CallerClass[];
  readonly model?: ModelUse;
};

const parser =
  (checks: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<unknown, ArgumentsMalformed> =>
    fields(checks)(input) ? accept(input) : refuse("arguments_malformed");

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. */
const common = <A, Codes extends string>({ name, args, classes, model }: Spec) => ({
  owner: PACKAGE_NAME,
  name,
  classes,
  applies: "one" as const,
  target: null,
  dryRun: false,
  parse: parser(args) as (input: unknown) => Outcome<A, ArgumentsMalformed & Codes>,
  model,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(spec: Spec): Op<A, T, Codes, LookNature> =>
  must(declareOp<A, "one", T, Codes, LookNature>({ ...common<A, Codes>(spec), nature: "look" }), `the op ${spec.name}`);

// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const authoredOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec & { readonly ground: Ground },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...common<A, Codes>(spec),
      nature: "authored",
      weight: { rung: null, ground: spec.ground, neverUndone: false, effectOutside: false },
    }),
    `the op ${spec.name}`,
  );

export const vocabulary: typeof C.vocabulary = lookOp({
  name: "vocabulary",
  args: {},
  classes: BOTH,
  model: uses.VOCABULARY_USE,
});
export const search: typeof C.search = lookOp({
  name: "search",
  args: { ask, ...paged },
  classes: BOTH,
  model: uses.SEARCH_USE,
});
export const countMatches: typeof C.countMatches = lookOp({
  name: "count_matches",
  args: { ask },
  classes: BOTH,
  model: uses.COUNT_USE,
});
export const countValues: typeof C.countValues = lookOp({
  name: "count_values",
  args: { ask, lane: text, field: text },
  classes: BOTH,
  model: uses.VALUES_USE,
});
export const browse: typeof C.browse = lookOp({
  name: "browse",
  args: {
    kinds: orNull(list(text)),
    within: any(focus, whole, documents, selection),
    only,
    order: orNull(
      fields({ by: word("changed", "name", "kind", "state"), descending: (value) => typeof value === "boolean" }),
    ),
    ...paged,
  },
  classes: BOTH,
  model: uses.BROWSE_USE,
});
export const findInThis: typeof C.findInThis = lookOp({
  name: "find_in_this",
  args: { ask: fields({ within: any(focus, documents, selection), kinds: list(text), term: orNull(text) }), ...paged },
  classes: BOTH,
  model: uses.FIND_IN_THIS_USE,
});

const thing = any(fields({ id: text }), fields({ document: text, place: json }));
export const holdSelection: typeof C.holdSelection = authoredOp({
  name: "hold_selection",
  args: {
    ask: any(
      fields({ of: word("things"), things: list(thing) }),
      fields({ of: word("search"), ask: readAsk, lane: text }),
    ),
  },
  classes: SESSION,
  ground: "own_settings",
});
export const readSelection: typeof C.readSelection = authoredOp({
  name: "read_selection",
  args: { selection: text, ...paged },
  classes: SESSION,
  ground: "own_settings",
});
export const mySelections: typeof C.mySelections = lookOp({ name: "my_selections", args: {}, classes: SESSION });
export const releaseSelection: typeof C.releaseSelection = authoredOp({
  name: "release_selection",
  args: { selection: orNull(text) },
  classes: SESSION,
  ground: "own_settings",
});

export const checkIndex: typeof C.checkIndex = lookOp({ name: "check_index", args: paged, classes: OPERATOR });
export const remakeIndex: typeof C.remakeIndex = authoredOp({
  name: "remake_index",
  args: {},
  classes: OPERATOR,
  ground: "machinery",
});
