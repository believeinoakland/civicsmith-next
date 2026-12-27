// What the package declares: itself, and its ops with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type Rung,
  shapes,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  declareWorkKind,
  openProposalsShape,
  type Proposed,
  parseAcceptance,
  parseDraftMark,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  proposedShape,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import {
  accept,
  body,
  fields,
  ground,
  isObject,
  listOf,
  must,
  number,
  oneOf,
  orNull,
  parser,
  refuse,
  SCRIPT_LIMITS,
  text,
} from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-wizard-scripts");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
export const SCRIPT_ID: IdKind<"WIZ"> = must(declareIdKind("WIZ", "opaque", null, false), "the id kind of a script");

export const WIZARD_SCRIPTS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([SCRIPT_ID]),
  dependsOn: Object.freeze(["kernel-store", "kernel-ops", "kernel-notice", "kernel-work"].map(nameOf)),
}) as PackageDeclaration<MeaningScope>;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, string>;
const base = { owner: PACKAGE_NAME, classes: ["interface"], applies: "one" } as const;
const TARGET = "wizard_script";

const authored = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  weight: Weight,
  more: { readonly target: string | null; readonly dryRun: boolean; readonly asksPassword?: boolean },
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, "one", T, K, AuthoredNature>({
      ...base,
      ...more,
      name,
      nature: "authored",
      weight,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** An act of a member's own session, with its dry run. */
const act = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  rung: Rung,
  target: string | null = TARGET,
  effectOutside = false,
): Op<A, T, K, AuthoredNature> =>
  authored(name, parse, { rung, neverUndone: false, effectOutside }, { target, dryRun: true });
/** A read. One that admits the assistant says what it is for and what it takes, in words for a model. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model?: ModelUse,
): Op<A, T, K, LookNature> => {
  const parses = parse as unknown as (input: unknown) => Outcome<A, K>;
  const classes = model === undefined ? base.classes : (["interface", "assistant"] as const);
  const spec = { ...base, classes, name, target: null, dryRun: false, nature: "look", parse: parses, model } as const;
  return must(declareOp<A, "one", T, K, LookNature>(spec), `the op ${name}`);
};

const within = (least: number, value: number, most: number) => least <= value && value <= most;
const revision = parser<ArgsOf<typeof C.reviseScript>>({ script: text, version: number, body, mark: () => true });
type ProposeCode = typeof C.proposeScript extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type Taking = Acceptance<C.ScriptProposal>;
/** A proposal, or what a member writes in its place: of the form, whatever it holds. */
const proposal = fields({ script: orNull(text), body });
const proposed = (input: unknown): Outcome<Proposed<C.ScriptProposal>, "arguments_malformed"> => {
  const sent = parseProposed<C.ScriptProposal>(input);
  return sent.ok && !proposal(sent.value.proposal) ? refuse("arguments_malformed") : sent;
};
const acceptance = (input: unknown): Outcome<Taking, "arguments_malformed"> => {
  const sent = parseAcceptance<C.ScriptProposal>(input);
  return sent.ok && "content" in sent.value.taken && !proposal(sent.value.taken.content)
    ? refuse("arguments_malformed")
    : sent;
};
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. A recording's
 *  steps are let through as they came, for the act to say which of them carries more than it may. */
export const PARSE = {
  recordScript: parser<ArgsOf<typeof C.recordScript>>({ script: orNull(text), name: text, steps: listOf(isObject) }),
  reviseScript: (input: unknown): Outcome<ArgsOf<typeof C.reviseScript>, string> => {
    const args = revision(input);
    if (!args.ok) return args;
    const mark = parseDraftMark(args.value.mark);
    return mark.ok ? accept({ ...args.value, mark: mark.value }) : refuse(mark.code);
  },
  copyScript: parser<ArgsOf<typeof C.copyScript>>({
    from: (value) => fields({ script: text, version: number })(value) || fields({ wizard: text, body })(value),
    name: orNull(text),
  }),
  useScript: parser<ArgsOf<typeof C.useScript>>({ script: text, version: number }),
  retireScript: parser<ArgsOf<typeof C.retireScript>>({ script: text, reason: text }),
  listScripts: parser<ArgsOf<typeof C.listScripts>>({
    show: orNull(oneOf("in_use", "drafts", "awaiting", "retired")),
    after: orNull(text),
    limit: number,
  }),
  scriptsInUse: parser<ArgsOf<typeof C.scriptsInUse>>({ screen: orNull(text), after: orNull(text), limit: number }),
  readScript: parser<ArgsOf<typeof C.readScript>>({ script: text, version: orNull(number) }),
  scriptVersions: parser<ArgsOf<typeof C.scriptVersions>>({ script: text, after: orNull(number), limit: number }),
  scriptHistory: parser<ArgsOf<typeof C.scriptHistory>>({ script: text, after: orNull(number), limit: number }),
  shareScript: parser<ArgsOf<typeof C.shareScript>>({ script: text, version: number, reason: text }),
  takeInScript: parser<ArgsOf<typeof C.takeInScript>>({ file: text }),
  approveScript: parser<ArgsOf<typeof C.approveScript>>({ script: text }),
  finishWizard: parser<ArgsOf<typeof C.finishWizard>>({ wizard: text }),
  timesFinished: parser<ArgsOf<typeof C.timesFinished>>({
    wizards: (value) => listOf(text)(value) && within(1, (value as readonly unknown[]).length, 200),
  }),
  askForScript: parser<ArgsOf<typeof C.askForScript>>({
    wish: text,
    from: orNull(fields({ script: text, version: number })),
  }),
  proposeScript: proposed,
  openScriptProposals: parseOpenProposalsAsked,
  acceptScriptProposal: acceptance,
  setAsideScriptProposal: parseSettingAside,
  expungeScriptWords: parser<ArgsOf<typeof C.expungeScriptWords>>({
    item: (value) =>
      fields({ script: text, version: orNull(number) })(value) ||
      fields({ script: text, act: number })(value) ||
      fields({ proposal: text })(value),
    ground,
  }),
};

export const recordScript: typeof C.recordScript = act(
  "record_wizard_script",
  PARSE.recordScript,
  "reversible",
  // It may begin a script, and then there is nothing yet to act on.
  null,
);
export const reviseScript: typeof C.reviseScript = act("revise_wizard_script", PARSE.reviseScript, "reversible");
export const copyScript: typeof C.copyScript = act("copy_wizard_script", PARSE.copyScript, "reversible", null);
export const useScript: typeof C.useScript = act("use_wizard_script", PARSE.useScript, "reversible");
export const retireScript: typeof C.retireScript = act("retire_wizard_script", PARSE.retireScript, "reasoned");
export const SCRIPT_TARGET: typeof C.SCRIPT_TARGET = useScript.description.target as typeof C.SCRIPT_TARGET;

export const listScripts: typeof C.listScripts = look("list_wizard_scripts", PARSE.listScripts);
export const scriptsInUse: typeof C.scriptsInUse = look("wizard_scripts_in_use", PARSE.scriptsInUse);
export const readScript: typeof C.readScript = look("read_wizard_script", PARSE.readScript);
export const scriptVersions: typeof C.scriptVersions = look("wizard_script_versions", PARSE.scriptVersions);
export const scriptHistory: typeof C.scriptHistory = look("wizard_script_history", PARSE.scriptHistory);

export const shareScript: typeof C.shareScript = act(
  "share_wizard_script",
  PARSE.shareScript,
  "reasoned",
  TARGET,
  // The file is given on to another team, which keeps what it says whatever this team does afterwards.
  true,
);
export const takeInScript: typeof C.takeInScript = act("take_in_wizard_script", PARSE.takeInScript, "reversible", null);
export const approveScript: typeof C.approveScript = act("approve_wizard_script", PARSE.approveScript, "reversible");

export const finishWizard: typeof C.finishWizard = authored(
  "finish_wizard",
  PARSE.finishWizard,
  { rung: null, ground: "observation", neverUndone: false, effectOutside: false },
  { target: null, dryRun: false },
);
export const timesFinished: typeof C.timesFinished = look("wizard_times_finished", PARSE.timesFinished);

export const askForScript: typeof C.askForScript = act("ask_for_wizard_script", PARSE.askForScript, "reversible", null);
const said = shapes.text;
const step = shapes.record("One step.", {
  screen: said("The id of the screen the step is on."),
  act: shapes.orNull(said("The name of the act the step leads to there, or null where the member only looks.")),
  what: said("What the step is, in one line."),
  why: said("Why the step is needed, in one line. It never says what to conclude."),
  draft: shapes.orNull(
    said(
      "Words offered to the member as a labeled draft, for a field in which an act has them describe something, such as a note or a question; never a reason or a judgment. Else null.",
    ),
  ),
  trip: shapes.orNull(said("The id of a wizard the step may start as a side trip, or null.")),
});
export const proposeScript: typeof C.proposeScript = must(
  declareOp<Proposed<C.ScriptProposal>, "one", { proposal: WorkProposalId }, ProposeCode, ProposeNature>({
    ...base,
    classes: ["interface", "assistant"],
    name: "propose_wizard_script",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: proposed,
    model: {
      purpose:
        "Proposes a wizard script: steps on Civicsmith's own screens that walk a member through a journey. A member decides whether to keep it.",
      args: proposedShape(
        shapes.record("The script proposed.", {
          script: shapes.orNull(
            said("The id of the team's script this would be a new version of, or null for a new one."),
          ),
          body: shapes.record("What the script says.", {
            name: said("The script's name, in one line."),
            steps: shapes.list("The steps, in order.", step, { least: 1, most: SCRIPT_LIMITS.steps }),
          }),
        }),
      ),
    },
  }),
  "the op propose_wizard_script",
);
export const openScriptProposals: typeof C.openScriptProposals = look(
  "open_wizard_script_proposals",
  PARSE.openScriptProposals,
  { purpose: "Lists the proposed wizard scripts that no member has decided yet.", args: openProposalsShape },
);
export const acceptScriptProposal: typeof C.acceptScriptProposal = act(
  "accept_wizard_script_proposal",
  PARSE.acceptScriptProposal,
  "reversible",
  null,
);
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const setAsideScriptProposal: typeof C.setAsideScriptProposal = act(
  "set_aside_wizard_script_proposal",
  PARSE.setAsideScriptProposal,
  "reasoned",
  null,
);
export const SCRIPT_WORK: typeof C.SCRIPT_WORK = Object.freeze([
  must(
    declareWorkKind<C.ScriptAsked, C.ScriptProposal>("wizard_script", proposeScript, false),
    "the kind of work of a script",
  ),
] as const);

export const expungeScriptWords: typeof C.expungeScriptWords = authored(
  "expunge_wizard_script_words",
  PARSE.expungeScriptWords,
  { rung: "terminal", neverUndone: true, effectOutside: false },
  { target: null, dryRun: false, asksPassword: true },
);
