// The contract of `dist/ai-scorer`: the program on Civicsmith's own account that opens the sealed test results teams
// send, scores them with the first test gate, and has the AIs Civicsmith lists tested, as whoever runs Civicsmith uses
// it. What it finds it hands to `dist/ai-list`, which keeps and publishes it; it runs apart from that service and alone
// holds the key that opens results. It holds no key of an AI's: whoever starts a test gives that from their own browser
// to the keyholder. The program is a deployment of its own; importing this contract brings in none of it. A refusal is a
// returned code.

import type {
  ChallengeLate,
  ChallengeUnknown,
  ChallengeUsed,
  ReceiptUnknown,
  ServiceReach,
} from "@civicsmith/dist-ai-list";
import type {
  AdapterUnknown,
  AddressRefused,
  Disclosure,
  EndedEarly,
  KeyForm,
  KeyRouteUnavailable,
  PricesUnstated,
  StartUnknown,
  TesterUnavailable,
  TesterVersion,
  TestFailed,
  TestMalformed,
  TestResults,
  UseTotals,
} from "@civicsmith/fleet-ai-tester";
import type { AiPart, PartResult } from "@civicsmith/found-ai-gate";
import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { AiId, AiPlanId, Day, Money } from "@civicsmith/slice-ai-accounts";
import { scorerActs as scorerActsImpl } from "./src/client.ts";

// ---- the refusals of every act ----

/** The credential is not the one the scorer takes, or it was installed with none. Nothing was read or done. */
export type NotAuthorised = "not_authorised";
/** The argument is not in the form its act states; the detail names the first place found. */
export type ArgumentsMalformed = "arguments_malformed";
/** The argument is longer than any act takes. */
export type BodyTooLong = "body_too_long";
/** The scorer has no such act, as where the two sides are of different releases. */
export type RouteUnknown = "route_unknown";
/** No answer of the scorer's came back. Whether the act was done is not known; every act but `startRun` may be made
 *  again, and `runs` tells whether a run was started. */
export type ScorerUnreachable = "scorer_unreachable";

/** The refusals any act may answer. */
export type ActCode = NotAuthorised | ArgumentsMalformed | BodyTooLong | RouteUnknown | ScorerUnreachable;

/** What an act answers. `service` is the code by which the list's service refused, where `list_unavailable` is answered;
 *  `run` names a run that may have begun. */
export type Acted<T, C extends string = never> = Promise<
  Outcome<T, ActCode | C, { readonly at?: string; readonly service?: string; readonly run?: string }>
>;

/** The scorer has no key to open results with. They wait, and everything that needs no key goes on. */
export type ResultsKeyAbsent = "results_key_absent";
/** What the scorer was given as its key is not one. It is as with none. */
export type ResultsKeyMalformed = "results_key_malformed";
/** The service that keeps the list did not do what the scorer asked of it: it could not be reached, or it refused, as
 *  where the scorer was installed with no credential for it. The detail names its code. */
export type ListUnavailable = "list_unavailable";

// ---- teams' sealed results ----

/** Why sealed results are discarded. They can never count, and the service keeps them no more. */
export type Discarded =
  /** They are not sealed as a tester seals. */
  | "not_sealed"
  /** They name the scorer's own key and it does not open them: they were changed after they were sealed. */
  | "not_opened"
  /** What they hold is not a test's results. */
  | "results_malformed"
  /** They say what their own answers do not bear out: another set than their secret draws, a set that is not a full one,
   *  figures the gate does not find in the answers, another model's name than they say answered, or a day later than the
   *  one they arrived on. */
  | "results_untrue"
  /** They were made on a set drawn for a test of Civicsmith's own, whose answers are given out. */
  | "set_given_out"
  /** They have waited for longer than any result counts. */
  | "too_old"
  /** This release can't read them, as `Waits` says, and 500 such wait already. Anyone can send such results, and more
   *  would leave the service no place for those that can be read. */
  | "no_room"
  /** They were made for no challenge the service gave, or came too late for it, or it was used. */
  | ChallengeUnknown
  | ChallengeLate
  | ChallengeUsed;

/** Why sealed results are kept waiting. */
export type Waits =
  /** They are sealed to another key than the scorer's, as those made before it was replaced. */
  | "other_key"
  /** They are of a format this release does not read. */
  | "other_format"
  /** They were made at another version of the gate, whose sets this release's does not say that it still scores
   *  (`found/ai-gate`'s `SETS_SCORED`). */
  | "other_version"
  /** Scoring them was begun, and has not come to an end. After three tries they are left until the next release. */
  | "not_finished"
  /** The service did not hand them over, or did not take what was found; `service` is its code. It is tried again. */
  | "not_taken";

/** What came of sealed results, by their receipt, and when. `ai` is the id they were recorded under. */
export type Judged = { readonly receipt: Sha256Hex; readonly at: Instant } & (
  | { readonly came: "recorded"; readonly ai: AiId; readonly model: string }
  | { readonly came: "discarded"; readonly because: Discarded }
  | { readonly came: "waits"; readonly because: Waits; readonly service: string | null }
);

/** One go over the waiting results: what came of each it took up, 25 at most, and how many more it could have. */
export type Scored = { readonly judged: readonly Judged[]; readonly left: number };

// ---- tests of the listed AIs ----

/** A test of an AI the list states, admitted or a candidate: by which of its plans it is paid, whose prices are used;
 *  through which of the adapters that plan asks it by, since a test tells of the AI in that form alone; the address its
 *  calls go to, which the list does not state, with no sign-in in it and nothing after its path; whether that asks for
 *  a key; the parts to try; and the most it may cost. What else a test needs, its exact version, that adapter's
 *  settings and the names, is the list's. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export type RunAsked = {
  readonly ai: AiId;
  readonly plan: AiPlanId;
  readonly adapter: string;
  readonly address: string;
  readonly withKey: boolean;
  readonly parts: readonly AiPart[];
  readonly ceiling: Money;
};

/** The set a test was made on: its name, the version of the gate and the items of each form; and its secret, by which
 *  anyone draws it again, answers and all. It is drawn for one test and given out only once that has ended, so it is
 *  retired and may be published. */
// canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
export type SetUsed = {
  readonly name: string;
  readonly gate: string;
  readonly each: number;
  readonly secret: string;
};

/** What a test found: each part's result by the marks of the tester's release, its day, why it ended early, what was
 *  spent, what the AI was told first and replied, and the set, `null` where the results were too long to be handed on. */
export type RunFound = {
  readonly parts: { readonly [P in AiPart]: PartResult };
  readonly day: Day;
  readonly endedEarly: EndedEarly | null;
  readonly spent: UseTotals;
  readonly disclosure: Disclosure | null;
  readonly set: SetUsed | null;
};

/** How a test stands: it runs or is being started, as the tester last said; what it found is recorded with the service, or is not yet, why,
 *  and is tried again while the tester keeps it; it came to nothing; or the tester knows no such test, so what it found
 *  is lost. */
export type RunState =
  | {
      readonly state: "running";
      readonly partsDone: readonly AiPart[];
      readonly spent: UseTotals | null;
      readonly disclosure: Disclosure | null;
    }
  | { readonly state: "recorded"; readonly found: RunFound }
  | {
      readonly state: "unrecorded";
      readonly found: RunFound;
      readonly because: "other_format" | "other_version" | "results_malformed" | "results_untrue" | "not_taken";
      readonly service: string | null;
    }
  | {
      readonly state: "failed";
      readonly because: TestFailed;
      readonly spent: UseTotals;
      readonly disclosure: Disclosure | null;
    }
  | { readonly state: "lost" };

/** A test of a listed AI: its name, under which its result is recorded; what was asked; the exact version tested; when it
 *  was started; and how it stands. The adapter's name is empty for a test started before it was kept. */
export type OwnTest = {
  readonly run: string;
  readonly asked: RunAsked;
  readonly model: string;
  readonly started: Instant;
  readonly how: RunState;
};

/** The list states no AI of that id. */
export type AiUnknown = "ai_unknown";
/** The list does not reach the AI by that plan. */
export type PlanUnknown = "plan_unknown";
/** On that plan the list asks the AI through no adapter of that name. */
export type AdapterNotAsked = "adapter_not_asked";
/** The list needs a later version of the adapter than the tester has. */
export type AdapterTooOld = "adapter_too_old";
/** There is no test of that name. */
export type RunUnknown = "run_unknown";
/** The tester did not answer, so the test may go on, to its ceiling at most. */
export type TesterUnreachable = "tester_unreachable";

// ---- the acts ----

/** How the scorer stands: whether it can open results; the public half of its key, `null` with none, which is what
 *  testers are installed with as `RESULTS_KEY`; how many sealed results wait, or the service's code where it did not say;
 *  what the tester says of itself, `null` where it did not answer; the scorer's own build, `null` where it was deployed
 *  with none stated, so that no release is told from the next and `not_finished` results stay left; those results that were taken up and wait, the longest
 *  held first; and those last recorded or discarded, the newest first; at most 100 of each. */
export type ScorerState = {
  readonly key: "ready" | ResultsKeyAbsent | ResultsKeyMalformed;
  readonly publicHalf: string | null;
  readonly waiting: { readonly ok: true; readonly value: number } | { readonly ok: false; readonly service: string };
  readonly tester: TesterVersion | null;
  readonly build: string | null;
  readonly held: readonly Judged[];
  readonly judged: readonly Judged[];
};

/** The scorer's acts, for whoever holds its one credential. At each time its schedule fires it does by itself what
 *  `scoreWaiting` does, and records what tests found that have ended. */
export type ScorerActs = {
  /** Answers how the scorer stands. */
  readonly state: () => Acted<ScorerState>;
  /** Opens and scores sealed results that wait, those not taken up before first. Each is scored anew from the answers it
   *  holds, on the set its secret draws, and recorded only where that bears out what it says of them: the set, every figure
   *  measured, where they were made at this release's version of the gate, and the names that answered. The figures
   *  recorded are the scorer's own. What else it says, as the verdicts
   *  and what was spent, is held to its form alone and goes no further. What can never count is discarded, and what this release can't read waits. One that keeps failing holds
   *  no other up. It proves that results agree with themselves, and never that an AI gave the answers: whoever has the
   *  public half of the key could have written them.
   *
   *  A team's test is of a listed AI where it asked the same host for the same model as a recorded test of Civicsmith's
   *  own did. Then an answer under a name the list does not give the AI is counted as another model's. Any other test is
   *  recorded under an id made of its host and model, the same for every test of the two. One recorded so before
   *  Civicsmith tested that AI is recorded again under the listed AI's id once it has. */
  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  readonly scoreWaiting: () => Acted<Scored, ResultsKeyAbsent | ResultsKeyMalformed | ListUnavailable>;
  /** Scores sealed results once more, waiting or recorded, as after the scorer was corrected or the gate has a new
   *  version: one that still scores the sets of the version they were made at has them join its own. What is found now
   *  takes the place of what was; where this release can't read them, what was recorded stands. */
  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  readonly scoreAgain: (sealed: {
    readonly receipt: Sha256Hex;
  }) => Acted<Judged, ResultsKeyAbsent | ResultsKeyMalformed | ListUnavailable | ReceiptUnknown>;
  /** Has the tester test an AI the list states, on a full set drawn for this test alone, and answers the test's name and
   *  the form its key is given by, `null` where it needs none. The form is sent by the browser of whoever holds the key,
   *  straight to the keyholder; the scorer never has it. What the test finds is scored again as a team's is, and recorded
   *  as Civicsmith's own; where it was too long to be handed on, by the figures the tester measured, and then without the
   *  names that answered. */
  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  readonly startRun: (
    asked: RunAsked,
  ) => Acted<
    { readonly run: string; readonly key: KeyForm | null },
    | ListUnavailable
    | AiUnknown
    | PlanUnknown
    | AdapterNotAsked
    | AdapterTooOld
    | TesterUnavailable
    | KeyRouteUnavailable
    | StartUnknown
    | AdapterUnknown
    | AddressRefused
    | PricesUnstated
    | TestMalformed
  >;
  /** Answers the tests started, the newest first, at most 100, as they were last seen. */
  readonly runs: () => Acted<readonly OwnTest[]>;
  /** Answers how a test stands now, recording what it found where that is still to do; and everything it holds, every
   *  answer of the AI's among it, once it has ended and while the tester keeps it. */
  readonly readRun: (named: {
    readonly run: string;
  }) => Acted<{ readonly test: OwnTest; readonly holds: TestResults | null }, RunUnknown>;
  /** Ends a test that runs, and answers how it stands then. */
  readonly stopRun: (named: { readonly run: string }) => Acted<OwnTest, RunUnknown | TesterUnreachable>;
};

/** Takes how the scorer is reached, as `https://` and a host with the platform's own `fetch`, and its credential; and
 *  returns its acts. An answer is taken as the scorer gave it, only its outer form checked: the two are one release. */
export const scorerActs: (reach: ServiceReach, credential: string) => ScorerActs = scorerActsImpl;
