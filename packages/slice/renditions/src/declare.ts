// What renditions declares: its package, and its ops with the parsers their arguments enter by from outside. A parser
// checks only each argument's type; what each holds is judged by the op.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const RENDITIONS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      ...["grammar", "store", "ops", "scheduler", "authority"].map((name) => `kernel-${name}`),
      ...["capture", "gathering", "review", "withholding", "file-safety", "text"].map((name) => `intake-${name}`),
      ...["case-facts", "content"].map((name) => `slice-${name}`),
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

/** A list no longer than any here may be: how many is too many is refused by its own code. */
const LIST_MOST = 10_000;
const flag: Check = (value) => typeof value === "boolean";
/** An office by its name. */
const office: Check = (value) => text(value) && /\S/.test(String(value)) && String(value).length <= OFFICE_MAX;
const OFFICE_MAX = 300;
const whereToGet: Check = (value) => fields({ address: text })(value) || fields({ office })(value);
const area = fields({ box: list(number, LIST_MOST), shows: text, reason: orNull(text) });

// ---- ops ----

/** The kinds of thing an op here acts on. */
const DOCUMENT_KIND = "document";
const MARK_KIND = "photo_mark";

type Spec = {
  readonly name: string;
  readonly args: Readonly<Record<string, Check>>;
  readonly on?: string;
};

const parser =
  (checks: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<unknown, ArgumentsMalformed> =>
    fields(checks)(input) ? accept(input) : refuse("arguments_malformed");

const SESSION: readonly CallerClass[] = ["interface"];

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. */
const common = <A, Codes extends string>(spec: Spec) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes: SESSION,
  applies: "one" as const,
  target: spec.on ?? null,
  dryRun: false,
  parse: parser(spec.args) as (input: unknown) => Outcome<A, ArgumentsMalformed & Codes>,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(spec: Spec): Op<A, T, Codes, LookNature> =>
  must(declareOp<A, "one", T, Codes, LookNature>({ ...common<A, Codes>(spec), nature: "look" }), `the op ${spec.name}`);

// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
const authoredOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec & { readonly rung: Exclude<Weight["rung"], null>; readonly effectOutside: boolean },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...common<A, Codes>(spec),
      nature: "authored",
      weight: { rung: spec.rung, neverUndone: false, effectOutside: spec.effectOutside },
    }),
    `the op ${spec.name}`,
  );

// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const translateContent: typeof C.translateContent = authoredOp({
  name: "translate_content",
  rung: "reversible",
  effectOutside: true,
  args: { document: text, address: text, to: text, project: orNull(text), account: orNull(text) },
});

export const photoMarks: typeof C.photoMarks = lookOp({ name: "photo_marks", args: { document: text } });
export const markPhoto: typeof C.markPhoto = authoredOp({
  name: "mark_photo",
  rung: "reversible",
  effectOutside: false,
  on: DOCUMENT_KIND,
  args: { document: text, areas: list(area, LIST_MOST), lists: orNull(flag), publicAt: orNull(whereToGet) },
});
export const withdrawMark: typeof C.withdrawMark = authoredOp({
  name: "withdraw_photo_mark",
  rung: "reasoned",
  effectOutside: false,
  on: MARK_KIND,
  args: { mark: text, reason: text },
});

const SOLD_TEXT = ["none", "quoted", "whole"] as const satisfies readonly C.SoldText[];
const soldText: Check = (value) => SOLD_TEXT.some((one) => one === value);
export const soldTextSaid: typeof C.soldTextSaid = lookOp({
  name: "sold_text_said",
  args: { document: text, beside: list(text, LIST_MOST), lacking: orNull(text) },
});
export const saySoldText: typeof C.saySoldText = authoredOp({
  name: "say_sold_text",
  rung: "reversible",
  effectOutside: false,
  on: DOCUMENT_KIND,
  args: {
    document: text,
    capture: text,
    beside: list(fields({ document: text, capture: text }), LIST_MOST),
    lacking: orNull(text),
    says: soldText,
  },
});

export const howItTravels: typeof C.howItTravels = lookOp({ name: "how_it_travels", args: { document: text } });
export const originalShown: typeof C.originalShown = lookOp({ name: "original_shown", args: { document: text } });
export const copyHolds: typeof C.copyHolds = lookOp({ name: "copy_holds", args: { document: text, copy: text } });
