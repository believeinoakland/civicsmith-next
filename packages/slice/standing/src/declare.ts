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
import { named, PACKAGE_NAME, STANDING_NEWS_ID, STANDING_QUESTION_ID } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";
import { ASK_MAX } from "./values.ts";

// canon:yzad1w — The member stops it at any time
// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const STANDING_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([STANDING_QUESTION_ID, STANDING_NEWS_ID]),
  dependsOn: Object.freeze(
    [
      ...["authority", "credentials", "grammar", "notice", "ops", "scheduler", "store"].map((name) => `kernel-${name}`),
      "intake-withholding",
      ...["bias", "content", "find", "watches"].map((name) => `slice-${name}`),
    ].map((name) => named(`@civicsmith/${name}`)),
  ),
}) as PackageDeclaration<CorpusScope>;

/** What an act of this package acts on, as an item names it. */
export const TARGET = "standing_question";

// ---- parsers ----

type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const string: Check = (value) => typeof value === "string";
/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const flag: Check = (value) => typeof value === "boolean";
const number: Check = (value) => typeof value === "number";
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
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

const named_ = [
  fields({ in: word("focus"), project: text }),
  fields({ in: word("documents"), documents: list(text) }),
  fields({ in: word("selection"), selection: text }),
];
const search = fields({
  query: text,
  within: any(...named_, fields({ in: word("whole"), from: orNull(text) })),
  only: orNull(
    any(
      fields({ only: word("changed_since"), since: text }),
      fields({ only: word("watched", "flagged", "awaiting_review") }),
    ),
  ),
  lanes: orNull(list(text)),
  on: orNull(fields({ from: text, to: text })),
  // canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
  join: word("all", "any"),
});
const findInThis = fields({ within: any(...named_), kinds: list(text), term: orNull(text) });
const isAsk = any(fields({ search }), fields({ findInThis }));
const ask: Check = (value) => isAsk(value) && JSON.stringify(value).length <= ASK_MAX;

// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
const over = any(fields({ kind: word("question", "project"), item: text }), fields({ kind: word("record") }));
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
const every = word("daily", "weekly", "monthly");
const paged = { after: orNull(text), limit: number };

// ---- ops ----

// canon:yzad1w — The member stops it at any time
const SESSION: readonly CallerClass[] = ["interface"];

type Spec = {
  readonly name: string;
  readonly args: Readonly<Record<string, Check>>;
  readonly target?: string;
};

const parser =
  (checks: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<unknown, ArgumentsMalformed> =>
    fields(checks)(input) ? accept(input) : refuse("arguments_malformed");

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. */
const common = <A, Codes extends string>({ name, args, target = undefined }: Spec) => ({
  owner: PACKAGE_NAME,
  name,
  classes: SESSION,
  applies: "one" as const,
  target: target ?? null,
  dryRun: false,
  parse: parser(args) as (input: unknown) => Outcome<A, ArgumentsMalformed & Codes>,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(spec: Spec): Op<A, T, Codes, LookNature> =>
  must(declareOp<A, "one", T, Codes, LookNature>({ ...common<A, Codes>(spec), nature: "look" }), `the op ${spec.name}`);

const authoredOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec & { readonly weight: Weight; readonly asksPassword?: boolean },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...common<A, Codes>(spec),
      nature: "authored",
      weight: spec.weight,
      asksPassword: spec.asksPassword,
    }),
    `the op ${spec.name}`,
  );

// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OWN: Weight = { rung: null, ground: "own_settings", neverUndone: false, effectOutside: false };

export const askStanding: typeof C.askStanding = authoredOp({
  name: "ask_standing",
  args: { words: orNull(string), ask, over, every, until: text, read: flag },
  weight: OWN,
});
export const changeStanding: typeof C.changeStanding = authoredOp({
  name: "change_standing",
  args: { question: text, every: orNull(every), until: orNull(text) },
  target: TARGET,
  weight: OWN,
});
export const readStanding: typeof C.readStanding = authoredOp({
  name: "read_standing",
  args: { question: text, read: flag },
  target: TARGET,
  weight: OWN,
});
export const stopStanding: typeof C.stopStanding = authoredOp({
  name: "stop_standing",
  args: { question: text },
  target: TARGET,
  weight: OWN,
});
export const clearStanding: typeof C.clearStanding = authoredOp({
  name: "clear_standing",
  args: { question: text },
  target: TARGET,
  weight: { rung: "terminal", neverUndone: true, effectOutside: false },
  asksPassword: true,
});
export const standingQuestions: typeof C.standingQuestions = lookOp({
  name: "standing_questions",
  args: { running: flag, ...paged },
});
export const standingNews: typeof C.standingNews = lookOp({
  name: "standing_news",
  args: { question: orNull(text), ...paged },
});
