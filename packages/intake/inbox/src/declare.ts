// What the inbox declares: its package, and its ops with the parsers their arguments enter by from outside. A parser checks
// only each argument's type; what each holds is judged by the op.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Applies,
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type ItemOutcome,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { INBOX_ID, named, PACKAGE_NAME, SOURCE_ID } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

// canon:xvmk0h — A source's records are exempt from purge and never leak
export const INBOX_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([INBOX_ID, SOURCE_ID]),
  dependsOn: Object.freeze(
    [
      ...["grammar", "store", "ops", "record", "scheduler", "notice", "authority", "provenance"].map(
        (kernel) => `@civicsmith/kernel-${kernel}`,
      ),
      "@civicsmith/intake-captured-files",
      "@civicsmith/intake-capture",
      "@civicsmith/intake-gathering",
      "@civicsmith/intake-review",
      "@civicsmith/intake-withholding",
    ].map(named),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const flag: Check = (value) => typeof value === "boolean";
const limit: Check = (value) => typeof value === "number";
const bytes: Check = (value) => value instanceof Uint8Array;
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const oneOf =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const list =
  (check: Check, least = 0): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.every(check);
const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));

/** Whether a value is an object holding each of the fields given, of its type, and nothing else. */
const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).length === Object.keys(checks).length &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

const paged = { after: orNull(text), limit };
const handed = either(fields({ file: bytes, name: orNull(text), mediaType: orNull(text) }), fields({ text }));
const stated = fields({
  evidence: oneOf("recording", "witness_account", "document"),
  letter: text,
  weighing: fields({
    classification: oneOf("fact", "analysis", "judgment"),
    criticality: oneOf("crucial", "supporting"),
  }),
  purpose: fields({ question: orNull(text), project: orNull(text) }),
  limitedTo: orNull(list(text)),
});
const ground = either(
  fields({ ground: oneOf("unlawful_to_hold", "confidential") }),
  fields({ ground: oneOf("court_order"), order: text }),
  fields({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);

function parser<A>(checks: Readonly<Record<string, Check>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
  const check = fields(checks);
  return (input) => (check(input) ? accept(input as A) : refuse("arguments_malformed"));
}

// ---- weights ----

const weight = (rung: Exclude<Weight["rung"], null>, neverUndone = false): Weight => ({
  rung,
  neverUndone,
  effectOutside: false,
});
/** What arrives: it only keeps that it did. */
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const OBSERVING: Weight = { rung: null, ground: "observation", neverUndone: false, effectOutside: false };
const REVERSIBLE = weight("reversible");
// canon:5jebps — The member reads the inbox and moves the material into the record, or discards it, with a reason
const REASONED = weight("reasoned");
/** The act destroys something for good, and publishes nothing. */
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
const FOR_GOOD = weight("terminal", true);

// ---- ops ----

const SESSION: readonly CallerClass[] = ["interface"];
/** Someone with no account, and nobody else. */
const STRANGER: readonly CallerClass[] = ["stranger"];
const ITEM = "inbox_item";

type Spec = {
  readonly name: string;
  readonly args: Readonly<Record<string, Check>>;
  readonly on?: string;
  readonly classes?: readonly CallerClass[];
};

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. No op admits the assistant, so none tells a model anything. */
const common = <A, Codes extends string, M extends Applies>(spec: Spec, applies: M) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes: spec.classes ?? SESSION,
  applies,
  target: spec.on ?? null,
  dryRun: false,
  parse: parser<A>(spec.args) as (input: unknown) => Outcome<A, ArgumentsMalformed & Codes>,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(spec: Spec): Op<A, T, Codes, LookNature> =>
  must(
    declareOp<A, "one", T, Codes, LookNature>({ ...common<A, Codes, "one">(spec, "one"), nature: "look" }),
    `the op ${spec.name}`,
  );

const authoredOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec & { readonly weighs: Weight; readonly asksPassword?: boolean },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...common<A, Codes, "one">(spec, "one"),
      nature: "authored",
      weight: spec.weighs,
      asksPassword: spec.asksPassword,
    }),
    `the op ${spec.name}`,
  );

/** An act on several things that answers each by itself. */
const authoredEach = <A, T extends readonly ItemOutcome<JsonValue, string>[], Codes extends string>(
  spec: Spec & { readonly weighs: Weight; readonly asksPassword?: boolean },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "item_by_item", T, Codes, AuthoredNature>({
      ...common<A, Codes, "item_by_item">(spec, "item_by_item"),
      nature: "authored",
      weight: spec.weighs,
      asksPassword: spec.asksPassword,
    }),
    `the op ${spec.name}`,
  );

// ---- the door ----

export const doorbell: typeof C.doorbell = lookOp({
  name: "doorbell",
  classes: ["interface", "stranger"],
  args: {},
});

// canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
export const knock: typeof C.knock = authoredOp({
  name: "knock",
  classes: STRANGER,
  weighs: OBSERVING,
  args: {
    material: handed,
    note: orNull(text),
    contact: orNull(text),
    secret: orNull(either(fields({ own: text }), oneOf("make_one"))),
  },
});

// ---- the inbox ----

export const inbox: typeof C.inbox = lookOp({
  name: "inbox",
  args: {
    kind: orNull(text),
    status: orNull(oneOf("new", "handled", "discarded", "expunged")),
    order: oneOf("received", "status", "secret", "project"),
    descending: flag,
    ...paged,
  },
});

export const inboxItem: typeof C.inboxItem = lookOp({ name: "inbox_item", args: { item: text } });

export const messagesNaming: typeof C.messagesNaming = lookOp({ name: "messages_naming", args: { item: text } });

export const knocksTurnedAway: typeof C.knocksTurnedAway = lookOp({ name: "knocks_turned_away", args: {} });

export const pullItem: typeof C.pullItem = authoredOp({
  name: "pull_item",
  weighs: REASONED,
  on: ITEM,
  args: { item: text, stated, reason: text },
});

export const discardItems: typeof C.discardItems = authoredEach({
  name: "discard_items",
  weighs: REASONED,
  on: ITEM,
  args: { items: list(text, 1), reason: text },
});

export const returnItem: typeof C.returnItem = authoredOp({
  name: "return_item",
  weighs: REASONED,
  on: ITEM,
  args: { item: text, reason: text },
});

export const gatekeeper: typeof C.gatekeeper = lookOp({ name: "gatekeeper", args: {} });

// canon:y830vm — An administrator's powers beyond membership, and nothing else
export const setGatekeeper: typeof C.setGatekeeper = authoredOp({
  name: "set_gatekeeper",
  weighs: REVERSIBLE,
  args: { on: flag },
});

// ---- expunging ----

export const expungeItem: typeof C.expungeItem = authoredOp({
  name: "expunge_item",
  weighs: FOR_GOOD,
  asksPassword: true,
  on: ITEM,
  args: { item: text, ground, reason: text },
});
