// What content declares: its package, and its ops with the parsers their arguments enter by from outside. A parser
// checks only each argument's type; what each holds is judged by the op.
import type { DocumentUnknown } from "@civicsmith/intake-capture";
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { OBSERVATION_ID } from "./ids.ts";
import * as uses from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const CONTENT_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([OBSERVATION_ID]),
  dependsOn: Object.freeze(
    [
      ...["grammar", "store", "ops", "record", "scheduler", "provenance", "authority", "work"].map(
        (name) => `kernel-${name}`,
      ),
      ...["ties", "policies"].map((name) => `substrate-${name}`),
      ...["capture", "gathering", "review", "withholding", "file-safety", "text", "acquisition"].map(
        (name) => `intake-${name}`,
      ),
      "slice-basis",
      "slice-case-document",
    ].map((name) => named(`@civicsmith/${name}`)),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const list =
  (check: Check, most: number): Check =>
  (value) =>
    Array.isArray(value) && value.length <= most && value.every(check);

/** Whether a value is an object holding each of the fields given, of its type, and none but those. */
const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(checks, key)) &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

/** Whether a value is plain JSON of no great depth. */
const plainTo =
  (depth: number): Check =>
  (value) =>
    value === null ||
    typeof value === "boolean" ||
    text(value) ||
    number(value) ||
    (depth > 0 && Array.isArray(value) && value.every(plainTo(depth - 1))) ||
    (depth > 0 &&
      isObject(value) &&
      Object.entries(value).every(([key, held]) => text(key) && plainTo(depth - 1)(held)));
const json = plainTo(8);

/** A list no longer than any here may be: how many is too many is refused by its own code. */
const LIST_MOST = 10_000;
const relays: Check = (value) => value === null || value === "unnamed" || fields({ named: text })(value);
const area = fields({ box: list(number, LIST_MOST), shows: text, reason: orNull(text) });

/** A ground of one of the four forms, each with its own fields alone; whether an order or a demand is named in them is
 *  judged by the act. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
const ground: Check = (value) => {
  if (!isObject(value)) return false;
  const is: Check = (kind) => kind === value.ground;
  switch (value.ground) {
    case "unlawful_to_hold":
    case "confidential":
      return fields({ ground: is })(value);
    case "court_order":
      return fields({ ground: is, order: text })(value);
    case "lawful_demand":
      return fields({ ground: is, demandKind: text, demand: text })(value);
    default:
      return false;
  }
};

const paged = { after: orNull(text), limit: ((value) => typeof value === "number") as Check };
const piece = { document: text, address: text };

// ---- weights ----

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
const rung = (is: Exclude<Weight["rung"], null>, effectOutside = false, neverUndone = false): Weight => ({
  rung: is,
  neverUndone,
  effectOutside,
});

// ---- ops ----

const SESSION: readonly CallerClass[] = ["interface"];
const BOTH: readonly CallerClass[] = ["interface", "assistant"];
/** The kinds of thing an op here acts on. */
export const DOCUMENT_KIND = "document";
export const ATTESTATION_KIND = "attestation";
export const OBSERVATION_KIND = "observation";
export const MARK_KIND = "photo_mark";

type Spec = {
  readonly name: string;
  readonly args: Readonly<Record<string, Check>>;
  readonly on?: string;
  readonly model?: ModelUse;
  readonly parse?: (input: unknown) => Outcome<unknown, ArgumentsMalformed>;
};

const parser =
  (checks: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<unknown, ArgumentsMalformed> =>
    fields(checks)(input) ? accept(input) : refuse("arguments_malformed");

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. */
const common = <A, Codes extends string>(spec: Spec, classes: readonly CallerClass[]) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes,
  applies: "one" as const,
  target: spec.on ?? null,
  dryRun: false,
  parse: (spec.parse ?? parser(spec.args)) as (input: unknown) => Outcome<A, ArgumentsMalformed & Codes>,
  model: spec.model,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(spec: Spec): Op<A, T, Codes, LookNature> =>
  must(
    declareOp<A, "one", T, Codes, LookNature>({
      ...common<A, Codes>(spec, spec.model === undefined ? SESSION : BOTH),
      nature: "look",
    }),
    `the op ${spec.name}`,
  );

const authoredOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec & { readonly weighs: Weight; readonly asksPassword?: boolean },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...common<A, Codes>(spec, SESSION),
      nature: "authored",
      weight: spec.weighs,
      asksPassword: spec.asksPassword,
    }),
    `the op ${spec.name}`,
  );

export const readContent: typeof C.readContent = lookOp({
  name: "read_content",
  args: piece,
  model: uses.READ_CONTENT_USE,
});
export const contentOfDocument: typeof C.contentOfDocument = lookOp({
  name: "content_of_document",
  args: { document: text, ...paged },
  model: uses.CONTENT_OF_DOCUMENT_USE,
});

export const markCitable: typeof C.markCitable = authoredOp({
  name: "mark_citable",
  weighs: rung("reversible"),
  on: DOCUMENT_KIND,
  args: { document: text, place: json, quote: orNull(text) },
});
// canon:0hxwea — The machine may mark a passage as citable, an assistant on its own
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
export const proposeCitable: typeof C.proposeCitable = must(
  declareOp<
    { readonly document: string; readonly place: JsonValue; readonly quote: string | null },
    "one",
    C.ContentShown,
    ArgumentsMalformed | DocumentUnknown | C.NotCitableNow | C.PlaceRefused | C.QuoteAbsent | C.QuoteMissing,
    ProposeNature
  >({
    ...common(
      {
        name: "propose_citable",
        args: { document: text, place: json, quote: orNull(text) },
        model: uses.PROPOSE_CITABLE_USE,
      },
      ["assistant"],
    ),
    nature: "propose",
  }),
  "the op propose_citable",
);

export const typePart: typeof C.typePart = authoredOp({
  name: "type_part",
  weighs: rung("reversible"),
  on: DOCUMENT_KIND,
  args: { document: text, place: json, typed: text },
});
export const typingsOf: typeof C.typingsOf = lookOp({
  name: "typings_of",
  args: { document: text, ...paged },
  model: uses.TYPINGS_OF_USE,
});
// canon:zzyyeh — An attestation needs an extent, and a machine credential cannot attest
export const attestText: typeof C.attestText = authoredOp({
  name: "attest_text",
  weighs: rung("reasoned"),
  args: { ...piece, shown: text, compared: text },
});
export const withdrawAttestation: typeof C.withdrawAttestation = authoredOp({
  name: "withdraw_attestation",
  weighs: rung("reasoned"),
  on: ATTESTATION_KIND,
  args: { attestation: text, reason: text },
});

// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const translateContent: typeof C.translateContent = authoredOp({
  name: "translate_content",
  weighs: rung("reversible", true),
  args: { ...piece, to: text, project: orNull(text), account: orNull(text) },
});
// canon:6qe22n — The answer is asked for on demand by a member at the citation, never when a page is drawn
export const newerCopiesOf: typeof C.newerCopiesOf = lookOp({ name: "newer_copies_of", args: piece });

/** The parser of an account's arguments: the mark of a machine's draft is held to its own form. */
function parseStated(input: unknown): Outcome<unknown, ArgumentsMalformed> {
  const isStated = fields({
    words: text,
    observedAt: json,
    where: orNull(text),
    basis: text,
    relays,
    project: orNull(text),
    draft: (value) => parseDraftMark(value).ok,
  })(input);
  return isStated ? accept(input) : refuse("arguments_malformed");
}
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const recordObservation: typeof C.recordObservation = authoredOp({
  name: "record_observation",
  weighs: { rung: null, ground: "observation", neverUndone: false, effectOutside: false },
  args: {},
  parse: parseStated,
});
export const readObservation: typeof C.readObservation = lookOp({
  name: "read_observation",
  args: { observation: text },
  model: uses.READ_OBSERVATION_USE,
});
export const myObservations: typeof C.myObservations = lookOp({ name: "my_observations", args: paged });
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
export const openObservation: typeof C.openObservation = authoredOp({
  name: "open_observation",
  weighs: rung("reasoned", false, true),
  asksPassword: false,
  on: OBSERVATION_KIND,
  args: { observation: text, reason: text },
});
export const withdrawObservation: typeof C.withdrawObservation = authoredOp({
  name: "withdraw_observation",
  weighs: rung("reasoned"),
  on: OBSERVATION_KIND,
  args: { observation: text, reason: text },
});
export const expungeObservation: typeof C.expungeObservation = authoredOp({
  name: "expunge_observation",
  weighs: rung("terminal", false, true),
  asksPassword: true,
  on: OBSERVATION_KIND,
  args: { observation: text, ground, reason: text },
});

export const photoMarks: typeof C.photoMarks = lookOp({ name: "photo_marks", args: { document: text } });
export const markPhoto: typeof C.markPhoto = authoredOp({
  name: "mark_photo",
  weighs: rung("reversible"),
  on: DOCUMENT_KIND,
  args: { document: text, areas: list(area, LIST_MOST) },
});
export const withdrawMark: typeof C.withdrawMark = authoredOp({
  name: "withdraw_photo_mark",
  weighs: rung("reasoned"),
  on: MARK_KIND,
  args: { mark: text, reason: text },
});
export const originalShown: typeof C.originalShown = lookOp({ name: "original_shown", args: { document: text } });
export const howItTravels: typeof C.howItTravels = lookOp({ name: "how_it_travels", args: { document: text } });
