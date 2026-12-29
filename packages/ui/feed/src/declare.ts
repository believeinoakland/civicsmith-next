// What the feed declares: itself, and its ops with the parsers their arguments enter by. Every op admits a member's
// session alone, so no assistant reads a member's feed or handles an item.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type ItemOutcome,
  type LookNature,
  type Op,
  type RungOrGround,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { listOf, must, number, oneOf, orNull, parser, shape, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("ui-feed");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Opaque, with no slug: an id tells nothing of a task on what its reader may not see, not even that there is one. */
// canon:gh4jxr — No answer about tasks names a document the viewer may not see, and no count reveals one
export const TASK_ID: IdKind<"TASK"> = must(declareIdKind("TASK", "opaque", null, false), "the id kind of a task");

// canon:yzrmck — The task inbox is held in the working record only, and never crosses into publication
export const FEED_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([TASK_ID]),
  dependsOn: Object.freeze(
    [
      ...["store", "ops", "record", "scheduler", "notice", "members", "authority", "credentials", "provenance"],
      ...["passages", "work"],
    ].map((name) => nameOf(`kernel-${name}`)),
  ),
}) as PackageDeclaration<MeaningScope>;

/** The most characters of a text given that is an id, a kind or a label: past it none is any. */
const NAME_MAX = 1000;
/** The most items one call sets aside, or kinds it mutes. */
const SET_MAX = 200;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer C, infer _N> ? C : never;
type ExpungeCodes = CodesOf<typeof C.expungeAskedWords>;
type AnswerOf = typeof C.expungeAskedWords extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, classes: ["interface"], dryRun: false } as const;

/** What an act that touches the caller's own list alone weighs. */
const OWN: RungOrGround = { rung: null, ground: "own_settings" };
/** An act on one thing, or on nothing in particular; `target` is the kind it acts on, for one whose needs a screen asks. */
// canon:7azdpz — A machine never forwards, resolves or decides a task
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  weight: RungOrGround,
  target: "task" | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      target,
      applies: "one",
      nature: "authored",
      weight: { ...weight, neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const look = <A, T extends JsonValue, K extends string>(name: string, parse: Parser<A>): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      target: null,
      applies: "one",
      nature: "look",
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

const name = (value: unknown): boolean => text(value) && (value as string).length <= NAME_MAX;
const thing = shape({ kind: name, id: name });

/** One of the four grounds, with what it must name. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
const ground = (value: unknown): boolean =>
  [
    { ground: oneOf("unlawful_to_hold", "confidential") },
    { ground: oneOf("court_order"), order: text },
    { ground: oneOf("lawful_demand"), demandKind: text, demand: text },
  ].some((fields) => shape(fields)(value));

/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  readFeed: parser<ArgsOf<typeof C.readFeed>>({
    order: oneOf("usual", "raised", "due", "case", "kind"),
    class: orNull(oneOf("to_do", "noticed", "status")),
    after: orNull(text),
    limit: number,
  }),
  none: parser<Record<never, never>>({}),
  whatIAnswered: parser<ArgsOf<typeof C.whatIAnswered>>({ after: orNull(text), limit: number }),
  muteItem: parser<ArgsOf<typeof C.muteItem>>({ item: name }),
  muteKinds: parser<ArgsOf<typeof C.muteKinds>>({ case: name, kinds: listOf(name, SET_MAX) }),
  endMute: parser<ArgsOf<typeof C.endMute>>({ item: name }, { case: name, kind: name }),
  snoozeCase: parser<ArgsOf<typeof C.snoozeCase>>({ case: name, until: name }),
  endSnooze: parser<ArgsOf<typeof C.endSnooze>>({ case: name }),
  lookedAtCase: parser<ArgsOf<typeof C.lookedAtCase>>({ case: orNull(name) }),
  setItemsAside: parser<ArgsOf<typeof C.setItemsAside>>({
    project: name,
    items: listOf(name, SET_MAX),
    as: oneOf("deferred", "dismissed"),
    reason: text,
  }),
  markItemsDone: parser<ArgsOf<typeof C.markItemsDone>>({ items: listOf(name, SET_MAX) }),
  takeBackDone: parser<ArgsOf<typeof C.takeBackDone>>({ item: name }),
  takeBackSettingAside: parser<ArgsOf<typeof C.takeBackSettingAside>>({ project: name, item: name, reason: text }),
  task: parser<{ readonly task: string }>({ task: name }),
  forwardTask: parser<ArgsOf<typeof C.forwardTask>>({ task: name, to: name, note: orNull(text) }),
  putTaskAside: parser<ArgsOf<typeof C.putTaskAside>>({ task: name, reason: text }),
  askForCheck: parser<ArgsOf<typeof C.askForCheck>>({ project: name, of: thing, expertise: name, note: orNull(text) }),
  recordCheck: parser<ArgsOf<typeof C.recordCheck>>({ task: name, says: oneOf("holds", "concern"), words: text }),
  checksOf: parser<ArgsOf<typeof C.checksOf>>({ of: thing }),
  item: parser<{ readonly item: string }>({ item: name }),
  forwardAsked: parser<ArgsOf<typeof C.forwardAsked>>({ item: name, to: name }),
  expungeAskedWords: parser<ArgsOf<typeof C.expungeAskedWords>>({ item: name, ground }),
};

export const readFeed: typeof C.readFeed = look("read_feed", PARSE.readFeed);
export const openItems: typeof C.openItems = look("open_items", PARSE.none);
export const recentlyResolved: typeof C.recentlyResolved = look("recently_resolved", PARSE.none);
export const whatIAnswered: typeof C.whatIAnswered = look("what_i_answered", PARSE.whatIAnswered);
export const muteItem: typeof C.muteItem = act("mute_item", PARSE.muteItem, OWN);
export const muteKinds: typeof C.muteKinds = act("mute_kinds", PARSE.muteKinds, OWN);
export const endMute: typeof C.endMute = act("end_mute", PARSE.endMute, OWN);
export const snoozeCase: typeof C.snoozeCase = act("snooze_case", PARSE.snoozeCase, OWN);
export const endSnooze: typeof C.endSnooze = act("end_snooze", PARSE.endSnooze, OWN);
export const lookedAtCase: typeof C.lookedAtCase = act("looked_at_case", PARSE.lookedAtCase, OWN);
export const whatIQuieted: typeof C.whatIQuieted = look("what_i_quieted", PARSE.none);

/** An act on several items, each of which succeeds or is refused by itself. */
// canon:cdr31y — When one act is applied to a selection, each item succeeds or stays in the list with its reason
const actOnItems = <A, V extends JsonValue, K extends string, E extends string>(
  name: string,
  parse: Parser<A>,
  rung: "reversible" | "reasoned",
): Op<A, readonly ItemOutcome<V, K>[], E, AuthoredNature> =>
  must(
    declareOp<A, "item_by_item", readonly ItemOutcome<V, K>[], E, AuthoredNature>({
      ...base,
      name,
      target: null,
      applies: "item_by_item",
      nature: "authored",
      weight: { rung, neverUndone: false, effectOutside: false },
      parse: parse as unknown as (input: unknown) => Outcome<A, E>,
    }),
    `the op ${name}`,
  );
export const markItemsDone: typeof C.markItemsDone = actOnItems("mark_items_done", PARSE.markItemsDone, "reversible");
export const takeBackDone: typeof C.takeBackDone = act("take_back_done", PARSE.takeBackDone, { rung: "reversible" });

export const setItemsAside: typeof C.setItemsAside = actOnItems("set_items_aside", PARSE.setItemsAside, "reasoned");
export const takeBackSettingAside: typeof C.takeBackSettingAside = act(
  "take_back_setting_aside",
  PARSE.takeBackSettingAside,
  { rung: "reasoned" },
);

export const readTask: typeof C.readTask = look("read_task", PARSE.task);
export const forwardTask: typeof C.forwardTask = act("forward_task", PARSE.forwardTask, { rung: "reversible" }, "task");
export const putTaskAside: typeof C.putTaskAside = act(
  "put_task_aside",
  PARSE.putTaskAside,
  { rung: "reasoned" },
  "task",
);
export const askForCheck: typeof C.askForCheck = act("ask_for_check", PARSE.askForCheck, { rung: "reversible" });
export const takeCheck: typeof C.takeCheck = act("take_check", PARSE.task, { rung: "reversible" }, "task");
export const recordCheck: typeof C.recordCheck = act("record_check", PARSE.recordCheck, { rung: "reasoned" }, "task");
export const checksOf: typeof C.checksOf = look("checks_of", PARSE.checksOf);

export const takeAsked: typeof C.takeAsked = act("take_asked", PARSE.item, { rung: "reversible" });
export const letGoAsked: typeof C.letGoAsked = act("let_go_asked", PARSE.item, { rung: "reversible" });
export const forwardAsked: typeof C.forwardAsked = act("forward_asked", PARSE.forwardAsked, { rung: "reversible" });
export const askedOfThing: typeof C.askedOfThing = look("asked_of_thing", PARSE.checksOf);
export const startAssistantOn: typeof C.startAssistantOn = act("start_assistant_on", PARSE.item, {
  rung: "reversible",
});
export const expungeAskedWords: typeof C.expungeAskedWords = must(
  declareOp<ArgsOf<typeof C.expungeAskedWords>, "one", AnswerOf, ExpungeCodes, AuthoredNature>({
    ...base,
    name: "expunge_asked_words",
    target: null,
    applies: "one",
    nature: "authored",
    weight: { rung: "terminal", neverUndone: true, effectOutside: false },
    asksPassword: true,
    parse: PARSE.expungeAskedWords as unknown as (
      input: unknown,
    ) => Outcome<ArgsOf<typeof C.expungeAskedWords>, ExpungeCodes>,
  }),
  "the op expunge_asked_words",
);
