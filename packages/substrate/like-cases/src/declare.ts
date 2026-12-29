// What like-cases declares: its package, which holds nothing, and its four looks with the parsers their arguments enter
// by from outside. A parser checks only each argument's type; what each holds is judged by the op.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { declareOp, type LookNature, type Op } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { MODEL_USES } from "./model-uses.ts";
import { must } from "./outcome.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-like-cases");

// canon:fwyep3 — No second analytic engine and no separate store of discretion; checks over tables are recipes
export const LIKE_CASES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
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
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-office-acts"),
    named("@civicsmith/substrate-datasets"),
    named("@civicsmith/substrate-analysis"),
  ]),
}) as PackageDeclaration<MeaningScope>;

type Args<O> = O extends Op<infer A, JsonValue, string, "look"> ? A : never;
type Fields<A> = { readonly [Name in keyof A]: (value: unknown) => value is A[Name] };

/** A parser for an object that holds each of the fields given, of its type, and nothing else. */
const parser =
  <A extends object>(fields: Fields<A>) =>
  (input: unknown): Outcome<A, C.ArgumentsMalformed> => {
    const refused = { ok: false, code: "arguments_malformed" } as const;
    if (typeof input !== "object" || input === null || Array.isArray(input)) return refused;
    const names = Object.keys(fields) as unknown as readonly (keyof A & string)[];
    const given = input as { readonly [name: string]: unknown };
    if (Object.keys(given).some((name) => !Object.hasOwn(fields, name))) return refused;
    return names.every((name) => fields[name](given[name])) ? { ok: true, value: given as A } : refused;
  };

const isText = (value: unknown): value is string => typeof value === "string";
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);
const isAny = (value: unknown): value is unknown => value !== undefined;
const isNamed = (value: unknown): value is C.MeasureNamed => {
  if (typeof value !== "object" || value === null) return false;
  const [name, ...more] = Object.keys(value);
  if (more.length > 0) return false;
  return (
    name === "asked" || (name === "calculation" && isText((value as { readonly calculation: unknown }).calculation))
  );
};

/** Declares a look, which members in their session and the assistant reach. */
// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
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

export const parseCompose = parser<Args<typeof C.composeMeasure>>({ asked: isAny });
export const composeMeasure: typeof C.composeMeasure = lookOp("compose_measure", parseCompose);

export const parseRead = parser<Args<typeof C.readMeasure>>({ of: isNamed, by: isTextOrNull });
export const readMeasure: typeof C.readMeasure = lookOp("read_measure", parseRead);

export const parseColumns = parser<Args<typeof C.measureColumns>>({ table: isText });
export const measureColumns: typeof C.measureColumns = lookOp("measure_columns", parseColumns);

export const parseTells = parser<Args<typeof C.whatCalculationTells>>({ calculation: isText });
export const whatCalculationTells: typeof C.whatCalculationTells = lookOp("what_calculation_tells", parseTells);
