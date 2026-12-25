// What the package declares: its name, id kind and tables, and its ops with the parsers their arguments enter by. A
// parser judges only that each argument is of its type; what it holds is the op's.
import type { GatewayProvider, KeyholderLimit } from "@civicsmith/fleet-keyholder";
import type { AiPart } from "@civicsmith/found-ai-gate";
import type { ProjectId } from "@civicsmith/kernel-authority";
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import { type HeadScope, type PackageDeclaration, type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { money } from "./money.ts";
import { accept, must, refuse } from "./outcome.ts";
import { byName, either, flag, list, oneOf, orNull, type Read, record, text } from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { aiId, CHECKS, checkAnswer, id, PARTS, priceLine, teamFact } from "./words.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/slice-ai-catalog");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:dcw5xt — An id carries no count and is never issued again
export const AI_TEST_ID: IdKind<"AITEST"> = must(declareIdKind("AITEST", "opaque", null, false), "a test's id");

// canon:6f95mq — The head: who is asking, what they may see, and the lists every call needs
export const AI_CATALOG_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: TABLES,
  idKinds: Object.freeze([AI_TEST_ID]),
  dependsOn: Object.freeze(
    ["grammar", "store", "ops", "authority", "credentials", "scheduler"].map((name) =>
      named(`@civicsmith/kernel-${name}`),
    ),
  ),
}) as PackageDeclaration<HeadScope>;

// ---- arguments ----

/** The most items one argument lists. */
const ITEMS_MAX = 1000;

const project = text as Read<ProjectId>;
const kind = <K extends string>(word: K): Read<K> => oneOf([word]);
type ProjectGiven = Extract<C.OwnerGiven, { readonly kind: "project" }>;
const team = record<{ readonly kind: "team" }>({ kind: kind("team") });
const oneProject = record<ProjectGiven>({ kind: kind("project"), project });
const teamOrProject = either<Exclude<C.OwnerGiven, { readonly kind: "own" }>>(team, oneProject);
const owner = either<C.OwnerGiven>(team, oneProject, record<{ readonly kind: "own" }>({ kind: kind("own") }));

const limitsTold = list(text as Read<KeyholderLimit>, 100);
/** The gateway's name for a custom provider the team told it of. One of the gateway's own is asked by other paths than a
 *  team's own AI has. */
const customProvider: Read<GatewayProvider> = (value) =>
  typeof value === "string" && /^custom-[a-z0-9_-]{1,93}$/.test(value) ? (value as GatewayProvider) : undefined;

type OwnGiven = Omit<C.OwnAi, "ai" | "plan" | "recipient" | "result">;
const own = record<OwnGiven>({
  name: text,
  address: text,
  gateway: orNull(customProvider),
  model: id,
  adapter: text,
  host: id,
  developer: id,
  checks: record<C.OwnAi["checks"]>(byName(CHECKS, () => teamFact(checkAnswer))),
  prices: teamFact<readonly C.PriceLine[]>((value) => {
    const lines = list(priceLine, ITEMS_MAX)(value);
    // Amounts of two currencies are never added, so prices in two could never give what a call cost.
    return lines !== undefined && new Set(lines.map((line) => line.price.currency)).size === 1 ? lines : undefined;
  }),
});
const parts = (value: unknown): readonly AiPart[] | undefined => {
  const read = list(oneOf(PARTS), PARTS.length)(value);
  return read === undefined || read.length === 0 ? undefined : read;
};

// ---- ops ----

/** An op as its contract declares it, with how its arguments are read. */
export type Declared<A, T extends JsonValue, Codes extends string, N extends "look" | "authored"> = {
  readonly op: Op<A, T, Codes, N>;
  readonly parse: (input: unknown) => Outcome<A, C.ArgumentsMalformed>;
};

const parser =
  <A>(read: Read<A>) =>
  (input: unknown): Outcome<A, C.ArgumentsMalformed> => {
    const args = read(input);
    return args === undefined ? refuse("arguments_malformed") : accept(args);
  };

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = Object.freeze({ rung: "reasoned", neverUndone: false, effectOutside: false });
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
const SENT_OUTSIDE: Weight = Object.freeze({ rung: "reasoned", neverUndone: false, effectOutside: true });

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer Codes, infer _N> ? Codes : never;

/** Declares an act of a member's in their own session. */
function act<O>(name: string, read: Read<ArgsOf<O>>, weight: Weight = REASONED) {
  const parse = parser(read);
  const op = must(
    declareOp<ArgsOf<O>, "one", AnswerOf<O>, CodesOf<O>, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      parse: parse as (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>,
    }),
    `the op ${name}`,
  );
  return { op, parse };
}

/** Declares a look in a member's session. */
function look<O>(name: string, read: Read<ArgsOf<O>>) {
  const parse = parser(read);
  const op = must(
    declareOp<ArgsOf<O>, "one", AnswerOf<O>, CodesOf<O>, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse: parse as (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>,
    }),
    `the op ${name}`,
  );
  return { op, parse };
}

const checkId = id as Read<C.CheckId>;
const teamCheckId = id as Read<C.TeamCheckId>;
const testId = id as Read<C.AiTestId>;
const nothing = record<Record<never, never>>({});
const onOff = record<{ readonly on: boolean }>({ on: flag });
const ofProject = record<{ readonly project: ProjectId | null }>({ project: orNull(project) });
const password = text;

export const OPS = {
  allowAis: act<typeof C.allowAis>("allow_ais", record({ for: teamOrProject, ais: orNull(list(aiId, ITEMS_MAX)) })),
  requireCheck: act<typeof C.requireCheck>(
    "require_ai_check",
    record({ for: owner, check: checkId, required: flag, acceptsExceptions: flag }),
  ),
  writeCheck: act<typeof C.writeCheck>("write_ai_check", record({ words: text })),
  removeCheck: act<typeof C.removeCheck>("remove_ai_check", record({ check: teamCheckId })),
  answerCheck: act<typeof C.answerCheck>(
    "answer_ai_check",
    record({ check: teamCheckId, ai: aiId, answer: checkAnswer, basis: text }),
  ),
  keepFromAi: act<typeof C.keepFromAi>("keep_from_ai", record({ what: teamOrProject, on: flag, reason: orNull(text) })),
  saveOwnAi: act<typeof C.saveOwnAi>("save_own_ai", record({ ai: orNull(aiId), own })),
  removeOwnAi: act<typeof C.removeOwnAi>("remove_own_ai", record({ ai: aiId })),
  startTest: act<typeof C.startTest>(
    "start_ai_test",
    record({ ai: aiId, parts, withKey: flag, ceiling: money, named: orNull(text), limitsTold, password }),
  ),
  stopTest: act<typeof C.stopTest>("stop_ai_test", record({ test: testId })),
  sendTestResults: act<typeof C.sendTestResults>(
    "send_ai_test_results",
    record({ test: testId, send: flag }),
    SENT_OUTSIDE,
  ),
  switchRetests: act<typeof C.switchRetests>("switch_ai_retests", onOff),
  keptFromAi: look<typeof C.keptFromAi>("kept_from_ai", ofProject),
  aiCatalog: look<typeof C.aiCatalog>("ai_catalog", ofProject),
  aiResults: look<typeof C.aiResults>("ai_results", nothing),
  estimateTest: look<typeof C.estimateTest>("estimate_ai_test", record({ ai: aiId, parts })),
  aiTests: look<typeof C.aiTests>("ai_tests", nothing),
  aiTestHolds: look<typeof C.aiTestHolds>("ai_test_holds", record({ test: testId })),
};
