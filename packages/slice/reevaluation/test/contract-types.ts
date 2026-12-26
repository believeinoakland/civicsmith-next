// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { UnderstandingPage, Wording } from "@civicsmith/slice-understanding";
import type {
  Cause,
  ReevaluationStart,
  ReevaluationWordsKept,
  recordReevaluation,
  reevaluations,
  reevaluationWords,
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
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  Yes<Takes<Refused<typeof reevaluations>, "project_absent">>,
];

export type Moves = [
  // canon:zj8j2j — The obligation is derived on read from facts about the target
  Yes<Takes<Cause["why"], "norm_superseded" | "obligation_revised" | "obligation_withdrawn" | "occurrence_moved">>,
  Yes<Has<Because<"rests_on_weaker">, "cited">>,
  Yes<Has<ReevaluationStart, "norms">>,
  // canon:3r4djs — How responses are found and placed after publication
  Yes<Has<Because<"contested">, "filing">>,
];

export type Kept = [
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  Yes<Takes<Answered<typeof reevaluationWords>, UnderstandingPage<ReevaluationWordsKept>>>,
  Yes<Has<ReevaluationWordsKept["written"], "act">>,
];

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Drafted = Yes<Same<Asked<typeof recordReevaluation>["note"], Wording>>;
