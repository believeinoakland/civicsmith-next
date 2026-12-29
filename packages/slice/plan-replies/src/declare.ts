// What the package declares: itself, its kind of work, and its ops with the parsers their arguments enter by.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type ArgumentShape,
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type Rung,
  shapes,
} from "@civicsmith/kernel-ops";
import {
  type MeaningScope,
  type OwnerReadings,
  type PackageDeclaration,
  parsePackageName,
} from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  type Proposed,
  parseAcceptance,
  parseProposed,
  parseSettingAside,
  proposedShape,
} from "@civicsmith/kernel-work";
import type { OptionProposal } from "@civicsmith/slice-plans";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  CATEGORIES,
  flag,
  ground,
  listOf,
  must,
  number,
  OFFERS,
  orNull,
  parser,
  readsAsProposal,
  reasonsLeft,
  refuse,
  TIERS,
  text,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-plan-replies");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const PLAN_REPLIES_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      ...["kernel-store", "kernel-ops", "kernel-notice", "kernel-work", "substrate-norms"],
      ...["slice-inquiry", "slice-question-reading", "slice-project-stances", "slice-breach-effects"],
      ...["slice-determinations", "slice-action", "slice-action-dates", "slice-escalation", "slice-plans"],
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** No table's rows travel. */
export const PLAN_REPLIES_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});

/** The codes that an op of the contract may refuse with. */
export type CodesOf<O> = O extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;

/** An act of a member's own session. One that can never be undone says whether it asks for the password. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  forGood: { readonly asksPassword: boolean } | null = null,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      name,
      classes: ["interface"],
      nature: "authored",
      weight: { rung, neverUndone: forGood !== null, effectOutside: false },
      asksPassword: forGood?.asksPassword,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
const BOTH: readonly CallerClass[] = ["interface", "assistant"];
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model: ModelUse,
): Op<A, T, K, LookNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  return must(
    declareOp<A, "one", T, K, LookNature>({ ...base, name, classes: BOTH, nature: "look", parse: parses, model }),
    `the op ${name}`,
  );
};

/** The most proposals one expunging names. */
const EXPUNGED_AT_ONCE = 200;
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  askForOptions: parser<ArgsOf<typeof C.askForOptions>>({ plan: text }),
  beforeReply: parser<ArgsOf<typeof C.beforeReply>>({ action: text }),
  startedByReply: parser<ArgsOf<typeof C.startedByReply>>({ entry: text }),
  proposeOption: (input: unknown): Outcome<Proposed<OptionProposal>, "arguments_malformed"> => {
    const sent = parseProposed<OptionProposal>(input);
    return !sent.ok || readsAsProposal(sent.value.proposal) ? sent : refuse("arguments_malformed");
  },
  optionProposals: parser<ArgsOf<typeof C.optionProposals>>({ plan: text, run: orNull(text) }),
  adoptOption: (input: unknown): Outcome<ArgsOf<typeof C.adoptOption>, "arguments_malformed"> => {
    if (typeof input !== "object" || input === null) return refuse("arguments_malformed");
    const { reasons, ...acceptance } = input as Readonly<Record<string, unknown>>;
    const sent = parseAcceptance<OptionProposal>(acceptance);
    if (!sent.ok) return sent;
    if (!reasonsLeft(reasons)) return refuse("arguments_malformed");
    const { taken } = sent.value;
    return taken.uptake === "as_proposed" || readsAsProposal(taken.content)
      ? accept({ ...sent.value, reasons: reasons as C.ReasonsLeft })
      : refuse("arguments_malformed");
  },
  setOptionProposalAside: parseSettingAside,
  legalBeside: parser<ArgsOf<typeof C.legalBeside>>({ plan: text }),
  planTimeline: parser<ArgsOf<typeof C.planTimeline>>({ plan: text, ahead: flag, after: orNull(text), limit: number }),
  expungeOptionProposal: parser<ArgsOf<typeof C.expungeOptionProposal>>({
    proposals: listOf(text, { least: 1, most: EXPUNGED_AT_ONCE }),
    ground,
    reason: text,
  }),
};

const { record, orNull: maybe, list, word, either, json } = shapes;
const said = shapes.text;
const thePlan = said("The plan's id.");
const written = (description: string) =>
  record(description, { words: said("The words."), drafted: { type: "null" } satisfies ArgumentShape });
const PROPOSAL_SHAPE = record("One option for the plan, proposed to its members, who alone decide on it.", {
  plan: thePlan,
  states: record("What the option would state.", {
    summary: said("What the team could do, in one plain line."),
    detail: maybe(said("More of it, in plain words, or null.")),
    category: word("The kind of option.", CATEGORIES),
    serves: list("The matters of the plan that it serves, by their ids.", said("A matter's id."), { least: 1 }),
    to: maybe(
      either("Whom it would address; null for something the team does itself.", [
        record("An office.", { is: word("An office.", ["office"]), office: said("The office's id.") }),
        record("A reporter, by their role.", {
          is: word("The press.", ["press"]),
          role: said("Their role."),
          outlet: said("The outlet's id."),
          name: maybe(said("Their name, or null.")),
        }),
        record("Somebody in an organization or in another civic team, by their role.", {
          is: word("Which of the two.", ["organization", "civic_team"]),
          role: said("Their role."),
          of: said("The organization's or the team's id."),
        }),
        record("An audience, described.", {
          is: word("An audience.", ["audience"]),
          described: written("Who they are."),
        }),
        record("Nobody that can be told yet.", {
          is: word("Undetermined.", ["undetermined"]),
        }),
      ]),
    ),
    dates: list(
      "The dates it hangs on.",
      record("One date.", {
        says: said("What is due, in words."),
        basis: json(
          "Why it is due, never a day typed for a rule: a rule of the active profiles by its key with what it is counted from, a day that the body, a law, a report or a contract states with the passage that states it, the team's own window, or a lead before an event, of which a member says why it matters: give no reason with it.",
        ),
      }),
    ),
    tier: maybe(word("For a legal option, how much lasting harm a wrong filing could do; null for any other.", TIERS)),
    lobbies: maybe(
      record("That it asks a body to restore or enforce a requirement; null where it doesn't.", {
        restores: maybe(said("The id of the existing requirement, or null.")),
      }),
    ),
    takesUp: maybe(word("The standing offer that it takes up, or null.", OFFERS)),
  }),
  why: said("Why the team might do it, reasoned from what the record holds."),
  from: list(
    "What of the record it was reasoned from, by ids: a question, a determination, a norm, a consequence, or an earlier plan of the same project.",
    said("An id."),
  ),
});

export const askForOptions: typeof C.askForOptions = act("ask_for_options", PARSE.askForOptions, "reversible");
export const beforeReply: typeof C.beforeReply = look("before_reply", PARSE.beforeReply, {
  purpose:
    "Tells what recording a reply to an action would start: runs that look for options, for which plans, and what they would take.",
  args: record("Which action.", { action: said("The action's id.") }),
});
export const startedByReply: typeof C.startedByReply = look("started_by_reply", PARSE.startedByReply, {
  purpose: "Tells the member who recorded a reply what it started for each plan it bears on.",
  args: record("Which reply.", { entry: said("The id of the reply's entry in the correspondence.") }),
});
export const proposeOption: typeof C.proposeOption = must(
  declareOp<ArgsOf<typeof C.proposeOption>, "one", { readonly proposal: never } & JsonValue, never, "propose">({
    ...base,
    name: "propose_option",
    classes: BOTH,
    nature: "propose",
    parse: PARSE.proposeOption as never,
    model: {
      purpose:
        "Proposes one option for a plan, held apart until a member adopts it or sets it aside. Send the strongest first. It drafts no letter and takes no position on policy or on a vote.",
      args: proposedShape(PROPOSAL_SHAPE),
    },
  }),
  "the op propose_option",
) as unknown as typeof C.proposeOption;
export const optionProposals: typeof C.optionProposals = look("option_proposals", PARSE.optionProposals, {
  purpose: "Lists the options proposed for a plan, in the order they were sent, and what became of each.",
  args: record("Which proposals.", {
    plan: thePlan,
    run: maybe(said("The run whose proposals to list, or null for the latest run's and the members' own.")),
  }),
});
export const adoptOption: typeof C.adoptOption = act("adopt_option", PARSE.adoptOption, "reversible");
export const setOptionProposalAside: typeof C.setOptionProposalAside = act(
  "set_option_proposal_aside",
  PARSE.setOptionProposalAside,
  "terminal",
  { asksPassword: false },
);
export const legalBeside: typeof C.legalBeside = look("legal_beside", PARSE.legalBeside, {
  purpose:
    "Lists the venues and the legal organizations that the active profiles name, for a plan that has a legal option. They are facts and recommend nobody.",
  args: record("Which plan.", { plan: thePlan }),
});
export const planTimeline: typeof C.planTimeline = look("plan_timeline", PARSE.planTimeline, {
  purpose: "Reads a plan's one line of time: what was done under it, and what is still to come or waited for.",
  args: record("Which part of it.", {
    plan: thePlan,
    ahead: shapes.flag("Whether only what is still to come or waited for is wanted, the soonest first."),
    after: maybe(said("The position the page before answered as `next`, or null for the first page.")),
    limit: shapes.whole("How many to answer at most.", { least: 1, most: 200 }),
  }),
});
export const expungeOptionProposal: typeof C.expungeOptionProposal = act(
  "expunge_option_proposal",
  PARSE.expungeOptionProposal,
  "terminal",
  { asksPassword: true },
);

// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export const PLAN_WORK: typeof C.PLAN_WORK = must(
  declareWorkKind<
    { readonly plan: string; readonly reply: { readonly action: string; readonly entry: string } | null },
    OptionProposal
  >("plan_options", proposeOption as never, false),
  "the kind of work that looks for options",
);
