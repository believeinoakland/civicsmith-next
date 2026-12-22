// What the contract's types must refuse, and the shape of the slot this package fills. The compiler is the test: a line
// below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { registerStandingQuestions } from "@civicsmith/slice-following";
import type {
  askStanding,
  clearStanding,
  NewThing,
  StandingAsk,
  StandingNews,
  StandingReader,
  StandingShown,
  StandingState,
  standingWatches,
} from "../contract.ts";

type Yes<T extends true> = T;
type No<T extends false> = T;
type Takes<T, V> = [V] extends [T] ? true : false;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Slot<F, At extends number> = F extends (...args: infer A) => unknown ? A[At] : never;
type Contract = typeof import("../contract.ts");
type KeysOfEach<U> = U extends unknown ? keyof U : never;
type Codes<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
type Taken<O> = O extends Op<infer In, infer _Out, infer _Code, infer _Kind> ? In : never;
type OpNames = {
  [N in keyof Contract]: Contract[N] extends Op<infer _In, infer _Out, infer _Code, infer _Kind> ? N : never;
}[keyof Contract];

/** The reader fits the slot it is for, as the composition root will pass it. */
export type Slots = [Yes<Takes<Slot<typeof registerStandingQuestions, 1>, ReturnType<typeof standingWatches>>>];

export type Fences = [
  // canon:yzad1w — The member stops it at any time
  Yes<Same<{ [N in OpNames]: Extract<Codes<Contract[N]>, "not_a_session"> }[OpNames], "not_a_session">>,
  // canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
  Yes<Same<Taken<typeof askStanding>["until"], string>>,
  // canon:84jpq6 — Asking a standing question
  Yes<null extends Extract<StandingState, { readonly state: "running" }>["next"] ? true : false>,
  // canon:388sqf — A run's context kind must match the item it names
  Yes<Takes<Codes<typeof askStanding>, "context_absent" | "not_joined_participant">>,
  Yes<Takes<Codes<typeof clearStanding>, "context_absent">>,
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  Yes<ReturnType<StandingReader["end"]> extends Promise<{ readonly ok: boolean }> ? true : false>,
  // canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
  No<null extends Extract<StandingAsk, { readonly search: unknown }>["search"]["join"] ? true : false>,
  // canon:7z23py — Transcripts are internal notes, never in the record
  No<
    Extract<"result" | "answer" | "answered", KeysOfEach<StandingNews["read"]> | keyof StandingShown> extends never
      ? false
      : true
  >,
  No<"result" extends KeysOfEach<Parameters<Parameters<StandingReader["ended"]>[0]>[2]> ? true : false>,
  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  Yes<Same<keyof NewThing, "key" | "found" | "thing" | "undetermined">>,
];
