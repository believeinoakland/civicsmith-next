// What patterns declares: its package, and its ops with the parsers their arguments enter by from outside. A parser checks
// only each argument's type; what each holds is judged by the op.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type { ArgumentsMalformed } from "@civicsmith/substrate-datasets";
import type * as C from "../contract.ts";
import { MODEL_USES } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

const PACKAGE_NAME = named("@civicsmith/substrate-patterns");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const PATTERNS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-authority"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-money"),
    named("@civicsmith/substrate-obligations"),
    named("@civicsmith/substrate-datasets"),
    named("@civicsmith/substrate-analysis"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- parsers ----

/** How one argument is typed: text, or that or `null` (an absent one reads `null`), a number, or yes or no. */
type FieldType = "text" | "text?" | "number" | "boolean";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "boolean":
      return typeof value === "boolean";
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input) || Object.keys(input).some((key) => !(key in fields)))
      return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const given = input[key] === undefined && type === "text?" ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

// ---- ops ----

/** Declares an authored op, admitted to a member's own session. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight,
      parse,
    }),
    `the op ${name}`,
  );
}

/** Declares a look, which members in their session and the assistant reach. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model: MODEL_USES[name],
    }),
    `the op ${name}`,
  );
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored"> ? A : never;

/** Reads arguments that hold nothing: whatever is given, nothing is read from it. */
const parseNothing = (_input: unknown): Outcome<Record<never, never>, never> => ({ ok: true, value: {} });
export const patterns: typeof C.patterns = lookOp("patterns", parseNothing);

export const parseRecordGate = parser<Args<typeof C.recordPatternGate>>({
  pattern: "text",
  goldSet: "text",
  falseAlarmRate: "text",
});
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const recordPatternGate: typeof C.recordPatternGate = authoredOp("record_pattern_gate", parseRecordGate, {
  rung: null,
  ground: "observation",
  neverUndone: false,
  effectOutside: false,
});

export const parseSwitchPattern = parser<Args<typeof C.switchPattern>>({
  pattern: "text",
  project: "text",
  on: "boolean",
});
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const switchPattern: typeof C.switchPattern = authoredOp("switch_pattern", parseSwitchPattern, {
  rung: "reversible",
  neverUndone: false,
  effectOutside: false,
});

export const parsePatternResults = parser<Args<typeof C.patternResults>>({
  project: "text",
  pattern: "text?",
  after: "text?",
  limit: "number",
});
export const patternResults: typeof C.patternResults = lookOp("pattern_results", parsePatternResults);
