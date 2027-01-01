// What the package declares: itself, its id kind, its limits, and how its ops are declared.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type Op,
  type RungOrGround,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type HeadScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type { WorkProductKind } from "@civicsmith/slice-bias";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-assistant");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Runs as work made under a lens, by the kind that `slice/bias` knows them by. */
export const RUN_KIND = "ai_run" as string as WorkProductKind;
/** Opaque, with no slug: an id tells nothing, not even how many there are. */
export const FIND_ID: IdKind<"AFIND"> = must(declareIdKind("AFIND", "opaque", null, false), "the id kind of a find");

export const ASSISTANT_PACKAGE: PackageDeclaration<HeadScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "head",
  tables: TABLES,
  idKinds: Object.freeze([FIND_ID]),
  // Every package of `dependencies` whose ops it calls or whose handle it is given; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      "intake-acquisition",
      "intake-capture",
      "intake-fetch",
      "intake-gathering",
      "intake-member-sign-ins",
      "intake-text",
      "intake-withholding",
      "kernel-authority",
      "kernel-credentials",
      "kernel-instance",
      "kernel-notice",
      "kernel-ops",
      "kernel-passages",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-ai-accounts",
      "slice-ai-use",
      "slice-bias",
      "slice-contradiction-acts",
      "slice-guides",
      "slice-inquiry",
      "slice-litigation-holds",
      "slice-looks",
      "slice-project-stances",
      "slice-projects",
      "slice-renditions",
      "slice-run-web",
      "slice-standing",
      "slice-steps",
      "slice-understanding",
    ].map(nameOf),
  ),
}) as PackageDeclaration<HeadScope>;

export const ASSISTANT_LIMITS: typeof C.ASSISTANT_LIMITS = Object.freeze({
  words: 20_000,
  before: 200_000,
  quotes: 20,
  open: 10,
  days: 7,
});
export const ATTENDED_MINUTES: typeof C.ATTENDED_MINUTES = 3;

export type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false, classes: ["interface"] } as const;

/** An act of a member's own session. One that can never be undone says whether it asks for the password. */
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  weighs: RungOrGround & Pick<Weight, "neverUndone">,
  asksPassword?: boolean,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      nature: "authored",
      weight: { ...weighs, effectOutside: false },
      asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, in a member's own session. */
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
