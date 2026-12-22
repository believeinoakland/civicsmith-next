// What the contract's types must refuse, and the shape of each slot this package fills. The compiler is the test: a line
// below that starts to compile fails the type-check, and so does one that must compile and stops to.

import type { CallTold, Desk, Metered as MeteredTold, Presents, Trouble } from "@civicsmith/fleet-agent";
import type { registerTranscriber } from "@civicsmith/intake-acquisition";
import type { registerRunReader } from "@civicsmith/intake-capture";
import type { registerMandateReader } from "@civicsmith/intake-fetch";
import type { Op, registerAssistantGate } from "@civicsmith/kernel-ops";
import type { Route } from "@civicsmith/kernel-work";
import type { CallCredential, CallMade, Metered, ProviderTrouble } from "@civicsmith/slice-ai-accounts";
import type { registerWorkProducts } from "@civicsmith/slice-bias";
import type { registerTranslator } from "@civicsmith/slice-content";
import type { registerMeasured } from "@civicsmith/slice-contradiction";
import type { registerRulesCheck } from "@civicsmith/slice-guides";
import type { registerAuthority, registerFrontierSource } from "@civicsmith/slice-looks";
import type { registerFalseAlarms } from "@civicsmith/slice-understanding";
import type {
  assistantDesk,
  assistantGate,
  assistantRoute,
  Find,
  guideRules,
  measuredAtJudging,
  measuredFalseAlarms,
  placesProposed,
  RunShown,
  runMandate,
  runMember,
  runProgress,
  runSeen,
  runsUnderLens,
  Signal,
  transcriber,
  translator,
} from "../contract.ts";

type Yes<T extends true> = T;
type No<T extends false> = T;
type Takes<T, V> = [V] extends [T] ? true : false;
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Slot<F, At extends number> = F extends (...args: infer A) => unknown ? A[At] : never;
type Answered<O> = O extends Op<infer _In, infer Out, infer _Code, infer _Kind> ? Out : never;
type Codes<O> = O extends Op<infer _In, infer _Out, infer Code, infer _Kind> ? Code : never;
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

export type Fences = [
  // canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
  Yes<Same<OpsAnswering<"result">, "runProgress">>,
  // canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
  Yes<Same<keyof Signal, "bears" | "how" | "falseAlarms">>,
  No<"by" extends keyof Find ? true : false>,
  // canon:dgrs2v — Read a run: its log, lens, bar and bounds
  No<"asked" extends keyof RunShown ? true : false>,
  // canon:g3cdbq — The secret of an AI credential is held by the system and shown to nobody
  Yes<Same<OpsAnswering<"bearer">, never>>,
  // canon:sepgak — The assistant may read any public site to plan research, and nothing it reads that way enters the record
  Yes<Same<NatureOf<Contract["searchWeb"]> | NatureOf<Contract["readWebPage"]>, "look">>,
  // canon:r5nsz0 — A run is driven and closed only by its principal
  Yes<Same<Extract<Codes<typeof runProgress>, "run_absent">, "run_absent">>,
];
