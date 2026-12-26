// What the package declares: itself, its id kind, and its ops with the parsers their arguments enter by.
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
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { isWhen } from "./days.ts";
import { TABLES } from "./tables.ts";
import {
  type Check,
  either,
  given,
  holding,
  listOf,
  must,
  number,
  oneOf,
  orNull,
  parser,
  text,
  truth,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-action-dates");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** The most items one page of a read holds, as `slice/action` has it. */
export const PAGE_MAX = 200;

export const CLOCK_ID: IdKind<"CLOCK"> = must(declareIdKind("CLOCK", "opaque", null, false), "the id kind of a date");

export const ACTION_DATES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([CLOCK_ID]),
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "kernel-scheduler", "kernel-notice", "kernel-work"]
      .concat("slice-action", "slice-litigation-holds", "slice-determinations", "slice-steps", "slice-project-stances")
      .concat("substrate-calendar", "substrate-entities", "substrate-norms", "substrate-obligations")
      .map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

// ---- the shapes that arguments are of ----

const wording: Check = holding({ words: text, drafted: (value) => parseDraftMark(value).ok });
const heldAs: Check = either(holding({ document: text }), holding({ account: wording }));
export const OWED_BY = ["them", "us", "undetermined"] as const satisfies readonly C.OwedBy[];
/** A dated entry. Its basis is judged by a code of its own (`basis.ts`). */
const clock: Check = holding({
  says: wording,
  basis: given,
  owedBy: oneOf(...OWED_BY),
  law: orNull(text),
  proposed: orNull(text),
});
const next = orNull(clock);

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
const PAGE = { after: orNull(text), limit: number };
export const STANDS = [
  ...["pending", "possibly_overdue", "overdue", "met", "met_late"],
  ...["waived", "nothing_owed", "taken_back", "undetermined"],
] as readonly C.ClockStands[];
const ACTION_STATES = ["planned", "active", "awaiting", "resolved", "abandoned"];
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. What a letter states
 *  is judged by `slice/action`; here it is only of its shape. */
export const PARSE = {
  stateClock: parser<ArgsOf<typeof C.stateClock>>({ action: text, entry: orNull(text), states: clock }),
  settleClock: parser<ArgsOf<typeof C.settleClock>>({
    clock: text,
    as: either(holding({ met: text }), holding({ waived: oneOf(true) }), holding({ open: oneOf(true) })),
    why: orNull(wording),
  }),
  clocks: parser<ArgsOf<typeof C.clocks>>({
    ...{ project: orNull(text), action: orNull(text), owedBy: orNull(oneOf(...OWED_BY)) },
    ...{ stands: orNull(oneOf(...STANDS)), ...PAGE },
  }),
  clocksProposed: parser<ArgsOf<typeof C.clocksProposed>>({ action: text }),
  remindMe: parser<ArgsOf<typeof C.remindMe>>({ clock: text, on: orNull(text) }),
  deadlinesFile: parser<ArgsOf<typeof C.deadlinesFile>>({ actions: orNull(listOf(text)) }),
  recordSent: parser<C.SentWithNext>({
    ...{ action: text, at: isWhen, by: text, held: heldAs, stage: orNull(text), spokenBy: orNull(text) },
    answers: orNull(text),
    receipt: orNull(
      holding({ at: isWhen, how: oneOf("received", "served"), means: text, on: orNull(text), held: heldAs }),
    ),
    next,
  }),
  recordReceived: parser<C.ReceivedWithNext>({
    ...{ action: text, at: isWhen, came: oneOf("to_us", "found_elsewhere"), held: heldAs },
    saidBy: either(oneOf("addressee"), holding({ other: text }), holding({ undetermined: wording })),
    ...{ answers: orNull(text), stage: orNull(text) },
    decided: orNull(
      holding({
        outcome: oneOf("granted", "denied", "partial", "reversed", "affirmed", "none_stated"),
        ...{ officeSays: orNull(text), status: orNull(text), exemptions: orNull(text), noneExists: truth },
      }),
    ),
    fee: orNull(holding({ amount: text, currency: text, basis: orNull(text), revises: orNull(text) })),
    pressure: orNull(holding({ kind: text, note: wording })),
    next,
  }),
  readAction: parser<ArgsOf<typeof C.readAction>>({ action: text }),
  actions: parser<ArgsOf<typeof C.actions>>({
    ...{ project: orNull(text), kind: orNull(text), state: orNull(oneOf(...ACTION_STATES)) },
    ...{ move: orNull(oneOf("ours", "theirs", "nobody")), to: orNull(text), restsOn: orNull(text) },
    ...{ basisMoved: truth, ...PAGE },
  }),
  actionsAtAGlance: parser<ArgsOf<typeof C.actionsAtAGlance>>({ project: orNull(text) }),
  actionHistory: parser<ArgsOf<typeof C.actionHistory>>({ action: text, ...PAGE }),
};

// ---- the ops ----

const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
type Parses<K> = (input: unknown) => Outcome<never, K & string>;
/** An act of a member's own session. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  rung: Rung,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: false, effectOutside: false },
      parse: parse as unknown as Parses<K>,
    }),
    `the op ${name}`,
  );
/** A read, for a member's session; and for the assistant where a model is told what it is for. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, "arguments_malformed">,
  model: ModelUse | null,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      classes: model === null ? ["interface"] : ["interface", "assistant"],
      nature: "look",
      parse: parse as unknown as Parses<K>,
      model: model ?? undefined,
    }),
    `the op ${name}`,
  );
const { orNull: or, record, text: said, whole, flag, word } = shapes;
const page = {
  after: or(said("The position the page before answered as `next`, or null for the first page.")),
  limit: whole("How many to answer at most.", { least: 1, most: PAGE_MAX }),
};
const whichAction = record("Which action.", { action: said("The action's id.") });
const inProject = or(said("The id of the project they were made in, or null for any."));

export const stateClock: typeof C.stateClock = act("state_clock", PARSE.stateClock, "reversible");
export const settleClock: typeof C.settleClock = act("settle_clock", PARSE.settleClock, "reversible");
export const clocks: typeof C.clocks = look("clocks", PARSE.clocks, {
  purpose:
    "Lists the dates that the team's actions run under, the earliest due first, each with why it is due, how it was counted and how it stands. A date that passed is a question and no finding of a breach. Those of an action that has ended are listed only where that action is named.",
  args: record("Which dates.", {
    project: inProject,
    action: or(said("The id of the action they are of, or null for any.")),
    owedBy: or(word("Whose the date is: the other side's, the team's own, or not stated; null for any.", OWED_BY)),
    stands: or(word("How the date stands, or null for any.", STANDS)),
    ...page,
  }),
});
export const clocksProposed: typeof C.clocksProposed = look("clocks_proposed", PARSE.clocksProposed, {
  purpose:
    "Answers the dates that the rules of the team's place give for one action and that nobody has stated yet. They are proposals: a date runs only once a member states it. One whose start is not recorded is undetermined, and says which start it wants.",
  args: whichAction,
});
export const remindMe: typeof C.remindMe = act("remind_me", PARSE.remindMe, "reversible");
export const deadlinesFile: typeof C.deadlinesFile = look("deadlines_file", PARSE.deadlinesFile, null);
export const recordSent: typeof C.recordSent = act("record_sent", PARSE.recordSent, "reversible");
export const recordReceived: typeof C.recordReceived = act("record_received", PARSE.recordReceived, "reversible");
export const readAction: typeof C.readAction = look("read_action", PARSE.readAction, {
  purpose:
    "Reads one action whole: whom it speaks to, what it asks, its laws, what it rests on and what that has to disclose, how it stands, the date that comes next and whether a litigation hold reaches it.",
  args: whichAction,
});
export const actions: typeof C.actions = look("actions", PARSE.actions, {
  purpose:
    "Lists the team's actions, newest first, each with how it stands, whose move it is and the date that comes next. By an office it finds the open ones with that office.",
  args: record("Which actions.", {
    project: inProject,
    kind: or(said("The key of a kind of action, or null for any.")),
    state: or(word("How the action stands, or null for any.", ACTION_STATES)),
    move: or(word("Whose move it is, or null for any.", ["ours", "theirs", "nobody"])),
    to: or(said("The id of an office or an organization it speaks to, or null for any.")),
    restsOn: or(said("The id of something it rests on, or null for any.")),
    basisMoved: flag("Whether to list only those of which something they rest on has moved."),
    ...page,
  }),
});
export const actionsAtAGlance: typeof C.actionsAtAGlance = look("actions_at_a_glance", PARSE.actionsAtAGlance, {
  purpose:
    "Says how the team's open actions stand together: how many dates are running, by whose they are, how many actions wait for each side, and how many have a reply as the last thing that happened.",
  args: record("Of which project.", { project: inProject }),
});
export const actionHistory: typeof C.actionHistory = look("action_history", PARSE.actionHistory, {
  purpose: "Lists what was done to one action and to its dates, newest first: what, by whom, when and with what words.",
  args: record("Which action.", { action: said("The action's id."), ...page }),
});
