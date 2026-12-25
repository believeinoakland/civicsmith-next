// What goes through several states, each as one table; the contract's own tables, as data. Whoever asks what an act may
// do, how a version counts or what an act sets off asks here, and nothing else tests a state.
//
// Which one place answers each fact:
//   whom a question is limited to              the record's restriction (`limitedTo` of `state.ts`)
//   whether a call may see one                 the record (`viewOf` of `state.ts`)
//   which project it was asked in              the table `asked_in`
//   its asker; its words, state and support    its document (`document.ts`)
//   a version's name                           `version.name`; everything else holds its number
//   how a version counts                       `versionRole`, here
//   which leg this is                          `legKeyOf` of `targets.ts`
//   whether a call sees what a leg names       `targetsSeen` of `targets.ts`
//   how what a leg names stood                 the leg's row
//   whether it is a published finding's        `slice/publication`, against the editions kept at the last reopening
//   why, when and by whom it was set aside    its last line in the history (`asideOf` of `state.ts`)
//   whether it is flagged, and by what        the record; which edition moved, the table `edition_moved`
//   what an act did, and what was removed      `act`, and whether its `act_words` still stand
import type * as C from "../contract.ts";

type Did = C.HeldAct["did"] | "asked" | "surfaced" | "expunged";
type Told = C.QuestionChanged["what"];
const ANY: readonly C.QuestionState[] = ["surfaced", "open", "deferred", "dismissed", "concluded", "divided"];
const STANDING = ANY.filter((state) => state !== "divided");

/** What one act may do and sets off. */
export type ActRow = {
  /** The states it may be made in; in any other it is refused by that state's own code (`refusedAs`). */
  readonly from: readonly C.QuestionState[];
  /** The states it may leave the question in; `null` where it moves none. */
  readonly to: readonly C.QuestionState[] | null;
  /** Whoever makes it becomes the asker, where nobody has asked. */
  readonly asks: boolean;
  /** Every wait not ended ends. */
  readonly endsWaits: boolean;
  /** Which fields of `HeldNext` it may give. */
  readonly changes: readonly (keyof C.HeldNext)[];
  /** What is told: always, or where that part changed by it. */
  readonly tells: Readonly<Partial<Record<Told, "always" | "if_changed">>>;
  /** What flags each question that rests on this one: the act itself, or what is told; `own` where a conclusion of the
   *  question's own holds that back, since what rests on it then rests on that. */
  readonly flags: readonly { readonly on: "act" | Told; readonly unless: "own_conclusion" | null }[];
  /** On a finding of a published case: refused until it is reopened, or for good. Taking a leg out of its set of
   *  reasons is refused until then too, whichever act does it. */
  readonly published: "locked" | "never" | null;
};
const NOTHING: ActRow = {
  from: STANDING,
  to: null,
  asks: false,
  endsWaits: false,
  changes: [],
  tells: {},
  flags: [],
  published: null,
};
const flags = (...on: readonly ("act" | Told)[]): ActRow["flags"] => on.map((one) => ({ on: one, unless: null }));
const LEGS: ActRow = {
  ...NOTHING,
  changes: ["live", "structure", "withdrawn", "cleared"],
  tells: { basis: "if_changed" },
  flags: [{ on: "basis", unless: "own_conclusion" }],
};
/** An act on a leg that can be made in a version, which writes another version and leaves the live basis. */
const LEG_IN: ActRow = {
  ...LEGS,
  changes: [...LEGS.changes, "versions"],
  tells: { basis: "if_changed", version: "if_changed" },
};
const VERSION: ActRow = { ...NOTHING, changes: ["versions"], tells: { version: "always" } };

/** The table before `HeldNext`, with the states of the one at `QuestionState`. */
// canon:8tt2jx — An inquiry's states
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
// canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
export const ACTS: Readonly<Record<Did, ActRow>> = {
  asked: { ...NOTHING, from: [], to: ["open"], asks: true, tells: { state: "always" } },
  surfaced: { ...NOTHING, from: [], to: ["surfaced"], tells: { state: "always" } },
  taken_up: {
    ...NOTHING,
    from: ["surfaced", "deferred", "dismissed"],
    to: ["open"],
    asks: true,
    changes: ["words", "drafted", "state", "limitedTo"],
    tells: { state: "always", words: "if_changed", basis: "if_changed" },
    flags: flags("words", "basis"),
  },
  reworded: {
    ...NOTHING,
    from: ["surfaced", "open", "deferred", "dismissed"],
    changes: ["words", "drafted"],
    tells: { words: "always" },
    flags: flags("act"),
    published: "locked",
  },
  subjects_tied: { ...NOTHING, changes: ["about"], tells: { subjects: "always" }, flags: flags("act") },
  made_team_question: {
    ...NOTHING,
    from: ANY,
    changes: ["limitedTo"],
    tells: { basis: "if_changed" },
    flags: flags("basis"),
  },
  leg_cited: LEGS,
  leg_changed: LEGS,
  leg_withdrawn: LEGS,
  leg_restored: LEGS,
  leg_narrowed: LEG_IN,
  newer_copy_adopted: LEG_IN,
  hunch_cleared: LEGS,
  legs_grouped: { ...LEGS, published: "locked" },
  statement_applied: {
    ...LEGS,
    changes: [...LEGS.changes, "conclusion"],
    tells: { basis: "if_changed", conclusion: "if_changed" },
    flags: [...LEGS.flags, ...flags("conclusion")],
  },
  version_written: VERSION,
  suggestion_taken_up: VERSION,
  version_moved: VERSION,
  version_hidden: { ...VERSION, tells: {} },
  cited_copy_kept: NOTHING,
  suggestion_set_aside: NOTHING,
  concluded: {
    ...NOTHING,
    from: ["surfaced", "open"],
    to: ["concluded"],
    asks: true,
    endsWaits: true,
    changes: ["state", "conclusion"],
    tells: { state: "always", conclusion: "always", version: "if_changed", waits: "if_changed" },
    flags: flags("act"),
  },
  // From `open` only a finding of a published case that is locked.
  reopened: {
    ...NOTHING,
    to: ["open"],
    asks: true,
    changes: ["state", "conclusion"],
    tells: { state: "always", conclusion: "if_changed" },
    flags: flags("act"),
  },
  set_aside: {
    ...NOTHING,
    from: ["surfaced", "open", "deferred", "dismissed"],
    to: ["deferred", "dismissed"],
    endsWaits: true,
    changes: ["state"],
    tells: { state: "always", waits: "if_changed" },
    flags: flags("act"),
    published: "never",
  },
  divided: {
    ...NOTHING,
    from: ["surfaced", "open", "concluded"],
    to: ["divided"],
    asks: true,
    endsWaits: true,
    changes: ["state", "dividedInto", "conclusion"],
    tells: { state: "always", conclusion: "if_changed", waits: "if_changed" },
    flags: flags("act"),
    published: "locked",
  },
  handed_back: { ...NOTHING, from: ANY, changes: ["concludedBy"] },
  wait_set: { ...NOTHING, changes: ["waits"], tells: { waits: "always" } },
  wait_answered: { ...NOTHING, changes: ["waits"], tells: { waits: "always" } },
  // What an expunging tells is what it took: `version_expunged` for a version, else the part itself.
  expunged: {
    ...NOTHING,
    from: ANY,
    tells: { version_expunged: "if_changed", words: "if_changed", basis: "if_changed", waits: "if_changed" },
  },
};

const REFUSED_IN = {
  divided: "question_divided",
  deferred: "question_aside",
  dismissed: "question_aside",
  concluded: "conclusion_stands",
  open: "state_unchanged",
  surfaced: "state_unchanged",
} as const satisfies Record<C.QuestionState, C.WriteRefused>;
/** The code an act is refused with where its row doesn't have the question as it stands, or `null`: by its state, by
 *  whether it was asked, and as a finding of a published case. */
// canon:c9dcdt — State and its transitions are legal for the type
// canon:z7fmf4 — A published finding cannot be set down
export function refusedAs(
  did: C.HeldAct["did"],
  { state, askedBy, published }: Pick<C.HeldQuestion, "state" | "askedBy" | "published">,
  to: C.QuestionState,
): C.WriteRefused | null {
  const row = ACTS[did];
  if (!row.from.includes(state)) return REFUSED_IN[state];
  // Taking up is asking. One that was asked and then set aside is reopened.
  if (did === "taken_up" && askedBy !== null) return "question_aside";
  if (did === "reopened" && state === "open") return published === "locked" ? null : "nothing_to_reopen";
  if (row.to !== null && to === state) return "state_unchanged";
  if (row.published === "never" && published !== "never") return "published_finding";
  return row.published === "locked" && published === "locked" ? "in_published_case" : null;
}

type Edges = "none" | "severed" | "confirmed" | "gone";
/** The table at `VersionState`: what may come after each state, the status of its legs' edges, and how it counts. */
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
export const VERSIONS: Readonly<
  Record<
    C.VersionState | "expunged",
    {
      readonly to: readonly C.VersionState[];
      readonly edges: Edges;
      readonly counts: boolean;
      readonly stands: boolean;
    }
  >
> = {
  suggested: { to: ["accepted", "rejected"], edges: "none", counts: false, stands: false },
  considering: { to: ["accepted", "rejected"], edges: "severed", counts: true, stands: false },
  accepted: { to: ["considering", "rejected"], edges: "confirmed", counts: true, stands: true },
  rejected: { to: ["considering", "accepted"], edges: "severed", counts: false, stands: false },
  expunged: { to: [], edges: "gone", counts: false, stands: false },
};
export const versionRole: typeof C.versionRole = ({ state, hidden }) => {
  const { stands, counts } = VERSIONS[state];
  return { stands, counts, notices: counts && !hidden };
};
