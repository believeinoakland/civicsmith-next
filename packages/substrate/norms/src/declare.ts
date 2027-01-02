// What the core declares: its package, its two id kinds, the norm bundle type, the relation roles, and its ops with the
// parsers their arguments enter by from outside. A parser checks only each argument's type; what each holds is judged by
// the op itself.
import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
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

export const PACKAGE_NAME = named("@civicsmith/substrate-norms");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
// canon:dcw5xt — An id carries no count and is never issued again
// canon:a7ncz0 — The id grammar
export const NORM_ID: IdKind<"STD"> = must(
  declareIdKind("STD", "opaque", "sequential", false, true),
  "the norm id kind",
);
export const FACT_ID: IdKind<"NRF"> = must(declareIdKind("NRF", "opaque", null, false), "the fact id kind");

/** The norm bundle's type name. */
export const NORM_TYPE = must(parseObjectTypeName("norm"), "the norm bundle's type name");

/** The one state a norm bundle is held in: a declaration has no lifecycle; it is superseded by another norm. */
export const HELD_STATE = "held";

// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
export const NORM_BUNDLE: BundleType = must(
  declareBundleType(NORM_TYPE, NORM_ID, [
    {
      version: 1,
      headings: [],
      machine: { states: [HELD_STATE], legacyStates: [], transitions: [], retired: [], lowest: HELD_STATE },
    },
  ]),
  "the norm bundle type",
);

// canon:j3f7kz — A norm is team-wide, and public law is shared by every project
export const NORMS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([NORM_ID, FACT_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-provenance"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// canon:yg1mnz — The temporal set: amends, repeals, renumbers, recodifies
export const TEMPORAL_ROLES: readonly C.TemporalRole[] = Object.freeze([
  "amends",
  "repeals",
  "renumbers",
  "recodifies",
]);
// canon:y9gv9v — The referential set: refers to, defines, excepts, implements, incorporates
export const REFERENTIAL_ROLES: readonly C.ReferentialRole[] = Object.freeze([
  "refers_to",
  "defines",
  "excepts",
  "implements",
  "incorporates",
]);
export const RELATION_ROLES: readonly C.RelationRole[] = Object.freeze([...TEMPORAL_ROLES, ...REFERENTIAL_ROLES]);

export const PASSAGES_MAX = 50 as const;

// canon:efsctg — Force, of a provision
export const FORCES: readonly C.Force[] = Object.freeze([
  "requires",
  "recommends",
  "allows",
  "mandatory",
  "discretionary",
]);

// canon:p5ng83 — Copy, of a norm's text
export const COPY_KINDS: readonly C.CopyKind[] = Object.freeze([
  "official",
  "codifier",
  "in_force",
  "draft",
  "superseded",
  "production",
  "vendor_model",
  "undetermined",
]);

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a whole number, a list, a list of texts, one or `null`, a truth
 *  value, one or `null`, or anything (an absent `bool?` or `any` argument reads `null`). */
type FieldType = "text" | "text?" | "whole" | "list" | "texts" | "texts?" | "bool" | "bool?" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "whole":
      return Number.isSafeInteger(value);
    case "list":
      return Array.isArray(value);
    case "texts":
      return Array.isArray(value) && value.every((one) => typeof one === "string");
    case "texts?":
      return value === null || fieldOk(value, "texts");
    case "bool":
      return typeof value === "boolean";
    case "bool?":
      return value === null || typeof value === "boolean";
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, C.ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const given = input[key] === undefined && (type === "any" || type === "bool?") ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored" | "propose"> ? A : never;

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };
/** An act that records what was observed, and that no act takes back. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVATION: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to a member's own session only. */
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

// ---- a norm and the rows beside it ----

export const parseDeclareNorm = parser<Args<typeof C.declareNorm>>({
  citation: "text",
  kind: "text",
  issuer: "any",
  held: "any",
  copy: "any",
  period: "any",
  basis: "any",
  supersedes: "text?",
  corrects: "bool?",
  reason: "text",
  inquiry: "text?",
  restrictedTo: "texts?",
  detail: "any",
});
export const declareNorm: typeof C.declareNorm = authoredOp("declare_norm", parseDeclareNorm);

export const parseHoldPortion = parser<Args<typeof C.holdPortion>>({
  norm: "text",
  path: "text",
  passage: "any",
  requires: "list",
});
export const holdPortion: typeof C.holdPortion = authoredOp("hold_norm_portion", parseHoldPortion, OBSERVATION);

export const parseRecordForce = parser<Args<typeof C.recordForce>>({
  norm: "text",
  path: "text",
  force: "text",
  cites: "any",
  detail: "any",
  reason: "text",
});
export const recordForce: typeof C.recordForce = authoredOp("record_norm_force", parseRecordForce);

export const parseRelationsOf = parser<Args<typeof C.relationsOf>>({
  norm: "text",
  set: "text",
  side: "text",
  withdrawn: "bool",
  after: "text?",
  limit: "whole",
});
export const relationsOf: typeof C.relationsOf = lookOp("norm_relations_of", parseRelationsOf);

export const parseRecordKnownThrough = parser<Args<typeof C.recordKnownThrough>>({
  norm: "text",
  through: "text",
  source: "any",
  reason: "text",
});
export const recordKnownThrough: typeof C.recordKnownThrough = authoredOp(
  "record_norm_known_through",
  parseRecordKnownThrough,
);

export const parseConfirmLimit = parser<Args<typeof C.confirmLimit>>({ norm: "text", reason: "text" });
export const confirmLimit: typeof C.confirmLimit = authoredOp("confirm_norm_limit", parseConfirmLimit);

export const parseInForceAt = parser<Args<typeof C.inForceAt>>({
  norm: "text?",
  instrument: "text?",
  path: "text?",
  date: "text",
});
export const inForceAt: typeof C.inForceAt = lookOp("norm_in_force_at", parseInForceAt);

export const parseWithdrawFact = parser<Args<typeof C.withdrawFact>>({ fact: "text", reason: "text" });
export const withdrawFact: typeof C.withdrawFact = authoredOp("withdraw_norm_fact", parseWithdrawFact);

// ---- reads ----

export const parseNormsIn = parser<Args<typeof C.normsIn>>({
  kind: "text?",
  instrument: "text?",
  path: "text?",
  citation: "text?",
  at: "text?",
  after: "text?",
  limit: "whole",
});
export const normsIn: typeof C.normsIn = lookOp("norms_in", parseNormsIn);

export const parseVersionsOf = parser<Args<typeof C.versionsOf>>({ instrument: "text" });
export const versionsOf: typeof C.versionsOf = lookOp("norm_versions_of", parseVersionsOf);

/** The most ids `namesOfNorms` takes. */
export const NAMES_MAX = 500;

export const parseNamesOfNorms = parser<Args<typeof C.namesOfNorms>>({ ids: "texts" });
export const namesOfNorms: typeof C.namesOfNorms = lookOp("names_of_norms", parseNamesOfNorms);
