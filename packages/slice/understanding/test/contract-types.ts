// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type {
  adoptedInto,
  askOfNoticed,
  Cause,
  closeGoal,
  decideNoticed,
  declareGoal,
  departFromAspiration,
  Hypothesis,
  holdHypothesis,
  judgeContact,
  linkObjective,
  NoticedDecided,
  NoticedInstance,
  noticedDecisions,
  proposeHypothesis,
  readAspiration,
  readGoal,
  readHypothesisProposal,
  readNoticed,
  recordDeadEnd,
  recordReevaluation,
  reevaluations,
  retireAspiration,
  reviseAspiration,
  reviseGoal,
  reviseHypothesis,
  sayBearing,
  surfaceNoticed,
  takeUpHypothesis,
  takeUpHypothesisForTeam,
  UnderstandingPage,
  UnderstandingStart,
  Wording,
  WordsKept,
  withdrawHypothesis,
  wordsKept,
  writeNote,
} from "../contract.ts";

type Asked<O> = O extends Op<infer In, infer _Out, infer _Code, infer _Kind> ? In : never;
type Answered<O> = O extends Op<infer _In, infer Out, infer _Code, infer _Kind> ? Out : never;
type Refused<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
type Yes<T extends true> = T;
type No<T extends false> = T;
type Has<T, K extends PropertyKey> = K extends keyof T ? true : false;
type Takes<T, V> = [V] extends [T] ? true : false;
type Same<A, B> = [A, B] extends [B, A] ? true : false;
type Because<W extends Cause["why"]> = Extract<Cause, { readonly why: W }>;

export type Sight = [
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  No<Has<Because<"conflict_found_unseen">, "candidate">>,
  Yes<Has<Because<"conflict_found_unseen">, "project">>,
  No<Has<Because<"found_wrong_unseen">, "candidate">>,
  // canon:wtjztg — The evidence stays shared, with named exceptions
  Yes<Takes<Refused<typeof takeUpHypothesis>, "proposal_kept">>,
  Yes<Same<Asked<typeof takeUpHypothesisForTeam>["reason"], Wording>>,
  Yes<Has<Asked<typeof proposeHypothesis>["proposal"], "project">>,
  // canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
  Yes<Takes<Refused<typeof askOfNoticed>, "for_another_project">>,
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  Yes<Takes<Refused<typeof reevaluations>, "project_absent">>,
];

export type Moves = [
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  Yes<Takes<Cause["why"], "norm_superseded" | "obligation_revised" | "obligation_withdrawn" | "occurrence_moved">>,
  Yes<Has<Because<"rests_on_weaker">, "cited">>,
  Yes<Has<UnderstandingStart, "norms">>,
  // canon:3r4djs — How responses are found and placed after publication
  Yes<Has<Because<"contested">, "filing">>,
];

export type Kept = [
  // canon:bwp4zd — Setting a finding aside is recorded with its reason
  Yes<Same<NoticedDecided["now"], "noticed" | "no_longer" | "unread">>,
  Yes<Takes<Answered<typeof noticedDecisions>, UnderstandingPage<NoticedDecided>>>,
  Yes<
    Takes<
      Extract<Awaited<ReturnType<typeof adoptedInto>>, { readonly ok: true }>["value"],
      UnderstandingPage<NoticedDecided>
    >
  >,
  // canon:xh1y8s — Every contract item has a doc comment with its promise; its refusal codes are listed once, in its type
  Yes<
    Takes<
      Extract<Awaited<ReturnType<typeof adoptedInto>>, { readonly ok: false }>["code"],
      "position_malformed" | "project_absent"
    >
  >,
  Yes<Takes<Refused<typeof surfaceNoticed>, "outside_a_run">>,
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  Yes<Takes<Answered<typeof wordsKept>, UnderstandingPage<WordsKept>>>,
  Yes<Has<WordsKept["written"], "act">>,
  // canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
  Yes<Has<NonNullable<Hypothesis["fromSystem"]>, "proposal">>,
  Yes<Takes<Answered<typeof readHypothesisProposal>["proposed"], null>>,
  // canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
  Yes<Same<Answered<typeof readNoticed>["instances"], UnderstandingPage<NoticedInstance>>>,
  Yes<Has<Answered<typeof readGoal>, "goal">>,
  Yes<Has<Answered<typeof readAspiration>, "aspiration">>,
  // canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
  No<Has<Answered<typeof writeNote>, "first">>,
];

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Drafted = [
  Yes<Same<Asked<typeof holdHypothesis>["statement"], Wording>>,
  Yes<Same<Asked<typeof reviseHypothesis>["statement" | "reason"], Wording>>,
  Yes<Same<Asked<typeof withdrawHypothesis>["reason"], Wording>>,
  Yes<Same<Asked<typeof sayBearing>["why"], Wording | null>>,
  Yes<Same<Asked<typeof recordReevaluation>["note"], Wording>>,
  Yes<Same<Asked<typeof reviseAspiration>["statement" | "reason"], Wording>>,
  Yes<Same<Asked<typeof retireAspiration>["taught"], Wording>>,
  Yes<Same<Asked<typeof departFromAspiration>["reason"], Wording>>,
  Yes<Same<Asked<typeof judgeContact>["why"], Wording | null>>,
  Yes<Same<Asked<typeof declareGoal>["statement" | "bounds"], Wording>>,
  Yes<Same<Asked<typeof reviseGoal>["statement" | "bounds" | "reason"], Wording>>,
  Yes<Same<Asked<typeof linkObjective>["why"], Wording | null>>,
  Yes<Same<Asked<typeof closeGoal>["reason"], Wording>>,
  Yes<Same<Asked<typeof recordDeadEnd>["note"], Wording>>,
  Yes<Same<Asked<typeof decideNoticed>["reason"], Wording | null>>,
  Yes<Same<Asked<typeof askOfNoticed>["words"], Wording>>,
];

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
type Edit = Extract<Asked<typeof takeUpHypothesis>["taken"], { readonly content: unknown }>["content"];
export type Taken = [No<Has<Edit, "question">>, No<Has<Edit, "project">>, Yes<Has<Edit, "statement">>];
