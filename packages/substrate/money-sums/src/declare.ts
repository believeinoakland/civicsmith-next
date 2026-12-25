// What this package declares to the store and to ops: its name, the meaning scope and what it depends on.
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`money-sums: ${name} is not a package's name`);
  return parsed.value;
}

export const MONEY_SUMS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: named("@civicsmith/substrate-money-sums"),
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-money"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-traverse"),
  ]),
});

// ---- parsers ----

/** How one argument is typed: text, a list of texts, either of those or `null`, a number, a boolean, a list of
 *  anything, or anything (an absent nullable or `unknown` argument reads `null`). */
type FieldType = "text" | "texts" | "text?" | "texts?" | "number" | "number?" | "boolean" | "list" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "texts":
      return Array.isArray(value) && value.every((item) => typeof item === "string");
    case "text?":
      return value === null || typeof value === "string";
    case "texts?":
      return value === null || (Array.isArray(value) && value.every((item) => typeof item === "string"));
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "number?":
      return value === null || (typeof value === "number" && Number.isFinite(value));
    case "boolean":
      return typeof value === "boolean";
    case "list":
      return Array.isArray(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
export function parser<A>(
  fields: Readonly<Record<string, FieldType>>,
): (input: unknown) => Outcome<A, C.ArgumentsMalformed> {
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

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that another act of this package, or the same one again, takes back. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
/** An act by which a decided one lands, and no decision of its own. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const MACHINERY: Weight = { rung: null, ground: "machinery", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to the classes given (a member's own session unless said otherwise). */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
  classes: readonly CallerClass[] = ["interface"],
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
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

const MODEL_USES = modelUses;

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

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored" | "propose"> ? A : never;

// ---- totals and reconciling ----

export const parseSummable = parser<Args<typeof C.summable>>({ facts: "texts" });
export const summable: typeof C.summable = lookOp("money_summable", parseSummable);

export const parseReconcile = parser<Args<typeof C.reconcile>>({ a: "text", b: "text" });
export const reconcile: typeof C.reconcile = lookOp("money_reconcile", parseReconcile);

// ---- amount checks ----

export const parseStateParameter = parser<Args<typeof C.stateCheckParameter>>({
  check: "text",
  name: "text",
  value: "text",
  cites: "any",
  contract: "text?",
});
export const stateCheckParameter: typeof C.stateCheckParameter = authoredOp(
  "state_check_parameter",
  parseStateParameter,
  OBSERVATION,
);

export const parseContractChecks = parser<Args<typeof C.contractChecks>>({ contract: "text" });
export const contractChecks: typeof C.contractChecks = lookOp("contract_checks", parseContractChecks);

export const parseFlowChecks = parser<Args<typeof C.flowChecks>>({ progression: "text", entity: "text" });
export const flowChecks: typeof C.flowChecks = lookOp("flow_checks", parseFlowChecks);

// ---- detectors ----

export const parseDefineDetector = parser<Args<typeof C.defineDetector>>({
  detector: "text?",
  label: "text",
  population: "any",
  condition: "any",
  parameters: "list",
  denominator: "text",
  derivation: "text",
});
export const defineDetector: typeof C.defineDetector = authoredOp("define_detector", parseDefineDetector);

export const parseSwitchDetector = parser<Args<typeof C.switchDetector>>({
  detector: "text",
  project: "text",
  on: "boolean",
});
export const switchDetector: typeof C.switchDetector = authoredOp("switch_detector", parseSwitchDetector, REVERSIBLE);

export const parseRecordGate = parser<Args<typeof C.recordDetectorGate>>({
  detector: "text",
  version: "number",
  goldSet: "text",
  falseAlarmRate: "number",
});
export const recordDetectorGate: typeof C.recordDetectorGate = authoredOp(
  "record_detector_gate",
  parseRecordGate,
  OBSERVATION,
);

/** Reads arguments that hold nothing: whatever is given, nothing is read from it. */
export const parseNothing = (_input: unknown): Outcome<Record<never, never>, never> => ({ ok: true, value: {} });
export const detectors: typeof C.detectors = lookOp("detectors", parseNothing);

export const parseDetectorResults = parser<Args<typeof C.detectorResults>>({
  project: "text",
  after: "text?",
  limit: "number",
});
export const detectorResults: typeof C.detectorResults = lookOp("detector_results", parseDetectorResults);
