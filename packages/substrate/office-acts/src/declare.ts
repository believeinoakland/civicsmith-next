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
  declareWorkKind,
  freeWordsOf,
  type ProposalsAsked,
  type Proposed,
  parseAcceptance,
  parseProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { modelUses } from "./model-uses.ts";
import { must, refuse } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import { TABLES } from "./tables.ts";

const named = (name: string): PackageName => must(parsePackageName(`@civicsmith/${name}`), `the package name ${name}`);

export const PACKAGE_NAME = named("substrate-office-acts");

/** The version every write names as its producer. */
// canon:m86wyg — A write names the version of the component that produced it
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

/** What was said is known by an id of its own, opaque: a count would tell of what a caller may not see. */
// canon:m3nb22 — A count is a disclosure
export const SAID_ID: IdKind<"OAS"> = must(declareIdKind("OAS", "opaque", null, false), "the statement id kind");

export const OFFICE_ACTS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([SAID_ID]),
  dependsOn: Object.freeze([
    named("kernel-grammar"),
    named("kernel-store"),
    named("kernel-ops"),
    named("kernel-record"),
    named("kernel-scheduler"),
    named("kernel-work"),
    named("substrate-entities"),
    named("substrate-time"),
    named("substrate-obligations"),
  ]),
}) as PackageDeclaration<MeaningScope>;

type Args<O> = O extends Op<infer A, JsonValue, string, "look" | "authored" | "propose"> ? A : never;

/** A parser for arguments of the given fields: an object holding each, of its type, and nothing else. */
function parser<A>(
  fields: Readonly<Record<string, "text" | "list" | "any">>,
): (input: unknown) => Outcome<A, "arguments_malformed"> {
  return (input) => {
    if (!isObject(input) || Object.keys(input).some((key) => !(key in fields))) return refuse("arguments_malformed");
    for (const [key, type] of Object.entries(fields)) {
      const given = input[key];
      if (
        given === undefined ||
        (type === "text" && typeof given !== "string") ||
        (type === "list" && !Array.isArray(given))
      )
        return refuse("arguments_malformed");
    }
    return { ok: true, value: input as A };
  };
}

/** What is said of an act is taken back by withdrawing it. */
const REVERSIBLE: Weight = { rung: "reversible", neverUndone: false, effectOutside: false };
/** An act to which no rung is assigned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
const REASONED: Weight = { rung: "reasoned", neverUndone: false, effectOutside: false };

/** Declares an authored op, admitted to a member's own session only. */
function authoredOp<A, T extends JsonValue, Codes extends string>(
  name: string,
  parse: (input: unknown) => Outcome<A, Codes>,
  weight: Weight,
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
      model: modelUses[name],
    }),
    `the op ${name}`,
  );
}

export const parseState = parser<Args<typeof C.stateOfAct>>({
  act: "any",
  says: "any",
  said: "text",
  words: "text",
  cites: "any",
});
export const stateOfAct: typeof C.stateOfAct = authoredOp("state_of_office_act", parseState, REVERSIBLE);

export const parseStateNone = parser<Args<typeof C.stateNoneOfAct>>({ act: "any", part: "text", document: "text" });
export const stateNoneOfAct: typeof C.stateNoneOfAct = authoredOp(
  "state_none_of_office_act",
  parseStateNone,
  REVERSIBLE,
);

export const parseWithdraw = parser<Args<typeof C.withdrawStatement>>({ statement: "text", reason: "text" });
export const withdrawStatement: typeof C.withdrawStatement = authoredOp(
  "withdraw_office_act_statement",
  parseWithdraw,
  REASONED,
);

export const parseRead = parser<Args<typeof C.readOfficeActs>>({ acts: "list" });
export const readOfficeActs: typeof C.readOfficeActs = lookOp("read_office_acts", parseRead);

const parseAskFields = parser<Args<typeof C.askForOfficeActs>>({ project: "any", document: "text", acts: "list" });
export const parseAskFor = (input: unknown): Outcome<Args<typeof C.askForOfficeActs>, "arguments_malformed"> => {
  const read = parseAskFields(input);
  if (!read.ok) return read;
  const { project } = read.value;
  return project === null || typeof project === "string" ? read : refuse("arguments_malformed");
};
export const askForOfficeActs: typeof C.askForOfficeActs = authoredOp("ask_for_office_acts", parseAskFor, REVERSIBLE);

// canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
export const proposeToOfficeActs: typeof C.proposeToOfficeActs = must(
  declareOp<
    Proposed<C.StatementProposal>,
    "one",
    { readonly proposal: WorkProposalId },
    "arguments_malformed",
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_to_office_acts",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseProposed,
    model: modelUses.propose_to_office_acts,
  }),
  "the op propose_to_office_acts",
);

/** Where a machine's own words stand in what it proposes: the source's words are held to their document (`cited`), an act
 *  is looked up, and the rest is of a closed list or of a form. */
// canon:3c03sk — Proposal
export const OFFICE_ACTS_FREE_WORDS: typeof C.OFFICE_ACTS_FREE_WORDS = freeWordsOf<C.StatementProposal>({
  "act.power": null,
  "act.event": null,
  "act.obligation": null,
  "act.occurrence": null,
  "says.part": null,
  "says.decided": null,
  "says.on.value": null,
  "says.on.precision": null,
  "says.on.zone": null,
  said: null,
  words: null,
  cites: null,
  why: "beside",
});

/** What a read of proposals is sent, with the power or the obligation on whose acts they are to be, or `null`. */
export function parseOpen(
  input: unknown,
): Outcome<Required<ProposalsAsked> & { readonly of: string | null }, "arguments_malformed"> {
  if (!isObject(input)) return refuse("arguments_malformed");
  const { of = null, ...rest } = input;
  if (of !== null && typeof of !== "string") return refuse("arguments_malformed");
  const read = parseProposalsAsked(rest);
  return read.ok ? { ok: true, value: { ...read.value, of } } : read;
}
export const openOfficeActsProposals: typeof C.openOfficeActsProposals = lookOp(
  "open_office_acts_proposals",
  parseOpen,
);

export const acceptOfficeActsProposal: typeof C.acceptOfficeActsProposal = authoredOp(
  "accept_office_acts_proposal",
  parseAcceptance<C.StatementProposal>,
  REVERSIBLE,
);

export const setAsideOfficeActsProposal: typeof C.setAsideOfficeActsProposal = authoredOp(
  "set_aside_office_acts_proposal",
  parseSettingAside,
  REASONED,
);

/** The one kind of work this package asks for. Taking a proposal up has no member vouch for words of their own, since the
 *  words are the source's. */
export const OFFICE_ACTS_WORK_KIND: WorkKind<C.OfficeActsWork, C.StatementProposal> = must(
  declareWorkKind<C.OfficeActsWork, C.StatementProposal>("office_acts_proposal", proposeToOfficeActs, false),
  "the work kind office_acts_proposal",
);
