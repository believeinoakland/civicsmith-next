// What calendar declares: its package and id kinds, and its ops with the parsers their arguments enter by from outside. A
// parser checks only each argument's type; what each holds is judged by the op.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type { ArgumentsMalformed } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { MODEL_USES } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-calendar");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** A recurrence's id kind. One may rest on a document some calls may not see, so it carries no count. An id in the
 *  earlier form, `rec-` and a number, is read as it is held and never made. */
// canon:dcw5xt — An id carries no count and is never issued again
export const RECURRENCE_ID: IdKind<"RCR"> = must(declareIdKind("RCR", "opaque", null, false), "the recurrence id kind");

/** The id kind of what the overdue scan raised, by which a position in its feed tells nothing of what was raised
 *  before. */
// canon:m3nb22 — A count is a disclosure
export const RAISED_ID: IdKind<"OVD"> = must(declareIdKind("OVD", "opaque", null, false), "the raised id kind");

export const CALENDAR_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([RECURRENCE_ID, RAISED_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-traverse"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- parsers ----

/** How one argument is typed: text, a list of texts, either of those or `null`, a number, a number or `null`, a list
 *  of anything, or anything (an absent nullable or `unknown` argument reads `null`). */
type FieldType = "text" | "texts" | "text?" | "texts?" | "number" | "number?" | "list" | "any";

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
    case "list":
      return Array.isArray(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
export function parser<A>(
  fields: Readonly<Record<string, FieldType>>,
): (input: unknown) => Outcome<A, ArgumentsMalformed> {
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

/** Declares an authored op, admitted to a member's own session. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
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

/** The classes of a look that a package's housekeeping makes too, with no member behind it. */
const HOUSEKEEPING: readonly CallerClass[] = ["interface", "assistant", "scheduler"];

/** Declares a look, which members in their session reach, and the assistant too unless the classes say otherwise. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  classes: readonly CallerClass[] = ["interface", "assistant"],
): Op<A, T, Codes, LookNature> {
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes,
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

// ---- progressions ----

export const parseDeclareProgression = parser<Args<typeof C.declareProgression>>({
  key: "text",
  name: "text",
  follows: "texts",
  stages: "list",
  basis: "any",
  revises: "number?",
});
export const declareProgression: typeof C.declareProgression = authoredOp(
  "declare_progression",
  parseDeclareProgression,
);

export const parseReadProgression = parser<Args<typeof C.readProgression>>({ key: "text", version: "number?" });
export const readProgression: typeof C.readProgression = lookOp("read_progression", parseReadProgression);

export const parseProgressions = parser<Args<typeof C.progressions>>({
  kind: "text?",
  after: "text?",
  limit: "number",
});
// A page's own read: the assistant finds a progression by a search.
export const progressions: typeof C.progressions = lookOp("progressions", parseProgressions, ["interface"]);

export const parsePlace = parser<Args<typeof C.placeInStage>>({
  progression: "text",
  entity: "text",
  stage: "text",
  item: "text",
  reason: "text",
});
export const placeInStage: typeof C.placeInStage = authoredOp("place_in_stage", parsePlace);

export const parseTakeOut = parser<Args<typeof C.takeOutOfStage>>({
  progression: "text",
  entity: "text",
  stage: "text",
  item: "text",
  reason: "text",
});
export const takeOutOfStage: typeof C.takeOutOfStage = authoredOp("take_out_of_stage", parseTakeOut);

export const parsePlacingsIn = parser<Args<typeof C.placingsIn>>({
  progression: "text",
  entity: "text",
  after: "text?",
  limit: "number",
});
export const placingsIn: typeof C.placingsIn = lookOp("placings_in", parsePlacingsIn);

export const parsePlacingsOf = parser<Args<typeof C.placingsOf>>({ item: "text", after: "text?", limit: "number" });
export const placingsOf: typeof C.placingsOf = lookOp("placings_of", parsePlacingsOf);

export const parseDischarge = parser<Args<typeof C.dischargeStage>>({
  progression: "text",
  entity: "text",
  stage: "text",
  document: "any",
  reason: "text",
});
export const dischargeStage: typeof C.dischargeStage = authoredOp("discharge_stage", parseDischarge);

export const parseDecide = parser<Args<typeof C.decideQuestion>>({
  progression: "text",
  stage: "text",
  version: "number",
  decision: "text",
  reason: "text",
});
export const decideQuestion: typeof C.decideQuestion = authoredOp("decide_question", parseDecide);

export const parseReadInstance = parser<Args<typeof C.readInstance>>({ progression: "text", entity: "text" });
export const readInstance: typeof C.readInstance = lookOp("read_instance", parseReadInstance, HOUSEKEEPING);

export const parseInstancesFor = parser<Args<typeof C.instancesFor>>({
  over: "texts",
  after: "text?",
  limit: "number",
});
export const instancesFor: typeof C.instancesFor = lookOp("instances_for", parseInstancesFor, HOUSEKEEPING);

// ---- due dates ----

export const parseProposeDeadline = parser<Args<typeof C.proposeDeadline>>({ ask: "any" });
export const proposeDeadline: typeof C.proposeDeadline = lookOp("propose_deadline", parseProposeDeadline);

export const parseWorkOutDeadline = parser<Args<typeof C.workOutDeadline>>({
  from: "text",
  rule: "text?",
  office: "text?",
  on: "text?",
});
export const workOutDeadline: typeof C.workOutDeadline = lookOp("work_out_deadline", parseWorkOutDeadline);

// ---- local facts ----

export const parseActOnLocalFact = parser<Args<typeof C.actOnLocalFact>>({
  path: "text",
  act: "text",
  value: "any",
  how: "text",
});
export const actOnLocalFact: typeof C.actOnLocalFact = authoredOp("act_on_local_fact", parseActOnLocalFact);

export const parseLocalFact = parser<Args<typeof C.localFact>>({ path: "text" });
export const localFact: typeof C.localFact = lookOp("local_fact", parseLocalFact);

export const parsePageArgs = parser<Args<typeof C.factsDue>>({ after: "text?", limit: "number" });
export const factsDue: typeof C.factsDue = lookOp("facts_due", parsePageArgs);
// It answers administrators only, and the assistant never administers.
// canon:74nses — An act the caller's class would be refused is not offered to that class
export const rulesDue: typeof C.rulesDue = lookOp("rules_due", parsePageArgs, ["interface"]);

// ---- recurrences ----

export const parseHoldRecurrence = parser<Args<typeof C.holdRecurrence>>({
  body: "text",
  rule: "text",
  start: "text",
  zone: "text",
  from: "any",
});
export const holdRecurrence: typeof C.holdRecurrence = authoredOp("hold_recurrence", parseHoldRecurrence, REVERSIBLE);

export const parseWithdrawRecurrence = parser<Args<typeof C.withdrawRecurrence>>({
  recurrence: "text",
  reason: "text",
});
export const withdrawRecurrence: typeof C.withdrawRecurrence = authoredOp(
  "withdraw_recurrence",
  parseWithdrawRecurrence,
);

export const parseExpectedMeetings = parser<Args<typeof C.expectedMeetings>>({
  sight: "text",
  body: "text",
  from: "text",
  to: "text",
});
export const expectedMeetings: typeof C.expectedMeetings = lookOp(
  "expected_meetings",
  parseExpectedMeetings,
  HOUSEKEEPING,
);
