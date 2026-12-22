// What obligations declares: its package and id kind, its closed lists, its work kinds, and its ops with the parsers
// their arguments enter by from outside. A parser checks only each argument's type; what each holds is judged by the op.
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
  type Proposed,
  parseWorkRequestId,
  type WorkKind,
  type WorkRequestIdMalformed,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(name), `the package name ${name}`);

export const PACKAGE_NAME = named("@civicsmith/substrate-obligations");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

// An obligation follows the sight of what it rests on, so its id is opaque: a counter would tell how many obligations
// rest on material a caller may not see.
// canon:bkq93g — There is one obligation object, and no second home for the same idea exists anywhere
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const OBLIGATION_ID: IdKind<"DUT"> = must(declareIdKind("DUT", "opaque", null, false), "the obligation id kind");

// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
// canon:0nh3w2 — An obligation is held where investigation can read it, not in the action layer
export const OBLIGATIONS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([OBLIGATION_ID]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-dimension"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-work"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-money"),
    named("@civicsmith/substrate-organisations"),
    named("@civicsmith/substrate-norms"),
    named("@civicsmith/substrate-contracts"),
  ]),
}) as PackageDeclaration<MeaningScope>;

// ---- closed lists ----

// canon:75wxfn — Modality, of an obligation
export const MODALITIES: readonly C.Modality[] = Object.freeze(["duty", "prohibition", "power"]);

// canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
export const SOURCE_KINDS: readonly C.SourceKind[] = Object.freeze([
  "norm",
  "court",
  "recommendation",
  "practice",
  "dependency",
  "clause",
]);

// canon:tkkqcg — State, of an occurrence
export const OCCURRENCE_STATES: readonly C.OccurrenceState[] = Object.freeze([
  "met",
  "met_late",
  "overdue",
  "pending",
  "discharged",
  "undetermined",
]);

export const TRANSITION_CAUSES: readonly C.TransitionCause[] = Object.freeze([
  "first_derived",
  "due_passed",
  "matched",
  "evidence_read",
  "source_changed",
]);

/** The places an entity has in the obligations listed. */
export const PLACES: readonly C.Place[] = Object.freeze(["obligor", "obligee", "enforcer"]);

export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

// ---- parsers ----

/** How one argument is typed: text, text or `null`, a whole number, a whole number or `null`, a flag, a list, a list
 *  or `null`, or anything (an absent `unknown` argument reads `null`). */
type FieldType = "text" | "text?" | "whole" | "whole?" | "flag" | "list" | "list?" | "any";

function fieldOk(value: unknown, type: FieldType): boolean {
  switch (type) {
    case "text":
      return typeof value === "string";
    case "text?":
      return value === null || typeof value === "string";
    case "whole":
      return Number.isSafeInteger(value);
    case "whole?":
      return value === null || Number.isSafeInteger(value);
    case "flag":
      return typeof value === "boolean";
    case "list":
      return Array.isArray(value);
    case "list?":
      return value === null || Array.isArray(value);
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

/** The weight every authored op of obligations publishes: none has an assigned rung, so each is reasoned. */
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

const MODEL_USES = modelUses({ modalities: MODALITIES, places: PLACES });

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

// ---- acts on obligations ----

export const parseDeclare = parser<Args<typeof C.declareObligation>>({ fields: "any", clause: "text" });
export const declareObligation: typeof C.declareObligation = authoredOp("declare_obligation", parseDeclare);

export const parseRevise = parser<Args<typeof C.reviseObligation>>({
  obligation: "text",
  changes: "any",
  reason: "text",
});
export const reviseObligation: typeof C.reviseObligation = authoredOp("revise_obligation", parseRevise);

export const parseWithdraw = parser<Args<typeof C.withdrawObligation>>({ obligation: "text", reason: "text" });
export const withdrawObligation: typeof C.withdrawObligation = authoredOp("withdraw_obligation", parseWithdraw);

export const parseFromRule = parser<Args<typeof C.proposeFromRule>>({
  office: "text",
  rule: "text",
  norm: "text",
  source: "text",
});
export const proposeFromRule: typeof C.proposeFromRule = lookOp("propose_obligation_from_rule", parseFromRule);

// ---- reads ----

export const parseRead = parser<Args<typeof C.readObligation>>({ obligation: "text", at: "text" });
export const readObligation: typeof C.readObligation = lookOp("read_obligation", parseRead);

export const parseObligationsOf = parser<Args<typeof C.obligationsOf>>({
  entity: "text",
  as: "text",
  modalities: "list?",
  at: "text",
  withdrawn: "flag",
  after: "text?",
  limit: "whole",
});
export const obligationsOf: typeof C.obligationsOf = lookOp("obligations_of", parseObligationsOf);

// ---- occurrences ----

export const parseOccurrences = parser<Args<typeof C.occurrencesOf>>({
  obligation: "text",
  asOf: "text",
  from: "text?",
  to: "text?",
});
export const occurrencesOf: typeof C.occurrencesOf = lookOp("occurrences_of", parseOccurrences);

export const parseMatch = parser<Args<typeof C.matchOccurrence>>({
  obligation: "text",
  occurrence: "text",
  event: "text?",
  exception: "whole?",
  payment: "list?",
  reason: "text",
});
export const matchOccurrence: typeof C.matchOccurrence = authoredOp("match_occurrence", parseMatch);

export const parseTransitions = parser<Args<typeof C.transitionsOf>>({
  obligation: "text?",
  occurrence: "text?",
  knownOn: "text?",
  after: "text?",
  limit: "whole",
});
export const transitionsOf: typeof C.transitionsOf = lookOp("transitions_of", parseTransitions);

export const parseArising = parser<Args<typeof C.arisingIn>>({ matters: "list", asOf: "text" });
export const arisingIn: typeof C.arisingIn = lookOp("obligations_arising_in", parseArising);

// ---- money set against an obligation ----

export const parseSetAgainst = parser<Args<typeof C.setAgainst>>({ obligation: "text", period: "any" });
export const setAgainst: typeof C.setAgainst = lookOp("set_against_obligation", parseSetAgainst);

// ---- powers ----

export const parsePowers = parser<Args<typeof C.powersOf>>({ office: "text", at: "text" });
export const powersOf: typeof C.powersOf = lookOp("powers_of", parsePowers);

export const parseUses = parser<Args<typeof C.usesOfPower>>({
  obligation: "text",
  from: "text?",
  to: "text?",
  after: "text?",
  limit: "whole",
});
export const usesOfPower: typeof C.usesOfPower = lookOp("uses_of_power", parseUses);

export const parseLink = parser<Args<typeof C.linkUse>>({
  obligation: "text",
  event: "text",
  linked: "flag",
  reason: "text",
});
export const linkUse: typeof C.linkUse = authoredOp("link_use_of_power", parseLink);

// ---- what the assistant proposes ----

/** Reads a proposal's envelope from outside: the request it answers and the proposal, held as given until judged. */
export function parseProposed(input: unknown): Outcome<Proposed<C.ObligationsProposal>, C.ArgumentsMalformed> {
  if (!isObject(input) || Object.keys(input).some((key) => key !== "request" && key !== "proposal"))
    return { ok: false, code: "arguments_malformed" };
  const request = parseWorkRequestId(input.request);
  if (!request.ok || !isObject(input.proposal)) return { ok: false, code: "arguments_malformed" };
  return { ok: true, value: { request: request.value, proposal: input.proposal as unknown as C.ObligationsProposal } };
}

/** Reads an acceptance from outside: the request whose proposal is taken up, in the form `kernel/work` makes, and how. */
export function parseAcceptance(
  input: unknown,
): Outcome<Acceptance<C.ObligationsProposal>, C.ArgumentsMalformed | WorkRequestIdMalformed> {
  if (!isObject(input) || Object.keys(input).some((key) => key !== "request" && key !== "taken"))
    return { ok: false, code: "arguments_malformed" };
  const request = parseWorkRequestId(input.request);
  if (!request.ok) return request;
  const taken = input.taken;
  if (!isObject(taken)) return { ok: false, code: "arguments_malformed" };
  if (taken.uptake === "as_proposed" && Object.keys(taken).length === 1)
    return { ok: true, value: { request: request.value, taken: { uptake: "as_proposed" } } };
  if (
    (taken.uptake === "edited" || taken.uptake === "own_words") &&
    isObject(taken.content) &&
    Object.keys(taken).length === 2
  )
    return {
      ok: true,
      value: {
        request: request.value,
        taken: { uptake: taken.uptake, content: taken.content as unknown as C.ObligationsProposal },
      },
    };
  return { ok: false, code: "arguments_malformed" };
}

// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
// canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
export const proposeToObligations: typeof C.proposeToObligations = must(
  declareOp<
    Proposed<C.ObligationsProposal>,
    "one",
    { readonly held: true },
    C.ArgumentsMalformed | C.PassageUnknown | C.NormUnknown | C.ClauseUnknown | C.EntityUnknown,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_to_obligations",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseProposed,
    model: MODEL_USES.propose_to_obligations,
  }),
  "the op propose_to_obligations",
);

// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const acceptObligationsProposal: typeof C.acceptObligationsProposal = authoredOp(
  "accept_obligations_proposal",
  parseAcceptance,
);

const workKind = (name: string) =>
  must(declareWorkKind<JsonValue, C.ObligationsProposal>(name, proposeToObligations, false), "a work kind");

/** The two kinds of work obligations asks for, each received by `proposeToObligations`: a proposed obligation (a duty
 *  or a prohibition) and a proposed power. Taking one up adopts it as the member's act through the checks a
 *  declaration meets, so the member vouches for nothing the act does not judge. */
// canon:9bkqg6 — The machine may propose obligations and powers from charters, codes, contracts, orders and budgets, and a proposal is never an obligation until a member adopts it
export const OBLIGATIONS_WORK_KINDS: typeof C.OBLIGATIONS_WORK_KINDS = Object.freeze([
  workKind("obligations_obligation_proposal"),
  workKind("obligations_power_proposal"),
]) as unknown as typeof C.OBLIGATIONS_WORK_KINDS;

/** The work kind a proposal is of. */
export function kindOf(proposal: C.ObligationsProposal): WorkKind<JsonValue, C.ObligationsProposal> {
  const [obligation, power] = OBLIGATIONS_WORK_KINDS;
  return proposal.fields.modality === "power" ? power : obligation;
}
