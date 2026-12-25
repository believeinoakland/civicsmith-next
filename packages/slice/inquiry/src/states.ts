// What each act of this package asks of `writeHeld`, as one table. What may become of a question, and what an act then
// sets off, is that package's to say, by the tables at `QuestionState` and `HeldNext` of its contract; nothing here says
// it again.
import type { HeldAct, HeldNext, WriteRefused } from "@civicsmith/slice-question-keeping";

/** `did`: the act, as that package names it. `seen`: whether the member says how they saw the question, and is refused
 *  where it stands otherwise. `reason`: whether the act asks why, or takes it if given. `gives`: what it writes. `meets`:
 *  the refusals of the writing that a member can meet by it, beside `question_earlier` and `question_over`, which each
 *  can; any other is a defect here. */
type Asks = {
  readonly did: HeldAct["did"];
  readonly seen: boolean;
  readonly reason: "asked" | "offered" | null;
  readonly gives: readonly (keyof HeldNext)[];
  readonly meets: readonly WriteRefused[];
};

export const ACTS = {
  takeUpQuestion: {
    did: "taken_up",
    seen: false,
    reason: null,
    gives: ["words", "drafted"],
    meets: ["person_unacknowledged", "in_published_case"],
  },
  takeUpForTeam: {
    did: "taken_up",
    seen: true,
    reason: "asked",
    gives: ["words", "drafted", "limitedTo"],
    meets: ["person_unacknowledged", "in_published_case", "not_the_asker", "rests_on_limited"],
  },
  rewordQuestion: {
    did: "reworded",
    seen: true,
    reason: "asked",
    gives: ["words", "drafted"],
    meets: ["person_unacknowledged", "question_divided", "conclusion_stands", "in_published_case"],
  },
  tieSubjects: {
    did: "subjects_tied",
    seen: false,
    reason: "offered",
    gives: ["about"],
    meets: ["person_unacknowledged", "question_divided"],
  },
  makeTeamQuestion: {
    did: "made_team_question",
    seen: true,
    reason: "asked",
    gives: ["limitedTo"],
    meets: ["question_divided", "not_the_asker", "rests_on_limited"],
  },
  reopenQuestion: {
    did: "reopened",
    seen: true,
    reason: "asked",
    gives: [],
    meets: ["person_unacknowledged", "question_divided", "nothing_to_reopen"],
  },
  setQuestionAside: {
    did: "set_aside",
    seen: true,
    reason: "asked",
    gives: ["state"],
    meets: ["question_divided", "state_unchanged", "conclusion_stands", "rested_on", "published_finding"],
  },
  setWait: { did: "wait_set", seen: false, reason: null, gives: ["waits"], meets: ["question_divided"] },
  answerWait: { did: "wait_answered", seen: false, reason: null, gives: ["waits"], meets: [] },
  // The new day that an answer gives, written after the answer itself.
  waitAgain: { did: "wait_set", seen: false, reason: null, gives: ["waits"], meets: [] },
} as const satisfies Readonly<Record<string, Asks>>;
export type ActName = keyof typeof ACTS;
/** What a member can meet by an act, as the writing refuses it. */
export type Meets<N extends ActName> =
  (typeof ACTS)[N]["meets"][number] | Extract<WriteRefused, "question_earlier" | "question_over">;
export type Gives<N extends ActName> = Pick<HeldNext, (typeof ACTS)[N]["gives"][number]>;
