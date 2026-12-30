// What this package declares: itself, its one id kind, its kind of work, and its ops with the parsers their arguments
// enter by from outside. A parser checks only each argument's type; what each holds is judged by the op itself.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import {
  type Acceptance,
  declareWorkKind,
  freeWordsOf,
  type Proposed,
  parseProposed,
  parseSettingAside,
  parseAcceptance as parseWorkAcceptance,
  type WorkKind,
} from "@civicsmith/kernel-work";
import type { ArgumentsMalformed, Force, ProposalId } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-norm-binding");
export const NORMS_PACKAGE = named("@civicsmith/substrate-norms");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const BINDING_FACT_ID: IdKind<"NBF"> = must(declareIdKind("NBF", "opaque", null, false), "the fact id kind");

export const NORM_BINDING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([BINDING_FACT_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    NORMS_PACKAGE,
  ]),
}) as PackageDeclaration<MeaningScope>;

// canon:efsctg — Force, of a provision
export const FORCES: readonly Force[] = Object.freeze([
  "requires",
  "recommends",
  "allows",
  "mandatory",
  "discretionary",
]);

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a whole number, or anything (an absent `any` argument reads
 *  `null`). */
type FieldType = "text" | "text?" | "whole" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "whole":
      return Number.isSafeInteger(value);
    case "any":
      return true;
  }
}

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(fields: Readonly<Record<string, FieldType>>): (input: unknown) => Outcome<A, ArgumentsMalformed> {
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

/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to a member's own session only. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight = REASONED,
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
      weight,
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

export const parseRecordAdoption = parser<Args<typeof C.recordAdoption>>({
  norm: "text",
  body: "text?",
  act: "any",
  cites: "any",
  from: "any",
  takes: "any",
  detail: "any",
  reason: "text",
});
export const recordAdoption: typeof C.recordAdoption = authoredOp("record_norm_adoption", parseRecordAdoption);

export const parseRecordImposition = parser<Args<typeof C.recordImposition>>({
  norm: "text",
  body: "text",
  by: "any",
  takes: "any",
  cites: "any",
  reason: "text",
});
export const recordImposition: typeof C.recordImposition = authoredOp("record_norm_imposition", parseRecordImposition);

export const parseRecordReliance = parser<Args<typeof C.recordReliance>>({
  norm: "text",
  body: "text",
  decision: "text",
  cites: "any",
  reason: "text",
});
export const recordReliance: typeof C.recordReliance = authoredOp("record_norm_reliance", parseRecordReliance);

export const parseRecordOutside = parser<Args<typeof C.recordOutside>>({
  of: "any",
  body: "text",
  cites: "any",
  from: "text?",
  to: "text?",
  reason: "text",
});
export const recordOutside: typeof C.recordOutside = authoredOp("record_outside_norm", parseRecordOutside);

export const parseOutsideOf = parser<Args<typeof C.outsideOf>>({ body: "text" });
export const outsideOf: typeof C.outsideOf = lookOp("what_office_is_outside", parseOutsideOf);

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

export const parseWithdrawBinding = parser<Args<typeof C.withdrawBinding>>({ fact: "text", reason: "text" });
export const withdrawBinding: typeof C.withdrawBinding = authoredOp("withdraw_norm_binding", parseWithdrawBinding);

// ---- proposals ----

// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToNorms: typeof C.proposeToNorms = must(
  declareOp<Proposed<C.NormsProposal>, "one", { readonly proposal: ProposalId }, ArgumentsMalformed, ProposeNature>({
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
export function parseAcceptance(input: unknown): Outcome<AcceptArgs, ArgumentsMalformed> {
  if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
  const { declaration, reason, ...envelope } = input;
  const acceptance = parseWorkAcceptance<C.NormsProposal>(envelope);
  if (!acceptance.ok || typeof reason !== "string") return { ok: false, code: "arguments_malformed" };
  return { ok: true, value: { ...acceptance.value, declaration: (declaration ?? null) as JsonValue, reason } };
}

export const acceptNormsProposal: typeof C.acceptNormsProposal = authoredOp("accept_norms_proposal", parseAcceptance);

export const setAsideNormsProposal: typeof C.setAsideNormsProposal = authoredOp(
  "set_aside_norms_proposal",
  parseSettingAside,
);

export const parseReadProposal = parser<Args<typeof C.readProposal>>({ proposal: "text" });
export const readProposal: typeof C.readProposal = lookOp("read_norm_proposal", parseReadProposal);

const parseOfOne = parser<Omit<Args<typeof C.proposals>, "about">>({
  project: "text?",
  state: "text",
  after: "text?",
  limit: "whole",
});
/** The most projects one page is asked of. */
const ABOUT_MAX = 200;
export function parseProposals(input: unknown): Outcome<Required<Args<typeof C.proposals>>, ArgumentsMalformed> {
  if (!isObject(input)) return { ok: false, code: "arguments_malformed" };
  const { about = null, ...rest } = input;
  const read = parseOfOne(rest);
  if (!read.ok) return read;
  if (about === null) return { ok: true, value: { ...read.value, about } };
  const isIds = Array.isArray(about) && about.length >= 1 && about.length <= ABOUT_MAX;
  if (!isIds || !about.every((id) => typeof id === "string") || read.value.project !== null)
    return { ok: false, code: "arguments_malformed" };
  return { ok: true, value: { ...read.value, about } };
}
export const proposals: typeof C.proposals = lookOp("norm_proposals", parseProposals);

/** The one kind of work this package asks for. Taking a proposal up never has a member vouch for words not their own: the
 *  member's reason is always asked of them apart. */
// canon:yqgj9c — The declaring or adopting member states in their own words why the team holds its government to the norm
export const NORMS_WORK_KIND: WorkKind<JsonValue, C.NormsProposal> = must(
  declareWorkKind<JsonValue, C.NormsProposal>("norms_proposal", proposeToNorms, false),
  "the work kind norms_proposal",
);

/** Where a machine's own words stand in what it proposes. A citation and an issuer's name are held to no document here,
 *  and a norm may be proposed with none; what a relation's detail says is its layer's to know. A kind and a force are of
 *  their lists, and a norm, an event, a body, a portion and a day are asked for (`judged`, `areNamesOfThings`); the project
 *  is the run's (`heldFor`), and no relation is sent with the proposal that it takes up. */
export const NORMS_FREE_WORDS: typeof C.NORMS_FREE_WORDS = freeWordsOf<C.NormsProposal>({
  "norm.citation": "whole",
  "norm.kind": null,
  "norm.issuer.entity": null,
  "norm.issuer.name": "whole",
  "norm.text.*": null,
  "norm.why": "beside",
  "norm.project": null,
  "force.norm": null,
  "force.path": null,
  "force.force": null,
  "force.cites": null,
  "force.why": "beside",
  "relation.write.kind": null,
  "relation.write.from.norm": null,
  "relation.write.from.path": null,
  "relation.write.to.norm": null,
  "relation.write.to.path": null,
  "relation.write.cites": null,
  "relation.write.effective.date": null,
  "relation.write.effective.event": null,
  "relation.write.detail": "whole",
  "relation.write.reason": "beside",
  "relation.write.proposal": null,
  "relation.why": "beside",
  "adoption.norm": null,
  "adoption.act.norm": null,
  "adoption.act.event": null,
  "adoption.cites": null,
  "adoption.why": "beside",
  "imposition.norm": null,
  "imposition.body": null,
  "imposition.by.norm": null,
  "imposition.by.path": null,
  "imposition.cites": null,
  "imposition.why": "beside",
});

// ---- reads ----

export const readNorm: typeof C.readNorm = lookOp("read_norm", parseNormArgs);
