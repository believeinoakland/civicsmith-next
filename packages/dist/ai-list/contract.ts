// The contract of `dist/ai-list`: the small service on Civicsmith's own account that signs and publishes the list of
// AIs, and receives what teams chose to send, as those who reach it use it: a team's copy, the locked tester, and the
// people and programs that keep the list. The service is a program of its own; importing this contract brings in none
// of it. The list's own format is `slice/ai-accounts`', read there by `readAiList`. A refusal is a returned code.

import type { Measure } from "@civicsmith/found-ai-gate";
import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type {
  AiId,
  AiList,
  AiPlanId,
  Day,
  ListedAi,
  ListedForm,
  ListedPlan,
  ListedStanding,
  ListSource,
  SendToService,
  SharedResult,
} from "@civicsmith/slice-ai-accounts";
import {
  askChallenge as askChallengeImpl,
  listActs as listActsImpl,
  listSource as listSourceImpl,
  sendToService as sendToServiceImpl,
} from "./src/client.ts";
import { AI_LIST_ROUTES as AI_LIST_ROUTESImpl, SEALED_MAX as SEALED_MAXImpl } from "./src/routes.ts";

// ---- reaching the service ----

/** How the service is reached: its address, as `https://` and a host with nothing after it, and the platform's own
 *  `fetch`. */
export type ServiceReach = {
  readonly address: string;
  readonly fetch: (address: string, init: RequestInit) => Promise<Response>;
};

/** The service's paths. `list` answers a GET with the signed list, a `SignedList` as JSON; every other path takes a
 *  POST. `results` takes a test's sealed results as the whole body, as text; `counts` takes the counts of
 *  `SendToService` as a JSON list; `challenge` takes nothing; and `acts`, with an act's name after it, takes the act's
 *  argument as JSON under a bearer credential. Each POST answers an `Outcome` as JSON, `OpenAnswers` saying which for
 *  the three paths that take no credential. A program that cannot import this contract, as `fleet/ai-tester` cannot,
 *  speaks to these paths itself. */
export const AI_LIST_ROUTES: {
  readonly list: "/ai/list";
  readonly results: "/ai/results";
  readonly counts: "/ai/counts";
  readonly challenge: "/ai/challenge";
  readonly acts: "/ai/acts/";
} = AI_LIST_ROUTESImpl;

/** The most characters of sealed results the service takes, each of them printable ASCII, a tab or an end of line. */
export const SEALED_MAX: number = SEALED_MAXImpl;

/** What was sent is longer than its path takes; nothing of it was kept. */
export type BodyTooLong = "body_too_long";
/** The service has no such path or act, as where the two sides are of different releases. */
export type RouteUnknown = "route_unknown";
/** The sealed results are empty, or hold a character `SEALED_MAX` does not name. */
export type SealedMalformed = "sealed_malformed";
/** As many sealed results wait to be opened as may. They may be sent again later. */
export type WaitingFull = "waiting_full";
/** The place the service keeps its files did not answer; nothing was done, and it may be asked again. */
export type FilesUnavailable = "files_unavailable";

/** What each path that takes no credential answers: `results`, the receipt of what was received, which is its SHA-256
 *  digest; `counts`, nothing more than that they were; and `challenge`, a new one. */
export type OpenAnswers = {
  readonly results: Outcome<Sha256Hex, BodyTooLong | SealedMalformed | WaitingFull | FilesUnavailable>;
  readonly counts: Outcome<null, BodyTooLong | ArgumentsMalformed, { readonly at?: string }>;
  readonly challenge: Outcome<Challenge, never>;
};

/** Takes how the service is reached, and returns what fetches the newest signed list for a team's copy, `null` where
 *  none came back whole. The request carries nothing but the path. It judges no signature: `slice/ai-accounts` does. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
export const listSource: (reach: ServiceReach) => ListSource = listSourceImpl;

/** Takes how the service is reached, and returns what sends it a test's sealed results or a copy's counts and answers
 *  whether it was received. Neither carries the team, and results sent twice are received once. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export const sendToService: (reach: ServiceReach) => SendToService = sendToServiceImpl;

/** A challenge: the text a test is made for, which its sealed results carry inside them, and the instant by which those
 *  results must arrive. */
export type Challenge = { readonly challenge: string; readonly expires: Instant };

/** Takes how the service is reached, and answers a new challenge, or `null` where the service did not. Results count
 *  only when made for a challenge the service gave, once. The service keeps nothing of having given one. */
export const askChallenge: (reach: ServiceReach) => Promise<Challenge | null> = askChallengeImpl;

// ---- the list's facts ----

/** What is stated of an AI: a `ListedAi` but for its standing and what was found of it in each form, its parts' results
 *  and its typical cost, which the service works out from the acts below and takes from nobody. */
export type AiFacts = Omit<ListedAi, "standing" | "forms">;
/** What is stated of a plan: a `ListedPlan` but for its standing. */
export type PlanFacts = Omit<ListedPlan, "standing">;

/** Everything stated in the list. An AI Bob has not admitted may stand here: it is a candidate, and is not published. */
// canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
export type ListFacts = {
  readonly providers: AiList["providers"];
  readonly plans: readonly PlanFacts[];
  readonly ais: readonly AiFacts[];
};

/** Why what is held is not published now: no list key is configured, or what is configured is not one; no AI has been
 *  admitted; or the place the list is served from did not take it, which is tried again within the hour. */
export type NotPublished = "list_key_absent" | "list_key_malformed" | "no_ai_admitted" | FilesUnavailable;

/** What an act came to: the number of the newest list served, `null` before the first, and why what is held now is not
 *  yet what that list says, `null` where it is. The act stands either way. */
export type Published = { readonly number: number | null; readonly waits: NotPublished | null };

// ---- the refusals of every act ----

/** The credential is not one the act takes. Nothing was read or done. */
export type NotAuthorised = "not_authorised";
/** The argument is not in the form its act states; the detail names the first place found. */
export type ArgumentsMalformed = "arguments_malformed";
/** No answer of the service's came back. Whether the act was done is not known; every act may be made again. */
export type ServiceUnreachable = "service_unreachable";

/** The refusals any act may answer. */
export type ActCode = NotAuthorised | ArgumentsMalformed | BodyTooLong | RouteUnknown | ServiceUnreachable;

/** What an act answers. */
export type Acted<T, C extends string = never> = Promise<Outcome<T, ActCode | C, { readonly at?: string }>>;

/** The facts leave out an AI Bob admitted, or change its provider, its host or its exact version; the detail names it.
 *  Another version is another AI, and an AI no longer offered is marked. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export type AdmittedAiChanged = "admitted_ai_changed";
/** The facts leave out a plan that a list already made may name; the detail names it. A copy takes no list that lacks a
 *  plan the one it holds names, so a plan no longer offered is marked. */
// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
export type PublishedPlanLeftOut = "published_plan_left_out";
/** What is given would make a list longer than a team's copy takes, or an AI's combined result one it cannot read. */
export type ListTooLong = "list_too_long";
/** The facts hold no such AI or plan, or one Bob has not admitted. */
export type EntryUnknown = "entry_unknown";
/** The exact version named, or the provider or host of what was tested, is not the one the facts state. */
export type VersionDiffers = "version_differs";
/** The standing asked for does not come after the one held: only Bob brings an entry back. */
export type NotNarrower = "not_narrower";

// ---- standings ----

/** What a mark is on: an AI or a plan. A mark is the service's notice to the teams: it travels as the entry's standing
 *  in a newly signed list, and the service publishes no other. */
// canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
export type Entry = { readonly of: "ai"; readonly id: AiId } | { readonly of: "plan"; readonly id: AiPlanId };

/** The triggers of the standing rule, by which an entry is marked without Bob's decision. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
export type Trigger = Exclude<ListedStanding["because"], null | "other">;

// ---- results ----

/** Where a result comes from: sealed results the service received, by their receipt and the challenge found inside; or
 *  a run of Civicsmith's own, by its name. */
export type ResultSource =
  | { readonly kind: "team"; readonly receipt: Sha256Hex; readonly challenge: string }
  | { readonly kind: "civicsmith"; readonly run: string };

/** One test's result as whoever opened and scored it states it: where it comes from; the AI, by one id for every test
 *  of it, listed or not, with its name; the provider, the host and the exact version tested, since another version is
 *  another AI and its results are never this one's; the adapter it was asked through, by its name, since what is found
 *  of an AI in one form is never said of it in another; the day it was tested; the team's name, only where the sealed
 *  results say that the team agreed to be named, and published only once checked with it (`checkName`); the names the
 *  AI answered under; and what was measured, as `found/ai-gate` measures it, with every answer held, on its own
 *  invented items or, for a run of Civicsmith's own alone, on real public matters. It holds no conversation. */
// canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
// canon:npzxaq — Results other teams sent
export type ResultGiven = {
  readonly source: ResultSource;
  readonly ai: AiId;
  readonly name: string;
  readonly provider: ListedAi["provider"];
  readonly host: ListedAi["host"];
  readonly model: string;
  readonly adapter: string;
  readonly day: Day;
  readonly team: string | null;
  readonly answeredAs: readonly string[];
  readonly measure: Measure;
  readonly jobs: SharedResult["jobs"];
  readonly typical: ListedForm["typical"];
};

/** A name a team asked to be shown under on its result that counts: the result, by its receipt; the name; the AI; the
 *  day it was tested; and who checked it with that team, and when, or `null` until then. */
// canon:npzxaq — Results other teams sent
export type NameClaimed = {
  readonly receipt: Sha256Hex;
  readonly team: string;
  readonly ai: AiId;
  readonly name: string;
  readonly day: Day;
  readonly checked: { readonly by: "bob"; readonly at: Instant } | null;
};

/** The result gives another name than the one checked, or none, as once the team took it off. */
export type NameDiffers = "name_differs";

/** The service holds no sealed results, or no result, under that receipt. */
export type ReceiptUnknown = "receipt_unknown";
/** The challenge is not one this service gave. */
export type ChallengeUnknown = "challenge_unknown";
/** The sealed results arrived before the challenge was given, or after it expired. */
export type ChallengeLate = "challenge_late";
/** Other sealed results were already recorded for the challenge. */
export type ChallengeUsed = "challenge_used";
/** Sealed results not yet opened: their receipt, which is their digest, when they arrived, and their length. */
export type SealedWaiting = {
  readonly receipt: Sha256Hex;
  readonly received: Instant;
  readonly length: number;
};

/** The counts teams sent of one AI on one UTC day, added together. Anyone can send counts, so they are a reason to
 *  look and never move a standing by themselves. */
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export type CountsOfDay = {
  readonly ai: AiId;
  readonly day: Day;
  readonly calls: number;
  readonly errors: number;
  readonly refusals: number;
  readonly otherModel: number;
};

// ---- the acts ----

/** A mark Bob did not make: its number, each being higher than those before it; the entry; the standing it was given,
 *  by which trigger, and when. */
export type UnseenMark = Entry & {
  readonly mark: number;
  readonly standing: Exclude<ListedStanding["standing"], "listed">;
  readonly because: Trigger;
  readonly at: Instant;
};

/** The service as those who keep the list see it: what is published; the public line of the key it signs with, `null`
 *  where it has none, and whether this release's `AI_LIST_KEYS` hold it, without which no copy accepts a list; the AIs
 *  that wait for Bob; every entry's standing; how many sealed results wait to be opened; the marks Bob has yet to say he
 *  has seen, the oldest first; and how many AIs' results the newest list had no room for, room going to the most
 *  recently tested first. */
export type ServiceState = Published & {
  readonly issued: Instant | null;
  readonly listKey: { readonly line: string; readonly isShipped: boolean } | null;
  readonly candidates: readonly { readonly ai: AiId; readonly model: string }[];
  readonly standings: readonly (Entry & ListedStanding)[];
  readonly waiting: number;
  readonly unseen: readonly UnseenMark[];
  readonly resultsLeftOut: number;
};

/** The acts by which the list is kept. Each that changes what the list says signs and serves a new list before it
 *  answers. Two credentials are configured: Bob's takes every act; the keeper's takes all but those that are Bob's
 *  own, `admitAi`, `restorePlan`, `marksSeen` and `checkName`.
 *
 *  Beside these acts, the service applies the standing rule by itself, at least once an hour and at each result
 *  recorded, from what it holds: an announced end marks an AI `watch`, and `retired` when the day comes; a part that
 *  passed Civicsmith's own last test that rated it and is not suitable by the new one, `watch`, or `lapsed` where no
 *  part passes any more; an answer in Civicsmith's own test under a name the list does not give the AI, `watch`; and
 *  teams' figures whose interval lies wholly apart from Civicsmith's own at the same version of the gate, `watch`.
 *  Tests are judged so in one form at a time, of those the AI's plans ask it in, and a mark is on the AI whole. A mark
 *  takes effect without anyone confirming it first. One piece of evidence marks an AI once, and what stood when Bob
 *  brought an AI back, whether or not it had made the mark, marks it no more. An AI admitted for the first time is
 *  marked by what stands. Bob is told of every mark he did not make: it stands in what
 *  `state` answers until he says that he has seen it (`marksSeen`), and the service writes to nobody. */
// canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export type ListActs = {
  /** Replaces the list's facts, all of them or none. A plan new to the list is listed from now. */
  readonly setFacts: (facts: ListFacts) => Acted<Published, AdmittedAiChanged | PublishedPlanLeftOut | ListTooLong>;
  /** Answers all that is stated now, of candidates too, as it was last set. */
  readonly statedFacts: () => Acted<ListFacts>;
  /** Bob's decision: puts an AI the facts state on the list, by its id and the exact version he admits, or brings back
   *  one that was marked. */
  // canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
  readonly admitAi: (admitted: {
    readonly ai: AiId;
    readonly model: string;
  }) => Acted<Published, EntryUnknown | VersionDiffers>;
  /** Bob's decision: brings back a plan that was marked, and with it whatever only it reaches. */
  readonly restorePlan: (restored: { readonly plan: AiPlanId }) => Acted<Published, EntryUnknown>;
  /** Marks an AI or a plan by a trigger of the standing rule. A standing only narrows here: listed, watch, lapsed,
   *  retired. */
  readonly mark: (marked: {
    readonly entry: Entry;
    readonly standing: Exclude<ListedStanding["standing"], "listed">;
    readonly because: Trigger;
  }) => Acted<Published, EntryUnknown | NotNarrower>;
  /** Bob's word that he has seen every mark up to the one of that number, which `state` then answers no more. One made
   *  since he looked has a higher number, and stays. */
  readonly marksSeen: (seen: { readonly upTo: number }) => Acted<null>;
  /** Answers the sealed results nobody has recorded or discarded, the oldest first, at most 100; or, after the one
   *  named, whatever became of it since, those that come next. */
  readonly waitingResults: (after?: { readonly receipt: Sha256Hex }) => Acted<readonly SealedWaiting[], ReceiptUnknown>;
  /** Answers sealed results exactly as they were received. */
  readonly takeSealed: (taken: { readonly receipt: Sha256Hex }) => Acted<string, ReceiptUnknown | FilesUnavailable>;
  /** Keeps what was found in sealed results opened elsewhere, or in a run of Civicsmith's own. The verdicts are not
   *  taken from it but worked out from what was measured, by the pass marks in force whenever a list is made. The
   *  list's results join what counting tests measured of an AI in one form, part by part, within one version of the
   *  gate, the one the part's newest test was made at; an older result joins once it is recorded again at that version,
   *  which it is only where that version says that it still scores the set the result was made on (`found/ai-gate`'s
   *  `SETS_SCORED`). A set of items asked twice counts once, as the newest test asked it, and a test that did not
   *  finish a part is joined only where none did. An AI's own listing goes, in each form, by the newest of Civicsmith's
   *  own tests in it that rated each part. The same source recorded again takes the place of what was recorded of it,
   *  as when a corrected scorer reads it again. A result counts for six months from its day, and in an AI's own listing
   *  however old it is. Sealed results are kept as long as their result counts, and then removed. A challenge stays
   *  used even where its result is discarded or recorded again under another. */
  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  readonly recordResult: (
    result: ResultGiven,
  ) => Acted<
    Published,
    VersionDiffers | ListTooLong | ReceiptUnknown | ChallengeUnknown | ChallengeLate | ChallengeUsed
  >;
  /** Removes sealed results and any result recorded from them, as where they hold what they never should. The same
   *  sealed results sent again are not kept. */
  readonly discardSealed: (discarded: {
    readonly receipt: Sha256Hex;
  }) => Acted<Published, ReceiptUnknown | FilesUnavailable>;
  /** Answers the names teams asked to be shown under on their results that count: those not checked first, then the
   *  newest test first; at most 100. Each stands on the list only once checked. */
  // canon:npzxaq — Results other teams sent
  readonly claimedNames: () => Acted<readonly NameClaimed[]>;
  /** Bob's word that a name on a result was checked with the team it names, which is kept with when he gave it. The
   *  result is then published under that name, and before it as of a team that asked to be named. It is of that name on
   *  that result alone: another name recorded there since waits for a check of its own. */
  // canon:npzxaq — Results other teams sent
  readonly checkName: (checked: {
    readonly receipt: Sha256Hex;
    readonly team: string;
  }) => Acted<Published, ReceiptUnknown | NameDiffers>;
  /** Takes a team's name off its result, at the team's asking, and keeps it off however often that is recorded. */
  readonly withdrawName: (withdrawn: { readonly receipt: Sha256Hex }) => Acted<Published, ReceiptUnknown>;
  /** Answers the counts teams sent for the days from one to another, both included. */
  readonly sharedCounts: (days: { readonly from: Day; readonly to: Day }) => Acted<readonly CountsOfDay[]>;
  /** Brings what is published up to date, and answers how the service stands. */
  readonly state: () => Acted<ServiceState>;
};

/** Takes how the service is reached and a credential, and returns the acts. An answer is taken as the service gave it,
 *  only its outer form checked: the two are one release. */
export const listActs: (reach: ServiceReach, credential: string) => ListActs = listActsImpl;
