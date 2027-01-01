// The words of `slice/contradiction`'s codes.

import type * as Contradiction from "@civicsmith/slice-contradiction";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Contradiction.PairingKey
  | Contradiction.SideRole
  | At<Contradiction.Unstated, "undetermined">
  | At<Contradiction.JudgedNoConflict, "by">
  | At<Contradiction.Raised, "by">
  | At<Contradiction.Raised, "label">
  | Contradiction.CandidateState
  | Contradiction.Respect
  | At<Contradiction.Resolution, "kind">
  | At<Contradiction.Resolution, "error">
  | Contradiction.SideName
  | Contradiction.NormsReconciledBy
  | Contradiction.DismissedAs
  | Contradiction.NoneShown
  | At<Contradiction.UnseenConflict, "standing">
>;

export const contradiction = vocabulary<Met>()({
  opposite_roles: "One supports what the other cuts against.",
  same_subject: "Both are about the same thing.",
  same_passage: "Both rest on the same passage.",
  same_entity: "Both name the same person, body or thing.",
  same_question: "Both answer the same question.",
  same_payment: "Both are of money between the same two, of the same kind and at the same stage.",
  supports: "Supports",
  cuts_against: "Cuts against",
  not_stated: "not stated",
  several: "several are given",
  not_read: "not read",
  precision: "One is more exact than the other.",
  machine: "Machine work",
  world: "Two sources say what can't both be true.",
  record: "Your team's own record says two things.",
  undetermined: "Undetermined",
  member: "A member",
  open: "Open",
  explained: "A member said how they differ, and nothing shows it yet",
  taken_up: "Taken up as a question",
  resolved: "Settled",
  dismissed: "Dismissed",
  subject: "They are about different things.",
  time_or_occasion: "They are about different times or occasions.",
  scope: "One covers more than the other.",
  meaning: "They use a word in different senses.",
  observer_or_method: "They come from different observers, or were found in different ways.",
  standing: "Their sources say that one is more settled than the other, as a preliminary figure and a final one.",
  applicability: "They apply to different cases.",
  standard: "They measure by different standards.",
  evidence: "They rest on different evidence.",
  weighing: "They weigh the same evidence differently.",
  differ: "They differ, and both can be true.",
  two_opinions: "They are two opinions.",
  corrected: "One was wrong and has been corrected.",
  reversal: "One takes back the other.",
  obligation_against_act: "One says what had to be done, the other what was done.",
  conflict_of_norms: "Two rules contradict each other.",
  irreconcilable: "They can't be brought together.",
  misquoted: "It was misquoted.",
  misread: "It was misread.",
  a: "The first",
  b: "The second",
  higher: "The higher rule comes first.",
  later: "The later rule comes first.",
  specific: "The more specific rule comes first.",
  harmonized: "Read together, both can be kept.",
  same_fact: "They state one fact, one more exactly or in a later state, as a preliminary figure and a final one.",
  not_same_matter: "They are not about the same matter.",
  real_not_pursued: "It is real, and your team is not following it up.",
  none_judged: "Nothing has been compared here yet.",
  none_asked_for: "There is nothing of the kind you asked for.",
  stands: "It still stands.",
  side_found_wrong: "One side was found wrong.",
  ended: "It has ended.",
});

type Label = Codes<Contradiction.JudgmentLabel>;
const JUDGED = { contradiction: ["world", "record", "undetermined"] } as const satisfies Elsewhere<Label>;
/** What a judgment calls two sides: `precision` says more there than as a respect in which they differ. */
export const contradictionJudgmentLabel = vocabulary<Label, Record<never, never>, typeof JUDGED>()(
  {
    precision: "They state one fact, one more exactly or in a later state.",
    unrelated: "They are not about the same matter.",
  },
  JUDGED,
);

type Fact = Codes<At<Contradiction.RespectFact, "what">>;
/** What the record itself states of the two sides, each a name for what is compared, where a respect is a sentence that
 *  says how they differ. What it compares of two amounts is `substrate/money-sums`'. */
const COMPARED = {
  "money-sums": ["kind", "basis", "amount", "period", "currency", "rounding", "phase", "stage", "parties", "standing"],
} as const satisfies Elsewhere<Fact>;
export const contradictionRespectFactWhat = vocabulary<Fact, Record<never, never>, typeof COMPARED>()(
  {
    document_date: "The dates of the two documents",
    document_kind: "The kinds of the two documents",
    entities: "Whom or what the two name",
    project: "Which project says so",
  },
  COMPARED,
);

export const contradictionWeight = vocabulary<Codes<Contradiction.Weight>>()({
  lead: "Possible contradiction",
  duty: "Contradiction your team has to settle",
  plurality: "Two findings that may stand side by side",
});

export const contradictionSideMarkMark = vocabulary<
  Codes<At<Contradiction.SideMark, "mark">>,
  Record<never, never>,
  { contradiction: readonly ["explained"] }
>()(
  {
    lead: "Possible contradiction",
    in_tension: "Contradicts something else",
    held_irreconcilable: "Contradicts something else, and both stand",
    plurality: "Differs from another finding, and both may stand",
    stale: "What was said of this no longer fits it.",
    qualified: "Holds in part",
    unseen: "Contradicts something you can't see",
    found_wrong_unseen: "Found wrong, for a reason you can't see",
  },
  { contradiction: ["explained"] },
);

export const contradictionCandidateActDid = vocabulary<
  Codes<At<Contradiction.CandidateAct, "did">>,
  Record<never, never>,
  { contradiction: readonly ["dismissed"] }
>()(
  {
    expunged: "Words were removed for good.",
    reopened: "Reopened",
    raised: "Raised",
    taken_up: "Taken up as a question",
    said_to_conflict: "A member said that they contradict each other.",
    said_to_differ: "A member said how they differ.",
    one_said_wrong: "A member said that one is wrong.",
    no_difference_found: "A member found nothing that explains it.",
    resolved_by_question: "Settled by a question",
    recommendation_set_aside: "A recommendation was set aside.",
  },
  { contradiction: ["dismissed"] },
);
