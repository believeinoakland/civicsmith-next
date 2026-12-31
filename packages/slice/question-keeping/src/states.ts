// What goes through several states, each as one table; the contract's own tables, as data. Whoever asks what an act may
// do, how a version counts or what an act sets off asks here, and nothing else tests a state.
//
// Which one place answers each fact:
//   whom a question is limited to              the record's restriction (`limitedTo` of `state.ts`)
//   whether a call may see one                 the record, and `raised.ts` (`viewOf` of `state.ts`)
//   which project it was asked in              the table `asked_in`; in a copy put back, `question.asked_apart` says
//                                              that there was one which nothing there names
//   its asker; its words, state and support    its document (`document.ts`); while the words are an AI's, `surfaced.words`
//   whether they are, and who is told them     `raised.ts`
//   a version's name                           `version.name`; everything else holds its number
//   how a version counts                       `versionRole`, here
//   which leg this is                          `legKeyOf` of `targets.ts`
//   whether a call sees what a leg names       `targetsSeen` of `targets.ts`
//   how what a leg names stood                 the leg's row
//   whether it is a published finding's        `slice/publication`, against the editions kept at the last reopening
//   why, when and by whom it was set aside    its last line in the history (`asideOf` of `state.ts`)
//   whether it is flagged, and by what        the record; which edition moved, the table `edition_moved`
//   what a state is                            `STATES`, here
//   what an act did, and what was removed      `act`, and whether its `act_words` still stand
//   what an act was on, and who is told of it  the table `act_on`, by `acts.ts`
import type * as C from "../contract.ts";

type Told = C.QuestionChanged["what"];
/** What a state is, beside where an act leads from it: `aside`, that why and by whom is kept; `retired`, that nothing
 *  newly cites it, and that it is entered only once nothing rests on it; `closed`, that no act writes its document
 *  again but an expunging, by which alone its words are taken away. */
// canon:1zq178 — A retired object is not citable by any path
// canon:y0j0xt — A division needs two children with a leg each, places every leg, and is final
export const STATES: Readonly<
  Record<C.QuestionState, { readonly aside: boolean; readonly retired: boolean; readonly closed: boolean }>
> = {
  surfaced: { aside: false, retired: false, closed: false },
  open: { aside: false, retired: false, closed: false },
  deferred: { aside: true, retired: false, closed: false },
  dismissed: { aside: true, retired: true, closed: false },
  concluded: { aside: false, retired: false, closed: false },
  divided: { aside: false, retired: true, closed: true },
};
const ANY = Object.keys(STATES) as readonly C.QuestionState[];
const STANDING = ANY.filter((state) => !STATES[state].closed);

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
  /** Whether its line in the history is about the legs or subjects it was on, and is told to whoever sees one of them;
   *  any other is about the question, and is told to whoever sees that. */
  readonly onThings: boolean;
  /** What is told: always, or where that part changed by it. */
  readonly tells: Readonly<Partial<Record<Told, "always" | "if_changed">>>;
  /** What flags each question that rests on this one: the act itself, or what is told; `own` where a conclusion of the
   *  question's own holds that back, since what rests on it then rests on that. */
  readonly flags: readonly { readonly on: "act" | Told; readonly unless: "own_conclusion" | null }[];
  /** On a finding of a published case: refused until it is reopened, or for good. Other words, and a leg taken out of its
   *  set of reasons, are refused until then too, whichever act brings them. */
  readonly published: "locked" | "never" | null;
};
const NOTHING: ActRow = {
  from: STANDING,
  to: null,
  asks: false,
  endsWaits: false,
  changes: [],
  onThings: false,
  tells: {},
  flags: [],
  published: null,
};
const flags = (...on: readonly ("act" | Told)[]): ActRow["flags"] => on.map((one) => ({ on: one, unless: null }));
const LEGS: ActRow = {
  ...NOTHING,
  changes: ["live", "structure", "withdrawn", "cleared"],
  onThings: true,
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
export const ACTS: Readonly<Record<C.HeldAct["did"], ActRow>> = {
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
  subjects_tied: {
    ...NOTHING,
    changes: ["about"],
    onThings: true,
    tells: { subjects: "always" },
    flags: flags("subjects"),
  },
  made_team_question: {
    ...NOTHING,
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
  // These two write nothing of the document, so a question that is closed takes them too.
  cited_copy_kept: { ...NOTHING, from: ANY },
  suggestion_set_aside: { ...NOTHING, from: ANY },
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
};
/** The same table's first row: how a question begins, by the act that makes it. */
export const BIRTHS: Readonly<
  Record<"asked" | "surfaced", Pick<ActRow, "asks" | "tells"> & { readonly to: C.QuestionState }>
> = {
  asked: { to: "open", asks: true, tells: { state: "always" } },
  surfaced: { to: "surfaced", asks: false, tells: { state: "always" } },
};
/** And its last: an expunging is made in any state and moves none, and what it tells is what it took. */
export const EXPUNGING: Pick<ActRow, "tells"> = {
  tells: { version_expunged: "if_changed", words: "if_changed", basis: "if_changed", waits: "if_changed" },
};
/** What a row tells, of what differs by the act. */
export const toldBy = ({ tells }: Pick<ActRow, "tells">, differs: Readonly<Partial<Record<Told, boolean>>>) =>
  (Object.keys(tells) as Told[]).filter((what) => tells[what] === "always" || differs[what] === true);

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

/** The table at `VersionState`: what may come after each state, the status of its legs' edges, and how it counts. It has
 *  no row for one expunged, which is no version any more: its number alone is kept (`tables.ts`). */
// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
export const VERSIONS = {
  suggested: { to: ["accepted", "rejected"], edges: null, counts: false },
  considering: { to: ["accepted", "rejected"], edges: "severed", counts: true },
  accepted: { to: ["considering", "rejected"], edges: "confirmed", counts: true },
  rejected: { to: ["considering", "accepted"], edges: "severed", counts: false },
} as const satisfies Record<
  C.VersionState,
  { readonly to: readonly C.VersionState[]; readonly edges: "severed" | "confirmed" | null; readonly counts: boolean }
>;
export const versionRole: typeof C.versionRole = ({ state, hidden }) => {
  const { edges, counts } = VERSIONS[state];
  return { stands: edges === "confirmed", counts, notices: counts && !hidden };
};
/** Where a version that a member writes begins; a suggestion taken up goes on from its own row. */
export const WRITTEN_AT: C.VersionState = "considering";
/** Whether a version may go from one state to another. */
export const versionGoes = (from: C.VersionState, to: C.VersionState): boolean =>
  (VERSIONS[from].to as readonly C.VersionState[]).includes(to);
