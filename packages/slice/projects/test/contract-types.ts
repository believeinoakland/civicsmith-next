// What the contract's types must refuse, and the shape of each slot this package fills. The compiler is the test: a line
// below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { registerPurposeWords } from "@civicsmith/intake-interpretation";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import type { registerWorkProducts } from "@civicsmith/slice-bias";
import type { registerFocus, registerTeamText } from "@civicsmith/slice-find";
import type { registerProjects } from "@civicsmith/slice-import-lens";
import type { Drawing } from "@civicsmith/slice-inquiry";
import type { registerAuthority } from "@civicsmith/slice-looks";
import type { registerRestingSources } from "@civicsmith/slice-operations";
import type { chainOf } from "@civicsmith/slice-question-reading";
import type { registerProjectFacts } from "@civicsmith/slice-register-imports";
import type { registerProjectStanding } from "@civicsmith/slice-standing-acts";
import type { registerOpenGaps, registerPursuitSource } from "@civicsmith/slice-understanding";
import type { registerProjectConcerns } from "@civicsmith/substrate-organisations";
import type { registerTimelineSource } from "@civicsmith/substrate-time";
import type {
  ActId,
  closeProject,
  concernsReader,
  FalsifierKept,
  factsReader,
  findingsUnderLens,
  focusReader,
  Interview,
  importReader,
  Milestone,
  measurements,
  objectiveReader,
  openGapReader,
  PROJECTS_TEAM_TEXTS,
  ProjectShown,
  projectPurposeWords,
  projectSkeleton,
  projectsTimeline,
  RecalledClaim,
  restingReader,
  SharedNote,
  StanceListed,
  StatusReport,
  setCondition,
  setStance,
  stancesTaken,
  standingReader,
  thinkingOf,
  Written,
} from "../contract.ts";

type Asked<O> = O extends Op<infer In, infer _Out, infer _Code, infer _Kind> ? In : never;
type Answered<O> = O extends Op<infer _In, infer Out, infer _Code, infer _Kind> ? Out : never;
type Refused<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
type Yes<T extends true> = T;
type No<T extends false> = T;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Takes<T, V> = [V] extends [T] ? true : false;
type Slot<F, At extends number> = F extends (...args: infer A) => unknown ? A[At] : never;

/** Each reader fits the slot it is for, as the composition root will pass it. */
export type Slots = [
  Yes<Takes<Slot<typeof registerFocus, 1>, ReturnType<typeof focusReader>>>,
  Yes<Takes<Slot<typeof registerTeamText, 1>, (typeof PROJECTS_TEAM_TEXTS)[number]>>,
  Yes<Takes<Slot<typeof registerProjectStanding, 1>, ReturnType<typeof standingReader>>>,
  Yes<Takes<Slot<typeof registerRestingSources, 2>, ReturnType<typeof restingReader>>>,
  Yes<Takes<Slot<typeof registerProjects, 1>, ReturnType<typeof importReader>>>,
  Yes<Takes<Slot<typeof registerProjectConcerns, 1>, ReturnType<typeof concernsReader>>>,
  Yes<Takes<Slot<typeof registerProjectFacts, 1>, ReturnType<typeof factsReader>>>,
  Yes<Takes<Slot<typeof registerOpenGaps, 1>, ReturnType<typeof openGapReader>>>,
  Yes<Takes<Slot<typeof registerPursuitSource, 2>, ReturnType<typeof measurements>>>,
  Yes<Takes<Slot<typeof registerPurposeWords, 1>, ReturnType<typeof projectPurposeWords>>>,
  Yes<Takes<Slot<typeof registerAuthority, 2>, ReturnType<typeof objectiveReader>>>,
  Yes<Takes<Slot<typeof registerWorkProducts, 2>, ReturnType<typeof findingsUnderLens>>>,
  Yes<Takes<Slot<typeof registerTimelineSource, 2>, ReturnType<typeof projectsTimeline>>>,
];

/** What a stance gives is what inquiry is told of it, and what a chain is read by. */
type Taken = Extract<ReturnType<typeof stancesTaken>, { readonly ok: true }>;
export type Feeds = [
  Yes<Takes<NonNullable<Drawing["stands"]>, NonNullable<StanceListed["stands"]>>>,
  Yes<Takes<Slot<typeof chainOf, 2>["stands"], Taken["value"]>>,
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
  Yes<
    Same<
      OpsGiven<"was">,
      | "stateObjective"
      | "setCondition"
      | "declareBar"
      | "setStance"
      | "standOn"
      | "conclude"
      | "withdrawConclusion"
      | "lookedAgain"
      | "applyInProject"
      | "setMilestone"
      | "takeOffMilestone"
    >
  >,
  Yes<Same<OpsRefusing<"moved">, OpsGiven<"was"> | OpsGiven<"seen">>>,
  // A read gives the act each of them asks for, whatever was done last.
  Yes<Same<StanceListed["act"] | Milestone["act"], ActId>>,
  Yes<Same<ProjectShown["last"], Readonly<Record<"objective" | "condition" | "bar", ActId | null>>>>,
];

export type Computed = [
  // canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
  Yes<Same<keyof Asked<typeof setCondition>, "project" | "needs" | "reason" | "acknowledged" | "was">>,
  // canon:tg3dnr — A project's states
  Yes<Same<keyof Asked<typeof closeProject>, "project" | "as" | "why" | "supersededBy">>,
  No<Takes<Asked<typeof setStance>["to"], "concluded">>,
  // canon:c8ww8a — Only owners deactivate and reactivate a project
  Yes<Same<OpsRefusing<"not_an_owner">, "closeProject" | "reopenProject" | "declareBar" | "startFrom" | "ifTheyLeave">>,
  // canon:7cvd5p — The skeleton excludes the project's own content and participants
  Yes<Same<keyof Answered<typeof projectSkeleton>, "items" | "next">>,
];

/** What the publisher may open to the public. */
type Opened = ReturnType<typeof thinkingOf>["items"][number];
export type Published = [
  // canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
  No<Takes<Opened, StatusReport>>,
  // canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
  No<Takes<Opened, SharedNote>>,
  // canon:pkg7an — A case carries no recollection, context or human-interest account, however relevant
  No<Takes<Opened, Interview>>,
  No<Takes<Opened, RecalledClaim>>,
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  Yes<Same<Slot<typeof thinkingOf, 2>, readonly Sha256Hex[]>>,
];

export type Removed = [
  // canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
  Yes<Takes<FalsifierKept, { readonly stated: null; readonly gone: "expunged" }>>,
  No<Takes<FalsifierKept, { readonly stated: null }>>,
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  No<Takes<Written, { readonly act: ActId; readonly drafted: null; readonly words: null; readonly gone: null }>>,
];
