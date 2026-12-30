// What the package declares: itself. Its ops, with the parsers their arguments enter by, are declared here too.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type AuthoredNature, declareOp, type Op, type Rung } from "@civicsmith/kernel-ops";
import { type PackageDeclaration, type ProjectScope, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { AcknowledgeArgs } from "./acknowledge.ts";
import type { ExpungeArgs } from "./removing.ts";
import { TABLES } from "./tables.ts";
import { either, fields, listOf, must, oneOf, parser, text } from "./values.ts";

/** A package's declared name, from its words after `@civicsmith/`. */
export const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-case-checks");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const CASE_CHECKS_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "intake-gathering",
      "intake-review",
      "kernel-ops",
      "kernel-store",
      "slice-case-drafts",
      "slice-citing",
      "slice-content",
      "slice-question-reading",
      "substrate-analysis",
      "substrate-organisations",
      "substrate-standards",
    ].map(nameOf),
  ),
}) as PackageDeclaration<ProjectScope>;

type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
/** An act of a member's own session. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  isForGood = false,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      owner: PACKAGE_NAME,
      applies: "one",
      target: null,
      dryRun: false,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: isForGood, effectOutside: false },
      ...(isForGood ? { asksPassword: true } : {}),
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

/** The most places one act of removal names. */
const PLACES_MAX = 200;
const ground = either(
  fields({ ground: oneOf("unlawful_to_hold", "confidential") }),
  fields({ ground: oneOf("court_order"), order: text }),
  fields({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  acknowledgeForCase: parser<AcknowledgeArgs>({
    project: text,
    draft: text,
    shown: text,
    of: either(
      fields({ conflict: text, finding: text }),
      fields({ selfAttested: text, reason: text }),
      fields({ ownMatter: (value) => value === true }),
      fields({ personFacts: (value) => value === true }),
      fields({ marking: (value) => value === true }),
    ),
  }),
  expungeFromChecks: parser<ExpungeArgs>({
    project: text,
    places: (value) =>
      Array.isArray(value) && value.length > 0 && listOf(fields({ draft: text, document: text }), PLACES_MAX)(value),
    ground,
    reason: text,
  }),
};
export const acknowledgeForCase: typeof C.acknowledgeForCase = act(
  "acknowledge_for_case",
  PARSE.acknowledgeForCase,
  "reasoned",
);
export const expungeFromChecks: typeof C.expungeFromChecks = act(
  "expunge_from_checks",
  PARSE.expungeFromChecks,
  "terminal",
  true,
);
