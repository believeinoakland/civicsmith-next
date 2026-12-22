// What the core declares: its package, its three id kinds, the norm bundle type, the relation roles, its kind of work,
// and its ops with the parsers their arguments enter by from outside. A parser checks only each argument's type; what
// each holds is judged by the op itself.
import {
  declareIdKind,
  type IdKind,
  type JsonValue,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import {
  type Acceptance,
  declareWorkKind,
  type Proposed,
  parseWorkRequestId,
  type WorkKind,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-norms");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
export const NORM_ID: IdKind<"STD"> = must(declareIdKind("STD", "sequential", null, false), "the norm id kind");
// canon:8qs4rb — A proposed norm is stored apart, labeled with its proposer, and never read as a norm
export const PROPOSAL_ID: IdKind<"STDP"> = must(
  declareIdKind("STDP", "sequential", null, false),
  "the proposal id kind",
);
export const FACT_ID: IdKind<"NRF"> = must(declareIdKind("NRF", "opaque", null, false), "the fact id kind");

/** The norm bundle's type name. */
export const NORM_TYPE = must(parseObjectTypeName("norm"), "the norm bundle's type name");

/** The one state a norm bundle is held in: a declaration has no lifecycle; it is superseded by another norm. */
export const HELD_STATE = "held";

// canon:2g8cqe — A norm is a record object of its own type, with history, audit and export
export const NORM_BUNDLE: BundleType = must(
  declareBundleType(NORM_TYPE, NORM_ID, [
    {
      version: 1,
      headings: [],
      machine: { states: [HELD_STATE], legacyStates: [], transitions: [], retired: [], lowest: HELD_STATE },
    },
  ]),
  "the norm bundle type",
);

// canon:j3f7kz — A norm is team-wide, and public law is shared by every project
export const NORMS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([NORM_ID, PROPOSAL_ID, FACT_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/kernel-provenance"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// canon:yg1mnz — The temporal set: amends, repeals, renumbers, recodifies
export const TEMPORAL_ROLES: readonly C.TemporalRole[] = Object.freeze([
  "amends",
  "repeals",
  "renumbers",
  "recodifies",
]);
// canon:y9gv9v — The referential set: refers to, defines, excepts, implements, incorporates
export const REFERENTIAL_ROLES: readonly C.ReferentialRole[] = Object.freeze([
  "refers_to",
  "defines",
  "excepts",
  "implements",
  "incorporates",
]);
export const RELATION_ROLES: readonly C.RelationRole[] = Object.freeze([...TEMPORAL_ROLES, ...REFERENTIAL_ROLES]);

export const PASSAGES_MAX = 50 as const;

// canon:efsctg — Force, of a provision
export const FORCES: readonly C.Force[] = Object.freeze([
  "requires",
  "recommends",
  "allows",
  "mandatory",
  "discretionary",
]);

// canon:p5ng83 — Copy, of a norm's text
export const COPY_KINDS: readonly C.CopyKind[] = Object.freeze([
  "official",
  "codifier",
  "in_force",
  "draft",
  "superseded",
  "production",
  "vendor_model",
  "undetermined",
]);

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a whole number, a list, a list of texts or `null`, a truth value,
 *  or anything (an absent `any` argument reads `null`). */
type FieldType = "text" | "text?" | "whole" | "list" | "texts?" | "bool" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "whole":
      return Number.isSafeInteger(value);
    case "list":
      return Array.isArray(value);
    case "texts?":
      return value === null || (Array.isArray(value) && value.every((one) => typeof one === "string"));
    case "bool":
      return typeof value === "boolean";
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, C.ArgumentsMalformed> {
  return (input) => {
    if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
    if (Object.keys(input).some((key) => !(key in fields))) return { ok: false, code: "arguments_malformed" };
    const out: Record<string, unknown> = {};
    for (const [key, type] of Object.entries(fields)) {
      const given = input[key] === undefined && type === "any" ? null : input[key];
      if (!fieldOk(given, type)) return { ok: false, code: "arguments_malformed" };
      out[key] = given;
    }
    return { ok: true, value: out as A };
  };
}

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored" | "propose"> ? A : never;

/** The weight every authored op of the core publishes: none has an assigned rung, so each is reasoned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const WEIGHT: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to a member's own session only. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "authored",
      weight: WEIGHT,
      parse,
    }),
    `the op ${name}`,
  );
}

const MODEL_USES = modelUses(FORCES);

/** Declares a look, which members in their session and the assistant reach. */
function lookOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
): Op<A, T, Codes, LookNature> {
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
      model: MODEL_USES[name],
    }),
    `the op ${name}`,
  );
}

// ---- a norm and the rows beside it ----

export const parseDeclareNorm = parser<Args<typeof C.declareNorm>>({
  citation: "text",
  kind: "text",
  issuer: "any",
  held: "any",
  copy: "any",
  period: "any",
  basis: "any",
  supersedes: "text?",
  reason: "text",
  inquiry: "text?",
  restrictedTo: "texts?",
  detail: "any",
});
export const declareNorm: typeof C.declareNorm = authoredOp("declare_norm", parseDeclareNorm);

export const parseHoldPortion = parser<Args<typeof C.holdPortion>>({
  norm: "text",
  path: "text",
  passage: "any",
  requires: "list",
});
export const holdPortion: typeof C.holdPortion = authoredOp("hold_norm_portion", parseHoldPortion);

export const parseRecordForce = parser<Args<typeof C.recordForce>>({
  norm: "text",
  path: "text",
  force: "text",
  cites: "any",
  detail: "any",
  reason: "text",
});
export const recordForce: typeof C.recordForce = authoredOp("record_norm_force", parseRecordForce);

export const parseRelationsOf = parser<Args<typeof C.relationsOf>>({
  norm: "text",
  set: "text",
  side: "text",
  withdrawn: "bool",
  after: "text?",
  limit: "whole",
});
export const relationsOf: typeof C.relationsOf = lookOp("norm_relations_of", parseRelationsOf);

export const parseRecordAdoption = parser<Args<typeof C.recordAdoption>>({
  norm: "text",
  body: "text?",
  act: "any",
  cites: "any",
  from: "any",
  detail: "any",
  reason: "text",
});
export const recordAdoption: typeof C.recordAdoption = authoredOp("record_norm_adoption", parseRecordAdoption);

export const parseRecordImposition = parser<Args<typeof C.recordImposition>>({
  norm: "text",
  body: "text",
  by: "any",
  cites: "any",
  reason: "text",
});
export const recordImposition: typeof C.recordImposition = authoredOp("record_norm_imposition", parseRecordImposition);

export const parseDeclareBenchmark = parser<Args<typeof C.declareBenchmark>>({
  norm: "text",
  body: "text",
  reason: "text",
});
export const declareBenchmark: typeof C.declareBenchmark = authoredOp("declare_norm_benchmark", parseDeclareBenchmark);

export const parseBindsAt = parser<Args<typeof C.bindsAt>>({ norm: "text", body: "text", date: "text" });
export const bindsAt: typeof C.bindsAt = lookOp("norm_binds_at", parseBindsAt);

export const parseNormArgs = parser<{ readonly norm: string }>({ norm: "text" });
export const whomItBinds: typeof C.whomItBinds = lookOp("whom_norm_binds", parseNormArgs);

export const parseRecordKnownThrough = parser<Args<typeof C.recordKnownThrough>>({
  norm: "text",
  through: "text",
  source: "any",
  reason: "text",
});
export const recordKnownThrough: typeof C.recordKnownThrough = authoredOp(
  "record_norm_known_through",
  parseRecordKnownThrough,
);

export const parseInForceAt = parser<Args<typeof C.inForceAt>>({
  norm: "text?",
  instrument: "text?",
  path: "text?",
  date: "text",
});
export const inForceAt: typeof C.inForceAt = lookOp("norm_in_force_at", parseInForceAt);

export const parseWithdrawFact = parser<Args<typeof C.withdrawFact>>({ fact: "text", reason: "text" });
export const withdrawFact: typeof C.withdrawFact = authoredOp("withdraw_norm_fact", parseWithdrawFact);

// ---- proposals ----

/** Reads a proposal's envelope from outside: the request it answers and the proposal, held as given until judged. */
export function parseProposed(input: unknown): Outcome<Proposed<C.NormsProposal>, C.ArgumentsMalformed> {
  if (!isObject(input) || Object.keys(input).some((key) => key !== "request" && key !== "proposal"))
    return { ok: false, code: "arguments_malformed" };
  const request = parseWorkRequestId(input.request);
  if (!request.ok || !isObject(input.proposal)) return { ok: false, code: "arguments_malformed" };
  return { ok: true, value: { request: request.value, proposal: input.proposal as unknown as C.NormsProposal } };
}

// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToNorms: typeof C.proposeToNorms = must(
  declareOp<
    Proposed<C.NormsProposal>,
    "one",
    { readonly proposal: C.ProposalId },
    | C.ArgumentsMalformed
    | C.TextMalformed
    | C.NormUnknown
    | C.PassageUnknown
    | C.KindUnregistered
    | C.RelationKindUnregistered,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_to_norms",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseProposed,
    model: MODEL_USES.propose_to_norms,
  }),
  "the op propose_to_norms",
);

export type AcceptArgs = Acceptance<C.NormsProposal> & { readonly declaration: JsonValue; readonly reason: string };

/** Reads an acceptance from outside: the request whose proposal is taken up and how, the declaration's fields the
 *  proposal leaves open, and the member's own reason. */
export function parseAcceptance(input: unknown): Outcome<AcceptArgs, C.ArgumentsMalformed> {
  const keys = ["request", "taken", "declaration", "reason"];
  if (!isObject(input) || Object.keys(input).some((key) => !keys.includes(key)))
    return { ok: false, code: "arguments_malformed" };
  const request = parseWorkRequestId(input.request);
  const taken = input.taken;
  const declaration = (input.declaration ?? null) as JsonValue;
  if (!request.ok || !isObject(taken) || typeof input.reason !== "string")
    return { ok: false, code: "arguments_malformed" };
  const base = { request: request.value, declaration, reason: input.reason };
  if (taken.uptake === "as_proposed" && Object.keys(taken).length === 1)
    return { ok: true, value: { ...base, taken: { uptake: "as_proposed" } } };
  if (
    (taken.uptake === "edited" || taken.uptake === "own_words") &&
    isObject(taken.content) &&
    Object.keys(taken).length === 2
  )
    return {
      ok: true,
      value: { ...base, taken: { uptake: taken.uptake, content: taken.content as unknown as C.NormsProposal } },
    };
  return { ok: false, code: "arguments_malformed" };
}

export const acceptNormsProposal: typeof C.acceptNormsProposal = authoredOp("accept_norms_proposal", parseAcceptance);

export const parseReadProposal = parser<Args<typeof C.readProposal>>({ proposal: "text" });
export const readProposal: typeof C.readProposal = lookOp("read_norm_proposal", parseReadProposal);

export const parseProposals = parser<Args<typeof C.proposals>>({
  project: "text?",
  state: "text",
  after: "text?",
  limit: "whole",
});
export const proposals: typeof C.proposals = lookOp("norm_proposals", parseProposals);

/** The one kind of work the core asks for. Taking a proposal up never has a member vouch for words not their own: the
 *  member's reason is always asked of them apart. */
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
export const NORMS_WORK_KIND: WorkKind<JsonValue, C.NormsProposal> = must(
  declareWorkKind<JsonValue, C.NormsProposal>("norms_proposal", proposeToNorms, false),
  "the work kind norms_proposal",
);

// ---- reads ----

export const readNorm: typeof C.readNorm = lookOp("read_norm", parseNormArgs);

export const parseNormsIn = parser<Args<typeof C.normsIn>>({
  kind: "text?",
  instrument: "text?",
  path: "text?",
  citation: "text?",
  at: "text?",
  after: "text?",
  limit: "whole",
});
export const normsIn: typeof C.normsIn = lookOp("norms_in", parseNormsIn);

export const parseVersionsOf = parser<Args<typeof C.versionsOf>>({ instrument: "text" });
export const versionsOf: typeof C.versionsOf = lookOp("norm_versions_of", parseVersionsOf);
