// What following declares: its package, its kind of work, and its ops with the parsers their arguments enter by from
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
import { FOLLOW_ID, POLICY_WATCH_ID } from "./ids.ts";
import { MODEL_USES } from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import * as shape from "./shapes.ts";
import { TABLES } from "./tables.ts";
import { isObject } from "./values.ts";

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const FOLLOWING_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([FOLLOW_ID, POLICY_WATCH_ID]),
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
      "slice-operations",
      "slice-standing-acts",
      "substrate-calendar",
      "substrate-entities",
      "substrate-norms",
      "substrate-obligations",
      "substrate-organisations",
      "substrate-time",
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
const flag: Field<boolean> = (value) => (typeof value === "boolean" ? value : undefined);
const texts: Field<readonly string[]> = (value) =>
  Array.isArray(value) && value.every((one) => typeof one === "string") ? value : undefined;
const orNull =
  <T>(field: Field<T>): Field<T | null> =>
  (value) =>
    value === null ? null : field(value);
const oneOf =
  <T extends string>(...words: readonly T[]): Field<T> =>
  (value) =>
    words.find((word) => word === value);
/** A field whose value another reader checks, `null` standing for one that is not of its type. */
const read =
  <T>(reader: (value: unknown) => T | null): Field<T> =>
  (value) =>
    reader(value) ?? undefined;

/** A parser for arguments of the given fields: an object holding each of them, of its type, and nothing else. */
function parser<A extends object>(fields: { readonly [K in keyof A]-?: Field<A[K]> }): (input: unknown) => Parsed<A> {
  return (input) => {
    if (!isObject(input) || !shape.keysAre(input, Object.keys(fields))) return refuse("arguments_malformed");
    const out: { [key: string]: unknown } = {};
    for (const [key, field] of Object.entries<Field<unknown>>(fields)) {
      const value = field(input[key]);
      if (value === undefined) return refuse("arguments_malformed");
      out[key] = value;
    }
    return accept(out as A);
  };
}

const paged = { after: orNull(text), limit: number };
const which = oneOf<Args<typeof C.follows>["which"]>("all", "running", "due", "not_running", "changed");
const item = read(shape.markedItem);

function parseFollowProposal(input: unknown): Parsed<Proposed<C.FollowProposal>> {
  const sent = parseProposed<C.FollowProposal>(input);
  if (!sent.ok) return sent;
  const proposal = shape.followProposal(sent.value.proposal);
  return proposal === null ? refuse("arguments_malformed") : accept({ request: sent.value.request, proposal });
}

// ---- ops ----

/** The kind of object an act on a follow or a policy's watch names. */
export const TARGET = "followed";
/** The kind of object an act on a link of a watch to a plan names. */
export const LINK_TARGET = "watch_link";

type Weighed = { readonly rung: Rung } | { readonly rung: null; readonly ground: Ground };
const rung = (of: Rung): Weighed => ({ rung: of });

/** Declares an act of a member's in their own session. `reaches` says that its effect cannot be taken back outside; the
 *  terminal one, an expunging, can never be undone. */
function authored<A, T extends JsonValue, Codes extends string>(
  name: string,
  weight: Weighed,
  parse: (input: unknown) => Outcome<A, Codes>,
  more: {
    readonly on?: typeof TARGET | typeof LINK_TARGET;
    readonly reaches?: true;
    readonly asksPassword?: boolean;
  } = {},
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
const ON_LINK = { on: LINK_TARGET } as const;

// ---- follows ----

const subject = read(shape.followSubject);
const settings = read(shape.followSettings);

export const followSubject: typeof C.followSubject = authored(
  "follow_subject",
  rung("reversible"),
  parser<Args<typeof C.followSubject>>({ subject, settings, project: orNull(text), until: orNull(text) }),
);

export const changeFollow: typeof C.changeFollow = authored(
  "change_follow",
  rung("reversible"),
  parser<Args<typeof C.changeFollow>>({ follow: text, version: text, subject, settings }),
  ON,
);

export const setFollowEnd: typeof C.setFollowEnd = authored(
  "set_follow_end",
  rung("reversible"),
  parser<Args<typeof C.setFollowEnd>>({ follow: text, until: orNull(text) }),
  ON,
);

export const stopFollow: typeof C.stopFollow = authored(
  "stop_follow",
  rung("reversible"),
  parser<Args<typeof C.stopFollow>>({ follow: text, reason: orNull(text) }),
  ON,
);

export const takeOverFollow: typeof C.takeOverFollow = authored(
  "take_over_follow",
  rung("reversible"),
  parser<Args<typeof C.takeOverFollow>>({ followed: text }),
  ON,
);

export const follows: typeof C.follows = look(
  "follows",
  parser<Args<typeof C.follows>>({
    which,
    of: orNull(oneOf<C.FollowSubject["of"]>("body", "register", "register_query", "dataset", "policy_portal")),
    project: orNull(text),
    about: orNull(text),
    ...paged,
  }),
);

export const followHistory: typeof C.followHistory = look(
  "follow_history",
  parser<Args<typeof C.followHistory>>({ followed: text, ...paged }),
);

// ---- words that may not be held ----

export const expungeFollowWords: typeof C.expungeFollowWords = authored(
  "expunge_follow_words",
  rung("terminal"),
  parser<Args<typeof C.expungeFollowWords>>({ item: read(shape.followWords), ground: read(shape.expungeGround) }),
  { asksPassword: true },
);

// ---- readings ----

export const followReadings: typeof C.followReadings = look(
  "follow_readings",
  parser<Args<typeof C.followReadings>>({ followed: text, ...paged }),
);

export const followLooks: typeof C.followLooks = look(
  "follow_looks",
  parser<Args<typeof C.followLooks>>({ followed: text, reading: orNull(text), ...paged }),
);

// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const readFollowNow: typeof C.readFollowNow = authored(
  "read_follow_now",
  { rung: null, ground: "observation" },
  parser<Args<typeof C.readFollowNow>>({ followed: text }),
  { ...ON, reaches: true },
);

// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const giveReading: typeof C.giveReading = authored(
  "give_reading",
  { rung: null, ground: "observation" },
  parser<Args<typeof C.giveReading>>({ followed: text, document: text, taken: orNull(text) }),
  ON,
);

export const compareVersions: typeof C.compareVersions = look(
  "compare_versions",
  parser<Args<typeof C.compareVersions>>({
    follow: text,
    before: text,
    after: text,
    position: orNull(text),
    limit: number,
  }),
);

export const rowsLeftOut: typeof C.rowsLeftOut = look(
  "rows_left_out",
  parser<Args<typeof C.rowsLeftOut>>({ follow: text, ...paged }),
);

export const portalEntries: typeof C.portalEntries = look(
  "portal_entries",
  parser<Args<typeof C.portalEntries>>({
    follow: text,
    which: oneOf<Args<typeof C.portalEntries>["which"]>("listed", "not_held", "gone"),
    ...paged,
  }),
);

// ---- the policies the team holds ----

export const policyWatches: typeof C.policyWatches = look(
  "policy_watches",
  parser<Args<typeof C.policyWatches>>({ which, policy: orNull(text), ...paged }),
);

export const policyVersions: typeof C.policyVersions = look(
  "policy_versions",
  parser<Args<typeof C.policyVersions>>({ policy: text, ...paged }),
);

// ---- documents watched for a body's meetings ----

export const nameMeetings: typeof C.nameMeetings = authored(
  "name_meetings",
  rung("reversible"),
  parser<Args<typeof C.nameMeetings>>({ document: text, meetings: orNull(read(shape.meetingsOf)) }),
);

export const meetingsNamed: typeof C.meetingsNamed = look(
  "meetings_named",
  parser<Args<typeof C.meetingsNamed>>({ document: text }),
);

// ---- a watch, and the plan that set it running ----

export const linkWatch: typeof C.linkWatch = authored(
  "link_watch",
  rung("reversible"),
  parser<Args<typeof C.linkWatch>>({ plan: text, matters: orNull(texts), watch: read(shape.watchRef) }),
);

export const unlinkWatch: typeof C.unlinkWatch = authored(
  "unlink_watch",
  rung("reversible"),
  parser<Args<typeof C.unlinkWatch>>({ link: text }),
  ON_LINK,
);

export const planWatches: typeof C.planWatches = look(
  "plan_watches",
  parser<Args<typeof C.planWatches>>({ plan: text, ...paged }),
);

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const answerWatchQuestion: typeof C.answerWatchQuestion = authored(
  "answer_watch_question",
  rung("reasoned"),
  parser<Args<typeof C.answerWatchQuestion>>({ link: text, answer: read(shape.watchAnswer) }),
  ON_LINK,
);

// ---- marks and flags ----

// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export const markWatched: typeof C.markWatched = authored(
  "mark_watched",
  { rung: null, ground: "own_settings" },
  parser<Args<typeof C.markWatched>>({ item, on: flag }),
);

/** A member's own look, which no assistant may make. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export const watchMarks: typeof C.watchMarks = must(
  declareOp<Args<typeof C.watchMarks>, "one", Answered<typeof C.watchMarks>, Refusals<typeof C.watchMarks>, LookNature>(
    {
      owner: PACKAGE_NAME,
      name: "watch_marks",
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      nature: "look",
      parse: parser<Args<typeof C.watchMarks>>(paged),
    },
  ),
  "the op watch_marks",
);
type Answered<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Refusals<O> = O extends Op<infer _A, infer _T, infer Codes, infer _N> ? Codes : never;

export const flagSecondLook: typeof C.flagSecondLook = authored(
  "flag_second_look",
  rung("reversible"),
  parser<Args<typeof C.flagSecondLook>>({ item, note: text }),
);

export const clearSecondLook: typeof C.clearSecondLook = authored(
  "clear_second_look",
  rung("reversible"),
  parser<Args<typeof C.clearSecondLook>>({ item }),
);

export const secondLooks: typeof C.secondLooks = look(
  "second_looks",
  parser<Args<typeof C.secondLooks>>({ item: orNull(item), open: flag, ...paged }),
);

// ---- proposals ----

export const askForFollow: typeof C.askForFollow = authored(
  "ask_for_follow",
  rung("reversible"),
  (input): Parsed<C.FollowWork> => {
    const work = shape.followWork(input);
    return work === null ? refuse("arguments_malformed") : accept(work);
  },
);

export const proposeFollow: typeof C.proposeFollow = must(
  declareOp<Args<typeof C.proposeFollow>, "one", ProposalHeld, Refusals<typeof C.proposeFollow>, ProposeNature>({
    owner: PACKAGE_NAME,
    name: "propose_follow",
    classes: ["interface", "assistant"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    parse: parseFollowProposal,
    model: MODEL_USES.propose_follow,
  }),
  "the op propose_follow",
);

export const openFollowProposals: typeof C.openFollowProposals = look("open_follow_proposals", parseOpenProposalsAsked);

export const acceptFollow: typeof C.acceptFollow = authored(
  "accept_follow",
  rung("reversible"),
  parseAcceptance<C.FollowProposal>,
);

// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
export const declineFollow: typeof C.declineFollow = authored("decline_follow", rung("reasoned"), parseSettingAside);

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export const FOLLOW_WORK: WorkKind<C.FollowWork, C.FollowProposal> = must(
  declareWorkKind<C.FollowWork, C.FollowProposal>("follow", proposeFollow, false),
  "the kind of work",
);
