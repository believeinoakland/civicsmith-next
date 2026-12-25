// What the package declares: itself, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must, parser } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-source-parts");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const SOURCE_PARTS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(["kernel-store", "kernel-ops", "kernel-scheduler", "kernel-notice"].map(nameOf)),
}) as PackageDeclaration<CorpusScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
/** A member's own session alone: no assistant and no token reads of a source's part or opens one. */
const classes: readonly CallerClass[] = ["interface"];
const base = { owner: PACKAGE_NAME, classes, applies: "one", target: null, dryRun: false } as const;

const look = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weight,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      nature: "authored",
      weight,
      asksPassword: false,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  partsAsked: parser<ArgsOf<typeof C.partsAsked>>(),
  lockMyPart: parser<ArgsOf<typeof C.lockMyPart>>("copy", "lock"),
  sourcePartStanding: parser<ArgsOf<typeof C.sourcePartStanding>>(),
  openMyPart: parser<ArgsOf<typeof C.openMyPart>>("copy", "opener"),
};

export const partsAsked: typeof C.partsAsked = look("parts_asked", PARSE.partsAsked);
// The same act again puts another choice in its place.
export const lockMyPart: typeof C.lockMyPart = act("lock_my_part", PARSE.lockMyPart, {
  rung: "reversible",
  neverUndone: false,
  effectOutside: false,
});
export const sourcePartStanding: typeof C.sourcePartStanding = look("source_part_standing", PARSE.sourcePartStanding);
// What a part held is seen by the member's team from then on, as it was where the copy was made: nothing closes it again.
export const openMyPart: typeof C.openMyPart = act("open_my_part", PARSE.openMyPart, {
  rung: "terminal",
  neverUndone: true,
  effectOutside: false,
});
