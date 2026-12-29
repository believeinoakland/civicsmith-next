// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { Reason, UnderstandingPage, Wording } from "@civicsmith/slice-understanding";
import type {
  AspirationWordsKept,
  aspirationWords,
  closeGoal,
  declareGoal,
  departFromAspiration,
  judgeContact,
  linkObjective,
  readAspiration,
  readGoal,
  recordDeadEnd,
  retireAspiration,
  reviseAspiration,
  reviseGoal,
} from "../contract.ts";

type Asked<O> = O extends Op<infer In, infer _Out, infer _Code, infer _Kind> ? In : never;
type Answered<O> = O extends Op<infer _In, infer Out, infer _Code, infer _Kind> ? Out : never;
type Yes<T extends true> = T;
type Has<T, K extends PropertyKey> = K extends keyof T ? true : false;
type Takes<T, V> = [V] extends [T] ? true : false;
type Same<A, B> = [A, B] extends [B, A] ? true : false;

export type Kept = [
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  Yes<Takes<Answered<typeof aspirationWords>, UnderstandingPage<AspirationWordsKept>>>,
  Yes<Has<AspirationWordsKept["written"], "act">>,
  Yes<Has<Answered<typeof readGoal>, "goal">>,
  Yes<Has<Answered<typeof readAspiration>, "aspiration">>,
];

// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
export type Drafted = [
  Yes<Same<Asked<typeof reviseAspiration>["statement"], Wording>>,
  Yes<Same<Asked<typeof retireAspiration>["taught"], Wording>>,
  Yes<Same<Asked<typeof declareGoal>["statement" | "bounds"], Wording>>,
  Yes<Same<Asked<typeof reviseGoal>["statement" | "bounds"], Wording>>,
  Yes<Same<Asked<typeof recordDeadEnd>["note"], Wording>>,
];
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export type Reasons = [
  Yes<Same<Asked<typeof reviseAspiration | typeof departFromAspiration>["reason"], Reason>>,
  Yes<Same<Asked<typeof judgeContact>["why"], Reason | null>>,
  Yes<Same<Asked<typeof reviseGoal | typeof closeGoal>["reason"], Reason>>,
  Yes<Same<Asked<typeof linkObjective>["why"], Reason | null>>,
];
