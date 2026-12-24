// What policies declares: its package (no table and no id kind, since everything it writes is the core's), and its ops
// with the parsers their arguments enter by from outside. A parser checks only each argument's type; what each holds
// is judged by the op itself.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type { ArgumentsMalformed } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-policies");

export const POLICIES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-norms"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a whole number, or anything (an absent `any` argument reads
 *  `null`). */
type FieldType = "text" | "text?" | "whole" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "whole":
      return Number.isSafeInteger(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const given = input[key] === undefined && type === "any" ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored" | "propose"> ? A : never;

/** The weight every authored op of policies publishes: none has an assigned rung, so each is reasoned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const WEIGHT: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to a member's own session only. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = WEIGHT,
  asksPassword?: boolean,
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
      asksPassword,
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
      model: modelUses[name],
    }),
    `the op ${name}`,
  );
}

export const parseRecordImplements = parser<Args<typeof C.recordImplements>>({
  policy: "any",
  implemented: "any",
  cites: "any",
  reason: "text",
});
export const recordImplements: typeof C.recordImplements = authoredOp(
  "record_policy_implements",
  parseRecordImplements,
);

export const parseRecordOverride = parser<Args<typeof C.recordOverride>>({
  by: "any",
  target: "any",
  until: "any",
  cites: "any",
  reason: "text",
});
export const recordOverride: typeof C.recordOverride = authoredOp("record_policy_override", parseRecordOverride);

/** No act takes a release back, so it publishes that it is never undone. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const parseReleasePolicy = parser<Args<typeof C.releasePolicy>>({ policy: "text", reason: "text" });
export const releasePolicy: typeof C.releasePolicy = authoredOp(
  "release_policy",
  parseReleasePolicy,
  {
    ...WEIGHT,
    neverUndone: true,
  },
  true,
);

export const parseReadPolicy = parser<Args<typeof C.readPolicy>>({ policy: "text" });
export const readPolicy: typeof C.readPolicy = lookOp("read_policy", parseReadPolicy);

export const parsePoliciesInFamily = parser<Args<typeof C.policiesInFamily>>({
  series: "text",
  issuer: "text?",
  number: "text?",
  after: "text?",
  limit: "whole",
});
export const policiesInFamily: typeof C.policiesInFamily = lookOp("policies_in_family", parsePoliciesInFamily);
