// What the contract's types must refuse, and the shape of each slot this package fills. The compiler is the test: a line
// below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type {
  Bound,
  CallTold,
  CallToldNow,
  Desk,
  Metered as MeteredTold,
  OpeningFor as OpeningTold,
  OwnSearch,
  OwnSearchMade,
  Presents,
  Trouble,
} from "@civicsmith/fleet-agent";
import type { registerTranscriber } from "@civicsmith/intake-acquisition";
import type { registerRunReader } from "@civicsmith/intake-capture";
import type { registerMandateReader } from "@civicsmith/intake-fetch";
import type { CallContext, Op, registerAssistantGate } from "@civicsmith/kernel-ops";
import type { Route } from "@civicsmith/kernel-work";
import type { CallCredential, CallMade, Metered, OpeningFor, ProviderTrouble } from "@civicsmith/slice-ai-accounts";
import type { registerWorkProducts } from "@civicsmith/slice-bias";
import type { registerTranslator } from "@civicsmith/slice-content";
import type { registerMeasured } from "@civicsmith/slice-contradiction";
import type { registerRulesCheck } from "@civicsmith/slice-guides";
import type { LOOK_WORDS_MAX, registerAuthority, registerFrontierSource, WordsItem } from "@civicsmith/slice-looks";
import type { registerStandingReader } from "@civicsmith/slice-standing";
import type { registerFalseAlarms } from "@civicsmith/slice-understanding";
import type { SearchCode, searchFor, WebResult } from "@civicsmith/slice-web-search";
import type {
  AddressInConfidence,
  AnswerJudged,
  AnswerMark,
  ASSISTANT_LIMITS,
  assistantDesk,
  assistantGate,
  assistantRoute,
  Find,
  guideRules,
  measuredAtJudging,
  measuredFalseAlarms,
  NotRead,
  placesProposed,
  ReadingWaits,
  RunShown,
  RunStanding,
  replyRuns,
  runMandate,
  runMember,
  runSeen,
  runsUnderLens,
  SEARCH_WORDS_KEPT,
  SearchCame,
  SearchedBy,
  Signal,
  standingReading,
  stopRun,
  transcriber,
  translator,
  WebSearched,
  WrongBecause,
} from "../contract.ts";

type Yes<T extends true> = T;
type No<T extends false> = T;
type Takes<T, V> = [V] extends [T] ? true : false;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Slot<F, At extends number> = F extends (...args: infer A) => unknown ? A[At] : never;
type Answered<O> = O extends Op<infer _In, infer Out, infer _Code, infer _Kind> ? Out : never;
type Asked<O> = O extends Op<infer In, infer _Out, infer _Code, infer _Kind> ? In : never;
type Codes<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
type KeysOfEach<U> = U extends unknown ? keyof U : never;
type NatureOf<O> = O extends Op<infer _In, infer _Out, infer _Code, infer Kind> ? Kind : never;

/** Each reader fits the slot it is for, as the composition root will pass it. */
export type Slots = [
  Yes<Takes<Slot<typeof registerTranscriber, 1>, ReturnType<typeof transcriber>>>,
  Yes<Takes<Slot<typeof registerTranslator, 1>, ReturnType<typeof translator>>>,
  Yes<Takes<Slot<typeof registerRunReader, 1>, ReturnType<typeof runMember>>>,
  Yes<Takes<Slot<typeof registerMandateReader, 2>, ReturnType<typeof runMandate>>>,
  Yes<Takes<Slot<typeof registerAuthority, 2>, ReturnType<typeof runSeen>>>,
  Yes<Takes<Slot<typeof registerFrontierSource, 3>, ReturnType<typeof placesProposed>>>,
  Yes<Takes<Slot<typeof registerWorkProducts, 2>, ReturnType<typeof runsUnderLens>>>,
  Yes<Takes<Slot<typeof registerMeasured, 1>, ReturnType<typeof measuredAtJudging>>>,
  Yes<Takes<Slot<typeof registerFalseAlarms, 1>, ReturnType<typeof measuredFalseAlarms>>>,
  Yes<Takes<Slot<typeof registerStandingReader, 1>, ReturnType<typeof standingReading>>>,
  Yes<Takes<Slot<typeof registerRulesCheck, 1>, typeof guideRules>>,
  Yes<Takes<Slot<typeof registerAssistantGate, 1>, ReturnType<typeof assistantGate>>>,
  Yes<Takes<Route, ReturnType<typeof assistantRoute>>>,
  Yes<Same<Desk, ReturnType<typeof assistantDesk>>>,
];

/** What the worker tells is what the accounts count, and what they present is what the worker takes, but that a sign-in
 *  is opened on the way. */
type Presented = CallCredential extends infer C ? (C extends { readonly by: "program" } ? never : C) : never;
export type Passed = [
  Yes<Same<MeteredTold, Metered>>,
  Yes<Same<Trouble["what"], ProviderTrouble["what"]>>,
  Yes<Same<OpeningTold, OpeningFor>>,
  Yes<Same<CallTold["ended"], CallMade["ended"]>>,
  Yes<Same<CallTold["charged"], CallMade["charged"]>>,
  Yes<Takes<Presents, Presented>>,
];

type Contract = typeof import("../contract.ts");
type OpsAnswering<K extends string> = {
  [N in keyof Contract]: [Answered<Contract[N]>] extends [never]
    ? never
    : K extends keyof NonNullable<Answered<Contract[N]>>
      ? N
      : never;
}[keyof Contract];

type Judging = Asked<Contract["judgeAnswer"]>;
type SearchRefusal = Extract<Awaited<ReturnType<typeof searchFor>>, { readonly ok: false }>;

type ReplyRuns = ReturnType<typeof replyRuns>;
type Unmade<F extends (...args: never) => Promise<unknown>> = Extract<
  Awaited<ReturnType<F>>,
  { readonly ok: false; readonly code: string }
>["code"];

export type Fences = [
  // canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
  Yes<Same<OpsAnswering<"result">, "runProgress">>,
  // canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
  Yes<Same<keyof Signal, "bears" | "how" | "falseAlarms">>,
  No<"by" extends keyof Find ? true : false>,
  // canon:dgrs2v — Read a run: its log, lens, bar and bounds
  Yes<Same<keyof RunShown["did"], Exclude<Bound, "calls" | "tokens" | "sent">>>,
  Yes<Same<RunShown["state"], RunStanding>>,
  Yes<Same<keyof Extract<RunStanding, { readonly state: "waiting" }>, "state" | "since">>,
  Yes<Same<KeysOfEach<Extract<RunStanding, { readonly state: "ended" }>["end"]>, "why" | "bound" | "at">>,
  No<Extract<"asked" | "bounds" | "cost" | "moves", keyof RunShown> extends never ? false : true>,
  // canon:7z23py — Transcripts are internal notes, never in the record
  Yes<Same<keyof AnswerJudged, "run" | "answer" | "part" | "ai" | "instructions" | "by" | "at" | "right" | "because">>,
  No<
    Extract<"run" | "by" | "answers", KeysOfEach<Answered<Contract["answersJudged"]>[number]>> extends never
      ? false
      : true
  >,
  Yes<Same<OpsAnswering<"mark">, "runProgress">>,
  Yes<Same<AnswerJudged["answer"], AnswerMark>>,
  // canon:vm8xj2 — Once the assistant answers what a charge or a rule means, its accuracy is measured over time and each wrong answer traced to its cause
  Yes<Same<Extract<AnswerJudged, { readonly right: true }>["because"], null>>,
  Yes<Same<Extract<AnswerJudged, { readonly right: false }>["because"], WrongBecause>>,
  No<Takes<Judging, { readonly run: ""; readonly mark: ""; readonly right: false; readonly because: null }>>,
  No<Takes<Judging, { readonly run: ""; readonly mark: ""; readonly right: true; readonly because: "misread" }>>,
  // canon:g3cdbq — The secret of an AI credential is held by the system and shown to nobody
  Yes<Same<OpsAnswering<"bearer">, never>>,
  // canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
  Yes<Same<NatureOf<Contract["searchWeb"]> | NatureOf<Contract["readWebPage"]>, "look">>,
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  Yes<Same<keyof WebSearched, "at" | "by" | "words" | "cut" | "look" | "came" | "askAgain" | "captures" | "others">>,
  // The log of looks takes what is kept of a search: an engine is a code, and words are as long as a subject's at most.
  Yes<Same<Extract<SearchedBy, { readonly by: "ai" }>["engine"], string | null>>,
  Yes<Same<(typeof ASSISTANT_LIMITS)["search"], typeof LOOK_WORDS_MAX>>,
  // What a search brought reaches the main program with its call while the stretch goes on, and no later.
  Yes<Same<keyof CallTold["searched"][number], keyof OwnSearchMade>>,
  No<"results" extends keyof OwnSearchMade ? true : false>,
  Yes<Same<Parameters<Desk["told"]>[2], CallToldNow>>,
  Yes<Same<CallToldNow["searched"][number], OwnSearch>>,
  Yes<Same<Parameters<Desk["toldLater"]>[0], CallTold>>,
  // Each way an engine's search is not made has its own word, for the AI and for the member alike.
  Yes<Same<Extract<Codes<Contract["searchWeb"]>, SearchCode>, SearchRefusal["code"]>>,
  Yes<Same<Exclude<SearchCame, "found" | "nothing_found">, "refused" | "no_credit" | "unreached" | "unready">>,
  Yes<Same<SearchRefusal["others"], WebSearched["others"]>>,
  // canon:arfq6z — What each level's looks record
  // Either answer to how long a search's words are kept fits what is kept of one.
  Yes<Same<typeof SEARCH_WORDS_KEPT, "in_the_log" | "a_day" | "with_the_run">>,
  Yes<Takes<WebSearched["words"] | WebSearched["look"], null>>,
  Yes<Takes<readonly WebResult[], NonNullable<OwnSearch["results"]>>>,
  // canon:rf0e22 — The assistant may request a capture of any public address it discovered while working the question
  Yes<Same<Extract<Codes<Contract["readWebPage"]>, AddressInConfidence>, AddressInConfidence>>,
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  Yes<Takes<WordsItem, Pick<Answered<Contract["expungeFromAssistant"]>["left"][number], "look">>>,
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  // canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
  // Recording a reply starts a run within a member's own call and no other way.
  Yes<Takes<Parameters<ReplyRuns[keyof ReplyRuns]>[0], CallContext>>,
  Yes<Same<Extract<Unmade<ReplyRuns["start"]>, "reply_runs_off" | "run_going">, "reply_runs_off" | "run_going">>,
  // canon:r5nsz0 — A run is driven and closed only by its principal
  Yes<Same<NatureOf<typeof stopRun>, "authored">>,
  Yes<Same<Extract<Codes<typeof stopRun>, "not_a_session" | "run_absent">, "not_a_session" | "run_absent">>,
  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  Yes<Same<Extract<NotRead, ReadingWaits>, never>>,
];
