// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { flag, from, heldAs, heldOn, must, number, orNull, parser, text, wording } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-litigation-holds");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
export const PAGE_MAX = 200;

export const PRESSURE_ID: IdKind<"PRSR"> = must(declareIdKind("PRSR", "opaque", null, false), "the kind of pressure");
export const HOLD_ID: IdKind<"LHOLD"> = must(declareIdKind("LHOLD", "opaque", null, false), "the kind of a hold");

export const LITIGATION_HOLDS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([PRESSURE_ID, HOLD_ID]),
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "kernel-scheduler", "kernel-notice", "slice-action"]
      .concat("slice-case-drafts", "slice-case-preparation", "slice-citing", "slice-docket", "slice-project-stances")
      .map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** What an op takes. */
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  password: { readonly neverUndone: boolean; readonly asksPassword: true } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: password?.neverUndone ?? false, effectOutside: false },
      asksPassword: password?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read, for a member's session and the assistant, with what a model is told of it. */
const look = <A, T extends JsonValue, K extends string>(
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

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  placeHold: parser<ArgsOf<typeof C.placeHold>>({ on: heldOn, why: wording, from: orNull(from) }),
  beforeReleasing: parser<ArgsOf<typeof C.beforeReleasing>>({ hold: text }),
  releaseLitigationHold: parser<ArgsOf<typeof C.releaseLitigationHold>>({ hold: text, why: wording }),
  sayNoHoldNeeded: parser<ArgsOf<typeof C.sayNoHoldNeeded>>({ from, why: wording }),
  litigationHolds: parser<ArgsOf<typeof C.litigationHolds>>({
    on: orNull(heldOn),
    released: flag,
    after: orNull(text),
    limit: number,
  }),
  recordHoldNotice: parser<ArgsOf<typeof C.recordHoldNotice>>({ hold: text, on: text, held: heldAs }),
};

// ---- the acts ----

export const placeHold: typeof C.placeHold = act("place_hold", PARSE.placeHold, "reasoned");
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const releaseLitigationHold: typeof C.releaseLitigationHold = act(
  "release_litigation_hold",
  PARSE.releaseLitigationHold,
  "terminal",
  { neverUndone: false, asksPassword: true },
);
export const sayNoHoldNeeded: typeof C.sayNoHoldNeeded = act("say_no_hold_needed", PARSE.sayNoHoldNeeded, "reasoned");
export const recordHoldNotice: typeof C.recordHoldNotice = act(
  "record_hold_notice",
  PARSE.recordHoldNotice,
  "reversible",
);

// ---- the looks ----

const { either, flag: yesNo, orNull: or, record, text: said, whole } = shapes;
/** What every page of a read takes beside what it is of. */
export const PAGE_SHAPE = {
  after: or(said("The position the page before answered as `next`, or null for the first page.")),
  limit: whole("How many to answer at most.", { least: 1, most: PAGE_MAX }),
};
export const beforeReleasing: typeof C.beforeReleasing = look("before_releasing", PARSE.beforeReleasing, {
  purpose:
    "Tells what releasing one litigation hold would leave open to removal again. A hold the asker can't see may still keep some of it. Only a member releases one.",
  args: record("Which hold.", { hold: said("The hold's id.") }),
});
export const litigationHolds: typeof C.litigationHolds = look("litigation_holds", PARSE.litigationHolds, {
  purpose:
    "Lists litigation holds, newest first: those on one action, letter, case or project and on what it belongs to, or all of them. A hold keeps what it is on from being purged or expunged as confidential.",
  args: record("Which holds.", {
    on: or(
      either("What the holds are on.", [
        record("An action.", { action: said("The action's id.") }),
        record("One entry of an action's correspondence.", { entry: said("The entry's id.") }),
        record("A case.", { case: said("The case's id."), project: said("The id of its project.") }),
        record("A project.", { project: said("The project's id.") }),
      ]),
    ),
    released: yesNo("Whether holds that were released are listed too."),
    ...PAGE_SHAPE,
  }),
});
