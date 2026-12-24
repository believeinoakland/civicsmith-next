// What looks declares: its package and id kind, its closed lists and limits, and its ops with the parsers their
// arguments enter by from outside. A parser checks only each argument's type; what each holds is judged by the op.
import type { SearchLevel } from "@civicsmith/kernel-dimension";
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type CorpusScope,
  type ExpungeGround,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { MODEL_USES } from "./model-uses.ts";
import { accept, must, refuse } from "./outcome.ts";
import { asJson, isObject, keysAre, said } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/slice-looks");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:dcw5xt — An id carries no count and is never issued again
export const LEAD_ID: IdKind<"LEAD"> = must(declareIdKind("LEAD", "opaque", null, false), "the lead's id kind");

export const LOOKS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([LEAD_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-provenance"),
    named("@civicsmith/kernel-dimension"),
  ]),
}) as PackageDeclaration<CorpusScope>;

// ---- closed lists and limits ----

export const LOOK_STATES: readonly C.LookState[] = Object.freeze([
  "present",
  "partial",
  "looked_absent",
  "looked_indeterminate",
]);

// canon:7senfn — Authority, for a look
export const ACT_AUTHORITY_KINDS: readonly C.ActAuthorityKind[] = Object.freeze([
  "run",
  "sweep",
  "watch",
  "follow",
  "request",
  "step",
  "objective",
  "register",
]);

// canon:0jk819 — The frontier has two sources: derived and authored
export const FRONTIER_CHANNELS: Readonly<Record<SearchLevel, readonly C.FrontierChannel[]>> = Object.freeze({
  internet: Object.freeze<C.FrontierChannel[]>(["lead", "proposal"]),
  documents: Object.freeze<C.FrontierChannel[]>(["link", "adjacency", "proposal"]),
  content: Object.freeze<C.FrontierChannel[]>(["held"]),
  meaning: Object.freeze<C.FrontierChannel[]>(["held", "mention"]),
});

export const FRONTIER_PARTS: readonly C.FrontierPart[] = Object.freeze(["looked", "candidates", "not_looked"]);
export const EARLIER_TRACES: readonly C.EarlierTrace[] = Object.freeze(["held", "none", "positive_only"]);

export { LOOK_DEPTH_MAX, LOOK_PART_MAX, LOOK_WORDS_MAX } from "./shapes.ts";
export const LOOKS_PAGE_MAX = 200;
export const LEAD_TEXT_MAX = 100_000;
export const SHARE_REASON_MAX = 2000;
export const TALLY_MAX = 10_000;

/** Whether a value is one of a closed list. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

// ---- parsers ----

type FieldType = "text" | "text?" | "number" | "json";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "number":
      return typeof value === "number" && !Number.isNaN(value);
    case "json":
      return asJson(value) !== undefined;
  }
}

/** A parser for arguments of the given fields: an object holding each of them, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, C.ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input) || !keysAre(input, Object.keys(fields))) return refuse("arguments_malformed");
    return Object.entries(fields).every(([key, type]) => fieldOk(input[key], type))
      ? accept(input as A)
      : refuse("arguments_malformed");
  };
}

type Args<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;

function expungeItem(value: unknown): C.WordsItem | null {
  if (!isObject(value)) return null;
  for (const key of ["lead", "look", "purged"] as const) {
    if (keysAre(value, [key])) return said(value[key]) ? ({ [key]: value[key] } as C.WordsItem) : null;
  }
  return null;
}

/** A ground of one of the four forms, each with its own fields alone; whether an order or a demand is named in them is
 *  judged by the act. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function expungeGround(value: unknown): ExpungeGround | null {
  if (!isObject(value)) return null;
  const text = (key: string) => typeof value[key] === "string";
  switch (value.ground) {
    case "unlawful_to_hold":
    case "confidential":
      return keysAre(value, ["ground"]) ? { ground: value.ground } : null;
    case "court_order":
      return keysAre(value, ["ground", "order"]) && text("order") ? (value as unknown as ExpungeGround) : null;
    case "lawful_demand":
      return keysAre(value, ["ground", "demandKind", "demand"]) && text("demandKind") && text("demand")
        ? (value as unknown as ExpungeGround)
        : null;
    default:
      return null;
  }
}

function parseExpunge(input: unknown): Outcome<Args<typeof C.expungeWords>, C.ArgumentsMalformed> {
  if (!isObject(input) || !keysAre(input, ["item", "ground"])) return refuse("arguments_malformed");
  const item = expungeItem(input.item);
  const ground = expungeGround(input.ground);
  return item === null || ground === null ? refuse("arguments_malformed") : accept({ item, ground });
}

// ---- ops ----

/** The kind of object an act on a lead names. */
const LEAD_TARGET = "lead";

/** Of these acts the terminal one, an expunging, is the one that can never be undone. */
const weight = (rung: "reasoned" | "terminal"): Weight => ({
  rung,
  neverUndone: rung === "terminal",
  effectOutside: false,
});

/** Declares an act of a member's in their own session. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  target: string | null,
  rung: "reasoned" | "terminal",
  parse: (input: unknown) => Outcome<A, Codes>,
  asksPassword?: boolean,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target,
      dryRun: false,
      nature: "authored",
      weight: weight(rung),
      asksPassword,
      parse,
    }),
    `the op ${name}`,
  );
}

/** Declares a look, which members in their session and the assistant reach. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: keyof typeof MODEL_USES,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
  const model: ModelUse = MODEL_USES[name];
  return must(
    declareOp<A, "one", T, Codes, LookNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface", "assistant"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse,
      model,
    }),
    `the op ${name}`,
  );
}

export const recordLead: typeof C.recordLead = authoredOp(
  "record_lead",
  null,
  "reasoned",
  parser<Args<typeof C.recordLead>>({ words: "text", locator: "text?" }),
);

export const shareLead: typeof C.shareLead = authoredOp(
  "share_lead",
  LEAD_TARGET,
  "reasoned",
  parser<Args<typeof C.shareLead>>({ lead: "text", project: "text", reason: "text" }),
);

export const recordLeadLook: typeof C.recordLeadLook = authoredOp(
  "record_lead_look",
  LEAD_TARGET,
  "reasoned",
  parser<Args<typeof C.recordLeadLook>>({
    lead: "text",
    at: "text?",
    state: "text",
    result: "json",
    words: "text",
  }),
);

export const readLead: typeof C.readLead = lookOp(
  "read_lead",
  parser<Args<typeof C.readLead>>({ lead: "text", after: "text?", limit: "number" }),
);

export const listLeads: typeof C.listLeads = lookOp(
  "list_leads",
  parser<Args<typeof C.listLeads>>({ after: "text?", limit: "number" }),
);

export const expungeWords: typeof C.expungeWords = authoredOp(
  "expunge_look_words",
  null,
  "terminal",
  parseExpunge,
  true,
);

export const readFrontier: typeof C.readFrontier = lookOp(
  "read_frontier",
  parser<Args<typeof C.readFrontier>>({ level: "text", part: "text", after: "text?", limit: "number" }),
);
