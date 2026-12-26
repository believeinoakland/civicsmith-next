// What the contract's types must refuse, and the shape of each slot this package fills. The compiler is the test: a line
// below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { Op } from "@civicsmith/kernel-ops";
import type { registerTeamText } from "@civicsmith/slice-find";
import type { ActId, thinkingOf } from "@civicsmith/slice-project-stances";
import type { registerTimelineSource } from "@civicsmith/substrate-time";
import type {
  Interview,
  Milestone,
  PROJECT_JOURNAL_TEAM_TEXTS,
  projectSkeleton,
  projectsTimeline,
  RecalledClaim,
  SharedNote,
  StatusReport,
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
  Yes<Takes<Slot<typeof registerTeamText, 1>, (typeof PROJECT_JOURNAL_TEAM_TEXTS)[number]>>,
  Yes<Takes<Slot<typeof registerTimelineSource, 2>, ReturnType<typeof projectsTimeline>>>,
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
  Yes<Same<OpsGiven<"was">, "setMilestone" | "takeOffMilestone">>,
  Yes<Same<OpsRefusing<"moved">, OpsGiven<"was"> | OpsGiven<"seen">>>,
  // A read gives the act each of them asks for, whatever was done last.
  Yes<Same<Milestone["act"], ActId>>,
  Yes<Same<OpsRefusing<"not_an_owner">, "ifTheyLeave">>,
];

// canon:7cvd5p — The skeleton excludes the project's own content and participants
export type Skeleton = Yes<Same<keyof Answered<typeof projectSkeleton>, "items" | "next">>;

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
];
