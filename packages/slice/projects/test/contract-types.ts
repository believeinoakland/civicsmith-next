// What the contract's types must refuse, and the shape of each slot this package fills. The compiler is the test: a line
// below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { registerPurposeWords } from "@civicsmith/intake-acquisition";
import type { Op } from "@civicsmith/kernel-ops";
import type { registerWorkProducts } from "@civicsmith/slice-bias";
import type { registerFocus, registerTeamText } from "@civicsmith/slice-find";
import type { registerProjects } from "@civicsmith/slice-import";
import type { chainOf, Drawing } from "@civicsmith/slice-inquiry";
import type { registerAuthority } from "@civicsmith/slice-looks";
import type { registerProjectStanding, registerRestingSources } from "@civicsmith/slice-operations";
import type { registerProjectFacts } from "@civicsmith/slice-registers";
import type { registerOpenGaps, registerPursuitSource } from "@civicsmith/slice-understanding";
import type { registerProjectConcerns } from "@civicsmith/substrate-organisations";
import type { registerTimelineSource } from "@civicsmith/substrate-time";
import type {
  BarDeclared,
  barOf,
  Condition,
  changeSelection,
  closeProject,
  concernsReader,
  conclude,
  declareBar,
  draftReport,
  factsReader,
  findingsUnderLens,
  focusReader,
  Gap,
  IfTheyLeave,
  Interview,
  importReader,
  Life,
  Milestone,
  measurements,
  objectiveReader,
  openGapReader,
  PROJECTS_TEAM_TEXTS,
  Progress,
  ProjectReading,
  ProjectShown,
  progressOf,
  projectPurposeWords,
  projectSkeleton,
  projectStage,
  projectsTimeline,
  ReportLine,
  readProject,
  restingReader,
  SharedNote,
  StanceListed,
  StatusReport,
  setCondition,
  setStance,
  stancesTaken,
  standingReader,
  stateObjective,
  Written,
  withdrawAccount,
} from "../contract.ts";

type Asked<O> = O extends Op<infer In, infer _Out, infer _Code, infer _Kind> ? In : never;
type Answered<O> = O extends Op<infer _In, infer Out, infer _Code, infer _Kind> ? Out : never;
type Refused<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
type Yes<T extends true> = T;
type No<T extends false> = T;
type Has<T, K extends PropertyKey> = K extends keyof T ? true : false;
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

export type Computed = [
  // canon:9543p5 — Progress toward the condition is computed from the record, never reported by a member
  No<Has<Asked<typeof setCondition>, "met">>,
  No<Has<Asked<typeof setCondition>, "progress">>,
  No<Has<Asked<typeof stateObjective>, "met">>,
  No<Has<Answered<typeof readProject>["objective"] & object, "met">>,
  // canon:f4mp44 — An objective with no condition shows that its progress cannot be computed, never that it is met
  Yes<Takes<Progress["state"], "cannot_be_computed">>,
  Yes<Takes<ProjectShown["condition"], null>>,
  // canon:tg3dnr — A project's states
  No<Has<Asked<typeof closeProject>, "stage">>,
  No<Takes<Asked<typeof setStance>["to"], "concluded">>,
  Yes<Takes<Answered<typeof projectStage>["stage"], "undetermined">>,
  // canon:c8ww8a — Only owners deactivate and reactivate a project
  Yes<Takes<Refused<typeof closeProject>, "not_an_owner">>,
  Yes<Takes<Extract<Life, { readonly is: "closed" }>["as"], "abandoned">>,
  // canon:sjvtj7 — Showing that a rule was followed meets the objective as fully as showing it was broken
  No<Has<Extract<Condition["needs"][number], { readonly needs: "evidence" }>, "claim">>,
  No<Has<Gap, "answer">>,
];

export type Bars = [
  // canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
  Yes<Takes<Refused<typeof declareBar>, "not_an_owner">>,
  // canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
  No<Has<BarDeclared, "default">>,
  Yes<Takes<Extract<ReturnType<typeof barOf>, { readonly ok: true }>["value"], null>>,
  // canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
  No<Takes<Refused<typeof conclude>, "below_bar">>,
  // canon:xzzwvq — Each finding's own strength is shown beside the project's bar
  Yes<Has<ProjectReading, "against">>,
];

export type Accounts = [
  // canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
  No<Has<ReportLine, "count">>,
  No<Has<StatusReport, "due">>,
  No<Has<Asked<typeof draftReport>, "member">>,
  // canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
  Yes<Takes<Interview["is"], "as_recalled">>,
  Yes<Takes<SharedNote["is"], "narrative">>,
  // canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
  Yes<Takes<Refused<typeof withdrawAccount>, "not_yours_to_withdraw">>,
  Yes<Takes<Written["words"], null>>,
  // canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
  Yes<Takes<Milestone["stands"], "stuck">>,
];

export type Fences = [
  // canon:7cvd5p — The skeleton excludes the project's own content and participants
  No<Has<Answered<typeof projectSkeleton>, "withheld">>,
  No<Has<Answered<typeof projectSkeleton>["items"][number], "stands">>,
  // canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
  Yes<Takes<Refused<typeof changeSelection>, "not_joined">>,
  Yes<Takes<Refused<typeof changeSelection>, "capability_missing">>,
  // canon:f0w48t — A non-participant asking about a discoverable project is told only that
  Yes<Takes<Refused<typeof progressOf>, "not_a_participant">>,
  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  Yes<Takes<IfTheyLeave["confidential"], null>>,
];
