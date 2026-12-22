// What traverse declares: its package, and its two ops with the parsers their arguments enter by from outside.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { declareOp, type LookNature, type Op } from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type { ArgumentsMalformed, ChainVerified, Walked } from "../contract.ts";
import type { ChainCode } from "./chain.ts";
import { modelUses } from "./model-uses.ts";
import { accept, refuse } from "./outcome.ts";
import type { WalkCode } from "./walk.ts";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`traverse: ${name} is not a package's name`);
  return parsed.value;
}

export const PACKAGE_NAME = named("@civicsmith/substrate-traverse");

export const TRAVERSE_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-dimension"),
  ]),
});

/** The explore op's arguments as its contract states them. */
export type ExploreArgs = {
  readonly from: string;
  readonly to: string | null;
  readonly kinds: readonly string[] | null;
  readonly at: string;
  readonly depth: number | null;
  readonly inquiry?: string | null;
};

type Loose = { readonly [key: string]: unknown };
const isObject = (value: unknown): value is Loose => typeof value === "object" && value !== null;
/** An optional field from outside: absent is `null`. */
const optional = (value: unknown): unknown => (value === undefined ? null : value);

/** Reads the explore op's arguments from outside: `from` and `at` are text, the moment always stated; `to`, `kinds`,
 *  `depth` and `inquiry` may be absent or `null`. What each holds is judged when the walk is checked. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
export function parseExplore(input: unknown): Outcome<ExploreArgs, ArgumentsMalformed> {
  if (!isObject(input)) return refuse("arguments_malformed");
  const { from, at } = input;
  const to = optional(input.to);
  const kinds = optional(input.kinds);
  const depth = optional(input.depth);
  const inquiry = optional(input.inquiry);
  if (typeof from !== "string" || typeof at !== "string") return refuse("arguments_malformed");
  if (to !== null && typeof to !== "string") return refuse("arguments_malformed");
  if (kinds !== null && !(Array.isArray(kinds) && kinds.every((kind) => typeof kind === "string")))
    return refuse("arguments_malformed");
  if (depth !== null && typeof depth !== "number") return refuse("arguments_malformed");
  if (inquiry !== null && typeof inquiry !== "string") return refuse("arguments_malformed");
  return accept({ from, to, kinds, at, depth, inquiry });
}

/** Reads the verifyChain op's arguments from outside: a list of hops, each read when the chain is verified. */
export function parseChain(input: unknown): Outcome<{ readonly chain: readonly unknown[] }, ArgumentsMalformed> {
  if (!isObject(input) || !Array.isArray(input.chain)) return refuse("arguments_malformed");
  return accept({ chain: input.chain });
}

/** Declares one of traverse's looks; a declaration a fence refuses is a defect here and throws at load. Members, in
 *  their session, and the assistant reach both. */
function lookOp<A, T extends JsonValue, C extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, C>,
): Op<A, T, C, LookNature> {
  const op = declareOp<A, "one", T, C, LookNature>({
    owner: PACKAGE_NAME,
    name,
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "look",
    parse,
    model: modelUses[name],
  });
  if (!op.ok) throw new TypeError(`traverse: the op ${name} breaks a fence (${op.code})`);
  return op.value;
}

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
export const explore: Op<ExploreArgs, Walked, WalkCode, LookNature> = lookOp("explore", parseExplore);

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export const verifyChain: Op<{ readonly chain: readonly unknown[] }, ChainVerified, ChainCode, LookNature> = lookOp(
  "verify_chain",
  parseChain,
);
