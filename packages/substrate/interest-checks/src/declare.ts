// What the checks declare: their package and id kind, and their ops with the parsers their arguments enter by from
// outside. A parser checks only each argument's type; what each holds is judged by the op.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { MODEL_USES } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-interest-checks");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// Every check is answered to every caller (`interestChecks`), so a counter tells nothing hidden.
export const CHECK_ID: IdKind<"CHK"> = must(declareIdKind("CHK", "sequential", null, false), "the check id kind");

export const INTEREST_CHECKS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([CHECK_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-money"),
    named("@civicsmith/substrate-organisations"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
export const CHECK_EXPORT_CLASSES: typeof C.CHECK_EXPORT_CLASSES = Object.freeze({
  interest_check: "administrators_only",
  check_result: "administrators_only",
});

/** Whether a value is one of a closed list. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a number, a boolean, or anything (an absent nullable or `any`
 *  argument reads `null`). */
type FieldType = "text" | "text?" | "number" | "boolean" | "any";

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
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, "arguments_malformed"> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const optional = type.endsWith("?") || type === "any";
      const given = input[key] === undefined && optional ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

/** An act whose reason is taken with it. */
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that the same one again takes back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted in a member's own session. */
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
      asksPassword: undefined,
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

// ---- ops ----

export const parseDefineCheck = parser<Args<typeof C.defineCheck>>({
  check: "text?",
  name: "text",
  condition: "any",
  denominator: "text",
  reason: "text",
});
export const defineCheck: typeof C.defineCheck = authoredOp("define_check", parseDefineCheck, REASONED);

export const parseSwitchCheck = parser<Args<typeof C.switchCheck>>({ check: "text", project: "text", on: "boolean" });
export const switchCheck: typeof C.switchCheck = authoredOp("switch_check", parseSwitchCheck, REVERSIBLE);

export const parseCheckGate = parser<Args<typeof C.recordCheckGate>>({
  check: "text",
  version: "number",
  goldSet: "text",
  falseAlarmRate: "number",
});
export const recordCheckGate: typeof C.recordCheckGate = authoredOp("record_check_gate", parseCheckGate, OBSERVATION);

/** Reads arguments that hold nothing: whatever is given, nothing is read from it. */
export const parseNothing = (_input: unknown): Outcome<Record<never, never>, never> => ({ ok: true, value: {} });
export const interestChecks: typeof C.interestChecks = lookOp("interest_checks", parseNothing);

export const parseCheckResults = parser<Args<typeof C.checkResults>>({
  project: "text",
  after: "text?",
  limit: "number",
});
export const checkResults: typeof C.checkResults = lookOp("check_results", parseCheckResults);
