// What operations declares: its package, its kind of work, and its ops with the parsers their arguments enter by from
// outside. A parser checks each argument's type and answers it with its own fields alone; what each says is judged by
// the op.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  declareOp,
  type Ground,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type Rung,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  type ProposalHeld,
  type Proposed,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { ARCHIVE_SAVES, isObject, PAGES_AS } from "./fields.ts";
import { NAMED_REQUEST_ID, SWEEP_ID, WATCH_ID } from "./ids.ts";
import { MODEL_USES } from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import {
  expungeGround,
  frequencyReason,
  keysAre,
  standingProposal,
  standingWordsItem,
  standingWork,
} from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { FREQUENCIES } from "./values.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const OPERATIONS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([WATCH_ID, NAMED_REQUEST_ID, SWEEP_ID]),
  dependsOn: Object.freeze(
    [
      "intake-acquisition",
      "intake-capture",
      "intake-fetch",
      "intake-file-safety",
      "intake-gathering",
      "intake-interpretation",
      "intake-review",
      "intake-text",
      "intake-withholding",
      "kernel-authority",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-looks",
    ].map((name) => named(`@civicsmith/${name}`)),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

type Args<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parsed<A> = Outcome<A, "arguments_malformed">;

/** A reader of one argument: its value, or `undefined` for one that is not of its type. */
type Field<T> = (value: unknown) => T | undefined;

const text: Field<string> = (value) => (typeof value === "string" ? value : undefined);
const number: Field<number> = (value) => (typeof value === "number" && Number.isFinite(value) ? value : undefined);
const orNull =
  <T>(field: Field<T>): Field<T | null> =>
  (value) =>
    value === null ? null : field(value);
const oneOf =
  <T extends string>(words: readonly T[]): Field<T> =>
  (value) =>
    words.find((word) => word === value);
/** An object whose own fields are judged by the op, which says what is wrong with each. */
const loose =
  <T extends object>(): Field<T> =>
  (value) =>
    isObject(value) ? (value as T) : undefined;

/** A parser for arguments of the given fields: an object holding each of them, of its type, and nothing else. */
function parser<A extends object>(fields: { readonly [K in keyof A]-?: Field<A[K]> }): (input: unknown) => Parsed<A> {
  return (input) => {
    if (!isObject(input) || !keysAre(input, Object.keys(fields))) return refuse("arguments_malformed");
    const out: { [key: string]: unknown } = {};
    for (const [key, field] of Object.entries<Field<unknown>>(fields)) {
      const value = field(input[key]);
      if (value === undefined) return refuse("arguments_malformed");
      out[key] = value;
    }
    return accept(out as A);
  };
}

const page = oneOf<C.Watch["page"]>(PAGES_AS as C.Watch["page"][]);
const archiveSave = oneOf<C.Watch["archiveSave"]>(ARCHIVE_SAVES as C.Watch["archiveSave"][]);
const paged = { after: orNull(text), limit: number };

function parseCheck(input: unknown): Parsed<Args<typeof C.checkStanding>> {
  if (!isObject(input) || !keysAre(input, ["of", "fields"])) return refuse("arguments_malformed");
  const { of, fields } = input;
  return of === "request" || of === "sweep" ? accept({ of, fields }) : refuse("arguments_malformed");
}

function parseStandingProposal(input: unknown): Parsed<Proposed<C.StandingProposal>> {
  const sent = parseProposed<C.StandingProposal>(input);
  if (!sent.ok) return sent;
  const proposal = standingProposal(sent.value.proposal);
  return proposal === null ? refuse("arguments_malformed") : accept({ request: sent.value.request, proposal });
}

// ---- ops ----

/** The kind of object an act on a watch, a request or a sweep names. */
export const TARGET = "standing_act";

type Weighed = { readonly rung: Rung } | { readonly rung: null; readonly ground: Ground };
const rung = (of: Rung): Weighed => ({ rung: of });

/** Declares an act of a member's in their own session. `reaches` says that its effect cannot be taken back outside; the
 *  terminal one, an expunging, can never be undone. */
function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  weight: Weighed,
  parse: (input: unknown) => Outcome<A, Codes>,
  more: { readonly on?: typeof TARGET; readonly reaches?: true; readonly asksPassword?: boolean } = {},
): Op<A, T, Codes, AuthoredNature> {
  return must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      owner: PACKAGE_NAME,
      name,
      classes: ["interface"],
      applies: "one",
      target: more.on ?? null,
      dryRun: false,
      nature: "authored",
      weight: { ...weight, neverUndone: weight.rung === "terminal", effectOutside: more.reaches === true },
      asksPassword: more.asksPassword,
      parse,
    }),
    `the op ${name}`,
  );
}

/** Declares a look, a member's and the assistant's. */
function look<A, T extends JsonValue, Codes extends string>(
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

const ON = { on: TARGET } as const;

// ---- looks ----

export const looksFor: typeof C.looksFor = look("looks_for", parser<Args<typeof C.looksFor>>({ act: text, ...paged }));

// canon:5x3e2t — Check a source now
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const checkNow: typeof C.checkNow = authored(
  "check_now",
  { rung: null, ground: "observation" },
  parser<Args<typeof C.checkNow>>({ act: text }),
  { ...ON, reaches: true },
);

export const takeVersion: typeof C.takeVersion = authored(
  "take_version",
  rung("reversible"),
  parser<Args<typeof C.takeVersion>>({ act: text, document: text }),
  ON,
);

// ---- watches ----

export const watchDocument: typeof C.watchDocument = authored(
  "watch_document",
  rung("reversible"),
  parser<Args<typeof C.watchDocument>>({
    document: text,
    project: orNull(text),
    page,
    archiveSave,
    until: orNull(text),
  }),
);

export const changeWatch: typeof C.changeWatch = authored(
  "change_watch",
  rung("reversible"),
  parser<Args<typeof C.changeWatch>>({ watch: text, version: text, page, archiveSave }),
  ON,
);

export const setWatchEnd: typeof C.setWatchEnd = authored(
  "set_watch_end",
  rung("reversible"),
  parser<Args<typeof C.setWatchEnd>>({ watch: text, until: orNull(text) }),
  ON,
);

// canon:fbs21p — An address's own frequency is set only by an owner of a project holding a monitored document there, with a reason
export const setFrequency: typeof C.setFrequency = authored(
  "set_frequency",
  rung("reasoned"),
  parser<Args<typeof C.setFrequency>>({
    watch: text,
    frequency: orNull(oneOf(FREQUENCIES)),
    why: (value) => frequencyReason(value) ?? undefined,
  }),
  ON,
);

export const watches: typeof C.watches = look(
  "watches",
  parser<Args<typeof C.watches>>({
    which: oneOf(["all", "running", "due", "not_running", "flagged"]),
    project: orNull(text),
    address: orNull(text),
    document: orNull(text),
    ...paged,
  }),
);

export const checkStanding: typeof C.checkStanding = look("check_standing", parseCheck);

// ---- named requests ----

export const plantRequest: typeof C.plantRequest = authored(
  "plant_request",
  rung("reversible"),
  parser<Args<typeof C.plantRequest>>({ fields: loose(), project: orNull(text) }),
);

export const changeRequest: typeof C.changeRequest = authored(
  "change_request",
  rung("reversible"),
  parser<Args<typeof C.changeRequest>>({ request: text, version: text, fields: loose() }),
  ON,
);

export const resumeRequest: typeof C.resumeRequest = authored(
  "resume_request",
  rung("reversible"),
  parser<Args<typeof C.resumeRequest>>({ request: text }),
  ON,
);

export const namedRequests: typeof C.namedRequests = look(
  "named_requests",
  parser<Args<typeof C.namedRequests>>({
    which: oneOf(["all", "running", "due", "not_running", "not_held"]),
    project: orNull(text),
    ...paged,
  }),
);

// ---- sweeps ----

export const draftSweep: typeof C.draftSweep = authored(
  "draft_sweep",
  rung("reversible"),
  parser<Args<typeof C.draftSweep>>({ fields: loose(), project: text }),
);

export const changeSweep: typeof C.changeSweep = authored(
  "change_sweep",
  rung("reversible"),
  parser<Args<typeof C.changeSweep>>({ sweep: text, version: text, fields: loose() }),
  ON,
);

// A sweep goes out of force by `stopAct`; what it fetched meanwhile was fetched.
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
export const ratifySweep: typeof C.ratifySweep = authored(
  "ratify_sweep",
  rung("reversible"),
  parser<Args<typeof C.ratifySweep>>({ sweep: text, version: text }),
  { ...ON, reaches: true },
);

export const sweeps: typeof C.sweeps = look(
  "sweeps",
  parser<Args<typeof C.sweeps>>({
    which: oneOf(["all", "in_force", "not_in_force", "due", "conditions"]),
    project: orNull(text),
    ...paged,
  }),
);

export const sweepRuns: typeof C.sweepRuns = look(
  "sweep_runs",
  parser<Args<typeof C.sweepRuns>>({ sweep: text, ...paged }),
);

export const sweepPassedOver: typeof C.sweepPassedOver = look(
  "sweep_passed_over",
  parser<Args<typeof C.sweepPassedOver>>({ sweep: text, run: number, ...paged }),
);

// ---- any act ----

export const stopAct: typeof C.stopAct = authored(
  "stop_act",
  rung("reversible"),
  parser<Args<typeof C.stopAct>>({ act: text, reason: orNull(text) }),
  ON,
);

export const takeOverAct: typeof C.takeOverAct = authored(
  "take_over_act",
  rung("reversible"),
  parser<Args<typeof C.takeOverAct>>({ act: text }),
  ON,
);

export const actHistory: typeof C.actHistory = look(
  "act_history",
  parser<Args<typeof C.actHistory>>({ act: text, ...paged }),
);

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const expungeStandingWords: typeof C.expungeStandingWords = authored(
  "expunge_standing_words",
  rung("terminal"),
  parser<Args<typeof C.expungeStandingWords>>({
    item: (value) => standingWordsItem(value) ?? undefined,
    ground: (value) => expungeGround(value) ?? undefined,
  }),
  { asksPassword: true },
);

// ---- the pause, and what is due ----

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const pauseFetching: typeof C.pauseFetching = authored(
  "pause_fetching",
  rung("reasoned"),
  parser<Args<typeof C.pauseFetching>>({ reason: orNull(text) }),
);

// The pause is put back by `pauseFetching`.
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
export const resumeFetching: typeof C.resumeFetching = authored(
  "resume_fetching",
  rung("reversible"),
  parser<Args<typeof C.resumeFetching>>({}),
);

export const fetchingPauses: typeof C.fetchingPauses = look(
  "fetching_pauses",
  parser<Args<typeof C.fetchingPauses>>(paged),
);

export const dueSlate: typeof C.dueSlate = look("due_slate", parser<Args<typeof C.dueSlate>>(paged));

// ---- proposals ----

export const askForStanding: typeof C.askForStanding = authored(
  "ask_for_standing",
  rung("reversible"),
  (input): Parsed<C.StandingWork> => {
    const work = standingWork(input);
    return work === null ? refuse("arguments_malformed") : accept(work);
  },
);

export const proposeStanding: typeof C.proposeStanding = must(
  declareOp<Args<typeof C.proposeStanding>, "one", ProposalHeld, ProposeCode, ProposeNature>({
    owner: PACKAGE_NAME,
    name: "propose_standing",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseStandingProposal,
    model: MODEL_USES.propose_standing,
  }),
  "the op propose_standing",
);
type ProposeCode = typeof C.proposeStanding extends Op<infer _A, infer _T, infer Codes, infer _N> ? Codes : never;

export const openStandingProposals: typeof C.openStandingProposals = look(
  "open_standing_proposals",
  parseOpenProposalsAsked,
);

export const acceptStanding: typeof C.acceptStanding = authored(
  "accept_standing",
  rung("reversible"),
  parseAcceptance<C.StandingProposal>,
);

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const declineStanding: typeof C.declineStanding = authored(
  "decline_standing",
  rung("reasoned"),
  parseSettingAside,
);

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const STANDING_WORK: WorkKind<C.StandingWork, C.StandingProposal> = must(
  declareWorkKind<C.StandingWork, C.StandingProposal>("standing_intent", proposeStanding, false),
  "the kind of work",
);

// ---- sources nobody watches ----

export const proposedWatches: typeof C.proposedWatches = look(
  "proposed_watches",
  parser<Args<typeof C.proposedWatches>>({ project: orNull(text), ...paged }),
);

export const declineWatch: typeof C.declineWatch = authored(
  "decline_watch",
  rung("reasoned"),
  parser<Args<typeof C.declineWatch>>({ document: text, project: text, reason: text }),
);
