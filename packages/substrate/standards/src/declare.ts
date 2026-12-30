// What standards declares: its package, its limits and its ops with the parsers their arguments enter by from
// outside. A parser checks only each argument's type; what each holds is judged by the op itself.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as N from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-standards");

// canon:thhz5q — Standards keep team-wide sight
export const STANDARDS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-norms"),
    named("@civicsmith/substrate-norm-binding"),
  ]),
}) as PackageDeclaration<MeaningScope>;

export const DESIGNATION_MAX = 200 as const;
export const EDITION_MAX = 50 as const;

/** The most items one page of `standardsByDesignation` holds. */
export const PAGE_MAX = 200;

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
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, N.ArgumentsMalformed> {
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

/** The weight of standards' one authored op: no rung is assigned to it, so it is reasoned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const WEIGHT: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to a member's own session only. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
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
      weight: WEIGHT,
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

export const parseIncorporate = parser<Args<typeof C.incorporate>>({
  law: "any",
  standard: "text",
  edition: "text",
  takes: "any",
  cites: "any",
  reason: "text",
});
export const incorporate: typeof C.incorporate = authoredOp("incorporate_standard", parseIncorporate);

export const parseReadStandard = parser<Args<typeof C.readStandard>>({ standard: "text" });
export const readStandard: typeof C.readStandard = lookOp("read_standard", parseReadStandard);

export const parseStandardsByDesignation = parser<Args<typeof C.standardsByDesignation>>({
  designation: "text?",
  edition: "text?",
  after: "text?",
  limit: "whole",
});
export const standardsByDesignation: typeof C.standardsByDesignation = lookOp(
  "standards_by_designation",
  parseStandardsByDesignation,
);

export const parseEditionInForce = parser<Args<typeof C.editionInForce>>({
  designation: "text?",
  standard: "text?",
  body: "text",
  date: "text",
});
export const editionInForce: typeof C.editionInForce = lookOp("edition_in_force", parseEditionInForce);
