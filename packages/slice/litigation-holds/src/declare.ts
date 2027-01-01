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
import {
  answers,
  either as anyOf,
  destroying,
  flag,
  from,
  ground,
  heldAs,
  heldOn,
  listOf,
  must,
  number,
  orNull,
  parser,
  pressure,
  reasonGiven,
  shape,
  shortId,
  shortIds,
  text,
  wording,
} from "./values.ts";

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
  recordPressure: parser<ArgsOf<typeof C.recordPressure>>({
    project: orNull(text),
    on: text,
    pressure,
    held: heldAs,
  }),
  markRecordedPressure: parser<ArgsOf<typeof C.markRecordedPressure>>({ recorded: text, pressure: orNull(pressure) }),
  askFromPressure: parser<ArgsOf<typeof C.askFromPressure>>({
    pressure: text,
    asks: wording,
    acknowledged: listOf(text),
  }),
  pressures: parser<ArgsOf<typeof C.pressures>>({
    project: orNull(text),
    action: orNull(text),
    holdUnsaid: flag,
    after: orNull(text),
    limit: number,
  }),
  placeHold: parser<ArgsOf<typeof C.placeHold>>({
    ...{ on: heldOn, why: reasonGiven, from: orNull(from) },
    ...{ dispute: reasonGiven, tell: listOf(text) },
  }),
  tellOfHold: parser<ArgsOf<typeof C.tellOfHold>>({ hold: text, dispute: orNull(reasonGiven), tell: listOf(text) }),
  holdDispute: parser<ArgsOf<typeof C.holdDispute>>({ hold: text }),
  askedToKeep: parser<ArgsOf<typeof C.askedToKeep>>({}),
  sayItBears: parser<ArgsOf<typeof C.sayItBears>>({ of: shortIds, holds: answers }),
  destroyLockedCopy: parser<ArgsOf<typeof C.destroyLockedCopy>>({ of: shortId, ground: destroying, reason: text }),
  beforeReleasing: parser<ArgsOf<typeof C.beforeReleasing>>({ hold: text }),
  releaseLitigationHold: parser<ArgsOf<typeof C.releaseLitigationHold>>({ hold: text, why: reasonGiven }),
  sayNoHoldNeeded: parser<ArgsOf<typeof C.sayNoHoldNeeded>>({ from, why: reasonGiven }),
  litigationHolds: parser<ArgsOf<typeof C.litigationHolds>>({
    on: orNull(heldOn),
    released: flag,
    after: orNull(text),
    limit: number,
  }),
  recordHoldNotice: parser<ArgsOf<typeof C.recordHoldNotice>>({ hold: text, on: text, held: heldAs }),
  expungeFromHolds: parser<ArgsOf<typeof C.expungeFromHolds>>({
    what: listOf(anyOf(shape({ pressure: text }), shape({ hold: text }), shape({ notNeeded: from })), 1),
    ground,
    reason: text,
  }),
};

// ---- the acts ----

export const recordPressure: typeof C.recordPressure = act("record_pressure", PARSE.recordPressure, "reversible");
export const markRecordedPressure: typeof C.markRecordedPressure = act(
  "mark_recorded_pressure",
  PARSE.markRecordedPressure,
  "reversible",
);
export const askFromPressure: typeof C.askFromPressure = act("ask_from_pressure", PARSE.askFromPressure, "reversible");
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
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeFromHolds: typeof C.expungeFromHolds = act(
  "expunge_from_holds",
  PARSE.expungeFromHolds,
  "terminal",
  { neverUndone: true, asksPassword: true },
);

export const tellOfHold: typeof C.tellOfHold = act("tell_of_hold", PARSE.tellOfHold, "reversible");
export const sayItBears: typeof C.sayItBears = act("say_it_bears", PARSE.sayItBears, "reversible");
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const destroyLockedCopy: typeof C.destroyLockedCopy = act(
  "destroy_locked_copy",
  PARSE.destroyLockedCopy,
  "terminal",
  { neverUndone: true, asksPassword: true },
);

// ---- the looks ----

/** A read for a member's own session alone: no AI is told whom a dispute concerns. */
const own = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
export const holdDispute: typeof C.holdDispute = own("hold_dispute", PARSE.holdDispute);
export const askedToKeep: typeof C.askedToKeep = own("asked_to_keep", PARSE.askedToKeep);

const { either, flag: yesNo, orNull: or, record, text: said, whole } = shapes;
/** What every page of a read takes beside what it is of. */
export const PAGE_SHAPE = {
  after: or(said("The position the page before answered as `next`, or null for the first page.")),
  limit: whole("How many to answer at most.", { least: 1, most: PAGE_MAX }),
};
export const pressures: typeof C.pressures = look("pressures", PARSE.pressures, {
  purpose:
    "Lists the pressure put on the team or its supporters, newest first: on replies, on what was filed for a case, and recorded outside any action; and for a legal threat whether a litigation hold was placed for it.",
  args: record("Which pressure.", {
    project: or(said("Only that of this project, by its id, or null for any.")),
    action: or(said("Only that on the replies of this action, by its id, or null for any.")),
    holdUnsaid: yesNo("Whether only the legal threats are listed of which nobody has said whether a hold is needed."),
    ...PAGE_SHAPE,
  }),
});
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
