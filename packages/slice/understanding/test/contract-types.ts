// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type {
  adoptedInto,
  askOfNoticed,
  decideNoticed,
  Hypothesis,
  HypothesisWordsKept,
  holdHypothesis,
  hypothesisWords,
  NoticedDecided,
  NoticedInstance,
  noticedDecisions,
  proposeHypothesis,
  Reason,
  readHypothesisProposal,
  readNoticed,
  reviseHypothesis,
  sayBearing,
  surfaceNoticed,
  takeUpHypothesis,
  takeUpHypothesisForTeam,
  UnderstandingPage,
  Wording,
  withdrawHypothesis,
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

export type Sight = [
  // canon:wtjztg — The evidence stays shared, with named exceptions
  Yes<Takes<Refused<typeof takeUpHypothesis>, "proposal_kept">>,
  Yes<Same<Asked<typeof takeUpHypothesisForTeam>["reason"], Reason>>,
  Yes<Has<Asked<typeof proposeHypothesis>["proposal"], "project">>,
  // canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
  Yes<Takes<Refused<typeof askOfNoticed>, "for_another_project">>,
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
  Yes<Takes<Answered<typeof hypothesisWords>, UnderstandingPage<HypothesisWordsKept>>>,
  Yes<Has<HypothesisWordsKept["written"], "act">>,
  // canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
  Yes<Has<NonNullable<Hypothesis["fromSystem"]>, "proposal">>,
  Yes<Takes<Answered<typeof readHypothesisProposal>["proposed"], null>>,
  // canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
  Yes<Same<Answered<typeof readNoticed>["instances"], UnderstandingPage<NoticedInstance>>>,
  // canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
  No<Has<Answered<typeof writeNote>, "first">>,
];

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Drafted = [
  Yes<Same<Asked<typeof holdHypothesis>["statement"], Wording>>,
  Yes<Same<Asked<typeof reviseHypothesis>["statement"], Wording>>,
  Yes<Same<Asked<typeof askOfNoticed>["words"], Wording>>,
];
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type Reasons = [
  Yes<Same<Asked<typeof reviseHypothesis>["reason"], Reason>>,
  Yes<Same<Asked<typeof withdrawHypothesis>["reason"], Reason>>,
  Yes<Same<Asked<typeof sayBearing>["why"], Reason | null>>,
  Yes<Same<Asked<typeof decideNoticed>["reason"], Reason | null>>,
];

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
type Edit = Extract<Asked<typeof takeUpHypothesis>["taken"], { readonly content: unknown }>["content"];
export type Taken = [No<Has<Edit, "question">>, No<Has<Edit, "project">>, Yes<Has<Edit, "statement">>];
