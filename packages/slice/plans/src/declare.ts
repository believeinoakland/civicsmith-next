// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  type Check,
  either,
  flag,
  ground,
  listOf,
  must,
  oneOf,
  orNull,
  parser,
  shaped,
  text,
  wording,
} from "./values.ts";

const nameOf = (words: string): PackageName => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-plans");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** Opaque, with no slug: an id tells nothing, not even how many there are. */
const opaque = <P extends string>(prefix: P): IdKind<P> =>
  must(declareIdKind(prefix, "opaque", null, false), `the id kind ${prefix}`);
export const PLAN_ID: IdKind<"PLAN"> = opaque("PLAN");
export const MATTER_ID: IdKind<"MATTER"> = opaque("MATTER");
export const OPTION_ID: IdKind<"OPTION"> = opaque("OPTION");
export const SCENARIO_ID: IdKind<"SCEN"> = opaque("SCEN");
/** An act's: its prefix says whose it is, so that an expunging takes no other package's act for one of these. */
export const ACT_ID: IdKind<"PLANACT"> = opaque("PLANACT");

export const PLANS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([PLAN_ID, MATTER_ID, OPTION_ID, SCENARIO_ID, ACT_ID]),
  dependsOn: Object.freeze(
    [
      "intake-withholding",
      "kernel-authority",
      "kernel-notice",
      "kernel-ops",
      "kernel-passages",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-action",
      "slice-action-dates",
      "slice-determinations",
      "slice-escalation",
      "slice-filings",
      "slice-find",
      "slice-inquiry",
      "slice-litigation-holds",
      "slice-project-journal",
      "slice-project-stances",
      "slice-watches",
      "substrate-calendar",
      "substrate-entities",
      "substrate-norms",
      "substrate-obligations",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. An act that can never be undone always says whether it asks for the password. */
// canon:6yerxn — A member takes every act that commits the team
export const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  irreversible: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: irreversible !== null, effectOutside: false },
      asksPassword: irreversible?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, by a member or the assistant: what it is for and what it takes, in words for a model. */
export const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
      model,
    }),
    `the op ${name}`,
  );

const matterAsked: Check = shaped({
  about: either(
    shaped({ question: text, infraction: flag }),
    shaped({ determination: text, norm: text, portion: orNull(text) }),
  ),
  arose: orNull(text),
});
/** What each change states, beside its name. */
const CHANGES: Readonly<Record<C.PlanChange["set"], Readonly<Record<string, Check>>>> = {
  title: { title: wording },
  matter_added: { matter: matterAsked },
  matter_determined: { matter: text, determination: text, norm: text, portion: orNull(text) },
  matter_suspected: { matter: text },
  matter_removed: { matter: text },
  infraction: { matter: text, infraction: flag },
  wants: { matter: text, wants: orNull(wording) },
  rhythm: { rhythm: orNull(shaped({ rule: text, from: text })) },
  paused: { lookAgain: orNull(text) },
  resumed: {},
};

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  openPlan: parser<ArgsOf<typeof C.openPlan>>({
    project: orNull(text),
    title: wording,
    matters: listOf(matterAsked),
  }),
  changePlan: parser<ArgsOf<typeof C.changePlan>>({
    plan: text,
    seen: text,
    change: either(...Object.entries(CHANGES).map(([set, fields]) => shaped({ set: oneOf(set), ...fields }))),
    reason: orNull(wording),
  }),
  expungeFromPlan: parser<ArgsOf<typeof C.expungeFromPlan>>({
    what: listOf(shaped({ act: text }), 1),
    ground,
    reason: text,
  }),
};

export const openPlan: typeof C.openPlan = act("open_plan", PARSE.openPlan, "reversible");
export const changePlan: typeof C.changePlan = act("change_plan", PARSE.changePlan, "reasoned");
export const expungeFromPlan: typeof C.expungeFromPlan = act("expunge_from_plan", PARSE.expungeFromPlan, "terminal", {
  asksPassword: true,
});
