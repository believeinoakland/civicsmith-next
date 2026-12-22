// What law declares: its package, its three kinds, the roles it claims, and its ops with the parsers their arguments
// enter by from outside. A parser checks only each argument's type; what each holds is judged by the op itself.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type LookNature, type Op, type Weight } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type { ArgumentsMalformed, NormKind, TemporalRole } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-law");

export const LAW_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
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
  ]),
}) as PackageDeclaration<MeaningScope>;

// canon:4fjp4h — Law
export const LAW_KINDS: readonly NormKind[] = Object.freeze(["statute", "regulation", "ordinance"] as const);

/** Whether a kind is one of law's. */
export const isLawKind = (kind: unknown): kind is NormKind => (LAW_KINDS as readonly unknown[]).includes(kind);

// canon:yg1mnz — The temporal set: amends, repeals, renumbers, recodifies
export const TEMPORAL_ROLES: readonly TemporalRole[] = Object.freeze([
  "amends",
  "repeals",
  "renumbers",
  "recodifies",
] as const);

// canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
export const REFERENTIAL_ROLES: readonly C.LawReferentialRole[] = Object.freeze([
  "refers_to",
  "defines",
  "excepts",
] as const);

/** Every role law claims, the temporal set first. */
export const LAW_ROLES: readonly C.LawRole[] = Object.freeze([...TEMPORAL_ROLES, ...REFERENTIAL_ROLES]);

export const isLawRole = (role: unknown): role is C.LawRole => (LAW_ROLES as readonly unknown[]).includes(role);

export const isTemporal = (role: C.LawRole): role is TemporalRole =>
  (TEMPORAL_ROLES as readonly string[]).includes(role);

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a whole number, a list of texts, or anything (an absent `any`
 *  argument reads `null`). */
type FieldType = "text" | "text?" | "whole" | "texts" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "whole":
      return Number.isSafeInteger(value);
    case "texts":
      return Array.isArray(value) && value.every((one) => typeof one === "string");
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !Object.hasOwn(fields, key)))
      return { ok: false, code: "arguments_malformed" };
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

/** The refusal codes an op declares. */
export type CodesOf<O> = O extends Op<unknown, JsonValue, infer K, "look" | "authored" | "propose"> ? K : never;

/** The weight of relating laws: no rung is assigned, so it is reasoned. */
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

/** An end of a relation from outside: a norm's id and a portion's path, or `null` for the whole. */
const isEnd = (value: unknown): boolean =>
  isObject(value) &&
  Object.keys(value).every((key) => key === "norm" || key === "path") &&
  typeof value.norm === "string" &&
  (value.path === null || typeof value.path === "string");

const relateFields = parser<Args<typeof C.relateLaw>>({
  role: "text",
  from: "any",
  to: "any",
  cites: "any",
  effective: "any",
  reason: "text",
});

export function parseRelateLaw(input: unknown): Outcome<Args<typeof C.relateLaw>, ArgumentsMalformed> {
  const read = relateFields(input);
  if (!read.ok) return read;
  if (!isEnd(read.value.from) || !isEnd(read.value.to)) return { ok: false, code: "arguments_malformed" };
  return read;
}
export const relateLaw: typeof C.relateLaw = authoredOp("relate_law", parseRelateLaw);

export const parseAddressesOf = parser<Args<typeof C.addressesOf>>({ norm: "text", path: "text?" });
export const addressesOf: typeof C.addressesOf = lookOp("law_addresses_of", parseAddressesOf);

export const parseRanks = parser<Args<typeof C.ranks>>({ norms: "texts" });
export const ranks: typeof C.ranks = lookOp("law_ranks", parseRanks);

export const parseReadProvision = parser<Args<typeof C.readProvision>>({ norm: "text", path: "text", date: "text" });
export const readProvision: typeof C.readProvision = lookOp("read_law_provision", parseReadProvision);

export const parseLaws = parser<Args<typeof C.laws>>({
  kind: "text?",
  issuer: "text?",
  after: "text?",
  limit: "whole",
});
export const laws: typeof C.laws = lookOp("laws", parseLaws);
