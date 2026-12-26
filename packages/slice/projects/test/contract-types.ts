// What the contract's types must refuse, and the shape of each slot this package fills. The compiler is the test: a line
// below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { registerPurposeWords } from "@civicsmith/intake-interpretation";
import type { Op } from "@civicsmith/kernel-ops";
import type { registerOpenGaps, registerPursuitSource } from "@civicsmith/slice-aspirations";
import type { registerFocus, registerTeamText } from "@civicsmith/slice-find";
import type { registerAuthority } from "@civicsmith/slice-looks";
import type { registerRestingSources } from "@civicsmith/slice-operations";
import type { ActId } from "@civicsmith/slice-project-stances";
import type { registerProjectFacts } from "@civicsmith/slice-register-imports";
import type { registerProjectStanding } from "@civicsmith/slice-standing-acts";
import type { registerProjectConcerns } from "@civicsmith/substrate-organisations";
import type {
  closeProject,
  concernsReader,
  factsReader,
  focusReader,
  measurements,
  objectiveReader,
  openGapReader,
  PROJECTS_TEAM_TEXTS,
  ProjectShown,
  projectPurposeWords,
  restingReader,
  setCondition,
  standingReader,
} from "../contract.ts";

type Asked<O> = O extends Op<infer In, infer _Out, infer _Code, infer _Kind> ? In : never;
type Refused<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
type Yes<T extends true> = T;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Takes<T, V> = [V] extends [T] ? true : false;
type Slot<F, At extends number> = F extends (...args: infer A) => unknown ? A[At] : never;

/** Each reader fits the slot it is for, as the composition root will pass it. */
export type Slots = [
  Yes<Takes<Slot<typeof registerFocus, 1>, ReturnType<typeof focusReader>>>,
  Yes<Takes<Slot<typeof registerTeamText, 1>, (typeof PROJECTS_TEAM_TEXTS)[number]>>,
  Yes<Takes<Slot<typeof registerProjectStanding, 1>, ReturnType<typeof standingReader>>>,
  Yes<Takes<Slot<typeof registerRestingSources, 2>, ReturnType<typeof restingReader>>>,
  Yes<Takes<Slot<typeof registerProjectConcerns, 1>, ReturnType<typeof concernsReader>>>,
  Yes<Takes<Slot<typeof registerProjectFacts, 1>, ReturnType<typeof factsReader>>>,
  Yes<Takes<Slot<typeof registerOpenGaps, 1>, ReturnType<typeof openGapReader>>>,
  Yes<Takes<Slot<typeof registerPursuitSource, 2>, ReturnType<typeof measurements>>>,
  Yes<Takes<Slot<typeof registerPurposeWords, 1>, ReturnType<typeof projectPurposeWords>>>,
  Yes<Takes<Slot<typeof registerAuthority, 2>, ReturnType<typeof objectiveReader>>>,
];

/** Every op of the contract, with what each is given and refuses, so that an op added later is held to it too. */
type Contract = typeof import("../contract.ts");
type Named = keyof Contract;
type Given<K extends string> = {
  [N in OpsGiven<K>]: Asked<Contract[N]> extends Readonly<Record<K, infer V>> ? V : never;
}[OpsGiven<K>];
type OpsGiven<K extends string> = {
  [N in Named]: [Asked<Contract[N]>] extends [never] ? never : K extends keyof Asked<Contract[N]> ? N : never;
}[Named];
type OpsRefusing<Code extends string> = { [N in Named]: Code extends Refused<Contract[N]> ? N : never }[Named];

export type Acts = [
  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  Yes<Same<Given<"reason">, string | null>>,
  Yes<Same<Given<"why">, string | null>>,
  // canon:343836 — A write over a stale base is never silently applied
  Yes<Same<OpsGiven<"was">, "stateObjective" | "setCondition">>,
  Yes<Same<OpsRefusing<"moved">, OpsGiven<"was"> | OpsGiven<"seen">>>,
  // A read gives the act each of them asks for, whatever was done last.
  Yes<Same<ProjectShown["last"], Readonly<Record<"objective" | "condition" | "bar", ActId | null>>>>,
];

export type Computed = [
  // canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
  Yes<Same<keyof Asked<typeof setCondition>, "project" | "needs" | "reason" | "acknowledged" | "was">>,
  // canon:tg3dnr — A project's states
  Yes<Same<keyof Asked<typeof closeProject>, "project" | "as" | "why" | "supersededBy">>,
  // canon:c8ww8a — Only owners deactivate and reactivate a project
  Yes<Same<OpsRefusing<"not_an_owner">, "closeProject" | "reopenProject" | "startFrom">>,
];
